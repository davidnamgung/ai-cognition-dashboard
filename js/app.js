/* AI habits and perceived decline: app logic.
   Reads window.STUDY (js/data.js, generated from data/study_results.json). */
(function () {
'use strict';
const D = window.STUDY;
if (!D) { document.getElementById('main').prepend(Object.assign(document.createElement('p'), { textContent: 'The study data did not load. Check that js/data.js sits next to js/app.js.' })); return; }

/* ---------- helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const NS = 'http://www.w3.org/2000/svg';
function h(tag, props, ...kids) {
  const e = document.createElement(tag);
  for (const k in (props || {})) {
    const v = props[k];
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k === 'text') e.textContent = v;
    else if (k === 'style') e.style.cssText = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? '' : v);
  }
  kids.flat(9).forEach(c => { if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(c)); });
  return e;
}
function sv(tag, props, ...kids) {
  const e = document.createElementNS(NS, tag);
  for (const k in (props || {})) {
    if (props[k] == null) continue;
    if (k === 'fill' || k === 'stroke') e.style[k] = props[k]; else e.setAttribute(k, props[k]);
  }
  kids.flat(9).forEach(c => { if (c != null) e.append(c.nodeType ? c : document.createTextNode(c)); });
  return e;
}
const icon = id => { const s = sv('svg', { class: 'ic', 'aria-hidden': 'true' }); s.append(sv('use', { href: '#' + id })); return s; };
const f2 = n => n.toFixed(2);
const sgn = (n, d = 2) => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n).toFixed(d);
const pc1 = n => n.toFixed(1) + '%';
const N = D.source.valid_n;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- constructs and paths ---------- */
const CON = {
  DL: { name: 'Dependency level', short: 'dependency', col: 'var(--dl)', r2: null, gloss: 'How much a student leans on AI for tasks and for thinking' },
  AC: { name: 'Adoption context', short: 'adoption context', col: 'var(--ac)', r2: null, gloss: 'How routine AI is in study, and how uncomfortable work feels without it' },
  UC: { name: 'User characteristics', short: 'user characteristics', col: 'var(--uc)', r2: 'R² = ' + D.structural.r2.UC.toFixed(2), gloss: 'Confidence with AI tools and a preference for them over traditional learning' },
  CD: { name: 'Perceived cognitive decline', short: 'perceived decline', col: 'var(--cd)', r2: 'R² = ' + D.structural.r2.CD.toFixed(2), gloss: 'A student’s own sense that thinking and memory have weakened, reported in a survey rather than measured by a test' }
};
const P = {};
D.structural.paths.forEach(p => { P[p.id] = Object.assign({}, p, { b: p.beta, lo: p.ci90[0], hi: p.ci90[1], from: p.path.split(' -> ')[0] }); });
const b = id => P[id].b;
const TOT = D.derived_by_us.total_effect_on_CD;
const SZ = f => f >= .35 ? 'large' : f >= .15 ? 'medium' : f >= .02 ? 'small' : 'no';
const ideaSpan = k => h('span', { class: 'idea', style: '--c:' + CON[k].col, text: k === 'CD' ? 'Perceived decline' : CON[k].name });
const pathEl = p => {
  const to = p.path.split(' -> ').slice(-1)[0], ids = p.type === 'indirect' ? [p.from, 'UC', 'CD'] : [p.from, to];
  return h('span', {}, ids.flatMap((k, i) => i ? [' \u2192 ', ideaSpan(k)] : [ideaSpan(k)]));
};
const pathLabel = p => {
  if (p.type === 'indirect') return CON[p.from].name + ' → User characteristics → Perceived decline';
  const to = p.path.split(' -> ')[1];
  return CON[p.from].name + ' → ' + (to === 'CD' ? 'Perceived decline' : CON[to].name);
};
const PLAIN = {
  H1: 'Students who leaned on AI more reported more decline in their own thinking and memory, even after the other links are accounted for.',
  H2: 'Students for whom AI was routine in study also reported more decline, separately from the route through user characteristics.',
  H3: 'Students who leaned on AI more scored a little higher on confidence with, and preference for, AI tools. The link is small.',
  H4: 'Students for whom AI is a default part of study scored much higher on confidence with, and preference for, AI tools. This is the strongest link in the model.',
  H5: 'Students with a stronger AI-user profile reported more decline in their own thinking and memory. It is the strongest link into perceived decline.',
  H6: 'A small part of dependency’s link with perceived decline travels through user characteristics.',
  H7: 'A large part of adoption context’s link with perceived decline travels through user characteristics, more than its direct link.'
};

/* ---------- sliding segmented control thumb ---------- */
function syncSeg(seg) {
  if (!seg) return;
  const thumb = $('.seg-thumb', seg);
  const active = $('button[aria-pressed="true"]', seg);
  if (!thumb || !active) return;
  if (active.offsetTop > 6) {
    thumb.style.opacity = '0';
    return;
  }
  thumb.style.opacity = '1';
  thumb.style.width = active.offsetWidth + 'px';
  thumb.style.transform = `translateX(${active.offsetLeft}px)`;
}
function observeSeg(seg) {
  if (!seg) return;
  new ResizeObserver(() => syncSeg(seg)).observe(seg);
  requestAnimationFrame(() => syncSeg(seg));
}
if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(() => $$('.seg').forEach(syncSeg));
}

/* ---------- origin-aware tooltip with instant neighbor skip ---------- */
const tipEl = $('#tip');
let tipOpen = false, tipHideTimer = null;
function showTipAt(x, y, title, rows) {
  clearTimeout(tipHideTimer);
  tipEl.replaceChildren(
    h('div', { class: 'tt', text: title }),
    ...rows.map(r => h('div', { class: 'tr' }, h('span', { class: 'tk', text: r[0] }), h('strong', { text: r[1] })))
  );
  if (tipOpen) tipEl.setAttribute('data-instant', '');
  else tipEl.removeAttribute('data-instant');
  tipEl.classList.add('show');
  const w = tipEl.offsetWidth, hh = tipEl.offsetHeight;
  tipEl.style.left = Math.max(10, Math.min(x + 14, innerWidth - w - 10)) + 'px';
  tipEl.style.top = (y - hh - 14 < 10 ? y + 18 : y - hh - 14) + 'px';
  tipOpen = true;
}
function hideTip() {
  tipEl.classList.remove('show');
  tipHideTimer = setTimeout(() => { tipOpen = false; }, 160);
}
function tip(el, title, rows) {
  el.setAttribute('data-tipped', '');
  el.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') showTipAt(e.clientX, e.clientY, title, rows); });
  el.addEventListener('pointerleave', hideTip);
  el.addEventListener('focus', () => { const r = el.getBoundingClientRect(); showTipAt(r.left + r.width / 2, r.top, title, rows); });
  el.addEventListener('blur', hideTip);
}
addEventListener('scroll', hideTip, { passive: true });

function table(headers, rows, numFrom = 1) {
  return h('table', { class: 'tbl' },
    h('thead', {}, h('tr', {}, headers.map((t, i) => h('th', { class: i >= numFrom ? 'n' : null, scope: 'col', text: t })))),
    h('tbody', {}, rows.map(r => h('tr', {}, r.map((c, i) => h('td', { class: i >= numFrom ? 'n' : null, text: String(c) }))))));
}
function mount(host, fn) {
  let last = 0;
  const run = () => { const w = Math.round(host.clientWidth); if (w && w !== last) { last = w; fn(w); } };
  new ResizeObserver(run).observe(host); run();
}

/* ---------- accordions: smooth grid-height collapse ---------- */
const ACC = {};
function buildAccordion(el) {
  const id = el.id, kids = [...el.childNodes];
  const btn = h('button', { type: 'button', class: 'acc-btn', id: id + '-btn', 'aria-expanded': 'false', 'aria-controls': id + '-panel' },
    el.dataset.icon ? icon(el.dataset.icon) : null, h('span', { class: 'acc-t', text: el.dataset.title }),
    el.dataset.meta ? h('span', { class: 'acc-m', text: el.dataset.meta }) : null,
    (() => { const c = icon('i-chevron'); c.classList.add('chev'); return c; })());
  const body = h('div', { class: 'acc-body' }); body.append(...kids);
  const panel = h('div', { class: 'acc-panel', id: id + '-panel', role: 'region', 'aria-labelledby': id + '-btn' }, h('div', { class: 'acc-inner' }, body));
  panel.inert = true;
  el.replaceChildren(h('h3', { class: 'acc-h' }, btn), panel);
  const set = open => {
    if (open) el.setAttribute('data-open', ''); else el.removeAttribute('data-open');
    btn.setAttribute('aria-expanded', String(open)); panel.inert = !open;
  };
  btn.addEventListener('click', () => set(!el.hasAttribute('data-open')));
  ACC[id] = set;
}

/* ---------- reading level and theme ---------- */
function setLevel(l) {
  document.body.dataset.level = l;
  $$('.seg [data-level]').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.level === l)));
  syncSeg($('#level-seg'));
  showPanel(panelId, true);
  try { localStorage.setItem('lvl', l); } catch (e) {}
}
$$('.seg [data-level]').forEach(x => x.addEventListener('click', () => setLevel(x.dataset.level)));
observeSeg($('#level-seg'));

