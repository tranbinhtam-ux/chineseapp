// Pronunciation notes for the pinyin page (vi / en / zh). `ex` = example syllable + tone in data/pinyin.json.
export const TONES = [
  { n: 1, contour: [5, 5], name: { vi: 'Thanh 1 – cao bằng (55)', en: 'Tone 1 – high level (55)', zh: '第一声 · 阴平（55）' },
    tip: { vi: 'Giữ giọng cao và đều, giống thanh ngang nhưng cao hơn.', en: 'High and flat, as if singing one high note.', zh: '高而平，声音保持不变。' } },
  { n: 2, contour: [3, 5], name: { vi: 'Thanh 2 – đi lên (35)', en: 'Tone 2 – rising (35)', zh: '第二声 · 阳平（35）' },
    tip: { vi: 'Đi từ giữa lên cao, gần giống thanh sắc.', en: 'Rises from mid to high, like asking "what?".', zh: '由中音升到高音。' } },
  { n: 3, contour: [2, 1, 4], name: { vi: 'Thanh 3 – xuống rồi lên (214)', en: 'Tone 3 – dipping (214)', zh: '第三声 · 上声（214）' },
    tip: { vi: 'Hạ thấp rồi vươn lên, gần thanh hỏi. Trong câu thường chỉ đọc nửa đầu (thấp, trầm).', en: 'Dips low then rises. In fast speech often only the low part is said.', zh: '先降后升；语流中常读半上（只降不升）。' } },
  { n: 4, contour: [5, 1], name: { vi: 'Thanh 4 – rơi mạnh (51)', en: 'Tone 4 – falling (51)', zh: '第四声 · 去声（51）' },
    tip: { vi: 'Rơi nhanh từ cao xuống thấp, dứt khoát – giữa thanh huyền và nặng.', en: 'Falls sharply from high to low, like a firm "No!".', zh: '由高音快速降到低音，干脆有力。' } },
];
export const TONE_EX = 'ma'; // 妈 麻 马 骂

export const INITIALS = [
  { k: 'b', ex: 'ba1', vi: 'Như "p" nhưng không bật hơi (gần "b").', en: 'Like "p" in "spin" (no puff of air).', zh: '双唇不送气清塞音。' },
  { k: 'p', ex: 'pa4', vi: '"p" bật hơi mạnh (đặt tay trước miệng thấy luồng hơi).', en: 'Like "p" in "pin", with a strong puff.', zh: '双唇送气清塞音。' },
  { k: 'm', ex: 'ma1', vi: 'Như "m".', en: 'Like "m".', zh: '双唇鼻音。' },
  { k: 'f', ex: 'fa1', vi: 'Như "ph".', en: 'Like "f".', zh: '唇齿清擦音。' },
  { k: 'd', ex: 'da4', vi: 'Như "t" tiếng Việt (không bật hơi).', en: 'Like "t" in "stop" (no puff).', zh: '舌尖中不送气清塞音。' },
  { k: 't', ex: 'ta1', vi: 'Như "th" tiếng Việt (bật hơi).', en: 'Like "t" in "top", with a puff.', zh: '舌尖中送气清塞音。' },
  { k: 'n', ex: 'na2', vi: 'Như "n".', en: 'Like "n".', zh: '舌尖中鼻音。' },
  { k: 'l', ex: 'la1', vi: 'Như "l".', en: 'Like "l".', zh: '舌尖中边音。' },
  { k: 'g', ex: 'ge1', vi: 'Như "c / k" tiếng Việt (không bật hơi).', en: 'Like "k" in "skip" (no puff).', zh: '舌根不送气清塞音。' },
  { k: 'k', ex: 'ke3', vi: '"k" bật hơi mạnh (khác "kh" tiếng Việt).', en: 'Like "k" in "kite", with a puff.', zh: '舌根送气清塞音。' },
  { k: 'h', ex: 'hua1', vi: 'Như "kh" tiếng Việt (hơi xát ở cuống lưỡi).', en: 'Like "ch" in Scottish "loch", softer.', zh: '舌根清擦音。' },
  { k: 'j', ex: 'ji1', vi: 'Như "ch" tiếng Việt, mặt lưỡi áp sát, không bật hơi.', en: 'Like "j" in "jeep", tongue flat, no puff.', zh: '舌面不送气清塞擦音。' },
  { k: 'q', ex: 'qi4', vi: 'Như "ch" nhưng bật hơi mạnh.', en: 'Like "ch" in "cheap", with a puff.', zh: '舌面送气清塞擦音。' },
  { k: 'x', ex: 'xi1', vi: 'Như "x" tiếng Việt, mặt lưỡi (cười mỉm).', en: 'Like "sh" in "she", lips spread.', zh: '舌面清擦音。' },
  { k: 'zh', ex: 'zhi1', vi: 'Như "tr" tiếng Việt, cong lưỡi, không bật hơi.', en: 'Like "j" in "judge", tongue curled back.', zh: '舌尖后不送气清塞擦音（翘舌）。' },
  { k: 'ch', ex: 'chi1', vi: 'Như "tr" cong lưỡi và bật hơi.', en: 'Like "ch" in "church", tongue curled back, puff.', zh: '舌尖后送气清塞擦音（翘舌）。' },
  { k: 'sh', ex: 'shi1', vi: 'Như "s" cong lưỡi (s nặng).', en: 'Like "sh" in "shirt", tongue curled back.', zh: '舌尖后清擦音（翘舌）。' },
  { k: 'r', ex: 'ri4', vi: 'Như "r" nhẹ, cong lưỡi (gần "gi" kéo dài).', en: 'Like "r" in "run", with the tongue curled.', zh: '舌尖后浊擦音（翘舌）。' },
  { k: 'z', ex: 'zi4', vi: 'Như "ts" (giữa "ch" và "d"), không bật hơi.', en: 'Like "ds" in "kids".', zh: '舌尖前不送气清塞擦音（平舌）。' },
  { k: 'c', ex: 'ci2', vi: 'Như "ts" bật hơi mạnh.', en: 'Like "ts" in "cats", with a puff.', zh: '舌尖前送气清塞擦音（平舌）。' },
  { k: 's', ex: 'si1', vi: 'Như "x" tiếng Việt (lưỡi thẳng).', en: 'Like "s" in "sun".', zh: '舌尖前清擦音（平舌）。' },
  { k: 'y', ex: 'yu2', vi: 'Viết thay cho "i" đứng đầu: yi, ya, ye, you…', en: 'Spelling for syllables starting with "i".', zh: '以 i 开头的音节写作 y。' },
  { k: 'w', ex: 'wu3', vi: 'Viết thay cho "u" đứng đầu: wu, wa, wo, wei…', en: 'Spelling for syllables starting with "u".', zh: '以 u 开头的音节写作 w。' },
];

