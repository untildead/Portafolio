/* Ángel Ortiz, portfolio, second edition. No dependencies.
   One scroll loop, two ink fields (portrait and cat), one walking cat. */
(function () {
  'use strict';
  const root = document.documentElement;
  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const span = (v, a, b) => clamp((v - a) / (b - a));
  const ease = (t) => t * t * (3 - 2 * t);
  let calm = root.classList.contains('calm');

  /* ---------- Ink: 15,439 dots that are either a mess or a drawing ---------- */
  const VERT = `#version 300 es
  precision highp float;
  layout(location=0) in vec2 aPos;
  layout(location=1) in vec4 aInk;
  uniform vec2 uRes; uniform vec4 uRect; uniform vec4 uPtr;
  uniform float uOrder, uTime, uDpr, uDot;
  out vec3 vCol;
  float h(float n){ return fract(sin(n*12.9898+4.1414)*43758.5453); }
  void main(){
    float id = float(gl_VertexID);
    float a = h(id), b = h(id+.37), c = h(id+.71);
    vec2 home = uRect.xy + aPos*uRect.zw;
    vec2 mess = (vec2(a,b)*1.16-.08)*uRes;
    mess += vec2(sin(uTime*.35+c*40.), cos(uTime*.28+a*40.))*(14.+26.*c);
    float t = clamp(uOrder*1.5 - c*.5, 0., 1.);
    float e = t*t*t*(t*(t*6.-15.)+10.);
    vec2 way = home-mess;
    vec2 p = mess + way*e + vec2(-way.y,way.x)*sin(e*3.14159)*(.10+.16*(b-.5));
    p += vec2(sin(uTime*.9+a*30.), cos(uTime*.8+b*30.))*.35;
    vec2 d = p-uPtr.xy; float l = length(d)+.001;
    float f = smoothstep(uPtr.w,0.,l)*uPtr.z;
    p += (d/l*(.75+c*.7) + vec2(-d.y,d.x)/l*(b-.5)*1.2)*f*uPtr.w*.62;
    vec2 q = p/uRes*2.-1.;
    gl_Position = vec4(q.x,-q.y,0.,1.);
    gl_PointSize = max(1.2, aInk.a*uDot*uRect.z*uDpr*mix(1.25,1.,e));
    vCol = aInk.rgb;
  }`;
  const FRAG = `#version 300 es
  precision mediump float;
  in vec3 vCol; out vec4 o; uniform float uAlpha;
  void main(){
    float d = length(gl_PointCoord-.5);
    float w = fwidth(d);
    float a = (1.-smoothstep(.5-w,.5,d))*uAlpha;
    o = vec4(vCol*a,a);
  }`;

  function inkField(canvas, frame, url, dot) {
    const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true });
    if (!gl) return null;
    const make = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const prog = gl.createProgram();
    gl.attachShader(prog, make(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, make(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    gl.useProgram(prog);
    const u = {};
    ['uRes', 'uRect', 'uPtr', 'uOrder', 'uTime', 'uDpr', 'uDot', 'uAlpha'].forEach((n) => { u[n] = gl.getUniformLocation(prog, n); });
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    const f = { ready: false, seen: false, order: 0, alpha: 1, box: null, count: 0, ptr: { x: 0, y: 0, tx: 0, ty: 0, k: 0 } };
    f.size = () => {
      const r = canvas.getBoundingClientRect(), q = frame.getBoundingClientRect();
      const dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr);
      f.box = { w: r.width, h: r.height, x: q.left - r.left, y: q.top - r.top, fw: q.width, fh: q.height, dpr };
    };
    f.draw = (now) => {
      const b = f.box, p = f.ptr;
      p.x += (p.tx - p.x) * .16; p.y += (p.ty - p.y) * .16;
      p.k *= .955;                                   // the ink heals once the hand stops
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(u.uRes, b.w, b.h);
      gl.uniform4f(u.uRect, b.x, b.y, b.fw, b.fh);
      gl.uniform4f(u.uPtr, p.x, p.y, p.k, clamp(b.fw * .24, 70, 190));
      gl.uniform1f(u.uOrder, f.order); gl.uniform1f(u.uTime, calm ? 0 : now / 1000);
      gl.uniform1f(u.uDpr, b.dpr); gl.uniform1f(u.uDot, dot); gl.uniform1f(u.uAlpha, f.alpha);
      gl.drawArrays(gl.POINTS, 0, f.count);
    };
    f.poke = (x, y, force) => {
      const r = canvas.getBoundingClientRect(), p = f.ptr;
      p.tx = x - r.left; p.ty = y - r.top;
      if (p.k < .02) { p.x = p.tx; p.y = p.ty; }
      p.k = clamp(p.k + force);
    };
    canvas.addEventListener('webglcontextlost', () => { f.ready = false; root.classList.add('no-ink'); catImg.style.opacity = 1; });
    f.load = () => fetch(url).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then((buf) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, buf, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.UNSIGNED_SHORT, true, 8, 0);
      gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.UNSIGNED_BYTE, true, 8, 4);
      f.count = buf.byteLength / 8; f.size(); f.ready = true;
    });
    new IntersectionObserver((es) => { f.seen = es[es.length - 1].isIntersecting; if (f.seen) wake(); }).observe(canvas);
    return f;
  }

  const hero = $('#top'), end = $('#contact'), catFrame = $('#endCat'), catImg = $('img', catFrame);
  const face = inkField($('#inkPortrait'), $('#face'), 'assets/ink/portrait.bin', .0056);
  const purr = inkField($('#inkCat'), catFrame, 'assets/ink/cat.bin', .0042);
  let tidy = 0, wantTidy = 1, purrOrder = 0, purrPaint = 0;
  if (!face) root.classList.add('no-ink');

  const messBtn = $('#messBtn');
  if (face) {
    face.load().then(() => {
      tidy = calm ? 1 : 0; messBtn.hidden = false; wake();
    }).catch(() => root.classList.add('no-ink'));
    messBtn.addEventListener('click', () => {
      wantTidy = wantTidy ? 0 : 1;
      messBtn.textContent = wantTidy ? 'Make a mess' : 'Clean it up';
      wake();
    });
  }
  if (purr) {
    const near = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) { near.disconnect(); purr.load().then(wake).catch(() => { catImg.style.opacity = 1; }); }
    }, { rootMargin: '1500px' });
    near.observe(end);
  }
  let lx = 0, ly = 0;
  addEventListener('pointermove', (e) => {
    const speed = Math.hypot(e.clientX - lx, e.clientY - ly); lx = e.clientX; ly = e.clientY;
    if (calm) return;
    gaze.tx = e.clientX / innerWidth - .5; gaze.ty = e.clientY / innerHeight - .5; wake();
    const force = Math.min(.22, speed / 160);
    if (face && face.ready && face.seen) face.poke(e.clientX, e.clientY, force);
    if (purr && purr.ready && purr.seen) purr.poke(e.clientX, e.clientY, force);
  }, { passive: true });

  /* ---------- The walking cat: twelve drawings, moved by distance, not by time ----------
     A planted paw slides back .0325 of the cat's width per drawing, so changing
     drawing every .0325 of travel keeps every paw still on the ground. */
  const cat = (() => {
    const cv = $('#walk'), g = cv.getContext('2d'), sheet = new Image();
    const N = 12, COLS = 4, STEP = .0325, c = { aim: 0, seen: false, ready: false };
    let W = 0, H = 0, w = 0, h = 0, dpr = 1, x = null, face = 1, walked = 0;
    const rnd = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
    c.size = () => {
      dpr = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      if (!c.ready) return;
      w = H / .5; h = w * (sheet.height / 3) / (sheet.width / COLS); x = null; c.draw(0);
    };
    const paw = (px, py, s, dir) => {
      g.beginPath(); g.ellipse(px, py, s, s * .5, 0, 0, 7); g.fill();
      [[.75, -.62], [1.25, -.24], [1.25, .24], [.75, .62]].forEach(([a, b]) => {
        g.beginPath(); g.ellipse(px + a * s * dir * 1.15, py + b * s * .95, s * .36, s * .2, 0, 0, 7); g.fill();
      });
    };
    c.draw = (dt) => {
      if (!c.ready || !W) return false;
      const from = -w * .5, goal = calm ? W * .5 - w * .5 : from + c.aim * (W - w * .52);
      if (x === null) x = goal;
      const was = x; x += (goal - x) * Math.min(1, dt / 130);
      if (Math.abs(goal - x) < .3) x = goal;
      const d = x - was;
      if (Math.abs(d) > .12) { face = d > 0 ? 1 : -1; walked += Math.abs(d); }
      const pose = calm ? 0 : Math.floor(walked / (w * STEP)) % N, ground = H - w * .035;
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
      g.fillStyle = '#0c0b0a';
      const gap = w * STEP * 6;                        // one print every half stride
      if (!calm) for (let k = 0, px = gap * .5; px < x + w * .3; k++, px += gap) {
        g.globalAlpha = .82 * clamp((x + w * .3 - px) / (w * .12));
        paw(px, ground + (k % 2 ? w * .008 : -w * .016), w * .0125, 1);
      }
      for (let i = 0; i < 260; i++) {                  // shadow, stippled like the portrait
        const a = rnd(i) * 6.283, q = Math.sqrt(rnd(i + 400));
        g.globalAlpha = .75 * (1 - q * .75);
        g.beginPath(); g.arc(x + w * (.6 + Math.cos(a) * q * .34), ground + Math.sin(a) * q * w * .02, w * .0021 + .25, 0, 7); g.fill();
      }
      g.globalAlpha = 1;
      const fw = sheet.width / COLS, fh = sheet.height / 3;
      g.save(); g.translate(x + w / 2, ground - h + w * .006); g.scale(face, 1);
      g.drawImage(sheet, pose % COLS * fw, Math.floor(pose / COLS) * fh, fw, fh, -w / 2, 0, w, h);
      g.restore();
      return x !== goal;
    };
    const near = new IntersectionObserver((es) => {
      if (!es.some((e) => e.isIntersecting)) return;
      near.disconnect(); sheet.onload = () => { c.ready = true; c.size(); wake(); }; sheet.src = 'assets/cat-walk.webp';
    }, { rootMargin: '1800px' });
    near.observe(cv);
    new IntersectionObserver((es) => { c.seen = es[es.length - 1].isIntersecting; if (c.seen) wake(); }).observe(cv);
    return c;
  })();

  /* ---------- Scroll choreography ---------- */
  const head = $('#head'), eyes = $('#eyes'), lid = $('#lid'), eyesVid = $('video', lid);
  const sayA = $('.eyes-say--a'), sayB = $('.eyes-say--b');
  const drifts = $$('[data-drift]'), merge = $('#merge'), modules = $$('#modules li');
  const method = $('#method'), stops = $$('#stops li');
  const aboutImg = $('#aboutImg');
  /* the eyes and the drop of ink trail the pointer */
  const gaze = { x: 0, y: 0, tx: 0, ty: 0, px: 0, py: 0 }, peek = $('#peek');
  function look() {
    if (calm) return false;
    gaze.x += (gaze.tx - gaze.x) * .08; gaze.y += (gaze.ty - gaze.y) * .08;
    gaze.px += (lx - gaze.px) * .2; gaze.py += (ly - gaze.py) * .2;
    eyesVid.style.transform = `translate(${(gaze.x * 2.6).toFixed(2)}%, ${(gaze.y * 1.6).toFixed(2)}%)`;
    peek.style.transform = `translate(${gaze.px.toFixed(1)}px, ${gaze.py.toFixed(1)}px)`;
    return Math.abs(gaze.tx - gaze.x) + Math.abs(gaze.ty - gaze.y) > .002 || Math.abs(lx - gaze.px) + Math.abs(ly - gaze.py) > .5;
  }
  $$('.shot').forEach((s) => {
    s.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { gaze.px = e.clientX; gaze.py = e.clientY; peek.classList.add('is-on'); } });
    s.addEventListener('pointerleave', () => peek.classList.remove('is-on'));
  });
  const play = (v) => { const p = v.play(); if (p) p.catch(() => {}); };
  /* 0 when the element's top meets the bottom of the screen, 1 when its bottom leaves the top */
  const through = (r, vh) => clamp((vh - r.top) / (vh + r.height));
  const pinned = (r, vh) => clamp(-r.top / Math.max(1, r.height - vh));
  let lastY = scrollY;

  function onScroll() {
    const vh = innerHeight, vw = innerWidth, y = scrollY, dy = y - lastY;
    if (Math.abs(dy) > 4) { head.classList.toggle('is-away', dy > 0 && y > vh * .6); lastY = y; }
    if (calm) return;
    const near = (r) => r.bottom > -200 && r.top < vh + 200;

    let r = eyes.getBoundingClientRect();
    if (near(r)) {
      const p = pinned(r, vh), open = ease(span(p, .04, .62));
      const shut = (1 - open) * 49.2, side = (1 - open) * 16;
      lid.style.clipPath = `inset(${shut}% ${side}% ${shut}% ${side}%)`;
      sayA.style.transform = `translateX(${(1 - ease(span(p, 0, .7))) * 24}vw)`;
      sayB.style.transform = `translateX(${(1 - ease(span(p, 0, .7))) * -24}vw)`;
    }
    drifts.forEach((im) => {
      const b = im.parentElement.getBoundingClientRect();
      if (near(b)) im.style.transform = `translateY(${((through(b, vh) - .5) * 3.2).toFixed(2)}%) scale(1.045)`;
    });
    r = merge.getBoundingClientRect();
    if (near(r)) {
      const p = through(r, vh);
      merge.style.setProperty('--m', ease(span(p, .36, .56)).toFixed(4));
      merge.style.setProperty('--g', ease(span(p, .5, .6)).toFixed(4));
    }
    modules.forEach((li, i) => {
      const b = li.getBoundingClientRect();
      if (near(b)) li.firstElementChild.style.transform = `translateX(${((1 - ease(span(through(b, vh), 0, .42))) * (i % 2 ? 34 : -34)).toFixed(2)}vw)`;
    });
    r = method.getBoundingClientRect();
    if (near(r)) {
      const p = pinned(r, vh);
      cat.aim = p;
      const nose = p * 1.06, phone = vw <= 700;
      stops.forEach((li, i) => li.classList.toggle('on', nose > (phone ? .06 + i * .24 : .04 + i * .25)));
    }
    r = aboutImg.getBoundingClientRect();
    if (near(r)) aboutImg.style.transform = `translateY(${((1 - through(r, vh)) * 9).toFixed(2)}%)`;
  }

  /* ---------- One frame loop, asleep when there is nothing to move ---------- */
  let raf = 0, dirty = true, before = 0;
  function wake() { if (!raf) raf = requestAnimationFrame(frame); }
  function frame(now) {
    raf = 0;
    const dt = Math.min(50, now - (before || now)); before = now;
    if (dirty) { dirty = false; onScroll(); }
    let live = false;
    if (face && face.ready && face.seen && !document.hidden) {
      const pace = calm ? 1 : dt / (wantTidy ? 2600 : 1500);
      tidy = wantTidy ? Math.min(1, tidy + pace) : Math.max(0, tidy - pace);
      const gone = calm ? 0 : ease(span(scrollY, innerHeight * .12, innerHeight * .95));
      face.order = tidy * (1 - gone * .8);
      face.draw(now); live = !calm || (tidy > 0 && tidy < 1);
    }
    if (purr && purr.ready && purr.seen && !document.hidden) {
      const r = catFrame.getBoundingClientRect(), vh = innerHeight;
      const shown = (vh - r.top) / r.height, k = calm ? 1 : Math.min(1, dt / 180);
      purrOrder += ((calm ? 1 : span(shown, -.25, .62)) - purrOrder) * k;
      purrPaint += ((calm ? 1 : ease(span(shown, .8, 1.06))) - purrPaint) * k;
      const paint = purrPaint;
      purr.order = purrOrder; purr.alpha = 1 - paint;
      catImg.style.opacity = paint.toFixed(3);
      purr.draw(now); live = live || !calm;
    }
    if (cat.seen && cat.draw(dt)) live = true;
    if (look()) live = true;
    if (live) wake();
  }
  const mark = () => { dirty = true; wake(); };
  addEventListener('scroll', mark, { passive: true });
  function resize() { [face, purr].forEach((f) => { if (f && f.ready) f.size(); }); cat.size(); mark(); }
  addEventListener('resize', resize);
  new ResizeObserver(resize).observe(hero);
  new ResizeObserver(resize).observe(end);
  document.addEventListener('visibilitychange', mark);

  /* ---------- Entrances ---------- */
  const seen = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in'); seen.unobserve(e.target);
    const n = $('[data-count]', e.target); if (n) count(n);
  }), { rootMargin: '0px 0px -10% 0px' });
  $$('[data-in], [data-lines], #hello, #endSay').forEach((el) => seen.observe(el));
  /* a fully clipped picture never intersects, so its parent is watched instead */
  const opener = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    $$(':scope > [data-open]', e.target).forEach((s) => s.classList.add('in')); opener.unobserve(e.target);
  }), { rootMargin: '0px 0px -14% 0px' });
  new Set($$('[data-open]').map((s) => s.parentElement)).forEach((el) => opener.observe(el));

  function count(el) {
    if (calm) return;
    const to = +el.dataset.count, t0 = performance.now();
    (function step(now) {
      const t = clamp((now - t0) / 1100), v = Math.round(to * (1 - Math.pow(1 - t, 4)));
      el.textContent = v.toLocaleString('en-US');
      if (t < 1) requestAnimationFrame(step);
    })(t0);
  }

  new IntersectionObserver((es) => { if (es[0].isIntersecting && !calm) play(eyesVid); else eyesVid.pause(); }).observe(lid.parentElement);

  /* where am I: a dot under the current section */
  const links = $$('.head nav a');
  const here = new IntersectionObserver((es) => es.forEach((e) => {
    const a = links.find((l) => l.hash === '#' + e.target.id);
    if (e.isIntersecting) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
  }), { rootMargin: '-45% 0px -54% 0px' });
  links.forEach((l) => here.observe($(l.hash)));

  /* ---------- Small controls ---------- */
  const status = $('#status'), copyBtn = $('#copyBtn'), motionBtn = $('#motionBtn');
  copyBtn.addEventListener('click', () => {
    const mail = copyBtn.dataset.mail;
    const done = (t) => { copyBtn.textContent = t; status.textContent = t; setTimeout(() => { copyBtn.textContent = 'Copy my email'; }, 2400); };
    if (!navigator.clipboard) return done(mail);
    navigator.clipboard.writeText(mail).then(() => done('Email copied'), () => done(mail));
  });
  const label = () => { motionBtn.textContent = calm ? 'Turn the motion on' : 'Calm the motion'; };
  label();
  motionBtn.addEventListener('click', () => {
    calm = !calm; root.classList.toggle('calm', calm);
    try { localStorage.setItem('motion', calm ? 'calm' : 'full'); } catch (e) {}
    [lid, sayA, sayB, eyesVid, aboutImg, ...drifts, ...modules.map((m) => m.firstElementChild)].forEach((el) => el.removeAttribute('style'));
    if (calm) { eyesVid.pause(); catImg.style.opacity = 1; }
    label(); resize(); end.scrollIntoView({ block: 'end' });
  });

  mark();
})();
