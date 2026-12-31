param(
  [Parameter(Mandatory=$true)][string]$Server,
  [switch]$PackOnly
)
$ErrorActionPreference = 'Stop'
if ($Server -notmatch '^[a-zA-Z0-9_]+@[a-zA-Z0-9][a-zA-Z0-9.-]*$') { throw 'Expected user@host' }
Push-Location $PSScriptRoot
try {
  node build.mjs
  if ($LASTEXITCODE) { throw 'Public build failed' }
  $courses = @(Get-Content -LiteralPath dist/courses.json -Raw -Encoding utf8 | ConvertFrom-Json)
  if (!$courses.Count) { throw 'No courses found' }
  $slugs = @($courses | ForEach-Object { $_.slug })
  $release = 'zen-' + [guid]::NewGuid().ToString('N')
  $archive = ".qa/$release.tgz"
  New-Item -ItemType Directory -Force -Path .qa | Out-Null
  # Mirror the source layout using only the public build.
  $stage = New-Item -ItemType Directory -Path ".qa/$release"
  $courseDir = [string][char]0x8BFE + [char]0x7A0B
  try {
    $public = New-Item -ItemType Directory -Path (Join-Path $stage.FullName $courseDir)
    foreach ($slug in $slugs) {
      Copy-Item -LiteralPath "dist/$slug" -Destination $public.FullName -Recurse
    }
    tar -czf $archive .dockerignore Dockerfile compose.yaml nginx.conf build.mjs -C dist index.html assets -C $stage.FullName $courseDir
    if ($LASTEXITCODE) { throw 'Packaging failed' }
  } finally {
    if ($stage.FullName -eq (Join-Path $PSScriptRoot ".qa\$release")) {
      Remove-Item -LiteralPath $stage.FullName -Recurse -Force
    }
  }
  $files = tar -tzf $archive
  if ($LASTEXITCODE -or ($files -match 'notes\.json|\.md$|speaker\.html|\.env')) { throw 'Unexpected content in archive' }
  if ($PackOnly) { Write-Output $archive; return }
  scp -o StrictHostKeyChecking=yes $archive "${Server}:/tmp/$release.tgz"
  if ($LASTEXITCODE) { throw 'Upload failed' }
  $digest = (Get-FileHash -LiteralPath $archive -Algorithm SHA256).Hash.ToLowerInvariant()
  $remote = @'
set -eu
echo "__DIGEST__  /tmp/__RELEASE__.tgz" | sha256sum -c -
mkdir -p /opt/zen/releases
mkdir /opt/zen/releases/__RELEASE__
cd /opt/zen/releases/__RELEASE__
tar xzf /tmp/__RELEASE__.tgz
docker compose -p zen up -d --build --wait --wait-timeout 90
curl -fsS http://127.0.0.1:14420/courses.json
ln -sfnT "$PWD" /opt/zen/current
unlink /tmp/__RELEASE__.tgz
'@
  $remote = $remote.Replace('__DIGEST__',$digest).Replace('__RELEASE__',$release).Replace([string][char]13,'')
  ssh -o StrictHostKeyChecking=yes $Server $remote
  if ($LASTEXITCODE) { throw 'Deployment failed' }
} finally {
  Pop-Location
}
