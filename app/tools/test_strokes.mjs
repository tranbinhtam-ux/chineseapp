// Checks classifyStroke() against hand-labelled stroke types.
// Run: node tools/test_strokes.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const { classifyStroke } = await import(new URL('../renderer/strokes.js', import.meta.url));

// expected types per stroke: heng shu pie na dian ti gou zhe
const cases = {
  '十': 'heng shu',
  '人': 'pie na',
  '大': 'heng pie na',
  '口': 'shu zhe heng',
  '贝': 'shu zhe pie dian',
  '女': 'zhe pie heng',
  '小': 'gou dian dian',
  '心': 'dian gou dian dian',
  '我': 'pie heng gou ti gou pie dian',
  '木': 'heng shu pie dian',
  '山': 'shu zhe shu',
  '水': 'gou zhe pie na',
  '日': 'shu zhe heng heng',
  '子': 'zhe gou heng',
  '火': 'dian pie pie na',
  '王': 'heng heng shu heng',
  '下': 'heng shu dian',
  '上': 'shu heng heng',
  '工': 'heng shu heng',
  '八': 'pie na',
  '土': 'heng shu heng',
  '石': 'heng pie shu zhe heng',
  '江': 'dian dian ti heng shu heng',
  '你': 'pie shu pie gou gou pie dian',
  '月': 'pie gou heng heng',
  '马': 'zhe gou ti',
  '文': 'dian heng pie na',
  '东': 'heng zhe gou dian dian',
  '也': 'gou shu gou',
  '目': 'shu zhe heng heng heng',
  '中': 'shu zhe heng shu',
};
let ok = 0, total = 0;
for (const [ch, exp] of Object.entries(cases)) {
  const data = JSON.parse(fs.readFileSync(path.join(root, 'node_modules/hanzi-writer-data', ch + '.json'), 'utf8'));
  const got = data.medians.map(classifyStroke);
  const e = exp.split(' ');
  const marks = got.map((g, i) => (g === e[i] ? g : `${g}≠${e[i]}`));
  const n = got.filter((g, i) => g === e[i]).length;
  ok += n; total += e.length;
  console.log(ch, n === e.length ? 'OK ' : 'BAD', marks.join(' '));
}
console.log(`\n${ok}/${total} strokes correct (${Math.round(ok / total * 100)}%)`);
