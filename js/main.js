/* Gift Thabanyane — portfolio. Renders the nine chapters from js/data.js (window.PORTFOLIO). */
(function () {
  const P = window.PORTFOLIO;
  const $ = (s, r = document) => r.querySelector(s);
  if (!P) {
    const error = $('.js-data-error');
    if (error) {
      error.hidden = false;
      console.error('Portfolio data is unavailable. Restore js/data.js with window.PORTFOLIO.');
    }
    return;
  }
  const BASE = window.ASSET_BASE || '';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const src = p => (/^(https?:)?\/\//.test(p) ? p : BASE + p);
  /* Phones get the small copy from thumbs/ (same path, max 800px), larger screens the full image */
  const pic = (p, alt, attrs = '') => `<picture><source media="(max-width:760px)" srcset="${esc(BASE + 'thumbs/' + p.slice(BASE.length))}" /><img src="${esc(src(p))}" alt="${esc(alt)}" decoding="async" ${attrs}/></picture>`;
  const per = P.person;

  /* Hero */
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lerp = (a, b, t) => a + (b - a) * t;
  (function hero() {
    const el = $('.hero'), rows = el.querySelectorAll('.hero__row');
    let n = 0;
    [per.first, per.last].forEach((word, r) => {
      rows[r].innerHTML = [...word].map(c => `<span class="ch" style="--i:${n++}">${esc(c)}</span>`).join('');
    });
    $('.js-intro').textContent = per.intro;
    const ready = () => el.classList.add('is-ready');
    document.fonts ? document.fonts.ready.then(ready) : ready();
    setTimeout(ready, 1500);

    /* Sun rises as you scroll */
    const rise = () => el.style.setProperty('--rise', innerHeight * .38 + (reduced ? 0 : scrollY * .55) + 'px');
    rise(); addEventListener('scroll', rise, { passive: true }); addEventListener('resize', rise);

    /* Job titles rotate */
    const roles = per.role || [], role = $('.js-role');
    let i = 0;
    role.textContent = roles[0] || '';
    if (!reduced && roles.length > 1) setInterval(() => {
      role.classList.add('is-out');
      setTimeout(() => { i = (i + 1) % roles.length; role.textContent = roles[i]; role.classList.remove('is-out'); }, 350);
    }, 2400);

    /* Letters grow bolder near the cursor, or in a slow wave on touch screens */
    if (reduced) return;
    const chars = [...el.querySelectorAll('.ch')], w = chars.map(() => 420);
    let mx = -9999, my = -9999, visible = true;
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; }).observe(el);
    addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; }, { passive: true });
    const loop = t => {
      if (visible) {
        const boxes = fine ? chars.map(c => c.getBoundingClientRect()) : null;
        chars.forEach((c, k) => {
          let to = 600 + 200 * Math.sin(t / 700 + k * .6);
          if (fine) {
            const b = boxes[k], d = Math.hypot(mx - (b.left + b.width / 2), my - (b.top + b.height / 2));
            to = 400 + 400 * Math.max(0, 1 - d / 380);
          }
          w[k] = lerp(w[k], to, .12);
          c.style.setProperty('--w', w[k].toFixed(0));
        });
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  })();

  /* Ring cursor (mouse only) */
  if (fine && !reduced) {
    const cur = $('.cursor'), dot = $('.cursor__dot'), ring = $('.cursor__ring');
    let x = 0, y = 0, rx = 0, ry = 0, on = false;
    addEventListener('pointermove', e => {
      x = e.clientX; y = e.clientY;
      if (!on) { on = true; rx = x; ry = y; document.documentElement.classList.add('has-cursor'); }
      cur.classList.toggle('is-link', !!(e.target.closest && e.target.closest('a,button')));
    }, { passive: true });
    document.documentElement.addEventListener('mouseleave', () => { cur.style.opacity = 0; });
    document.documentElement.addEventListener('mouseenter', () => { cur.style.opacity = 1; });
    const follow = () => {
      rx = lerp(rx, x, .18); ry = lerp(ry, y, .18);
      dot.style.transform = `translate3d(${x}px,${y}px,0)`;
      ring.style.transform = `translate3d(${rx}px,${ry}px,0)`;
      requestAnimationFrame(follow);
    };
    follow();
  }

  /* Contact */
  const em = $('.js-email'); em.textContent = per.email; em.href = 'mailto:' + per.email;
  const ph = $('.js-phone'); ph.textContent = per.phone; ph.href = 'tel:' + per.tel;
  $('.js-city').textContent = per.city + ', South Africa';
  $('.js-socials').innerHTML = (per.socials || []).filter(s => s.url && s.url !== '#')
    .map(s => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}</a></li>`).join('');
  $('.js-roles').textContent = (per.role || []).join(' · ');
  $('.js-year').textContent = new Date().getFullYear();
  $('.js-talk').href = 'mailto:' + per.email;

  /* Chapters */
  const threeCol = { motion: 1, lens: 1 };
  const logoLike = { mark: 1 };
  const slug = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const caseChapter = P.chapters.find(c => c.layout === 'cases');
  const cases = caseChapter ? caseChapter.items : [];
  $('#story').innerHTML = P.chapters.map((c, ci) => {
    const tiles = c.items.map((it, ii) => {
      const cls = ['tile', 'reveal', it.wide ? 'is-wide' : ''].join(' ');
      const meta = it.tag || c.kicker;
      const link = c === caseChapter ? `href="#case-study/${slug(it.title)}"` : `href="#" data-c="${ci}" data-i="${ii}"`;
      return `<a class="${cls}" ${link}>
        <div class="tile__media${logoLike[c.id] ? ' is-logo' : ''}">
          ${pic(it.img, it.title, 'loading="lazy" ')}
          ${it.video ? '<span class="tile__play" aria-hidden="true"></span>' : ''}
        </div>
        <div class="tile__cap"><span class="tile__title">${esc(it.title)}</span><span class="tile__meta">${esc(meta)}</span></div>
      </a>`;
    }).join('');
    return `<section class="chapter" id="chapter-${esc(c.id)}">
      <div class="chapter__head reveal">
        <h2 class="statement">${esc(c.kicker)}. <span class="muted">${esc(c.line)}</span></h2>
      </div>
      <div class="grid${threeCol[c.id] ? ' grid--3' : ''}">${tiles}</div>
    </section>`;
  }).join('');

  /* Projects dropdown: one link per category, case studies have their own tab */
  const dropBtn = $('.js-projects'), drop = $('#projects-menu');
  drop.innerHTML = P.chapters.filter(c => c !== caseChapter).map(c =>
    `<a href="#chapter-${esc(c.id)}">${esc(c.kicker)}<span>${c.items.length}</span></a>`).join('');
  const setDrop = on => {
    drop.hidden = !on;
    dropBtn.setAttribute('aria-expanded', on);
    if (on) {
      const x = Math.min(dropBtn.getBoundingClientRect().left - 14, document.documentElement.clientWidth - drop.offsetWidth - 16);
      drop.style.setProperty('--x', Math.max(16, x) + 'px');
    }
  };
  dropBtn.addEventListener('click', () => setDrop(drop.hidden));
  drop.addEventListener('click', e => { if (e.target.closest('a')) setDrop(false); });
  document.addEventListener('click', e => { if (!drop.hidden && !e.target.closest('.drop, .js-projects')) setDrop(false); });
  addEventListener('resize', () => setDrop(false));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !drop.hidden) { setDrop(false); dropBtn.focus(); return; }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    const links = [...drop.querySelectorAll('a')], at = links.indexOf(document.activeElement);
    if (document.activeElement !== dropBtn && at < 0) return;
    e.preventDefault();
    if (drop.hidden) setDrop(true);
    const to = at < 0 ? (e.key === 'ArrowDown' ? 0 : links.length - 1) : (at + (e.key === 'ArrowDown' ? 1 : -1) + links.length) % links.length;
    links[to].focus();
  });

  /* Fade images in once loaded */
  document.querySelectorAll('.tile__media img').forEach(img => {
    const done = () => img.classList.add('is-loaded');
    img.complete ? done() : (img.addEventListener('load', done), img.addEventListener('error', done));
  });

  /* Reveal on scroll */
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px' }) : null;
  document.querySelectorAll('.reveal').forEach(el => io ? io.observe(el) : el.classList.add('is-in'));

  /* Project viewer */
  const viewer = $('.viewer'), body = $('.viewer__body');
  let cur = null, lastFocus = null;
  const media = (p, full, eager) => /\.(mp4|webm|mov)(\?|$)/i.test(p)
    ? `<video class="${full ? 'is-full' : ''}" src="${esc(src(p))}" controls playsinline preload="metadata"></video>`
    : `<img class="${full ? 'is-full' : ''}" src="${esc(src(p))}" alt="" loading="${eager ? 'eager' : 'lazy'}" decoding="async" />`;

  function show(label) {
    if (viewer.hidden) lastFocus = document.activeElement;
    viewer.hidden = false; viewer.scrollTop = 0;
    viewer.setAttribute('aria-label', label);
    document.body.classList.add('viewer-open');
    $('.viewer__close').focus({ preventScroll: true });
  }

  function open(ci, ii) {
    const c = P.chapters[ci], it = c.items[ii];
    cur = [ci, ii];
    const gallery = it.video ? [it.video] : (it.gallery && it.gallery.length ? it.gallery : [it.img]);
    const facts = (it.facts || []).map(f => `<div><h3>${esc(f.label)}</h3><p>${esc(f.text)}</p></div>`).join('');
    const next = c.items[(ii + 1) % c.items.length];
    body.innerHTML = `
      <div class="v-head">
        <div><p class="chapter__num">${esc(c.kicker)}</p>
          <h2 class="v-title">${esc(it.title)}</h2><p class="v-meta">${esc(it.tag || c.kicker)}</p></div>
        <p class="v-text">${esc(it.text || c.line)}</p>
      </div>
      <div class="v-hero">${media(gallery[0], true, true)}</div>
      ${facts ? `<div class="v-facts">${facts}</div>` : ''}
      ${gallery.length > 1 ? `<div class="v-gallery">${gallery.slice(1).map((g, k) => media(g, k % 5 === 4)).join('')}</div>` : ''}
      ${c.items.length > 1 ? `<div class="v-next"><span>Next in ${esc(c.kicker)}</span><button type="button" class="js-next">${esc(next.title)} →</button></div>` : ''}`;
    show(it.title);
    const v = body.querySelector('video'); if (it.video && v) v.play().catch(() => {});
  }
  function close() {
    body.querySelectorAll('video').forEach(v => v.pause());
    viewer.hidden = true; body.innerHTML = '';
    document.body.classList.remove('viewer-open');
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  }

  /* Case studies. #case-studies lists them; #case-study/<name> opens one.
     Content comes from the "cases" chapter in js/data.js. */
  const two = n => String(n).padStart(2, '0');

  function caseList() {
    cur = null;
    body.innerHTML = `
      <div class="cs-head"><h2 class="v-title">Case studies</h2>
        <p>How each project was made, from the first idea to the finished work.</p></div>
      <ul class="cs-list">${cases.map(it => `
        <li><a class="cs-row" href="#case-study/${slug(it.title)}">
          <div class="cs-row__img">${pic(it.img, '')}</div>
          <div><h3 class="cs-row__title">${esc(it.title)}</h3><p class="cs-row__meta">${esc(it.tag)}</p></div>
          <div><p class="cs-row__text">${esc(it.text)}</p><span class="cs-row__go">Read case study →</span></div>
        </a></li>`).join('')}</ul>`;
    show('Case studies');
  }

  /* Images in a row that share a heading, with no extra note, belong to one step */
  const toSteps = gallery => gallery.reduce((steps, g) => {
    const prev = steps[steps.length - 1];
    if (prev && !g.note && prev.title === g.title) prev.shots.push(g);
    else steps.push({ title: g.title, note: g.note, shots: [g] });
    return steps;
  }, []);

  function caseStudy(i) {
    cur = null;
    const it = cases[i], steps = toSteps(it.gallery || []), next = cases[(i + 1) % cases.length];
    const facts = (it.facts || []).map(f => `<div><h3>${esc(f.label)}</h3><p>${esc(f.text)}</p></div>`).join('');
    body.innerHTML = `
      <a class="cs-back" href="#case-studies">← All case studies</a>
      <div class="v-head">
        <div><h2 class="v-title">${esc(it.title)}</h2><p class="v-meta">${esc(it.tag)}</p></div>
        <p class="v-text">${esc(it.text)}</p>
      </div>
      <div class="v-hero"><img src="${esc(src(it.img))}" alt="${esc(it.title)}" /></div>
      ${facts ? `<h3 class="cs-sub">The brief</h3><div class="v-facts">${facts}</div>` : ''}
      <nav class="cs-steps" aria-label="Steps"><h3 class="cs-sub">The process</h3>
        <ol>${steps.map((s, k) => `<li><button type="button" data-step="${k}">${k + 1}. ${esc(s.title)}</button></li>`).join('')}</ol></nav>
      ${steps.map((s, k) => `
      <section class="cs-step">
        <div class="cs-step__text"><p class="cs-step__no">${two(k + 1)} / ${two(steps.length)}</p>
          <h3>${esc(s.title)}</h3>${s.note ? `<p>${esc(s.note)}</p>` : ''}</div>
        <div class="cs-step__media${s.shots.length > 3 ? ' is-many' : ''}">${s.shots.map(g =>
          pic(g.src, it.title + ': ' + s.title, 'loading="lazy" ')).join('')}</div>
      </section>`).join('')}
      <div class="v-next"><span>Next case study</span><a class="cs-next" href="#case-study/${slug(next.title)}">${esc(next.title)} →</a></div>`;
    show(it.title + ' case study');
  }

  const onCase = () => /^#case-stud(ies$|y\/)/.test(location.hash);
  let caseOpen = false;
  function route() {
    if (onCase() && cases.length) {
      const i = cases.findIndex(it => location.hash === '#case-study/' + slug(it.title));
      i < 0 ? caseList() : caseStudy(i);
      caseOpen = true;
    } else if (caseOpen) { caseOpen = false; close(); }
  }
  /* Close button and Esc: also clear the case study from the address bar */
  function dismiss() {
    if (onCase()) history.pushState(null, '', location.pathname + location.search);
    caseOpen = false;
    close();
  }
  addEventListener('hashchange', route);
  route();

  document.addEventListener('click', e => {
    const t = e.target.closest('.tile[data-c]');
    if (t) { e.preventDefault(); open(+t.dataset.c, +t.dataset.i); return; }
    const s = e.target.closest('[data-step]');
    if (s) { body.querySelectorAll('.cs-step')[+s.dataset.step].scrollIntoView({ block: 'start' }); return; }
    if (e.target.closest('.js-next') && cur) { const c = P.chapters[cur[0]]; open(cur[0], (cur[1] + 1) % c.items.length); }
  });
  $('.viewer__close').addEventListener('click', dismiss);
  document.addEventListener('keydown', e => {
    if (viewer.hidden) return;
    if (e.key === 'Escape') dismiss();
    if (e.key === 'ArrowRight' && cur) { const c = P.chapters[cur[0]]; open(cur[0], (cur[1] + 1) % c.items.length); }
  });
})();
