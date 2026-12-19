/* Basil Hospitality — home page behaviour
   · hero: automatic haveli entrance, fit-to-viewport scaling, parallax, particles
   · header state + scroll progress
   · reveal-on-scroll, split headings, count-up stats
   · cuisines: selectable thali with auto-rotate
   · celebrations: sky lanterns, fireworks, mandap lighting, petals */
(() => {
  'use strict';

  const doc = document;
  const root = doc.documentElement;
  root.classList.add('js');

  const $ = (s, r = doc) => r.querySelector(s);
  const $$ = (s, r = doc) => Array.from(r.querySelectorAll(s));
  const rand = (a, b) => a + Math.random() * (b - a);
  const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(pointer: fine)').matches;

  /* ------------------------------------------------------------------ hero */
  const hero = $('.hero');
  const stage = $('.hero-stage');

  if (hero && stage) {
    // Scale the 1600x1000 gate artwork so it always covers the viewport (no gaps).
    const fit = () => {
      const vw = innerWidth;
      const vh = stage.clientHeight;
      const s = Math.max(vw / 1600, Math.min(vh / 1000, vw / 820));
      const zoom = 1.12 * Math.max(vw / (360 * s), (vh - 380 * s) / (280 * s));
      stage.style.setProperty('--s', s.toFixed(4));
      stage.style.setProperty('--z', Math.max(2.4, zoom).toFixed(3));
    };
    fit();
    addEventListener('resize', fit);

    // Full entrance on first visit / reload; calm fade when arriving from another page.
    const nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
    let internal = false;
    try { internal = !!doc.referrer && new URL(doc.referrer).origin === location.origin; } catch (e) { /* ignore */ }
    const quick = internal && (!nav || nav.type !== 'reload');
    const finish = () => hero.classList.add('intro-done');

    if (reduce) {
      finish();
    } else if (quick) {
      hero.classList.add('quick');
      finish();
    } else {
      let timer = setTimeout(finish, 9000);
      const cta = $('.hl-cta', hero);
      if (cta) cta.addEventListener('animationend', () => { clearTimeout(timer); finish(); }, { once: true });
      const skip = () => {
        if (hero.classList.contains('intro-done') || hero.classList.contains('skip-intro')) return;
        clearTimeout(timer);
        hero.classList.add('skip-intro');
        setTimeout(finish, 140);
      };
      const btn = $('.skip', hero);
      if (btn) btn.addEventListener('click', skip);
      addEventListener('keydown', (e) => { if (e.key === 'Escape') skip(); });
    }

    // Mouse parallax on the hall scene.
    if (finePointer && !reduce) {
      let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
      const tick = () => {
        cx += (tx - cx) * 0.08;
        cy += (ty - cy) * 0.08;
        stage.style.setProperty('--mx', cx.toFixed(3));
        stage.style.setProperty('--my', cy.toFixed(3));
        raf = (Math.abs(tx - cx) > 0.002 || Math.abs(ty - cy) > 0.002) ? requestAnimationFrame(tick) : 0;
      };
      const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
      stage.addEventListener('pointermove', (e) => {
        const r = stage.getBoundingClientRect();
        tx = ((e.clientX - r.left) / r.width) * 2 - 1;
        ty = ((e.clientY - r.top) / r.height) * 2 - 1;
        kick();
      });
      stage.addEventListener('pointerleave', () => { tx = 0; ty = 0; kick(); });
    }

    // Falling marigold petals and rising embers.
    const fx = $('#heroFx');
    if (fx && !reduce) {
      const cols = ['#F08A1C', '#FFC233', '#E8741C', '#F2A51A'];
      const small = innerWidth < 760;
      const np = small ? 9 : 18;
      const ne = small ? 12 : 26;
      let h = '';
      for (let i = 0; i < np; i++) {
        h += `<span class="petal" style="--x:${rand(0, 100).toFixed(1)}%;--w:${rand(9, 16).toFixed(1)}px;--c:${cols[i % 4]};--d:${rand(11, 20).toFixed(1)}s;--dl:-${rand(0, 20).toFixed(1)}s;--sw:${rand(-70, 70).toFixed(0)}px"></span>`;
      }
      for (let i = 0; i < ne; i++) {
        h += `<span class="ember" style="--x:${rand(0, 100).toFixed(1)}%;--w:${rand(2, 5).toFixed(1)}px;--d:${rand(6, 12).toFixed(1)}s;--dl:-${rand(0, 12).toFixed(1)}s;--dx:${rand(-60, 60).toFixed(0)}px"></span>`;
      }
      fx.innerHTML = h;
    }

    // Pause the hero's ambient animation when it is off screen.
    new IntersectionObserver(([e]) => stage.classList.toggle('off', !e.isIntersecting), { threshold: 0 }).observe(stage);
  }

  /* ----------------------------------------------- header + scroll progress */
  const header = $('header.navin');
  const bar = $('#progress');
  let ticking = false;
  const onScroll = () => {
    const y = scrollY;
    const max = root.scrollHeight - innerHeight;
    if (header) header.classList.toggle('scrolled', y > 40);
    if (bar) bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0).toFixed(4) + ')';
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* ----------------------------------------------------- reveals / split text */
  $$('[data-split]').forEach((el) => {
    let n = 0;
    const wrap = (node) => {
      Array.from(node.childNodes).forEach((c) => {
        if (c.nodeType === 3) {
          const frag = doc.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach((tok) => {
            if (!tok) return;
            if (/^\s+$/.test(tok)) { frag.appendChild(doc.createTextNode(' ')); return; }
            const w = doc.createElement('span');
            w.className = 'sw';
            const i = doc.createElement('span');
            i.style.setProperty('--i', n++);
            i.textContent = tok;
            w.appendChild(i);
            frag.appendChild(w);
          });
          c.replaceWith(frag);
        } else if (c.nodeType === 1) {
          wrap(c);
        }
      });
    };
    wrap(el);
  });

  $$('[data-reveal]').forEach((el) => {
    const idx = Array.prototype.indexOf.call(el.parentNode.children, el);
    el.style.transitionDelay = Math.min(idx, 6) * 90 + 'ms';
  });

  const revealIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); revealIO.unobserve(e.target); }
    });
  }, { threshold: 0.18, rootMargin: '0px 0px -6% 0px' });
  $$('[data-reveal],[data-split]').forEach((el) => revealIO.observe(el));

  // Section level triggers
  const trigger = (sel, cls, once, cb, threshold) => {
    $$(sel).forEach((el) => {
      const io = new IntersectionObserver(([e]) => {
        if (e.isIntersecting) {
          el.classList.add(cls);
          if (cb) cb(el, true);
          if (once) io.disconnect();
        } else if (!once) {
          el.classList.remove(cls);
          if (cb) cb(el, false);
        }
      }, { threshold: threshold || 0.25 });
      io.observe(el);
    });
  };

  // Count-up stats
  trigger('.stats', 'in', true, (el) => {
    $$('[data-count]', el).forEach((n) => {
      const to = +n.dataset.count;
      const suf = n.dataset.suffix || '';
      if (reduce) { n.textContent = to + suf; return; }
      const t0 = performance.now();
      const dur = 1500;
      const step = (now) => {
        const p = Math.min(1, (now - t0) / dur);
        n.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))) + suf;
        if (p < 1) requestAnimationFrame(step);
      };
      n.textContent = '0' + suf;
      requestAnimationFrame(step);
    });
  }, 0.3);

  trigger('.spot-corp', 'in', true);
  trigger('.spot-bulk', 'in', false, null, 0.2);
  trigger('.wedding', 'lit', true, null, 0.3);

  /* --------------------------------------------------------------- cuisines */
  const thali = $('#thali');
  if (thali) {
    const kats = $$('.kat', thali);
    const plate = $('.plate', thali);
    const plateUse = $('#plateUse');
    const plateName = $('#plateName');
    const blurb = $('#cuBlurb');
    const tags = $('#cuTags');
    const list = $('#cuDishes');
    const barEl = $('#cuBar');
    const wrap = $('.cu-wrap');
    const AUTO = 5200;
    const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const data = kats.map((k) => Object.assign({ name: k.dataset.name, icon: k.dataset.icon }, JSON.parse(k.dataset.info)));

    let cur = 0;
    let timer = 0;
    let visible = false;
    let hovering = false;

    const restart = (dur) => {
      clearTimeout(timer);
      barEl.classList.remove('run');
      if (!visible || hovering || reduce) return;
      void barEl.offsetWidth;
      const ms = dur || AUTO;
      barEl.style.setProperty('--dur', ms + 'ms');
      barEl.classList.add('run');
      timer = setTimeout(() => show((cur + 1) % data.length), ms);
    };

    function show(i, manual) {
      const d = data[i];
      cur = i;
      kats.forEach((k, n) => {
        const on = n === i;
        k.classList.toggle('on', on);
        k.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      plate.classList.remove('swap');
      void plate.offsetWidth;
      plate.classList.add('swap');
      plateUse.setAttribute('href', '#dish-' + d.icon);
      plateName.textContent = d.name;
      blurb.classList.add('out');
      tags.classList.add('out');
      setTimeout(() => {
        blurb.textContent = d.blurb;
        tags.innerHTML = d.tags.map((t) => '<span>' + esc(t) + '</span>').join('');
        blurb.classList.remove('out');
        tags.classList.remove('out');
      }, 220);
      list.innerHTML = d.dishes.map((x, n) => '<li style="--i:' + n + '"><span class="serif">' + esc(x[0]) + '</span><em>' + esc(x[1]) + '</em></li>').join('');
      restart(manual ? AUTO * 1.8 : AUTO);
    }

    kats.forEach((k, i) => k.addEventListener('click', () => show(i, true)));
    if (wrap) {
      wrap.addEventListener('pointerenter', () => { hovering = true; restart(); });
      wrap.addEventListener('pointerleave', () => { hovering = false; restart(); });
    }
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; restart(); }, { threshold: 0.35 }).observe(thali);
  }

  /* ----------------------------------------------------------- celebrations */
  const celeb = $('.celeb');
  const skyBox = $('#skyLanterns');
  const fwBox = $('#fireworks');
  if (celeb && skyBox && !reduce) {
    const tpl = $('#tplLantern');
    const build = () => {
      skyBox.innerHTML = '';
      const n = innerWidth < 760 ? 8 : innerWidth < 1100 ? 11 : 16;
      skyBox.style.setProperty('--h', (celeb.offsetHeight + 260) + 'px');
      for (let i = 0; i < n; i++) {
        const size = rand(34, 112);
        const depth = size / 112;
        const el = doc.createElement('div');
        el.className = 'sl';
        el.style.cssText = '--x:' + rand(1, 94).toFixed(1) + '%;--s:' + size.toFixed(0) + 'px;--d:' + (rand(18, 34) * (1.25 - depth * 0.4)).toFixed(1) +
          's;--dl:-' + rand(0, 34).toFixed(1) + 's;--sd:' + rand(4, 8).toFixed(1) + 's;--o:' + (0.5 + depth * 0.5).toFixed(2) + ';--b:' + ((1 - depth) * 2.2).toFixed(1) + 'px';
        el.innerHTML = '<div>' + tpl.innerHTML + '</div>';
        skyBox.appendChild(el);
      }
    };
    build();
    addEventListener('resize', debounce(build, 300));

    const palettes = [['#ffd27a', '#ffb534'], ['#ff9a7a', '#ff4d6d'], ['#bfe0ff', '#7ab8ff'], ['#fff3c0', '#ffffff'], ['#d8b6ff', '#ff9ad8']];
    let live = false;
    let fwTimer = 0;
    const burst = () => {
      if (!fwBox) return;
      const w = fwBox.clientWidth;
      const h = fwBox.clientHeight;
      const fw = doc.createElement('div');
      fw.className = 'fw';
      fw.style.left = rand(0.1, 0.9) * w + 'px';
      fw.style.top = rand(0.06, 0.4) * h + 'px';
      const pal = palettes[(Math.random() * palettes.length) | 0];
      const R = rand(70, 140);
      const n = 28;
      let html = '';
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + rand(-0.07, 0.07);
        const r = R * rand(0.75, 1.1);
        html += '<i style="--dx:' + (Math.cos(a) * r).toFixed(0) + 'px;--dy:' + (Math.sin(a) * r).toFixed(0) + 'px;--c:' + pal[i % 2] + '"></i>';
      }
      fw.innerHTML = html;
      fwBox.appendChild(fw);
      setTimeout(() => fw.remove(), 2000);
    };
    const loop = () => {
      if (!live) return;
      burst();
      if (Math.random() < 0.35) setTimeout(burst, 350);
      fwTimer = setTimeout(loop, rand(2200, 3600));
    };
    new IntersectionObserver(([e]) => {
      live = e.isIntersecting;
      skyBox.classList.toggle('paused', !live);
      clearTimeout(fwTimer);
      if (live) loop();
    }, { threshold: 0.15 }).observe(celeb);
  }

  // Marigold petals drifting past the mandap
  const rain = $('.petals-rain');
  if (rain && !reduce) {
    const cols = ['#F08A1C', '#FFC233', '#E8741C', '#F2A51A'];
    let h = '';
    for (let i = 0; i < 16; i++) {
      h += '<span class="petal" style="--x:' + rand(4, 94).toFixed(1) + '%;--w:' + rand(9, 15).toFixed(1) + 'px;--c:' + cols[i % 4] + ';--d:' + rand(9, 16).toFixed(1) + 's;--dl:-' + rand(0, 16).toFixed(1) + 's;--sw:' + rand(-50, 50).toFixed(0) + 'px"></span>';
    }
    rain.innerHTML = h;
  }
})();
