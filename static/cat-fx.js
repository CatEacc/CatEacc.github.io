/* CatEacc Light Editorial Interactions Suite
   1. Saved Theme Sync
   2. Coline Architectural Geometric Hairline Canvas (blog.ixk.me exact 60-vertex progressive draw)
   3. Global Ctrl+K Command Palette
*/
(function(){
  if (localStorage.getItem('cat-theme') === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
  }
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Coline Architectural Geometric Hairline Canvas (exact blog.ixk.me module 55856 rhythm)
  var mesh = document.getElementById('coline-mesh');
  if (mesh && !document.body.classList.contains('post-void')) {
    var ctx = mesh.getContext('2d');
    var rafId = 0;

    function drawColine(instant) {
      if (rafId) cancelAnimationFrame(rafId);
      var W = window.innerWidth;
      var H = window.innerHeight;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      mesh.width = Math.floor(W * dpr);
      mesh.height = Math.floor(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      var isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      var rgb = isDark ? '255,255,255' : '0,0,0';
      // Stratified 10x6 grid jitter so 60 vertices always cover the entire viewport evenly (never clumping in one corner)
      var cols = 10, rows = 6;
      var cw = (W + 200) / cols, ch = (H + 200) / rows;
      var pts = [];
      for (var r = 0; r < rows; r++) {
        for (var c = 0; c < cols; c++) {
          pts.push([
            -100 + (c + 0.15 + Math.random() * 0.7) * cw,
            -100 + (r + 0.15 + Math.random() * 0.7) * ch
          ]);
        }
      }
      var maxDist = Math.min(W, H) * 0.42;
      ctx.lineWidth = 0.30;

      function drawVertex(i) {
        for (var j = i + 1; j < pts.length; j++) {
          var dx = pts[i][0] - pts[j][0];
          var dy = pts[i][1] - pts[j][1];
          if (Math.hypot(dx, dy) < maxDist && Math.random() > 0.48) {
            var alpha = (0.09 + Math.random() * 0.13).toFixed(3);
            ctx.strokeStyle = 'rgba(' + rgb + ',' + alpha + ')';
            ctx.beginPath();
            ctx.moveTo(pts[i][0], pts[i][1]);
            ctx.lineTo(pts[j][0], pts[j][1]);
            ctx.stroke();
          }
        }
      }

      if (instant || reduced) {
        for (var k = 0; k < pts.length; k++) drawVertex(k);
        return;
      }

      var tick = 0;
      function step() {
        if (tick % 2 === 0) {
          var idx = tick / 2;
          if (idx < pts.length) drawVertex(idx);
          else return;
        }
        tick++;
        rafId = requestAnimationFrame(step);
      }
      rafId = requestAnimationFrame(step);
    }

    drawColine(false);
    var resizeTimer = 0;
    window.addEventListener('resize', function(){
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function(){ drawColine(true); }, 220);
    }, { passive: true });
  }

  // 2. Global Ctrl + K Command Palette
  var CMD_ITEMS = [
    { t: '开源项目矩阵 (6 Core Repos)', d: 'Xray / sing-box / ZeroLeak / IP 体检 / 调优 / Clash 一键命令', u: '/projects/', k: 'projects 项目 脚本 仓库' },
    { t: '原生双 ISP 住宅家宽 (ATT / Verizon / HiNet)', d: 'LooriHost 自营 · 实测与方案', u: '/residential.html', k: 'loori isp att verizon hinet 家宽' },
    { t: '关于猫e (自述)', d: '猫e的技术 & 生活日记 · 个人自述', u: '/about/', k: 'about 关于 猫e 自述' },
    { t: '100 分网络防泄漏在线自检', d: '10 秒检测 IP 纯净度 / DNS / WebRTC / 时区', u: '/check.html', k: 'check 自检 防漏 ip webrtc dns' },
    { t: 'Xray & 3x-ui 生产级一键脚本', d: '后量子加密 / 48 站优选非 CF SNI / 25MB 双模式', u: '/posts/xray-script/', k: 'xray 3x-ui reality 后量子 脚本' },
    { t: 'sing-box 极简一键脚本（256M 小鸡专用）', d: '仅占 ~20MB / REALITY + Hy2 端口跳跃', u: '/posts/singbox-script/', k: 'sing-box singbox hy2 hysteria2 256m 脚本' },
    { t: 'ZeroLeak · 108KB AI 零泄露隔离工作台', d: 'Claude / ChatGPT 独立进程防封 + 家宽体检', u: 'https://github.com/CatEacc/ZeroLeak', ext: true, k: 'zeroleak claude chatgpt 防封 沙箱' },
    { t: '三网线路怎么选：CN2 GIA / 9929 / CMIN2 / 4837', d: '国内 VIP 高架与反超售实话', u: '/posts/three-network-routes/', k: 'cn2 gia 9929 cmin2 4837 三网 线路' },
    { t: '真双 ISP 住宅家宽怎么验：6 条硬规则与打假 ping0', d: '大厂真实风控库、RDAP / PTR / IP2Location', u: '/posts/residential-isp-check/', k: '家宽 ntt ping0 ip2location scamalytics rdap ptr 假家宽' },
    { t: '为什么买了美国节点用 Claude / ChatGPT 还是封号？', d: '6 个隐形漏流坑排查', u: '/posts/claude-anti-ban/', k: 'claude chatgpt 封号 漏流' },
    { t: '文章归档与全部标签', d: '按时间与标签浏览全站文章', u: '/archives/', k: 'archives 归档 标签' },
    { t: '私信客服 (@yuanshenSHBot)', d: 'Telegram 客服机器人', u: 'https://t.me/yuanshenSHBot', ext: true, k: 'tg telegram 客服 购买' },
    { t: 'Telegram 频道 (@CatCryptoMaster)', d: '实测笔记与更新通知', u: 'https://t.me/CatCryptoMaster', ext: true, k: 'tg telegram 频道' }
  ];

  var backdrop = document.createElement('div');
  backdrop.className = 'cmd-backdrop';
  backdrop.innerHTML =
    '<div class="cmd-dialog" role="dialog" aria-modal="true" aria-label="快捷命令面板">' +
      '<div class="cmd-head">' +
        '<input type="text" class="cmd-input" placeholder="搜索脚本、文章、家宽或工具... (Esc 关闭)" autocomplete="off" />' +
        '<span class="cmd-kbd">ESC</span>' +
      '</div>' +
      '<div class="cmd-list"></div>' +
    '</div>';
  document.body.appendChild(backdrop);

  var input = backdrop.querySelector('.cmd-input');
  var listEl = backdrop.querySelector('.cmd-list');
  var activeIdx = 0;
  var filtered = CMD_ITEMS.slice();

  function renderCmd(){
    if (!filtered.length) {
      listEl.innerHTML = '<div class="cmd-empty">没有匹配结果，换个关键词试试</div>';
      return;
    }
    listEl.innerHTML = filtered.map(function(it, i){
      return '<a class="cmd-row' + (i === activeIdx ? ' active' : '') + '" href="' + it.u + '"' +
        (it.ext ? ' target="_blank" rel="noopener"' : '') + ' data-idx="' + i + '">' +
        '<div><b>' + it.t + '</b><span>' + it.d + '</span></div>' +
        '<em>' + (it.ext ? 'EXT ↗' : 'GO →') + '</em></a>';
    }).join('');
  }

  function openCmd(){
    backdrop.classList.add('open');
    input.value = '';
    filtered = CMD_ITEMS.slice();
    activeIdx = 0;
    renderCmd();
    setTimeout(function(){ input.focus(); }, 30);
  }
  function closeCmd(){ backdrop.classList.remove('open'); }

  input.addEventListener('input', function(){
    var q = input.value.trim().toLowerCase();
    filtered = !q ? CMD_ITEMS.slice() : CMD_ITEMS.filter(function(it){
      return (it.t + ' ' + it.d + ' ' + it.k).toLowerCase().indexOf(q) !== -1;
    });
    activeIdx = 0;
    renderCmd();
  });

  input.addEventListener('keydown', function(e){
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (filtered.length) { activeIdx = (activeIdx + 1) % filtered.length; renderCmd(); }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (filtered.length) { activeIdx = (activeIdx - 1 + filtered.length) % filtered.length; renderCmd(); }
    } else if (e.key === 'Enter' && filtered[activeIdx]) {
      e.preventDefault();
      var item = filtered[activeIdx];
      closeCmd();
      if (item.ext) window.open(item.u, '_blank', 'noopener');
      else window.location.href = item.u;
    }
  });

  backdrop.addEventListener('click', function(e){ if (e.target === backdrop) closeCmd(); });
  document.addEventListener('keydown', function(e){
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (backdrop.classList.contains('open')) closeCmd(); else openCmd();
    } else if (e.key === 'Escape' && backdrop.classList.contains('open')) {
      closeCmd();
    }
  });
  document.querySelectorAll('.cmd-trigger').forEach(function(btn){
    btn.addEventListener('click', function(e){ e.preventDefault(); openCmd(); });
  });
})();
