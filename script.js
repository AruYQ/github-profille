/* One shared rAF for every effect loop (pointer FX, scroll spy, alive
   layer). Tasks return true while they still need frames; when all
   settle the loop stops completely. Hidden tab: no frames at all. */
window.__dustLoop = (function () {
  var tasks = [], raf = null, last = 0;
  function frame(now) {
    raf = null;
    var dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000 || 0.016));
    last = now;
    if (document.hidden) return;
    var busy = false;
    for (var i = 0; i < tasks.length; i++) {
      try { if (tasks[i](now, dt)) busy = true; } catch (e) {}
    }
    if (busy) schedule();
  }
  function schedule() {
    if (raf === null && !document.hidden) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  }
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) schedule();
  });
  /* THE scroll listener: records position/velocity once and wakes the
     shared loop; every effect reads window.__scrollState in its tick
     instead of registering its own listener. Native scroll untouched. */
  var scrollState = window.__scrollState = {
    y: window.scrollY || 0, dy: 0, vel: 0, seq: 0, at: 0 };
  var scrollEndTimer = null;
  window.addEventListener('scroll', function () {
    var y = window.scrollY || 0;
    scrollState.dy = y - scrollState.y;
    scrollState.y = y;
    scrollState.vel = scrollState.vel * 0.7 + scrollState.dy * 0.3;
    scrollState.seq++;
    scrollState.at = performance.now();
    if (!document.body.classList.contains('is-scrolling')) {
      document.body.classList.add('is-scrolling');
    }
    document.body.classList.toggle('scrolled', y > 48);
    clearTimeout(scrollEndTimer);
    scrollEndTimer = setTimeout(function () {
      document.body.classList.remove('is-scrolling');
      schedule();
    }, 140);
    schedule();
  }, { passive: true });
  return {
    add: function (fn) { tasks.push(fn); schedule(); },
    wake: schedule
  };
})();
/* script.js from AruYQ/github-profille@master; only navbar spy/aria patched */
/**
 * dust.pth (AruYQ) - Tactile Industrial Logic & Symmetrical Physics
 */

