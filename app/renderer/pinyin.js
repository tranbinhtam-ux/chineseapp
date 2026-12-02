// Pronunciation page: tones, initials, finals, tone sandhi, listening drill and the full syllable chart.
import { t, tt, getLang, getPair } from './i18n.js';
import { speak, stopAudio } from './audio.js';
import { TONES, TONE_EX, INITIALS, FINALS, SANDHI, markTone } from './pinyin_info.js';

const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let PY = null;
async function loadPy() {
  if (!PY) PY = await (await fetch('../data/pinyin.json')).json();
  return PY;
}
// note text in the current language(s): bilingual shows Chinese + translation
function note(obj) {
  const pair = getPair();
  if (pair) {
    const a = obj.zh || '', b = obj[pair] || obj.en || '';
    return a ? `<span class="bi"><span class="bi-zh">${esc(a)}</span><span class="bi-tr">${esc(b)}</span></span>` : esc(b);
  }
  const l = getLang();
  return esc(obj[l] || obj.en || obj.vi || '');
}
// "ma1" -> { syl, tone, char, key }
function lookup(exTone) {
  const m = /^([a-zü]+)([1-4])$/.exec(exTone); if (!m) return null;
  const cell = PY.cells[m[1]]; const v = cell?.t[m[2]];
  return v ? { syl: m[1], tone: +m[2], char: v.c, key: v.k } : null;
}
function contourSvg(c, n) {
  // 5-level pitch scale (Chao tone letters): 5 = top
  const W = 120, H = 70, y = (lv) => H - 8 - (lv - 1) * ((H - 16) / 4);
  const xs = c.length === 2 ? [18, W - 18] : [18, W / 2, W - 18];
  const pts = c.map((lv, i) => `${xs[i]},${y(lv)}`).join(' ');
  const grid = [1, 2, 3, 4, 5].map(l => `<line x1="8" x2="${W - 8}" y1="${y(l)}" y2="${y(l)}" class="tc-grid"/>`).join('');
  const last = c.length - 1;
  return `<svg viewBox="0 0 ${W} ${H}" class="tone-curve t${n}">${grid}
    <polyline points="${pts}" class="tc-line"/><circle cx="${xs[last]}" cy="${y(c[last])}" r="5" class="tc-dot"/></svg>`;
}
function sayBtn(text, key, label, cls = '') {
  return `<button class="py-say ${cls}" data-say="${esc(text)}" data-key="${esc(key || '')}">${label}</button>`;
}

