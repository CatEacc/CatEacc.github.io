/* CatEacc Cold-Silver Micro-Interactions (Ribbon Trail + 3D Tilt + Spotlight + Magnetic Buttons) */
(function(){
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if ('ontouchstart' in window && window.innerWidth < 900) return;

  // 1. Cold-Silver Cursor Ribbon Trail
  var cv = document.createElement('canvas');
  cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9999;';
  document.body.appendChild(cv);
  var ctx = cv.getContext('2d');
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  function resize(){
    cv.width = Math.floor(window.innerWidth * dpr);
    cv.height = Math.floor(window.innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  var pts = [];
  var MAX_PTS = 18;
  window.addEventListener('pointermove', function(e){
    pts.push({ x: e.clientX, y: e.clientY, t: performance.now() });
    if (pts.length > MAX_PTS) pts.shift();
  }, { passive: true });

  function drawRibbon(){
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    var now = performance.now();
    while (pts.length && now - pts[0].t > 260) pts.shift();
    if (pts.length > 2) {
      for (var i = 1; i < pts.length; i++) {
        var p0 = pts[i - 1], p1 = pts[i];
        var ratio = i / pts.length;
        var alpha = ratio * 0.55;
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.strokeStyle = 'rgba(244,244,245,' + alpha.toFixed(3) + ')';
        ctx.lineWidth = Math.max(0.6, ratio * 2.2);
        ctx.lineCap = 'round';
        ctx.stroke();
      }
    }
    requestAnimationFrame(drawRibbon);
  }
  requestAnimationFrame(drawRibbon);

  // 2. 3D Tilt + Cursor Spotlight on Cards (skip long prose article cards so reading stays rock-steady)
  var cards = document.querySelectorAll('.card:not(.no-tilt), .glass:not(.no-tilt)');
  cards.forEach(function(el){
    el.style.transition = 'transform 220ms cubic-bezier(.22,1,.36,1), border-color 220ms ease';
    el.addEventListener('pointermove', function(e){
      var r = el.getBoundingClientRect();
      var x = e.clientX - r.left, y = e.clientY - r.top;
      el.style.setProperty('--mx', x + 'px');
      el.style.setProperty('--my', y + 'px');
      var rx = ((y / r.height) - 0.5) * -4.2;
      var ry = ((x / r.width) - 0.5) * 4.2;
      el.style.transform = 'perspective(1100px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg) translateZ(0)';
    });
    el.addEventListener('pointerleave', function(){
      el.style.transform = 'perspective(1100px) rotateX(0deg) rotateY(0deg) translateZ(0)';
    });
  });

  // 3. Magnetic Buttons
  var btns = document.querySelectorAll('.btn, .cta-pill');
  btns.forEach(function(b){
    b.addEventListener('pointermove', function(e){
      var r = b.getBoundingClientRect();
      var dx = (e.clientX - (r.left + r.width / 2)) * 0.16;
      var dy = (e.clientY - (r.top + r.height / 2)) * 0.16;
      b.style.transform = 'translate3d(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px,0)';
    });
    b.addEventListener('pointerleave', function(){
      b.style.transform = '';
    });
  });
})();