const themeBtn = $('#theme-btn');
const isDark = () => document.documentElement.dataset.theme ? document.documentElement.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
function syncThemeBtn() {
  const d = isDark();
  themeBtn.replaceChildren(icon(d ? 'i-sun' : 'i-moon'), h('span', { text: d ? 'Light theme' : 'Dark theme' }));
  themeBtn.setAttribute('aria-label', d ? 'Switch to light theme' : 'Switch to dark theme');
  const col = d ? '#080b10' : '#e7ecf1';
  const mL = $('#meta-theme-light'), mD = $('#meta-theme-dark');
  if (mL) mL.setAttribute('content', col);
  if (mD) mD.setAttribute('content', col);
}
themeBtn.addEventListener('click', () => {
  const next = isDark() ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem('theme', next); } catch (e) {}
  syncThemeBtn();
});
try { const t = localStorage.getItem('theme'); if (t) document.documentElement.dataset.theme = t; } catch (e) {}
syncThemeBtn();

/* ---------- overview ---------- */
(function hero() {
  const host = $('#hero-bars'), MAX = 0.6;
  const rows = [
    {
      k: 'AC', total: TOT.AC,
      eq: `Direct H2 (${f2(b('H2'))}) + Indirect H7 (${f2(b('H4'))} × ${f2(b('H5'))} = ${f2(b('H7'))})`,
      segs: [[b('H2'), 'var(--ac)', 'Direct'], [b('H7'), 'var(--uc)', 'Through user characteristics']]
    },
    {
      k: 'DL', total: TOT.DL,
      eq: `Direct H1 (${f2(b('H1'))}) + Indirect H6 (${f2(b('H3'))} × ${f2(b('H5'))} = ${f2(b('H6'))})`,
      segs: [[b('H1'), 'var(--dl)', 'Direct'], [b('H6'), 'var(--uc)', 'Through user characteristics']]
    }
  ];
  const delays = [[200, 290], [340, 395]]; // non-uniform wave
  rows.forEach((r, i) => {
    host.append(h('div', { class: 'hb-row' },
      h('span', { class: 'hb-name', style: '--c:' + CON[r.k].col }, h('i'), CON[r.k].name),
      h('span', { class: 'hb-val', style: '--d:' + delays[i][0] + 'ms', text: f2(r.total) }),
      h('span', { class: 'hb-eq d-only', text: r.eq }),
      h('div', { class: 'hb-track' }, r.segs.map(([v, c, name], j) => {
        const s = h('div', {
          class: 'hb-seg hit', tabindex: '0',
          style: '--c:' + c + ';--d:' + delays[i][j] + 'ms;width:' + (v / MAX * 100) + '%',
          'aria-label': CON[r.k].name + ', ' + name.toLowerCase() + ' ' + f2(v),
          text: v >= 0.14 ? f2(v) : ''
        });
        tip(s, CON[r.k].name, [[name, f2(v)], ['Total β', f2(r.total)]]);
        return s;
      }))));
  });
  host.append(h('div', { class: 'hb-axis' }, [0, .2, .4, .6].map(t => h('span', { style: 'left:' + (t / MAX * 100) + '%', text: t.toFixed(1) }))));
  host.append(h('div', { class: 'hb-legend' },
    h('span', { style: '--c:var(--ac)' }, h('i'), 'Adoption direct'),
    h('span', { style: '--c:var(--dl)' }, h('i'), 'Dependency direct'),
    h('span', { style: '--c:var(--uc)' }, h('i'), 'Via user characteristics')));
  host.append(h('p', { class: 'hb-ratio' },
    h('b', { text: (TOT.AC / TOT.DL).toFixed(1) + '× larger total effect' }),
    ' for adoption context than dependency—and ',
    h('b', { text: Math.round(b('H7') / TOT.AC * 100) + '%' }),
    ' of it runs through user characteristics.'));
  if (!reduce) { host.classList.add('enter'); setTimeout(() => host.classList.remove('enter'), 1400); }

  const S = D.structural;
  const maxVif = Math.max(...S.paths.filter(p => p.vif != null).map(p => p.vif));
  const maxHtmt = Math.max(...Object.values(D.measurement.htmt));
  const retPct = Math.round(D.source.valid_n / D.source.distributed * 100);
  const tel = [
    ['Valid Sample', String(N), '5 universities · ' + retPct + '% valid rate', `${D.source.distributed} sent · ${D.source.returned} returned · ${D.source.returned - N} screened`],
    ['Variance Explained', (S.r2.CD * 100).toFixed(1) + '%', 'R² = ' + f2(S.r2.CD) + ' on perceived decline', `UC R² = ${S.r2.UC.toFixed(3)} · Q² predict = ${f2(S.q2_predict.CD)}`],
    ['Model Fit (SRMR)', f2(S.srmr), 'Below 0.08 fit threshold', `Max VIF = ${f2(maxVif)} · HTMT max = ${f2(maxHtmt)}`],
    ['Bootstrap Resamples', S.bootstrap_samples.toLocaleString(), 'All 7 paths clear of zero', 'SmartPLS 4.0 · 90% CI · all p < .001']
  ];
  $('#telemetry').append(...tel.map(t => h('div', { class: 'tel-cell' },
    h('span', { class: 'tel-k', text: t[0] }),
    h('span', { class: 'tel-v', text: t[1] }),
    h('span', { class: 'tel-s', text: t[2] }),
    h('span', { class: 'tel-d d-only', text: t[3] }))));

  const glance = [
    ['var(--ink)', 'All seven predicted links held up', 'Every link the authors proposed was positive and clear of zero', '#connect', 'See the model'],
    ['var(--uc)', Math.round(b('H7') / TOT.AC * 100) + '% of the adoption link runs through one profile', 'Confidence with and preference for AI tools sits in the middle of the strongest route', '#routes', 'Compare the routes'],
    ['var(--ac)', 'A snapshot of how students feel', 'Self-reported answers from one survey show patterns. They cannot show that AI caused decline.', '#limits', 'Read the limits']];
  $('#glance').append(...glance.map(g => h('li', {}, h('a', { href: g[3], style: '--c:' + g[0] },
    h('span', { class: 'g-k' }, h('i'), g[1]),
    h('span', { class: 'g-v', text: g[2] }),
    h('span', { class: 'g-go' }, g[4], ' ', h('span', { 'aria-hidden': 'true', text: '→' }))))));
})();