document.addEventListener('DOMContentLoaded', () => {
  // Core DOM Elements
  const themeToggleBtn = document.getElementById('themeToggleBtn');
  const soundToggleBtn = document.getElementById('soundToggleBtn');
  const toastNotification = document.getElementById('toastNotification');
  const toastMessage = document.getElementById('toastMessage');

  // Application State
  let soundEnabled = true;
  let audioCtx = null;

  /* --------------------------------------------------------------------------
     1. SYNTHESIZED TACTILE WEB AUDIO (Zero External MP3 Dependencies)
     -------------------------------------------------------------------------- */
  function playTactileAudio(type = 'click') {
    if (!soundEnabled) return;

    try {
      if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      }
      if (audioCtx.state === 'suspended') {
        audioCtx.resume();
      }

      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      const now = audioCtx.currentTime;

      if (type === 'click') {
        // Physical tactile snap (reminiscent of a mechanical micro-switch)
        osc.type = 'sine';
        osc.frequency.setValueAtTime(850, now);
        osc.frequency.exponentialRampToValueAtTime(140, now + 0.038);

        gain.gain.setValueAtTime(0.14, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

        osc.connect(gain);
        gain.connect(audioCtx.destination);

        osc.start(now);
        osc.stop(now + 0.042);
      } else if (type === 'pop-off') {
        // Softer falling pop: sound switching off
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(540, now);
        osc.frequency.exponentialRampToValueAtTime(330, now + 0.07);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.085);
      } else if (type === 'pop') {
        // Subtle pneumatic toggle/pop
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(420, now);
        osc.frequency.exponentialRampToValueAtTime(680, now + 0.06);

        gain.gain.setValueAtTime(0.16, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);

        osc.connect(gain);
        gain.connect(audioCtx.destination);

        osc.start(now);
        osc.stop(now + 0.08);
      }
    } catch (e) {
      // Graceful fallback: silent on unsupported browsers
    }
  }

  // Attach tactile audio feedback to tactile components
  const tactileSelectors = '.skeuo-btn, .channel-row, .nav-link, .tech-tag, .chip, .collab-pill, .topbar-burger, .topbar-brand, .footer-top, .scroll-down-hint, .row-repo';
  document.querySelectorAll(tactileSelectors).forEach(el => {
    el.addEventListener('click', () => {
      playTactileAudio('click');
    });
  });

  window.__dustPlay = playTactileAudio;

  /* toggle press pop: retriggerable spring on the icon stack; spam
     clicks restart it cleanly and state always ends where the last
     click left it */
  const prefersReduced = () =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function popToggle(el) {
    if (!el) return;
    el.classList.remove('is-popping');
    void el.offsetWidth;
    el.classList.add('is-popping');
    clearTimeout(el._popT);
    el._popT = setTimeout(() => el.classList.remove('is-popping'), 580);
  }
  window.__popToggle = popToggle;
  requestAnimationFrame(() => requestAnimationFrame(() => {
    document.documentElement.classList.add('toggles-ready');
  }));
  /* --------------------------------------------------------------------------
     2. THEME TOGGLE (Dark Obsidian Slate <-> Braun Dieter Rams Gray)
     -------------------------------------------------------------------------- */
  if (themeToggleBtn) {
    // Unknown/missing saved values fall back to dark; storage may throw in
    // sandboxed iframes, which must never kill the rest of the script.
    let savedTheme = 'dark';
    try { savedTheme = localStorage.getItem('dust_theme') || 'dark'; } catch (e) {}
    const applyTheme = (name) => {
      const theme = name === 'braun' ? 'braun' : 'dark';
      document.body.setAttribute('data-theme', theme);
      const floor = theme === 'braun' ? '#d7d4cd' : '#16171a';
      document.body.style.backgroundColor = floor;
      document.documentElement.style.backgroundColor = floor;
      document.documentElement.style.colorScheme = theme === 'braun' ? 'light' : 'dark';
      const themeMeta = document.querySelector('meta[name="theme-color"]');
      if (themeMeta) themeMeta.setAttribute('content', floor);
      themeToggleBtn.setAttribute('aria-pressed', theme === 'braun' ? 'true' : 'false');
      return theme;
    };
    applyTheme(savedTheme);

    let themeAnimTimer = null;
    themeToggleBtn.addEventListener('click', () => {
      popToggle(themeToggleBtn);
      const target = document.body.getAttribute('data-theme') === 'braun' ? 'dark' : 'braun';
      /* whole-palette crossfade in place: every colour retargets from
         wherever it currently is, so spam clicks never blink, queue,
         or strand a half-swapped palette */
      document.documentElement.classList.add('theme-anim');
      clearTimeout(themeAnimTimer);
      themeAnimTimer = setTimeout(() =>
        document.documentElement.classList.remove('theme-anim'),
        prefersReduced() ? 320 : 540);
      const next = applyTheme(target);
      try { localStorage.setItem('dust_theme', next); } catch (e) {}
      playTactileAudio('pop');
      showToast(next === 'dark' ? 'Theme \u00b7 Obsidian' : 'Theme \u00b7 Braun',
        next === 'dark' ? 'fa-solid fa-moon' : 'fa-solid fa-sun');
    });
  }

  /* --------------------------------------------------------------------------
     3. TACTILE AUDIO TOGGLE
     -------------------------------------------------------------------------- */
  if (soundToggleBtn) {
    soundToggleBtn.addEventListener('click', () => {
      popToggle(soundToggleBtn);
      if (soundEnabled) {
        playTactileAudio('pop-off'); /* heard before the mute lands */
        soundEnabled = false;
        soundToggleBtn.setAttribute('aria-pressed', 'false');
        showToast('Sound \u00b7 Off', 'fa-solid fa-volume-xmark');
      } else {
        soundEnabled = true;
        soundToggleBtn.setAttribute('aria-pressed', 'true');
        playTactileAudio('pop');
        showToast('Sound \u00b7 On', 'fa-solid fa-volume-high');
      }
    });
  }

  /* --------------------------------------------------------------------------
     4. CLIPBOARD COPY & TACTILE TOAST NOTIFICATION
     -------------------------------------------------------------------------- */
  let toastTimer = null;
  function showToast(msg, iconClass) {
    if (!toastNotification) return;
    toastMessage.textContent = msg;
    if (iconClass) {
      const ti = toastNotification.querySelector('i');
      if (ti) ti.className = iconClass;
    }
    const wasActive = toastNotification.classList.contains('active');
    toastNotification.classList.add('active');
    if (wasActive) {
      toastNotification.classList.remove('is-refresh');
      void toastNotification.offsetWidth;
      toastNotification.classList.add('is-refresh');
    }

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastNotification.classList.remove('active');
    }, 2600);
  }

  const discordRow = document.getElementById('discordRow');
  if (discordRow) {
    discordRow.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); discordRow.click(); }
    });
    let copying = false;
    discordRow.addEventListener('click', async (e) => {
      if (copying) return; copying = true; setTimeout(() => { copying = false; }, 600);
      const textToCopy = 'dust.pth';

      try {
        await navigator.clipboard.writeText(textToCopy);
        playTactileAudio('pop');
        showToast(`Copied Discord Tag "${textToCopy}" to clipboard!`);
      } catch (err) {
        showToast(`Discord ID: ${textToCopy}`);
      }
    });
  }

  /* --------------------------------------------------------------------------
     5. SCROLL SPY & SECTION TRACKING
     -------------------------------------------------------------------------- */
  const scrollDownHint = document.getElementById('scrollDownHint');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id]');

  /* Scroll spy: the last anchor past the reading line (32% down the
     viewport) is current; page bottom keeps Channels active. Clicking a
     link activates it immediately; the spy then tracks the native
     smooth scroll (hysteresis keeps the indicator from flickering). */
  /* sliding indicator: one filled pill travels to the active section.
     First placement is instant (no slide-in from the edge on load). */
  const navIndicator = document.getElementById('navIndicator');
  const navBox = document.querySelector('.nav-container');
  const spyOrder = ['about', 'stack', 'projects', 'reach-me'];
  let spyTops = null, spyDocH = 0, spyHintHidden = null;
  function measureSpy() {
    const sy = window.scrollY || 0;
    spyTops = {};
    sections.forEach(sec => {
      const id = sec.getAttribute('id');
      if (id !== 'hero') spyTops[id] = sec.getBoundingClientRect().top + sy;
    });
    spyDocH = document.documentElement.scrollHeight;
  }
  window.__spyInvalidate = () => { spyTops = null; };
  /* ---- floating liquid blob: two edge springs. The leading edge is
     stiff, the trailing edge lazy, so the blob stretches as it is scooped
     off a label, narrows as the tail catches up, and squash-bounces when
     it pours into the next label. Hover pulls it (surface tension),
     press squashes it, drag carries it and snaps to the nearest label.
     Runs on the shared loop only while unsettled; spam clicks simply
     retarget the springs mid-flight. ---- */
  const blobDrop = navIndicator ? navIndicator.querySelector('.nav-blob-drop') : null;
  /* ONE unified spring carries notch + circle + icon
     as a single body: centre cx (omega 12, zeta .94 — near critically
     damped, no visible overshoot, ~0.5s premium glide) and width w
     (omega 10.5, zeta .95). Integrated in closed form, so motion is
     identical at 60/120Hz and spam retargets keep position + velocity. */
  const blob = { L: 0, R: 100, cx: 50, vx: 0, w: 100, vw: 0, tL: 0, tR: 100, baseW: 100,
    init: false, hoverDir: 0, hoverAmt: 0, hoverTarget: 0, hoverLink: null,
    press: 0, pressV: 0, pressTarget: 0, speedSm: 0, travelling: false, peak: 0,
    dragging: false, dragCX: 0, dragVel: 0, dragVelSm: 0 };
  const drawerBlob = { T: 0, B: 58, cy: 29, vy: 0, h: 58, vh: 0, tT: 0, tB: 58,
    baseH: 58, init: false, speedSm: 0, travelling: false, peak: 0 };
  /* whole-navbar liquid body: springs own its transform. x/y is the
     scooped offset (drag follow, then bounce home), s is stretch
     (positive = tall, negative = press squash), lift is the hover
     scoop, gloss follows the pointer, condensed shrinks it a touch
     once the page scrolls. Scroll velocity stretches it tall with
     inertia lag; section changes lunge it toward the new label. */
  const navBody = { x: 0, y: 0, vx: 0, vy: 0, dragTX: 0, dragTY: 0, dragging: false,
    s: 0, vs: 0, lift: 0, liftTarget: 0, press: 0, pressTarget: 0,
    gloss: 30, glossTarget: 30, condensed: 0, condensedTarget: 0, scrollVel: 0 };
  const clampN = (v, a, b) => Math.min(b, Math.max(a, v));
  function liquidReduced() { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; }
  function springEdge(pos, vel, target, k, c, dt) {
    vel += ((target - pos) * k - vel * c) * dt;
    pos += vel * dt;
    return [pos, vel];
  }
  /* exact damped-oscillator step: frame-rate independent, no Euler
     jitter, velocity survives retargeting untouched */
  function springExact(pos, vel, target, omega, zeta, dt) {
    const d = pos - target, a = zeta * omega;
    if (zeta >= 1) {
      const e = Math.exp(-omega * dt);
      return [target + e * (d + (vel + omega * d) * dt),
              e * (vel - omega * (vel + omega * d) * dt)];
    }
    const wd = omega * Math.sqrt(1 - zeta * zeta);
    const e = Math.exp(-a * dt), cos = Math.cos(wd * dt), sin = Math.sin(wd * dt);
    return [target + e * (d * cos + ((vel + a * d) / wd) * sin),
            e * (vel * cos - ((omega * omega * d + a * vel) / wd) * sin)];
  }
  /* notch + floating circle: the springs carry the active link's two
     edges; their centre is where the notch dips and the circle sits.
     Fast travel shallows/widens the dip and stretches the circle along
     its path (liquid), settling deepens the dip as it lands. The SVG
     path is only rewritten when the geometry actually changes. */
  const navShapePaths = navBox ? Array.from(navBox.querySelectorAll('.nav-shape path')) : [];
  let lastNotchKey = '', navW = 0, navH = 0, lastFabT = '';
  function measureNav() {
    if (!navBox) return;
    navW = navBox.offsetWidth; navH = navBox.offsetHeight;
  }
  function notchPath(W, H, cx, nw, d) {
    const r = Math.min(30, H / 2);
    const f = v => v.toFixed(1);
    /* near either end the dip narrows asymmetrically instead of
       spilling past the corner into a spike */
    const nwL = Math.min(nw, Math.max(26, cx - r - 2));
    const nwR = Math.min(nw, Math.max(26, W - r - 2 - cx));
    const cL = Math.min(34, nwL * .78), cR = Math.min(34, nwR * .78);
    return 'M' + f(r) + ' 0H' + f(cx - nwL) +
      'C' + f(cx - nwL + nwL * .42) + ' 0 ' + f(cx - cL) + ' ' + f(d) + ' ' + f(cx) + ' ' + f(d) +
      'C' + f(cx + cR) + ' ' + f(d) + ' ' + f(cx + nwR - nwR * .42) + ' 0 ' + f(cx + nwR) + ' 0' +
      'H' + f(W - r) + 'Q' + f(W) + ' 0 ' + f(W) + ' ' + f(r) +
      'V' + f(H - r) + 'Q' + f(W) + ' ' + f(H) + ' ' + f(W - r) + ' ' + f(H) +
      'H' + f(r) + 'Q0 ' + f(H) + ' 0 ' + f(H - r) +
      'V' + f(r) + 'Q0 0 ' + f(r) + ' 0Z';
  }
  function renderBlob() {
    if (!navIndicator || !navBox) return;
    const cx = blob.cx;
    /* deformation reads the smoothed speed, never raw velocity, so
       stretch/tilt/lift breathe instead of jittering frame to frame */
    const flow = Math.tanh(blob.speedSm / 700) * (liquidReduced() ? .22 : 1);
    const sx = 1 + flow * .095 + blob.press * .06;
    const sy = 1 - flow * .052 - blob.press * .1;
    const rot = Math.tanh(blob.vx / 900) * 3.5;
    const lift = flow * 5; /* the circle rises out of the dip mid-flight */
    const fabT = 'translate3d(' + (cx - 29).toFixed(2) + 'px,' +
      (-27 - lift).toFixed(2) + 'px,0) scale(' + sx.toFixed(4) + ',' +
      sy.toFixed(4) + ') rotate(' + rot.toFixed(2) + 'deg)';
    if (fabT !== lastFabT) { lastFabT = fabT; navIndicator.style.transform = fabT; }
    if (!navW || !navH) measureNav();
    const W = navW, H = navH;
    if (!W || !H || !navShapePaths.length) return;
    const nw = 54 + flow * 8;
    const d = 25 - flow * 5 + blob.press * 2;
    const ccx = clampN(cx, 40, W - 40);
    const key = [ccx.toFixed(1), nw.toFixed(1), d.toFixed(1), W, H].join('|');
    if (key !== lastNotchKey) {
      lastNotchKey = key;
      const path = notchPath(W, H, ccx, nw, d);
      navShapePaths.forEach(el => el.setAttribute('d', path));
      const svg = navShapePaths[0].ownerSVGElement;
      if (svg) svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    }
  }
  let lastDrawerKey = '';
  function renderDrawerBlob() {
    const el = document.getElementById('drawerIndicator');
    if (!el) return;
    const h = Math.max(24, drawerBlob.h);
    const vel = drawerBlob.vy;
    const speed = Math.tanh(drawerBlob.speedSm / 650);
    const rLead = Math.round(18 + 7 * speed), rTrail = Math.round(18 - 7 * speed);
    const key = (drawerBlob.cy).toFixed(1) + '|' + h.toFixed(1) + '|' +
      rLead + '|' + (vel >= 0 ? 1 : 0);
    if (key === lastDrawerKey) return;
    lastDrawerKey = key;
    el.style.transform = 'translate3d(0,' + (drawerBlob.cy - 29).toFixed(2) + 'px,0) scaleY(' +
      (h / 58).toFixed(4) + ')';
    el.style.borderRadius = vel >= 0
      ? rTrail + 'px ' + rTrail + 'px ' + rLead + 'px ' + rLead + 'px'
      : rLead + 'px ' + rLead + 'px ' + rTrail + 'px ' + rTrail + 'px';
    const drop = el._drop || (el._drop = el.querySelector('.drawer-blob-drop'));
    if (drop) {
      const stretch = clampN((h - drawerBlob.baseH) / 70, 0, 1);
      const sy = h / 58;
      const tailY = drawerBlob.cy + (vel >= 0 ? -h / 2 : h / 2);
      const dropWorld = tailY + (vel >= 0 ? -1 : 1) * (3 + stretch * 13);
      const localY = (dropWorld - (drawerBlob.cy - 29)) / sy - 15;
      drop.style.opacity = (stretch * .95).toFixed(3);
      drop.style.transform = 'translateY(' + localY.toFixed(1) + 'px) scale(' +
        (0.35 + stretch * .8).toFixed(3) + ',' + ((0.35 + stretch * .8) / sy).toFixed(3) + ')';
    }
  }
  let lastNavBodyT = '';
  function renderNavBody() {
    if (!navBox) return;
    /* translate only: no scale/skew/rotate, so the static shadow and
       bar surface never re-raster while scrolling; one quantized
       write, skipped entirely when unchanged */
    const t = 'translate3d(' + navBody.x.toFixed(2) + 'px,' +
      (navBody.y - navBody.lift * 5 - navBody.condensed * 2 +
        navBody.press * 1.5).toFixed(2) + 'px,0)';
    if (t !== lastNavBodyT) { lastNavBodyT = t; navBox.style.transform = t; }
  }
  let navScrollSeq = -1;
  function liquidTick(now, dt) {
    let busy = false;
    /* scroll reaction from the one shared listener: condensed state +
       inertia velocity, read once per frame, never per event */
    const ss = window.__scrollState;
    if (ss && ss.seq !== navScrollSeq) {
      const first = navScrollSeq < 0;
      navScrollSeq = ss.seq;
      navBody.condensedTarget = ss.y > 48 ? 1 : 0;
      if (first) navBody.condensed = navBody.condensedTarget;
      else if (!liquidReduced()) {
        navBody.scrollVel = clampN(navBody.scrollVel * .55 + ss.dy * .9, -90, 90);
      }
    }
    const ease = rate => 1 - Math.exp(-dt * rate);
    /* hover surface-tension only at rest; it never fights a glide */
    if (blob.hoverLink && blob.hoverLink.classList.contains('active')) blob.hoverTarget = 0;
    if (blob.travelling || blob.dragging) blob.hoverTarget = 0;
    blob.hoverAmt += (blob.hoverTarget - blob.hoverAmt) * ease(9);
    [blob.press, blob.pressV] = springExact(blob.press, blob.pressV, blob.pressTarget, 16, .9, dt);
    blob.dragVelSm += ((blob.dragging ? blob.dragVel : 0) - blob.dragVelSm) * ease(10);
    let tCx = (blob.tL + blob.tR) / 2, tW = blob.tR - blob.tL;
    if (blob.dragging) {
      tCx = blob.dragCX;
      tW = blob.baseW * 1.1 + Math.min(30, Math.abs(blob.dragVelSm) * .03);
    } else if (blob.hoverAmt > .01 && blob.hoverDir !== 0) {
      tCx += blob.hoverDir * 5 * blob.hoverAmt;
      tW += 9 * blob.hoverAmt;
    }
    blob.effCx = tCx; blob.effW = tW;
    /* the one spring: stiffer only while a finger carries it */
    const calmNav = liquidReduced();
    [blob.cx, blob.vx] = blob.dragging
      ? springExact(blob.cx, blob.vx, tCx, 17, 1, dt)
      : springExact(blob.cx, blob.vx, tCx, calmNav ? 17 : 12, calmNav ? 1 : .94, dt);
    [blob.w, blob.vw] = springExact(blob.w, blob.vw, tW,
      calmNav ? 15 : 10.5, calmNav ? 1 : .95, dt);
    blob.L = blob.cx - blob.w / 2; blob.R = blob.cx + blob.w / 2;
    blob.speedSm += (Math.abs(blob.vx) - blob.speedSm) * ease(11);
    if (!blob.dragging && Math.abs(tCx - blob.cx) > 6) {
      blob.travelling = true;
      blob.peak = Math.max(blob.peak, blob.speedSm);
    }
    if (blob.travelling && !blob.dragging && blob.hoverAmt < .05 &&
        Math.abs(tCx - blob.cx) < 1.4 && Math.abs(blob.vx) < 70) {
      blob.travelling = false;
      if (blob.peak > 140 && typeof onNavLand === 'function') onNavLand();
      blob.peak = 0;
    }
    /* drawer indicator: same spring language, vertical — but only
       while the drawer is open; a closed drawer renders nothing */
    const drawerOpen = !!(mobileDrawer && mobileDrawer.classList.contains('is-open'));
    const tCy = (drawerBlob.tT + drawerBlob.tB) / 2, tH = drawerBlob.tB - drawerBlob.tT;
    if (drawerOpen) {
      [drawerBlob.cy, drawerBlob.vy] = springExact(drawerBlob.cy, drawerBlob.vy, tCy,
        calmNav ? 17 : 12, calmNav ? 1 : .94, dt);
      [drawerBlob.h, drawerBlob.vh] = springExact(drawerBlob.h, drawerBlob.vh, tH,
        calmNav ? 15 : 10.5, calmNav ? 1 : .95, dt);
      drawerBlob.T = drawerBlob.cy - drawerBlob.h / 2;
      drawerBlob.B = drawerBlob.cy + drawerBlob.h / 2;
      drawerBlob.speedSm += (Math.abs(drawerBlob.vy) - drawerBlob.speedSm) * ease(11);
      if (Math.abs(tCy - drawerBlob.cy) > 6) {
        drawerBlob.travelling = true;
        drawerBlob.peak = Math.max(drawerBlob.peak, drawerBlob.speedSm);
      }
      if (drawerBlob.travelling && Math.abs(tCy - drawerBlob.cy) < 1.4 &&
          Math.abs(drawerBlob.vy) < 70) {
        drawerBlob.travelling = false;
        if (drawerBlob.peak > 120 && typeof onDrawerLand === 'function') onDrawerLand();
        drawerBlob.peak = 0;
      }
    }
    /* navbar body: calm, well-damped; it never lunges against the glide */
    const lagY = navBody.dragging ? 0 : clampN(navBody.scrollVel * .03, -3, 3);
    const tx = navBody.dragging ? navBody.dragTX : 0;
    const ty = navBody.dragging ? navBody.dragTY : lagY;
    [navBody.x, navBody.vx] = springExact(navBody.x, navBody.vx, tx, 10, .92, dt);
    [navBody.y, navBody.vy] = springExact(navBody.y, navBody.vy, ty, 10, .92, dt);
    navBody.lift += (navBody.liftTarget - navBody.lift) * ease(8);
    navBody.press += (navBody.pressTarget - navBody.press) * ease(12);
    navBody.condensed += (navBody.condensedTarget - navBody.condensed) * ease(6);
    navBody.scrollVel *= Math.pow(0.015, dt);
    if (Math.abs(navBody.scrollVel) < .4) navBody.scrollVel = 0;
    renderBlob();
    if (drawerOpen) renderDrawerBlob();
    renderNavBody();
    const settled = Math.abs(blob.effCx - blob.cx) < .12 &&
      Math.abs(blob.effW - blob.w) < .12 &&
      Math.abs(blob.vx) < 5 && Math.abs(blob.vw) < 5 && blob.speedSm < 18 &&
      Math.abs(blob.press - blob.pressTarget) < .01 && Math.abs(blob.pressV) < .05 &&
      Math.abs(blob.hoverAmt - blob.hoverTarget) < .01 && !blob.dragging;
    const dSettled = !drawerOpen || (Math.abs(tCy - drawerBlob.cy) < .12 &&
      Math.abs(tH - drawerBlob.h) < .12 &&
      Math.abs(drawerBlob.vy) < 5 && Math.abs(drawerBlob.vh) < 5 &&
      drawerBlob.speedSm < 18);
    const bSettled = !navBody.dragging && navBody.scrollVel === 0 &&
      Math.abs(navBody.x) < .12 && Math.abs(navBody.y) < .12 &&
      Math.abs(navBody.vx) < 5 && Math.abs(navBody.vy) < 5 &&
      Math.abs(navBody.lift - navBody.liftTarget) < .01 &&
      Math.abs(navBody.press - navBody.pressTarget) < .01 &&
      Math.abs(navBody.condensed - navBody.condensedTarget) < .01;
    if (!settled || !dSettled || !bSettled) busy = true;
    else {
      blob.cx = blob.effCx; blob.w = blob.effW; blob.vx = blob.vw = 0;
      blob.speedSm = 0; blob.L = blob.cx - blob.w / 2; blob.R = blob.cx + blob.w / 2;
      drawerBlob.cy = tCy; drawerBlob.h = tH; drawerBlob.vy = drawerBlob.vh = 0;
      drawerBlob.speedSm = 0;
      drawerBlob.T = drawerBlob.cy - drawerBlob.h / 2;
      drawerBlob.B = drawerBlob.cy + drawerBlob.h / 2;
      navBody.x = navBody.y = navBody.vx = navBody.vy = 0;
      navBody.lift = navBody.liftTarget; navBody.press = navBody.pressTarget;
      navBody.condensed = navBody.condensedTarget;
      renderBlob(); if (drawerOpen) renderDrawerBlob(); renderNavBody();
    }
    return busy;
  }
  window.__dustLoop.add(liquidTick);
  function liquidWake() { window.__dustLoop.wake(); }
  /* link offsetLeft is relative to the deck, not the bar: walk up so
     notch + circle centre exactly over the active label */
  function navLinkLeft(link) {
    let x = 0, el = link;
    while (el && el !== navBox) { x += el.offsetLeft; el = el.offsetParent; }
    return x;
  }
  function moveNavIndicator() {
    measureNav();
    if (!navIndicator) return;
    const box = navIndicator.parentElement;
    const active = box.querySelector('.nav-link.active');
    if (!active || !active.offsetWidth) { navIndicator.style.opacity = '0'; return; }
    navIndicator.style.opacity = '1';
    blob.tL = navLinkLeft(active);
    blob.tR = blob.tL + active.offsetWidth;
    blob.baseW = active.offsetWidth;
    blob.hoverTarget = 0; blob.hoverLink = null; /* glide owns the motion */
    if (!blob.init) {
      blob.init = true;
      blob.cx = (blob.tL + blob.tR) / 2; blob.w = blob.tR - blob.tL;
      blob.vx = blob.vw = 0; blob.speedSm = 0; blob.travelling = false; blob.peak = 0;
      blob.L = blob.tL; blob.R = blob.tR;
      renderBlob();
    } else liquidWake();
    if (!box.classList.contains('has-indicator')) {
      requestAnimationFrame(() => box.classList.add('has-indicator'));
    }
  }
  const drawerIndicator = document.getElementById('drawerIndicator');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const topbarCurrent = document.getElementById('topbarCurrent');
  const navPreview = document.getElementById('navPreview');
  const navFabIco = document.getElementById('navFabIco');
  const navMeta = {
    'about': ['About', 'fa-circle-user'],
    'stack': ['Stack', 'fa-layer-group'],
    'projects': ['Projects', 'fa-shapes'],
    'reach-me': ['Channels', 'fa-paper-plane']
  };
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  function moveDrawerIndicator() {
    if (!drawerIndicator || !mobileDrawer) return;
    const active = mobileDrawer.querySelector('.nav-link.active');
    if (!active || !active.offsetHeight) { drawerIndicator.style.opacity = '0'; return; }
    drawerIndicator.style.opacity = '1';
    drawerBlob.tT = active.offsetTop;
    drawerBlob.tB = active.offsetTop + active.offsetHeight;
    drawerBlob.baseH = active.offsetHeight;
    if (!drawerBlob.init) {
      drawerBlob.init = true;
      drawerBlob.cy = (drawerBlob.tT + drawerBlob.tB) / 2;
      drawerBlob.h = drawerBlob.tB - drawerBlob.tT;
      drawerBlob.vy = drawerBlob.vh = 0; drawerBlob.speedSm = 0;
      drawerBlob.travelling = false; drawerBlob.peak = 0;
      drawerBlob.T = drawerBlob.tT; drawerBlob.B = drawerBlob.tB;
      renderDrawerBlob();
    } else liquidWake();
  }
  /* surface tension, press squash, and light drag on the desktop blob */
  if (navBox && navIndicator) {
    const deckLinks = Array.from(navBox.querySelectorAll('.nav-link'));
    let suppressClickUntil = 0;
    deckLinks.forEach(link => {
      const pull = () => {
        if (link.classList.contains('active') || blob.dragging || blob.travelling) return;
        const c = navLinkLeft(link) + link.offsetWidth / 2;
        blob.hoverDir = c >= (blob.tL + blob.tR) / 2 ? 1 : -1;
        blob.hoverLink = link;
        blob.hoverTarget = 1;
        liquidWake();
      };
      const release = () => { blob.hoverTarget = 0; blob.hoverLink = null; liquidWake(); };
      link.addEventListener('mouseenter', pull);
      link.addEventListener('focus', pull);
      link.addEventListener('mouseleave', release);
      link.addEventListener('blur', release);
    });
    /* hover scoops the whole droplet up; gloss follows the pointer */
    navBox.addEventListener('pointerenter', e => {
      if (e.pointerType === 'touch') return;
      navBody.liftTarget = liquidReduced() ? .35 : 1; liquidWake();
    });
    navBox.addEventListener('pointerleave', () => {
      navBody.liftTarget = 0; liquidWake();
    });
    navBox.addEventListener('focusin', () => {
      navBody.liftTarget = liquidReduced() ? .35 : 1; liquidWake();
    });
    navBox.addEventListener('focusout', () => {
      if (!navBox.contains(document.activeElement)) {
        navBody.liftTarget = 0; liquidWake();
      }
    });
    let dragStart = null, navRect = null, dragCenters = null;
    const toLocalX = clientX => {
      const r = navRect || (navRect = navBox.getBoundingClientRect());
      return (clientX - r.left) * ((navW || navBox.offsetWidth) / Math.max(1, r.width));
    };
    const beginGrab = e => {
      navBody.dragging = true;
      navBox.classList.add('is-grabbing');
      try { navBox.setPointerCapture(e.pointerId); } catch (err) {}
    };
    navBox.addEventListener('pointerdown', e => {
      if (e.button > 0) return;
      const onLink = !!e.target.closest('.nav-link');
      const onControl = !!e.target.closest('.nav-controls');
      navBody.pressTarget = 1;
      if (onLink) blob.pressTarget = 1;
      if (onControl) { liquidWake(); return; } /* toggles stay toggles */
      navRect = navBox.getBoundingClientRect(); /* cached for the drag */
      dragCenters = deckLinks.map(l => navLinkLeft(l) + l.offsetWidth / 2);
      dragStart = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId,
        mode: onLink ? 'link' : 'body', moved: false,
        maxX: clampN((window.innerWidth - navBox.offsetWidth) / 2 - 20, 16, 52) };
      liquidWake();
    });
    navBox.addEventListener('pointermove', e => {
      if (!dragStart) return; /* no gloss chase, no rect reads on hover */
      if (e.pointerId !== dragStart.id) return;
      const dx = e.clientX - dragStart.x, dy = e.clientY - dragStart.y;
      if (!navBody.dragging) {
        if (dragStart.mode === 'link' && Math.abs(dx) >= 12 &&
            Math.abs(dx) >= Math.abs(dy)) {
          blob.dragging = true;
          blob.hoverTarget = 0;
          navBox.classList.add('is-dragging');
          beginGrab(e);
        } else return;
      }
      dragStart.moved = true;
      navBody.dragTX = 0; navBody.dragTY = 0; /* bar stays; circle travels */
      if (blob.dragging) {
        const now = performance.now();
        const cx = toLocalX(e.clientX);
        const centers = dragCenters;
        blob.dragCX = clampN(cx, centers[0], centers[centers.length - 1]);
        blob.dragVel = (blob.dragCX - (dragStart.cx !== undefined ? dragStart.cx : blob.dragCX)) /
          Math.max(1, now - dragStart.t) * 1000;
        dragStart.cx = blob.dragCX; dragStart.t = now;
        let nearest = deckLinks[0], best = 1e9;
        deckLinks.forEach((l, i) => {
          const d = Math.abs(centers[i] - blob.dragCX);
          if (d < best) { best = d; nearest = l; }
        });
        deckLinks.forEach(l => l.classList.toggle('drag-near', l === nearest));
      }
      liquidWake();
    });
    const endDrag = e => {
      blob.pressTarget = 0;
      navBody.pressTarget = 0;
      liquidWake();
      if (!dragStart || (e.pointerId !== undefined && e.pointerId !== dragStart.id)) return;
      const wasBlobDrag = blob.dragging, wasMoved = dragStart.moved;
      dragStart = null;
      navBody.dragging = false;
      navBody.dragTX = navBody.dragTY = 0;
      navBox.classList.remove('is-grabbing');
      if (wasMoved) suppressClickUntil = performance.now() + 350;
      if (!wasBlobDrag) { liquidWake(); return; }
      blob.dragging = false;
      blob.dragVel = 0;
      navBox.classList.remove('is-dragging');
      const nearest = deckLinks.find(l => l.classList.contains('drag-near')) ||
        navBox.querySelector('.nav-link.active');
      deckLinks.forEach(l => l.classList.remove('drag-near'));
      if (nearest) nearest.click(); /* snap + navigate; springs pour it home */
      liquidWake();
    };
    navBox.addEventListener('pointerup', endDrag);
    navBox.addEventListener('pointercancel', endDrag);
    window.addEventListener('pointerup', () => {
      blob.pressTarget = 0; navBody.pressTarget = 0; liquidWake();
    });
    /* scroll inertia arrives via __scrollState in liquidTick:
       a small translateY lag, then it settles. Native scroll untouched. */
    renderNavBody();
    navBox.addEventListener('click', e => {
      if (performance.now() < suppressClickUntil && e.isTrusted) {
        e.preventDefault(); e.stopPropagation();
      }
    }, true);
  }
  let celebrateTimer = null, landTimer = null, burstDots = [];
  /* departure: only the mobile top bar announces; the circle itself
     just glides. Squash, icon settle and burst wait for touchdown so
     the whole unit moves as one. */
  function celebrateNav(id) {
    if (reducedMotion.matches) return;
    if (topbarCurrent) {
      topbarCurrent.classList.remove('is-pop');
      void topbarCurrent.offsetWidth;
      topbarCurrent.classList.add('is-pop');
    }
    const topbar = document.querySelector('.mobile-topbar');
    if (topbar) {
      topbar.classList.remove('is-pop');
      void topbar.offsetWidth;
      topbar.classList.add('is-pop');
      setTimeout(() => topbar.classList.remove('is-pop'), 760);
    }
  }
  function onNavLand() {
    if (reducedMotion.matches || !navBox) return;
    navBox.classList.remove('is-landing');
    void navBox.offsetWidth;
    navBox.classList.add('is-landing');
    clearTimeout(landTimer);
    landTimer = setTimeout(() => navBox.classList.remove('is-landing'), 560);
    if (window.innerWidth <= 768) return;
    burstDots.forEach(d => d.remove());
    burstDots = [];
    const cx = blob.cx;
    for (let i = 0; i < 7; i++) {
      const dot = document.createElement('span');
      dot.className = 'nav-burst-dot' + (i % 3 === 2 ? ' cream' : '');
      const size = 4 + (i % 3) * 2;
      dot.style.width = dot.style.height = size + 'px';
      dot.style.left = (cx - size / 2) + 'px';
      dot.style.top = '-30px';
      navBox.appendChild(dot);
      burstDots.push(dot);
      const ang = (-150 + i * 20) * Math.PI / 180;
      const dist = 28 + (i % 4) * 10;
      const dx = Math.cos(ang) * dist, dy = Math.sin(ang) * dist - 10;
      const anim = dot.animate([
        { transform: 'translate(0,0) scale(1)', opacity: .9 },
        { transform: 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px) scale(.25)', opacity: 0 }
      ], { duration: 520 + (i % 3) * 80, easing: 'cubic-bezier(.22,1,.36,1)' });
      anim.onfinish = () => dot.remove();
    }
  }
  function onDrawerLand() {
    if (reducedMotion.matches || !mobileDrawer) return;
    mobileDrawer.classList.remove('is-celebrating');
    void mobileDrawer.offsetWidth;
    mobileDrawer.classList.add('is-celebrating');
    clearTimeout(celebrateTimer);
    celebrateTimer = setTimeout(() =>
      mobileDrawer.classList.remove('is-celebrating'), 640);
  }
  let currentNav = null, navFirstSet = true, fabSwapToken = 0;
  /* visited sections for this page session: a section counts once it has
     been current (clicked, dragged to, or scrolled to and settled on);
     the click lock keeps smooth-scroll pass-throughs unvisited */
  const visitedNav = new Set();
  window.__visitedNav = visitedNav;
  let navLockId = null, navLockUntil = 0; /* click glide: spy waits its turn */
  function setActiveNav(id) {
    if (id === currentNav) return;
    const prevIdx = spyOrder.indexOf(currentNav);
    const nextIdx = spyOrder.indexOf(id);
    currentNav = id;
    visitedNav.add(id);
    /* no lunge impulse: the bar stays calm, only the notch glides */
    navLinks.forEach(link => {
      const linkId = link.getAttribute('data-nav');
      const on = linkId === id;
      link.classList.toggle('active', on);
      link.classList.toggle('visited', visitedNav.has(linkId));
      if (on) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
    if (navFabIco && navMeta[id]) {
      const swap = () => {
        navFabIco.className = 'fa-solid ' + navMeta[id][1];
      };
      if (navFirstSet || !navFabIco.animate) swap();
      else {
        /* icon crossfades mid-glide instead of popping at rest */
        const token = ++fabSwapToken;
        const dir = Math.sign(nextIdx - prevIdx) || 1;
        const calmFab = reducedMotion.matches;
        navFabIco.animate([
          { opacity: 1, transform: 'translate(0,0) scale(1)' },
          { opacity: 0, transform: calmFab ? 'translate(0,1px) scale(.92)'
            : 'translate(' + (-dir * 5) + 'px,3px) scale(.78)' }
        ], { duration: calmFab ? 80 : 100, easing: 'ease-in', fill: 'forwards' });
        setTimeout(() => {
          if (token !== fabSwapToken) return;
          swap();
          navFabIco.animate([
            { opacity: 0, transform: calmFab ? 'translate(0,-1px) scale(.92)'
              : 'translate(' + (dir * 5) + 'px,-3px) scale(.78)' },
            { opacity: 1, transform: 'translate(0,0) scale(1)' }
          ], { duration: calmFab ? 150 : 190, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'forwards' });
        }, 100);
      }
    }
    moveNavIndicator();
    moveDrawerIndicator();
    if (topbarCurrent && navMeta[id]) {
      topbarCurrent.innerHTML = '<span class="tc-ico"><i class="fa-solid ' + navMeta[id][1] +
        '"></i></span>' + navMeta[id][0];
    }
    if (navFirstSet) { navFirstSet = false; return; } /* no party on load */
    celebrateNav(id);
  }
  window.__moveNavIndicators = () => { moveNavIndicator(); moveDrawerIndicator(); };
  /* hover/focus preview bubble over the desktop pill */
  if (navPreview && navBox) {
    const hidePreview = () => navPreview.classList.remove('is-on');
    navBox.querySelectorAll('.nav-link').forEach(link => {
      const show = () => {
        const id = link.getAttribute('data-nav');
        if (id === currentNav || !navMeta[id]) { hidePreview(); return; }
        navPreview.innerHTML = '<i class="fa-solid ' + navMeta[id][1] + ' np-ico"></i>' + navMeta[id][0];
        navPreview.style.left = (navLinkLeft(link) + link.offsetWidth / 2) + 'px';
        navPreview.classList.add('is-on');
      };
      link.addEventListener('mouseenter', show);
      link.addEventListener('focus', show);
      link.addEventListener('mouseleave', hidePreview);
      link.addEventListener('blur', hidePreview);
      link.addEventListener('click', hidePreview);
    });
  }
  window.addEventListener('resize', () => { measureSpy(); moveNavIndicator(); moveDrawerIndicator(); });
  window.addEventListener('load', () => { measureSpy(); moveNavIndicator(); moveDrawerIndicator(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => {
    measureSpy(); moveNavIndicator(); moveDrawerIndicator();
  });
  function updateScrollSpy() {
    const scrollY = window.scrollY || window.pageYOffset;
    if (scrollDownHint) {
      const hide = scrollY > 60;
      if (hide !== spyHintHidden) {
        spyHintHidden = hide;
        scrollDownHint.classList.toggle('hidden', hide);
      }
    }
    if (!spyTops) measureSpy();
    const line = scrollY + window.innerHeight * 0.32;
    let candidate = 'about';
    if (window.innerHeight + scrollY >= spyDocH - 2) candidate = 'reach-me';
    else spyOrder.forEach(id => { if (spyTops[id] !== undefined && spyTops[id] <= line) candidate = id; });
    if (navLockId) {
      if (candidate === navLockId || performance.now() > navLockUntil) navLockId = null;
      else candidate = navLockId; /* smooth-scroll in flight: one glide */
    }
    const cur = window.__spyCurrent || 'about';
    if (candidate !== cur) {
      const forward = spyOrder.indexOf(candidate) > spyOrder.indexOf(cur);
      const boundary = forward ? spyTops[candidate] : spyTops[cur];
      if (Math.abs(line - boundary) < 28 && scrollY > 40) candidate = cur; /* hysteresis band */
    }
    window.__spyCurrent = candidate;
    setActiveNav(candidate);
  }

  let spyDirty = true, spySeq = -1;
  function requestSpy() {
    spyDirty = true;
    window.__dustLoop.wake();
  }
  window.__dustLoop.add(() => {
    const ss = window.__scrollState;
    if (ss && ss.seq !== spySeq) { spySeq = ss.seq; spyDirty = true; }
    if (!spyDirty) return false;
    spyDirty = false;
    updateScrollSpy();
    return false;
  });
  window.addEventListener('resize', requestSpy);
  window.addEventListener('load', requestSpy);
  navLinks.forEach(link => link.addEventListener('click', () => {
    const id = link.getAttribute('data-nav');
    navLockId = id;
    navLockUntil = performance.now() + 2200;
    window.__spyCurrent = id;
    setActiveNav(id);
  }));
  /* a hand on the scroll cancels the lock: the spy takes over again */
  ['wheel', 'touchmove'].forEach(ev =>
    window.addEventListener(ev, () => { navLockId = null; }, { passive: true }));
  window.addEventListener('keydown', e => {
    if (['PageDown', 'PageUp', 'ArrowDown', 'ArrowUp', 'Home', 'End', ' '].includes(e.key))
      navLockId = null;
  });
  measureSpy();
  updateScrollSpy();
  window.__setActiveNav = (id) => { window.__spyCurrent = id; setActiveNav(id); };

  /* 6. Semi-3D card tilt lives in the shared pointer-FX loop (section 10)
        so every pointer effect runs on one rAF. */
  const calmMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const amp = calmMotion ? 0.35 : 1; /* calm-alive amplitude scale */
  const motionOK = true;
  const fineHover = window.matchMedia('(hover: hover) and (pointer: fine)');

  /* --------------------------------------------------------------------------
     7. SECTION / CARD REVEAL — fail-safe. [data-reveal] content is visible
        by default in CSS; nothing here can hide it. .is-in only starts a
        one-shot animation from a readable state (opacity floor in CSS).
        Elements already in or above the viewport at load settle instantly
        with no animation; the observer animates the rest as they arrive.
        A short sweep re-checks at 900ms so even a broken observer or a
        full-page capture (tall viewport, no scroll) shows everything.
     -------------------------------------------------------------------------- */
  const revealEls = Array.from(document.querySelectorAll('[data-reveal]'));
  revealEls.forEach(el => {
    const sibs = Array.from(el.parentElement.querySelectorAll(':scope > [data-reveal]'));
    const idx = Math.max(0, sibs.indexOf(el));
    el.style.setProperty('--rd', Math.min(idx * 115, 460) + 'ms');
  });
  function finishReveal(el) {
    el.classList.remove('is-in');
    el.removeAttribute('data-reveal');
  }
  function animateReveal(el) {
    if (!el.hasAttribute('data-reveal') || el.classList.contains('is-in')) return;
    el.classList.add('is-in');
    const delay = parseFloat(el.style.getPropertyValue('--rd')) || 0;
    el.addEventListener('animationend', () => finishReveal(el), { once: true });
    setTimeout(() => finishReveal(el), 1350 + delay); /* if animationend never fires */
  }
  /* Anything at/above the fold, or already scrolled past, is done now —
     visible at rest, never animated, never waiting on scroll. */
  function sweepReveal() {
    revealEls.forEach(el => {
      if (!el.hasAttribute('data-reveal')) return;
      const r = el.getBoundingClientRect();
      if (r.bottom <= 0) finishReveal(el);
      else if (r.top < window.innerHeight) animateReveal(el);
    });
  }
  { /* reveal runs in every mode; CSS makes it a gentle fade in calm */
    sweepReveal();
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) { animateReveal(entry.target); io.unobserve(entry.target); }
        });
      }, { threshold: 0.04, rootMargin: '0px 0px 8% 0px' });
      revealEls.forEach(el => { if (el.hasAttribute('data-reveal')) io.observe(el); });
    }
    window.addEventListener('load', sweepReveal);
    setTimeout(sweepReveal, 900);
  }

  /* --------------------------------------------------------------------------
     8. TYPING HERO ROLE — phrases come from the existing hero copy.
        Static full text stays for no-JS / reduced-motion; the reserved
        two-line space in CSS keeps layout from shifting. Pauses while
        the hero is offscreen or the tab is hidden.
     -------------------------------------------------------------------------- */
  const typingText = document.getElementById('typingText');
  if (calmMotion && typingText) {
    const calmPhrases = ['Computer Science Student', 'App Developer',
      'Tactile UI/UX', 'Tech Enthusiast'];
    let calmIdx = 0, calmHeroVisible = true;
    typingText.textContent = calmPhrases[0];
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        calmHeroVisible = entries[0].isIntersecting;
      }, { threshold: 0.05 }).observe(document.getElementById('hero'));
    }
    setInterval(() => {
      if (document.hidden || !calmHeroVisible) return;
      typingText.classList.add('is-fading');
      setTimeout(() => {
        calmIdx = (calmIdx + 1) % calmPhrases.length;
        typingText.textContent = calmPhrases[calmIdx];
        typingText.classList.remove('is-fading');
      }, 300);
    }, 3600);
  } else if (typingText) {
    const phrases = ['Computer Science Student', 'App Developer', 'Tactile UI/UX', 'Tech Enthusiast'];
    const roleEl = typingText.parentElement;
    roleEl.classList.add('is-typing');
    let phraseIdx = 0;
    let charIdx = phrases[0].length;
    let deleting = true;
    let heroVisible = true;
    typingText.textContent = phrases[0];
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        heroVisible = entries[0].isIntersecting;
      }, { threshold: 0.05 }).observe(document.getElementById('hero'));
    }
    const typeStep = () => {
      if (document.hidden || !heroVisible) { setTimeout(typeStep, 450); return; }
      const phrase = phrases[phraseIdx];
      if (deleting) {
        charIdx -= 1;
        typingText.textContent = phrase.slice(0, Math.max(0, charIdx));
        if (charIdx <= 0) {
          deleting = false;
          phraseIdx = (phraseIdx + 1) % phrases.length;
          setTimeout(typeStep, 380);
        } else {
          setTimeout(typeStep, 30);
        }
      } else {
        const next = phrases[phraseIdx];
        charIdx += 1;
        typingText.textContent = next.slice(0, charIdx);
        if (charIdx >= next.length) {
          deleting = true;
          setTimeout(typeStep, 1700);
        } else {
          setTimeout(typeStep, 50);
        }
      }
    };
    setTimeout(typeStep, 2100);
  }

  /* --------------------------------------------------------------------------
     9. STAT COUNT-UP — once, when the stats first become visible.
        Final values are the real copy; reduced-motion keeps them static.
     -------------------------------------------------------------------------- */
  if (motionOK) {
    document.querySelectorAll('[data-count]').forEach(el => {
      const target = parseInt(el.getAttribute('data-count'), 10) || 0;
      const suffix = el.getAttribute('data-suffix') || '';
      const run = () => {
        if (!calmMotion) {
          el.classList.add('is-counting');
          setTimeout(() => el.classList.remove('is-counting'), 1400);
        }
        const start = performance.now() + (calmMotion ? 80 : 220);
        const duration = calmMotion ? 650 : 1250;
        const frame = (now) => {
          const t = Math.min(1, Math.max(0, (now - start) / duration));
          const eased = 1 - Math.pow(1 - t, 3);
          el.textContent = Math.round(target * eased) + suffix;
          if (t < 1) requestAnimationFrame(frame);
          else el.textContent = target + suffix;
        };
        requestAnimationFrame(frame);
      };
      if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver((entries) => {
          if (entries[0].isIntersecting) { io.disconnect(); run(); }
        }, { threshold: 0.5 });
        io.observe(el);
      } else {
        run();
      }
    });
  }

  /* --------------------------------------------------------------------------
     10. POINTER FX — the content reacts, the cursor stays the browser's.
         One shared rAF loop drives: the small neutral spotlight
         (--lx/--ly), lead-card
         tilt + layered parallax, magnetic targets, hero avatar/title
         parallax, and proximity lift on stat values / archive numbers.
         Fine pointer + hover + motion only; touch and reduced-motion
         never see any of it. The loop stops when everything settles.
     -------------------------------------------------------------------------- */
  if (motionOK) {
    const heroCard = document.querySelector('.hero-card');
    const heroSection = document.getElementById('hero');
    const avatarBox = document.querySelector('.avatar-container');
    const heroText = document.querySelector('.hero-text-block');
    const heroStats = document.querySelector('.hero-stats');
    const scenes = Array.from(document.querySelectorAll('.stage-scene'));
    const headings = Array.from(document.querySelectorAll('.section-heading-centered'));
    const magnets = Array.from(document.querySelectorAll('[data-magnetic]')).map(el => ({
      el, max: (parseFloat(el.getAttribute('data-magnetic')) || 4) * 1.5 * amp,
      tx: 0, ty: 0, cx: 0, cy: 0, vx: 0, vy: 0, s: 1, vs: 0, active: false
    }));
    magnets.forEach(m => m.el.classList.add('is-magnetic'));
    const tilts = Array.from(document.querySelectorAll('.project-card')).map(card => ({
      card, max: (parseFloat(card.getAttribute('data-tilt-max')) || 7) * 1.3 * amp,
      tx: 0, ty: 0, cx: 0, cy: 0, vx: 0, vy: 0
    }));
    const spots = Array.from(document.querySelectorAll('[data-spot]'));
    const prox = Array.from(document.querySelectorAll('.project-index, .stat-value'))
      .map(el => ({ el, k: 0, isIndex: el.classList.contains('project-index') }));

    let mouseX = -9999, mouseY = -9999;
    let heroTX = 0, heroTY = 0, heroCX = 0, heroCY = 0, heroVX = 0, heroVY = 0;
    let pendingSpot = null;
    /* scroll parallax + velocity skew, fed by the same loop */
    let scrollDirty = true, lastScrollY = window.scrollY || 0;
    let lastScrollAt = 0, lastPointerAtFx = 0;
    let parAvatar = 0, parText = 0, parStats = 0;
    let skew = 0, skewTarget = 0, skewShown = null;
    const clamp1 = (v) => Math.max(-1, Math.min(1, v));

    /* Perf: geometry is cached in document coordinates (refreshed on
       resize/load/fonts and when the alive layer shifts layout), so
       the tick does zero getBoundingClientRect calls. Style writes
       are quantized and skipped when unchanged — a settled page
       writes nothing at all. */
    let fxMeasured = false, heroRectDoc = null;
    function fxMeasure() {
      /* offset chains give layout coordinates: immune to reveal
         animations and to the transforms these very effects apply */
      const doc = (el) => {
        let x = 0, y = 0, n = el;
        while (n) { x += n.offsetLeft || 0; y += n.offsetTop || 0; n = n.offsetParent; }
        const w = el.offsetWidth || 0, h = el.offsetHeight || 0;
        return { x, y, w, h, cx: x + w / 2, cy: y + h / 2 };
      };
      magnets.forEach(m => { m.rect = doc(m.el); });
      prox.forEach(pr => { pr.rect = doc(pr.el); });
      scenes.forEach(sc => { sc._rect = doc(sc); });
      headings.forEach(h => { h._rect = doc(h); });
      heroRectDoc = heroCard ? doc(heroCard) : null;
      fxMeasured = true;
    }
    window.__fxInvalidate = () => { fxMeasured = false; scrollDirty = true; };
    window.addEventListener('resize', () => { fxMeasured = false; });
    window.addEventListener('load', () => { fxMeasured = false; });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => { fxMeasured = false; fxWake(); });
    }
    function setT(el, str) {
      if (el && el._lastT !== str) { el._lastT = str; el.style.transform = str; }
    }
    function setVar(el, name, val) {
      if (!el) return;
      const bag = el._vars || (el._vars = {});
      if (bag[name] !== val) { bag[name] = val; el.style.setProperty(name, val); }
    }
    const q2 = (v) => (Math.round(v * 100) / 100).toFixed(2);
    const q1 = (v) => (Math.round(v * 10) / 10).toFixed(1);

    let fxSeq = -1;
    function fxTick() {
      const ssFx = window.__scrollState;
      if (ssFx && ssFx.seq !== fxSeq) {
        if (fxSeq >= 0) {
          skewTarget = calmMotion ? 0 :
            Math.max(-0.6, Math.min(0.6, ssFx.dy * 0.02));
          lastScrollAt = ssFx.at;
        }
        fxSeq = ssFx.seq;
        scrollDirty = true;
      }
      if (!fxMeasured) fxMeasure();
      let busy = false;
      const sy = window.scrollY || 0;
      const nowFx = performance.now();
      /* While the page is actively scrolling, pointer-chasing effects
         (magnets, proximity, spotlight) sit out — native scroll owns
         the frame; only cheap parallax/skew reactions run. */
      const scrollingFx = nowFx - lastScrollAt < 90;
      const pointerFreshFx = mouseX > -9000 && nowFx - lastPointerAtFx < 4000;

      /* surface spotlight position (1% steps: gradient repaint is
         the expensive part, sub-percent steps are invisible) */
      if (pendingSpot && !scrollingFx) {
        setVar(pendingSpot.el, '--lx', Math.round(pendingSpot.x) + '%');
        setVar(pendingSpot.el, '--ly', Math.round(pendingSpot.y) + '%');
        pendingSpot = null;
      }

      /* magnetic pull: nearest target inside an expanded radius leans
         toward the pointer; springs settle, then snap exactly */
      let best = null, bestScore = Infinity;
      if (pointerFreshFx && !scrollingFx && fineHover.matches) {
        magnets.forEach(m => {
          const r = m.rect;
          if (!r || !r.w) return;
          const nx = (mouseX - r.cx) / (r.w / 2 + 36);
          const ny = (mouseY - (r.cy - sy)) / (r.h / 2 + 28);
          const d = nx * nx + ny * ny;
          if (d < 1 && d < bestScore) { bestScore = d; best = { m, nx, ny }; }
        });
      }
      magnets.forEach(m => {
        if ((!best || best.m !== m) && !m.active && m.cx === 0 && m.cy === 0 && m.s === 1) return;
        if (best && best.m === m) {
          m.tx = clamp1(best.nx) * m.max;
          m.ty = clamp1(best.ny) * m.max * 0.72;
          m.active = true;
        } else { m.tx = 0; m.ty = 0; m.active = false; }
        m.vx = (m.vx + (m.tx - m.cx) * 0.14) * 0.76;
        m.vy = (m.vy + (m.ty - m.cy) * 0.14) * 0.76;
        m.cx += m.vx; m.cy += m.vy;
        const sTarget = m.active ? 1 + 0.045 * amp : 1;
        m.vs = (m.vs + (sTarget - m.s) * 0.16) * 0.72;
        m.s += m.vs;
        if (Math.abs(m.tx - m.cx) < 0.05 && Math.abs(m.vx) < 0.05) { m.cx = m.tx; m.vx = 0; }
        if (Math.abs(m.ty - m.cy) < 0.05 && Math.abs(m.vy) < 0.05) { m.cy = m.ty; m.vy = 0; }
        if (Math.abs(sTarget - m.s) < 0.002 && Math.abs(m.vs) < 0.002) { m.s = sTarget; m.vs = 0; }
        if (m.cx !== m.tx || m.cy !== m.ty || m.s !== sTarget) busy = true;
        if (!m.active && m.cx === 0 && m.cy === 0 && m.s === 1) setT(m.el, '');
        else setT(m.el, 'translate3d(' + q1(m.cx) + 'px,' + q1(m.cy) + 'px,0) scale(' +
          (Math.round(m.s * 1000) / 1000).toFixed(3) + ')');
      });

      /* lead-card tilt + scene parallax on springs */
      tilts.forEach(t => {
        if (t.tx === 0 && t.ty === 0 && t.cx === 0 && t.cy === 0) return;
        t.vx = (t.vx + (t.tx - t.cx) * 0.07) * 0.82;
        t.vy = (t.vy + (t.ty - t.cy) * 0.07) * 0.82;
        t.cx += t.vx; t.cy += t.vy;
        if (Math.abs(t.tx - t.cx) < 0.002 && Math.abs(t.vx) < 0.002) { t.cx = t.tx; t.vx = 0; }
        if (Math.abs(t.ty - t.cy) < 0.002 && Math.abs(t.vy) < 0.002) { t.cy = t.ty; t.vy = 0; }
        if (t.cx !== t.tx || t.cy !== t.ty) busy = true;
        setVar(t.card, '--px', q2(t.cx));
        setVar(t.card, '--py', q2(t.cy));
        setVar(t.card, '--ry', (Math.round(t.cx * t.max * 20) / 20).toFixed(2) + 'deg');
        setVar(t.card, '--rx', (Math.round(-t.cy * t.max * 20) / 20).toFixed(2) + 'deg');
      });

      /* scroll parallax from cached geometry; velocity skew */
      if (scrollDirty) {
        scrollDirty = false;
        const vh = window.innerHeight;
        const p = Math.max(0, Math.min(1, sy / Math.max(1, vh * 0.9)));
        parAvatar = p * 20 * amp; parText = p * -11 * amp; parStats = p * -15 * amp;
        const sceneScale = window.innerWidth <= 380 ? 0.76 : window.innerWidth <= 480 ? 0.86 : 1;
        scenes.forEach(sc => {
          const r = sc._rect;
          if (!r) return;
          const top = r.y - sy;
          if (top + r.h < -90 || top > vh + 90) return;
          sc._off = clamp1((top + r.h / 2 - vh / 2) / vh) * -17 * (calmMotion ? .45 : 1);
          setT(sc, 'translate3d(0,' + (Math.round(sc._off * 2) / 2).toFixed(1) +
            'px,0) scale(' + sceneScale + ')');
        });
        headings.forEach(h => {
          const r = h._rect;
          if (r) {
            const par = clamp1(((r.y - sy) + r.h / 2 - vh / 2) / vh) * -10 * (calmMotion ? .45 : 1);
            if (Math.abs(par - (h._par || 0)) > 0.4) h._parDirty = true;
            h._par = par;
          }
        });
      }
      skew += (skewTarget - skew) * 0.22;
      skewTarget *= 0.80;
      if (Math.abs(skew) < 0.03 && Math.abs(skewTarget) < 0.03) { skew = 0; skewTarget = 0; }
      else busy = true;
      const skewQ = Math.round(skew * 10) / 10;
      if (skewQ !== skewShown || headings.some(h => h._parDirty)) {
        skewShown = skewQ;
        headings.forEach(h => {
          h._parDirty = false;
          const r = h._rect;
          if (r && (r.y - sy + r.h < -60 || r.y - sy > window.innerHeight + 60)) return;
          setT(h, 'translate3d(0,' + (Math.round((h._par || 0) * 2) / 2).toFixed(1) +
            'px,0)' + (skewQ ? ' skewY(' + skewQ.toFixed(1) + 'deg)' : ''));
        });
      }

      /* hero avatar tilt + counter-drift, scroll offsets folded in;
         skipped entirely once the hero is offscreen */
      const heroNear = !heroRectDoc ||
        (sy < heroRectDoc.y + heroRectDoc.h + 80 && sy + window.innerHeight > heroRectDoc.y - 80);
      if (heroNear) {
      heroVX = (heroVX + (heroTX - heroCX) * 0.06) * 0.84;
      heroVY = (heroVY + (heroTY - heroCY) * 0.06) * 0.84;
      heroCX += heroVX; heroCY += heroVY;
      if (Math.abs(heroTX - heroCX) < 0.004 && Math.abs(heroVX) < 0.004) { heroCX = heroTX; heroVX = 0; }
      if (Math.abs(heroTY - heroCY) < 0.004 && Math.abs(heroVY) < 0.004) { heroCY = heroTY; heroVY = 0; }
      if (heroCX !== heroTX || heroCY !== heroTY) busy = true;
      setVar(heroCard, '--hx', q2(heroCX * amp));
      setVar(heroCard, '--hy', q2(heroCY * amp));
      setT(avatarBox, 'translate3d(' + q1(heroCX * 6) + 'px,' + q1(parAvatar + heroCY * 4) + 'px,0)');
      setT(heroText, 'translate3d(' + q1(heroCX * -5) + 'px,' + q1(parText + heroCY * -3) + 'px,0)');
      setT(heroStats, 'translate3d(' + q1(heroCX * 3) + 'px,' + q1(parStats) + 'px,0)');
      }

      /* proximity lift on numbers near the pointer */
      prox.forEach(pr => {
        if (pr.k === 0 && (scrollingFx || !pointerFreshFx)) return;
        let target = 0;
        if (pointerFreshFx && !scrollingFx && pr.rect) {
          const dx = mouseX - pr.rect.cx;
          const dy = mouseY - (pr.rect.cy - sy);
          if (dx * dx + dy * dy < 390 * 390) {
            target = Math.max(0, 1 - Math.hypot(dx, dy) / 390);
            target = target * target;
          }
        }
        pr.k += (target - pr.k) * 0.16;
        if (Math.abs(target - pr.k) < 0.004) pr.k = target;
        else busy = true;
        if (pr.k === 0) { pr.ox = 0; pr.oy = 0; setT(pr.el, ''); }
        else if (pr.isIndex) {
          pr.ox = pr.k * 9; pr.oy = -pr.k * 4;
          setT(pr.el, 'translate3d(' + q1(pr.ox) + 'px,' + q1(pr.oy) + 'px,0) scale(' +
            (Math.round((1 + pr.k * 0.3) * 1000) / 1000).toFixed(3) + ')');
        } else {
          pr.ox = 0; pr.oy = -pr.k * 7;
          setT(pr.el, 'translate3d(0,' + q1(pr.oy) + 'px,0) scale(' +
            (Math.round((1 + pr.k * 0.18) * 1000) / 1000).toFixed(3) + ')');
        }
      });

      return busy;
    }
    const fxWake = () => window.__dustLoop.wake();
    window.__dustLoop.add(fxTick);

    window.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      mouseX = e.clientX; mouseY = e.clientY; lastPointerAtFx = performance.now();
      fxWake();
    }, { passive: true });

    const fxOff = () => {
      mouseX = -9999; mouseY = -9999;
      heroTX = 0; heroTY = 0;
      tilts.forEach(t => { t.tx = 0; t.ty = 0; });
      spots.forEach(el => el.classList.remove('is-lit'));
      fxWake();
    };
    document.documentElement.addEventListener('pointerleave', fxOff);
    window.addEventListener('blur', fxOff);

    spots.forEach(el => {
      el.addEventListener('pointerenter', () => {
        el._spotRect = el.getBoundingClientRect();
      }, { passive: true });
      el.addEventListener('pointermove', (e) => {
        const r = el._spotRect || (el._spotRect = el.getBoundingClientRect());
        pendingSpot = {
          el,
          x: ((e.clientX - r.left) / r.width) * 100,
          y: ((e.clientY - r.top) / r.height) * 100
        };
        el.classList.add('is-lit');
        fxWake();
      }, { passive: true });
      el.addEventListener('pointerdown', (e) => {
        el._spotRect = el.getBoundingClientRect();
        const r = el._spotRect;
        pendingSpot = { el,
          x: ((e.clientX - r.left) / r.width) * 100,
          y: ((e.clientY - r.top) / r.height) * 100 };
        el.classList.add('is-lit');
        fxWake();
      }, { passive: true });
      const spotOff = () => {
        el.classList.remove('is-lit');
        if (pendingSpot && pendingSpot.el === el) pendingSpot = null;
      };
      el.addEventListener('pointerleave', spotOff);
      el.addEventListener('pointerup', () => setTimeout(spotOff, 160));
      el.addEventListener('pointercancel', spotOff);
    });

    /* MORE WORK: archive number scrambles briefly on hover, then settles */
    if (fineHover.matches) document.querySelectorAll('.project-row').forEach(row => {
      const idx = row.querySelector('.project-index');
      if (!idx) return;
      const finalText = idx.textContent.trim();
      let timer = null;
      const settle = () => { clearInterval(timer); timer = null; idx.textContent = finalText; };
      row.addEventListener('pointerenter', (e) => {
        if (e.pointerType === 'touch' || timer) return;
        let frame = 0;
        clearInterval(timer);
        timer = setInterval(() => {
          frame += 1;
          idx.textContent = finalText.split('').map((ch, i) =>
            frame > i * 4 + 5 ? ch : String(Math.floor(Math.random() * 10))).join('');
          if (frame > 15) settle();
        }, 30);
      });
      row.addEventListener('pointerleave', settle);
    });

    tilts.forEach(t => {
      t.card.addEventListener('pointerenter', () => {
        t.rect = t.card.getBoundingClientRect();
      }, { passive: true });
      const tiltTo = (e) => {
        const r = t.rect || (t.rect = t.card.getBoundingClientRect());
        const k = e.pointerType === 'touch' ? 0.55 : 1;
        t.tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1)) * k;
        t.ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1)) * k;
        fxWake();
      };
      t.card.addEventListener('pointerdown', (e) => {
        t.rect = t.card.getBoundingClientRect(); tiltTo(e);
      }, { passive: true });
      t.card.addEventListener('pointermove', tiltTo, { passive: true });
      const tiltOff = () => { t.tx = 0; t.ty = 0; fxWake(); };
      t.card.addEventListener('pointerleave', tiltOff);
      t.card.addEventListener('pointerup', tiltOff);
      t.card.addEventListener('pointercancel', tiltOff);
    });

    /* magnetic targets are driven from the tick (nearest-wins), so no
       per-element listeners; scroll feeds parallax + skew into the
       same loop, on touch devices too */
    /* scroll feeds parallax + skew via __scrollState in fxTick */
    window.addEventListener('resize', () => { scrollDirty = true; fxWake(); });

    /* the whole hero section steers the avatar, not just the card */
    if (heroCard && heroSection) {
      const heroTo = (e) => {
        if (!heroRectDoc) fxMeasure();
        const r = heroRectDoc;
        if (!r) return;
        const top = r.y - (window.scrollY || 0);
        const k = e.pointerType === 'touch' ? 0.55 : 1;
        heroTX = clamp1(((e.clientX - r.x) / r.w) * 2 - 1) * k;
        heroTY = clamp1(((e.clientY - top) / r.h) * 2 - 1) * k;
        fxWake();
      };
      heroSection.addEventListener('pointerdown', heroTo, { passive: true });
      heroSection.addEventListener('pointermove', heroTo, { passive: true });
      const heroOff = () => { heroTX = 0; heroTY = 0; fxWake(); };
      heroSection.addEventListener('pointerleave', heroOff);
      heroSection.addEventListener('pointerup', heroOff);
      heroSection.addEventListener('pointercancel', heroOff);
    }
    fxWake();
  }

});
/* Mobile top bar + sidebar drawer (<=768px; inert on desktop).
   Theme/sound controls proxy the existing navbar toggles so state,
   persistence, toasts, and tactile audio stay single-sourced. */
