import { t, tt, tl, setLang, getLang, getPair, LANG_ORDER, LANG_LABEL } from './i18n.js';
import { speak, stopAudio, setSlow, getSlow } from './audio.js';
import { renderPinyin } from './pinyin.js';
import { baseSyllable } from './pinyin_info.js';
import { renderRadicals, renderRadical, loadRadicals, radicalOf } from './radicals.js';
import { loadCharData, charDataLoader, classifyStroke, strokeDiagram, strokeNumbersSvg, gridLinesSvg, guideSvg } from './strokes.js';

const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const state = {
  data: [], byChar: new Map(), byId: new Map(),
  lang: localStorage.getItem('lang') || 'vi',
  theme: localStorage.getItem('theme') || 'light',
  favs: new Set(JSON.parse(localStorage.getItem('favs') || '[]')),
  filter: { q: '', book: 0, cat: '', fav: false },
  flash: JSON.parse(localStorage.getItem('flash') || '{}'),
  writer: null, loop: false, speed: 1, strokeIdx: -1, charData: null,
  zoom: +(localStorage.getItem('zoom') || 1), guide: localStorage.getItem('guide') !== '0',
};

function saveFavs() { localStorage.setItem('favs', JSON.stringify([...state.favs])); }
function toast(msg) { const el = $('#toast'); el.textContent = msg; el.classList.add('show'); clearTimeout(toast._t); toast._t = setTimeout(() => el.classList.remove('show'), 1800); }
// content text: single language, or in bilingual mode the translation language
function m(obj, lang) { lang = lang || getPair() || getLang(); return obj?.[lang] || obj?.en || obj?.vi || obj?.zh || ''; }
// content HTML: bilingual -> Chinese line + translation line
function mb(obj) {
  const pair = getPair();
  if (pair && obj?.zh) return `<span class="bi"><span class="bi-zh cjk">${esc(obj.zh)}</span><span class="bi-tr">${esc(obj[pair] || obj.en || '')}</span></span>`;
  return esc(m(obj));
}
// which translation lines to show: both normally, only the paired one in bilingual mode
const showTr = (l) => !getPair() || getPair() === l;
function say(text, key) { return speak(text, key); }
function catLabel(c) { return t('cat.' + c); }
function applyStatic() {
  document.querySelectorAll('[data-i18n]').forEach(el => { el.innerHTML = tt(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-title]').forEach(el => { el.title = t(el.dataset.i18nTitle); });
  document.querySelectorAll('#langSwitch button').forEach(b => b.classList.toggle('active', b.dataset.lang === state.lang));
  document.body.classList.toggle('bilingual', !!getPair());
  $('#zoomVal').textContent = Math.round(state.zoom * 100) + '%';
  $('#slowBtn').classList.toggle('on', getSlow());
  $('#themeBtn').textContent = state.theme === 'dark' ? '☾' : '☀';
}

/* ---------- routing ---------- */
function route() {
  const hash = location.hash || '#/library';
  const [, view, arg] = hash.split('/');
  document.querySelectorAll('.nav a').forEach(a => a.classList.toggle('active', a.dataset.route === view || (view === 'radical' && a.dataset.route === 'radicals')));
  stopAudio(); readToken++;
  if (state.writer) { try { state.writer.cancelQuiz?.(); } catch {} state.writer = null; }
  // fresh #view element per page: drops the click listeners the previous page attached
  const old = $('#view');
  const v = old.cloneNode(false);
  old.replaceWith(v);
  if (view === 'char') renderDetail(v, decodeURIComponent(arg || ''));
  else if (view === 'practice') renderPractice(v, decodeURIComponent(arg || ''));
  else if (view === 'flashcards') renderFlash(v);
  else if (view === 'about') renderAbout(v);
  else if (view === 'pinyin') renderPinyin(v, decodeURIComponent(arg || ''));
  else if (view === 'radicals') renderRadicals(v);
  else if (view === 'radical') renderRadicalPage(v, arg);
  else renderLibrary(v);
  window.scrollTo({ top: 0 });
}

/* ---------- library ---------- */
function matches(c, q) {
  if (!q) return true;
  const hay = [c.char, c.trad, c.alsoChar, c.pinyin, c.hanviet, c.meaning.en, c.meaning.vi, c.meaning.zh,
    ...c.compounds.map(x => x.zh + ' ' + x.vi + ' ' + x.en)].join(' ').toLowerCase();
  const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  return hay.includes(q.toLowerCase()) || norm(hay).includes(norm(q));
}
function renderLibrary(v) {
  const f = state.filter;
  const cats = ['people', 'body', 'nature', 'animals', 'plants', 'objects', 'actions', 'abstract', 'numbers', 'society'];
  const sample = ['女', '好', '安', '明', '森', '美', '爱', '龙'].filter(c => state.byChar.has(c));
  v.innerHTML = `
  <section class="hero">
    <div><h1>${tt('heroTitle')}</h1><p>${tt('heroText')}</p></div>
    <div class="hero-chars">${sample.map(c => `<span data-go="${c}">${c}</span>`).join('')}</div>
  </section>
  <div class="toolbar">
    <label class="search">🔍 <input id="q" value="${esc(f.q)}" placeholder="${esc(t('searchPh'))}" /></label>
    <button class="chip ${f.book === 0 ? 'active' : ''}" data-book="0">${tt('all')}</button>
    ${[1, 2, 3].map(b => `<button class="chip ${f.book === b ? 'active' : ''}" data-book="${b}">${tt('book')} ${b}${getLang() === 'zh' && !getPair() ? '册' : ''}</button>`).join('')}
    <button class="chip ${f.fav ? 'active' : ''}" data-fav="1">★ ${tt('favorites')}</button>
    <span class="stats" id="stats"></span>
  </div>
  <div class="toolbar" id="cats">
    <button class="chip ${f.cat === '' ? 'active' : ''}" data-cat="">${tt('all')}</button>
    ${cats.map(c => `<button class="chip cat-${c} ${f.cat === c ? 'active' : ''}" data-cat="${c}" style="--cat-dot:var(--cat)"><i style="width:8px;height:8px;border-radius:50%;background:var(--cat);display:inline-block"></i>${esc(catLabel(c))}</button>`).join('')}
  </div>
  <div class="grid" id="grid"></div>`;
  const draw = () => {
    const list = state.data.filter(c => (!f.book || c.book === f.book) && (!f.cat || c.category === f.cat) && (!f.fav || state.favs.has(c.id)) && matches(c, f.q));
    $('#stats').textContent = `${list.length} ${t('results')}`;
    $('#grid').innerHTML = list.length ? list.map(c => `
      <div class="ccard cat-${c.category}" data-go="${c.char}" title="${esc(m(c.meaning))}">
        <span class="n">${c.book}.${c.page}</span>${state.favs.has(c.id) ? '<span class="fav">★</span>' : ''}
        <div class="ch">${c.char}</div>
        <div class="py">${esc(c.pinyin)}</div>
        <div class="hv">${esc(c.hanviet)}</div>
        <div class="mn">${mb(c.meaning)}</div>
      </div>`).join('') : `<div class="empty" style="grid-column:1/-1">${tt('noResults')}</div>`;
  };
  draw();
  $('#q').addEventListener('input', e => { f.q = e.target.value; draw(); });
  v.querySelectorAll('[data-book]').forEach(b => b.onclick = () => { f.book = +b.dataset.book; renderLibrary(v); });
  v.querySelector('[data-fav]').onclick = () => { f.fav = !f.fav; renderLibrary(v); };
  v.querySelectorAll('[data-cat]').forEach(b => b.onclick = () => { f.cat = b.dataset.cat; renderLibrary(v); });
  v.addEventListener('click', e => { const g = e.target.closest('[data-go]'); if (g) location.hash = '#/char/' + encodeURIComponent(g.dataset.go); });
}

/* ---------- writer (shared by detail & practice) ---------- */
function writerBox(id, size = 380) {
  return `<div class="writer-box" id="${id}-box">
    <svg class="grid-lines" viewBox="0 0 ${size} ${size}">${gridLinesSvg(size)}</svg>
    <div id="${id}" style="position:absolute;inset:0"></div>
    <svg class="numbers" id="${id}-nums" viewBox="0 0 ${size} ${size}"></svg>
  </div>`;
}
function makeWriter(id, ch, opts = {}) {
  const box = $('#' + id + '-box');
  const size = box.clientWidth || 380;
  const w = HanziWriter.create(id, ch, {
    width: size, height: size, padding: 18, showOutline: true, showCharacter: false,
    strokeColor: getComputedStyle(document.documentElement).getPropertyValue('--ink').trim() || '#2b2118',
    radicalColor: '#c8372d', outlineColor: state.theme === 'dark' ? '#4a3d35' : '#e9dcc9',
    highlightColor: '#e3a21a', drawingColor: '#2f6fd6', drawingWidth: 14,
    strokeAnimationSpeed: state.speed, delayBetweenStrokes: 260 / state.speed, delayBetweenLoops: 1400,
    charDataLoader, renderer: 'svg', ...opts,
  });
  $('#' + id + '-nums').setAttribute('viewBox', `0 0 ${size} ${size}`);
  box.querySelector('.grid-lines').setAttribute('viewBox', `0 0 ${size} ${size}`);
  box.querySelector('.grid-lines').innerHTML = gridLinesSvg(size);
  // make the writer SVG scale with its box (window resize) instead of staying at fixed pixels
  const svg = $('#' + id).querySelector('svg');
  if (svg) { svg.setAttribute('viewBox', `0 0 ${size} ${size}`); svg.setAttribute('preserveAspectRatio', 'xMidYMid meet'); }
  return { w, size };
}
function strokeTypeName(k) { return t('strokeTypes.' + k); }

/* ---------- detail ---------- */
function charLink(ch) {
  const c = state.byChar.get(ch);
  return c ? `<span class="zh-char known" data-go="${ch}" title="${esc(t('clickToJump'))}">${ch}</span>` : `<span class="zh-char">${ch}</span>`;
}
function linkify(s) { return [...s].map(ch => /[一-鿿]/.test(ch) ? charLink(ch) : esc(ch)).join(''); }
function exHtml(x, tag, hl) {
  const zh = [...x.zh].map(ch => ch === hl ? `<span class="hl">${ch}</span>` : (state.byChar.has(ch) ? `<span class="zh-char known" data-go="${ch}">${ch}</span>` : esc(ch))).join('');
  return `<div class="ex" data-read>
    <button class="play lg" data-say="${esc(x.zh)}" data-key="${esc(x.audio || '')}">▶</button>
    <div class="ex-body">
      <div class="zh cjk">${zh}</div>
      <div class="py">${esc(x.py)}</div>
      ${x.vi && showTr('vi') ? `<div class="tr"><span class="lg">VI</span>${esc(x.vi)}</div>` : ''}
      ${showTr('en') ? `<div class="tr"><span class="lg">EN</span>${esc(x.en)}</div>` : ''}
      <div class="tag muted" style="font-size:12px">${esc(tag)}</div>
    </div>
  </div>`;
}

/* ---------- read-aloud: play every [data-read] row of a container in order ---------- */
let readToken = 0;
function clearReading() {
  document.querySelectorAll('.reading').forEach(x => x.classList.remove('reading'));
  document.querySelectorAll('.read-all.on').forEach(b => { b.classList.remove('on'); b.innerHTML = '▶ ' + tt('readAll'); });
}
async function readAll(btn, box) {
  if (btn.classList.contains('on')) { readToken++; stopAudio(); clearReading(); return; }
  readToken++; stopAudio(); clearReading();
  const token = readToken;
  btn.classList.add('on'); btn.innerHTML = '■ ' + tt('stopReading');
  for (const row of box.querySelectorAll('[data-read]')) {
    const p = row.querySelector('[data-say]'); if (!p) continue;
    row.classList.add('reading'); row.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    await speak(p.dataset.say, p.dataset.key);
    row.classList.remove('reading');
    if (token !== readToken) return;
    await new Promise(r => setTimeout(r, 450));
    if (token !== readToken) return;
  }
  clearReading();
}

/* ---------- animated meaning scene ---------- */
function sceneHtml(c) {
  const sc = c.scene || {};
  const parts = sc.parts || [];
  if (!parts.length && !sc.result) return '';
  const comps = c.components || [];
  const items = parts.map((e, i) => {
    const comp = comps[i];
    const label = comp ? `<span class="sc-hz">${esc(comp.char)}</span><span class="sc-lb">${esc(m({ vi: comp.vi, en: comp.en, zh: comp.zh }))}</span>` : '';
    return (i ? '<span class="sc-op">+</span>' : '') + `<span class="sc-part"><span class="sc-emo">${e}</span>${label}</span>`;
  }).join('');
  return `<div class="card section scene-card">
    <h3><span class="ico">🎬</span>${tt('secScene')}<button class="btn sm" id="replayScene" style="margin-left:auto">↻ ${tt('replay')}</button></h3>
    <div class="scene" id="scene">
      ${items}
      <span class="sc-op">=</span>
      <span class="sc-char">${c.char}</span>
      ${sc.result ? `<span class="sc-op">→</span><span class="sc-result">${sc.result}</span>` : ''}
    </div>
    <div class="sc-caption">${mb(c.meaning)}</div>
  </div>`;
}
/* ---------- pictograph illustration: colored SVG (animated) + original book panel ---------- */
function pictoHtml(c) {
  return `<div class="card section picto-card">
    <h3><span class="ico">🖼️</span>${tt('secPicto')}
      <span class="lang-tabs" id="pictoTabs" style="margin-left:auto">
        <button data-p="color" class="active">🎨 ${tt('pictoColor')}</button>
        <button data-p="book">📖 ${tt('pictoBook')}</button>
      </span>
      <button class="btn sm" id="replayPicto">↻ ${tt('replay')}</button></h3>
    <div class="picto-stage" id="pictoStage"><div class="muted">…</div></div>
    <div class="picto-legend" id="pictoLegend">${tt('pictoLegend')}</div>
  </div>`;
}
const svgCache = new Map();
async function loadPictoSvg(id) {
  if (svgCache.has(id)) return svgCache.get(id);
  const r = await fetch(`../assets/pictos/${id}.svg`);
  if (!r.ok) throw new Error('no svg');
  const doc = new DOMParser().parseFromString(await r.text(), 'image/svg+xml');
  const svg = doc.documentElement;
  if (svg.nodeName.toLowerCase() !== 'svg') throw new Error('bad svg');
  // defensive sanitising: drop scripts, foreign content, external refs and event handlers
  svg.querySelectorAll('script,foreignObject,style,image,use').forEach(n => n.remove());
  svg.querySelectorAll('*').forEach(n => [...n.attributes].forEach(a => { if (/^on/i.test(a.name) || /href$/i.test(a.name)) n.removeAttribute(a.name); }));
  svg.removeAttribute('width'); svg.removeAttribute('height');
  const html = new XMLSerializer().serializeToString(svg);
  svgCache.set(id, html);
  return html;
}
async function showPicto(c, mode) {
  const stage = $('#pictoStage'); if (!stage) return;
  $('#pictoTabs')?.querySelectorAll('button').forEach(b => b.classList.toggle('active', b.dataset.p === mode));
  if (mode === 'book') {
    stage.innerHTML = `<img class="book-panel" src="../assets/panels/${c.id}.webp" alt="${esc(c.char)}" />`;
    $('#pictoLegend').textContent = t('pictoBookLegend');
    return;
  }
  $('#pictoLegend').textContent = t('pictoLegend');
  try {
    stage.innerHTML = await loadPictoSvg(c.id);
    playPicto();
  } catch {
    showPicto(c, 'book');
  }
}
function playPicto() {
  const svg = $('#pictoStage svg'); if (!svg) return;
  svg.classList.remove('animating'); void svg.getBoundingClientRect();
  const strokes = svg.querySelectorAll('.s2 .st, .s2 path');
  strokes.forEach((p, i) => {
    let len = 400; try { len = Math.ceil(p.getTotalLength()) || 400; } catch {}
    p.style.setProperty('--len', len);
    p.style.setProperty('--sd', `${1.25 + i * 0.32}s`);
  });
  const s3Delay = 1.35 + strokes.length * 0.32 + 0.2;
  svg.style.setProperty('--s3d', `${s3Delay}s`);
  svg.style.setProperty('--a2d', `${s3Delay - 0.25}s`);
  svg.classList.add('animating');
}

function playScene() {
  const s = $('#scene'); if (!s) return;
  s.classList.remove('animating'); void s.offsetWidth;
  [...s.children].forEach((el, i) => el.style.setProperty('--d', `${i * 0.38}s`));
  s.classList.add('animating');
}

async function renderDetail(v, ch) {
  const c = state.byChar.get(ch);
  if (!c) { v.innerHTML = `<div class="empty">${tt('notInSet')} <a class="btn" href="#/library">${tt('backToLib')}</a></div>`; return; }
  const idx = c.n - 1;
  const prev = state.data[idx - 1], next = state.data[idx + 1];
  const isFav = state.favs.has(c.id);
  const comps = c.components || [];
  const formulaParts = comps.filter(x => x.char && x.char !== c.char && x.char !== c.trad && [...x.char].length <= 2);
  v.innerHTML = `
  <div class="detail-nav">
    <a class="btn ghost" href="#/library">← ${tt('backToLib')}</a>
    <div style="display:flex;gap:8px">
      ${prev ? `<a class="btn" href="#/char/${encodeURIComponent(prev.char)}">‹ ${prev.char} ${tt('prev')}</a>` : ''}
      ${next ? `<a class="btn" href="#/char/${encodeURIComponent(next.char)}">${tt('next')} ${next.char} ›</a>` : ''}
    </div>
  </div>
  <div class="detail">
    <div class="card writer-card">
      ${writerBox('w')}
      <div class="writer-controls">
        <button class="btn primary" id="animBtn">▶ ${tt('animate')}</button>
        <button class="btn sm" id="prevStroke">‹ ${tt('prevStroke')}</button>
        <button class="btn sm" id="nextStroke">${tt('nextStroke')} ›</button>
        <button class="btn sm ${state.loop ? 'jade' : ''}" id="loopBtn">⟳ ${tt('loop')}</button>
        <span class="spacer"></span>
        <label class="speed">${tt('speed')} <input type="range" min="0.4" max="2.5" step="0.1" value="${state.speed}" id="speed"></label>
      </div>
      <div class="writer-controls">
        <a class="btn jade" href="#/practice/${encodeURIComponent(c.char)}">✍ ${tt('quizBtn')}</a>
        ${c.trad && c.tradAnim && c.trad !== c.char ? `<button class="btn sm" id="tradBtn" data-cur="${c.char}">${tt('traditional')}: ${c.trad}</button>` : ''}
        ${c.alsoChar ? `<button class="btn sm" id="alsoBtn" data-cur="${c.char}">${c.alsoChar} ${c.alsoPinyin || ''}</button>` : ''}
      </div>
      <div class="label" style="margin-top:14px">${tt('strokeOrder')} · ${c.strokes} ${tt('strokes')}</div>
      <div class="stroke-strip" id="strip"></div>
      <div class="stroke-legend" id="strokeDesc">${tt('strokeLegend')}</div>
    </div>
    <div>
      <div class="card head-card">
        <div class="head-row">
          <div class="big-char">${c.char}</div>
          <div class="head-meta">
            <div class="py"><a class="py-link" href="#/pinyin/${encodeURIComponent(baseSyllable(c.pinyin))}" title="${esc(t('navPinyin'))}">${esc(c.pinyin)}</a> <button class="play lg" data-say="${c.char}" data-key="${esc(c.audio)}">🔊</button></div>
            <div class="hv">${tt('hanviet')}: <b>${esc(c.hanviet || '—')}</b></div>
            ${c.trad && c.trad !== c.char ? `<div class="trad">${tt('traditional')}: ${c.trad}</div>` : ''}
            <div class="badges">
              <span class="pill cat-${c.category}" style="background:color-mix(in srgb,var(--cat) 18%,transparent);color:var(--cat)">${esc(catLabel(c.category))}</span>
              <span class="pill" style="background:var(--bg-2);color:var(--ink-2)">${tt('book')} ${c.book} · ${tt('page')} ${c.page}</span>
              <span class="pill" style="background:var(--bg-2);color:var(--ink-2)">${c.strokes} ${tt('strokes')}</span>
              ${(() => { const r = radicalOf(c.char); return r ? `<a class="pill rad-pill" href="#/radical/${r.no}" title="${esc(t('navRadicals'))}">${tt('radBo')} ${esc(r.form || r.display)} ${esc(r.hanviet)}</a>` : ''; })()}
              <button class="chip ${isFav ? 'active' : ''}" id="favBtn">${isFav ? '★ ' + tt('unfav') : '☆ ' + tt('fav')}</button>
            </div>
          </div>
        </div>
        <div class="meaning-grid">
          <div class="meaning-cell"><div class="flag">中 ${tt('langZh')} ${c.meaning.zh ? `<button class="play sm" data-say="${esc(c.meaning.zh)}" data-key="${esc(c.zhAudio?.meaning || '')}" title="${esc(t('readZh'))}">🔊</button>` : ''}</div><div class="txt cjk">${esc(c.meaning.zh || '—')}</div></div>
          ${showTr('vi') ? `<div class="meaning-cell"><div class="flag">VI ${tt('langVi')}</div><div class="txt">${esc(c.meaning.vi || '—')}</div></div>` : ''}
          ${showTr('en') ? `<div class="meaning-cell"><div class="flag">EN ${tt('langEn')}</div><div class="txt">${esc(c.meaning.en)}</div></div>` : ''}
        </div>
      </div>

      ${pictoHtml(c)}
      ${sceneHtml(c)}

      <div class="card section">
        <h3><span class="ico">🌱</span>${tt('secEtym')}
          ${c.etymology.zh ? `<button class="btn sm" data-say="${esc(c.etymology.zh)}" data-key="${esc(c.zhAudio?.etym || '')}" style="margin-left:auto">🔊 ${tt('readZh')}</button>` : ''}
          ${getPair() ? '' : `<span class="lang-tabs" id="etymTabs" ${c.etymology.zh ? '' : 'style="margin-left:auto"'}>${LANG_ORDER.map(l => `<button data-l="${l}" class="${l === getLang() ? 'active' : ''}">${LANG_LABEL[l]}</button>`).join('')}</span>`}</h3>
        ${getPair() ? `<div class="etym zh cjk">${esc(c.etymology.zh || '')}</div><div class="etym etym-tr">${esc(m(c.etymology))}</div>`
          : `<div class="etym ${getLang() === 'zh' ? 'zh' : ''}" id="etymText">${esc(m(c.etymology))}</div>`}
        ${comps.length ? `${formulaParts.length >= 2 ? `<div class="formula">${formulaParts.map(x => `<span>${esc(x.char)}</span>`).join('<span class="op">+</span>')}<span class="op">=</span><span class="res">${c.char}</span></div>` : ''}
        <div class="components">${comps.map(x => {
          const known = x.char.length === 1 && state.byChar.has(x.char);
          return `<div class="comp ${known ? 'link' : ''}" ${known ? `data-go="${x.char}"` : ''}>
            <div class="cc">${esc(x.char)}</div>
            <div class="cm"><b class="cjk">${esc(x.zh)}</b>${esc(x.vi)}<br><span class="muted">${esc(x.en)}</span></div></div>`;
        }).join('')}</div>` : ''}
        ${m(c.mnemonic) ? `<div class="mnemonic"><div class="label">💡 ${tt('secMnem')}
            ${c.mnemonic.zh ? `<button class="play sm" data-say="${esc(c.mnemonic.zh)}" data-key="${esc(c.zhAudio?.mnem || '')}" title="${esc(t('readZh'))}">🔊</button>` : ''}</div>
          <div id="mnemText">${getPair() ? mb(c.mnemonic) : esc(m(c.mnemonic))}</div></div>` : ''}
      </div>

      <div class="card section">
        <h3><span class="ico">📚</span>${tt('secWords')} <span class="muted" style="font-weight:400;font-size:13px">(${c.compounds.length})</span>
          <button class="btn sm read-all" data-target="#wordsTable" style="margin-left:auto">▶ ${tt('readAll')}</button></h3>
        <table class="words" id="wordsTable"><tbody>
          ${c.compounds.map(x => `<tr data-read>
            <td><button class="play" data-say="${esc(x.zh.split(/[（(;；]/)[0])}" data-key="${esc(x.audio)}">▶</button></td>
            <td class="zh">${linkify(x.zh)}</td>
            <td class="py">${esc(x.py)}</td>
            <td class="hv">${esc(x.hanviet)}</td>
            ${showTr('vi') ? `<td class="vi">${esc(x.vi)}</td>` : ''}
            ${showTr('en') ? `<td class="en">${esc(x.en)}</td>` : ''}
          </tr>`).join('')}
        </tbody></table>
      </div>

      <div class="card section">
        <h3><span class="ico">💬</span>${tt('secEx')}
          <button class="btn sm read-all" data-target="#exList" style="margin-left:auto">▶ ${tt('readAll')}</button></h3>
        <div class="examples" id="exList">
          ${exHtml(c.example, t('exBook'), c.char)}
          ${(c.extraExamples || []).map((x, i) => exHtml(x, `${t('exExtra')} ${i + 1}`, c.char)).join('')}
        </div>
      </div>
    </div>
  </div>`;

  // writer
  let curChar = c.char;
  const { w, size } = makeWriter('w', curChar);
  state.writer = w;
  const strip = $('#strip');
  const types = [];
  async function loadStrip(chr) {
    try {
      const data = await loadCharData(chr);
      state.charData = data;
      $('#w-nums').innerHTML = strokeNumbersSvg(data, size, 18);
      types.length = 0;
      strip.innerHTML = data.strokes.map((_, i) => {
        const k = classifyStroke(data.medians[i]); types.push(k);
        return `<div class="stroke-step" data-i="${i}">${strokeDiagram(data, i)}<div class="sn">${i + 1}</div><div class="st">${esc(strokeTypeName(k))}</div></div>`;
      }).join('');
    } catch (e) { strip.innerHTML = `<div class="muted">${esc(e.message)}</div>`; }
  }
  await loadStrip(curChar);
  const setActive = (i) => {
    state.strokeIdx = i;
    strip.querySelectorAll('.stroke-step').forEach(el => el.classList.toggle('active', +el.dataset.i === i));
    const k = types[i];
    $('#strokeDesc').textContent = i >= 0 && k ? `${t('strokeOf')} ${i + 1}: ${strokeTypeName(k)} — ${t('strokeDesc.' + k)}` : t('strokeLegend');
  };
  const animateAll = () => {
    if (state.writer !== w) return; // user already left this page
    state.writer.hideCharacter?.({ duration: 0 });
    const opts = { onComplete: () => { const b = $('#animBtn'); if (b && !state.loop) b.innerHTML = `▶ ${tt('animate')}`; } };
    if (state.loop) state.writer.loopCharacterAnimation(); else state.writer.animateCharacter(opts);
    $('#animBtn').innerHTML = `■ ${tt('stop')}`;
  };
  $('#animBtn').onclick = () => {
    if ($('#animBtn').textContent.startsWith('■')) { state.writer.pauseAnimation(); state.writer.cancelAnimation?.(); $('#animBtn').innerHTML = `▶ ${tt('animate')}`; }
    else animateAll();
  };
  const showUpTo = async (i) => {
    const data = state.charData; if (!data) return;
    setActive(i);
    state.writer.cancelAnimation?.();
    state.writer.hideCharacter({ duration: 0 });
    for (let k = 0; k < i; k++) state.writer.showStroke?.(k, { duration: 0 });
    if (i >= 0) state.writer.animateStroke(i);
  };
  $('#nextStroke').onclick = () => { const n = state.charData?.strokes.length || 0; showUpTo(Math.min(n - 1, state.strokeIdx + 1)); };
  $('#prevStroke').onclick = () => showUpTo(Math.max(0, state.strokeIdx - 1));
  strip.addEventListener('click', e => { const s = e.target.closest('.stroke-step'); if (s) showUpTo(+s.dataset.i); });
  $('#loopBtn').onclick = () => { state.loop = !state.loop; $('#loopBtn').classList.toggle('jade', state.loop); if (state.loop) animateAll(); else { state.writer.cancelAnimation?.(); $('#animBtn').innerHTML = `▶ ${tt('animate')}`; } };
  $('#speed').oninput = e => { state.speed = +e.target.value; state.writer.updateDimensions?.(); state.writer._options.strokeAnimationSpeed = state.speed; state.writer._options.delayBetweenStrokes = 260 / state.speed; };
  const swapChar = async (btn, target) => {
    const cur = btn.dataset.cur === c.char ? target : c.char; btn.dataset.cur = cur;
    state.writer.setCharacter(cur); curChar = cur; await loadStrip(cur); setActive(-1);
  };
  $('#tradBtn')?.addEventListener('click', e => swapChar(e.currentTarget, c.trad));
  $('#alsoBtn')?.addEventListener('click', e => swapChar(e.currentTarget, c.alsoChar));
  setTimeout(animateAll, 350);
  playScene();
  $('#replayScene')?.addEventListener('click', playScene);
  let pictoMode = localStorage.getItem('pictoMode') || 'color';
  showPicto(c, pictoMode);
  $('#pictoTabs').onclick = e => { const b = e.target.closest('button'); if (!b) return; pictoMode = b.dataset.p; localStorage.setItem('pictoMode', pictoMode); showPicto(c, pictoMode); };
  $('#replayPicto').onclick = () => { if (pictoMode === 'color') playPicto(); };

  // text controls
  if ($('#etymTabs')) $('#etymTabs').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    $('#etymTabs').querySelectorAll('button').forEach(x => x.classList.toggle('active', x === b));
    $('#etymText').textContent = m(c.etymology, b.dataset.l) || '—';
    $('#etymText').classList.toggle('zh', b.dataset.l === 'zh');
    const mn = $('#mnemText'); if (mn) mn.textContent = m(c.mnemonic, b.dataset.l) || m(c.mnemonic);
  };
  $('#favBtn').onclick = () => { if (state.favs.has(c.id)) state.favs.delete(c.id); else state.favs.add(c.id); saveFavs(); renderDetail(v, ch); };
  v.addEventListener('click', e => {
    const ra = e.target.closest('.read-all');
    if (ra) { readAll(ra, $(ra.dataset.target)); return; }
    const p = e.target.closest('[data-say]');
    if (p) { readToken++; clearReading(); speak(p.dataset.say, p.dataset.key); return; }
    const g = e.target.closest('[data-go]');
    if (g) location.hash = '#/char/' + encodeURIComponent(g.dataset.go);
  });
  document.onkeydown = (e) => {
    if (e.target.tagName === 'INPUT') return;
    if (e.key === 'ArrowLeft' && prev) location.hash = '#/char/' + encodeURIComponent(prev.char);
    if (e.key === 'ArrowRight' && next) location.hash = '#/char/' + encodeURIComponent(next.char);
    if (e.key === ' ') { e.preventDefault(); speak(c.char, c.audio); }
  };
}

/* ---------- practice (quiz) ---------- */
function renderPractice(v, ch) {
  const pool = (state.practicePool || state.data);
  let c = state.byChar.get(ch) || pool[Math.floor(Math.random() * pool.length)];
  v.innerHTML = `
  <div class="practice">
    <div class="card writer-card">
      ${writerBox('q', 420)}
      <div class="writer-controls">
        <button class="btn primary" id="demoBtn">▶ ${tt('demo')}</button>
        <button class="btn sm ${state.guide ? 'jade' : ''}" id="guideBtn">🧭 ${tt('guide')}</button>
        <button class="btn sm" id="hintBtn">💡 ${tt('showHint')}</button>
        <button class="btn sm" id="restartBtn">↺ ${tt('restart')}</button>
        <button class="btn sm" id="randBtn">🎲 ${tt('pickRandom')}</button>
      </div>
      <div class="guide-now" id="guideNow"></div>
      <div class="label" style="margin-top:12px">${tt('strokeOrder')} · ${c.strokes} ${tt('strokes')}</div>
      <div class="stroke-strip" id="qStrip"></div>
      <div class="stroke-legend">${tt('guideText')}</div>
    </div>
    <div>
      <div class="card quiz-info">
        <h2 style="margin:0 0 6px">${tt('practiceTitle')}</h2>
        <p class="muted" style="margin:0 0 14px">${tt('practiceText')}</p>
        <div class="head-row">
          <div class="big-char" id="qChar">${c.char}</div>
          <div class="head-meta">
            <div class="py">${esc(c.pinyin)} <button class="play lg" data-say="${c.char}" data-key="${esc(c.audio)}">🔊</button></div>
            <div class="hv">${tt('hanviet')}: <b>${esc(c.hanviet || '—')}</b></div>
            <div style="margin-top:6px">${mb(c.meaning)}</div>
            <div class="muted" style="font-size:13px;margin-top:4px">${esc(c.meaning.en)} · <span class="cjk">${esc(c.meaning.zh)}</span></div>
          </div>
        </div>
        <div class="label" style="margin-top:14px">${tt('strokeProgress')}</div>
        <div class="progress"><i id="prog"></i></div>
        <div class="score">
          <div><b id="okCount">0</b>${tt('correct')}</div>
          <div><b id="badCount">0</b>${tt('mistakes')}</div>
          <div><b id="totalStrokes">${c.strokes}</b>${tt('strokes')}</div>
        </div>
        <div id="doneMsg" style="margin-top:14px"></div>
        <div class="deck-opts" style="margin-top:16px">
          <span class="label">${tt('deck')}:</span>
          <button class="chip ${!state.practicePool ? 'active' : ''}" data-pool="all">${tt('all')}</button>
          <button class="chip" data-pool="fav">★ ${tt('fromFav')}</button>
          ${[1, 2, 3].map(b => `<button class="chip" data-pool="${b}">${tt('fromBook')} ${b}</button>`).join('')}
        </div>
        <div style="margin-top:14px"><a class="btn ghost" href="#/char/${encodeURIComponent(c.char)}">ℹ ${tt('secEtym')}</a></div>
      </div>
    </div>
  </div>`;
  const { w, size } = makeWriter('q', c.char, { showCharacter: false, showOutline: false, showHintAfterMisses: 3, highlightOnComplete: true });
  state.writer = w;
  let ok = 0, bad = 0, data = null, types = [], cur = 0, demoing = false;
  // stroke-order guide layer sits under the drawing layer so it never blocks the pen
  const box = $('#q-box');
  const guide = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  guide.setAttribute('class', 'guide'); guide.setAttribute('viewBox', `0 0 ${size} ${size}`);
  box.insertBefore(guide, $('#q'));
  const showGuide = (i) => {
    cur = i;
    guide.innerHTML = state.guide && !demoing ? guideSvg(data, i, size, 18) : '';
    $('#qStrip')?.querySelectorAll('.stroke-step').forEach(el => {
      const k = +el.dataset.i;
      el.classList.toggle('active', k === i); el.classList.toggle('done', k < i);
    });
    const n = data?.strokes.length || c.strokes;
    const k = types[i];
    // one full sentence per language (bilingual: Chinese line, then the translation)
    const line = (l) => {
      const head = l === 'zh' ? `写第 ${i + 1} 笔（共 ${n} 笔）` : `${tl(l, 'nextStrokeIs')} ${i + 1} ${tl(l, 'strokeOfTotal')} ${n}`;
      return `<div><b>${esc(head)}</b> · ${esc(tl(l, 'strokeTypes.' + k))}<br><span class="muted">${esc(tl(l, 'strokeDesc.' + k))}</span></div>`;
    };
    const langs = getPair() ? ['zh', getPair()] : [getLang()];
    $('#guideNow').innerHTML = !data ? '' : i >= n ? `✅ ${tt('allStrokesDone')}` : langs.map(line).join('');
    $('#qStrip')?.querySelector('.stroke-step.active')?.scrollIntoView({ block: 'nearest' });
  };
  loadCharData(c.char).then(d => {
    data = d;
    types = d.medians.map(classifyStroke);
    $('#qStrip').innerHTML = d.strokes.map((_, i) => `<div class="stroke-step" data-i="${i}">${strokeDiagram(d, i)}<div class="sn">${i + 1}</div><div class="st">${esc(strokeTypeName(types[i]))}</div></div>`).join('');
    showGuide(cur);
  }).catch(() => {});
  const start = () => {
    ok = 0; bad = 0; $('#okCount').textContent = 0; $('#badCount').textContent = 0; $('#prog').style.width = '0'; $('#doneMsg').innerHTML = '';
    showGuide(0);
    w.quiz({
      onCorrectStroke: (d) => {
        showGuide(d.strokeNum + 1);
        ok++; $('#okCount').textContent = ok;
        const total = (d.strokeNum + 1 + (d.strokesRemaining ?? 0)) || c.strokes || 1;
        $('#prog').style.width = Math.min(100, (d.strokeNum + 1) / total * 100) + '%';
      },
      onMistake: () => {
        bad++; $('#badCount').textContent = bad;
        guide.classList.remove('shake'); void guide.getBoundingClientRect(); guide.classList.add('shake');
      },
      onComplete: () => {
        $('#prog').style.width = '100%';
        $('#doneMsg').innerHTML = `<div class="mnemonic">🎉 ${tt('done')} <button class="btn primary sm" id="nextQ">${tt('nextChar')} →</button></div>`;
        speak(c.char, c.audio);
        $('#nextQ').onclick = () => renderPractice(v, '');
      },
    });
  };
  start();
  // demo: write the whole character stroke by stroke, highlighting each step, then restart the quiz
  $('#demoBtn').onclick = async () => {
    if (demoing || !data) return;
    demoing = true; $('#demoBtn').disabled = true;
    w.cancelQuiz(); w.hideCharacter({ duration: 0 }); guide.innerHTML = '';
    for (let i = 0; i < data.strokes.length; i++) {
      if (state.writer !== w) return;
      showGuide(i);
      await new Promise(r => w.animateStroke(i, { onComplete: r }));
      await new Promise(r => setTimeout(r, 220 / state.speed));
    }
    await new Promise(r => setTimeout(r, 900));
    if (state.writer !== w) return;
    demoing = false; $('#demoBtn').disabled = false;
    w.hideCharacter({ duration: 300 });
    setTimeout(start, 320);
  };
  $('#guideBtn').onclick = () => {
    state.guide = !state.guide; localStorage.setItem('guide', state.guide ? '1' : '0');
    $('#guideBtn').classList.toggle('jade', state.guide); showGuide(cur);
  };
  $('#qStrip').onclick = (e) => {
    const s = e.target.closest('.stroke-step'); if (!s || !data || demoing) return;
    // preview one stroke shape without disturbing the quiz
    const i = +s.dataset.i;
    guide.innerHTML = guideSvg(data, i, size, 18);
    setTimeout(() => showGuide(cur), 1400);
  };
  $('#hintBtn').onclick = () => { w.showOutline({ duration: 300 }); setTimeout(() => w.hideOutline({ duration: 500 }), 1800); };
  $('#restartBtn').onclick = start;
  $('#randBtn').onclick = () => renderPractice(v, '');
  v.querySelectorAll('[data-pool]').forEach(b => b.onclick = () => {
    const p = b.dataset.pool;
    state.practicePool = p === 'all' ? null : p === 'fav' ? state.data.filter(x => state.favs.has(x.id)) : state.data.filter(x => x.book === +p);
    if (state.practicePool && !state.practicePool.length) { toast(t('emptyDeck')); state.practicePool = null; }
    renderPractice(v, '');
  });
  v.addEventListener('click', e => { const p = e.target.closest('[data-say]'); if (p) speak(p.dataset.say, p.dataset.key); });
}

/* ---------- flashcards ---------- */
function renderFlash(v) {
  const fl = state.flash;
  fl.deck = fl.deck || 'all';
  const base = fl.deck === 'fav' ? state.data.filter(x => state.favs.has(x.id)) : fl.deck === 'all' ? state.data : state.data.filter(x => x.book === +fl.deck);
  if (!fl.queue || fl.queueDeck !== fl.deck) { fl.queue = shuffle(base.map(x => x.id)); fl.queueDeck = fl.deck; fl.doneCount = 0; }
  localStorage.setItem('flash', JSON.stringify(fl));
  const c = state.byId.get(fl.queue[0]);
  v.innerHTML = `
  <div class="flash-wrap">
    <h2 style="margin:0 0 4px">${tt('flashTitle')}</h2>
    <p class="muted" style="margin:0 0 12px">${tt('flashText')}</p>
    <div class="deck-opts">
      <span class="label">${tt('deck')}:</span>
      <button class="chip ${fl.deck === 'all' ? 'active' : ''}" data-deck="all">${tt('all')}</button>
      <button class="chip ${fl.deck === 'fav' ? 'active' : ''}" data-deck="fav">★ ${tt('favorites')}</button>
      ${[1, 2, 3].map(b => `<button class="chip ${fl.deck == b ? 'active' : ''}" data-deck="${b}">${tt('book')} ${b}</button>`).join('')}
      <button class="chip" id="shuffleBtn">🔀 ${tt('shuffle')}</button>
      <span class="stats">${fl.queue.length} ${tt('remaining')}</span>
    </div>
    ${!c ? `<div class="empty">${fl.queue.length === 0 && base.length ? tt('deckDone') : tt('emptyDeck')}<br><br>${base.length ? `<button class="btn primary" id="againBtn">${tt('again')}</button>` : ''}</div>` : `
    <div class="flash" id="flash">
      <div class="flash-inner">
        <div class="face front card">
          <div class="big-char">${c.char}</div>
          <div class="muted">${tt('book')} ${c.book} · ${c.strokes} ${tt('strokes')}</div>
        </div>
        <div class="face back card">
          <div class="head-row">
            <div class="big-char">${c.char}</div>
            <div class="head-meta">
              <div class="py">${esc(c.pinyin)} <button class="play lg" data-say="${c.char}" data-key="${esc(c.audio)}">🔊</button></div>
              <div class="hv">${tt('hanviet')}: <b>${esc(c.hanviet || '—')}</b></div>
            </div>
          </div>
          <div class="meaning-grid">
            <div class="meaning-cell"><div class="flag">中</div><div class="txt cjk">${esc(c.meaning.zh || '—')}</div></div>
            ${showTr('vi') ? `<div class="meaning-cell"><div class="flag">VI</div><div class="txt">${esc(c.meaning.vi || '—')}</div></div>` : ''}
            ${showTr('en') ? `<div class="meaning-cell"><div class="flag">EN</div><div class="txt">${esc(c.meaning.en)}</div></div>` : ''}
          </div>
          ${m(c.mnemonic) ? `<div class="mnemonic">💡 ${mb(c.mnemonic)}</div>` : ''}
          <div style="margin-top:12px" class="examples">${exHtml(c.example, t('exBook'), c.char)}</div>
          <div style="margin-top:10px"><a class="btn ghost sm" href="#/char/${encodeURIComponent(c.char)}">ℹ ${tt('secEtym')}</a></div>
        </div>
      </div>
    </div>
    <div class="flash-actions">
      <button class="btn" id="flipBtn">🔄 ${tt('flip')}</button>
      <button class="btn jade" id="knowBtn">${tt('know')}</button>
      <button class="btn primary" id="dontBtn">${tt('dontKnow')}</button>
    </div>`}
  </div>`;
  v.querySelectorAll('[data-deck]').forEach(b => b.onclick = () => { fl.deck = b.dataset.deck; fl.queue = null; renderFlash(v); });
  $('#shuffleBtn').onclick = () => { fl.queue = shuffle(fl.queue); renderFlash(v); };
  $('#againBtn')?.addEventListener('click', () => { fl.queue = null; renderFlash(v); });
  if (!c) return;
  const flash = $('#flash');
  const flip = () => flash.classList.toggle('flipped');
  flash.onclick = (e) => { if (!e.target.closest('button,a')) flip(); };
  $('#flipBtn').onclick = flip;
  $('#knowBtn').onclick = () => { fl.queue.shift(); fl.doneCount++; renderFlash(v); };
  $('#dontBtn').onclick = () => { const id = fl.queue.shift(); fl.queue.splice(Math.min(fl.queue.length, 3), 0, id); renderFlash(v); };
  v.addEventListener('click', e => { const p = e.target.closest('[data-say]'); if (p) { e.stopPropagation(); speak(p.dataset.say, p.dataset.key); } });
  document.onkeydown = (e) => { if (e.key === ' ') { e.preventDefault(); flip(); } if (e.key === 'ArrowRight') $('#knowBtn').click(); if (e.key === 'ArrowLeft') $('#dontBtn').click(); };
}
function shuffle(a) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

/* ---------- about ---------- */
function renderAbout(v) {
  const counts = [1, 2, 3].map(b => state.data.filter(x => x.book === b).length);
  v.innerHTML = `<div class="card about">
    <h2>${tt('aboutTitle')}</h2>
    <p>${tt('aboutText1')}</p>
    <p>${tt('aboutText2')}</p>
    <ul>
      <li>${tt('book')} 1: ${counts[0]} · ${tt('book')} 2: ${counts[1]} · ${tt('book')} 3: ${counts[2]}</li>
      <li>${tt('secWords')}: ${state.data.reduce((s, x) => s + x.compounds.length, 0)}</li>
      <li>${tt('secEx')}: ${state.data.reduce((s, x) => s + 1 + (x.extraExamples?.length || 0), 0)}</li>
    </ul>
    <h3>${tt('tips')}</h3>
    <ul><li>${tt('tip1')}</li><li>${tt('tip2')}</li><li>${tt('tip3')}</li><li>${tt('tip4')}</li></ul>
    <p class="muted" style="font-size:13px">Based on the character selection of "Fun With Chinese Characters" (The Straits Times Collection 1–3). Stroke data © Make Me a Hanzi (Arphic Public License) via Hanzi Writer (MIT). Audio generated with Microsoft neural voices.</p>
  </div>`;
}

/* ---------- radical page (renderer/radicals.js) with the shared writer + audio helpers ---------- */
async function renderRadicalPage(v, no) {
  await renderRadical(v, no, {
    byChar: state.byChar, writerBox, makeWriter,
    setWriter: (w) => { state.writer = w; },
  });
  v.addEventListener('click', e => {
    const ra = e.target.closest('.read-all');
    if (ra) { readAll(ra, $(ra.dataset.target)); return; }
    const p = e.target.closest('[data-say]');
    if (p) { readToken++; clearReading(); speak(p.dataset.say, p.dataset.key); }
  });
}

/* ---------- text size: Electron page zoom (keeps the writing quiz accurate); CSS zoom in a browser ---------- */
function applyZoom() {
  if (window.appInfo?.setZoom) window.appInfo.setZoom(state.zoom);
  else document.body.style.zoom = state.zoom;
}

/* ---------- init ---------- */
async function init() {
  document.documentElement.dataset.theme = state.theme;
  setLang(state.lang);
  const res = await fetch('../data/characters.json');
  state.data = await res.json();
  state.data.forEach(c => { state.byChar.set(c.char, c); state.byId.set(c.id, c); if (c.alsoChar) state.byChar.set(c.alsoChar, c); });
  try { await loadRadicals(); } catch (e) { console.warn('radicals.json not loaded', e); }
  applyStatic();
  $('#langSwitch').onclick = e => { const b = e.target.closest('button'); if (!b) return; state.lang = b.dataset.lang; localStorage.setItem('lang', state.lang); setLang(state.lang); applyStatic(); route(); };
  $('#themeBtn').onclick = () => { state.theme = state.theme === 'dark' ? 'light' : 'dark'; localStorage.setItem('theme', state.theme); document.documentElement.dataset.theme = state.theme; applyStatic(); route(); };
  $('#brand').onclick = () => { location.hash = '#/library'; };
  setSlow(localStorage.getItem('slow') === '1');
  $('#slowBtn').onclick = () => { setSlow(!getSlow()); localStorage.setItem('slow', getSlow() ? '1' : '0'); applyStatic(); toast('🐢 ' + t('slow') + (getSlow() ? ' ✓' : ' ✗')); };
  const zoomTo = (z) => { state.zoom = Math.round(Math.min(1.8, Math.max(0.7, z)) * 10) / 10; localStorage.setItem('zoom', state.zoom); applyZoom(); applyStatic(); };
  $('#zoomOut').onclick = () => zoomTo(state.zoom - 0.1);
  $('#zoomIn').onclick = () => zoomTo(state.zoom + 0.1);
  $('#zoomVal').onclick = () => zoomTo(1);
  document.addEventListener('keydown', e => {
    if (!e.ctrlKey) return;
    if (e.key === '=' || e.key === '+') { e.preventDefault(); zoomTo(state.zoom + 0.1); }
    else if (e.key === '-') { e.preventDefault(); zoomTo(state.zoom - 0.1); }
    else if (e.key === '0') { e.preventDefault(); zoomTo(1); }
  });
  applyZoom();
  window.addEventListener('hashchange', route);
  route();
}
init();
