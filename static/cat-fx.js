/* CatEacc Lively Editorial Interactions Suite
   1. Unified Light/Dark Theme & Giscus Sync
   2. Switchable Canvas Background (Coline Geometric Hairlines / Drifting Sakura / Clean)
   3. Cyber Candy Ribbon Trail (Pink #ff1e7a -> Electric Blue #00a8ff, toggleable in panel)
   4. 3D Card Tilt + Cursor Spotlight + Magnetic Buttons
   5. Bottom-Right Control Panel + Scroll-Progress Back-to-Top + BGM Drawer
   6. Soft Click Ripple + Scroll Reveal + Click-to-Copy + Global Ctrl+K Command Palette
*/
(function(){
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isTouchNarrow = (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) || ('ontouchstart' in window && window.innerWidth < 900);
  var bgMode = localStorage.getItem('cat-bg') || 'clean';
  var trailOn = localStorage.getItem('cat-trail') !== 'off';

  // 0. Inject shared FX CSS so standalone static pages (start/residential/check) stay 100% in sync
  (function(){
    if (document.getElementById('cat-fx-injected')) return;
    var st = document.createElement('style');
    st.id = 'cat-fx-injected';
    st.textContent =
      '@property --beam-angle{syntax:"<angle>";initial-value:0deg;inherits:false}' +
      '.cat-panel-row.tri{margin-bottom:12px !important}.cat-panel-row.last{margin-bottom:0 !important}' +
      '.cat-spot{position:relative;--mx:50%;--my:50%;will-change:transform;transform-style:preserve-3d}' +
      '.cat-spot::before{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:3;opacity:0;transition:opacity .22s ease;background:radial-gradient(300px circle at var(--mx) var(--my),rgba(0,71,255,.13),rgba(6,182,212,.09) 46%,transparent 76%)}' +
      '[data-theme="dark"] .cat-spot::before{background:radial-gradient(300px circle at var(--mx) var(--my),rgba(59,130,246,.20),rgba(34,211,238,.13) 46%,transparent 76%)}' +
      '.cat-spot:hover::before{opacity:1}' +
      '.cat-beam::after{content:"";position:absolute;inset:0;border-radius:inherit;padding:2px;pointer-events:none;z-index:4;background:conic-gradient(from var(--beam-angle),transparent 0deg,transparent 230deg,#0047ff 285deg,#06b6d4 335deg,transparent 360deg);-webkit-mask:linear-gradient(#fff 0 0) content-box,linear-gradient(#fff 0 0);-webkit-mask-composite:xor;mask-composite:exclude;opacity:0;transition:opacity .26s ease;animation:cat-beam-spin 5s linear infinite}' +
      '.cat-beam:hover::after{opacity:1}' +
      '@keyframes cat-beam-spin{to{--beam-angle:360deg}}' +
      '.cat-ripple{position:fixed;width:12px;height:12px;border-radius:50%;pointer-events:none;z-index:999;border:1.5px solid rgba(24,24,27,.30);background:rgba(24,24,27,.05);transform:translate(-50%,-50%) scale(.4);opacity:.9;animation:cat-rip .52s cubic-bezier(.16,1,.3,1) forwards}' +
      '[data-theme="dark"] .cat-ripple{border-color:rgba(244,244,245,.42);background:rgba(244,244,245,.07)}' +
      '.prose pre.copy-failed::after{content:"复制失败，请手动复制";background:#dc2626;color:#ffffff;border-color:#dc2626}' +
      '@keyframes cat-rip{to{transform:translate(-50%,-50%) scale(3.4);opacity:0}}';
    document.head.appendChild(st);
  })();

  function escHtml(s){
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getTheme(){
    return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }
  function setTheme(next){
    if (next === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
    else document.documentElement.removeAttribute('data-theme');
    localStorage.setItem('cat-theme', next);
    var f = document.querySelector('iframe.giscus-frame');
    if (f && f.contentWindow) {
      f.contentWindow.postMessage({
        giscus: {
          setConfig: {
            theme: next === 'dark'
              ? 'https://cateacc.github.io/giscus-dark.css'
              : 'https://cateacc.github.io/giscus-light.css'
          }
        }
      }, 'https://giscus.app');
    }
    if (window._catRenderBg) window._catRenderBg(true);
    syncPanelUI();
  }

  if (localStorage.getItem('cat-theme') === 'dark' || localStorage.getItem('cat_theme') === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
  }

  var navThemeBtn = document.getElementById('navThemeBtn');
  if (navThemeBtn) {
    navThemeBtn.addEventListener('click', function(){
      setTheme(getTheme() === 'dark' ? 'light' : 'dark');
    });
  }

  // Mobile / Touch Tap-to-Open Dropdowns (first tap opens menu, second tap navigates, outside tap closes)
  (function(){
    var dropItems = Array.from(document.querySelectorAll('.nav-item')).filter(function(item){
      return !!item.querySelector('.nav-drop');
    });
    if (!dropItems.length) return;
    function closeAll(except){
      dropItems.forEach(function(it){ if (it !== except) it.classList.remove('drop-open'); });
    }
    var lastPointerType = 'mouse';
    document.addEventListener('pointerdown', function(e){ lastPointerType = e.pointerType || 'mouse'; }, { passive: true });
    dropItems.forEach(function(item){
      var link = item.querySelector('.nav-link');
      if (!link) return;
      link.addEventListener('click', function(e){
        var isTouch = lastPointerType === 'touch' || (window.matchMedia && window.matchMedia('(hover: none)').matches);
        if (!isTouch) return;
        if (!item.classList.contains('drop-open')) {
          e.preventDefault();
          closeAll(item);
          item.classList.add('drop-open');
        }
      });
    });
    document.addEventListener('click', function(e){
      if (!e.target.closest || !e.target.closest('.nav-item')) closeAll(null);
    });
  })();

  // 1. Switchable Background Canvas (Coline / Sakura / Clean)
  var mesh = document.getElementById('coline-mesh');
  if (mesh && !document.body.classList.contains('post-void')) {
    var ctx = mesh.getContext('2d');
    var rafId = 0;
    var sakuraStepFn = null;
    var lastSakuraTs = 0;

    function stopBg(){
      if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
      sakuraStepFn = null;
    }

    function setupCanvas(){
      var W = window.innerWidth, H = window.innerHeight;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      mesh.width = Math.floor(W * dpr);
      mesh.height = Math.floor(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      return { W: W, H: H };
    }

    function drawColine(instant){
      stopBg();
      var sz = setupCanvas();
      var isDark = getTheme() === 'dark';
      var rgb = isDark ? '255,255,255' : '0,0,0';
      var cols = 10, rows = 6;
      var cw = (sz.W + 200) / cols, ch = (sz.H + 200) / rows;
      var pts = [];
      for (var r = 0; r < rows; r++) {
        for (var c = 0; c < cols; c++) {
          pts.push([
            -100 + (c + 0.15 + Math.random() * 0.7) * cw,
            -100 + (r + 0.15 + Math.random() * 0.7) * ch
          ]);
        }
      }
      var maxDist = Math.min(sz.W, sz.H) * 0.42;
      ctx.lineWidth = 0.30;

      function drawVertex(i){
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
      function step(){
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

    function drawSakura(){
      stopBg();
      var sz = setupCanvas();
      var count = Math.min(28, Math.max(14, Math.floor(sz.W / 55)));
      var petals = [];
      for (var i = 0; i < count; i++) {
        petals.push({
          x: Math.random() * sz.W,
          y: Math.random() * sz.H,
          s: 6 + Math.random() * 7,
          vx: -0.35 - Math.random() * 0.55,
          vy: 0.45 + Math.random() * 0.7,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.025,
          sway: Math.random() * Math.PI * 2,
          op: 0.28 + Math.random() * 0.34
        });
      }
      lastSakuraTs = performance.now();
      function frame(ts){
        if (document.hidden) {
          rafId = 0;
          return;
        }
        var nowTs = typeof ts === 'number' ? ts : performance.now();
        var dt = lastSakuraTs ? Math.min(2.2, Math.max(0.5, (nowTs - lastSakuraTs) / 16.67)) : 1;
        lastSakuraTs = nowTs;
        ctx.clearRect(0, 0, sz.W, sz.H);
        var isDark = getTheme() === 'dark';
        var fill = isDark ? 'rgba(244,114,182,' : 'rgba(244,143,177,';
        for (var i = 0; i < petals.length; i++) {
          var p = petals[i];
          p.sway += 0.015 * dt;
          p.x += (p.vx + Math.sin(p.sway) * 0.35) * dt;
          p.y += p.vy * dt;
          p.rot += p.vrot * dt;
          if (p.y > sz.H + 20) { p.y = -15; p.x = Math.random() * (sz.W + 120); }
          if (p.x < -20) { p.x = sz.W + 15; }
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = fill + p.op.toFixed(2) + ')';
          ctx.beginPath();
          ctx.moveTo(0, -p.s * 0.6);
          ctx.bezierCurveTo(p.s * 0.65, -p.s * 0.5, p.s * 0.6, p.s * 0.55, 0, p.s * 0.75);
          ctx.bezierCurveTo(-p.s * 0.6, p.s * 0.55, -p.s * 0.65, -p.s * 0.5, 0, -p.s * 0.6);
          ctx.fill();
          ctx.restore();
        }
        if (!reduced && !document.hidden) rafId = requestAnimationFrame(frame);
        else rafId = 0;
      }
      sakuraStepFn = frame;
      if (reduced) {
        frame(lastSakuraTs);
      } else if (!document.hidden) {
        rafId = requestAnimationFrame(frame);
      }
    }

    document.addEventListener('visibilitychange', function(){
      if (bgMode !== 'sakura' || reduced) return;
      if (document.hidden) {
        if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
      } else if (sakuraStepFn && !rafId) {
        lastSakuraTs = performance.now();
        rafId = requestAnimationFrame(sakuraStepFn);
      }
    });

    window._catRenderBg = function(instant){
      if (bgMode === 'clean') { stopBg(); setupCanvas(); }
      else if (bgMode === 'sakura') { drawSakura(); }
      else { drawColine(instant); }
    };

    window._catRenderBg(false);
    var resizeTimer = 0;
    window.addEventListener('resize', function(){
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function(){ window._catRenderBg(true); }, 220);
    }, { passive: true });
  }

  // 2. Bottom-Right Floating Control Panel (skip on VOID post pages which have their own gear)
  var panelChips = {};
  function syncPanelUI(){
    var t = getTheme();
    if (panelChips.theme) {
      panelChips.theme.forEach(function(b){ b.classList.toggle('active', b.getAttribute('data-val') === t); });
    }
    if (panelChips.bg) {
      panelChips.bg.forEach(function(b){ b.classList.toggle('active', b.getAttribute('data-val') === bgMode); });
    }
    if (panelChips.trail) {
      var tv = trailOn ? 'on' : 'off';
      panelChips.trail.forEach(function(b){ b.classList.toggle('active', b.getAttribute('data-val') === tv); });
    }
  }

  if (!document.body.classList.contains('post-void')) {
    var fab = document.createElement('div');
    fab.className = 'cat-fab';
    fab.innerHTML =
      '<div class="cat-panel" id="catPanel" role="dialog" aria-label="控制面板">' +
        '<div class="cat-panel-ttl">主题模式</div>' +
        '<div class="cat-panel-row">' +
          '<button type="button" class="cat-chip" data-kind="theme" data-val="light">浅色</button>' +
          '<button type="button" class="cat-chip" data-kind="theme" data-val="dark">暗色</button>' +
        '</div>' +
        '<div class="cat-panel-ttl">背景底纹</div>' +
        '<div class="cat-panel-row tri">' +
          '<button type="button" class="cat-chip" data-kind="bg" data-val="coline">细线</button>' +
          '<button type="button" class="cat-chip" data-kind="bg" data-val="sakura">樱花</button>' +
          '<button type="button" class="cat-chip" data-kind="bg" data-val="clean">纯净</button>' +
        '</div>' +
        '<div class="cat-panel-ttl">鼠标拖尾</div>' +
        '<div class="cat-panel-row last">' +
          '<button type="button" class="cat-chip" data-kind="trail" data-val="on">开启</button>' +
          '<button type="button" class="cat-chip" data-kind="trail" data-val="off">关闭</button>' +
        '</div>' +
      '</div>' +
      '<button type="button" class="cat-fab-btn cat-fab-top" id="catTopBtn" title="回到顶部" aria-label="回到顶部">' +
        '<svg class="ring" viewBox="0 0 42 42"><circle id="catRing" cx="21" cy="21" r="19" stroke-dasharray="119.38" stroke-dashoffset="119.38"/></svg>' +
        '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M18 15l-6-6-6 6"/></svg>' +
      '</button>' +
      '<button type="button" class="cat-fab-btn" id="catPanelBtn" title="控制面板" aria-label="控制面板">' +
        '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.08a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.08a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>' +
      '</button>';
    document.body.appendChild(fab);

    var panel = document.getElementById('catPanel');
    var panelBtn = document.getElementById('catPanelBtn');
    var topBtn = document.getElementById('catTopBtn');
    var ring = document.getElementById('catRing');
    panelChips.theme = Array.from(panel.querySelectorAll('[data-kind="theme"]'));
    panelChips.bg = Array.from(panel.querySelectorAll('[data-kind="bg"]'));
    panelChips.trail = Array.from(panel.querySelectorAll('[data-kind="trail"]'));
    syncPanelUI();

    panelBtn.addEventListener('click', function(e){
      e.stopPropagation();
      panel.classList.toggle('open');
    });
    document.addEventListener('click', function(e){
      if (!fab.contains(e.target)) panel.classList.remove('open');
    });
    panelChips.theme.forEach(function(b){
      b.addEventListener('click', function(){ setTheme(b.getAttribute('data-val')); });
    });
    panelChips.bg.forEach(function(b){
      b.addEventListener('click', function(){
        bgMode = b.getAttribute('data-val');
        localStorage.setItem('cat-bg', bgMode);
        if (window._catRenderBg) window._catRenderBg(false);
        syncPanelUI();
      });
    });
    panelChips.trail.forEach(function(b){
      b.addEventListener('click', function(){
        trailOn = b.getAttribute('data-val') === 'on';
        localStorage.setItem('cat-trail', trailOn ? 'on' : 'off');
        if (!trailOn && window._catStopTrail) window._catStopTrail();
        syncPanelUI();
      });
    });
    topBtn.addEventListener('click', function(){
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    function onScrollFab(){
      var max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      var pct = Math.min(1, Math.max(0, window.scrollY / max));
      topBtn.classList.toggle('show', window.scrollY > 240);
      if (ring) ring.style.strokeDashoffset = (119.38 * (1 - pct)).toFixed(2);
    }
    window.addEventListener('scroll', onScrollFab, { passive: true });
    onScrollFab();
  }

  // 3. Bottom-Left Collapsible Ambient BGM Drawer (Zero-dependency Web Audio pure-tone music box)
  (function(){
    var TRACKS = [
      { name: '青空之蓝 · Music Box', sub: '日系八音盒纯音', bpm: 108, wave: 'sine', notes: [523.25,659.25,783.99,987.77,783.99,659.25,587.33,739.99,880.00,739.99,523.25,659.25,783.99,1046.50,880.00,783.99] },
      { name: '星夜电台 · Rainy Piano', sub: '柔和电钢慢板', bpm: 84, wave: 'triangle', notes: [261.63,329.63,392.00,493.88,440.00,392.00,329.63,293.66,349.23,440.00,523.25,493.88,392.00,329.63,293.66,261.63] },
      { name: '深夜机房 · Lo-Fi Drift', sub: '低饱和治愈和弦', bpm: 76, wave: 'sine', notes: [220.00,261.63,329.63,392.00,293.66,349.23,440.00,523.25,246.94,293.66,392.00,493.88,261.63,329.63,392.00,440.00] }
    ];
    var idx = 0, playing = false, audioCtx = null, master = null, timer = 0, step = 0, vol = 0.35;

    var bgm = document.createElement('div');
    bgm.className = 'cat-bgm';
    bgm.innerHTML =
      '<div class="cat-bgm-body">' +
        '<div class="cat-bgm-head">' +
          '<div><div class="cat-bgm-name" id="bgmName"></div><div class="cat-bgm-sub" id="bgmSub"></div></div>' +
          '<div class="cat-bgm-eq" aria-hidden="true"><i></i><i></i><i></i></div>' +
        '</div>' +
        '<div class="cat-bgm-ctrl">' +
          '<button type="button" class="cat-bgm-btn" id="bgmPrev" title="上一曲" aria-label="上一曲">&#9664;</button>' +
          '<button type="button" class="cat-bgm-btn play" id="bgmPlay" title="播放/暂停" aria-label="播放或暂停">&#9654;</button>' +
          '<button type="button" class="cat-bgm-btn" id="bgmNext" title="下一曲" aria-label="下一曲">&#9654;&#9654;</button>' +
          '<input type="range" class="cat-bgm-vol" id="bgmVol" min="0" max="1" step="0.05" value="0.35" aria-label="音量" />' +
        '</div>' +
      '</div>' +
      '<button type="button" class="cat-bgm-tab" id="bgmTab" title="展开/收起轻音乐" aria-label="展开或收起轻音乐">' +
        '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>' +
      '</button>';
    document.body.appendChild(bgm);

    var nameEl = document.getElementById('bgmName');
    var subEl = document.getElementById('bgmSub');
    var playBtn = document.getElementById('bgmPlay');
    var tabBtn = document.getElementById('bgmTab');
    var volEl = document.getElementById('bgmVol');

    function renderTrack(){
      nameEl.textContent = TRACKS[idx].name;
      subEl.textContent = TRACKS[idx].sub;
    }
    renderTrack();

    function ensureAudio(){
      if (!audioCtx) {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return false;
        audioCtx = new AC();
        master = audioCtx.createGain();
        master.gain.value = vol * 0.22;
        master.connect(audioCtx.destination);
      }
      if (audioCtx.state === 'suspended') audioCtx.resume();
      return true;
    }

    function playNote(){
      if (!playing || !audioCtx) return;
      var tr = TRACKS[idx];
      var freq = tr.notes[step % tr.notes.length];
      step++;
      var now = audioCtx.currentTime;
      var osc = audioCtx.createOscillator();
      var g = audioCtx.createGain();
      osc.type = tr.wave;
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.45, now + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 1.35);
      osc.connect(g);
      g.connect(master);
      osc.onended = function(){
        try { osc.disconnect(); } catch (_) {}
        try { g.disconnect(); } catch (_) {}
      };
      osc.start(now);
      osc.stop(now + 1.4);

      if (step % 4 === 1) {
        var bass = audioCtx.createOscillator();
        var bg = audioCtx.createGain();
        bass.type = 'sine';
        bass.frequency.setValueAtTime(freq * 0.5, now);
        bg.gain.setValueAtTime(0.0001, now);
        bg.gain.exponentialRampToValueAtTime(0.24, now + 0.08);
        bg.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);
        bass.connect(bg);
        bg.connect(master);
        bass.onended = function(){
          try { bass.disconnect(); } catch (_) {}
          try { bg.disconnect(); } catch (_) {}
        };
        bass.start(now);
        bass.stop(now + 2.25);
      }
      timer = setTimeout(playNote, Math.round(60000 / tr.bpm));
    }

    function setPlaying(next){
      if (next) {
        if (!ensureAudio()) return;
        playing = true;
        bgm.classList.add('playing');
        playBtn.innerHTML = '&#10074;&#10074;';
        clearTimeout(timer);
        playNote();
      } else {
        playing = false;
        bgm.classList.remove('playing');
        playBtn.innerHTML = '&#9654;';
        clearTimeout(timer);
      }
    }

    tabBtn.addEventListener('click', function(){ bgm.classList.toggle('open'); });
    playBtn.addEventListener('click', function(){ setPlaying(!playing); });
    document.getElementById('bgmPrev').addEventListener('click', function(){
      idx = (idx - 1 + TRACKS.length) % TRACKS.length; step = 0; renderTrack();
      if (playing) { clearTimeout(timer); playNote(); }
    });
    document.getElementById('bgmNext').addEventListener('click', function(){
      idx = (idx + 1) % TRACKS.length; step = 0; renderTrack();
      if (playing) { clearTimeout(timer); playNote(); }
    });
    volEl.addEventListener('input', function(){
      vol = parseFloat(volEl.value);
      if (master && audioCtx) master.gain.setTargetAtTime(vol * 0.22, audioCtx.currentTime, 0.05);
    });
  })();

  // 4. Soft Click Ripple + Scroll Reveal + Cyber Candy Ribbon Trail + 3D Tilt & Spotlight + Magnetic Buttons
  if (!reduced) {
    document.addEventListener('pointerdown', function(e){
      if (e.button !== 0) return;
      var r = document.createElement('span');
      r.className = 'cat-ripple';
      r.style.left = e.clientX + 'px';
      r.style.top = e.clientY + 'px';
      document.body.appendChild(r);
      setTimeout(function(){ r.remove(); }, 540);
    }, { passive: true });

    var targets = document.querySelectorAll('.ixk-post, .void-card, .proj-card');
    if (targets.length && 'IntersectionObserver' in window) {
      var io = new IntersectionObserver(function(entries){
        entries.forEach(function(en){
          if (en.isIntersecting) {
            en.target.classList.add('shown');
            setTimeout(function(){
              en.target.classList.remove('cat-reveal', 'shown');
              en.target.style.transitionDelay = '';
            }, 460);
            io.unobserve(en.target);
          }
        });
      }, { threshold: 0.04, rootMargin: '0px 0px -12px 0px' });
      targets.forEach(function(el, i){
        el.classList.add('cat-reveal');
        el.style.transitionDelay = Math.min(i * 35, 160) + 'ms';
        io.observe(el);
      });
    }

    if (!isTouchNarrow) {
      // 4.1 Klein Electric Blue + Ice Cyan Cursor Ribbon Trail
      var tcv = document.createElement('canvas');
      tcv.setAttribute('aria-hidden', 'true');
      tcv.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9999;';
      document.body.appendChild(tcv);
      var tctx = tcv.getContext('2d');
      var tdpr = Math.min(window.devicePixelRatio || 1, 2);
      function resizeTrail(){
        tcv.width = Math.floor(window.innerWidth * tdpr);
        tcv.height = Math.floor(window.innerHeight * tdpr);
        tctx.setTransform(tdpr, 0, 0, tdpr, 0, 0);
      }
      resizeTrail();
      window.addEventListener('resize', resizeTrail, { passive: true });

      var pts = [];
      var MAX_PTS = 24;
      var ribbonRunning = false;

      function drawRibbon(){
        tctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        if (!trailOn) {
          pts.length = 0;
          ribbonRunning = false;
          return;
        }
        var now = performance.now();
        while (pts.length && now - pts[0].t > 280) pts.shift();
        if (pts.length === 0) {
          ribbonRunning = false;
          return;
        }
        if (pts.length > 2) {
          var isDarkTrail = getTheme() === 'dark';
          for (var i = 1; i < pts.length; i++) {
            var p0 = pts[i - 1], p1 = pts[i];
            var ratio = i / pts.length;
            var alpha = isDarkTrail ? (ratio * 0.68) : (ratio * 0.34);
            tctx.beginPath();
            tctx.moveTo(p0.x, p0.y);
            tctx.lineTo(p1.x, p1.y);
            tctx.strokeStyle = isDarkTrail
              ? ('rgba(244,244,245,' + alpha.toFixed(3) + ')')
              : ('rgba(24,24,27,' + alpha.toFixed(3) + ')');
            tctx.lineWidth = Math.max(0.7, ratio * 2.5);
            tctx.lineCap = 'round';
            tctx.stroke();
          }
        }
        requestAnimationFrame(drawRibbon);
      }

      window._catStopTrail = function(){
        pts.length = 0;
        tctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      };

      window.addEventListener('pointermove', function(e){
        if (!trailOn) return;
        pts.push({ x: e.clientX, y: e.clientY, t: performance.now() });
        if (pts.length > MAX_PTS) pts.shift();
        if (!ribbonRunning && trailOn) {
          ribbonRunning = true;
          requestAnimationFrame(drawRibbon);
        }
      }, { passive: true });

      // 4.2 Expressive 3D Card Tilt + Cursor Spotlight + Flowing Border Beam (site-wide)
      var tiltSel = '.cat-spot, .zk-card, .void-card, .proj-item, .about-portrait, .card, .step, .exit-box, .pipe-item, .v-pn-card, .v-ad';
      var spotCards = document.querySelectorAll(tiltSel);
      spotCards.forEach(function(el){
        if (el.classList.contains('no-tilt')) return;
        // Skip wrapping panel containers whose inner .step/.exit-box cards tilt independently
        if (el.classList.contains('panel') && el.querySelector('.step')) return;
        el.classList.add('cat-spot');
        if (!el.classList.contains('pipe-item') && !el.classList.contains('step')) el.classList.add('cat-beam');
        el.addEventListener('pointerenter', function(){
          el.classList.remove('cat-reveal', 'shown');
          el.style.transitionDelay = '';
        });
        el.addEventListener('pointermove', function(e){
          var r = el.getBoundingClientRect();
          if (r.width < 40 || r.height < 28) return;
          var x = e.clientX - r.left, y = e.clientY - r.top;
          el.style.setProperty('--mx', x.toFixed(1) + 'px');
          el.style.setProperty('--my', y.toFixed(1) + 'px');
          var nx = (x / r.width) - 0.5;
          var ny = (y / r.height) - 0.5;
          var isProj = el.classList.contains('proj-item');
          var mult = r.height > 620 ? 6 : (isProj ? 14 : (r.width > 640 ? 16 : 19));
          var rx = ny * -mult;
          var ry = nx * mult;
          el.style.transition = 'transform 80ms cubic-bezier(.22,1,.36,1), box-shadow 200ms ease, border-color 200ms ease';
          el.style.transform = 'perspective(780px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg) translateY(-4px) scale(1.018)';
        });
        el.addEventListener('pointerleave', function(){
          el.style.transition = 'transform 360ms cubic-bezier(.22,1,.36,1), box-shadow 200ms ease, border-color 200ms ease';
          el.style.transform = 'perspective(780px) rotateX(0deg) rotateY(0deg) translateY(0) scale(1)';
        });
      });

      // 4.3 Magnetic Buttons (site-wide)
      var magSel = '.cmd-trigger, .theme-trigger, .cat-fab-btn, .arc-cat-btn, .arc-tag-btn, .proj-copy, .btn, .dev-btn, .copy-btn, .nav-btn, .m-btn, .m-cbtn';
      var magBtns = document.querySelectorAll(magSel);
      magBtns.forEach(function(b){
        b.addEventListener('pointermove', function(e){
          var r = b.getBoundingClientRect();
          var dx = Math.max(-5.5, Math.min(5.5, (e.clientX - (r.left + r.width / 2)) * 0.24));
          var dy = Math.max(-5.5, Math.min(5.5, (e.clientY - (r.top + r.height / 2)) * 0.24));
          b.style.transform = 'translate3d(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px,0)';
        });
        b.addEventListener('pointerleave', function(){
          b.style.transform = '';
        });
      });
    }
  }

  // 4.5 Click-to-Copy on all .prose pre code blocks
  function execCopyFallback(txt){
    var ta = document.createElement('textarea');
    ta.value = txt;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:-9999px;left:-9999px;opacity:0';
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, txt.length);
    var ok = false;
    try { ok = !!document.execCommand('copy'); } catch (_) { ok = false; }
    ta.remove();
    return ok;
  }

  document.querySelectorAll('.prose pre').forEach(function(pre){
    pre.title = '点击复制整段命令';
    pre.addEventListener('click', function(){
      var sel = window.getSelection && window.getSelection().toString();
      if (sel) return;
      var txt = (pre.querySelector('code') ? pre.querySelector('code').innerText : pre.innerText).trim();
      if (!txt) return;
      function done(){
        pre.classList.remove('copy-failed');
        pre.classList.add('copied');
        clearTimeout(pre._cpTm);
        pre._cpTm = setTimeout(function(){ pre.classList.remove('copied'); }, 1500);
      }
      function fail(){
        pre.classList.remove('copied');
        pre.classList.add('copy-failed');
        clearTimeout(pre._cpTm);
        pre._cpTm = setTimeout(function(){ pre.classList.remove('copy-failed'); }, 2200);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(done).catch(function(){
          if (execCopyFallback(txt)) done();
          else fail();
        });
      } else if (execCopyFallback(txt)) {
        done();
      } else {
        fail();
      }
    });
  });

  // 5. Global Ctrl + K Command Palette (Static pages + Dynamic Hugo posts)
  var STATIC_CMD_ITEMS = [
    { t: '30 秒客户端上手指南 (Windows / Mac / iOS / Android)', d: '选设备照着点：v2rayN / 小火箭 / v2rayNG 导入与 AI 防漏规则', u: '/start.html', k: 'start guide v2rayn v2rayng shadowrocket 小火箭 上手 导入 教程' },
    { t: '开源项目矩阵 (6 Core Repos)', d: 'Xray / sing-box / ZeroLeak / IP 体检 / 调优 / Clash 一键命令', u: '/projects/', k: 'projects 项目 脚本 仓库' },
    { t: '原生双 ISP 住宅家宽 (ATT / Verizon / HiNet)', d: 'LooriHost 自营 · 实测与方案', u: '/residential.html', k: 'loori isp att verizon hinet 家宽' },
    { t: '日常碎碎念', d: '随时记下来的想法、吐槽和生活碎片', u: '/notes/', k: 'notes 碎碎念 日常 动态 生活' },
    { t: '关于猫e (自述)', d: '猫e的技术 & 生活日记 · 个人自述', u: '/about/', k: 'about 关于 猫e 自述' },
    { t: '100 分网络防泄漏在线自检', d: '10 秒检测 IP 纯净度 / DNS / WebRTC / 时区', u: '/check.html', k: 'check 自检 防漏 ip webrtc dns' },
    { t: '文章归档与全部标签', d: '按三大栏目与标签浏览全站文章', u: '/archives/', k: 'archives 归档 标签 技术科普 折腾实战 游记见闻' },
    { t: '48 站非 CF 优选 SNI 实时看板', d: '每日自动测速筛选 · REALITY 优选域名', u: 'https://github.com/CatEacc/vps-xray-runbook/blob/main/SNI_STATUS.md', ext: true, k: 'sni 看板 reality 域名' },
    { t: '私信客服 (@yuanshenSHBot)', d: 'Telegram 客服机器人', u: 'https://t.me/yuanshenSHBot', ext: true, k: 'tg telegram 客服 购买' },
    { t: 'Telegram 频道 (@CatCryptoMaster)', d: '实测笔记与更新通知', u: 'https://t.me/CatCryptoMaster', ext: true, k: 'tg telegram 频道' }
  ];
  var CMD_ITEMS = [];
  var postsFetchState = 0;
  function rebuildCmdItems(){
    CMD_ITEMS = (Array.isArray(window.__CAT_POSTS__) ? window.__CAT_POSTS__ : []).concat(STATIC_CMD_ITEMS);
  }
  rebuildCmdItems();

  var backdrop = document.createElement('div');
  backdrop.className = 'cmd-backdrop';
  backdrop.innerHTML =
    '<div class="cmd-dialog" role="dialog" aria-modal="true" aria-label="快捷命令面板">' +
      '<div class="cmd-head">' +
        '<input type="text" class="cmd-input" placeholder="想要找点什么呢？输入脚本、文章或工具... (Esc 关闭)" autocomplete="off" />' +
        '<span class="cmd-kbd">ESC</span>' +
      '</div>' +
      '<div class="cmd-list"></div>' +
    '</div>';
  document.body.appendChild(backdrop);

  var input = backdrop.querySelector('.cmd-input');
  var listEl = backdrop.querySelector('.cmd-list');
  var activeIdx = 0;
  var filtered = CMD_ITEMS.slice();

  function applyCmdFilter(){
    var q = input.value.trim().toLowerCase();
    filtered = !q ? CMD_ITEMS.slice() : CMD_ITEMS.filter(function(it){
      return ((it.t || '') + ' ' + (it.d || '') + ' ' + (it.k || '')).toLowerCase().indexOf(q) !== -1;
    });
    if (activeIdx >= filtered.length) activeIdx = 0;
  }

  function renderCmd(){
    if (!filtered.length) {
      listEl.innerHTML = '<div class="cmd-empty">没有匹配结果，换个关键词试试</div>';
      return;
    }
    listEl.innerHTML = filtered.map(function(it, i){
      var safeU = escHtml(it.u);
      var safeT = escHtml(it.t);
      var safeD = escHtml(it.d);
      var safeK = escHtml(it.k);
      return '<a class="cmd-row' + (i === activeIdx ? ' active' : '') + '" href="' + safeU + '"' +
        (it.ext ? ' target="_blank" rel="noopener"' : '') + ' data-idx="' + i + '" data-kw="' + safeK + '">' +
        '<div><b>' + safeT + '</b><span>' + safeD + '</span></div>' +
        '<em>' + (it.ext ? 'EXT ↗' : 'GO →') + '</em></a>';
    }).join('');
  }

  function openCmd(){
    backdrop.classList.add('open');
    input.value = '';
    activeIdx = 0;
    applyCmdFilter();
    renderCmd();
    if (!Array.isArray(window.__CAT_POSTS__) && postsFetchState === 0) {
      postsFetchState = 1;
      fetch('/search-index.json')
        .then(function(r){ return r.ok ? r.json() : null; })
        .then(function(arr){
          if (Array.isArray(arr)) {
            window.__CAT_POSTS__ = arr;
            postsFetchState = 2;
            rebuildCmdItems();
            applyCmdFilter();
            renderCmd();
          } else {
            postsFetchState = 0;
          }
        })
        .catch(function(){ postsFetchState = 0; });
    }
    setTimeout(function(){ input.focus(); }, 30);
  }
  function closeCmd(){ backdrop.classList.remove('open'); }

  input.addEventListener('input', function(){
    activeIdx = 0;
    applyCmdFilter();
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