(function () {
  var burger = document.getElementById('drawerToggleBtn');
  var drawer = document.getElementById('mobileDrawer');
  if (!burger || !drawer) return;
  var themeBtn = document.getElementById('themeToggleBtn');
  var soundBtn = document.getElementById('soundToggleBtn');
  var drawerThemeBtn = document.getElementById('drawerThemeBtn');
  var drawerSoundBtn = document.getElementById('drawerSoundBtn');
  var themeValue = document.getElementById('drawerThemeValue');
  var soundValue = document.getElementById('drawerSoundValue');
  var brand = document.querySelector('.topbar-brand');
  var open = false;

  function syncControls() {
    var braun = document.body.getAttribute('data-theme') === 'braun';
    themeValue.textContent = braun ? 'Braun' : 'Obsidian';
    drawerThemeBtn.setAttribute('aria-pressed', braun ? 'true' : 'false');
    var soundOn = !soundBtn || soundBtn.getAttribute('aria-pressed') !== 'false';
    soundValue.textContent = soundOn ? 'On' : 'Off';
    drawerSoundBtn.setAttribute('aria-pressed', soundOn ? 'true' : 'false');
  }
  syncControls();
  if ('MutationObserver' in window) {
    var mo = new MutationObserver(syncControls);
    mo.observe(document.body, { attributes: true, attributeFilter: ['data-theme'] });
    if (themeBtn) mo.observe(themeBtn, { attributes: true, attributeFilter: ['aria-pressed'] });
    if (soundBtn) mo.observe(soundBtn, { attributes: true, attributeFilter: ['aria-pressed'] });
  }
  document.addEventListener('DOMContentLoaded', syncControls);

  function focusables() {
    return [brand, burger].concat(Array.prototype.slice.call(
      drawer.querySelectorAll('a[href], button:not([disabled])')));
  }
  function clearLock() {
    document.documentElement.classList.remove('drawer-lock');
    document.body.classList.remove('drawer-lock');
  }
  /* the scroll lock may exist only while the drawer is truly open on a
     mobile viewport; anything else (resize/rotate to desktop, bfcache
     restore, a stranded class) clears it so the page always scrolls */
  function syncLock() {
    if (!open) {
      if (drawer.classList.contains('is-open')) {
        drawer.classList.remove('is-open');
        drawer.setAttribute('aria-hidden', 'true');
        drawer.inert = true;
        burger.setAttribute('aria-expanded', 'false');
      }
      clearLock();
      return;
    }
    if (window.innerWidth > 768) { setOpen(false, false); return; }
    if (!drawer.classList.contains('is-open')) clearLock();
  }
  function setOpen(next, returnFocus) {
    if (open === next) { if (!next) clearLock(); return; }
    open = next;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    if (open) {
      drawer.classList.add('is-open');
      if (window.__moveNavIndicators) window.__moveNavIndicators();
      drawer.removeAttribute('aria-hidden');
      drawer.inert = false;
      document.documentElement.classList.add('drawer-lock');
      document.body.classList.add('drawer-lock');
      var first = drawer.querySelector('.nav-link');
      if (first) first.focus({ preventScroll: true });
    } else {
      if (returnFocus) burger.focus({ preventScroll: true });
      else if (drawer.contains(document.activeElement)) document.activeElement.blur();
      drawer.classList.remove('is-open');
      drawer.setAttribute('aria-hidden', 'true');
      drawer.inert = true;
      clearLock();
    }
  }
  clearLock(); /* never inherit a lock on load */

  burger.addEventListener('click', function () { setOpen(!open, !open); });
  /* tapping a section link closes the drawer, then the anchor jump runs */
  drawer.querySelectorAll('.nav-link').forEach(function (link) {
    link.addEventListener('click', function () { setOpen(false, false); });
  });
  /* tapping the empty glass outside links/controls closes it */
  drawer.addEventListener('click', function (e) {
    if (e.target === drawer || e.target.classList.contains('drawer-links')) setOpen(false, true);
  });
  drawerThemeBtn.addEventListener('click', function () {
    if (window.__popToggle) window.__popToggle(drawerThemeBtn);
    if (themeBtn) themeBtn.click();
  });
  drawerSoundBtn.addEventListener('click', function () {
    if (window.__popToggle) window.__popToggle(drawerSoundBtn);
    if (soundBtn) soundBtn.click();
  });

  document.addEventListener('keydown', function (e) {
    if (!open) return;
    if (e.key === 'Escape') { setOpen(false, true); return; }
    if (e.key !== 'Tab') return;
    var items = focusables();
    var idx = items.indexOf(document.activeElement);
    if (e.shiftKey && idx <= 0) { e.preventDefault(); items[items.length - 1].focus(); }
    else if (!e.shiftKey && (idx === -1 || idx === items.length - 1)) {
      e.preventDefault(); items[0].focus();
    }
  });
  window.addEventListener('resize', syncLock);
  window.addEventListener('orientationchange', syncLock);
  window.addEventListener('pageshow', syncLock);
  if (window.matchMedia) {
    var desktopMq = window.matchMedia('(min-width: 769px)');
    var onMq = function (e) { if (e.matches) setOpen(false, false); syncLock(); };
    if (desktopMq.addEventListener) desktopMq.addEventListener('change', onMq);
    else if (desktopMq.addListener) desktopMq.addListener(onMq);
  }
})();
/* Alive layer v2 — ambient dust, weight-wave name, physics chips,
   cursor preview, word-fill, velocity marquee. Scroll stays native.
   One rAF drives everything here; it idles down when nothing is
   visible/moving. Reduced-motion: none of it runs, page stays whole. */
