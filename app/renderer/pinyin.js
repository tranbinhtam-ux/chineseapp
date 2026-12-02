// Pronunciation page: tones, initials, finals, tone sandhi, listening drill and the full syllable chart.
import { t, tt, getLang, getPair } from './i18n.js';
import { speak, stopAudio } from './audio.js';
import { TONES, TONE_EX, INITIALS, FINALS, PRACTICE, SANDHI, markTone, baseSyllable } from './pinyin_info.js';

const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let PY = null;
async function loadPy() {
  if (!PY) PY = await (await fetch('../data/pinyin.json')).json();
  REC = new Set(PY.rec || []);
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
// human recording of syllable + tone (assets/syllables, see tools/import_syllable_audio.py), '' if none
let REC = new Set();
function recSrc(syl, tone) {
  const name = String(syl).replace(/ü/g, 'uu') + tone;
  return REC.has(name) ? `../assets/syllables/${name}.mp3` : '';
}
// play an element carrying data-say / data-key / data-src
function play(el) {
  return speak(el.dataset.say, el.dataset.key, el.dataset.src ? { src: el.dataset.src } : {});
}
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
// language used for the "≈ sounds like" line: Vietnamese / English (none for the Chinese-only view)
function likeLang() {
  const pair = getPair(); if (pair) return pair;
  const l = getLang(); return l === 'zh' ? '' : l;
}
// "hǎo" -> 3, "me" -> 0 (neutral tone)
function toneOf(syl) {
  const d = String(syl).normalize('NFD');
  return d.includes('\u0304') ? 1 : d.includes('\u0301') ? 2 : d.includes('\u030C') ? 3 : d.includes('\u0300') ? 4 : 0;
}
// one row of the initials / finals tables: sound (+ its syllable) | how to say it | example word
function soundRow(it, P) {
  // the letter is recited the classroom way (b = bō 波); audio key from data/pinyin.json -> extra
  const x = { char: it.sc, key: P.extra[it.sc] || '', py: it.sp, src: recSrc(baseSyllable(it.sp), toneOf(it.sp)) };
  const ll = likeLang();
  const tag = it.spell ? `<span class="pyt-tag spell">${tt('pySpellTag')}</span>`
    : it.asp === 0 ? `<span class="pyt-tag unasp">${tt('pyUnasp')}</span>`
    : it.asp === 1 ? `<span class="pyt-tag asp">${tt('pyAsp')}</span>` : '';
  return `<div class="pyt-row">
    <div class="pyt-sound">
      <button class="pyt-letter" data-say="${esc(x?.char || '')}" data-key="${esc(x?.key || '')}" data-src="${esc(x.src)}" title="${esc(x.py)}">
        <b>${esc(it.k)}</b><span class="pyt-spk">🔊</span></button>
      <small class="muted">${esc(x.py)}${it.noch ? '' : ` <span class="cjk">${esc(x.char)}</span>`}</small>${tag}
    </div>
    <div class="pyt-how">${note(it.how)}${ll && it.like?.[ll] ? `<div class="pyt-like">≈ ${esc(it.like[ll])}</div>` : ''}</div>
    <div class="pyt-ex">
      <button class="pyt-word" data-say="${esc(it.w)}" data-key="${esc(P.extra[it.w] || '')}"><span class="cjk">${esc(it.w)}</span><span class="pyt-spk">🔊</span></button>
      <div><span class="pyt-py">/${esc(it.wp)}/</span> <span>${esc(it.m.vi)}</span> <span class="muted">· ${esc(it.m.en)}</span></div>
    </div>
  </div>`;
}
function soundTable(items, P, id) {
  return `<div class="pyt" id="${id}">
    <div class="pyt-row pyt-head"><div>${tt('pyColSound')}</div><div>${tt('pyColHow')}</div><div>${tt('pyColEx')}</div></div>
    ${items.map(it => soundRow(it, P)).join('')}
  </div>`;
}
function sayBtn(text, key, label, cls = '', src = '') {
  return `<button class="py-say ${cls}" data-say="${esc(text)}" data-key="${esc(key || '')}" data-src="${esc(src)}">${label}</button>`;
}

export async function renderPinyin(v, focus) {
  v.innerHTML = `<div class="empty">…</div>`;
  await loadPy();
  const P = PY;
  const toneCards = TONES.map(tn => {
    const x = lookup(TONE_EX + tn.n);
    return `<div class="tone-card t${tn.n}" data-say="${esc(x?.char || '')}" data-key="${esc(x?.key || '')}" data-src="${esc(x ? recSrc(x.syl, x.tone) : '')}">
      ${contourSvg(tn.contour, tn.n)}
      <div class="tone-syl">${markTone(TONE_EX, tn.n)}<span class="cjk">${esc(x?.char || '')}</span></div>
      <div class="tone-name">${note(tn.name)}</div>
      <div class="tone-tip">${note(tn.tip)}</div>
    </div>`;
  }).join('');
  const initTable = soundTable(INITIALS, P, 'pytInit');
  const finalGroups = FINALS.map((g, gi) => `<div class="pyt-group">
      <div class="pyt-group-head"><span class="label">${tt(g.g)}</span>
        <button class="btn sm" data-readtable="pytFin${gi}">▶ ${tt('readAll')}</button></div>
      <p class="muted pyt-intro">${tt(g.intro)}</p>
      ${soundTable(g.items, P, 'pytFin' + gi)}
    </div>`).join('');
  // review words: each syllable split into initial + final + tone (click = four tones of that syllable)
  const practice = `<div class="pyt pyt-practice" id="pytPractice">
    <div class="pyt-row pyt-head"><div>${tt('pyColEx')}</div><div>${tt('pyColParts')}</div><div>${tt('pyColMean')}</div></div>
    ${PRACTICE.map(it => {
      const parts = it.wp.split(/\s+/).map(sy => {
        const base = baseSyllable(sy), n = toneOf(sy);
        // syllables only said in the neutral tone (me, de…) are not in the chart: split by the longest initial
        const c = P.cells[base] || (() => {
          const ini = [...P.initials].sort((a, b) => b.length - a.length).find(i => i && base.startsWith(i)) || '';
          return { i: ini, f: base.slice(ini.length), none: true };
        })();
        // with no initial, show the full final: you = iou, wei = uei, wen = uen
        const fin = !c.i ? ({ iu: 'iou', ui: 'uei', un: 'uen' }[c.f] || c.f) : c.f;
        const inner = `<b>${esc(c.i || '∅')}</b><i>+</i><b>${esc(fin)}</b><sup class="t${n}">${n || tt('pyNeutral')}</sup>`;
        return c.none ? `<span class="pyt-part" title="${esc(sy)}">${inner}</span>`
          : `<button class="pyt-part" data-syl="${esc(base)}" title="${esc(sy)}">${inner}</button>`;
      }).join('');
      return `<div class="pyt-row">
        <div class="pyt-ex"><button class="pyt-word" data-say="${esc(it.w)}" data-key="${esc(P.extra[it.w] || '')}"><span class="cjk">${esc(it.w)}</span><span class="pyt-spk">🔊</span></button>
          <span class="pyt-py">${esc(it.wp)}</span></div>
        <div class="pyt-parts">${parts}</div>
        <div><span>${esc(it.m.vi)}</span> <span class="muted">· ${esc(it.m.en)}</span></div>
      </div>`;
    }).join('')}
  </div>`;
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
    <div class="card section"><h3><span class="ico">🅱️</span>${tt('pyInitials')}
      <button class="btn sm" data-readtable="pytInit" style="margin-left:auto">▶ ${tt('readAll')}</button></h3>
      <p class="muted pyt-intro">${tt('pyInitIntro')}</p>${initTable}</div>
    <div class="card section"><h3><span class="ico">🅰️</span>${tt('pyFinals')}</h3>${finalGroups}</div>
    <div class="card section"><h3><span class="ico">📝</span>${tt('pyPractice')}
      <button class="btn sm" data-readtable="pytPractice" style="margin-left:auto">▶ ${tt('readAll')}</button></h3>
      <p class="muted pyt-intro">${tt('pyPracticeHint')}</p>${practice}</div>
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
    <p class="muted pyt-source">${tt('pySource')}</p>
  </div>`;

  // play anything with data-say
  let readTok = 0;
  v.addEventListener('click', async e => {
    const rt = e.target.closest('[data-readtable]');
    if (rt) {
      const tok = ++readTok;
      for (const b of v.querySelectorAll(`#${rt.dataset.readtable} [data-say]`)) {
        if (tok !== readTok || !b.isConnected) return;
        flash(b); b.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        await play(b); await new Promise(r => setTimeout(r, 220));
      }
      return;
    }
    const s = e.target.closest('[data-say]');
    if (s) readTok++; // a manual click stops a running "read all"
    if (s && s.dataset.say) { play(s); flash(s); return; }
    const c = e.target.closest('[data-syl]');
    if (c) openSyl(c.dataset.syl, c);
  });
  function flash(el) { el.classList.remove('ping'); void el.offsetWidth; el.classList.add('ping'); }
  $('#playTones').onclick = async () => {
    for (const el of v.querySelectorAll('.tone-card')) { flash(el); await play(el); await new Promise(r => setTimeout(r, 250)); }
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
        return x ? sayBtn(x.c, x.k, `<span class="pt">${markTone(syl, n)}</span><span class="cjk">${esc(x.c)}</span><small>${tt('pyTone')} ${n}</small>`, 't' + n, recSrc(syl, n))
          : `<div class="py-say off t${n}"><span class="pt">${markTone(syl, n)}</span><small>${tt('pyNoChar')}</small></div>`;
      }).join('')}</div>`;
    $('#popClose').onclick = () => { pop.hidden = true; stopAudio(); };
    pop.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    const token = (openSyl.tok = (openSyl.tok || 0) + 1);
    for (const b of pop.querySelectorAll('[data-say]')) {
      if (openSyl.tok !== token) return;
      flash(b); await play(b); await new Promise(r => setTimeout(r, 200));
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
    speak(cur.c, cur.k, { src: recSrc(cur.syl, cur.tone) });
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
  $('#pqPlay').onclick = () => cur && speak(cur.c, cur.k, { src: recSrc(cur.syl, cur.tone) });
  $('#pqNext').onclick = nextQ;
  // prepare the first question without auto-playing on page load
  nextQ(); stopAudio();

  if (focus && P.cells[focus]) {
    const btn = v.querySelector(`.py-cell[data-syl="${CSS.escape(focus)}"]`);
    setTimeout(() => openSyl(focus, btn), 200);
  }
}
