/* CatEacc Light Editorial Interactions Suite
   1. Coline Architectural Geometric Hairline Canvas (blog.ixk.me exact rhythm, progressive 60-vertex draw)
   2. Stagger Reveal
   3. Global Ctrl+K Command Palette
*/
(function(){
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Stagger Reveal
  var staggers = document.querySelectorAll('.stagger');
  if (staggers.length) {
    if (reduced) {
      staggers.forEach(function(el){ el.classList.add('in', 'ready'); });
    } else {
      staggers.forEach(function(el, idx){
        var delay = parseInt(el.getAttribute('data-delay') || String(idx * 55), 10);
        setTimeout(function(){
          el.classList.add('in', 'ready');
        }, delay);
      });
    }
  }

  // 2. Coline Architectural Geometric Hairline Canvas (no dots, 60 vertices, bleed +-100px, threshold min(W,H)/2)
  var mesh = document.getElementById('coline-mesh');
  if (mesh && !document.body.classList.contains('post-magazine')) {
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

      var pts = [];
      for (var n = 0; n < 60; n++) {
        pts.push([Math.random() * (W + 200) - 100, Math.random() * (H + 200) - 100]);
      }
      var maxDist = Math.min(W, H) / 2;
      ctx.lineWidth = 0.65;

      function drawVertex(i) {
        for (var j = i + 1; j < pts.length; j++) {
          var dx = pts[i][0] - pts[j][0];
          var dy = pts[i][1] - pts[j][1];
          if (Math.hypot(dx, dy) < maxDist && Math.random() > 0.5) {
            var alpha = (0.11 + Math.random() * 0.14).toFixed(3);
            ctx.strokeStyle = 'rgba(24,24,27,' + alpha + ')';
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

  // 3. Global Ctrl + K Command Palette
  var CMD_ITEMS = [
    { t: '原生双 ISP 住宅家宽 (ATT / Verizon / HiNet)', d: 'LooriHost 自营 · 实测与方案', u: '/residential.html', k: 'loori isp att verizon hinet 家宽' },
    { t: '关于猫e (About Me)', d: '猫e的技术 & 生活日记 · 个人自述', u: '/about/', k: 'about 关于 猫e 自述' },
    { t: '100 分网络防泄漏在线自检', d: '10 秒检测 IP 纯净度 / DNS / WebRTC / 时区', u: '/check.html', k: 'check 自检 防漏 ip webrtc dns' },
    { t: 'Xray & 3x-ui 生产级一键脚本', d: '后量子加密 / 48 站优选非 CF SNI / 25MB 双模式', u: '/posts/xray-script/', k: 'xray 3x-ui reality 后量子 脚本' },
    { t: 'sing-box 极简一键脚本（256M 小鸡专用）', d: '仅占 ~20MB / REALITY + Hy2 端口跳跃', u: '/posts/singbox-script/', k: 'sing-box singbox hy2 hysteria2 256m 脚本' },
    { t: 'ZeroLeak · 108KB AI 零泄露隔离工作台', d: 'Claude / ChatGPT 独立进程防封 + 家宽体检', u: 'https://github.com/CatEacc/ZeroLeak', ext: true, k: 'zeroleak claude chatgpt 防封 沙箱' },
    { t: 'Xray 一键搭建保姆图文教程', d: '从买 VPS 到全端导入', u: '/posts/xray-beginner-guide/', k: 'xray 教程 保姆 图文' },
    { t: '256M 小鸡 sing-box 一键搭建保姆图文教程', d: '低内存优化与客户端导入', u: '/posts/singbox-beginner-guide/', k: 'sing-box 256m 教程 保姆' },
    { t: 'Claude 双容器零泄露沙箱保姆图文教程', d: 'Docker 物理断网锁防漏方案', u: '/posts/claude-docker-sandbox-guide/', k: 'claude docker 沙箱 断网锁' },
    { t: '三网线路怎么选：CN2 GIA / 9929 / CMIN2 / 4837', d: '国内 VIP 高架与反超售实话', u: '/posts/three-network-routes/', k: 'cn2 gia 9929 cmin2 4837 三网 线路' },
    { t: '真双 ISP 住宅家宽怎么验：6 条硬规则与打假 ping0', d: '大厂真实风控库、RDAP / PTR / IP2Location', u: '/posts/residential-isp-check/', k: '家宽 ntt ping0 ip2location scamalytics rdap ptr 假家宽' },
    { t: '为什么美国家宽会被 Google / Meta 送中？', d: '/24 居民楼连坐原理与廉价 SOCKS5 避坑', u: '/posts/ip-send-to-china-and-socks5-trap/', k: '送中 meta google 私有库 24 连坐 socks5 假家宽' },
    { t: '什么是大内网与 CGNAT？破除换区炸号迷思', d: '37 亿 IPv4 现实、五维风控与 VPS 大白话', u: '/posts/cgnat-ipv4-and-risk-myths/', k: '大内网 cgnat ipv4 换区 炸号 tg 风控 vps' },
    { t: '线路与协议扫盲：直连 / 中转 / 专线与协议选型', d: 'REALITY / VLESS Encryption / Hysteria 2', u: '/posts/protocols-and-lines-guide/', k: 'iplc iepl 专线 reality vless encryption xhttp 协议' },
    { t: 'Hysteria 2 深度拆解：Brutal / 0-RTT / 端口跳跃', d: '含 BBRv1 vs BBRv3 跨境实测结论', u: '/posts/hysteria2-deep-dive/', k: 'hysteria2 hy2 brutal quic 端口跳跃 bbrv1 bbrv3' },
    { t: '为什么测速 500M 看视频却转圈？QoS 与排障', d: '路由器单核 CPU、TG 关自动下载与 Downdetector', u: '/posts/qos-router-and-tg-troubleshoot/', k: 'qos 路由器 cpu tg telegram 转圈 downdetector' },
    { t: '节点测速与延迟真相：TCPing / Connect / RTT', d: '中转与直连测法、统一延迟、150ms 美国真相', u: '/posts/latency-and-speedtest/', k: 'tcping connect rtt 测速 延迟 统一延迟 shadowrocket' },
    { t: '为什么开代理后国内 App 变慢了？DNS 分流实操', d: 'Split DNS 与防 DNS 泄露自检', u: '/posts/dns-split-and-leak/', k: 'dns 分流 泄露 doh 国内慢' },
    { t: '代理模式与 TUN 简明指南：Rule / Global / Direct', d: 'System Proxy vs TUN 与定位原理', u: '/posts/proxy-modes-and-tun/', k: 'rule global direct tun 系统代理 模式' },
    { t: '为什么买了美国节点用 Claude / ChatGPT 还是封号？', d: '6 个隐形漏流坑排查', u: '/posts/claude-anti-ban/', k: 'claude chatgpt 封号 漏流' },
    { t: '48 站非 CF 优选 SNI 实时看板', d: '每日自动测速筛选', u: 'https://github.com/CatEacc/vps-xray-runbook/blob/main/SNI_STATUS.md', ext: true, k: 'sni 看板 reality' },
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
  function closeCmd(){
    backdrop.classList.remove('open');
  }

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

  backdrop.addEventListener('click', function(e){
    if (e.target === backdrop) closeCmd();
  });

  document.addEventListener('keydown', function(e){
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (backdrop.classList.contains('open')) closeCmd(); else openCmd();
    } else if (e.key === 'Escape' && backdrop.classList.contains('open')) {
      closeCmd();
    }
  });

  document.querySelectorAll('.cmd-trigger').forEach(function(btn){
    btn.addEventListener('click', function(e){
      e.preventDefault();
      openCmd();
    });
  });
})();
