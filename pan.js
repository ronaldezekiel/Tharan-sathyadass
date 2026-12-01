/* Art page: the drawings lie on one big sheet you can pan (drag / swipe / trackpad / arrow keys)
   and zoom (pinch, ctrl+wheel, double-click, buttons). Runs after script.js, which builds the
   figures, the lightbox and the photocopier reveal. Without JS the page keeps the plain grid. */
(function () {
  var grid = document.querySelector('.cut-grid');
  if (!grid || !window.WORKS) return;
  var figs = Array.prototype.slice.call(grid.querySelectorAll('figure.work'));
  if (!figs.length) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function el(tag, cls, html) { var n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; }

  /* ---- the sheet: x, y (top-left), width, tilt, per drawing. Kept close, in three loose rows. ---- */
  var SHEET = { w: 1960, h: 1620 };
  var PLACE = {
    'charcoal-15.jpg': [140, 140, 300, -1.2],  // elephant
    'charcoal-16.jpg': [520, 220, 440, .8],    // leopard on a branch
    'charcoal-04.jpg': [1040, 120, 300, -.6],  // woman with earrings
    'charcoal-07.jpg': [1420, 190, 300, 1],    // cow
    'charcoal-11.jpg': [130, 640, 320, -.9],   // building with dogs
    'charcoal-06.jpg': [530, 660, 460, .7],    // leopard resting
    'charcoal-17.jpg': [1070, 700, 420, -1],   // clouds
    'charcoal-02.jpg': [1560, 610, 280, .5],   // woman portrait
    'charcoal-03.jpg': [540, 1090, 290, -.7],  // man in a turban
    'charcoal-08.jpg': [930, 1070, 300, .9]    // elephant, line sketch
  };
  var START = { x: 980, y: 560 };

  /* ---- build stage ---- */
  var host = grid.parentNode;
  var stage = el('div', 'pan-stage'); stage.tabIndex = 0; stage.setAttribute('role', 'group');
  stage.setAttribute('aria-label', 'The drawings, laid out on one sheet. Drag to move around, arrow keys to pan, plus and minus to zoom.');
  var world = el('div', 'pan-world');
  world.style.width = SHEET.w + 'px'; world.style.height = SHEET.h + 'px';
  ['tl', 'tr', 'bl', 'br'].forEach(function (c) { world.appendChild(el('i', 'reg ' + c)); });
  host.insertBefore(stage, grid); stage.appendChild(world); world.appendChild(grid);
  grid.classList.add('is-pan');
  var sign = el('img', 'pan-sign'); sign.src = 'images/handwriting/tharan.png'; sign.alt = ''; sign.width = 181; sign.height = 88; sign.setAttribute('aria-hidden', 'true');
  sign.style.left = '1330px'; sign.style.top = '1340px'; world.appendChild(sign);
  var items = [];
  figs.forEach(function (f, i) {
    var key = (f.dataset.full || '').split('/').pop().replace('.png', '.jpg');
    var p = PLACE[key] || [150 + (i % 4) * 450, 200 + Math.floor(i / 4) * 520, 300, 0];
    f.style.left = p[0] + 'px'; f.style.top = p[1] + 'px'; f.style.setProperty('--pw', p[2] + 'px'); f.style.setProperty('--tilt', p[3] + 'deg');
    items.push({ f: f, x: p[0], y: p[1], w: p[2], h: 0 });
  });

  /* ---- controls ---- */
  var ui = el('div', 'pan-ui');
  ui.innerHTML = '<div class="pan-btns mono"><button type="button" data-z="-1" aria-label="Zoom out">&minus;</button><button type="button" data-z="1" aria-label="Zoom in">+</button><button type="button" class="pan-home" aria-label="Back to start">&#8634; start</button></div>';
  var hint = el('p', 'pan-hint mono', 'drag &middot; pinch &middot; tap a drawing to open');
  var map = el('div', 'pan-map'); map.setAttribute('aria-hidden', 'true');
  var vpBox = el('i', 'vp');
  stage.appendChild(hint); stage.appendChild(map); stage.appendChild(ui);

  /* ---- view state ---- */
  var st = { x: 0, y: 0, s: 1 }, minS = .3, maxS = 2, PAD = 50, vel = { x: 0, y: 0 }, raf = 0, tween = 0, touched = false;
  function vw() { return stage.clientWidth; } function vh() { return stage.clientHeight; }
  function homeScale() { return Math.min(.62, vh() / 1000, Math.max(.42, vw() / 1800)); }
  function fitMin() { minS = Math.max(.2, Math.min(vw() / SHEET.w, vh() / SHEET.h)); }
  function clamp() {
    var w = SHEET.w * st.s, h = SHEET.h * st.s;
    st.x = w + 2 * PAD <= vw() ? (vw() - w) / 2 : Math.min(PAD, Math.max(vw() - w - PAD, st.x));
    st.y = h + 2 * PAD <= vh() ? (vh() - h) / 2 : Math.min(PAD, Math.max(vh() - h - PAD, st.y));
  }
  var swapped = false;
  function apply() {
    clamp();
    world.style.transform = 'translate3d(' + st.x + 'px,' + st.y + 'px,0) scale(' + st.s + ')';
    var k = map.clientWidth / SHEET.w;
    var bx = Math.max(0, -st.x / st.s * k), by = Math.max(0, -st.y / st.s * k), bw = Math.min(SHEET.w * k, (-st.x + vw()) / st.s * k) - bx, bh = Math.min(SHEET.h * k, (-st.y + vh()) / st.s * k) - by;
    vpBox.style.cssText = 'left:' + bx + 'px;top:' + by + 'px;width:' + Math.max(2, bw) + 'px;height:' + Math.max(2, bh) + 'px';
    far();
    if (st.s > 1.15 && !swapped) { swapped = true; items.forEach(function (it) { var im = it.f.querySelector('.plate > img'); if (im && it.f.dataset.full) im.src = it.f.dataset.full; }); } // sharper files once zoomed in
  }
  function zoomAt(n, cx, cy) { n = Math.min(maxS, Math.max(minS, n)); var f = n / st.s; st.x = cx - (cx - st.x) * f; st.y = cy - (cy - st.y) * f; st.s = n; apply(); }
  function go(target, ms) { // animate to {x,y,s}
    cancelAnimationFrame(raf); cancelAnimationFrame(tween);
    if (reduce || !ms) { st.x = target.x; st.y = target.y; st.s = target.s; apply(); return; }
    var a = { x: st.x, y: st.y, s: st.s }, t0 = performance.now();
    (function f(now) {
      var q = Math.min(1, (now - t0) / ms); q = q < .5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2;
      st.x = a.x + (target.x - a.x) * q; st.y = a.y + (target.y - a.y) * q; st.s = a.s + (target.s - a.s) * q; apply();
      if (q < 1) tween = requestAnimationFrame(f);
    })(t0);
  }
  function homeView() { var s = homeScale(); return { s: s, x: vw() / 2 - START.x * s, y: vh() / 2 - START.y * s }; }
  function centreOn(it) { var s = Math.max(st.s, homeScale()), h = it.f.offsetHeight || 400; return { s: s, x: vw() / 2 - (it.x + it.w / 2) * s, y: vh() / 2 - (it.y + h / 2) * s }; }
  function far() { stage.classList.toggle('far', st.s < .45); }
  function touch() { if (touched) return; touched = true; hint.classList.add('gone'); }

  /* ---- pointers: one finger / mouse pans, two fingers pinch ---- */
  var P = new Map(), moved = 0, pd = 0;
  function dist() { var a = Array.from(P.values()); return Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y); }
  function mid() { var a = Array.from(P.values()), r = stage.getBoundingClientRect(); return { x: (a[0].x + a[1].x) / 2 - r.left, y: (a[0].y + a[1].y) / 2 - r.top }; }
  stage.addEventListener('pointerdown', function (e) {
    if (e.target.closest('.pan-ui,.pan-map')) return;
    P.set(e.pointerId, { x: e.clientX, y: e.clientY }); cancelAnimationFrame(raf); cancelAnimationFrame(tween); vel = { x: 0, y: 0 };
    if (P.size === 1) moved = 0; if (P.size === 2) pd = dist();
    stage.classList.add('grab');
  });
  stage.addEventListener('pointermove', function (e) {
    var p = P.get(e.pointerId); if (!p) return;
    if (P.size === 1) {
      var dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
      moved += Math.abs(dx) + Math.abs(dy); if (moved > 6) { touch(); if (!p.cap) { p.cap = 1; try { stage.setPointerCapture(e.pointerId); } catch (x) {} } }
      st.x += dx; st.y += dy; vel = { x: dx, y: dy }; apply();
    } else if (P.size === 2) {
      p.x = e.clientX; p.y = e.clientY; var d = dist(), c = mid();
      if (pd) zoomAt(st.s * d / pd, c.x, c.y); pd = d; moved = 99; touch();
    }
  });
  function up(e) {
    if (!P.has(e.pointerId)) return; P.delete(e.pointerId);
    if (!P.size) { stage.classList.remove('grab'); pd = 0; if (moved > 6 && !reduce) glide(); } else pd = 0;
  }
  stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
  function glide() { (function f() { vel.x *= .92; vel.y *= .92; if (Math.abs(vel.x) + Math.abs(vel.y) < .5) return; st.x += vel.x; st.y += vel.y; apply(); raf = requestAnimationFrame(f); })(); }
  stage.addEventListener('click', function (e) { if (moved > 6) { e.stopPropagation(); e.preventDefault(); moved = 0; } }, true); // a drag is not a tap

  /* wheel: trackpad / wheel pans, ctrl or cmd + wheel (and trackpad pinch) zooms. At the edge of the sheet the page scrolls on. */
  stage.addEventListener('wheel', function (e) {
    var r = stage.getBoundingClientRect(); touch();
    if (e.ctrlKey || e.metaKey) { e.preventDefault(); zoomAt(st.s * Math.exp(-e.deltaY * .01), e.clientX - r.left, e.clientY - r.top); return; }
    var ox = st.x, oy = st.y; st.x -= e.deltaX; st.y -= e.deltaY; apply();
    if (ox === st.x && oy === st.y) return; // nothing left to pan: let the page scroll
    e.preventDefault();
  }, { passive: false });
  stage.addEventListener('dblclick', function (e) { var r = stage.getBoundingClientRect(); if (e.target.closest('.pan-ui')) return; var h = homeScale(); zoomAt(st.s < h * 1.3 ? h * 1.9 : h, e.clientX - r.left, e.clientY - r.top); });
  stage.addEventListener('keydown', function (e) {
    if (e.target !== stage) return;
    var d = { ArrowLeft: [90, 0], ArrowRight: [-90, 0], ArrowUp: [0, 90], ArrowDown: [0, -90] }[e.key];
    if (d) { e.preventDefault(); touch(); st.x += d[0]; st.y += d[1]; apply(); }
    else if (e.key === '+' || e.key === '=') zoomAt(st.s * 1.25, vw() / 2, vh() / 2);
    else if (e.key === '-') zoomAt(st.s / 1.25, vw() / 2, vh() / 2);
    else if (e.key === '0' || e.key === 'Home') go(homeView(), 600);
  });
  ui.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return; touch();
    if (b.classList.contains('pan-home')) go(homeView(), 700);
    else zoomAt(st.s * (b.dataset.z === '1' ? 1.3 : 1 / 1.3), vw() / 2, vh() / 2);
  });
  figs.forEach(function (f, i) { f.addEventListener('focus', function () { if (f.matches(':focus-visible')) go(centreOn(items[i]), 500); }); }); // keyboard: bring the focused drawing into view

  /* ---- mini map (bottom-left): shows where you are, click or drag to jump ---- */
  items.forEach(function (it) {
    var b = el('i', 'dot'); it.dot = b; map.appendChild(b);
  });
  map.appendChild(vpBox);
  function layMap() {
    var k = map.clientWidth / SHEET.w; map.style.height = (SHEET.h * k) + 'px';
    items.forEach(function (it) { var h = it.f.offsetHeight || it.w * 1.3; it.dot.style.cssText = 'left:' + it.x * k + 'px;top:' + it.y * k + 'px;width:' + it.w * k + 'px;height:' + h * k + 'px'; });
  }
  function jump(e) { var r = map.getBoundingClientRect(), k = r.width / SHEET.w; var wx = (e.clientX - r.left) / k, wy = (e.clientY - r.top) / k; st.x = vw() / 2 - wx * st.s; st.y = vh() / 2 - wy * st.s; apply(); touch(); }
  var mdown = false;
  map.addEventListener('pointerdown', function (e) { mdown = true; cancelAnimationFrame(raf); try { map.setPointerCapture(e.pointerId); } catch (x) {} jump(e); });
  map.addEventListener('pointermove', function (e) { if (mdown) jump(e); });
  map.addEventListener('pointerup', function () { mdown = false; });

  /* ---- go ---- */
  function init() { fitMin(); var h = homeView(); st.s = h.s; st.x = h.x; st.y = h.y; layMap(); apply(); }
  init();
  var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { fitMin(); layMap(); apply(); }, 100); });
  window.addEventListener('load', function () { layMap(); apply(); });
})();