export async function renderPinyin(v, focus) {
  v.innerHTML = `<div class="empty">…</div>`;
  await loadPy();
  const P = PY;
  const toneCards = TONES.map(tn => {
    const x = lookup(TONE_EX + tn.n);
    return `<div class="tone-card t${tn.n}" data-say="${esc(x?.char || '')}" data-key="${esc(x?.key || '')}">
      ${contourSvg(tn.contour, tn.n)}
      <div class="tone-syl">${markTone(TONE_EX, tn.n)}<span class="cjk">${esc(x?.char || '')}</span></div>
      <div class="tone-name">${note(tn.name)}</div>
      <div class="tone-tip">${note(tn.tip)}</div>
    </div>`;
  }).join('');
  const initTiles = INITIALS.map(it => {
    const x = lookup(it.ex);
    return `<div class="py-tile" data-say="${esc(x?.char || '')}" data-key="${esc(x?.key || '')}">
      <div class="py-big">${it.k}</div>
      <div class="py-ex">${x ? markTone(x.syl, x.tone) : ''} <span class="cjk">${esc(x?.char || '')}</span></div>
      <div class="py-hint">${note(it)}</div>
    </div>`;
  }).join('');
  const finalGroups = FINALS.map(g => `<div class="label" style="margin:14px 0 6px">${tt(g.g)}</div>
    <div class="py-tiles small">${g.items.map(it => {
      const x = lookup(it.ex);
      return `<div class="py-tile" data-say="${esc(x?.char || '')}" data-key="${esc(x?.key || '')}">
        <div class="py-big">${it.k}</div>
        <div class="py-ex">${x ? markTone(x.syl, x.tone) : ''} <span class="cjk">${esc(x?.char || '')}</span></div>
        <div class="py-hint">${note({ vi: '≈ ' + it.vi, en: '≈ ' + it.en, zh: '' })}</div>
      </div>`;
    }).join('')}</div>`).join('');
  const sandhi = SANDHI.map(s => `<div class="sandhi">
      <div class="sandhi-rule">${note(s.rule)}</div>
      <div class="sandhi-words">${s.words.map(([w, py]) => sayBtn(w, P.extra[w], `<span class="cjk">${esc(w)}</span><small>${esc(py)}</small>`, 'word')).join('')}</div>
    </div>`).join('');
  // chart: only finals / initials that actually occur
  const used = new Set(Object.values(P.cells).map(c => c.f));
  const finals = P.finals.filter(f => used.has(f));
  const bySlot = {};
  for (const [syl, c] of Object.entries(P.cells)) bySlot[c.i + '|' + c.f] = syl;
  const chart = `<table class="py-chart"><thead><tr><th></th>${finals.map(f => `<th>${f}</th>`).join('')}</tr></thead><tbody>
    ${P.initials.map(i => `<tr><th>${i || '∅'}</th>${finals.map(f => {
      const syl = bySlot[i + '|' + f];
      return syl ? `<td><button class="py-cell" data-syl="${syl}">${syl}</button></td>` : '<td></td>';
    }).join('')}</tr>`).join('')}
  </tbody></table>`;

  v.innerHTML = `<div class="pinyin-page">
    <div class="card section"><h2 style="margin:0 0 6px">🔤 ${tt('pyTitle')}</h2><p class="muted" style="margin:0">${tt('pyIntro')}</p></div>
    <div class="card section"><h3><span class="ico">🎵</span>${tt('pyTones')}
      <button class="btn sm" id="playTones" style="margin-left:auto">▶ ${tt('readAll')}</button></h3>
      <div class="tone-cards">${toneCards}</div></div>
    <div class="card section"><h3><span class="ico">🅱️</span>${tt('pyInitials')}</h3><div class="py-tiles">${initTiles}</div></div>
    <div class="card section"><h3><span class="ico">🅰️</span>${tt('pyFinals')}</h3>${finalGroups}</div>
    <div class="card section"><h3><span class="ico">🔁</span>${tt('pySandhi')}</h3>${sandhi}</div>
    <div class="card section" id="quizCard"><h3><span class="ico">🎧</span>${tt('pyQuiz')}
      <span class="muted" style="margin-left:auto;font-weight:400;font-size:14px">${tt('pyScore')}: <b id="pqScore">0 / 0</b></span></h3>
      <p class="muted" style="margin:0 0 10px">${tt('pyQuizText')}</p>
      <div class="py-quiz">
        <button class="btn primary" id="pqPlay">🔊 ${tt('pyListenAgain')}</button>
        <div class="py-quiz-opts" id="pqOpts"></div>
        <button class="btn" id="pqNext">${tt('pyNew')} →</button>
      </div>
      <div id="pqMsg" class="py-quiz-msg"></div></div>
    <div class="card section"><h3><span class="ico">🗂️</span>${tt('pyChart')}</h3>
      <p class="muted" style="margin:0 0 10px">${tt('pyChartHint')}</p>
      <div class="py-pop" id="pyPop" hidden></div>
      <div class="py-chart-wrap">${chart}</div></div>
  </div>`;

  // play anything with data-say
  v.addEventListener('click', e => {
    const s = e.target.closest('[data-say]');
    if (s && s.dataset.say) { speak(s.dataset.say, s.dataset.key); flash(s); return; }
    const c = e.target.closest('[data-syl]');
    if (c) openSyl(c.dataset.syl, c);
  });
  function flash(el) { el.classList.remove('ping'); void el.offsetWidth; el.classList.add('ping'); }
  $('#playTones').onclick = async () => {
    for (const el of v.querySelectorAll('.tone-card')) { flash(el); await speak(el.dataset.say, el.dataset.key); await new Promise(r => setTimeout(r, 250)); }
  };

  // syllable popup: four tones of the selected syllable, played in order
  const pop = $('#pyPop');
  async function openSyl(syl, anchor) {
    const cell = P.cells[syl]; if (!cell || !pop.isConnected) return; // page may have been left
    v.querySelectorAll('.py-cell.sel').forEach(x => x.classList.remove('sel'));
    anchor?.classList.add('sel');
    pop.hidden = false;
    pop.innerHTML = `<div class="py-pop-head"><b>${syl}</b><span class="muted">${cell.i || '∅'} + ${cell.f}</span><button class="btn sm" id="popClose">✕</button></div>
      <div class="py-pop-tones">${[1, 2, 3, 4].map(n => {
        const x = cell.t[n];
        return x ? sayBtn(x.c, x.k, `<span class="pt">${markTone(syl, n)}</span><span class="cjk">${esc(x.c)}</span><small>${tt('pyTone')} ${n}</small>`, 't' + n)
          : `<div class="py-say off t${n}"><span class="pt">${markTone(syl, n)}</span><small>${tt('pyNoChar')}</small></div>`;
      }).join('')}</div>`;
    $('#popClose').onclick = () => { pop.hidden = true; stopAudio(); };
    pop.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    const token = (openSyl.tok = (openSyl.tok || 0) + 1);
    for (const b of pop.querySelectorAll('[data-say]')) {
      if (openSyl.tok !== token) return;
      flash(b); await speak(b.dataset.say, b.dataset.key); await new Promise(r => setTimeout(r, 200));
    }
  }

  // tone listening drill
  const pool = Object.entries(P.cells).filter(([, c]) => Object.keys(c.t).length >= 3);
  let cur = null, right = 0, total = 0, answered = false;
  function nextQ() {
    const [syl, c] = pool[Math.floor(Math.random() * pool.length)];
    const tones = Object.keys(c.t); const tone = +tones[Math.floor(Math.random() * tones.length)];
    cur = { syl, tone, ...c.t[tone] }; answered = false;
    $('#pqMsg').innerHTML = '';
    $('#pqOpts').innerHTML = [1, 2, 3, 4].map(n => `<button class="btn tone-opt t${n}" data-ans="${n}" ${c.t[n] ? '' : 'disabled'}>${markTone(syl, n)}</button>`).join('');
    speak(cur.c, cur.k);
  }
  $('#pqOpts').onclick = e => {
    const b = e.target.closest('[data-ans]'); if (!b || answered) return;
    answered = true; total++;
    const ok = +b.dataset.ans === cur.tone; if (ok) right++;
    b.classList.add(ok ? 'right' : 'wrong');
    $('#pqOpts').querySelector(`[data-ans="${cur.tone}"]`).classList.add('right');
    $('#pqScore').textContent = `${right} / ${total}`;
    $('#pqMsg').innerHTML = ok ? `✅ ${tt('pyRight')} <span class="cjk">${esc(cur.c)}</span> ${markTone(cur.syl, cur.tone)}`
      : `❌ ${tt('pyWrong')} <b>${markTone(cur.syl, cur.tone)}</b> <span class="cjk">${esc(cur.c)}</span>`;
  };
  $('#pqPlay').onclick = () => cur && speak(cur.c, cur.k);
  $('#pqNext').onclick = nextQ;
  // prepare the first question without auto-playing on page load
  nextQ(); stopAudio();

  if (focus && P.cells[focus]) {
    const btn = v.querySelector(`.py-cell[data-syl="${CSS.escape(focus)}"]`);
    setTimeout(() => openSyl(focus, btn), 200);
  }
}
