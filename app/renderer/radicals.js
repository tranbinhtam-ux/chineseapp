// Radicals (bộ thủ / 部首): list of the 214 Kangxi radicals and one page per radical with
// stroke animation, meaning, explanation, example characters (radical part in red), words and a sentence.
// Data: data/radicals.json (tools/build_radicals.py).
import { t, tt, getLang, getPair } from './i18n.js';
import { speak } from './audio.js';
import { loadCharData, radicalSvg } from './strokes.js';

const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

let RD = null;
export async function loadRadicals() {
  if (!RD) {
    RD = await (await fetch('../data/radicals.json')).json();
    RD.byNo = new Map(RD.radicals.map(r => [r.no, r]));
  }
  return RD;
}
/** radical record of a book character, or null */
export function radicalOf(ch) {
  const x = RD?.byChar?.[ch];
  return x ? { ...RD.byNo.get(x.no), form: x.form } : null;
}

// text in the current language; bilingual mode = Chinese line + translation line
function txt(obj) {
  const pair = getPair();
  if (pair && obj?.zh) return `<span class="bi"><span class="bi-zh cjk">${esc(obj.zh)}</span><span class="bi-tr">${esc(obj[pair] || obj.en || '')}</span></span>`;
  const l = pair || getLang();
  return esc(obj?.[l] || obj?.en || obj?.vi || '');
}
// a translation line is shown when not in bilingual mode, or when it is the paired language
const showTr = (l) => !getPair() || getPair() === l;
const radName = (r) => getLang() === 'zh' && !getPair() ? (r.nameZh || r.char) : `${t('radBo')} ${r.hanviet}`;

/* ---------- list ---------- */
const filter = { q: '', mode: 'all' };
export async function renderRadicals(v) {
  v.innerHTML = '<div class="empty">…</div>';
  const R = await loadRadicals();
  v.innerHTML = `<div class="rad-page">
    <div class="card section">
      <h2 style="margin:0 0 6px">🧩 ${tt('radTitle')}</h2>
      <p class="muted" style="margin:0">${tt('radIntro')}</p>
    </div>
    <div class="toolbar">
      <label class="search">🔍 <input id="rq" value="${esc(filter.q)}" placeholder="${esc(t('radSearchPh'))}" /></label>
      <button class="chip ${filter.mode === 'all' ? 'active' : ''}" data-mode="all">${tt('all')} (214)</button>
      <button class="chip ${filter.mode === 'common' ? 'active' : ''}" data-mode="common">⭐ ${tt('radCommon')}</button>
      <button class="chip ${filter.mode === 'book' ? 'active' : ''}" data-mode="book">📖 ${tt('radInBook')}</button>
      <span class="stats" id="rstats"></span>
    </div>
    <div id="radList"></div>
  </div>`;
  const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const draw = () => {
    const q = norm(filter.q);
    const list = R.radicals.filter(r => (filter.mode === 'all' || (filter.mode === 'common' ? r.common : r.bookChars.length))
      && (!q || norm([r.char, ...r.variants, r.hanviet, r.pinyin, r.nameZh, r.meaning.vi, r.meaning.en, r.meaning.zh, r.no].join(' ')).includes(q)));
    $('#rstats').textContent = `${list.length} ${t('radUnit')}`;
    const groups = new Map();
    list.forEach(r => { if (!groups.has(r.strokes)) groups.set(r.strokes, []); groups.get(r.strokes).push(r); });
    $('#radList').innerHTML = list.length ? [...groups].map(([n, rs]) => `
      <div class="label rad-group">${n} ${tt('strokes')}</div>
      <div class="rad-grid">${rs.map(r => `
        <a class="rad-tile ${r.common ? 'common' : ''}" href="#/radical/${r.no}" title="${esc(radName(r))}">
          <span class="rn">${r.no}</span>${r.bookChars.length ? `<span class="rb">${r.bookChars.length}</span>` : ''}
          <span class="rc">${esc(r.display)}</span>
          <span class="rv">${esc([r.char, ...r.variants].filter(x => x !== r.display).join(' '))}</span>
          <span class="rh">${esc(r.hanviet)} · ${esc(r.pinyin)}</span>
          <span class="rm">${txt(r.meaning)}</span>
        </a>`).join('')}</div>`).join('') : `<div class="empty">${tt('noResults')}</div>`;
  };
  draw();
  $('#rq').addEventListener('input', e => { filter.q = e.target.value; draw(); });
  v.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => { filter.mode = b.dataset.mode; renderRadicals(v); });
}