/* ---------- who answered ---------- */
(function who() {
  const dims = [['university', 'University', true], ['faculty', 'Faculty', true], ['gender', 'Gender'], ['age', 'Age'], ['education_level', 'Education']];
  const tabs = $('#demo-tabs'), bars = $('#demo-bars'), tb = $('#demo-table');
  const rowsFor = key => { const d = dims.find(x => x[0] === key); const r = Object.entries(D.demographics[key]).map(([k, n]) => [k.replace('22-24', '22 to 24').replace('25-27', '25 to 27'), n]); if (d[2]) r.sort((a, c) => c[1] - a[1]); return r; };
  const maxN = Math.max(...dims.flatMap(d => Object.values(D.demographics[d[0]])));
  function draw(key) {
    const rows = rowsFor(key), dim = dims.find(d => d[0] === key);
    $$('button', tabs).forEach(x => x.setAttribute('aria-pressed', String(x.dataset.k === key)));
    syncSeg(tabs);
    const existing = $$('.hrow', bars);
    while (existing.length < rows.length) { const r = h('div', { class: 'hrow hit', tabindex: '0' }, h('div', { class: 'hl' }), h('div', { class: 'htrack' }, h('div', { class: 'hfill', style: 'transform:scaleX(0)' })), h('div', { class: 'hv' })); bars.append(r); existing.push(r); }
    existing.forEach((r, i) => {
      if (i >= rows.length) { r.remove(); return; }
      const [name, n] = rows[i], pct = n / N * 100;
      $('.hl', r).textContent = name;
      $('.hv', r).replaceChildren(h('b', { text: String(n) }), ' · ' + pc1(pct));
      r.setAttribute('aria-label', name + ': ' + n + ' students, ' + pc1(pct));
      requestAnimationFrame(() => { $('.hfill', r).style.transform = 'scaleX(' + (n / maxN) + ')'; });
      r._tip = [name, n, pct];
    });
    tb.replaceChildren(table([dim[1], 'Students', 'Share of 361'], rows.map(([k, n]) => [k, n, pc1(n / N * 100)])));
  }
  bars.addEventListener('pointermove', e => {
    const r = e.target.closest('.hrow');
    if (!r || !r._tip || e.pointerType !== 'mouse') return;
    showTipAt(e.clientX, e.clientY, r._tip[0], [['Students', String(r._tip[1])], ['Share of 361', pc1(r._tip[2])]]);
  });
  bars.addEventListener('pointerleave', hideTip);
  dims.forEach(d => tabs.append(h('button', { type: 'button', 'data-k': d[0], 'aria-pressed': 'false', text: d[1], onclick: () => draw(d[0]) })));
  draw('university');
  observeSeg(tabs);
})();

/* ---------- what they were asked ---------- */
(function asked() {
  const order = ['DL', 'AC', 'UC', 'CD'], R = D.measurement.reliability;
  $('#constructs').append(...order.map(k => h('div', { class: 'cgroup', style: '--c:' + CON[k].col },
    h('div', { class: 'cg-top' },
      h('h3', { text: CON[k].name }),
      h('span', { class: 'cg-stats d-only', text: `α = ${f2(R[k].alpha)} · AVE ${f2(R[k].AVE)}` })),
    h('p', { class: 'cg-sub', text: CON[k].gloss }),
    h('ol', {}, D.measurement.items.filter(i => i.construct === k).map(i => h('li', { id: 'q-' + i.item },
      h('span', { class: 'qcode', text: i.item }),
      h('span', {}, '“' + i.text + '”', h('br', { class: 'd-only' }), h('span', { class: 'load d-only', text: 'Loading λ = ' + f2(i.loading) }))))))));
})();

(function measurement() {
  const host = $('#loads'), LO = .5, HI = 1, pos = v => (v - LO) / (HI - LO) * 100;
  ['DL', 'AC', 'UC', 'CD'].forEach(k => {
    host.append(h('div', { class: 'fgroup', text: CON[k].name }));
    D.measurement.items.filter(i => i.construct === k).forEach(i => {
      const row = h('div', { class: 'lrow hit', tabindex: '0', 'aria-label': i.item + ' loading ' + f2(i.loading) },
        h('div', { class: 'll' }, h('b', { text: i.item }), i.text),
        h('div', { class: 'lplot' }, h('div', { class: 'lbar' }), h('div', { class: 'lthr', style: 'left:' + pos(.7) + '%' }), h('div', { class: 'ld', style: '--c:' + CON[k].col + ';left:' + pos(i.loading) + '%' })),
        h('div', { class: 'lv', text: f2(i.loading) }));
      tip(row, i.item, [['Loading λ', f2(i.loading)], ['Cutoff', '0.70']]);
      host.append(row);
    });
  });
  host.append(h('div', { class: 'lrow' }, h('div'), h('div', { class: 'lplot' }, [.5, .6, .7, .8, .9, 1].map(t => h('span', { class: 'lthr-l', style: 'left:' + pos(t) + '%;top:2px', text: t.toFixed(1) }))), h('div')));
  const R = D.measurement.reliability, ord = ['DL', 'AC', 'UC', 'CD'];
  $('#rel').append(table(['Idea', 'Alpha', 'Rho A', 'Rho C', 'AVE'], ord.map(k => [CON[k].name, f2(R[k].alpha), f2(R[k].rho_a), f2(R[k].rho_c), f2(R[k].AVE)])));
  const H = D.measurement.htmt, get = (a, c) => H[a + '-' + c] ?? H[c + '-' + a];
  const ramp = ['#cde2fb', '#b7d3f6', '#9ec5f4', '#86b6ef', '#6da7ec', '#5598e7', '#3987e5', '#2a78d6', '#256abf', '#1c5cab', '#184f95', '#104281', '#0d366b'];
  const hm = $('#htmt'), cols = ['DL', 'AC', 'UC'];
  hm.append(h('div'), ...cols.map(k => h('div', { class: 'hl', role: 'columnheader', text: k })));
  ['AC', 'UC', 'CD'].forEach(r => {
    hm.append(h('div', { class: 'hl', role: 'rowheader', text: r }));
    cols.forEach(c => {
      if (ord.indexOf(c) >= ord.indexOf(r)) { hm.append(h('div', { 'aria-hidden': 'true' })); return; }
      const v = get(r, c), idx = Math.max(0, Math.min(12, Math.floor((v - .2) / .8 * 13)));
      const cell = h('div', { class: 'hc hit' + (r === 'UC' && c === 'AC' ? ' ring' : ''), role: 'cell', tabindex: '0', style: 'background:' + ramp[idx] + ';color:' + (idx >= 6 ? '#fff' : '#16202a'), text: f2(v), 'aria-label': CON[r].name + ' with ' + CON[c].name + ', HTMT ' + f2(v) });
      tip(cell, CON[r].name + ' and ' + CON[c].name, [['HTMT', f2(v)], ['Limit', '0.90']]);
      hm.append(cell);
    });
  });
  const S = D.structural;
  $('#fit').append(table(['Measure', 'User characteristics', 'Perceived decline'], [
    ['R², variance explained', S.r2.UC.toFixed(3), f2(S.r2.CD)], ['Q² predict', f2(S.q2_predict.UC), f2(S.q2_predict.CD)], ['SRMR, whole model', f2(S.srmr), '—']]));
})();

