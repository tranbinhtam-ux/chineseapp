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

// Initials (thanh mẫu) and finals (vận mẫu) with articulation notes, modelled on the layout of
// ZIM Academy's "Bảng phiên âm tiếng Trung Pinyin" (zim.vn): sound | how to say it | example word.
// The descriptions are written for this app (vi / en / zh); `like` = rough comparison with Vietnamese / English.
//   k    the letter(s)               sc / sp  how teachers recite it (b = bō 波, a = ā 啊 …): the character the
//        voice reads and its pinyin, played by the 🔊 next to the letter. Finals without a syllable of their own
//        borrow a common one (eng = hēng 亨, ong = hōng 轰).
//        All initials are recited in the 1st tone (bō pō mō fō, dē tē nē lē, gē kē hē, jī qī xī, zhī chī shī rī, zī cī sī);
//        finals too (ē, ēi, yūn …), except er = ér. fō dē tē nē lē rī
//        have no common character, so `noch` hides the character: it is only the generated-voice fallback (the
//        human recording of the syllable is played).
//   how  articulation (vi/en/zh)     w / wp / m  example word, its pinyin and its meaning (vi/en)
//   asp  0 = unaspirated, 1 = aspirated (shown as a badge; b/p, d/t, g/k, j/q, z/c, zh/ch are pairs)
//   spell  y / w: spelling letters, not real initials
// tools/build_pinyin.py reads the example words (field w) of this file so that the example words get audio.
export const INITIALS = [
  { k: 'b', sc: '波', sp: 'bō', asp: 0, w: '爸爸', wp: 'bàba', m: { vi: 'bố', en: 'dad' },
    how: { vi: 'Mím hai môi giữ hơi lại, rồi mở bung ra thật gọn. Hơi ra rất ít – không bật hơi.', en: 'Press the lips together, then open them cleanly with almost no air – unaspirated.', zh: '双唇闭合，然后轻轻放开，气流很弱（不送气）。' },
    like: { vi: 'gần "p" đọc nhẹ / "b" tiếng Việt', en: 'like "p" in "spin"' } },
  { k: 'p', sc: '坡', sp: 'pō', asp: 1, w: '跑', wp: 'pǎo', m: { vi: 'chạy', en: 'run' },
    how: { vi: 'Khẩu hình như b, nhưng khi mở môi thì đẩy mạnh một luồng hơi ra (để tờ giấy trước miệng sẽ thấy giấy rung).', en: 'Same lips as b, but release with a strong puff of air – aspirated.', zh: '口形同 b，放开时送出一股较强的气流（送气）。' },
    like: { vi: '"p" bật hơi mạnh', en: 'like "p" in "pin"' } },
  { k: 'm', sc: '摸', sp: 'mō', w: '妈妈', wp: 'māma', m: { vi: 'mẹ', en: 'mom' },
    how: { vi: 'Mím hai môi, cho hơi thoát ra đằng mũi, dây thanh rung.', en: 'Lips closed, the air goes out through the nose, voice on.', zh: '双唇闭合，气流从鼻腔出来，声带振动。' },
    like: { vi: 'như "m"', en: 'like "m"' } },
  { k: 'f', sc: '佛', sp: 'fō', noch: 1, w: '饭', wp: 'fàn', m: { vi: 'cơm', en: 'rice, meal' },
    how: { vi: 'Răng trên đặt hờ lên môi dưới, thổi hơi qua khe hở tạo tiếng xát.', en: 'Upper teeth rest lightly on the lower lip; blow air through the gap.', zh: '上齿轻触下唇，气流从缝隙中摩擦而出。' },
    like: { vi: 'như "ph"', en: 'like "f"' } },
  { k: 'd', sc: '得', sp: 'dē', noch: 1, asp: 0, w: '弟弟', wp: 'dìdi', m: { vi: 'em trai', en: 'younger brother' },
    how: { vi: 'Đầu lưỡi tì vào lợi ngay sau răng cửa trên để chặn hơi, rồi hạ lưỡi xuống thật nhanh. Không bật hơi.', en: 'Tongue tip presses on the ridge behind the upper front teeth, then drops quickly – unaspirated.', zh: '舌尖抵住上齿龈，然后迅速离开，不送气。' },
    like: { vi: 'như "t" tiếng Việt', en: 'like "t" in "stop"' } },
  { k: 't', sc: '特', sp: 'tē', noch: 1, asp: 1, w: '她', wp: 'tā', m: { vi: 'cô ấy, chị ấy', en: 'she, her' },
    how: { vi: 'Như d, nhưng khi hạ lưỡi thì đẩy mạnh một luồng hơi ra.', en: 'Like d, but released with a strong puff of air – aspirated.', zh: '同 d，但放开时送出较强气流（送气）。' },
    like: { vi: 'như "th" tiếng Việt', en: 'like "t" in "top"' } },
  { k: 'n', sc: '讷', sp: 'nē', noch: 1, w: '你', wp: 'nǐ', m: { vi: 'bạn', en: 'you' },
    how: { vi: 'Đầu lưỡi áp vào lợi trên, hơi đi hết ra đằng mũi.', en: 'Tongue tip on the upper gum ridge; the air goes out through the nose.', zh: '舌尖抵住上齿龈，气流从鼻腔出来。' },
    like: { vi: 'như "n"', en: 'like "n"' } },
  { k: 'l', sc: '勒', sp: 'lē', noch: 1, w: '来', wp: 'lái', m: { vi: 'đến', en: 'come' },
    how: { vi: 'Đầu lưỡi chạm lợi trên, hơi thoát ra hai bên mép lưỡi.', en: 'Tongue tip touches the upper gum ridge; the air flows around both sides of the tongue.', zh: '舌尖抵住上齿龈，气流从舌头两边出来。' },
    like: { vi: 'như "l"', en: 'like "l"' } },
  { k: 'g', sc: '哥', sp: 'gē', asp: 0, w: '哥哥', wp: 'gēge', m: { vi: 'anh trai', en: 'older brother' },
    how: { vi: 'Nâng cuống lưỡi chạm ngạc mềm (phần trong của vòm miệng) để chặn hơi, rồi hạ xuống nhanh. Không bật hơi.', en: 'The back of the tongue touches the soft palate, then lets go – unaspirated.', zh: '舌根抵住软腭，然后放开，不送气。' },
    like: { vi: 'như "c / k" tiếng Việt', en: 'like "k" in "skip"' } },
  { k: 'k', sc: '科', sp: 'kē', asp: 1, w: '看', wp: 'kàn', m: { vi: 'nhìn, xem', en: 'look, see' },
    how: { vi: 'Như g, nhưng bật một luồng hơi mạnh khi hạ cuống lưỡi.', en: 'Like g, but released with a strong puff – aspirated.', zh: '同 g，但送气。' },
    like: { vi: '"k" bật hơi (khác "kh")', en: 'like "k" in "kite"' } },
  { k: 'h', sc: '喝', sp: 'hē', w: '好', wp: 'hǎo', m: { vi: 'tốt, hay', en: 'good' },
    how: { vi: 'Cuống lưỡi nâng sát ngạc mềm nhưng không chạm, hơi cọ xát qua khe hẹp.', en: 'The back of the tongue comes close to the soft palate without touching; air rubs through.', zh: '舌根接近软腭，气流从窄缝中摩擦而出。' },
    like: { vi: 'như "kh" tiếng Việt', en: 'like "ch" in "loch", softer' } },
  { k: 'j', sc: '鸡', sp: 'jī', asp: 0, w: '家', wp: 'jiā', m: { vi: 'nhà, gia đình', en: 'home, family' },
    how: { vi: 'Mặt lưỡi (phần giữa) áp lên ngạc cứng, rồi hé ra cho hơi lách qua khe hẹp. Môi dẹt như cười. Không bật hơi.', en: 'The middle of the tongue presses on the hard palate, then opens a narrow gap; lips spread – unaspirated.', zh: '舌面前部贴住硬腭，再稍稍放开，让气流从窄缝挤出，不送气。' },
    like: { vi: 'như "ch" tiếng Việt', en: 'like "j" in "jeep"' } },
  { k: 'q', sc: '七', sp: 'qī', asp: 1, w: '钱', wp: 'qián', m: { vi: 'tiền', en: 'money' },
    how: { vi: 'Như j, nhưng đẩy mạnh hơi ra khi hé lưỡi.', en: 'Like j, but with a strong puff of air – aspirated.', zh: '同 j，但送气。' },
    like: { vi: '"ch" bật hơi mạnh', en: 'like "ch" in "cheap"' } },
  { k: 'x', sc: '西', sp: 'xī', w: '谢谢', wp: 'xièxie', m: { vi: 'cảm ơn', en: 'thank you' },
    how: { vi: 'Mặt lưỡi nâng gần ngạc cứng nhưng không chạm, hơi xát qua khe hẹp; môi dẹt.', en: 'The middle of the tongue comes near the hard palate without touching; air hisses through.', zh: '舌面前部接近硬腭，气流从窄缝摩擦而出。' },
    like: { vi: 'như "x" tiếng Việt, môi cười', en: 'like "sh" in "she", lips spread' } },
  { k: 'z', sc: '资', sp: 'zī', asp: 0, w: '在', wp: 'zài', m: { vi: 'ở, tại', en: 'at, in' },
    how: { vi: 'Đầu lưỡi đặt thẳng sau răng cửa trên, chặn hơi rồi hé ra cho hơi xì qua. Không bật hơi.', en: 'Tongue tip flat behind the upper front teeth; block, then let the air hiss out – unaspirated.', zh: '舌尖平伸抵住上齿背，再稍放开，气流挤出，不送气（平舌）。' },
    like: { vi: 'như "ts" nhẹ', en: 'like "ds" in "kids"' } },
  { k: 'c', sc: '疵', sp: 'cī', asp: 1, w: '菜', wp: 'cài', m: { vi: 'món ăn, rau', en: 'dish, vegetable' },
    how: { vi: 'Như z, nhưng bật một luồng hơi mạnh khi hé lưỡi.', en: 'Like z, but with a strong puff – aspirated.', zh: '同 z，但送气（平舌）。' },
    like: { vi: '"ts" bật hơi mạnh', en: 'like "ts" in "cats"' } },
  { k: 's', sc: '思', sp: 'sī', w: '四', wp: 'sì', m: { vi: 'số bốn', en: 'four' },
    how: { vi: 'Đầu lưỡi đưa sát mặt sau răng cửa trên nhưng không chạm; hơi xì qua khe hẹp.', en: 'Tongue tip close to the back of the upper front teeth, not touching; air hisses out.', zh: '舌尖接近上齿背，气流摩擦而出（平舌）。' },
    like: { vi: 'như "x" tiếng Việt, lưỡi thẳng', en: 'like "s" in "sun"' } },
  { k: 'zh', sc: '知', sp: 'zhī', asp: 0, w: '中', wp: 'zhōng', m: { vi: 'giữa; Trung (Quốc)', en: 'middle, centre' },
    how: { vi: 'Uốn đầu lưỡi lên chạm phần trước ngạc cứng, chặn hơi rồi hé ra cho hơi xát qua. Không bật hơi.', en: 'Curl the tongue tip up to the front of the hard palate, block, then release with friction – unaspirated.', zh: '舌尖上翘抵住硬腭前部，再稍放开，不送气（翘舌）。' },
    like: { vi: 'như "tr" tiếng Việt, cong lưỡi', en: 'like "j" in "judge", tongue curled' } },
  { k: 'ch', sc: '吃', sp: 'chī', asp: 1, w: '吃', wp: 'chī', m: { vi: 'ăn', en: 'eat' },
    how: { vi: 'Như zh (lưỡi cong), nhưng bật một luồng hơi mạnh ra ngoài.', en: 'Like zh with the tongue curled, but with a strong puff – aspirated.', zh: '同 zh，但送气（翘舌）。' },
    like: { vi: '"tr" cong lưỡi, bật hơi', en: 'like "ch" in "church", tongue curled' } },
  { k: 'sh', sc: '诗', sp: 'shī', w: '是', wp: 'shì', m: { vi: 'là, phải', en: 'to be (is, am, are)' },
    how: { vi: 'Uốn đầu lưỡi lên gần ngạc cứng nhưng không chạm, hơi xát qua khe hở.', en: 'Curl the tongue tip up near the hard palate without touching; air rubs through.', zh: '舌尖上翘接近硬腭，气流摩擦而出（翘舌）。' },
    like: { vi: 'như "s" cong lưỡi', en: 'like "sh" in "shirt", tongue curled' } },
  { k: 'r', sc: '日', sp: 'rī', noch: 1, w: '人', wp: 'rén', m: { vi: 'người', en: 'person' },
    how: { vi: 'Khẩu hình như sh nhưng dây thanh rung (âm hữu thanh), đọc êm và kéo dài được.', en: 'Same position as sh, but voiced (the vocal cords vibrate).', zh: '口形同 sh，但声带振动（浊音）。' },
    like: { vi: 'như "r" nhẹ, cong lưỡi', en: 'like "r" in "run", tongue curled' } },
  { k: 'y', sc: '衣', sp: 'yī', spell: 1, w: '一', wp: 'yī', m: { vi: 'số một', en: 'one' },
    how: { vi: 'Không phải phụ âm riêng: viết thay cho i hoặc ü khi chúng đứng đầu âm tiết (i → yi, ia → ya, ü → yu, üan → yuan).', en: 'Not a separate sound: the spelling of i or ü at the start of a syllable (i → yi, ia → ya, ü → yu).', zh: '不是独立声母：i、ü 开头的音节写作 y（i→yi，ia→ya，ü→yu）。' },
    like: { vi: 'đọc như i / ü', en: 'read as i / ü' } },
  { k: 'w', sc: '乌', sp: 'wū', spell: 1, w: '五', wp: 'wǔ', m: { vi: 'số năm', en: 'five' },
    how: { vi: 'Không phải phụ âm riêng: viết thay cho u khi đứng đầu âm tiết (u → wu, ua → wa, uo → wo, uei → wei).', en: 'Not a separate sound: the spelling of u at the start of a syllable (u → wu, ua → wa, uei → wei).', zh: '不是独立声母：u 开头的音节写作 w（u→wu，ua→wa，uei→wei）。' },
    like: { vi: 'đọc như u', en: 'read as u' } },
];

