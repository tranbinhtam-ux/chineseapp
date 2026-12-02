// Audio playback: pre-generated mp3 (assets/audio/<key>.mp3) with speechSynthesis fallback.
let currentAudio = null;
let slow = false;
export function setSlow(v) { slow = !!v; }
export function getSlow() { return slow; }
let zhVoice = null;

function pickVoice() {
  if (!('speechSynthesis' in window)) return null;
  const voices = speechSynthesis.getVoices();
  return voices.find(v => /zh[-_]CN/i.test(v.lang)) || voices.find(v => /^zh/i.test(v.lang)) || null;
}
if ('speechSynthesis' in window) {
  speechSynthesis.onvoiceschanged = () => { zhVoice = pickVoice(); };
  zhVoice = pickVoice();
}

export function stopAudio() {
  if (currentAudio) { currentAudio.pause(); currentAudio = null; }
  if ('speechSynthesis' in window) speechSynthesis.cancel();
}

export function speak(text, key, opts = {}) {
  stopAudio();
  if (!opts.rate && slow) opts = { ...opts, rate: 0.72 };
  return new Promise((resolve) => {
    if (key) {
      const a = new Audio(`../assets/audio/${key}.mp3`);
      a.playbackRate = opts.rate || 1;
      a.preservesPitch = true;
      currentAudio = a;
      a.onended = () => resolve(true);
      a.onerror = () => { currentAudio = null; fallback(text, opts).then(resolve); };
      a.play().catch(() => fallback(text, opts).then(resolve));
      return;
    }
    fallback(text, opts).then(resolve);
  });
}

function fallback(text, opts) {
  return new Promise((resolve) => {
    if (!('speechSynthesis' in window)) return resolve(false);
    if (!zhVoice) zhVoice = pickVoice();
    if (!zhVoice) return resolve(false);
    const u = new SpeechSynthesisUtterance(text);
    u.voice = zhVoice; u.lang = zhVoice.lang; u.rate = opts.rate ? Math.min(1, opts.rate) : 0.9;
    u.onend = () => resolve(true); u.onerror = () => resolve(false);
    speechSynthesis.speak(u);
  });
}

export function hasTtsFallback() { return !!(zhVoice || pickVoice()); }