/* ---------- how the ideas connect ---------- */
let panelId = 'H7', selIds = ['H4', 'H5'], swapTimer = null;
function showPanel(id, animate = false) {
  panelId = id;
  const el = $('#panel'); if (!el) return;
  const render = () => {
    const p = P[id];
    if (!p) {
      const c = CON[id], r = D.measurement.reliability[id];
      const head = h('h3', {}, ideaSpan(id), c.r2 ? h('span', { class: 'badge accent', text: c.r2 }) : null);
      el.replaceChildren(head, h('p', { text: c.gloss }),
        h('p', { class: 'stat d-only', text: D.measurement.items.filter(i => i.construct === id).length + ' statements · α = ' + f2(r.alpha) + ' · ρc = ' + f2(r.rho_c) + ' · AVE = ' + f2(r.AVE) }));
      return;
    }
    const head = h('h3', {}, pathEl(p), h('span', { class: 'badge', text: 'β = ' + f2(p.b) }));
    if (p.f2 != null) head.append(h('span', { class: 'badge accent d-only', text: SZ(p.f2) + ' effect (f² = ' + f2(p.f2) + ')' }));
    el.replaceChildren(head, h('p', { text: PLAIN[id] }),
      h('p', { class: 'stat d-only', text: 'SD ' + f2(p.sd) + ' · t = ' + p.t + ' · p < 0.001 · 90% CI [' + f2(p.lo) + ', ' + f2(p.hi) + ']' + (p.vif != null ? ' · VIF ' + f2(p.vif) : '') }));
  };
  clearTimeout(swapTimer);
  if (animate && !reduce) {
    el.classList.add('swapping');
    swapTimer = setTimeout(() => { render(); el.classList.remove('swapping'); }, 105);
  } else {
    el.classList.remove('swapping');
    render();
  }
}
function setSel(ids, panel, animate = true) {
  selIds = ids;
  $$('#model-host .link').forEach(g => {
    const isAct = ids.length === 0 || ids.includes(g.dataset.id);
    g.classList.toggle('dim', !isAct);
    g.classList.toggle('active', ids.length > 0 && isAct);
  });
  const route = ids.length === 0 ? 'all' : ids.join() === 'H3,H5' ? 'dl' : ids.join() === 'H4,H5' ? 'ac' : '';
  $$('[data-route]').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.route === route)));
  showPanel(panel, animate);
}
$$('[data-route]').forEach(x => x.addEventListener('click', () => {
  const r = x.dataset.route;
  if (r === 'all') setSel([], 'H4');
  if (r === 'dl') setSel(['H3', 'H5'], 'H6');
  if (r === 'ac') setSel(['H4', 'H5'], 'H7');
}));

function drawModel(host, W) {
  const innerW = Math.max(280, W - 40);
  const narrow = innerW < 540, nh = 68, H = narrow ? 430 : 380;
  let nodes, d;
  if (!narrow) {
    const nw = Math.max(144, Math.min(182, innerW * .21));
    nodes = { DL: { x: 6, y: 36 }, AC: { x: 6, y: 274 }, UC: { x: (innerW - nw) / 2, y: 156 }, CD: { x: innerW - nw - 6, y: 156 } };
    Object.values(nodes).forEach(n => { n.w = nw; n.h = nh; });
    const uc = nodes.UC, cd = nodes.CD, cy = uc.y + nh / 2;
    d = {
      H3: `M${nodes.DL.x + nw},${nodes.DL.y + 44} C${nodes.DL.x + nw + (uc.x - nodes.DL.x - nw) * .55},${nodes.DL.y + 44} ${uc.x - 42},${uc.y + 18} ${uc.x},${uc.y + 18}`,
      H4: `M${nodes.AC.x + nw},${nodes.AC.y + 24} C${nodes.AC.x + nw + (uc.x - nodes.AC.x - nw) * .55},${nodes.AC.y + 24} ${uc.x - 42},${uc.y + 50} ${uc.x},${uc.y + 50}`,
      H5: `M${uc.x + nw},${cy} L${cd.x},${cy}`,
      H1: `M${nodes.DL.x + nw},${nodes.DL.y + 18} C${innerW * .48},-10 ${cd.x + nw / 2},22 ${cd.x + nw / 2},${cd.y}`,
      H2: `M${nodes.AC.x + nw},${nodes.AC.y + nh - 18} C${innerW * .48},${H + 10} ${cd.x + nw / 2},${H - 58} ${cd.x + nw / 2},${cd.y + nh}`
    };
  } else {
    const m = 20, nw = Math.floor((innerW - 2 * m - 14) / 2), uw = nw + 26;
    nodes = { DL: { x: m, y: 0, w: nw, h: nh }, AC: { x: innerW - m - nw, y: 0, w: nw, h: nh }, UC: { x: (innerW - uw) / 2, y: 182, w: uw, h: nh }, CD: { x: (innerW - uw) / 2, y: 362, w: uw, h: nh } };
    const uc = nodes.UC, cd = nodes.CD;
    d = {
      H3: `M${m + nw / 2},${nh} C${m + nw / 2},${nh + 60} ${uc.x + uw * .3},${uc.y - 60} ${uc.x + uw * .3},${uc.y}`,
      H4: `M${innerW - m - nw / 2},${nh} C${innerW - m - nw / 2},${nh + 60} ${uc.x + uw * .7},${uc.y - 60} ${uc.x + uw * .7},${uc.y}`,
      H5: `M${innerW / 2},${uc.y + nh} L${innerW / 2},${cd.y}`,
      H1: `M${m},${nh / 2} C8,${nh / 2 + 60} 8,${cd.y + nh / 2 - 60} ${cd.x},${cd.y + nh / 2}`,
      H2: `M${innerW - m},${nh / 2} C${innerW - 8},${nh / 2 + 60} ${innerW - 8},${cd.y + nh / 2 - 60} ${cd.x + uw},${cd.y + nh / 2}`
    };
  }
  const svg = sv('svg', { class: 'model-svg', viewBox: `-4 -16 ${innerW + 8} ${H + 32}`, height: H + 32, role: 'group', 'aria-label': 'Path model: five direct links between four ideas' });
  const linkG = sv('g'), nodeG = sv('g'); svg.append(linkG, nodeG); host.replaceChildren(svg);
  ['H4', 'H3', 'H5', 'H1', 'H2'].forEach(id => {
    const p = P[id], col = CON[p.from].col, sw = 3.2 + p.b * 12;
    const path = sv('path', { d: d[id], fill: 'none', stroke: col, 'stroke-width': sw, 'stroke-linecap': 'round', class: 'vis' });
    const pulse = sv('path', { d: d[id], class: 'pulse' });
    const g = sv('g', { class: 'link', 'data-id': id, tabindex: 0, role: 'button', 'aria-label': pathLabel(p) + ', beta ' + f2(p.b) });
    g.append(sv('path', { d: d[id], fill: 'none', stroke: 'transparent', 'stroke-width': Math.max(26, sw + 14) }), path, pulse);
    linkG.append(g);
    const L = path.getTotalLength(), hl = Math.max(15, sw * 2.1);
    path.setAttribute('stroke-dasharray', `${L - hl} ${L}`);
    const a = path.getPointAtLength(L - hl), t = path.getPointAtLength(L), ang = Math.atan2(t.y - a.y, t.x - a.x), hw = Math.max(sw * .9, 8.5);
    const nx = -Math.sin(ang) * hw, ny = Math.cos(ang) * hw;
    g.append(sv('polygon', { points: `${t.x},${t.y} ${a.x + nx},${a.y + ny} ${a.x - nx},${a.y - ny}`, fill: col }));
    const mid = path.getPointAtLength(L * .5), dy = id === 'H5' && !narrow ? -25 : 0, dx = id === 'H5' && narrow ? 40 : 0;
    g.append(sv('g', { class: 'chiplbl', transform: `translate(${mid.x + dx},${mid.y + dy})` }, sv('rect', { x: -26, y: -12.5, width: 52, height: 25, rx: 12.5, stroke: col }), sv('text', { 'text-anchor': 'middle', y: 4.5 }, f2(p.b))));
    const act = () => setSel([id], id);
    g.addEventListener('click', act); g.addEventListener('focus', act);
    g.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') act(); });
    g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); } });
  });
  Object.entries(nodes).forEach(([k, n]) => {
    const g = sv('g', { class: 'node' + (k === 'CD' ? ' cd' : ''), tabindex: 0, role: 'button', 'aria-label': CON[k].name });
    g.append(sv('rect', { x: n.x, y: n.y, width: n.w, height: n.h, rx: 13, fill: k === 'CD' ? 'var(--cd)' : 'var(--surface)', stroke: CON[k].col }));
    const label = k === 'CD' ? 'Perceived decline' : CON[k].name;
    const maxc = Math.max(9, Math.floor((n.w - 18) / 7.2)), lines = [''];
    label.split(' ').forEach(w => { const cur = lines[lines.length - 1]; if ((cur + ' ' + w).trim().length <= maxc) lines[lines.length - 1] = (cur + ' ' + w).trim(); else lines.push(w); });
    const hasSub = Boolean(CON[k].r2);
    const y0 = n.y + (hasSub ? (lines.length > 1 ? 23 : 30) : (n.h / 2 - (lines.length - 1) * 8.5 + 5));
    lines.forEach((ln, i) => g.append(sv('text', { x: n.x + n.w / 2, y: y0 + i * 16, 'text-anchor': 'middle' }, ln)));
    if (hasSub) g.append(sv('text', { x: n.x + n.w / 2, y: n.y + n.h - 14, 'text-anchor': 'middle', class: 'r2-sub' }, CON[k].r2));
    const act = () => showPanel(k, true);
    g.addEventListener('click', act); g.addEventListener('focus', act);
    g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); } });
    nodeG.append(g);
  });
  setSel(selIds, panelId, false);
}
mount($('#model-host'), w => drawModel($('#model-host'), w));