export const FINALS = [
  { g: 'pyGroupSimple', intro: 'pyFinSimpleIntro', items: [
    { k: 'a', sc: '啊', sp: 'ā', w: '大', wp: 'dà', m: { vi: 'to, lớn', en: 'big' },
      how: { vi: 'Mở miệng to nhất, lưỡi hạ thấp, môi không tròn.', en: 'Mouth wide open, tongue low, lips relaxed.', zh: '口大开，舌位最低，不圆唇。' }, like: { vi: 'a', en: 'a in "father"' } },
    { k: 'o', sc: '喔', sp: 'ō', w: '我', wp: 'wǒ', m: { vi: 'tôi', en: 'I, me' },
      how: { vi: 'Môi tròn, miệng mở vừa, cuống lưỡi hơi nâng lên.', en: 'Lips rounded, mouth half open, back of the tongue slightly raised.', zh: '圆唇，口半开，舌根稍抬起。' }, like: { vi: 'ô → ua (môi tròn)', en: 'aw in "law"' } },
    { k: 'e', sc: '婀', sp: 'ē', w: '喝', wp: 'hē', m: { vi: 'uống', en: 'drink' },
      how: { vi: 'Miệng mở vừa, khóe môi hơi kéo dẹt, không tròn môi.', en: 'Mouth half open, lips spread, not rounded.', zh: '口半开，嘴角向两边展开，不圆唇。' }, like: { vi: 'ưa / ơ', en: 'u in "duh", lips unrounded' } },
    { k: 'i', sc: '衣', sp: 'yī', w: '一', wp: 'yī', m: { vi: 'số một', en: 'one' },
      how: { vi: 'Môi kéo dẹt như đang cười, miệng mở hẹp, lưỡi đưa cao ra trước. Sau z c s zh ch sh r chữ i đọc gần "ư".', en: 'Lips spread as in a smile, mouth nearly closed, tongue high and forward. After z c s zh ch sh r it is a buzzy "rr".', zh: '嘴角展开如微笑，开口很小，舌尖前伸抬高。在 z c s zh ch sh r 后读舌尖元音。' }, like: { vi: 'i', en: 'ee in "see"' } },
    { k: 'u', sc: '乌', sp: 'wū', w: '五', wp: 'wǔ', m: { vi: 'số năm', en: 'five' },
      how: { vi: 'Môi tròn và chu ra, miệng mở hẹp, cuống lưỡi nâng cao.', en: 'Lips rounded and pushed forward, mouth nearly closed, back of the tongue high.', zh: '双唇拢圆前突，开口很小，舌根抬高。' }, like: { vi: 'u', en: 'oo in "food"' } },
    { k: 'ü', sc: '迂', sp: 'yū', w: '女', wp: 'nǚ', m: { vi: 'nữ, phụ nữ', en: 'female, woman' },
      how: { vi: 'Đặt lưỡi như khi đọc i nhưng môi tròn và chu ra như u. Sau j q x y chỉ viết là u (ju, qu, xu, yu).', en: 'Tongue as for i, lips rounded as for u. Written u after j q x y (ju, qu, xu, yu).', zh: '舌位同 i，唇形同 u。在 j q x y 后写作 u。' }, like: { vi: 'uy giữ tròn môi', en: 'German ü' } },
  ] },
  { g: 'pyGroupCompound', intro: 'pyFinCompoundIntro', items: [
    { k: 'ai', sc: '哀', sp: 'āi', w: '爱', wp: 'ài', m: { vi: 'yêu', en: 'love' },
      how: { vi: 'Bắt đầu bằng a mở rộng rồi lướt nhanh về i.', en: 'Start on an open a and glide quickly to i.', zh: '从 a 滑向 i。' }, like: { vi: 'ai', en: 'eye' } },
    { k: 'ei', sc: '诶', sp: 'ēi', w: '谁', wp: 'shéi', m: { vi: 'ai', en: 'who' },
      how: { vi: 'Từ e (miệng dẹt, đọc như "ê") lướt lên i.', en: 'Start on e (like "eh") and glide up to i.', zh: '从 e 滑向 i。' }, like: { vi: 'ây', en: 'ay in "say"' } },
    { k: 'ao', sc: '凹', sp: 'āo', w: '高', wp: 'gāo', m: { vi: 'cao', en: 'tall, high' },
      how: { vi: 'Từ a mở rộng lướt sang o, môi tròn dần.', en: 'From an open a, glide to o, rounding the lips.', zh: '从 a 滑向 o，嘴唇逐渐拢圆。' }, like: { vi: 'ao', en: 'ow in "cow"' } },
    { k: 'ou', sc: '欧', sp: 'ōu', w: '口', wp: 'kǒu', m: { vi: 'miệng', en: 'mouth' },
      how: { vi: 'Từ o tròn môi lướt sang u, môi chu dần ra.', en: 'From a rounded o, glide to u, pushing the lips forward.', zh: '从 o 滑向 u，嘴唇逐渐前突。' }, like: { vi: 'âu', en: 'o in "go"' } },
    { k: 'ia', sc: '鸭', sp: 'yā', w: '家', wp: 'jiā', m: { vi: 'nhà', en: 'home' },
      how: { vi: 'Từ i lướt nhanh sang a, mở rộng miệng.', en: 'From i, glide quickly to an open a.', zh: '从 i 滑向 a。' }, like: { vi: 'i-a', en: 'ya' } },
    { k: 'ie', sc: '椰', sp: 'yē', w: '姐姐', wp: 'jiějie', m: { vi: 'chị gái', en: 'older sister' },
      how: { vi: 'Từ i lướt sang e; e ở đây đọc như "ê".', en: 'From i, glide to e, said like "eh".', zh: '从 i 滑向 ê。' }, like: { vi: 'iê', en: 'ye in "yes"' } },
    { k: 'ua', sc: '蛙', sp: 'wā', w: '花', wp: 'huā', m: { vi: 'hoa', en: 'flower' },
      how: { vi: 'Từ u tròn môi lướt sang a, mở rộng miệng.', en: 'From a rounded u, glide to an open a.', zh: '从 u 滑向 a。' }, like: { vi: 'oa', en: 'wa' } },
    { k: 'uo', sc: '窝', sp: 'wō', w: '说', wp: 'shuō', m: { vi: 'nói', en: 'speak, say' },
      how: { vi: 'Từ u lướt sang o, môi vẫn tròn.', en: 'From u, glide to o, lips stay rounded.', zh: '从 u 滑向 o，保持圆唇。' }, like: { vi: 'ua / uô', en: 'wo' } },
    { k: 'üe', sc: '约', sp: 'yuē', w: '学', wp: 'xué', m: { vi: 'học', en: 'study, learn' },
      how: { vi: 'Từ ü (môi tròn, lưỡi ra trước) lướt sang e đọc như "ê".', en: 'From ü (rounded lips, tongue forward), glide to e said like "eh".', zh: '从 ü 滑向 ê。' }, like: { vi: 'uê tròn môi', en: 'ü + eh' } },
    { k: 'iao', sc: '腰', sp: 'yāo', w: '小', wp: 'xiǎo', m: { vi: 'nhỏ, bé', en: 'small' },
      how: { vi: 'Đọc i rồi chuyển sang ao; a là phần đọc rõ và mạnh nhất.', en: 'i, then ao; the a is the loudest part.', zh: '由 i 过渡到 ao，a 最响亮。' }, like: { vi: 'i-ao', en: 'yow' } },
    { k: 'iu', sc: '优', sp: 'yōu', w: '九', wp: 'jiǔ', m: { vi: 'số chín', en: 'nine' },
      how: { vi: 'Dạng đầy đủ là iou; có phụ âm đứng trước thì viết gọn iu. Đọc i rồi chuyển sang ou, nhấn ở o.', en: 'Full form iou, written iu after an initial. i, then ou, stressing the o.', zh: '原形 iou，前有声母时写作 iu。由 i 过渡到 ou，o 最响亮。' }, like: { vi: 'iêu', en: 'yo in "yo-yo"' } },
    { k: 'uai', sc: '歪', sp: 'wāi', w: '快', wp: 'kuài', m: { vi: 'nhanh', en: 'fast' },
      how: { vi: 'Đọc u rồi chuyển sang ai; nhấn ở a.', en: 'u, then ai, stressing the a.', zh: '由 u 过渡到 ai，a 最响亮。' }, like: { vi: 'oai', en: 'why' } },
    { k: 'ui', sc: '威', sp: 'wēi', w: '对', wp: 'duì', m: { vi: 'đúng', en: 'correct, right' },
      how: { vi: 'Dạng đầy đủ là uei; có phụ âm đứng trước thì viết gọn ui. Đọc u rồi chuyển sang ei, nhấn ở e.', en: 'Full form uei, written ui after an initial. u, then ei, stressing the e.', zh: '原形 uei，前有声母时写作 ui。由 u 过渡到 ei。' }, like: { vi: 'uây', en: 'way' } },
  ] },
  { g: 'pyGroupNasal', intro: 'pyFinNasalIntro', items: [
    { k: 'an', sc: '安', sp: 'ān', w: '看', wp: 'kàn', m: { vi: 'nhìn, xem', en: 'look, see' },
      how: { vi: 'Đọc a rồi đưa đầu lưỡi lên chạm lợi trên để kết thúc bằng n.', en: 'Say a, then raise the tongue tip to the gum ridge to end on n.', zh: '先发 a，再用舌尖抵住上齿龈收 n。' }, like: { vi: 'an', en: 'an in "fan"' } },
    { k: 'en', sc: '恩', sp: 'ēn', w: '很', wp: 'hěn', m: { vi: 'rất', en: 'very' },
      how: { vi: 'Đọc e (gần "â") rồi đầu lưỡi chạm lợi trên kết thúc bằng n.', en: 'Say e (like "uh"), then end on n with the tongue tip.', zh: '先发 e，再收 n。' }, like: { vi: 'ân', en: 'un in "under"' } },
    { k: 'in', sc: '音', sp: 'yīn', w: '心', wp: 'xīn', m: { vi: 'tim, lòng', en: 'heart' },
      how: { vi: 'Đọc i rồi đầu lưỡi chạm lợi trên kết thúc bằng n.', en: 'Say i, then end on n.', zh: '先发 i，再收 n。' }, like: { vi: 'in', en: 'een' } },
    { k: 'ün', sc: '晕', sp: 'yūn', w: '云', wp: 'yún', m: { vi: 'mây', en: 'cloud' },
      how: { vi: 'Đọc ü (môi tròn) rồi kết thúc bằng n. Sau j q x y viết là un (jun, qun, xun, yun).', en: 'Say ü, then end on n. Written un after j q x y.', zh: '先发 ü，再收 n；在 j q x y 后写作 un。' }, like: { vi: 'uyn tròn môi', en: 'ü + n' } },
    { k: 'ian', sc: '烟', sp: 'yān', w: '天', wp: 'tiān', m: { vi: 'trời, ngày', en: 'sky, day' },
      how: { vi: 'Đọc i rồi chuyển sang an; a ở đây đọc gần "ê".', en: 'i, then an; the a sounds close to "eh".', zh: '由 i 过渡到 an，a 读得较窄。' }, like: { vi: 'iên', en: 'yen' } },
    { k: 'uan', sc: '弯', sp: 'wān', w: '晚', wp: 'wǎn', m: { vi: 'muộn, tối', en: 'late, evening' },
      how: { vi: 'Đọc u rồi chuyển sang an.', en: 'u, then an.', zh: '由 u 过渡到 an。' }, like: { vi: 'oan', en: 'wan' } },
    { k: 'üan', sc: '冤', sp: 'yuān', w: '远', wp: 'yuǎn', m: { vi: 'xa', en: 'far' },
      how: { vi: 'Đọc ü rồi chuyển sang an (a gần "ê"). Sau j q x y viết là uan.', en: 'ü, then an. Written uan after j q x y.', zh: '由 ü 过渡到 an；在 j q x y 后写作 uan。' }, like: { vi: 'uyên tròn môi', en: 'ü + en' } },
    { k: 'un', sc: '温', sp: 'wēn', w: '问', wp: 'wèn', m: { vi: 'hỏi', en: 'ask' },
      how: { vi: 'Dạng đầy đủ là uen; có phụ âm đứng trước thì viết gọn un. Lướt từ u sang e rồi kết thúc bằng n.', en: 'Full form uen, written un after an initial. Glide u → e, then end on n.', zh: '原形 uen，前有声母时写作 un。' }, like: { vi: 'uân', en: 'won' } },
    { k: 'ang', sc: '肮', sp: 'āng', w: '忙', wp: 'máng', m: { vi: 'bận', en: 'busy' },
      how: { vi: 'Đọc a rồi nâng cuống lưỡi chạm ngạc mềm (âm ng), miệng vẫn mở.', en: 'Say a, then raise the back of the tongue to the soft palate (ng); keep the mouth open.', zh: '先发 a，再用舌根抵住软腭收 ng。' }, like: { vi: 'ang', en: 'ahng' } },
    { k: 'eng', sc: '亨', sp: 'hēng', w: '冷', wp: 'lěng', m: { vi: 'lạnh', en: 'cold' },
      how: { vi: 'Đọc e (gần "â") rồi kết thúc bằng ng.', en: 'Say e (like "uh"), then end on ng.', zh: '先发 e，再收 ng。' }, like: { vi: 'âng', en: 'ung in "lung"' } },
    { k: 'ing', sc: '英', sp: 'yīng', w: '听', wp: 'tīng', m: { vi: 'nghe', en: 'listen' },
      how: { vi: 'Đọc i rồi nâng cuống lưỡi kết thúc bằng ng.', en: 'Say i, then end on ng.', zh: '先发 i，再收 ng。' }, like: { vi: 'inh', en: 'ing in "sing"' } },
    { k: 'ong', sc: '轰', sp: 'hōng', w: '东', wp: 'dōng', m: { vi: 'phía đông', en: 'east' },
      how: { vi: 'Từ u (môi tròn) chuyển sang ng.', en: 'From a rounded u, move into ng.', zh: '由 u 过渡到 ng，圆唇。' }, like: { vi: 'ung', en: 'oong' } },
    { k: 'iong', sc: '拥', sp: 'yōng', w: '兄', wp: 'xiōng', m: { vi: 'anh (huynh)', en: 'elder brother' },
      how: { vi: 'Đọc i rồi chuyển sang ong.', en: 'i, then ong.', zh: '由 i 过渡到 ong。' }, like: { vi: 'i-ung', en: 'yoong' } },
    { k: 'iang', sc: '央', sp: 'yāng', w: '想', wp: 'xiǎng', m: { vi: 'nghĩ, nhớ', en: 'think, miss' },
      how: { vi: 'Đọc i rồi chuyển sang ang.', en: 'i, then ang.', zh: '由 i 过渡到 ang。' }, like: { vi: 'i-ang', en: 'yahng' } },
    { k: 'uang', sc: '汪', sp: 'wāng', w: '黄', wp: 'huáng', m: { vi: 'màu vàng', en: 'yellow' },
      how: { vi: 'Đọc u rồi chuyển sang ang.', en: 'u, then ang.', zh: '由 u 过渡到 ang。' }, like: { vi: 'oang', en: 'wahng' } },
    { k: 'ueng', sc: '翁', sp: 'wēng', w: '翁', wp: 'wēng', m: { vi: 'ông lão', en: 'old man' },
      how: { vi: 'Đọc u rồi chuyển sang eng. Chỉ đứng một mình, luôn viết là weng.', en: 'u, then eng. Only occurs alone, always written weng.', zh: '由 u 过渡到 eng，只自成音节，写作 weng。' }, like: { vi: 'uâng', en: 'wung' } },
  ] },
  { g: 'pyGroupSpecial', intro: 'pyFinSpecialIntro', items: [
    { k: 'er', sc: '儿', sp: 'ér', w: '二', wp: 'èr', m: { vi: 'số hai', en: 'two' },
      how: { vi: 'Bắt đầu như e, đồng thời uốn đầu lưỡi cong lên và lùi về sau.', en: 'Start like e and at the same time curl the tongue tip up and back.', zh: '发 e 的同时舌尖向上、向后卷起。' }, like: { vi: 'ơ cong lưỡi', en: 'like "are", tongue curled' } },
  ] },
];

// Mixed review words: on the page every syllable is broken down into initial + final + tone.
export const PRACTICE = [
  { w: '朋友', wp: 'péng you', m: { vi: 'bạn bè', en: 'friend' } },
  { w: '什么', wp: 'shén me', m: { vi: 'cái gì', en: 'what' } },
  { w: '去', wp: 'qù', m: { vi: 'đi', en: 'to go' } },
  { w: '吃', wp: 'chī', m: { vi: 'ăn', en: 'to eat' } },
  { w: '家', wp: 'jiā', m: { vi: 'nhà, gia đình', en: 'home, family' } },
  { w: '很', wp: 'hěn', m: { vi: 'rất', en: 'very' } },
  { w: '学校', wp: 'xué xiào', m: { vi: 'trường học', en: 'school' } },
  { w: '对不起', wp: 'duì bu qǐ', m: { vi: 'xin lỗi', en: 'I am sorry' } },
  { w: '他', wp: 'tā', m: { vi: 'anh ấy', en: 'he, him' } },
  { w: '名字', wp: 'míng zi', m: { vi: 'tên', en: 'name' } },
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
