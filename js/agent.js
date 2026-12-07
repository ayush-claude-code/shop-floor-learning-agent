/*
 * "Saathi" — the amorphous learning companion.
 * A soft, breathing blob that floats beside whatever it is talking about.
 * States: idle · speaking · listening · thinking
 */
(function () {
  const el = document.getElementById('agent');
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const LABELS = { speaking: 'बोल रही हूँ', listening: 'सुन रही हूँ… बोलिए', thinking: 'सोच रही हूँ…', idle: '' };

  el.innerHTML =
    '<div class="agent-float">' +
      '<svg viewBox="-110 -110 220 220" aria-hidden="true">' +
        '<defs>' +
          '<radialGradient id="ag-fill" cx="38%" cy="32%" r="75%">' +
            '<stop offset="0%" class="ag-s1"/><stop offset="55%" class="ag-s2"/><stop offset="100%" class="ag-s3"/>' +
          '</radialGradient>' +
          '<filter id="ag-blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="12"/></filter>' +
        '</defs>' +
        '<g class="ag-rings"><circle r="78"/><circle r="78"/></g>' +
        '<path class="ag-aura" filter="url(#ag-blur)"/>' +
        '<path class="ag-body" fill="url(#ag-fill)"/>' +
        '<ellipse class="ag-shine" cx="-26" cy="-38" rx="18" ry="10"/>' +
        '<g class="ag-face">' +
          '<g class="ag-eye" data-x="-20"><ellipse rx="7" ry="9.5"/><circle class="ag-glint" cx="2.5" cy="-3.5" r="2.4"/></g>' +
          '<g class="ag-eye" data-x="20"><ellipse rx="7" ry="9.5"/><circle class="ag-glint" cx="2.5" cy="-3.5" r="2.4"/></g>' +
          '<path class="ag-mouth"/>' +
          '<ellipse class="ag-cheek" cx="-36" cy="14" rx="8" ry="5"/><ellipse class="ag-cheek" cx="36" cy="14" rx="8" ry="5"/>' +
        '</g>' +
        '<g class="ag-dots"><circle cx="-16" cy="-92" r="5"/><circle cx="0" cy="-96" r="5"/><circle cx="16" cy="-92" r="5"/></g>' +
      '</svg>' +
    '</div>' +
    '<div class="agent-label"></div>';

  const body = el.querySelector('.ag-body');
  const aura = el.querySelector('.ag-aura');
  const eyes = Array.from(el.querySelectorAll('.ag-eye'));
  const mouth = el.querySelector('.ag-mouth');
  const label = el.querySelector('.agent-label');

  let state = 'idle', amp = 0.04, talk = 0, look = { x: 0, y: 0 }, lookT = { x: 0, y: 0 };
  let nextBlink = performance.now() + 2500, blinkUntil = 0, nextLook = 0;
  const t0 = performance.now();

  function frame(now) {
    const t = (now - t0) / 1000;
    const target = state === 'speaking' ? 0.07 : state === 'listening' ? 0.045 : state === 'thinking' ? 0.06 : 0.035;
    amp += ((reduce ? target * 0.4 : target) - amp) * 0.04;
    const talkT = state === 'speaking' ? 0.55 + 0.45 * Math.sin(t * 10.5) * Math.sin(t * 3.3 + 1) : 0;
    talk += (talkT - talk) * 0.25;
    const R = 72 * (state === 'listening' ? 1 + 0.025 * Math.sin(t * 4) : 1 + 0.015 * Math.sin(t * 1.6));

    let d = '';
    const N = 72;
    for (let i = 0; i <= N; i++) {
      const a = (i / N) * Math.PI * 2;
      let r = R * (1 + amp * (Math.sin(3 * a + t * 0.9) + 0.7 * Math.sin(5 * a - t * 1.3) + 0.5 * Math.sin(2 * a + t * 0.6)));
      if (state === 'speaking') r += R * 0.03 * talk * Math.sin(7 * a + t * 5);
      d += (i ? 'L' : 'M') + (r * Math.cos(a)).toFixed(1) + ' ' + (r * Math.sin(a) * 0.95 + 4).toFixed(1);
    }
    d += 'Z';
    body.setAttribute('d', d);
    aura.setAttribute('d', d);

    // eyes: blink + gentle gaze drift
    if (now > nextBlink) { blinkUntil = now + 150; nextBlink = now + 2600 + Math.random() * 3500; }
    if (now > nextLook) {
      nextLook = now + 1800 + Math.random() * 2500;
      lookT = state === 'listening' ? { x: 0, y: -2 } : { x: (Math.random() - 0.5) * 8, y: (Math.random() - 0.5) * 4 };
    }
    look.x += (lookT.x - look.x) * 0.06; look.y += (lookT.y - look.y) * 0.06;
    const sy = now < blinkUntil ? 0.12 : 1;
    eyes.forEach(e => e.setAttribute('transform', 'translate(' + (+e.dataset.x + look.x).toFixed(1) + ',' + (-10 + look.y).toFixed(1) + ') scale(1,' + sy + ')'));

    // mouth
    let m;
    if (state === 'speaking') {
      const h = 2 + 8 * Math.max(0, talk);
      m = 'M-10 14 Q0 ' + (14 + h * 1.6).toFixed(1) + ' 10 14 Q0 ' + (14 + h * 0.4).toFixed(1) + ' -10 14Z';
    } else if (state === 'listening') {
      m = 'M-5 16 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0';
    } else {
      m = 'M-11 13 Q0 22 11 13';
    }
    mouth.setAttribute('d', m);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  /* ---------- Positioning: the agent glides next to what it is talking about ---------- */
  let target = null, opts = {};
  function place() {
    const W = innerWidth, H = innerHeight, mobile = W < 820;
    let s = opts.size || 96, x, y;
    const cap = document.getElementById('caption');
    const capR = cap ? cap.getBoundingClientRect() : { top: H - 90, left: 16 };
    const alive = target && document.body.contains(target);
    const tr = alive ? target.getBoundingClientRect() : null;
    if (alive && opts.center && tr.width > 40) {
      const r = tr;
      if (mobile) s = Math.min(s, 120);
      x = r.left + r.width / 2 - s / 2; y = r.top + r.height / 2 - s / 2;
    } else if (!alive || mobile) {
      s = mobile ? 66 : 84;
      if (mobile) { x = 10; y = H - s - 22; }
      else { x = Math.max(12, capR.left - s - 18); y = H - s - 24; }
    } else {
      const r = target.getBoundingClientRect();
      const roomRight = W - r.right, roomLeft = r.left;
      const side = opts.side || (roomRight > s + 30 ? 'right' : roomLeft > s + 30 ? 'left' : 'top');
      if (side === 'right') { x = r.right + 16; y = r.top + r.height / 2 - s / 2; }
      else if (side === 'left') { x = r.left - s - 16; y = r.top + r.height / 2 - s / 2; }
      else { x = Math.min(W - s - 12, r.right - s); y = r.top - s - 6; }
      y = Math.max(70, Math.min(H - s - 120, y));
      x = Math.max(8, Math.min(W - s - 8, x));
    }
    el.style.width = el.style.height = s + 'px';
    el.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)';
  }
  let raf = 0;
  const schedule = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(place); };
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);

  window.Agent = {
    setState(s) {
      state = s;
      el.dataset.state = s;
      label.textContent = LABELS[s] || '';
      nextLook = 0;
    },
    goTo(t, o) { target = t; opts = o || {}; schedule(); },
    dock() { target = null; opts = {}; schedule(); },
    refresh: schedule,
    get state() { return state; }
  };
  Agent.setState('idle');
  Agent.dock();
})();
