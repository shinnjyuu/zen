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
    if (!n) {
      return `<div class="diagram">
        <div class="track-list">
          <div class="track bad">
            <header><span>魔方 · 主线 dev</span><span class="tag">原仓库</span></header>
            <ul>
              <li>修知识库组织树接口</li>
              <li>调排序下拉位置</li>
              <li>修 OCR 超时与上传</li>
            </ul>
          </div>
          <div class="track bad">
            <header><span>魔方 · 汕尾分支</span><span class="tag">复制交付</span></header>
            <ul>
              <li>同一批 Bug 再同步一遍</li>
              <li>多条带日期生产分支</li>
              <li>混着 10 个独有分叉改动</li>
            </ul>
          </div>
          <div class="track bad">
            <header><span>魔方 · 博弈分支</span><span class="tag">复制交付</span></header>
            <ul>
              <li>另养一套独立分支历史</li>
              <li>每次发版人工比对差异</li>
              <li>越改越不敢合并回主线</li>
            </ul>
          </div>
        </div>
        <div class="stat-banner">
          <span>魔方前端 Git 实测：32 个差异提交里 <strong>22 个（68.75%）</strong> 是在重复打等价补丁</span>
          <strong>修 1 处 → 操心 N 遍</strong>
        </div>
      </div>` +
        bar('老做法：每交付一家就复制分支到处改，多来十家客户研发直接崩溃。', button('切到伊甸统一主线', 1))
    }
    return `<div class="diagram unified">
      <div class="trunk">
        <div>伊甸 · 统一主线（main）</div>
        <span>1 套代码 → 1 次修复 → 1 份签名发行清单</span>
      </div>
      <div class="split-2">
        <div class="track good">
          <header><span>公版 SaaS</span><span class="tag">EDEN_EDITION=public</span></header>
          <ul>
            <li>云上共享实例，按租户隔离数据</li>
            <li>主线打 Tag 自动测试并蓝绿上线</li>
          </ul>
        </div>
        <div class="track good">
          <header><span>企业版私有化</span><span class="tag">EDEN_EDITION=enterprise</span></header>
          <ul>
            <li>同一份镜像 Digest + 企业独立配置</li>
            <li>客户端与服务端打包交付，按各自节奏升级</li>
          </ul>
        </div>
      </div>
      <div class="stat-banner good">
        <span>现代做法：用配置和发行清单表达产品差异，彻底消灭复制分支</span>
        <strong>0% 重复补丁</strong>
      </div>
    </div>` +
      bar('多交付一家客户，只多一份配置，不再多养一套代码。', reset('回看魔方分支'))
  },
  menus(n) {
    if (!n) {
      return `<div class="diagram">
        <div class="onion">
          <div class="onion-head">
            <span>老平台（停车 / 魔方）：管理员与普通用户全挤在 1 个前端工程里</span>
            <span>打开一个页面要闯 5 关</span>
          </div>
          <div class="pipe-5">
            <div class="pipe-step"><b>① 查角色权限</b><span>无角色直接返回空菜单，超管靠特殊字段硬判</span></div>
            <div class="pipe-step"><b>② 后端算菜单树</b><span>sys_permission 表里塞满前端 path / component</span></div>
            <div class="pipe-step"><b>③ 动态扫组件</b><span>import.meta.glob 拼路径，大小写错一点就白屏</span></div>
            <div class="pipe-step"><b>④ 运行时注路由</b><span>router.addRoute 动态挂页面，状态变了重算</span></div>
            <div class="pipe-step"><b>⑤ 代码滤侧边栏</b><span>前端再写 filterSiderMenus 手工藏一层菜单</span></div>
          </div>
          <div class="onion-foot">结果：页面明明写好了却看不见，排错先查「这个人是谁」再剥 5 层洋葱——连开发自己都配不明白，AI 更是直接迷路。</div>
        </div>
      </div>` +
        bar('老做法：让一张权限表去拼装整个产品界面，耦合越滚越重。', button('切到伊甸三站合一', 1))
    }
    return `<div class="diagram unified">
      <div class="trunk">
        <div>Nginx 同域路由分发（三站合一）</div>
        <span>用户看到统一域名 · 工程上物理隔离</span>
      </div>
      <div class="site-grid">
        <div class="site-card">
          <header><span>门户站</span><code>/</code></header>
          <p><code>apps/portal/</code> · 给访客与普通用户用。访问管理接口直接返回 404。</p>
        </div>
        <div class="site-card">
          <header><span>文档站</span><code>/docs/</code></header>
          <p><code>apps/wiki/</code> · VitePress 静态站。Nginx 按鉴权分发公开 / 开发者文档。</p>
        </div>
        <div class="site-card">
          <header><span>管理站</span><code>/admin/</code></header>
          <p><code>apps/admin/</code> · 管理员专属后台，独立登录态，不和用户页面搅在一起。</p>
        </div>
      </div>
      <div class="stat-banner good">
        <span>现代做法：路由写死在各自代码里，改管理站直奔 apps/admin/，AI 一秒定位</span>
        <strong>物理隔离 · 零动态拼装</strong>
      </div>
    </div>` +
      bar('三站独立开发、同域分发：每个站只干自己的事，彻底告别权限拼菜单。', reset('回看 5 层拼菜单'))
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