/* ---------- two routes ---------- */
(function routes() {
  const rows = [{ k: 'AC', direct: b('H2'), via: b('H7'), total: TOT.AC }, { k: 'DL', direct: b('H1'), via: b('H6'), total: TOT.DL }], MAX = .6;
  $('#dec-legend').append(
    h('span', { style: '--c:var(--ac)' }, h('i'), 'Adoption context, direct'),
    h('span', { style: '--c:var(--dl)' }, h('i'), 'Dependency, direct'),
    h('span', { style: '--c:var(--uc)' }, h('i'), 'Through user characteristics'));
  $('#dec').append(...rows.map(r => {
    const mk = (v, c, name) => { const s = h('div', { class: 'seg-b hit', tabindex: '0', style: '--c:' + c + ';width:' + (v / MAX * 100) + '%', 'aria-label': CON[r.k].name + ', ' + name + ' ' + f2(v), text: f2(v) }); tip(s, CON[r.k].name, [[name, f2(v)], ['Share of total', Math.round(v / r.total * 100) + '%']]); return s; };
    return h('div', { class: 'dec-row' }, h('div', { class: 'dec-name', text: CON[r.k].name }),
      h('div', {}, h('div', { class: 'dec-bar' }, mk(r.direct, CON[r.k].col, 'Direct'), mk(r.via, 'var(--uc)', 'Through user characteristics')),
        h('p', { class: 'dec-cap' }, 'Total ', h('strong', { class: 'mono', text: f2(r.total) }), ', derived · ' + Math.round(r.via / r.total * 100) + '% runs through user characteristics.')));
  }));
  $('#dec-call').append(
    h('div', { style: '--c:var(--ac)' }, h('b', { text: Math.round(b('H7') / TOT.AC * 100) + '%' }), h('span', { text: 'of adoption context’s total link runs through user characteristics.' })),
    h('div', { style: '--c:var(--dl)' }, h('b', { text: Math.round(b('H6') / TOT.DL * 100) + '%' }), h('span', { text: 'of dependency’s total link runs through user characteristics.' })));
  $('#dec-table').append(table(['Idea', 'Direct β', 'Through user characteristics β', 'Total, derived'], rows.map(r => [CON[r.k].name, f2(r.direct), f2(r.via), f2(r.total)])));
})();

/* ---------- how certain ---------- */
(function forest() {
  const MAXX = .8, tk = [0, .2, .4, .6, .8];
  $('#f-legend').append(
    h('span', { style: '--c:var(--dl)' }, h('i'), 'From dependency'), h('span', { style: '--c:var(--ac)' }, h('i'), 'From adoption context'), h('span', { style: '--c:var(--uc)' }, h('i'), 'From user characteristics'));
  const host = $('#forest');
  host.append(h('div', { class: 'frow head' }, h('div', { text: 'Structural Path' }), h('div', { class: 'fax' }, tk.map(t => h('span', { style: 'left:' + (t / MAXX * 100) + '%', text: t.toFixed(1) }))), h('div', { style: 'text-align:right', text: 'β · 90% CI' })));
  [['Direct links', ['H4', 'H5', 'H2', 'H1', 'H3']], ['Routes through user characteristics (diamonds)', ['H7', 'H6']]].forEach(([gname, ids]) => {
    host.append(h('div', { class: 'fgroup', text: gname }));
    ids.forEach(id => {
      const p = P[id], col = CON[p.from].col;
      const row = h('div', { class: 'frow hit', tabindex: '0', 'aria-label': pathLabel(p) + ', beta ' + f2(p.b) + ', 90 percent range ' + f2(p.lo) + ' to ' + f2(p.hi) },
        h('div', { class: 'fl', text: pathLabel(p) }),
        h('div', { class: 'fplot' }, tk.map(t => h('div', { class: 'fgrid' + (t === 0 ? ' zero' : ''), style: 'left:' + (t / MAXX * 100) + '%' })),
          h('div', { class: 'fci', style: '--c:' + col + ';left:' + (p.lo / MAXX * 100) + '%;width:' + ((p.hi - p.lo) / MAXX * 100) + '%' }),
          h('div', { class: 'fdot' + (p.type === 'indirect' ? ' dia' : ''), style: '--c:' + col + ';left:' + (p.b / MAXX * 100) + '%' })),
        h('div', { class: 'fv' },
          h('b', { text: f2(p.b) }), ' [' + f2(p.lo) + ', ' + f2(p.hi) + ']',
          h('span', { class: 'f-det d-only', text: 't = ' + p.t + (p.f2 != null ? ' · f² = ' + f2(p.f2) : '') })));
      tip(row, pathLabel(p), [['β', f2(p.b)], ['90% range', f2(p.lo) + ' to ' + f2(p.hi)], ['t-stat', String(p.t)]]);
      host.append(row);
    });
  });
  $('#f-table').append(table(['Link', 'β', 'SD', 't', '90% low', '90% high', 'f²'], Object.values(P).map(p => [pathLabel(p), f2(p.b), f2(p.sd), p.t, f2(p.lo), f2(p.hi), p.f2 != null ? f2(p.f2) : '—'])));
})();

