const pad=n=>String(n).padStart(2,'0')
const $=sel=>document.querySelector(sel)
const head=$('header'), main=$('main'), foot=$('footer'), dialog=$('dialog'), player=$('#player'), menu=$('#start')
const img=id=>`<img class="pic" src="/assets/${id}.svg" alt="">`
const action=(cmd,id,label)=>`<button data-do="${cmd}">${img(id)}<span>${label}</span></button>`
const list = await fetch('/courses.json').then(r=>r.json())
const slug = location.pathname.split('/')[1].replace('index.html','')
const course = list.find(c=>c.slug===slug) || list[0]
const base = '/' + course.slug + '/'
if(course.style) {
  const style=document.createElement('link')
  style.rel='stylesheet'
  style.href=base+'assets/'+course.style
  document.head.append(style)
}
const {slides,chapters,example}=await import(base+'slides.js')
const count=slides.length
const label=pad(list.indexOf(course)+1)
const readPage=()=> Math.min(count,Math.max(1,parseInt(location.hash.slice(1),10)||1))
let page=readPage(),step=0,speaker=null
const chapterIndex=()=>chapters.findLastIndex(c=>page>=c.page)
const shortcuts=action('library','computer','全部课程')+action('toc','folder','章节目录')+
  action('help','help','使用帮助')+(course.presenter?action('speaker','projector','演讲者模式'):'')
$('.desktop').innerHTML=shortcuts
$('.taskbar').innerHTML=`<button data-do="start" aria-controls="start" aria-expanded="false">${img('start')}开始</button>
  <button data-do="task">${img('projector')}<span>Zen 课件放映器</span></button>
  <div class="tray inset"><button data-do="help" title="快捷键">${img('keyboard')}</button><time></time></div>`
menu.innerHTML=`<strong>Zen <span>95</span></strong><div>${shortcuts}<hr><button data-go="1">${img('start')}课程封面</button></div>`
function updateClock(){
  const now=new Date()
  $('time').textContent=pad(now.getHours())+':'+pad(now.getMinutes())
  $('time').title=now.toLocaleDateString('zh-CN')
}
updateClock()
setInterval(updateClock,15000)
const closeButton = '<button data-do="close" aria-label="关闭" title="关闭">×</button>'
const header = () => `<div class="titlebar">${img('projector')}<b>Zen 课件放映器${page>1?' - '+course.title:''}</b>
  <div class="controls">
    <button data-do="min" title="最小化" aria-label="最小化"><i class="min"></i></button>
    <button data-do="max" title="最大化或还原" aria-label="最大化或还原"><i class="max"></i></button>
    <button data-do="quit" title="关闭窗口" aria-label="关闭窗口">×</button>
  </div></div>
  <nav><button data-do="library">课程(<u>L</u>)</button><button data-do="toc">目录(<u>C</u>)</button>
  <button data-do="full">${document.fullscreenElement||document.body.classList.contains('focus')?'退出':'全屏'}(<u>F</u>)</button>
  ${course.presenter?'<button data-do="speaker">讲者(<u>P</u>)</button>':''}
  <button data-do="help">帮助(<u>H</u>)</button></nav>`

function cover(){
  main.innerHTML=`<div class="splash inset"><img src="${course.art?base+'assets/'+course.art:'/assets/computer.svg'}" alt="" fetchpriority="high"></div>
    <section class="hero">
      <div class="lesson">第 ${label} 课</div>
      <h1>${(course.lines||[course.title]).map(l=>`<span>${l}</span>`).join('')}</h1>
      <p>${course.description}</p>
      <div class="stats"><span>${img('clock')}${course.minutes} 分钟</span><span>${img('folder')}${chapters.length} 章</span><span>${img('projector')}${count} 页</span></div>
    </section>`
  foot.innerHTML=`<button data-go="2" class="primary">开始演示<span class="play"></span></button>
    <button data-do="toc">章节目录…</button><button data-do="help">帮助</button>`
}

