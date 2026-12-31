// 这些模拟只更新当前幻灯片。所有操作都可以从讲者窗口同步触发。
const button = (label, step) => `<button type="button" data-step="${step}">${label}</button>`
const reset = (label = '重置') => button(label, 0)
const bar = (caption, controls = '') =>
  `<div class="ops"><div class="outcome" aria-live="polite">${caption}</div>${controls}</div>`

// 线条与端点共享等分栅格。用同一条总线表现归并和分发。
const bus = count => `<div class="bus bus-${count}" aria-hidden="true">${'<i></i>'.repeat(count)}</div>`
const traffic = '<span class="wire" aria-hidden="true"><i></i><i></i><i></i></span>'
const server = `<svg aria-hidden="true" class="tower" width="24" height="22" viewBox="0 0 24 22" shape-rendering="crispEdges" stroke="none">
  <path fill="black" d="M1 4h17v17H1zM18 4l5-4v17l-5 4zM1 4l5-4h17l-5 4z"/>
  <path fill="#fff" d="M2 5h15v15H2z"/>
  <path fill="#ddd" d="M3 6h14v14H3zM3 4l4-3h14l-4 3z"/>
  <path fill="#777" d="M18 5l4-3v14l-4 3zM4 8h11v2H4zM4 12h11v2H4z"/>
  <path fill="black" d="M4 8h11v1H4zM4 12h11v1H4z"/>
  <path fill="currentColor" d="M11 16h4v2h-4z"/>
</svg>`

const examples = {
  guess(n) {
    const dirs = [['smart-city', '深港+（原项目）'], ['smart-city-new', '梦南项目']]
    return `<div class="files">${dirs.map(([name, title], i) =>
      `<button type="button" aria-pressed="${n===i+1}" data-step="${i+1}">
        <img src="/assets/folder.svg" alt=""><span>${name}</span>
        ${n ? `<strong>${title}</strong>` : ''}
      </button>`).join('')}</div>` +
      bar([
        '你刚入职，老同事今天休假。要改「梦南」项目，打开哪个？',
        '猜错了。文件夹名字里没有任何线索。',
        '蒙对了。但下一次换个新人、换个 AI 会话，还得重讲一遍。'
      ][n], n ? reset('重新选择') : '')
  },
  outage(n) {
    const nodes = ['网关', '用户', '停车', '支付', '结算']
    return `<div class="services ${n?'broken':''}">${nodes.map((node,i)=>{
      const unavailable = n && i >= 2
      return `<div class="service ${unavailable?(i===2?'down':'idle'):''}">
        ${server}<strong>${node}</strong><span>${unavailable?(i===2?'离线':'阻塞'):'运行中'}</span>
      </div>`
    }).join(traffic)}</div>` +
      bar(
        n ? '停车挂了，支付和结算跟着瘫痪——物理拆了 12 个服务，故障却互相传递。'
          : '老项目实况：12 个启动入口、63 个 Feign，停车和支付双向同步依赖。',
        n ? reset('恢复服务') : button('关掉停车服务', 1)
      )
  },
  deploy(n) {
    const stages = [
      '单体也能不停机：蓝槽 v1 在线，准备发布 v2。',
      '绿槽 v2 启动并通过健康检查，流量仍在蓝槽。',
      'Nginx 将流量切到绿槽 v2。保留蓝槽待命，随时可退。',
      '发现异常，一键切回蓝槽 v1。全程 Updater 自动接力。'
    ]
    const lane = (name, live, status) =>
      `<div class="lane ${live?'receiving':''}">
        <strong>${name}</strong>${traffic}<span>${live?'100%':'0%'}</span>${server}<span>${status}</span>
      </div>`
    return `<div class="deploy">
      ${lane('蓝 · v1', n!==2, n===2?'待命':'接收流量')}
      ${lane('绿 · v2', n===2, ['待部署','已就绪','接收流量','待命'][n])}
    </div>` +
      bar(stages[n], button(['启动新版','切换流量','回退旧版','重置演示'][n], (n+1)%4) + (n===1||n===2?reset():''))
  },
  fork(n) {
    const customers = ['客户 A', '客户 B', '客户 C']
    const copies = customers.map(c=>`<strong>${c} 分支 · 同步 1 次</strong>`).join('')
    return `<div class="branches ${n?'joined':''}">
      <div class="sources">${n?'<strong>统一主线 · EDITION 配置交付</strong>':copies}</div>
      ${bus(3)}
      <div class="destinations">${customers.map(c=>`<span>${c}</span>`).join('')}</div>
    </div>` +
      bar(
        n ? '现代做法：同一份代码主线，用公版 / 企业版配置区分，修一次全员升级。'
          : '真实惨痛数据：客户分支 32 个提交里 22 个（68.75%）在打重复补丁。',
        n ? reset('查看复制分支') : button('切到统一主线', 1)
      )
  },
  menus(n) {
    const legacy = ['权限表算菜单', '动态加载组件', '代码过滤侧边栏']
    const sites = ['/ 门户站', '/docs/ 文档站', '/admin/ 管理站']
    return `<div class="branches ${n?'joined':''}">
      <div class="sources">${n
        ? '<strong>Nginx 路由分发 · 物理隔离</strong>'
        : legacy.map(t=>`<strong>${t}</strong>`).join('')}</div>
      ${bus(3)}
      <div class="destinations">${sites.map(s=>`<span>${s}</span>`).join('')}</div>
    </div>` +
      bar(
        n ? '现代做法：三个独立站点各干各的，普通用户与管理员天然物理隔离。'
          : '老做法：所有角色挤在一个前端站里靠权限拼页面，页面不显示先查 5 层。',
        n ? reset('查看老做法') : button('切到三站合一', 1)
      )
  },
  replay(n) {
    const labels = ['启动真浏览器', '真实登录', '页面点点点', '生成 HTML 回放']
    const states = [
      '等待启动 Midscene',
      '已启动真实浏览器 · 加载目标页面',
      '已用测试账号完成真实登录',
      '已完成核心业务点击与断言校验',
      '测试通过 · 已生成可视化 HTML 回放报告'
    ]
    return `<div class="replay">
      <div>Midscene　/　视觉驱动 E2E 实机测试</div><strong>${states[n]}</strong>
      <div class="replay-steps">${labels.map((l,i)=>`<button type="button" data-step="${i+1}" aria-pressed="${n===i+1}">${i+1}. ${l}</button>`).join('')}</div>
    </div>` +
      bar(
        n===4 ? '刚好消耗溢出的 GPT 订阅，每一步操作都有截图和回放可查。'
              : '可点选任一步，模拟 AI 像真人一样在浏览器里跑完验收。',
        button(n===4?'重新回放':n?'下一步':'开始实机测试', n===4?1:n+1) + (n?reset():'')
      )
  },
  lottery(n) {
    const tests = [['功能 A', '核心逻辑报错'], ['边界 B', '修完 A 后回归坏了'], ['旧流程 C', '再修又冒出新 Bug']]
    return `<div class="tests">${tests.map(([test,error],i)=>`<div>
      <strong>${test}</strong>${i===n?`<span class="fail">×　${error}</span>`:'<span>✓　通过</span>'}
    </div>`).join('')}</div>` +
      bar(
        n ? '修好了这一处，另一处又坏了——「万一再抽一次就行了呢？」'
          : '这一轮，先让 AI 修好功能 A。',
        button('再修一次', (n+1)%3) + (n?reset():'')
      )
  }
}

export function example(name, step=0) {
  return `<div class="lab">${examples[name](step)}</div>`
}