(function () {
  'use strict';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)');
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };

  /* ---------- name weight-wave (flat, readable, SR intact) ---------- */
  var title = document.querySelector('.hero-title');
  var letters = [];
  if (title) {
    title.setAttribute('aria-label', 'dust.pth');
    var parts = [['dust', 'title-face'], ['.pth', 'title-accent']];
    title.textContent = '';
    parts.forEach(function (part) {
      var wrap = document.createElement('span');
      wrap.className = part[1]; wrap.setAttribute('aria-hidden', 'true');
      part[0].split('').forEach(function (ch) {
        var s = document.createElement('span');
        s.className = 'name-letter'; s.textContent = ch;
        wrap.appendChild(s);
        s.style.setProperty('--d', (letters.length * 0.16).toFixed(2) + 's');
        letters.push({ el: s, w: 650, cx: 0 });
      });
      title.appendChild(wrap);
    });
  }
  function measureLetters() {
    letters.forEach(function (L) {
      var r = L.el.getBoundingClientRect();
      L.cx = r.left + r.width / 2;
    });
  }

  /* ---------- about word-fill ---------- */
  var words = [];
  document.querySelectorAll('.about-text').forEach(function (p) {
    var walker = [];
    (function collect(node, key) {
      Array.prototype.forEach.call(node.childNodes, function (n) {
        if (n.nodeType === 3) walker.push({ node: n, key: key });
        else if (n.nodeType === 1) collect(n, key || n.tagName === 'STRONG' || n.tagName === 'EM');
      });
    })(p, false);
    walker.forEach(function (item) {
      var frag = document.createDocumentFragment();
      item.node.textContent.split(/(\s+)/).forEach(function (tok) {
        if (!tok) return;
        if (/^\s+$/.test(tok)) { frag.appendChild(document.createTextNode(tok)); return; }
        var s = document.createElement('span');
        s.className = 'w' + (item.key ? ' key' : '');
        s.textContent = tok;
        frag.appendChild(s);
        words.push(s);
      });
      item.node.parentNode.replaceChild(frag, item.node);
    });
  });
  var aboutCard = document.querySelector('.about-card');
  var wordsOn = -1, aboutVisible = false, aboutDocTop = 0, aboutMeasured = false;
  function measureAbout() {
    if (!aboutCard) return;
    var y = 0, n = aboutCard;
    while (n) { y += n.offsetTop || 0; n = n.offsetParent; }
    aboutDocTop = y;
    aboutMeasured = true;
  }
  function updateWords() {
    if (!aboutCard || !words.length) return;
    if (!aboutMeasured) measureAbout();
    var top = aboutDocTop - (window.scrollY || 0);
    var vh = window.innerHeight;
    /* fill across the card's travel through the middle of the viewport;
       fully lit well before it leaves, never pinned */
    var prog = clamp((vh * 0.98 - top) / (vh * 0.52), 0, 1);
    var on = Math.round(prog * words.length);
    if (on === wordsOn) return;
    var lo = Math.min(wordsOn, on), hi = Math.max(wordsOn, on);
    for (var i = Math.max(0, lo); i < hi; i++) words[i].classList.toggle('on', i < on);
    wordsOn = on;
  }
  var calm = reduced.matches; /* calm-alive: scale down, never freeze */

  /* ---------- shared state ---------- */
  var mouseX = -9999, mouseY = -9999, lastPointerAt = 0;
  var heroVisible = true, stackVisible = false, marqueeVisible = true, projectsVisible = false;
  var lean = 0, heroP = -1, leadCards = Array.from(document.querySelectorAll('.project-card--lead'));
  var heroCardEl = document.querySelector('.hero-card');
  var heroAmbientEl = document.querySelector('.hero-ambient');
  var scrollVel = 0, lastScrollY = window.scrollY || 0;
  /* Rust/WASM core (assets/iciclee_physics.wasm): chip physics + dust.
     Loaded async; until it lands (or if it fails) the optimized JS
     simulation below runs the same show. One wasm instance per chip
     well plus one for dust, pre-instantiated at load. */
  var wasmMod = null, wasmDust = null, wasmWells = [];
  var wasmReady = false, wasmFailed = false, wasmLoadStart = performance.now();
  function loadWasm() {
    if (!window.WebAssembly || !window.fetch) { wasmFailed = true; return; }
    var url = 'assets/iciclee_physics.wasm';
    var viaBuffer = function () {
      return fetch(url).then(function (r) {
        if (!r.ok) throw new Error('wasm ' + r.status);
        return r.arrayBuffer();
      }).then(function (b) { return WebAssembly.compile(b); });
    };
    var compiled = (WebAssembly.compileStreaming
      ? WebAssembly.compileStreaming(fetch(url)).catch(viaBuffer)
      : viaBuffer());
    compiled.then(function (mod) {
      wasmMod = mod;
      var jobs = [WebAssembly.instantiate(mod, {})];
      for (var i = 0; i < 3; i++) jobs.push(WebAssembly.instantiate(mod, {}));
      return Promise.all(jobs);
    }).then(function (insts) {
      wasmDust = insts[0].exports;
      /* exports objects are not extensible: wrap them for bookkeeping */
      wasmWells = insts.slice(1).map(function (inst) {
        return { ex: inst.exports, claimed: false, sizes: '' };
      });
      wasmReady = true;
      initWasmDust();
      wake();
    }).catch(function () { wasmFailed = true; wasmMod = null; });
  }

  window.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch') return;
    mouseX = e.clientX; mouseY = e.clientY; lastPointerAt = performance.now();
    stampActivity();
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', function () {
    mouseX = -9999; mouseY = -9999; wake();
  });

  function observe(el, cb) {
    if (!el || !('IntersectionObserver' in window)) { cb(true); return; }
    new IntersectionObserver(function (en) { cb(en[0].isIntersecting); wake(); },
      { threshold: 0.04 }).observe(el);
  }
  observe(document.getElementById('hero'), function (v) {
    heroVisible = v;
    document.body.classList.toggle('hero-off', !v);
  });
  observe(document.getElementById('stack'), function (v) { stackVisible = v; if (!calm) maybeDropChips(); });
  observe(document.querySelector('.marquee'), function (v) {
    marqueeVisible = v;
    if (typeof marqueeAnim !== 'undefined' && marqueeAnim) {
      if (v) marqueeAnim.play(); else marqueeAnim.pause();
    }
  });
  observe(aboutCard, function (v) { aboutVisible = v; });
  observe(document.getElementById('projects'), function (v) { projectsVisible = v; });

  /* ---------- native scroll only ----------
     No wheel hijack, no per-frame scrollTo: the trackpad's own
     momentum drives the page and anchors use CSS smooth scrolling.
     Alive effects merely react to the resulting scroll velocity. */
  /* scroll velocity/classes come from the one shared listener;
     activity stamps drive the idle sleep below */
  var lastActivity = performance.now(), aliveSeq = -1, isIdle = false;
  function stampActivity() {
    lastActivity = performance.now();
    if (isIdle) {
      isIdle = false;
      document.body.classList.remove('is-idle');
      if (marqueeAnim && marqueeVisible) marqueeAnim.play();
    }
    wake();
  }
  ['pointerdown', 'keydown', 'touchstart', 'wheel'].forEach(function (ev) {
    window.addEventListener(ev, stampActivity, { passive: true });
  });

  /* ---------- dust (Rust/WASM step, JS fallback, 30fps draw) ----------
     Motes are soft dots: canvas runs at DPR 1 and redraws at 30fps,
     fills batched into two colors with globalAlpha — the clear+fill
     of a full-hero canvas was the single biggest paint cost. */
  var canvas = document.getElementById('dustCanvas');
  var ctx = canvas && canvas.getContext('2d', { alpha: true });
  var heroSection = document.getElementById('hero');
  var motes = [], bursts = [], dustW = 0, dustH = 0, moteCount = 0;
  var heroDocX = 0, heroDocY = 0, dustAcc = 0, wasmDustSize = '';
  function sizeDust() {
    if (!canvas || !heroSection) return;
    var r = heroSection.getBoundingClientRect();
    heroDocX = r.left; heroDocY = r.top + (window.scrollY || 0);
    dustW = r.width; dustH = r.height + 60;
    canvas.width = Math.round(dustW); canvas.height = Math.round(dustH);
    var n = window.innerWidth <= 768 ? 26 : 46;
    if (n !== moteCount) {
      moteCount = n;
      motes = [];
      for (var i = 0; i < n; i++) motes.push(newMote(true));
      wasmDustSize = '';
    }
    initWasmDust();
  }
  function initWasmDust() {
    if (!wasmDust || !moteCount) return;
    var key = moteCount + 'x' + Math.round(dustW) + 'x' + Math.round(dustH);
    if (key === wasmDustSize) return;
    /* re-seeding jumps the field; only do it on a real size change */
    var prev = wasmDustSize.split('x');
    if (prev.length === 3 && prev[0] === String(moteCount) &&
        Math.abs(+prev[1] - dustW) < 60 && Math.abs(+prev[2] - dustH) < 60) return;
    wasmDustSize = key;
    wasmDust.dust_init(moteCount, dustW, dustH);
  }
  function newMote(anywhere) {
    return {
      x: Math.random() * dustW,
      y: anywhere ? Math.random() * dustH : dustH + 4,
      r: 0.6 + Math.random() * 1.7,
      vy: -(4 + Math.random() * 11),
      sway: Math.random() * Math.PI * 2,
      swayAmp: 4 + Math.random() * 9,
      a: 0.05 + Math.random() * 0.17,
      brick: Math.random() < 0.34,
      ox: 0, oy: 0
    };
  }
  function dustColors() {
    var braun = document.body.getAttribute('data-theme') === 'braun';
    return braun ? ['rgb(90,82,70)', 'rgb(166,43,58)']
                 : ['rgb(243,234,222)', 'rgb(217,107,122)'];
  }
  function drawDust(dt, now) {
    if (!ctx || !heroVisible) return;
    ctx.clearRect(0, 0, dustW, dustH);
    var px = mouseX - heroDocX;
    var py = mouseY - (heroDocY - (window.scrollY || 0)) + 30;
    var colors = dustColors();
    var pass, i;
    if (wasmDust) {
      wasmDust.dust_step(dt, mouseX > -9000 ? px : -9999, mouseY > -9000 ? py : -9999);
      var out = new Float32Array(wasmDust.memory.buffer,
        wasmDust.dust_out(), wasmDust.dust_count() * 4);
      for (pass = 0; pass < 2; pass++) {
        ctx.fillStyle = colors[pass];
        for (i = 0; i < moteCount; i++) {
          if ((i % 3 === 0 ? 1 : 0) !== pass) continue;
          ctx.globalAlpha = Math.min(0.22, out[i * 4 + 3] * 0.2);
          ctx.beginPath();
          ctx.arc(out[i * 4], out[i * 4 + 1], out[i * 4 + 2], 0, 6.2832);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      return;
    }
    /* JS fallback: same drift/repel/twinkle, batched fills */
    for (i = 0; i < motes.length; i++) {
      var m = motes[i];
      m.y += m.vy * dt;
      m.sway += dt * 0.55;
      var dx = m.x - px, dy = m.y - py;
      var d2 = dx * dx + dy * dy;
      if (d2 < 12100 && d2 > 0.01) {
        var d = Math.sqrt(d2), f = (1 - d / 110) * 46 * dt;
        m.ox += (dx / d) * f; m.oy += (dy / d) * f;
      }
      m.ox *= 0.94; m.oy *= 0.94;
      if (m.y < -6) motes[i] = newMote(false);
      m.rx = m.x + Math.sin(m.sway) * m.swayAmp + m.ox;
      m.ry = m.y + m.oy;
      m.ra = m.a * (0.75 + 0.25 * Math.sin(now / 900 + m.sway * 3));
    }
    for (pass = 0; pass < 2; pass++) {
      ctx.fillStyle = colors[pass];
      for (i = 0; i < motes.length; i++) {
        var mm = motes[i];
        if ((mm.brick ? 1 : 0) !== pass) continue;
        ctx.globalAlpha = mm.ra;
        ctx.beginPath();
        ctx.arc(mm.rx, mm.ry, mm.r, 0, 6.2832);
        ctx.fill();
      }
      for (i = 0; i < bursts.length; i++) {
        var b = bursts[i];
        if ((b.brick ? 1 : 0) !== pass) continue;
        ctx.globalAlpha = clamp(b.life, 0, 1) * 0.5;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, 6.2832);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    for (i = bursts.length - 1; i >= 0; i--) {
      var bb = bursts[i];
      bb.life -= dt;
      bb.x += bb.vx * dt; bb.y += bb.vy * dt;
      bb.vx *= 0.93; bb.vy = bb.vy * 0.93 - 14 * dt;
      if (bb.life <= 0) bursts.splice(i, 1);
    }
  }
  var avatar = document.getElementById('avatarPlay');
  var popping = false;
  function avatarBurst() {
    stampActivity();
    if (window.__dustPlay) window.__dustPlay('pop');
    if (calm) { wake(); return; } /* sound only, no burst/pop flight */
    if (avatar && !popping) {
      popping = true;
      avatar.classList.remove('avatar-pop');
      void avatar.offsetWidth;
      avatar.classList.add('avatar-pop');
      setTimeout(function () { avatar.classList.remove('avatar-pop'); popping = false; }, 760);
    }
    if (!ctx || !avatar) { wake(); return; }
    var ar = avatar.getBoundingClientRect();
    var cx = ar.left - heroDocX + ar.width / 2;
    var cy = ar.top - (heroDocY - (window.scrollY || 0)) + ar.height / 2 + 30;
    if (wasmDust) {
      wasmDust.dust_burst(cx, cy, 26);
    } else if (bursts.length <= 90) {
      for (var i = 0; i < 26; i++) {
        var ang = Math.random() * Math.PI * 2;
        var sp = 34 + Math.random() * 105;
        bursts.push({
          x: cx, y: cy, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 26,
          r: 0.8 + Math.random() * 1.9, life: 0.7 + Math.random() * 0.7,
          brick: Math.random() < 0.45
        });
      }
    }
    wake();
  }
  if (avatar) {
    avatar.addEventListener('click', avatarBurst);
    avatar.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); avatarBurst(); }
    });
  }

  /* ---------- marquee ---------- */
  var track = document.getElementById('marqueeTrack');
  var marqueeHalf = 0, marqueeAnim = null, marqueeRate = 1;
  function measureMarquee() {
    if (calm || !track || !track.animate) return;
    var half = track.scrollWidth / 2;
    if (!half || Math.abs(half - marqueeHalf) < 2) return;
    marqueeHalf = half;
    if (marqueeAnim) marqueeAnim.cancel();
    marqueeAnim = track.animate(
      [{ transform: 'translate3d(0,0,0)' },
       { transform: 'translate3d(' + (-half) + 'px,0,0)' }],
      { duration: half / 26 * 1000, iterations: Infinity, easing: 'linear' });
    marqueeAnim.playbackRate = marqueeRate;
  }

  /* ---------- MORE WORK cursor preview ---------- */
  var preview = document.getElementById('rowPreview');
  var archive = document.querySelector('.project-archive');
  var pv = { x: 0, y: 0, vx: 0, vy: 0, s: 0.92, o: 0, on: false, seeded: false };
  if (preview && archive && fine.matches && !calm) {
    archive.querySelectorAll('.project-row').forEach(function (row) {
      row.addEventListener('pointerenter', function (e) {
        if (e.pointerType === 'touch') return;
        archive.classList.add('has-hover');
        archive.querySelectorAll('.project-row').forEach(function (r) {
          r.classList.toggle('is-hover', r === row);
        });
        var q = function (sel) { var n = row.querySelector(sel); return n ? n.textContent.trim() : ''; };
        preview.querySelector('.rp-title').textContent = q('.project-title');
        preview.querySelector('.rp-role').textContent = q('.row-role');
        preview.querySelector('.rp-stack').textContent = q('.row-stack');
        if (!pv.seeded) { pv.x = e.clientX + 26; pv.y = e.clientY - 70; pv.seeded = true; }
        pv.on = true;
        preview.classList.add('is-on');
        wake();
      });
      row.addEventListener('pointerleave', function () {
        row.classList.remove('is-hover');
      });
    });
    archive.addEventListener('pointerleave', function () {
      archive.classList.remove('has-hover');
      pv.on = false;
      wake();
    });
  }
  function stepPreview(dt) {
    if (!preview || (!pv.on && pv.o < 0.02)) return false;
    var tx = clamp(mouseX + 28, 12, window.innerWidth - 244);
    var ty = clamp(mouseY - 78, 12, window.innerHeight - 196);
    /* spring with lag: the panel chases, tilts with its own velocity */
    pv.vx = (pv.vx + (tx - pv.x) * 0.055) * 0.80;
    pv.vy = (pv.vy + (ty - pv.y) * 0.055) * 0.80;
    pv.x += pv.vx; pv.y += pv.vy;
    pv.o = lerp(pv.o, pv.on ? 1 : 0, 1 - Math.pow(0.0018, dt));
    pv.s = lerp(pv.s, pv.on ? 1 : 0.92, 1 - Math.pow(0.0018, dt));
    var rot = clamp(pv.vx * 0.14, -5, 5);
    var pStr = 'translate3d(' + pv.x.toFixed(1) + 'px,' + pv.y.toFixed(1) +
      'px,0) rotate(' + rot.toFixed(2) + 'deg) scale(' + pv.s.toFixed(3) + ')';
    if (preview._lastT !== pStr) { preview._lastT = pStr; preview.style.transform = pStr; }
    var oStr = pv.o.toFixed(3);
    if (preview._lastO !== oStr) { preview._lastO = oStr; preview.style.opacity = oStr; }
    if (!pv.on && pv.o < 0.02) {
      preview.classList.remove('is-on');
      pv.seeded = false;
      return false;
    }
    return true;
  }

  /* ---------- physics chips (Rust/WASM per well, JS fallback) ----------
     The pile sleeps once it settles: no step, no DOM writes, until a
     drag, drop, tidy, or resize wakes it. Transform writes are
     skipped when the rounded string is unchanged. */
  var chipBtn = document.getElementById('chipToggleBtn');
  var chipHint = document.querySelector('.chip-hint');
  var wells = [];
  var chipsMode = 'grid'; /* grid | physics | tidying */
  var chipsDroppedOnce = false;
  var chipsAsleep = false, chipsIdleFrames = 0, chipAcc = 0;
  document.querySelectorAll('.stack-card').forEach(function (card) {
    var list = card.querySelector('.tech-tags-list');
    if (!list) return;
    wells.push({
      card: card, list: list, bodies: [], wasm: null,
      chips: Array.prototype.slice.call(list.querySelectorAll('.tech-tag'))
    });
  });
  function chipsAllowed() { return window.innerWidth > 768; }
  function layoutShifted() {
    if (window.__fxInvalidate) window.__fxInvalidate();
    if (window.__spyInvalidate) window.__spyInvalidate();
    aboutMeasured = false;
  }
  /* claim a pre-instantiated wasm instance for this well; chip sizes
     are registered once per instance (the ABI has no reset), so an
     instance whose sizes no longer match is retired to JS fallback
     for this drop and replaced in the pool for the next one */
  function claimWasmWell(well) {
    if (!wasmReady) return null;
    var sizes = well.bodies.map(function (b) {
      return Math.round(b.w) + 'x' + Math.round(b.h);
    }).join(',');
    for (var k = 0; k < wasmWells.length; k++) {
      var inst = wasmWells[k];
      if (inst.claimed) continue;
      if (inst.ex.chips_count() === 0) {
        well.bodies.forEach(function (b) { inst.ex.chips_add(b.w, b.h); });
        inst.sizes = sizes;
      } else if (inst.ex.chips_count() !== well.bodies.length || inst.sizes !== sizes) {
        continue;
      }
      inst.claimed = true;
      return inst;
    }
    if (wasmMod) {
      WebAssembly.instantiate(wasmMod, {}).then(function (inst) {
        wasmWells.push({ ex: inst.exports, claimed: false, sizes: '' });
      }).catch(function () {});
    }
    return null;
  }
  function dropChips() {
    if (chipsMode !== 'grid' || !chipsAllowed()) return;
    chipsMode = 'physics';
    chipsDroppedOnce = true;
    chipsAsleep = false; chipsIdleFrames = 0;
    wells.forEach(function (well) {
      var listR = well.list.getBoundingClientRect();
      var gridH = listR.height;
      var wellH = Math.min(236, Math.max(gridH + 64, 208));
      var starts = well.chips.map(function (chip) {
        var r = chip.getBoundingClientRect();
        return { x: r.left - listR.left, y: r.top - listR.top, w: r.width, h: r.height };
      });
      well.list.style.height = wellH + 'px';
      well.W = listR.width; well.H = wellH;
      well.card.classList.add('physics-on');
      well.bodies = well.chips.map(function (chip, i) {
        var st = starts[i];
        /* physics chips carry pill padding the grid chips do not */
        chip.style.width = (st.w + 18) + 'px'; chip.style.height = st.h + 'px';
        chip.style.left = '0px'; chip.style.top = '0px';
        var b = {
          el: chip, x: st.x, y: st.y - 14 - i * 6, w: st.w + 18, h: st.h,
          vx: (Math.random() - 0.5) * 60, vy: 0,
          a: (Math.random() - 0.5) * 0.14, ra: 0, va: 0, drag: false, _lastT: ''
        };
        b.ra = b.a;
        chip._body = b;
        return b;
      });
      well.wasm = claimWasmWell(well);
      if (well.wasm) {
        well.wasm.ex.chips_init(well.W, well.H);
        well.bodies.forEach(function (b, i) {
          /* seed at the grid spot with a nudge so the pile scatters */
          well.wasm.ex.chips_tidy_to(i,
            clamp(b.x + (Math.random() - 0.5) * 100, 0, Math.max(0, well.W - b.w)),
            b.y - i * 8);
        });
      }
    });
    if (chipBtn) chipBtn.textContent = 'Tidy chips';
    if (chipHint) chipHint.textContent = 'Drag & throw the skill chips';
    layoutShifted();
    wake();
  }
  function tidyChips() {
    if (chipsMode !== 'physics') return;
    chipsMode = 'tidying';
    wells.forEach(function (well) {
      if (well.wasm) { well.wasm.claimed = false; well.wasm = null; }
      var current = well.bodies.map(function (b) { return { x: b.x, y: b.y, a: b.ra }; });
      well.card.classList.remove('physics-on');
      well.list.style.height = '';
      var listR = well.list.getBoundingClientRect();
      var targets = well.chips.map(function (chip) {
        var r = chip.getBoundingClientRect();
        return { x: r.left - listR.left, y: r.top - listR.top };
      });
      well.card.classList.add('physics-on', 'chips-tidying');
      well.list.style.height = listR.height + 'px';
      well.bodies.forEach(function (b, i) {
        b.el.style.left = current[i].x + 'px';
        b.el.style.top = current[i].y + 'px';
        b.el.style.transform = 'rotate(' + current[i].a + 'rad)';
      });
      void well.list.offsetWidth;
      well.bodies.forEach(function (b, i) {
        b.el.style.left = targets[i].x + 'px';
        b.el.style.top = targets[i].y + 'px';
        b.el.style.transform = 'rotate(0rad)';
      });
    });
    setTimeout(function () {
      wells.forEach(function (well) {
        well.card.classList.remove('physics-on', 'chips-tidying');
        well.list.style.height = '';
        well.chips.forEach(function (chip) {
          chip.style.cssText = '';
          chip._body = null;
        });
        well.bodies = [];
      });
      chipsMode = 'grid';
      if (chipBtn) chipBtn.textContent = 'Drop chips';
      if (chipHint) chipHint.textContent = 'Chips tidied — drop them again';
      layoutShifted();
    }, 700);
  }
  function maybeDropChips() {
    if (!(stackVisible && !chipsDroppedOnce && chipsAllowed() &&
          window.innerHeight <= 1500)) return;
    if (Math.abs(scrollVel) > 6 || document.body.classList.contains('is-scrolling')) {
      setTimeout(maybeDropChips, 220);
      return;
    }
    /* give the wasm core a brief head start so the first drop is
       already Rust; JS fallback takes over if it is slow or absent */
    if (!wasmReady && !wasmFailed && performance.now() - wasmLoadStart < 700) {
      setTimeout(maybeDropChips, 120);
      return;
    }
    setTimeout(dropChips, 260);
  }
  if (chipBtn) {
    chipBtn.textContent = 'Drop chips';
    chipBtn.addEventListener('click', function () {
      if (chipsMode === 'physics') tidyChips();
      else if (chipsMode === 'grid') dropChips();
      /* tidying: ignore spam, final state stays consistent */
    });
  }
  /* drag & throw: pointer capture, velocity tracked, clamped.
     WASM wells spring the held chip to the pointer (grab offset
     compensated); JS wells move it directly. */
  var dragBody = null, dragDX = 0, dragDY = 0, dragTrail = [];
  var dragClientX = 0, dragClientY = 0, dragListDocX = 0, dragListDocY = 0;
  document.addEventListener('pointerdown', function (e) {
    if (chipsMode !== 'physics') return;
    var chip = e.target.closest ? e.target.closest('.stack-card.physics-on .tech-tag') : null;
    if (!chip || !chip._body) return;
    e.preventDefault();
    dragBody = chip._body;
    dragBody.drag = true;
    chipsAsleep = false; chipsIdleFrames = 0;
    chip.classList.add('dragging');
    try { chip.setPointerCapture(e.pointerId); } catch (err) {}
    var well = wells.filter(function (w) { return w.bodies.indexOf(dragBody) > -1; })[0];
    var lr = well.list.getBoundingClientRect();
    dragBody.well = well;
    dragBody.index = well.bodies.indexOf(dragBody);
    dragListDocX = lr.left; dragListDocY = lr.top + (window.scrollY || 0);
    dragDX = e.clientX - lr.left - dragBody.x;
    dragDY = e.clientY - lr.top - dragBody.y;
    dragClientX = e.clientX; dragClientY = e.clientY;
    dragTrail = [{ x: e.clientX, y: e.clientY, t: performance.now() }];
    dragBody.vx = 0; dragBody.vy = 0; dragBody.va = 0;
    if (well.wasm) well.wasm.ex.chips_grab(dragBody.index);
    wake();
  });
  document.addEventListener('pointermove', function (e) {
    if (!dragBody) return;
    dragClientX = e.clientX; dragClientY = e.clientY;
    if (!dragBody.well.wasm) {
      var lr = dragBody.well.list.getBoundingClientRect();
      dragBody.x = clamp(e.clientX - lr.left - dragDX, 0, dragBody.well.W - dragBody.w);
      dragBody.y = clamp(e.clientY - lr.top - dragDY, 0, dragBody.well.H - dragBody.h);
      dragBody.a = lerp(dragBody.a, clamp((e.movementX || 0) * 0.004, -0.22, 0.22), 0.4);
      dragBody.ra = dragBody.a;
    }
    dragTrail.push({ x: e.clientX, y: e.clientY, t: performance.now() });
    if (dragTrail.length > 6) dragTrail.shift();
    wake();
  }, { passive: true });
  function endDrag() {
    if (!dragBody) return;
    var now = performance.now();
    var old = dragTrail[0];
    var dt = Math.max(16, now - old.t) / 1000;
    var last = dragTrail[dragTrail.length - 1];
    var vx = clamp((last.x - old.x) / dt, -1250, 1250);
    var vy = clamp((last.y - old.y) / dt, -1250, 1250);
    if (dragBody.well.wasm) {
      dragBody.well.wasm.ex.chips_release(dragBody.index, vx, vy);
    } else {
      dragBody.vx = vx; dragBody.vy = vy;
      dragBody.va = clamp(vx * 0.0016, -3.2, 3.2);
    }
    dragBody.el.classList.remove('dragging');
    dragBody.drag = false;
    dragBody = null;
    dragTrail = [];
    chipsAsleep = false; chipsIdleFrames = 0;
    wake();
  }
  document.addEventListener('pointerup', endDrag);
  document.addEventListener('pointercancel', endDrag);

  function wrapAngle(a) {
    a = a % 6.2831853;
    if (a > 3.1415927) a -= 6.2831853;
    if (a < -3.1415927) a += 6.2831853;
    return a;
  }
  function writeChip(b) {
    var str = 'translate3d(' + b.x.toFixed(1) + 'px,' + b.y.toFixed(1) +
      'px,0) rotate(' + b.ra.toFixed(3) + 'rad)';
    if (b._lastT !== str) { b._lastT = str; b.el.style.transform = str; }
  }
  function stepWellJS(well, dt) {
    var active = false;
    var sub = 2, sdt = Math.min(dt, 0.033) / sub;
    for (var s = 0; s < sub; s++) {
      well.bodies.forEach(function (b) {
        if (b.drag) { active = true; return; }
        b.vy += 1750 * sdt;
        b.vx *= (1 - 0.55 * sdt);
        b.va *= (1 - 1.6 * sdt);
        b.x += b.vx * sdt; b.y += b.vy * sdt; b.a += b.va * sdt;
        if (b.x < 2) { b.x = 2; b.vx = Math.abs(b.vx) * 0.42; }
        if (b.x > well.W - b.w - 2) { b.x = well.W - b.w - 2; b.vx = -Math.abs(b.vx) * 0.42; }
        if (b.y < 2) { b.y = 2; b.vy = Math.abs(b.vy) * 0.35; }
        if (b.y > well.H - b.h - 3) {
          b.y = well.H - b.h - 3;
          b.vy = Math.abs(b.vy) > 130 ? -Math.abs(b.vy) * 0.34 : 0;
          b.vx *= (1 - 5.5 * sdt);
          b.va *= (1 - 7 * sdt);
          b.a = lerp(b.a, Math.round(b.a / Math.PI) * Math.PI, 6 * sdt);
        }
        b.a = clamp(b.a, -0.6, 0.6);
        b.ra = b.a;
        if (Math.abs(b.vx) > 4 || Math.abs(b.vy) > 4 || Math.abs(b.va) > 0.05) active = true;
      });
      for (var pass = 0; pass < 3; pass++)
      for (var i = 0; i < well.bodies.length; i++) {
        for (var j = i + 1; j < well.bodies.length; j++) {
          var A = well.bodies[i], B = well.bodies[j];
          var ox = Math.min(A.x + A.w, B.x + B.w) - Math.max(A.x, B.x);
          var oy = Math.min(A.y + A.h, B.y + B.h) - Math.max(A.y, B.y);
          if (ox <= 0 || oy <= 0) continue;
          /* resting overlap is not motion: only real pushes keep
             the pile awake, so it can actually fall asleep */
          if (oy < ox) {
            if (oy > 0.6) active = true;
            var dirY = (A.y + A.h / 2) < (B.y + B.h / 2) ? -1 : 1;
            var pushY = oy / 2 + 0.4;
            if (!A.drag) A.y += dirY * pushY;
            if (!B.drag) B.y -= dirY * pushY;
            var relVy = A.vy - B.vy;
            if (!A.drag) { A.vy -= relVy * 0.32; A.vx *= 0.94; }
            if (!B.drag) { B.vy += relVy * 0.32; B.vx *= 0.94; }
          } else {
            if (ox > 0.6) active = true;
            var dirX = (A.x + A.w / 2) < (B.x + B.w / 2) ? -1 : 1;
            var pushX = ox / 2 + 0.4;
            if (!A.drag) A.x += dirX * pushX;
            if (!B.drag) B.x -= dirX * pushX;
            var relVx = A.vx - B.vx;
            if (!A.drag) A.vx -= relVx * 0.36;
            if (!B.drag) B.vx += relVx * 0.36;
          }
        }
      }
    }
    well.bodies.forEach(function (b) {
      b.x = clamp(b.x, 0, Math.max(0, well.W - b.w));
      b.y = clamp(b.y, 0, Math.max(0, well.H - b.h));
    });
    return active;
  }
  function stepPhysics(dt) {
    if (chipsMode !== 'physics') return false;
    var active = false;
    wells.forEach(function (well) {
      if (well.wasm) {
        var px = -9999, py = -9999;
        if (dragBody && dragBody.well === well) {
          px = dragClientX - dragListDocX - dragDX + dragBody.w / 2;
          py = dragClientY + (window.scrollY || 0) - dragListDocY - dragDY + dragBody.h / 2;
        }
        well.wasm.ex.chips_step(dt, px, py);
        var out = new Float32Array(well.wasm.ex.memory.buffer,
          well.wasm.ex.chips_out(), well.bodies.length * 3);
        well.bodies.forEach(function (b, i) {
          /* separation can push a chip past the wall after the wasm
             wall clamp; keep the rendered chip inside the well */
          var nx = clamp(out[i * 3], 0, Math.max(0, well.W - b.w));
          var ny = clamp(out[i * 3 + 1], 0, Math.max(0, well.H - b.h));
          if (Math.abs(nx - b.x) > 0.02 || Math.abs(ny - b.y) > 0.02) active = true;
          b.x = nx; b.y = ny;
          /* wasm angle is unclamped; render a smoothed, clamped tilt
             so resting chips lie flat like the JS simulation */
          var target = clamp(wrapAngle(out[i * 3 + 2]), -0.6, 0.6);
          var dA = wrapAngle(target - b.ra);
          b.ra += dA * Math.min(1, dt * 12);
          if (Math.abs(dA) < 0.002) b.ra = target;
          else if (Math.abs(dA) > 0.01) active = true;
          writeChip(b);
        });
      } else {
        if (stepWellJS(well, dt)) active = true;
        well.bodies.forEach(writeChip);
      }
    });
    return active || !!dragBody;
  }

  /* ---------- name wave step ---------- */
  function stepName(now, dt) {
    if (!letters.length || !title) return;
    var pointerFresh = fine.matches && mouseX > -9000 && (now - lastPointerAt < 2600);
    if (!pointerFresh) {
      if (title.classList.contains('wave-pointer')) {
        title.classList.remove('wave-pointer');
        letters.forEach(function (L) {
          L.el.style.fontVariationSettings = '';
          L.el.style.fontWeight = '';
          L.w = 650;
        });
      }
      return; /* idle sweep is the CSS animation */
    }
    if (!title.classList.contains('wave-pointer')) {
      title.classList.add('wave-pointer');
      measureLetters();
    }
    letters.forEach(function (L) {
      var d = Math.abs(mouseX - L.cx);
      var target = 650 + 250 * Math.exp(-(d * d) / (2 * 95 * 95));
      L.w = lerp(L.w, target, 1 - Math.pow(0.0001, dt));
      var rounded = Math.round(L.w / 4) * 4;
      if (L.shown !== rounded) {
        L.shown = rounded;
        L.el.style.fontVariationSettings = "'wght' " + rounded;
        L.el.style.fontWeight = rounded;
      }
    });
  }

  /* ---------- main loop (shared rAF, see __dustLoop) ---------- */
  function tick(now, dt) {
    var busy = false;

    /* shared scroll state: velocity + activity, once per frame */
    var ss = window.__scrollState;
    if (ss && ss.seq !== aliveSeq) {
      if (aliveSeq >= 0) {
        scrollVel = ss.vel;
        lastActivity = ss.at;
        if (isIdle) {
          isIdle = false;
          document.body.classList.remove('is-idle');
          if (marqueeAnim && marqueeVisible) marqueeAnim.play();
        }
      }
      aliveSeq = ss.seq;
    }
    scrollVel *= Math.pow(0.02, dt); /* decays fast when still */
    if (Math.abs(scrollVel) < 0.05) scrollVel = 0;
    var fastScroll = Math.abs(scrollVel) > 26;

    /* idle sleep: after a few seconds without interaction the dust
       stops, hero CSS loops pause (body.is-idle), the marquee pauses,
       and this tick stops asking for frames. Any pointer/key/scroll
       stamps activity and wakes everything. */
    var idleNow = !calm && (now - lastActivity > 6000);
    if (idleNow !== isIdle) {
      isIdle = idleNow;
      document.body.classList.toggle('is-idle', isIdle);
      if (marqueeAnim) {
        if (isIdle) marqueeAnim.pause();
        else if (marqueeVisible) marqueeAnim.play();
      }
    }

    /* hero leaves slower than the page: card drifts up + dims,
       ambient mesh lags behind (parallax), transform/opacity only.
       Lead-card scene parallax lives in the pointer-FX tick on cached
       geometry; no --lean/--sy writes, no per-frame rect reads here. */
    if (heroVisible && heroCardEl) {
      var hp = clamp((window.scrollY || 0) / 540, 0, 1);
      if (Math.abs(hp - heroP) > 0.002) {
        heroP = hp;
        var hpK = calm ? 0.35 : 1;
        heroCardEl.style.transform = hp > 0.001
          ? 'translateY(' + (-26 * hpK * hp).toFixed(1) + 'px) scale(' + (1 - 0.02 * hpK * hp).toFixed(4) + ')' : '';
        heroCardEl.style.opacity = hp > 0.001 ? (1 - 0.28 * hpK * hp).toFixed(3) : '';
        if (heroAmbientEl) heroAmbientEl.style.transform =
          hp > 0.001 ? 'translateY(' + (64 * hpK * hp).toFixed(1) + 'px)' : '';
      }
    }

    if (heroVisible && !isIdle) {
      /* dust at 15fps + weight-wave pause while the page flies past;
         they resume on their own as velocity decays */
      if (!calm && !fastScroll) {
        dustAcc += dt;
        if (dustAcc >= 1 / 15) {
          drawDust(Math.min(dustAcc, 0.05), now);
          dustAcc = 0;
        }
        if (Math.abs(scrollVel) < 3) stepName(now, dt);
      }
      if (!calm) busy = true; /* ambient dust heartbeat, only while awake */
    }
    if (aboutVisible) updateWords();

    if (marqueeAnim && marqueeVisible && !isIdle) {
      var rate = 1 + clamp(scrollVel * 0.09, -4.5, 5);
      if (Math.abs(rate - marqueeRate) > 0.06) {
        marqueeRate = rate;
        marqueeAnim.playbackRate = rate;
      }
      if (Math.abs(rate - 1) > 0.06) busy = true; /* keep easing the rate back */
    }
    if (stepPreview(dt)) busy = true;
    if (chipsMode === 'physics' && !chipsAsleep && (stackVisible || dragBody)) { /* user-dropped chips run in calm too */
      chipAcc += dt;
      if (chipAcc >= 1 / 30) {
        var chipDt = Math.min(chipAcc, 0.05);
        chipAcc = 0;
        if (stepPhysics(chipDt)) {
          busy = true;
          chipsIdleFrames = 0;
        } else if (++chipsIdleFrames > 10) {
          chipsAsleep = true; /* pile settled: stop stepping entirely */
        } else {
          busy = true;
        }
      } else {
        busy = true;
      }
    }
    return busy;
  }
  function wake() { window.__dustLoop.wake(); }
  window.__dustLoop.add(tick);

  /* resize: debounced, physics clamps or tidies across the breakpoint */
  var resizeTimer = null;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      sizeDust(); measureLetters(); measureMarquee();
      layoutShifted();
      if (chipsMode === 'physics') {
        if (!chipsAllowed()) { tidyChips(); }
        else wells.forEach(function (well) {
          well.W = well.list.clientWidth;
          if (well.wasm) well.wasm.ex.chips_init(well.W, well.H);
          well.bodies.forEach(function (b) {
            b.x = clamp(b.x, 0, Math.max(0, well.W - b.w));
          });
        });
        chipsAsleep = false; chipsIdleFrames = 0;
      }
      wake();
    }, 140);
  });

  sizeDust(); measureLetters(); measureMarquee(); measureAbout();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () {
      measureLetters(); measureMarquee(); aboutMeasured = false;
      layoutShifted(); updateWords(); wake();
    });
  }
  updateWords();
  loadWasm();
  wake();
})();