/* ---------- try the model ---------- */
(function scenario() {
  const DOM = 1.8, ticks = [-1.5, -1, -.5, 0, .5, 1, 1.5];
  $('#sc-legend').append(h('span', { style: '--c:var(--dl)' }, h('i'), 'Dependency level'), h('span', { style: '--c:var(--ac)' }, h('i'), 'Adoption context'), h('span', { style: '--c:var(--uc)' }, h('i'), 'Through user characteristics'));
  const rowUC = h('div', { class: 'dtrack' }, h('div', { class: 'dzero' })), rowCD = h('div', { class: 'dtrack' }, h('div', { class: 'dzero' }));
  const lUC = h('div', { class: 'dlabel' }), lCD = h('div', { class: 'dlabel' });
  $('#sc-chart').append(h('div', { class: 'drow' }, lUC, rowUC), h('div', { class: 'drow' }, lCD, rowCD),
    h('div', { class: 'daxis' }, h('div'), h('div', { class: 'dticks' }, ticks.map(t => h('span', { style: 'left:' + (50 + t / DOM * 50) + '%', text: t === 0 ? '0' : sgn(t, 1) })))));
  const segs = new Map();
  function layout(track, list, dim) {
    let pos = 0, neg = 0; const tw = track.clientWidth;
    list.forEach(s => {
      const key = track.className + s.key + (track === rowUC ? 'u' : 'c');
      let el = segs.get(key);
      if (!el) { el = h('div', { class: 'dseg hit', tabindex: '0' }); track.append(el); segs.set(key, el); }
      const start = s.v >= 0 ? pos : neg + s.v; if (s.v >= 0) pos += s.v; else neg += s.v;
      const wpx = Math.abs(s.v) / DOM * tw / 2;
      el.style.setProperty('--c', s.c);
      el.style.left = (50 + start / DOM * 50) + '%';
      el.style.width = (Math.abs(s.v) / DOM * 50) + '%';
      el.style.opacity = Math.abs(s.v) < .0005 ? '0' : dim ? '0.26' : '1';
      el.textContent = wpx > 44 ? sgn(s.v) : '';
      el.setAttribute('aria-label', s.name + ' ' + sgn(s.v) + ' SD');
      el._t = [s.name, sgn(s.v) + ' SD', s.calc];
    });
  }
  $('#sc-chart').addEventListener('pointermove', e => {
    const el = e.target.closest('.dseg');
    if (!el || !el._t || e.pointerType !== 'mouse') { if (!el) hideTip(); return; }
    showTipAt(e.clientX, e.clientY, el._t[0], [['Contribution', el._t[1]], ['Link × setting', el._t[2]]]);
  });
  $('#sc-chart').addEventListener('pointerleave', hideTip);
  function update() {
    const dl = +$('#sl-dl').value, ac = +$('#sl-ac').value, hold = $('#sc-hold').checked;
    const lab = v => Math.abs(v) < .05 ? '0.0 SD' : sgn(v, 1) + ' SD';
    $('#v-dl').textContent = lab(dl); $('#v-ac').textContent = lab(ac);
    const ucDL = b('H3') * dl, ucAC = b('H4') * ac, uc = hold ? 0 : ucDL + ucAC;
    const cdDL = b('H1') * dl, cdAC = b('H2') * ac, cdUC = b('H5') * uc, cd = cdDL + cdAC + cdUC;
    layout(rowUC, [{ key: 'dl', v: ucDL, c: 'var(--dl)', name: 'Dependency → user characteristics', calc: f2(b('H3')) + ' × ' + sgn(dl, 1) },
      { key: 'ac', v: ucAC, c: 'var(--ac)', name: 'Adoption context → user characteristics', calc: f2(b('H4')) + ' × ' + sgn(ac, 1) }], hold);
    layout(rowCD, [{ key: 'dl', v: cdDL, c: 'var(--dl)', name: 'Dependency, direct', calc: f2(b('H1')) + ' × ' + sgn(dl, 1) },
      { key: 'ac', v: cdAC, c: 'var(--ac)', name: 'Adoption context, direct', calc: f2(b('H2')) + ' × ' + sgn(ac, 1) },
      { key: 'uc', v: cdUC, c: 'var(--uc)', name: 'Through user characteristics', calc: f2(b('H5')) + ' × ' + sgn(uc) }], false);
    lUC.replaceChildren('User characteristics', h('b', { text: hold ? 'Held at 0.00' : sgn(ucDL + ucAC) + ' SD' }));
    lCD.replaceChildren('Perceived decline', h('b', { text: sgn(cd) + ' SD' }));
    const who = (v, n) => Math.abs(v) < .05 ? 'average on ' + n : sgn(v, 1) + ' SD on ' + n;
    const summary = 'A student ' + who(dl, 'dependency') + ' and ' + who(ac, 'adoption context') + (hold ? ', with user characteristics held at average,' : '') + ' sits ' + (Math.abs(cd) < .005 ? 'at the average' : f2(Math.abs(cd)) + ' SD ' + (cd > 0 ? 'above' : 'below') + ' average') + ' on perceived decline.';
    const eq = `CD = ${f2(b('H1'))}(${sgn(dl, 1)}) + ${f2(b('H2'))}(${sgn(ac, 1)}) + ${f2(b('H5'))}(${sgn(uc)}) = ${sgn(cd)} SD`;
    $('#sc-text').replaceChildren(summary, h('span', { class: 'formula-line d-only', text: eq }));
    $$('#presets .chip').forEach(c => c.setAttribute('aria-pressed', String(+c.dataset.dl === dl && +c.dataset.ac === ac)));
  }
  const presets = [['Average student', 0, 0], ['High on both', 1, 1], ['Low on both', -1, -1], ['Routine AI, light reliance', -1, 1.5], ['Heavy reliance, not routine', 1.5, -1]];
  $('#presets').append(...presets.map(p => h('button', { type: 'button', class: 'chip', 'data-dl': p[1], 'data-ac': p[2], text: p[0], onclick: () => { $('#sl-dl').value = p[1]; $('#sl-ac').value = p[2]; update(); } })));
  ['#sl-dl', '#sl-ac', '#sc-hold'].forEach(s => $(s).addEventListener('input', update));
  mount($('#sc-chart'), update);
})();