export const FINALS = [
  { g: 'pyGroupSimple', items: [
    { k: 'a', ex: 'ma1', vi: 'a', en: 'a in "father"' },
    { k: 'o', ex: 'bo1', vi: 'ô-ua (môi tròn)', en: 'aw in "law" (after b p m f: "uo")' },
    { k: 'e', ex: 'he2', vi: 'ưa / ơ (không tròn môi)', en: 'u in "duh", lips unrounded' },
    { k: 'i', ex: 'mi3', vi: 'i (sau z c s zh ch sh r đọc gần "ư")', en: 'ee in "see" (after z c s zh ch sh r: a buzzy "rr")' },
    { k: 'u', ex: 'bu4', vi: 'u', en: 'oo in "food"' },
    { k: 'ü', ex: 'lü4', vi: 'uy giữ tròn môi (sau j q x y viết là u)', en: 'German ü: say "ee" with rounded lips (written u after j q x y)' },
    { k: 'er', ex: 'er4', vi: 'ơ cong lưỡi', en: 'like "are" with curled tongue' },
  ] },
  { g: 'pyGroupCompound', items: [
    { k: 'ai', ex: 'ai4', vi: 'ai', en: 'eye' }, { k: 'ei', ex: 'mei3', vi: 'ây', en: 'ay in "say"' },
    { k: 'ao', ex: 'hao3', vi: 'ao', en: 'ow in "cow"' }, { k: 'ou', ex: 'gou3', vi: 'âu', en: 'o in "go"' },
    { k: 'ia', ex: 'jia1', vi: 'i-a', en: 'ya' }, { k: 'ie', ex: 'xie4', vi: 'iê', en: 'ye in "yes"' },
    { k: 'iao', ex: 'xiao3', vi: 'i-ao', en: 'yow' }, { k: 'iu', ex: 'liu2', vi: 'iêu (iou)', en: 'yo in "yo-yo"' },
    { k: 'ua', ex: 'hua1', vi: 'oa', en: 'wa' }, { k: 'uo', ex: 'duo1', vi: 'ua / uô', en: 'wo' },
    { k: 'uai', ex: 'kuai4', vi: 'oai', en: 'why' }, { k: 'ui', ex: 'gui4', vi: 'uây (uei)', en: 'way' },
    { k: 'üe', ex: 'xue2', vi: 'uê tròn môi', en: 'ü + e' },
  ] },
  { g: 'pyGroupNasal', items: [
    { k: 'an', ex: 'fan4', vi: 'an', en: 'an in "fan" (more open)' }, { k: 'en', ex: 'men2', vi: 'ân', en: 'un in "under"' },
    { k: 'ang', ex: 'mang2', vi: 'ang', en: 'ahng' }, { k: 'eng', ex: 'leng3', vi: 'âng', en: 'ung in "lung"' },
    { k: 'ong', ex: 'zhong1', vi: 'ung', en: 'oong' }, { k: 'ian', ex: 'tian1', vi: 'iên', en: 'yen' },
    { k: 'in', ex: 'xin1', vi: 'in', en: 'een' }, { k: 'iang', ex: 'liang3', vi: 'i-ang', en: 'yahng' },
    { k: 'ing', ex: 'ting1', vi: 'inh', en: 'ing in "sing"' }, { k: 'iong', ex: 'xiong2', vi: 'i-ung', en: 'yoong' },
    { k: 'uan', ex: 'chuan2', vi: 'oan', en: 'wan' }, { k: 'un', ex: 'chun1', vi: 'uân (uen)', en: 'won' },
    { k: 'uang', ex: 'huang2', vi: 'oang', en: 'wahng' }, { k: 'üan', ex: 'yuan2', vi: 'uyên tròn môi', en: 'ü + an' },
    { k: 'ün', ex: 'yun2', vi: 'uyn tròn môi', en: 'ü + n' },
  ] },
];

