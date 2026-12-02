// Stroke data loading, stroke-type classification and small stroke-order diagrams.
const cache = new Map();

export async function loadCharData(ch) {
  if (cache.has(ch)) return cache.get(ch);
  const p = fetch(`../data/strokes/${encodeURIComponent(ch)}.json`).then(r => {
    if (!r.ok) throw new Error('no stroke data for ' + ch);
    return r.json();
  });
  cache.set(ch, p);
  try { return await p; } catch (e) { cache.delete(ch); throw e; }
}

export function charDataLoader(ch, onLoad, onErr) {
  loadCharData(ch).then(onLoad).catch(onErr);
}

// Classify a stroke from its median polyline (raw Make-Me-a-Hanzi coordinates: y grows upward).
// Returns one of: heng shu pie na dian ti gou zhe.
const STEP = 8;
function resample(pts) {
  const out = [pts[0]];
  let carry = 0;
  for (let i = 1; i < pts.length; i++) {
    let [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    let seg = Math.hypot(x1 - x0, y1 - y0);
    if (seg < 1e-6) continue;
    let d = STEP - carry;
    while (d <= seg) {
      const t = d / seg;
      out.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t]);
      d += STEP;
    }
    carry = seg - (d - STEP);
  }
  const last = pts[pts.length - 1];
  const tail = out[out.length - 1];
  if (Math.hypot(last[0] - tail[0], last[1] - tail[1]) > STEP * 0.4) out.push(last);
  return out;
}
const ang = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
function angleDiff(a, b) { let d = b - a; while (d > 180) d -= 360; while (d < -180) d += 360; return d; }

export function classifyStroke(median) {
  if (!median || median.length < 2) return 'dian';
  const raw = median.map(([x, y]) => [x, -y]); // flip so y grows downward
  const p = resample(raw);
  const n = p.length;
  const L = (n - 1) * STEP;
  if (n < 4) return 'dian';

  // the pen-down "lead-in" (first ~60-90 units) often points another way: skip it
  const leadIn = Math.min(Math.round((L * 0.3) / STEP), Math.max(Math.round((L * 0.12) / STEP), Math.round(88 / STEP)));
  // turning angle at each sample: direction over a window before vs after, skipping a gap around the
  // vertex so rounded corners still measure ~90°, while smooth curves stay below the threshold
  const w = Math.max(3, Math.round(Math.min(64, L * 0.14) / STEP));
  const g = Math.max(1, Math.round(w / 2));
  const turnAt = (i) => {
    const b0 = Math.max(0, i - w - g), b1 = Math.max(0, i - g);
    const a0 = Math.min(n - 1, i + g), a1 = Math.min(n - 1, i + w + g);
    if (b1 - b0 < 2 || a1 - a0 < 2) return 0;
    return Math.abs(angleDiff(ang(p[b0], p[b1]), ang(p[a0], p[a1])));
  };
  const turn = new Array(n).fill(0);
  for (let i = 0; i < n; i++) turn[i] = turnAt(i);
  const corners = [];
  for (let i = Math.max(leadIn, w); i < n - 3; i++) {
    if (turn[i] < 62) continue;
    let isMax = true;
    for (let k = Math.max(0, i - w); k <= Math.min(n - 1, i + w); k++) if (turn[k] > turn[i]) { isMax = false; break; }
    if (isMax && (!corners.length || i - corners[corners.length - 1].i > w)) corners.push({ i, a: turn[i] });
  }
  // hooks at the very end can be shorter than the window: test a few small scales
  let endHook = false;
  const maxK = Math.max(2, Math.floor(n * 0.15));
  for (let k = 2; k <= maxK && !endHook; k++) {
    if (n - 1 - 3 * k < leadIn) break;
    const before = ang(p[n - 1 - 3 * k], p[n - 1 - k]);
    const after = ang(p[n - 1 - k], p[n - 1]);
    if (k * STEP >= 16 && Math.abs(angleDiff(before, after)) > 80) endHook = true;
  }
  if (corners.length) {
    const lastC = corners[corners.length - 1];
    const tail = (n - 1 - lastC.i) * STEP;
    // a hook is a short flick at the end; a longer final leg (e.g. the short down-stroke of 横折 in 中) is a turn
    if ((tail < L * 0.3 && tail < 130 && lastC.a > 75) || endHook) return 'gou';
    return 'zhe';
  }
  if (endHook && L > 250) return 'gou';

  // straight or gently curved stroke: use the overall direction after skipping the lead-in
  const s = p[Math.min(leadIn, n - 2)];
  const e = p[n - 1];
  const a = ang(s, e); // 0 = right, 90 = down, ±180 = left, -90 = up
  const span = Math.hypot(e[0] - s[0], e[1] - s[1]);
  if (a < -15 && a > -85) return span < 90 ? 'dian' : 'ti';
  if (a >= -15 && a < 22) return span < 80 ? 'dian' : 'heng';
  if (span < 170) return 'dian';
  if (a >= 22 && a < 68) return span < 300 ? 'dian' : 'na';
  if (a >= 68 && a <= 104) return 'shu';
  return 'pie';
}

