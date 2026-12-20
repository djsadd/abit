(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const store = {
    get(k, d) { try { const v = localStorage.getItem('tau.' + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem('tau.' + k, JSON.stringify(v)); } catch {} }
  };

  const state = {
    lang: store.get('lang', (navigator.language || 'ru').startsWith('kk') ? 'kk' : (navigator.language || '').startsWith('en') ? 'en' : 'ru'),
    score: store.get('score', 95),
    altyn: store.get('altyn', false),
    tab: 'bachelor', field: 'all', q: '', mine: false, open: null,
    quiz: { step: -1, answers: [] },
    docs: store.get('docs', {})
  };

  const urlLang = new URLSearchParams(location.search).get('lang');
  if (STR[urlLang]) state.lang = urlLang;
  if (!STR[state.lang]) state.lang = 'ru';

  const t = (k, vars = {}) => {
    let s = (STR[state.lang] && STR[state.lang][k]) ?? STR.ru[k] ?? k;
    for (const [a, b] of Object.entries(vars)) s = s.replace('{' + a + '}', b);
    return s;
  };
  const fmt = n => n.toLocaleString(state.lang === 'en' ? 'en-US' : 'ru-RU').replace(/,/g, ' ');
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- язык ---------- */
  function applyLang() {
    document.documentElement.lang = state.lang;
    document.title = t('meta.title');
    $$('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
    $$('[data-i18n-ph]').forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
    $$('[data-i18n-aria]').forEach(el => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
    $$('[data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === state.lang));
    renderCalc(); renderChips(); renderPrograms(); renderQuiz(); renderDocs();
  }
  $$('[data-lang]').forEach(b => b.addEventListener('click', () => {
    state.lang = b.dataset.lang; store.set('lang', state.lang); applyLang();
  }));

  /* ---------- меню ---------- */
  const burger = $('.burger'), nav = $('#nav');
  burger.addEventListener('click', () => {
    const open = burger.getAttribute('aria-expanded') !== 'true';
    burger.setAttribute('aria-expanded', open); nav.classList.toggle('is-open', open);
  });
  nav.addEventListener('click', e => { if (e.target.closest('a')) { burger.setAttribute('aria-expanded', false); nav.classList.remove('is-open'); } });
  addEventListener('scroll', () => $('.top').classList.toggle('is-scrolled', scrollY > 20), { passive: true });

  /* ---------- калькулятор ---------- */
  const range = $('#score'), out = $('#scoreOut'), altyn = $('#altyn');
  const bach = PROGRAMS.bachelor;
  let shown = { paid: 0, grant: 0 };

  function tween(el, key, to) {
    const from = shown[key]; shown[key] = to;
    if (reduce || from === to) { el.textContent = to; return; }
    const t0 = performance.now(), d = 350;
    const step = now => {
      const p = Math.min(1, (now - t0) / d);
      el.textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function setSky(s) {
    const p = s / 140;
    // солнце поднимается над городом
    $('#sun').setAttribute('transform', `translate(0 ${Math.round(330 - p * 250)})`);
    $('.hero').style.setProperty('--dawn', p.toFixed(3));
    $('#orb').style.opacity = 0.35 + p * 0.65;
  }

  function renderCalc() {
    const s = state.score;
    out.textContent = s;
    range.value = s;
    range.style.setProperty('--fill', (s / 140 * 100) + '%');
    altyn.checked = state.altyn;
    tween($('#resPaid'), 'paid', bach.filter(p => s >= p.paid).length);
    tween($('#resGrant'), 'grant', bach.filter(p => p.grant && s >= p.grant).length);
    const r = $('#rector');
    let msg, cls;
    if (state.altyn && s >= 100) { msg = t('r.full'); cls = 'is-top'; }
    else if (s >= 110) { msg = t('r.yes'); cls = 'is-ok'; }
    else if (s >= 55) { msg = t('r.no', { n: 110 - s }); cls = ''; }
    else { msg = t('r.low'); cls = 'is-low'; }
    r.textContent = msg; r.className = 'rector ' + cls;
    $('#mineLabel').textContent = t('p.mine', { n: s });
    setSky(s);
  }

  function setScore(v) {
    state.score = Math.max(0, Math.min(140, v));
    store.set('score', state.score);
    renderCalc();
    if (state.mine) renderPrograms(); else updateBadges();
  }
  range.addEventListener('input', () => setScore(+range.value));
  $('#minus').addEventListener('click', () => setScore(state.score - 1));
  $('#plus').addEventListener('click', () => setScore(state.score + 1));
  altyn.addEventListener('change', () => { state.altyn = altyn.checked; store.set('altyn', state.altyn); renderCalc(); });
  $('#showMine').addEventListener('click', () => {
    state.tab = 'bachelor'; state.field = 'all'; state.q = ''; state.mine = true;
    $('#q').value = ''; $('#mine').checked = true; renderChips(); renderPrograms();
  });

  /* ---------- программы ---------- */
  function renderChips() {
    $$('#tabs [data-tab]').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === state.tab));
    const fields = ['all', ...new Set(PROGRAMS[state.tab].map(p => p.f))];
    if (!fields.includes(state.field)) state.field = 'all';
    $('#chips').innerHTML = fields.length > 2 ? fields.map(f =>
      `<button type="button" class="chip" data-field="${f}" aria-pressed="${f === state.field}" style="--c:${f === 'all' ? '#121A4A' : FIELDS[f].color}">${esc(t('field.' + f))}</button>`
    ).join('') : '';
    $('#mineWrap').hidden = state.tab !== 'bachelor';
  }

  function badge(p) {
    const s = state.score;
    if (p.grant && s >= p.grant) return `<span class="badge badge--grant">${t('b.grant')}</span>`;
    if (s >= p.paid) return `<span class="badge badge--paid">${t('b.paid')}</span>`;
    return `<span class="badge badge--short">${t('b.short', { n: p.paid - s })}</span>`;
  }
  function updateBadges() {
    if (state.tab !== 'bachelor') return;
    $$('#plist [data-i]').forEach(li => {
      const p = bach[+li.dataset.i];
      li.querySelector('.prow__badge').innerHTML = badge(p);
    });
  }

  function renderPrograms() {
    const list = PROGRAMS[state.tab];
    const q = state.q.trim().toLowerCase();
    const items = list.map((p, i) => ({ p, i })).filter(({ p }) =>
      (state.field === 'all' || p.f === state.field) &&
      (!q || Object.values(p.name).some(n => n.toLowerCase().includes(q)) || (p.code || '').toLowerCase().includes(q)) &&
      (!(state.mine && state.tab === 'bachelor') || state.score >= p.paid)
    );
    $('#found').textContent = t('p.found', { n: items.length });
    const isB = state.tab === 'bachelor';
    $('#plist').innerHTML = items.length ? items.map(({ p, i }) => {
      const id = state.tab + i, open = state.open === id;
      const det = isB ? `
          <div class="prow__stat"><span>${t('p.year')}</span><b>${fmt(p.price)}</b></div>
          <div class="prow__stat"><span>${t('p.total')}</span><b>${fmt(p.price * 4)} ₸</b></div>
          <div class="prow__stat"><span>${t('p.grant')}</span><b>${p.grant ?? '—'}</b></div>
          <div class="prow__stat"><span>${t('p.paid')}</span><b>${p.paid}</b></div>`
        : `<div class="prow__stat prow__stat--wide"><span>${t('p.code')}</span><b>${p.code || t('p.nocode')}</b></div>`;
      return `<li class="prow${open ? ' is-open' : ''}" data-i="${i}" style="--c:${FIELDS[p.f].color}">
        <button type="button" class="prow__head" aria-expanded="${open}" data-id="${id}">
          <span class="prow__dot" aria-hidden="true"></span>
          <span class="prow__name">${esc(p.name[state.lang])}<small>${p.code ? esc(p.code) : t('p.nocode')}</small></span>
          ${isB ? `<span class="prow__price">${fmt(p.price)} <small>${t('p.year')}</small></span><span class="prow__badge">${badge(p)}</span>` : ''}
          <span class="prow__chev" aria-hidden="true"></span>
        </button>
        <div class="prow__body"><div class="prow__inner">${det}</div></div>
      </li>`;
    }).join('') : `<li class="empty">${t('p.empty')}</li>`;
    $('#pnote').textContent = isB ? t('p.priceNote') + ' ' + t('p.creative') : t('p.ask');
  }

  $('#tabs').addEventListener('click', e => {
    const b = e.target.closest('[data-tab]'); if (!b) return;
    state.tab = b.dataset.tab; state.open = null; renderChips(); renderPrograms();
  });
  $('#tabs').addEventListener('keydown', e => {
    if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    const tabs = $$('#tabs [data-tab]'), i = tabs.findIndex(b => b.dataset.tab === state.tab);
    const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
    n.click(); n.focus();
  });
  $('#chips').addEventListener('click', e => {
    const b = e.target.closest('[data-field]'); if (!b) return;
    state.field = b.dataset.field; renderChips(); renderPrograms();
  });
  $('#q').addEventListener('input', e => { state.q = e.target.value; renderPrograms(); });
  $('#mine').addEventListener('change', e => { state.mine = e.target.checked; renderPrograms(); });
  $('#plist').addEventListener('click', e => {
    const h = e.target.closest('.prow__head'); if (!h) return;
    const li = h.parentNode, open = !li.classList.contains('is-open');
    $$('#plist .prow.is-open').forEach(x => { x.classList.remove('is-open'); x.firstElementChild.setAttribute('aria-expanded', false); });
    li.classList.toggle('is-open', open); h.setAttribute('aria-expanded', open);
    state.open = open ? h.dataset.id : null;
  });

  /* ---------- тест ---------- */
  function renderQuiz() {
    const box = $('#quizBox'), { step, answers } = state.quiz;
    if (step === -1) {
      box.innerHTML = `<div class="quiz__start">
        <div class="quiz__dots" aria-hidden="true">${Object.keys(FIELDS).filter(f => f !== 'education').map(f => `<i style="--c:${FIELDS[f].color}"></i>`).join('')}</div>
        <button type="button" class="btn btn--gold btn--lg" data-q="start">${t('quiz.start')}</button></div>`;
      return;
    }
    if (step < QUIZ.length) {
      const Q = QUIZ[step];
      box.innerHTML = `<div class="qcard" key="${step}">
        <div class="qcard__top"><span>${t('quiz.q', { i: step + 1 })}</span>
          <div class="qcard__prog"><i style="width:${step / QUIZ.length * 100}%"></i></div></div>
        <h3>${esc(Q.q[state.lang])}</h3>
        <div class="qcard__ans">${Q.a.map((a, i) => `<button type="button" data-a="${i}">${esc(a.t[state.lang])}</button>`).join('')}</div>
        ${step > 0 ? `<button type="button" class="qcard__back" data-q="back">${t('quiz.back')}</button>` : ''}
      </div>`;
      return;
    }
    const score = {};
    answers.forEach((a, i) => QUIZ[i].a[a].f.forEach(f => { score[f] = (score[f] || 0) + 1; }));
    const order = ['business', 'law', 'it', 'creative', 'humanities', 'service'];
    const best = order.reduce((b, f) => (score[f] || 0) > (score[b] || 0) ? f : b, order[0]);
    const progs = bach.filter(p => p.f === best);
    box.innerHTML = `<div class="qcard qcard--res" style="--c:${FIELDS[best].color}">
      <span class="qcard__kick">${t('quiz.result')}</span>
      <h3 class="qres">${esc(t('field.' + best))}</h3>
      <ul class="qres__list">${progs.map(p => `<li>${esc(p.name[state.lang])}</li>`).join('')}</ul>
      <div class="qres__btns">
        <a class="btn btn--gold" href="#programs" data-q="see" data-f="${best}">${t('quiz.see')}</a>
        <button type="button" class="btn btn--line" data-q="again">${t('quiz.again')}</button>
      </div></div>`;
  }
  $('#quizBox').addEventListener('click', e => {
    const a = e.target.closest('[data-a]'), q = e.target.closest('[data-q]');
    const Z = state.quiz;
    if (a) { Z.answers[Z.step] = +a.dataset.a; Z.step++; renderQuiz(); $('#quizBox button')?.focus(); return; }
    if (!q) return;
    const act = q.dataset.q;
    if (act === 'start' || act === 'again') { Z.step = 0; Z.answers = []; renderQuiz(); $('#quizBox [data-a]')?.focus(); }
    if (act === 'back') { Z.step--; renderQuiz(); $('#quizBox [data-a]')?.focus(); }
    if (act === 'see') { state.tab = 'bachelor'; state.field = q.dataset.f; state.mine = false; $('#mine').checked = false; state.q = ''; $('#q').value = ''; renderChips(); renderPrograms(); }
  });

  /* ---------- документы ---------- */
  function renderDocs() {
    const mk = (group, keys) => keys.map(k => {
      const id = group + ':' + k;
      return `<label class="check"><input type="checkbox" data-doc="${id}" ${state.docs[id] ? 'checked' : ''}><span class="check__box" aria-hidden="true"></span><span>${esc(t(k))}</span></label>`;
    }).join('');
    $('#docsGrant').innerHTML = mk('g', DOCS.grant);
    $('#docsEnroll').innerHTML = mk('e', DOCS.enroll);
    updateMeter();
  }
  function updateMeter() {
    const all = $$('[data-doc]'), done = all.filter(c => c.checked).length;
    $('#meterBar').style.width = (done / all.length * 100) + '%';
    $('#meterTxt').textContent = done === all.length ? t('d.done') : t('d.progress', { a: done, b: all.length });
    $('#docs').classList.toggle('is-done', done === all.length);
  }
  $('.docs').addEventListener('change', e => {
    const c = e.target.closest('[data-doc]'); if (!c) return;
    state.docs[c.dataset.doc] = c.checked; store.set('docs', state.docs); updateMeter();
  });

  /* ---------- старт: солнце встаёт ---------- */
  applyLang();
  if (!reduce) {
    const target = state.score, t0 = performance.now(), d = 1600;
    state.score = 0; renderCalc();
    const rise = now => {
      const p = Math.min(1, (now - t0) / d), e = 1 - Math.pow(1 - p, 3);
      state.score = Math.round(target * e); renderCalc();
      if (p < 1) requestAnimationFrame(rise); else updateBadges();
    };
    setTimeout(() => requestAnimationFrame(rise), 250);
  }
})();