export const SANDHI = [
  { rule: { vi: 'Hai thanh 3 đứng liền: thanh 3 đầu đọc thành thanh 2.', en: 'Two 3rd tones in a row: the first becomes a 2nd tone.', zh: '两个上声相连，前一个读成阳平。' },
    words: [['你好', 'nǐ hǎo → ní hǎo'], ['很好', 'hěn hǎo → hén hǎo'], ['水果', 'shuǐ guǒ → shuí guǒ'], ['老虎', 'lǎo hǔ → láo hǔ']] },
  { rule: { vi: '不 (bù) trước thanh 4 đọc thành bú.', en: '不 (bù) before a 4th tone becomes bú.', zh: '“不”在去声前读成 bú。' },
    words: [['不是', 'bù shì → bú shì'], ['不要', 'bù yào → bú yào'], ['不对', 'bù duì → bú duì'], ['不好', 'bù hǎo'], ['不来', 'bù lái']] },
  { rule: { vi: '一 (yī) trước thanh 4 đọc yí; trước thanh 1, 2, 3 đọc yì.', en: '一 (yī) becomes yí before a 4th tone and yì before tones 1–3.', zh: '“一”在去声前读 yí，在阴平、阳平、上声前读 yì。' },
    words: [['一样', 'yī yàng → yí yàng'], ['一定', 'yī dìng → yí dìng'], ['一起', 'yī qǐ → yì qǐ'], ['一天', 'yī tiān → yì tiān'], ['一年', 'yī nián → yì nián']] },
  { rule: { vi: 'Thanh nhẹ: âm tiết sau đọc ngắn, nhẹ, không mang thanh.', en: 'Neutral tone: the second syllable is short and light.', zh: '轻声：后一个音节读得又短又轻。' },
    words: [['妈妈', 'mā ma'], ['爸爸', 'bà ba'], ['朋友', 'péng you'], ['东西', 'dōng xi'], ['谢谢', 'xiè xie']] },
];

const MARKS = { a: 'āáǎà', e: 'ēéěè', i: 'īíǐì', o: 'ōóǒò', u: 'ūúǔù', 'ü': 'ǖǘǚǜ' };
// put the tone mark on the right vowel: a/e first, then the o of "ou", otherwise the last vowel
export function markTone(s, tone) {
  tone = +tone;
  if (!tone || tone > 4) return s;
  let idx = -1;
  if (s.includes('a')) idx = s.indexOf('a');
  else if (s.includes('e')) idx = s.indexOf('e');
  else if (s.includes('ou')) idx = s.indexOf('o');
  else for (let i = s.length - 1; i >= 0; i--) if ('iouü'.includes(s[i])) { idx = i; break; }
  if (idx < 0) return s;
  return s.slice(0, idx) + MARKS[s[idx]][tone - 1] + s.slice(idx + 1);
}
// "tǔ / tù" -> "tu" (keeps ü)
export function baseSyllable(py) {
  const first = String(py || '').trim().split(/[\s/,，]+/)[0].toLowerCase();
  return first.normalize('NFD').replace(/ü/g, 'ü').replace(/[̀-ͯ]/g, '').normalize('NFC').replace(/[^a-zü]/g, '');
}