// Build an SVG string showing strokes 0..upTo, with stroke `upTo` highlighted.
export function strokeDiagram(data, upTo, opts = {}) {
  const dim = opts.dim || 'var(--line)';
  const done = opts.done || 'var(--ink-2)';
  const hi = opts.hi || 'var(--red)';
  let paths = '';
  data.strokes.forEach((d, i) => {
    let fill = dim;
    if (i < upTo) fill = done;
    if (i === upTo) fill = hi;
    if (i > upTo && !opts.showFuture) fill = dim;
    paths += `<path d="${d}" fill="${fill}"/>`;
  });
  let start = '';
  if (upTo >= 0 && data.medians[upTo]) {
    const [x, y] = data.medians[upTo][0];
    start += `<circle cx="${x}" cy="${y}" r="38" fill="${hi}" opacity=".9"/>`;
    const m = data.medians[upTo];
    if (m.length > 1) {
      const [x2, y2] = m[m.length - 1];
      start += `<circle cx="${x2}" cy="${y2}" r="22" fill="${hi}" opacity=".55"/>`;
    }
  }
  return `<svg viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
    <g transform="translate(0,900) scale(1,-1)">${paths}${start}</g></svg>`;
}

// Overlay numbers at each stroke's starting point, matching Hanzi Writer's positioner.
export function strokeNumbersSvg(data, size, padding) {
  const scale = (size - 2 * padding) / 1024;
  const xOff = padding, yOff = padding;
  let out = '';
  const placed = [];
  const minGap = Math.max(22, size * 0.07);
  data.medians.forEach((m, i) => {
    const [x, y] = m[0];
    let sx = xOff + x * scale;
    let sy = size - yOff - (y + 124) * scale;
    // nudge labels apart when strokes start at (almost) the same point, e.g. 口 / 贝
    for (let tries = 0; tries < 6 && placed.some(([px, py]) => Math.hypot(px - sx, py - sy) < minGap); tries++) {
      sx += minGap * 0.9;
    }
    placed.push([sx, sy]);
    out += `<text x="${sx.toFixed(1)}" y="${(sy - 2).toFixed(1)}" text-anchor="middle">${i + 1}</text>`;
  });
  return out;
}

export function gridLinesSvg(size) {
  const s = size, c = s / 2;
  return `<line x1="0" y1="0" x2="${s}" y2="${s}" stroke="var(--line)" stroke-dasharray="6 8"/>
  <line x1="${s}" y1="0" x2="0" y2="${s}" stroke="var(--line)" stroke-dasharray="6 8"/>
  <line x1="${c}" y1="0" x2="${c}" y2="${s}" stroke="var(--line)" stroke-dasharray="6 8"/>
  <line x1="0" y1="${c}" x2="${s}" y2="${c}" stroke="var(--line)" stroke-dasharray="6 8"/>`;
}

// Overlay for the writing practice: the next stroke shaded, its centre line with a direction arrow,
// and a numbered dot where the pen goes down. Same coordinate mapping as Hanzi Writer.
export function guideSvg(data, i, size, padding) {
  if (!data || i < 0 || i >= data.strokes.length) return '';
  const scale = (size - 2 * padding) / 1024;
  const P = ([x, y]) => [padding + x * scale, size - padding - (y + 124) * scale];
  const med = data.medians[i].map(P);
  const d = med.map(([x, y], k) => `${k ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
  const [sx, sy] = med[0];
  const r = Math.max(11, size * 0.032);
  const tr = `translate(${padding} ${size - padding}) scale(${scale} ${-scale}) translate(0 124)`;
  return `<defs><marker id="gArrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3.2" markerHeight="3.2" orient="auto-start-reverse">
      <path d="M0 0 L10 5 L0 10 z" fill="#e3a21a"/></marker></defs>
    <g transform="${tr}"><path d="${data.strokes[i]}" class="g-shape"/></g>
    <path d="${d}" class="g-line" marker-end="url(#gArrow)"/>
    <circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="${r.toFixed(1)}" class="g-dot"/>
    <text x="${sx.toFixed(1)}" y="${(sy + r * 0.38).toFixed(1)}" text-anchor="middle" class="g-num" font-size="${(r * 1.1).toFixed(1)}">${i + 1}</text>`;
}

// Small static picture of a character with its radical strokes in red (uses hanzi-writer-data radStrokes).
export function radicalSvg(data, color = 'var(--red)') {
  const rad = new Set(data.radStrokes || []);
  const paths = data.strokes.map((d, i) => `<path d="${d}" fill="${rad.has(i) ? color : 'var(--ink)'}"/>`).join('');
  return `<svg viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg"><g transform="translate(0,900) scale(1,-1)">${paths}</g></svg>`;
}