/* ---------- one radical ---------- */
// ctx: { byChar: Map of book characters, writerBox(id,size), makeWriter(id,ch,opts) -> {w,size}, setWriter(w) }
export async function renderRadical(v, no, ctx) {
  const R = await loadRadicals();
  const r = R.byNo.get(+no);
  if (!r) { location.hash = '#/radicals'; return; }
  const prev = R.byNo.get(r.no - 1), next = R.byNo.get(r.no + 1);
  const forms = [r.display, ...[r.char, ...r.variants].filter(x => x !== r.display)];
  const ex = (x) => `<div class="rad-ex" data-read>
      <div class="rex-pic" ${x.match ? `data-pic="${esc(x.char)}"` : ''}><span class="cjk">${esc(x.char)}</span></div>
      <div class="rex-body">
        <div class="rex-head">
          ${x.inBook ? `<a class="rex-char" href="#/char/${encodeURIComponent(x.char)}" title="${esc(t('clickToJump'))}">${esc(x.char)}</a>` : `<span class="rex-char">${esc(x.char)}</span>`}
          <button class="play sm" data-say="${esc(x.char)}" data-key="${esc(x.audio)}">🔊</button>
        </div>
        <div class="py">${esc(x.py)} <span class="hv">· ${esc(x.hanviet || '')}</span></div>
        ${showTr('vi') ? `<div class="tr">${esc(x.vi)}</div>` : ''}
        ${showTr('en') ? `<div class="tr muted">${esc(x.en)}</div>` : ''}
        ${x.inBook ? `<span class="pill in-book">📖 ${tt('radInBookShort')}</span>` : ''}
        ${x.match ? '' : `<span class="pill other-rad" title="${esc(t('radExOtherTip'))}">${tt('radExOther')}</span>`}
      </div>
    </div>`;
  v.innerHTML = `
  <div class="detail-nav">
    <a class="btn ghost" href="#/radicals">← ${tt('navRadicals')}</a>
    <div style="display:flex;gap:8px">
      ${prev ? `<a class="btn" href="#/radical/${prev.no}">‹ ${esc(prev.display)} ${tt('radPrev')}</a>` : ''}
      ${next ? `<a class="btn" href="#/radical/${next.no}">${tt('radNext')} ${esc(next.display)} ›</a>` : ''}
    </div>
  </div>
  <div class="detail">
    <div class="card writer-card">
      ${ctx.writerBox('rw', 380)}
      <div class="writer-controls">
        <button class="btn primary" id="radAnim">▶ ${tt('animate')}</button>
        <span class="spacer"></span>
        <span class="label">${tt('radForms')}:</span>
        ${forms.map((f, i) => `<button class="chip rad-form ${i ? '' : 'active'}" data-form="${esc(f)}">${esc(f)}</button>`).join('')}
      </div>
      <div class="stroke-legend">${tt('radFormsHint')}</div>
    </div>
    <div>
      <div class="card head-card">
        <div class="head-row">
          <div class="big-char">${esc(r.display)}</div>
          <div class="head-meta">
            <div class="py">${esc(r.pinyin)} <button class="play lg" data-say="${esc(r.char)}" data-key="${esc(r.audio)}">🔊</button></div>
            <div class="hv">${tt('radBo')} <b>${esc(r.hanviet)}</b> · <span class="cjk">${esc(r.nameZh)}</span></div>
            <div class="badges">
              <span class="pill" style="background:var(--bg-2);color:var(--ink-2)">#${r.no} / 214</span>
              <span class="pill" style="background:var(--bg-2);color:var(--ink-2)">${r.strokes} ${tt('strokes')}</span>
              ${r.common ? `<span class="pill" style="background:color-mix(in srgb,var(--gold) 22%,transparent);color:#a06d00">⭐ ${tt('radCommon')}</span>` : ''}
            </div>
          </div>
        </div>
        <div class="meaning-grid">
          <div class="meaning-cell"><div class="flag">中 ${tt('langZh')}</div><div class="txt cjk">${esc(r.meaning.zh || '—')}</div></div>
          ${showTr('vi') ? `<div class="meaning-cell"><div class="flag">VI ${tt('langVi')}</div><div class="txt">${esc(r.meaning.vi || '—')}</div></div>` : ''}
          ${showTr('en') ? `<div class="meaning-cell"><div class="flag">EN ${tt('langEn')}</div><div class="txt">${esc(r.meaning.en || '—')}</div></div>` : ''}
        </div>
      </div>

      <div class="card section">
        <h3><span class="ico">🌱</span>${tt('radExplain')}</h3>
        <div class="etym">${txt(r.explain)}</div>
      </div>

      <div class="card section">
        <h3><span class="ico">🔤</span>${tt('radExamples')} <span class="muted" style="font-weight:400;font-size:13px">(${r.examples.length})</span>
          <button class="btn sm read-all" data-target="#radExList" style="margin-left:auto">▶ ${tt('readAll')}</button></h3>
        <p class="muted" style="margin:-4px 0 12px;font-size:13px">${tt('radExHint')}</p>
        <div class="rad-ex-grid" id="radExList">${r.examples.map(ex).join('')}</div>
      </div>

      ${r.words.length || r.sentence?.zh ? `<div class="card section">
        <h3><span class="ico">💬</span>${tt('radWords')}
          <button class="btn sm read-all" data-target="#radWordList" style="margin-left:auto">▶ ${tt('readAll')}</button></h3>
        <div id="radWordList">
          <table class="words"><tbody>${r.words.map(w => `<tr data-read>
            <td><button class="play" data-say="${esc(w.zh)}" data-key="${esc(w.audio)}">▶</button></td>
            <td class="zh">${linkChars(w.zh, ctx.byChar)}</td><td class="py">${esc(w.py)}</td>
            ${showTr('vi') ? `<td class="vi">${esc(w.vi)}</td>` : ''}${showTr('en') ? `<td class="en">${esc(w.en)}</td>` : ''}
          </tr>`).join('')}</tbody></table>
          ${r.sentence?.zh ? `<div class="examples" style="margin-top:12px"><div class="ex" data-read>
            <button class="play lg" data-say="${esc(r.sentence.zh)}" data-key="${esc(r.sentence.audio)}">▶</button>
            <div class="ex-body"><div class="zh cjk">${linkChars(r.sentence.zh, ctx.byChar)}</div><div class="py">${esc(r.sentence.py)}</div>
              ${showTr('vi') ? `<div class="tr"><span class="lg">VI</span>${esc(r.sentence.vi)}</div>` : ''}
              ${showTr('en') ? `<div class="tr"><span class="lg">EN</span>${esc(r.sentence.en)}</div>` : ''}</div>
          </div></div>` : ''}
        </div>
      </div>` : ''}

      <div class="card section">
        <h3><span class="ico">📖</span>${tt('radBookChars')} <span class="muted" style="font-weight:400;font-size:13px">(${r.bookChars.length})</span></h3>
        ${r.bookChars.length ? `<div class="rad-book">${r.bookChars.map(ch => {
          const c = ctx.byChar.get(ch);
          return `<a class="rad-bc" href="#/char/${encodeURIComponent(ch)}"><span class="cjk">${ch}</span><small>${esc(c?.pinyin || '')}</small></a>`;
        }).join('')}</div>` : `<p class="muted">${tt('radNoBookChars')}</p>`}
      </div>
    </div>
  </div>`;

  // stroke animation of the selected form
  let cur = forms[0];
  const setForm = async (f) => {
    cur = f;
    v.querySelectorAll('.rad-form').forEach(b => b.classList.toggle('active', b.dataset.form === f));
    try {
      await loadCharData(f);
      const el = $('#rw'); if (!el) return; // page was left meanwhile
      el.innerHTML = '';
      const { w } = ctx.makeWriter('rw', f, { radicalColor: null });
      ctx.setWriter(w);
      w.animateCharacter();
    } catch {
      $('#rw').innerHTML = `<div class="rad-nodata cjk">${esc(f)}</div>`;
    }
  };
  $('#radAnim').onclick = () => setForm(cur);
  v.querySelectorAll('.rad-form').forEach(b => b.onclick = () => setForm(b.dataset.form));
  setForm(cur);

  // example pictures with the radical strokes in red
  v.querySelectorAll('[data-pic]').forEach(async el => {
    try { const d = await loadCharData(el.dataset.pic); el.innerHTML = radicalSvg(d); } catch {}
  });
}

function linkChars(s, byChar) {
  return [...s].map(ch => byChar.has(ch) ? `<a class="zh-char known" href="#/char/${encodeURIComponent(ch)}">${ch}</a>` : esc(ch)).join('');
}
