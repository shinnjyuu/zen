# Zen 课件放映器

[打开课程](https://zen.shenshou.site/) · [现代软件开发哲学](https://zen.shenshou.site/modern/)

## 现场授课

在自己的电脑上打开 [讲稿](课程/现代软件开发哲学/讲稿.md)，投影屏打开线上课件，按 F 全屏。讲稿按页码编排，仅本地保存。

- 左右方向键翻页，空格下一页。触屏左右轻扫。
- C 打开目录，L 选择课程，H 打开帮助。Home 回到封面，End 到最后一页。
- 讲者窗口可翻页和控制演示，计时器手动启动。课堂演示均为本地模拟。
- 可复制带页码的网址分享，如 [第 27 页](https://zen.shenshou.site/modern/#27)。

## 维护课程

原稿 `lesson.md` 完全由讲师本人手工维护，构建不读取它。讲者笔记 `notes.json` 仅保存在本地，单独备份，不进入 Git 或镜像。

在 `课程/` 下为每门课建一个独立文件夹，例如 `课程/现代软件开发哲学/`。课程目录名只用于本地整理，构建会按 `course.json` 中的 `slug` 生成网址。复制现有的课程入口 `index.html`，更改页面标题，放入以下内容。

- `course.json` 存公开信息。`slug` 使用唯一的小写英文、数字和连字符，作为网址。`title` 和 `description` 是标题和副标题，`order` 为排序值，`minutes` 为分钟数。可选 `lines` 指定封面分行，`art` 和 `style` 为本课 assets 下的文件名。
- `slides.js` 导出 `chapters` 和 `slides` 数组。章节的 page 从 1 开始，minute 为计划开始的分钟数。幻灯片第一个条目是封面。使用互动时导出 `example(name, step)`，按钮用 `data-step` 标记下一状态，0 为初始状态。
- `assets/` 只放可公开的静态文件，讲稿不得放在这里。课程标题与正文按可信 HTML 处理，不要引入未经检查的外部内容。
- `notes.json` 可选，每页对应一项，包含 `talk` 和 `cue`。有笔记时本地版才显示讲者入口。

## 更新站点

在项目根目录使用 PowerShell。首次使用前应已有目标主机的受信 SSH 记录，并确认 Docker Compose 已安装。

```powershell
./deploy.ps1 -Server 用户名@服务器地址
```

脚本执行 `node build.mjs`，打包公开资源和 Docker 构建文件，通过 SCP 上传并校验，再通过 SSH 运行 Docker Compose。服务绑定 `127.0.0.1:14420`，域名由同机反向代理接入。成功后 `/opt/zen/current` 指向最新发布目录，之前的版本保留在 `/opt/zen/releases/`。脚本不保存密码。

若服务器上已有更新后的完整源码，在对应目录执行 `docker compose -p zen up -d --build --wait` 即可。发布目录是独立快照，本机修改后须先传递新版本。用 `node build.mjs --presenter` 生成的 `dist-presenter/` 只能在本机使用。
