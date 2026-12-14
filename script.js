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
  const tactileSelectors = '.skeuo-btn, .skeuo-icon-btn, .channel-row, .nav-link, .tech-tag, .chip, .collab-pill';
  document.querySelectorAll(tactileSelectors).forEach(el => {
    el.addEventListener('click', () => {
      playTactileAudio('click');
    });
  });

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

    themeToggleBtn.addEventListener('click', () => {
      const target = document.body.getAttribute('data-theme') === 'braun' ? 'dark' : 'braun';
      let next = target;
      const update = () => { next = applyTheme(target); };
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!reduced && document.startViewTransition) {
        document.startViewTransition(update);
      } else {
        update();
      }
      try { localStorage.setItem('dust_theme', next); } catch (e) {}
      playTactileAudio('pop');

      showToast(`Switched to ${next === 'dark' ? 'Dark Obsidian' : 'Braun Warm Gray'} Palette`);
    });
  }

  /* --------------------------------------------------------------------------
     3. TACTILE AUDIO TOGGLE
     -------------------------------------------------------------------------- */
  if (soundToggleBtn) {
    soundToggleBtn.addEventListener('click', () => {
      soundEnabled = !soundEnabled;
      soundToggleBtn.setAttribute('aria-pressed', soundEnabled ? 'true' : 'false');
      const icon = soundToggleBtn.querySelector('i');
      if (soundEnabled) {
        icon.className = 'fa-solid fa-volume-high';
        playTactileAudio('pop');
        showToast('Tactile audio feedback: ON');
      } else {
        icon.className = 'fa-solid fa-volume-xmark';
        showToast('Tactile audio feedback: OFF');
      }
    });
  }

  /* --------------------------------------------------------------------------
     4. CLIPBOARD COPY & TACTILE TOAST NOTIFICATION
     -------------------------------------------------------------------------- */
  let toastTimer = null;
  function showToast(msg) {
    if (!toastNotification) return;
    toastMessage.textContent = msg;
    toastNotification.classList.add('active');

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
    discordRow.addEventListener('click', async (e) => {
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
     link activates it immediately and locks the spy until the reader
     scrolls manually, so it stays active after an anchor jump. */
  let spyLock = false;
  function setActiveNav(id) {
    navLinks.forEach(link => {
      const on = link.getAttribute('data-nav') === id;
      link.classList.toggle('active', on);
      if (on) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  }
  function updateScrollSpy() {
    const scrollY = window.scrollY || window.pageYOffset;

    if (scrollDownHint) {
      if (scrollY > 60) {
        scrollDownHint.classList.add('hidden');
      } else {
        scrollDownHint.classList.remove('hidden');
      }
    }

    const navBox = document.querySelector('.nav-container');
    if (navBox) {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const progress = maxScroll > 0 ? Math.min(1, Math.max(0, scrollY / maxScroll)) : 0;
      navBox.style.setProperty('--scroll-progress', progress.toFixed(4));
    }
    if (spyLock) return;
    if (window.innerHeight + scrollY >= document.documentElement.scrollHeight - 2) {
      setActiveNav('reach-me');
      return;
    }
    const line = scrollY + window.innerHeight * 0.32;
    let currentSectionId = 'about';
    sections.forEach(sec => {
      const id = sec.getAttribute('id');
      if (id === 'hero') return;
      if (sec.getBoundingClientRect().top + scrollY <= line) currentSectionId = id;
    });
    setActiveNav(currentSectionId);
  }

  let spyTicking = false;
  function requestSpy() {
    if (spyTicking) return;
    spyTicking = true;
    requestAnimationFrame(() => { spyTicking = false; updateScrollSpy(); });
  }
  window.addEventListener('scroll', requestSpy, { passive: true });
  window.addEventListener('resize', requestSpy);
  window.addEventListener('load', requestSpy);
  ['wheel', 'touchmove', 'keydown'].forEach(ev =>
    window.addEventListener(ev, () => { if (spyLock) { spyLock = false; requestSpy(); } }, { passive: true }));
  navLinks.forEach(link => link.addEventListener('click', () => {
    spyLock = true;
    setActiveNav(link.getAttribute('data-nav'));
  }));
  updateScrollSpy();


  /* 6. Semi-3D card tilt lives in the shared pointer-FX loop (section 10)
        so every pointer effect runs on one rAF. */
  const motionOK = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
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
    el.style.setProperty('--rd', Math.min(idx * 80, 320) + 'ms');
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
    setTimeout(() => finishReveal(el), 1100 + delay); /* if animationend never fires */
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
  if (!motionOK) {
    revealEls.forEach(finishReveal);
  } else {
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
  if (motionOK && typingText) {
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
          setTimeout(typeStep, 1950);
        } else {
          setTimeout(typeStep, 58);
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
        const start = performance.now() + 220;
        const duration = 950;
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
  if (motionOK && fineHover.matches) {
    const heroCard = document.querySelector('.hero-card');
    const magnets = Array.from(document.querySelectorAll('[data-magnetic]')).map(el => ({
      el, max: parseFloat(el.getAttribute('data-magnetic')) || 4,
      tx: 0, ty: 0, cx: 0, cy: 0, active: false
    }));
    magnets.forEach(m => m.el.classList.add('is-magnetic'));
    const tilts = Array.from(document.querySelectorAll('.project-card')).map(card => ({
      card, max: parseFloat(card.getAttribute('data-tilt-max')) || 7,
      tx: 0, ty: 0, cx: 0, cy: 0
    }));
    const spots = Array.from(document.querySelectorAll('[data-spot]'));
    const prox = Array.from(document.querySelectorAll('.project-index, .stat-value'))
      .map(el => ({ el, k: 0, isIndex: el.classList.contains('project-index') }));

    let mouseX = -9999, mouseY = -9999;
    let heroTX = 0, heroTY = 0, heroCX = 0, heroCY = 0;
    let pendingSpot = null;
    let rafId = null;

    function fxTick() {
      rafId = null;
      let busy = false;

      /* surface spotlight position */
      if (pendingSpot) {
        pendingSpot.el.style.setProperty('--lx', pendingSpot.x.toFixed(1) + '%');
        pendingSpot.el.style.setProperty('--ly', pendingSpot.y.toFixed(1) + '%');
        pendingSpot = null;
      }

      magnets.forEach(m => {
        m.cx += (m.tx - m.cx) * 0.18;
        m.cy += (m.ty - m.cy) * 0.18;
        if (Math.abs(m.tx - m.cx) > 0.05 || Math.abs(m.ty - m.cy) > 0.05) busy = true;
        if (!m.active && Math.abs(m.cx) < 0.05 && Math.abs(m.cy) < 0.05) {
          if (m.el.style.transform) m.el.style.transform = '';
          m.cx = 0; m.cy = 0;
        } else {
          m.el.style.transform = 'translate3d(' + m.cx.toFixed(2) + 'px,' + m.cy.toFixed(2) + 'px,0)';
        }
      });

      /* lead-card tilt + scene parallax, eased toward the pointer */
      tilts.forEach(t => {
        t.cx += (t.tx - t.cx) * 0.12;
        t.cy += (t.ty - t.cy) * 0.12;
        if (Math.abs(t.tx - t.cx) > 0.001 || Math.abs(t.ty - t.cy) > 0.001) busy = true;
        t.card.style.setProperty('--px', t.cx.toFixed(3));
        t.card.style.setProperty('--py', t.cy.toFixed(3));
        t.card.style.setProperty('--ry', (t.cx * t.max).toFixed(2) + 'deg');
        t.card.style.setProperty('--rx', (-t.cy * t.max).toFixed(2) + 'deg');
      });

      /* hero avatar: one --hx/--hy pair tilts the layered pfp (name stays flat) */
      heroCX += (heroTX - heroCX) * 0.08;
      heroCY += (heroTY - heroCY) * 0.08;
      if (Math.abs(heroTX - heroCX) > 0.005 || Math.abs(heroTY - heroCY) > 0.005) busy = true;
      if (heroCard) {
        heroCard.style.setProperty('--hx', heroCX.toFixed(3));
        heroCard.style.setProperty('--hy', heroCY.toFixed(3));
      }

      /* proximity: numbers near the pointer lift and grow a breath */
      prox.forEach(pr => {
        let target = 0;
        if (mouseX > -9000) {
          const r = pr.el.getBoundingClientRect();
          const dx = mouseX - (r.left + r.width / 2);
          const dy = mouseY - (r.top + r.height / 2);
          target = Math.max(0, 1 - Math.hypot(dx, dy) / 310);
          target = target * target;
        }
        pr.k += (target - pr.k) * 0.16;
        if (Math.abs(target - pr.k) > 0.004) busy = true;
        if (pr.k < 0.003 && target === 0) {
          if (pr.el.style.transform) pr.el.style.transform = '';
          pr.k = 0;
        } else if (pr.isIndex) {
          pr.el.style.transform = 'translate3d(' + (pr.k * 7).toFixed(2) + 'px,' +
            (-pr.k * 3).toFixed(2) + 'px,0) scale(' + (1 + pr.k * 0.22).toFixed(3) + ')';
        } else {
          pr.el.style.transform = 'translate3d(0,' + (-pr.k * 5).toFixed(2) +
            'px,0) scale(' + (1 + pr.k * 0.13).toFixed(3) + ')';
        }
      });

      if (busy) rafId = requestAnimationFrame(fxTick);
    }
    function fxWake() { if (rafId === null) rafId = requestAnimationFrame(fxTick); }

    window.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      mouseX = e.clientX; mouseY = e.clientY;
      fxWake();
    }, { passive: true });

    const fxOff = () => {
      mouseX = -9999; mouseY = -9999;
      spots.forEach(el => el.classList.remove('is-lit'));
      fxWake();
    };
    document.documentElement.addEventListener('pointerleave', fxOff);
    window.addEventListener('blur', fxOff);

    spots.forEach(el => {
      el.addEventListener('pointermove', (e) => {
        if (e.pointerType === 'touch') return;
        const r = el.getBoundingClientRect();
        pendingSpot = {
          el,
          x: ((e.clientX - r.left) / r.width) * 100,
          y: ((e.clientY - r.top) / r.height) * 100
        };
        el.classList.add('is-lit');
        fxWake();
      }, { passive: true });
      el.addEventListener('pointerleave', () => {
        el.classList.remove('is-lit');
        if (pendingSpot && pendingSpot.el === el) pendingSpot = null;
      });
    });

    /* MORE WORK: archive number scrambles briefly on hover, then settles */
    document.querySelectorAll('.project-row').forEach(row => {
      const idx = row.querySelector('.project-index');
      if (!idx) return;
      const finalText = idx.textContent.trim();
      let timer = null;
      const settle = () => { clearInterval(timer); timer = null; idx.textContent = finalText; };
      row.addEventListener('pointerenter', (e) => {
        if (e.pointerType === 'touch') return;
        let frame = 0;
        clearInterval(timer);
        timer = setInterval(() => {
          frame += 1;
          idx.textContent = finalText.split('').map((ch, i) =>
            frame > i * 3 + 4 ? ch : String(Math.floor(Math.random() * 10))).join('');
          if (frame > 11) settle();
        }, 36);
      });
      row.addEventListener('pointerleave', settle);
    });

    tilts.forEach(t => {
      t.card.addEventListener('pointermove', (e) => {
        if (e.pointerType === 'touch') return;
        const r = t.card.getBoundingClientRect();
        t.tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
        t.ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
        fxWake();
      }, { passive: true });
      t.card.addEventListener('pointerleave', () => {
        t.tx = 0; t.ty = 0;
        fxWake();
      });
    });

    magnets.forEach(m => {
      m.el.addEventListener('pointermove', (e) => {
        if (e.pointerType === 'touch') return;
        const r = m.el.getBoundingClientRect();
        const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
        const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
        m.tx = Math.max(-m.max, Math.min(m.max, nx * m.max));
        m.ty = Math.max(-m.max, Math.min(m.max, ny * m.max * 0.7));
        m.active = true;
        fxWake();
      }, { passive: true });
      m.el.addEventListener('pointerleave', () => {
        m.tx = 0; m.ty = 0; m.active = false;
        fxWake();
      });
    });

    if (heroCard) {
      heroCard.addEventListener('pointermove', (e) => {
        if (e.pointerType === 'touch') return;
        const r = heroCard.getBoundingClientRect();
        const nx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
        const ny = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
        heroTX = nx; heroTY = ny;
        fxWake();
      }, { passive: true });
      heroCard.addEventListener('pointerleave', () => {
        heroTX = 0; heroTY = 0;
        fxWake();
      });
    }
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
  var soundIcon = document.getElementById('drawerSoundIcon');
  var brand = document.querySelector('.topbar-brand');
  var open = false;

  function syncControls() {
    var braun = document.body.getAttribute('data-theme') === 'braun';
    themeValue.textContent = braun ? 'Braun' : 'Obsidian';
    drawerThemeBtn.setAttribute('aria-pressed', braun ? 'true' : 'false');
    var soundOn = !soundBtn || soundBtn.getAttribute('aria-pressed') !== 'false';
    soundValue.textContent = soundOn ? 'On' : 'Off';
    drawerSoundBtn.setAttribute('aria-pressed', soundOn ? 'true' : 'false');
    soundIcon.className = soundOn ? 'fa-solid fa-volume-high' : 'fa-solid fa-volume-xmark';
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
  function setOpen(next, returnFocus) {
    if (open === next) return;
    open = next;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    if (open) {
      drawer.classList.add('is-open');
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
      document.documentElement.classList.remove('drawer-lock');
      document.body.classList.remove('drawer-lock');
    }
  }

  burger.addEventListener('click', function () { setOpen(!open, !open); });
  /* tapping a section link closes the drawer, then the anchor jump runs */
  drawer.querySelectorAll('.nav-link').forEach(function (link) {
    link.addEventListener('click', function () { setOpen(false, false); });
  });
  /* tapping the empty glass outside links/controls closes it */
  drawer.addEventListener('click', function (e) {
    if (e.target === drawer || e.target.classList.contains('drawer-links')) setOpen(false, true);
  });
  drawerThemeBtn.addEventListener('click', function () { if (themeBtn) themeBtn.click(); });
  drawerSoundBtn.addEventListener('click', function () { if (soundBtn) soundBtn.click(); });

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
  window.addEventListener('resize', function () {
    if (open && window.innerWidth > 768) setOpen(false, false);
  });
})();