(function rate() {
  const srv = $('#srv');
  ['DL', 'AC', 'UC', 'CD'].forEach(k => {
    const its = D.measurement.items.filter(i => i.construct === k), answers = {}, res = h('p', { class: 'sres' });
    const upd = () => { const v = Object.values(answers); res.replaceChildren(...(v.length ? ['Your average: ', h('b', { text: (v.reduce((a, c) => a + c, 0) / v.length).toFixed(1) + ' of 5' }), ' · ' + v.length + ' of ' + its.length + ' answered'] : ['Answer any statement to see your average.'])); };
    const grp = h('div', { class: 'sgrp', style: '--c:' + CON[k].col }, h('h4', { text: CON[k].name }));
    its.forEach(i => {
      const btns = [1, 2, 3, 4, 5].map(n => h('button', { type: 'button', role: 'radio', 'aria-checked': 'false', 'aria-label': n + ' of 5', text: n,
        onclick: () => { answers[i.item] = n; btns.forEach((x, j) => x.setAttribute('aria-checked', String(j + 1 === n))); upd(); } }));
      grp.append(h('div', { class: 'sq' }, h('span', { text: i.text }), h('div', { class: 'rate', role: 'radiogroup', 'aria-label': i.item + ': ' + i.text }, btns)));
    });
    upd(); grp.append(res); srv.append(grp);
  });
})();

/* ---------- limits and checks ---------- */
const LIMITS = [
  ['It measures a feeling, not a test', 'Cognitive decline here means a student’s own sense that thinking and memory have weakened. No memory or reasoning test was given, and the paper is clear that it does not mean dementia or any clinical condition.'],
  ['One snapshot in time', 'Everyone answered once, so the study shows which things go together, not which came first. A student who already feels forgetful might lean on AI more, and the reverse.'],
  ['A convenience sample', 'Students from five universities in Bangladesh, about 77% undergraduates, reached through personal and university contacts. The results cannot speak for “future generations” or students elsewhere.'],
  ['One questionnaire for everything', 'Reliance, routine, confidence and decline were all self-reported at the same moment. The authors tested for a common-method effect and found none that worried them, but shared wording can still pull answers together.']];
const CHECKS = [
  ['Which way the profile score points', 'The user characteristics statements are about confidence in and preference for AI tools. Their link to perceived decline is positive, so more confident, AI-preferring students reported more decline. The paper’s discussion says students with lower self-efficacy look most at risk, which reads the other way.'],
  ['Fully or partly mediated?', 'The abstract says user characteristics fully mediate the adoption context route. The direct adoption link to decline (β = 0.22) is also significant, which points to partial mediation.'],
  ['Two ideas that may blur together', 'Adoption context and user characteristics correlate at 0.76, with an HTMT of 0.88. The table note says all HTMT values are under 0.85, but this one is above it. It still passes the 0.90 cutoff.'],
  ['Similar statements in different groups', 'Our reading, not the paper’s: some statements sound alike across groups. “I search for answers in AI instead of trying to remember them” sits in the decline group, while “I avoid doing tasks that AI can do for me” sits in dependency. Overlap like this can inflate links.']];
$('#limits-list').append(...LIMITS.map(l => h('li', {}, h('h3', { text: l[0] }), h('p', { text: l[1] }))));
CHECKS.forEach((c, i) => { const el = h('div', { class: 'acc', id: 'acc-check-' + (i + 1), 'data-title': c[0] }, h('p', { text: c[1] })); $('#checks').append(el); });

/* ---------- sources and glossary ---------- */
const GLOSS = [
  ['Standardized coefficient (β)', 'The strength of a link in standard-deviation units. A β of 0.50 means one SD higher on the source goes with half an SD higher on the target, other links held constant.'],
  ['Standard deviation (SD)', 'A typical distance from the average on a scale. Used here so different scales can be compared.'],
  ['Mediation', 'When part of one idea’s link with an outcome travels through a third idea. Here, user characteristics sit in the middle.'],
  ['90% range (confidence interval)', 'The span the estimate would likely fall in across repeated samples, built here from 5,000 resamples.'],
  ['R²', 'The share of differences in an outcome that the model accounts for. 0.56 means 56%.'],
  ['Q² predict', 'How well the model predicts cases it did not see. Above zero means it has predictive value.'],
  ['Loading', 'How closely one statement tracks the idea it belongs to. Above 0.70 is the usual target.'],
  ['AVE', 'Average variance extracted: how much of the statements’ variation their idea explains. Above 0.50 is the usual target.'],
  ['HTMT', 'Heterotrait-monotrait ratio: a check that two ideas are distinct. Under 0.90 is usually accepted.'],
  ['PLS-SEM', 'Partial least squares structural equation modeling, the method the authors used to estimate all links at once.']];
$('#glossary').append(...GLOSS.flatMap((g, i) => [h('dt', { id: 'g-' + i, text: g[0] }), h('dd', { text: g[1] })]));
(function sources() {
  const s = D.source;
  $('#cite').append(h('b', { text: s.authors.join(', ') }), '. ', s.title, '. ', h('i', { text: s.journal }), '. ', h('a', { href: 'https://doi.org/' + s.doi, target: '_blank', rel: 'noopener', text: 'doi.org/' + s.doi }));
  const json = JSON.stringify(D, null, 1);
  $('#copy-json').addEventListener('click', async () => {
    const box = $('#json-box'), msg = $('#copy-msg');
    try { await navigator.clipboard.writeText(json); msg.textContent = 'Copied to your clipboard'; }
    catch (e) { box.hidden = false; box.value = json; box.focus(); box.select(); msg.textContent = 'Copy from the box below'; }
  });
})();

$$('.acc[data-title]').forEach(buildAccordion);

/* ---------- navigation: drawer, reading progress, sliding nav pill, scrollspy ---------- */
const sidebar = $('#sidebar'), scrim = $('#scrim'), openBtn = $('#open-nav');
const mobile = () => matchMedia('(max-width: 1023px)').matches;
function openNav(focusSearch) {
  sidebar.classList.add('open'); scrim.hidden = false; requestAnimationFrame(() => scrim.classList.add('on'));
  openBtn.setAttribute('aria-expanded', 'true'); document.body.style.overflow = 'hidden';
  setTimeout(() => (focusSearch ? $('#search') : $('#close-nav')).focus(), 60);
}
function closeNav(returnFocus) {
  if (!sidebar.classList.contains('open')) return;
  sidebar.classList.remove('open'); scrim.classList.remove('on'); setTimeout(() => { scrim.hidden = true; }, 240);
  openBtn.setAttribute('aria-expanded', 'false'); document.body.style.overflow = '';
  if (returnFocus) openBtn.focus();
}
openBtn.addEventListener('click', () => openNav(false));
$('#open-search').addEventListener('click', () => openNav(true));
$('#close-nav').addEventListener('click', () => closeNav(true));
scrim.addEventListener('click', () => closeNav(true));
addEventListener('keydown', e => { if (e.key === 'Escape' && sidebar.classList.contains('open') && document.activeElement !== $('#search')) closeNav(true); });

function jump(targetId, accId, flashEl) {
  if (accId && ACC[accId]) ACC[accId](true);
  const el = flashEl || document.getElementById(targetId);
  if (!el) return;
  closeNav(false);
  const go = () => {
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: flashEl ? 'center' : 'start' });
    if (flashEl) { el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); }
    history.replaceState(null, '', '#' + (accId || targetId));
  };
  accId ? setTimeout(go, 280) : go();
}
$$('.nav a, .side-foot a').forEach(a => a.addEventListener('click', e => {
  e.preventDefault();
  const id = a.getAttribute('href').slice(1), acc = a.dataset.open;
  jump(id, acc, acc ? document.getElementById(acc) : null);
}));