function paint(){
  const s=slides[page-1],i=chapterIndex(),c=chapters[i]
  document.title=(page===1?course.title:s.title.replaceAll('\n','')+' · '+course.title)+' — Zen'
  document.body.classList.toggle('cover',page===1)
  document.body.classList.toggle('deck',page!==1)
  head.innerHTML=header()
  if(page===1) cover()
  else {
    const type=s.items?'rows':s.steps?'flow':s.demo?'demo':'quote'
    const body=s.items?`<div class="table inset">${s.items.map(a=>`<div>${a.map(v=>`<span>${v}</span>`).join('')}</div>`).join('')}</div>`
      : s.steps?`<div class="chain">${s.steps.map((v,j)=>`<span><small>${pad(j+1)}</small>${v}</span>`).join('<i>➜</i>')}</div>`
      : s.demo?`<div class="example">${example(s.demo,step)}</div>`:''
    main.innerHTML=`<section class="sheet ${type}">
      <div class="eyebrow">${img(type==='quote'?'computer':'folder')}${pad(i)}　${c.name}　/　${c.title}</div>
      <h2>${s.title}</h2>${body}
      ${s.caption?`<p>${s.caption}</p>`:''}
      ${page===count?'<button data-go="1">回到封面</button>':''}
    </section>`
    foot.innerHTML=`${action('toc','folder','章节目录')}
      <input aria-label="跳转页码" type="range" min="1" max="${count}" value="${page}" style="--progress:${100*(page-1)/(count-1)}%">
      <button data-do="toc" class="number inset">${pad(page)} / ${count}</button>
      <button data-do="prev" title="上一页">◀<span>上一页</span></button>
      <button data-do="next" title="下一页"> <span>下一页</span>▶</button>`
    foot.lastElementChild.disabled=page===count
  }
  main.scrollTop=0
  window.scrollTo(0,0)
  sync()
}
function toggleMenu(open) {
  menu.hidden=!open
  $('[data-do=start]').setAttribute('aria-expanded',String(open))
}
function restore() {
  player.hidden=false
  $('[data-do=task]').hidden=false
}
function resetPlacement() {
  player.style.removeProperty('transform')
}
function go(target) {
  const next=Math.min(count,Math.max(1,target))
  if(dialog.open) dialog.close()
  restore()
  if(next===page) return
  if(location.pathname==='/'&&next>1)history.pushState(null,'',base+'#'+next)
  else history.replaceState(null,'',base+(next>1?'#'+next:''))
  if(next===1||page===1){resetPlacement();player.classList.remove('large')}
  page=next
  step=0
  paint()
}
function popup(title,content){
  dialog.innerHTML=`<div class="titlebar">${img('folder')}<h2 id="dialog-title">${title}</h2><div class="controls">${closeButton}</div></div>
    <div class="inside">${content}</div><div class="confirm"><button data-do="close">确定</button></div>`
  dialog.showModal()
  dialog.querySelector('[aria-current]')?.scrollIntoView({block:'nearest'})
}
const commands={
  close:()=>dialog.close(),
  prev:()=>go(page-1),next:()=>go(page+1),
  start:()=>toggleMenu(menu.hidden),
  max:()=>{
    if(page>1)return commands.full()
    resetPlacement()
    player.classList.toggle('large')
  },
  min:()=>{
    player.hidden=true
    if(document.fullscreenElement) document.exitFullscreen()
    document.body.classList.remove('focus')
    head.innerHTML=header()
  },
  quit:()=>{
    commands.min()
    $('[data-do=task]').hidden=true
    if(speaker&&!speaker.closed)speaker.close()
    speaker=null
  },
  task:()=>player.hidden?restore():commands.min(),
  full:async()=>{
    restore()
    resetPlacement()
    if(document.body.classList.contains('focus'))document.body.classList.remove('focus')
    else if(document.fullscreenElement)await document.exitFullscreen()
    else {
      try{await document.documentElement.requestFullscreen()}
      catch{document.body.classList.add('focus')}
    }
    head.innerHTML=header()
  },
  library:()=>popup('全部课程',list.map((c,i)=>`<a href="/${c.slug}/" class="course">${img('projector')}<span><strong>${c.title}</strong><small>第 ${pad(i+1)} 课　·　${c.minutes} 分钟</small></span></a>`).join('')),
  help:()=>popup('使用帮助',[
    ['开始演示 / 下一页','→　/　空格'],['上一页','←'],['封面 / 末页','Home　/　End'],['章节目录','C'],['全部课程','L'],
    ['切换全屏','F'],...(course.presenter?[['打开演讲者窗口','P']]:[]),
    ['使用帮助','H'],['关闭弹窗 / 退出全屏','Esc'],['手机翻页','左右轻扫']
  ].map(([name,key])=>`<div class="key">${name}<kbd>${key}</kbd></div>`).join('')),
  toc:()=>popup('章节目录',chapters.map((c,i)=>`<details ${i===chapterIndex()?'open':''}><summary>${img('folder')}${pad(i)}　${c.name} · ${c.title}</summary>${
    slides.slice(c.page-1,(chapters[i+1]?.page||count+1)-1).map((s,j)=>
    `<button data-go="${c.page+j}" ${page===c.page+j?'aria-current="page"':''}><small>${pad(c.page+j)}</small> ${s.title}</button>`).join('')
  }</details>`).join('')),
  speaker:()=> {
    if(!course.presenter) return
    speaker = window.open('/assets/speaker.html','zenSpeaker','popup,width=960,height=760')
    if(!speaker) popup('无法打开演讲者窗口','请允许此站点弹出窗口后重试。')
  }
}
function sync() {
  if(!speaker||speaker.closed) return
  const i = chapterIndex()
  speaker.postMessage({page,base,count,title:slides[page-1].title,next:slides[page]?.title,
    chapter:chapters[i].name,until:chapters[i+1]?.minute||course.minutes, minutes:course.minutes,
    controls:[...main.querySelectorAll('[data-step]')].map(b=>[b.textContent,b.dataset.step])},location.origin)
}
window.addEventListener('message',e=>{
  if(!speaker || e.source!==speaker || e.origin!==location.origin) return
  if(e.data==='sync') sync()
  if(e.data==='prev'||e.data==='next') commands[e.data]()
  if(e.data?.step!=null) main.querySelectorAll('[data-step]')[e.data.step]?.click()
})
document.addEventListener('click',e=>{
  if(e.target===dialog && !e.target.closest('.inside')) {
    const r=dialog.getBoundingClientRect()
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) dialog.close()
  }
  const btn=e.target.closest('button')
  if(!menu.hidden&&btn?.dataset.do!=='start')toggleMenu(false)
  if(!btn) return
  const d=btn.dataset
  if(d.go) go(+d.go)
  if(d.do) commands[d.do]()
  if(d.step!=null) {
    step=+d.step
    $('.example').innerHTML=example(slides[page-1].demo,step)
    sync()
  }
})
foot.addEventListener('change',e=>go(+e.target.value))
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!dialog.open){
    toggleMenu(false);document.body.classList.remove('focus');head.innerHTML=header()
  }
  if(dialog.open||e.ctrlKey||e.metaKey||e.altKey) return
  if(e.key===' ' && e.target.matches?.('button:focus-visible')) return
  const cmd = {ArrowRight:'next',PageDown:'next',' ':'next',ArrowLeft:'prev',PageUp:'prev',
    h:'help',f:'full',c:'toc',l:'library',p:'speaker'}[e.key.length===1?e.key.toLowerCase():e.key]
  if(cmd||['Home','End'].includes(e.key)) {
    e.preventDefault()
    if(!menu.hidden)toggleMenu(false)
    if(cmd)commands[cmd]()
    else go(e.key==='Home'?1:count)
  }
})
let drag
head.addEventListener('pointerdown',e=>{
  if(e.button!==0||!e.target.closest('.titlebar')||e.target.closest('button')||!canDrag())return
  const r=player.getBoundingClientRect()
  drag=[e.clientX-r.left,e.clientY-r.top]
  head.setPointerCapture(e.pointerId)
})
function canDrag(){
  return page===1&&!player.classList.contains('large')&&!document.fullscreenElement&&!document.body.classList.contains('focus')&&innerWidth>760
}
head.onpointermove=e=>{
  if(!drag||!canDrag())return
  const x=Math.max(0,Math.min(innerWidth-player.offsetWidth,e.clientX-drag[0]))
  const y=Math.max(0,Math.min(innerHeight-player.offsetHeight-$('.taskbar').offsetHeight,e.clientY-drag[1]))
  player.style.transform=`translate(${x-player.offsetLeft}px,${y-player.offsetTop}px)`
}
head.onlostpointercapture=()=>drag=null
head.ondblclick=e=>{if(e.target.closest('.titlebar')&&!e.target.closest('button'))commands.max()}
window.addEventListener('resize',resetPlacement)
let touch
main.addEventListener('touchstart',e=>touch=e.touches.length===1?e.touches[0]:null,{passive:true})
main.addEventListener('touchend',e=>{
  if(!touch||e.touches.length) return
  const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY
  if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.6) go(page-Math.sign(dx))
  touch=null
},{passive:true})
document.addEventListener('fullscreenchange',()=>head.innerHTML=header())
window.addEventListener('hashchange',()=>{
  page=readPage();step=0
  resetPlacement();restore();paint()
})
paint()
