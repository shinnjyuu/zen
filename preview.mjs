import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFile } from 'node:child_process'

const types = { '.html':'text/html', '.js':'text/javascript', '.json':'application/json',
  '.css':'text/css', '.svg':'image/svg+xml', '.png':'image/png', '.webp':'image/webp',
  '.woff2':'font/woff2', '.jpg':'image/jpeg' }
export function preview(presenter=true, port=14421) {
  const root = fileURLToPath(new URL(presenter?'./dist-presenter/':'./dist/',import.meta.url))
  return createServer(async (req,res)=>{
    try {
      const host = '127.0.0.1:'+req.socket.localPort
      if(req.headers.host!==host) throw Error()
      let path = decodeURIComponent(new URL(req.url,'http://'+host).pathname)
      if(path.endsWith('/')) path+='index.html'
      if(!/^\/[\w./-]+$/.test(path)||path.includes('..')) throw Error()
      const data=await readFile(join(root,path))
      res.writeHead(200,{'Content-Type':(types[extname(path)]||'application/octet-stream')+'; charset=utf-8','Cache-Control':'no-store'})
      res.end(data)
    } catch {
      res.writeHead(404);res.end()
    }
  }).listen(port,'127.0.0.1')
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const open=process.argv.includes('--open')
  process.argv.splice(2,Infinity,'--presenter')
  await import('./build.mjs')
  preview().on('listening',()=>{
    const url='http://127.0.0.1:14421/'
    console.log('打开 '+url+' ，按 P 开启讲者窗口。讲课期间请保留此窗口，结束后按 Ctrl+C 关闭服务。')
    if(open&&process.platform==='win32')execFile('rundll32.exe',['url.dll,FileProtocolHandler',url],{windowsHide:true},err=>{
      if(err)console.error('请手动打开上面的网址。')
    })
  })
}