/* Reading progress rail */
const progressFill = $('#progress-fill');
function updateProgress() {
  const max = document.documentElement.scrollHeight - innerHeight;
  progressFill.style.transform = `scaleX(${max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0})`;
}
addEventListener('scroll', updateProgress, { passive: true });
addEventListener('resize', updateProgress, { passive: true });
updateProgress();

/* Sliding sidebar active indicator */
const navPill = $('#nav-pill');
function syncNavPill() {
  const cur = $('#side-nav a[aria-current="true"]');
  if (!cur || !navPill) return;
  navPill.style.opacity = '1';
  navPill.style.transform = `translateY(${cur.offsetTop + (cur.offsetHeight - 22) / 2}px)`;
}
requestAnimationFrame(syncNavPill);

const spyLinks = $$('[data-spy]');
const spyIO = new IntersectionObserver(es => {
  es.forEach(e => {
    if (!e.isIntersecting) return;
    spyLinks.forEach(a => { if (a.dataset.spy === e.target.id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    syncNavPill();
  });
}, { rootMargin: '-22% 0px -65% 0px' });
spyLinks.forEach(a => { const s = document.getElementById(a.dataset.spy); if (s) spyIO.observe(s); });

/* Once-only subtle scroll reveal */
const revIO = new IntersectionObserver(es => {
  es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); revIO.unobserve(e.target); } });
}, { threshold: 0.06 });
$$('.reveal').forEach(el => revIO.observe(el));

/* ---------- search ---------- */
const INDEX = [];
const add = (title, group, text, target, acc, flash) => INDEX.push({ title, group, text: (title + ' ' + text).toLowerCase(), target, acc, flash });
add('Overview', 'Section', 'summary headline totals routine reliance', 'overview');
add('Who answered', 'Method', 'sample respondents demographics university faculty gender age education 361 convenience', 'who');
add('What they were asked', 'Method', 'questionnaire statements likert scale items bangla', 'asked');
add('Measurement quality', 'Method', 'loadings reliability alpha composite ave htmt fit validity srmr r2 q2', 'acc-measure', 'acc-measure', true);
add('How the ideas connect', 'Findings', 'path model arrows links hypotheses beta', 'connect');
add('Two routes', 'Findings', 'mediation indirect direct total adoption dependency split', 'routes');
add('How certain', 'Findings', 'confidence interval range bootstrap significance forest', 'certainty');
add('Try the model', 'Explore', 'sliders calculator scenario standard deviation', 'explore');
add('Rate yourself', 'Explore', 'self test answer statements average', 'acc-rate', 'acc-rate', true);
add('Limits and checks', 'Context', 'limitations caveats causation sample self-report', 'limits');
add('Sources and data', 'Context', 'citation doi authors json download data', 'sources');
Object.entries(CON).forEach(([k, c]) => add(c.name, 'Idea', c.gloss, 'asked'));
D.measurement.items.forEach(i => add('“' + i.text + '”', 'Statement ' + i.item + ', ' + CON[i.construct].name, i.item, 'q-' + i.item, null, true));
LIMITS.forEach(l => add(l[0], 'Limit', l[1], 'limits'));
CHECKS.forEach((c, i) => add(c[0], 'Detail to verify', c[1], 'acc-check-' + (i + 1), 'acc-check-' + (i + 1), true));
GLOSS.forEach((g, i) => add(g[0], 'Glossary', g[1], 'g-' + i, 'acc-glossary', true));

const sIn = $('#search'), sOut = $('#search-results');
let results = [], active = -1;
function mark(text, terms) {
  const frag = document.createDocumentFragment(); const lower = text.toLowerCase(); let i = 0;
  const hits = [];
  terms.forEach(t => { let p = lower.indexOf(t); while (p > -1) { hits.push([p, p + t.length]); p = lower.indexOf(t, p + t.length); } });
  hits.sort((a, c) => a[0] - c[0]);
  hits.forEach(([s, e]) => { if (s < i) return; frag.append(text.slice(i, s), h('mark', { text: text.slice(s, e) })); i = e; });
  frag.append(text.slice(i)); return frag;
}
function render() {
  const q = sIn.value.trim().toLowerCase();
  if (!q) { sOut.hidden = true; sIn.setAttribute('aria-expanded', 'false'); results = []; return; }
  const terms = q.split(/\s+/);
  results = INDEX.filter(x => terms.every(t => x.text.includes(t)))
    .map(x => ({ x, s: terms.reduce((a, t) => a + (x.title.toLowerCase().includes(t) ? 2 : 1), 0) }))
    .sort((a, c) => c.s - a.s).slice(0, 8).map(r => r.x);
  active = results.length ? 0 : -1;
  sOut.replaceChildren(...(results.length ? results.map((r, i) => {
    const li = h('li', { role: 'option', id: 'sr-' + i, 'aria-selected': String(i === active) }, h('span', { class: 'r-t' }, mark(r.title, terms)), h('span', { class: 'r-g', text: r.group }));
    li.addEventListener('pointerdown', e => { e.preventDefault(); choose(i); });
    li.addEventListener('pointermove', () => setActive(i));
    return li;
  }) : [h('li', { class: 'empty', text: 'No matches. Try a word from a statement, like “remember”, or a term like “mediation”.' })]));
  sOut.hidden = false; sIn.setAttribute('aria-expanded', 'true');
  sIn.setAttribute('aria-activedescendant', active > -1 ? 'sr-0' : '');
}
function setActive(i) {
  active = i; $$('li[role=option]', sOut).forEach((li, j) => li.setAttribute('aria-selected', String(j === i)));
  sIn.setAttribute('aria-activedescendant', 'sr-' + i);
  const li = $('#sr-' + i); if (li) li.scrollIntoView({ block: 'nearest' });
}
function choose(i) {
  const r = results[i]; if (!r) return;
  sIn.value = ''; render(); sIn.blur();
  jump(r.target, r.acc, r.flash ? document.getElementById(r.target) : null);
}
sIn.addEventListener('input', render);
sIn.addEventListener('focus', () => { if (sIn.value) render(); });
sIn.addEventListener('blur', () => setTimeout(() => { sOut.hidden = true; sIn.setAttribute('aria-expanded', 'false'); }, 120));
sIn.addEventListener('keydown', e => {
  if (e.key === 'ArrowDown' && results.length) { e.preventDefault(); setActive((active + 1) % results.length); }
  else if (e.key === 'ArrowUp' && results.length) { e.preventDefault(); setActive((active - 1 + results.length) % results.length); }
  else if (e.key === 'Enter') { e.preventDefault(); choose(active); }
  else if (e.key === 'Escape') { if (sIn.value) { sIn.value = ''; render(); } else { sIn.blur(); if (mobile()) closeNav(true); } }
});
addEventListener('keydown', e => {
  if (e.key === '/' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); if (mobile()) openNav(true); else sIn.focus(); }
});

/* ---------- start ---------- */
try { if (localStorage.getItem('lvl') === 'detailed') setLevel('detailed'); } catch (e) {}
const hashId = location.hash.slice(1);
if (hashId && ACC[hashId]) setTimeout(() => jump(hashId, hashId, document.getElementById(hashId)), 200);
})();
