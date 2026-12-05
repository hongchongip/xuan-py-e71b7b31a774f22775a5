(function () {
  const INTRO_LINE = "軒軒加油呀，你一定得㗎！";
  const INTRO_EXIT_MS = 350;

  // Frozen 20-character key (登鸛雀樓). IPA = official chart black forms + Chao tones.
  const ALL_ITEMS = [
    { ch: "白", py: "bái", zy: "ㄅㄞˊ", ipa: "pai³⁵", n: 1 },
    { ch: "日", py: "rì", zy: "ㄖˋ", ipa: "ʐʅ⁵¹", n: 2 },
    { ch: "依", py: "yī", zy: "ㄧ", ipa: "i⁵⁵", n: 3 },
    { ch: "山", py: "shān", zy: "ㄕㄢ", ipa: "ʂan⁵⁵", n: 4 },
    { ch: "盡", py: "jìn", zy: "ㄐㄧㄣˋ", ipa: "tɕin⁵¹", n: 5 },
    { ch: "黃", py: "huáng", zy: "ㄏㄨㄤˊ", ipa: "xuʌŋ³⁵", n: 6 },
    { ch: "河", py: "hé", zy: "ㄏㄜˊ", ipa: "xɤ³⁵", n: 7 },
    { ch: "入", py: "rù", zy: "ㄖㄨˋ", ipa: "ʐu⁵¹", n: 8 },
    { ch: "海", py: "hǎi", zy: "ㄏㄞˇ", ipa: "xai²¹⁴", n: 9 },
    { ch: "流", py: "liú", zy: "ㄌㄧㄡˊ", ipa: "liou³⁵", n: 10 },
    { ch: "欲", py: "yù", zy: "ㄩˋ", ipa: "y⁵¹", n: 11 },
    { ch: "窮", py: "qióng", zy: "ㄑㄩㄥˊ", ipa: "tɕʰyŋ³⁵", n: 12 },
    { ch: "千", py: "qiān", zy: "ㄑㄧㄢ", ipa: "tɕʰiɛn⁵⁵", n: 13 },
    { ch: "里", py: "lǐ", zy: "ㄌㄧˇ", ipa: "li²¹⁴", n: 14 },
    { ch: "目", py: "mù", zy: "ㄇㄨˋ", ipa: "mu⁵¹", n: 15 },
    { ch: "更", py: "gèng", zy: "ㄍㄥˋ", ipa: "kəŋ⁵¹", n: 16 },
    { ch: "上", py: "shàng", zy: "ㄕㄤˋ", ipa: "ʂʌŋ⁵¹", n: 17 },
    { ch: "一", py: "yī", zy: "ㄧ", ipa: "i⁵⁵", n: 18 },
    { ch: "層", py: "céng", zy: "ㄘㄥˊ", ipa: "tsʰəŋ³⁵", n: 19 },
    { ch: "樓", py: "lóu", zy: "ㄌㄡˊ", ipa: "lou³⁵", n: 20 }
  ];

  const TONE_MARKS = {
    a: ["a", "ā", "á", "ǎ", "à"],
    e: ["e", "ē", "é", "ě", "è"],
    i: ["i", "ī", "í", "ǐ", "ì"],
    o: ["o", "ō", "ó", "ǒ", "ò"],
    u: ["u", "ū", "ú", "ǔ", "ù"],
    ü: ["ü", "ǖ", "ǘ", "ǚ", "ǜ"]
  };
  const MARK_TO_PLAIN = {};
  Object.keys(TONE_MARKS).forEach(function (k) {
    TONE_MARKS[k].forEach(function (m, i) {
      if (i > 0) MARK_TO_PLAIN[m] = { base: k, tone: i };
    });
  });

  const SUP = { "0":"⁰","1":"¹","2":"²","3":"³","4":"⁴","5":"⁵","6":"⁶","7":"⁷","8":"⁸","9":"⁹" };
  const SUP_TO_DIGIT = {};
  Object.keys(SUP).forEach(function (d) { SUP_TO_DIGIT[SUP[d]] = d; });

  function stripPyToNumber(s) {
    let raw = String(s || "").trim().toLowerCase().replace(/u:/g, "ü").replace(/v/g, "ü").replace(/\s+/g, "");
    let tone = 0, out = "";
    for (let i = 0; i < raw.length; i++) {
      const ch = raw[i];
      if (/[1-5]/.test(ch)) { tone = parseInt(ch, 10); continue; }
      if (MARK_TO_PLAIN[ch]) { out += MARK_TO_PLAIN[ch].base; tone = MARK_TO_PLAIN[ch].tone; }
      else out += ch;
    }
    if (!tone) tone = 5;
    return out + String(tone);
  }
  function applyToneNumber(syllable, tone) {
    let s = String(syllable || "").toLowerCase().replace(/u:/g, "ü").replace(/v/g, "ü").replace(/[1-5]/g, "");
    s = s.split("").map(function (ch) { return MARK_TO_PLAIN[ch] ? MARK_TO_PLAIN[ch].base : ch; }).join("");
    if (!tone || tone === 5) return s;
    let idx = -1, which = null;
    const a = s.indexOf("a"), e = s.indexOf("e");
    if (a >= 0) { idx = a; which = "a"; }
    else if (e >= 0) { idx = e; which = "e"; }
    else if (s.indexOf("ou") >= 0) { idx = s.indexOf("ou"); which = "o"; }
    else if (s.indexOf("iu") >= 0) { idx = s.indexOf("iu") + 1; which = "u"; }
    else if (s.indexOf("ui") >= 0) { idx = s.indexOf("ui") + 1; which = "i"; }
    else {
      for (let i = s.length - 1; i >= 0; i--) {
        const ch = s[i];
        if ("aeiouü".indexOf(ch) >= 0) { idx = i; which = ch; break; }
      }
    }
    if (idx < 0 || !which) return s + String(tone);
    return s.slice(0, idx) + TONE_MARKS[which][tone] + s.slice(idx + 1);
  }
  function displayPy(raw) {
    let s = String(raw || "").toLowerCase().replace(/u:/g, "ü").replace(/v/g, "ü");
    const m = s.match(/^(.*?)([1-5])$/);
    if (m) return applyToneNumber(m[1], parseInt(m[2], 10));
    return s;
  }
  function pyEqual(a, b) { return stripPyToNumber(a) === stripPyToNumber(b); }

  function normalizeZy(s) {
    let t = String(s || "").replace(/\s+/g, "");
    // first tone: ˉ optional / unmarked equal
    t = t.replace(/ˉ/g, "");
    // tone marks after final already fine; also accept tone before
    return t;
  }
  function zyEqual(a, b) {
    return normalizeZy(a) === normalizeZy(b);
  }

  function toAsciiToneDigits(str) {
    // Convert superscripts / tone bars into Chao digit clusters at end
    let s = String(str || "");
    // tone bars → digits
    s = s.replace(/˥˩/g, "51").replace(/˧˥/g, "35").replace(/˨˩˦/g, "214").replace(/˥/g, "5").replace(/˧/g, "3").replace(/˨/g, "2").replace(/˦/g, "4").replace(/˩/g, "1");
    let out = "";
    for (let i = 0; i < s.length; i++) {
      const ch = s[i];
      if (SUP_TO_DIGIT[ch] != null) out += SUP_TO_DIGIT[ch];
      else out += ch;
    }
    return out;
  }
  function normalizeIpa(s) {
    let t = String(s || "").trim();
    t = t.replace(/^\[|\]$/g, "").replace(/\s+/g, "");
    t = toAsciiToneDigits(t);
    // unify common glyph variants
    t = t.replace(/ɡ/g, "g"); // Latin g vs script g not used; keep
    t = t.replace(/ː/g, "");
    // accept a ~ ʌ in a/ang slots: normalize both directions later via aliases
    // accept ɹ→ʐ for r-initial (not canonical but tolerate)
    t = t.replace(/ɹ/g, "ʐ").replace(/ɻ/g, "ʐ");
    // syllabic marks
    t = t.replace(/̩/g, "");
    // remove combining characters that are just decoration
    t = t.replace(/̯/g, "");
    // j-glide forms for iong etc not canonical; no rewrite needed if student types chart form
    // lowercase Latin only where relevant — IPA keeps case-insensitive for ASCII letters
    // but keep ʰ etc.
    // Extract trailing tone digits
    let tone = "";
    const m = t.match(/^(.*?)(55|35|214|51|5|3|2|1|4)?$/);
    // better: peel known tones from end
    const tones = ["214", "55", "35", "51"];
    let body = t;
    tone = "";
    for (let i = 0; i < tones.length; i++) {
      if (body.endsWith(tones[i])) {
        tone = tones[i];
        body = body.slice(0, -tones[i].length);
        break;
      }
    }
    // chart parentheses aliases on body
    const aliases = [
      [/aŋ/g, "ʌŋ"],  // accept aŋ as ʌŋ for ang family in compare space? We'll compare sets
    ];
    // Build compare key set approach in ipaEqual
    return { body: body, tone: tone || "" };
  }
  function ipaBodyAliases(body) {
    const set = {};
    function add(b) { set[b] = true; }
    add(body);
    // a ↔ ʌ (chart parentheses for a / ang / uang / iang)
    add(body.replace(/ʌ/g, "a"));
    add(body.replace(/a(?!i|u|e|o|n|ŋ)/g, "ʌ")); // careful — simpler bidirectional swap on whole
    // More robust: generate replacements for ʌ↔a and ʌŋ↔aŋ
    add(body.replace(/ʌŋ/g, "aŋ"));
    add(body.replace(/aŋ/g, "ʌŋ"));
    add(body.replace(/uʌŋ/g, "uaŋ"));
    add(body.replace(/uaŋ/g, "uʌŋ"));
    add(body.replace(/ʌ/g, "a"));
    add(body.replace(/([^uieɛæəɤɿʅ])a(?![iuenŋ])/g, "$1ʌ"));
    // iʌ ↔ ia, uʌ ↔ ua
    add(body.replace(/iʌ/g, "ia"));
    add(body.replace(/ia/g, "iʌ"));
    add(body.replace(/uʌ/g, "ua"));
    add(body.replace(/ua/g, "uʌ"));
    // ʐʅ ↔ ʐ / ɿ after r for 日 — accept ʐɿ? chart says ʅ after zh/ch/sh/r
    add(body.replace(/ʐʅ/g, "ʐ"));
    // tɕʰ forms already exact
    return Object.keys(set);
  }
  function ipaEqual(input, canonical) {
    const a = normalizeIpa(input);
    const b = normalizeIpa(canonical);
    if (!a.tone || !b.tone) {
      // if one missing tone, fail unless both empty (shouldn't)
      if (a.tone !== b.tone) return false;
    } else if (a.tone !== b.tone) return false;
    const A = ipaBodyAliases(a.body);
    const B = ipaBodyAliases(b.body);
    for (let i = 0; i < A.length; i++) {
      if (B.indexOf(A[i]) >= 0) return true;
    }
    // also direct
    return A.some(function (x) { return x === b.body; }) || B.some(function (x) { return x === a.body; });
  }

  // --- DOM ---
  const coverViewEl = document.getElementById("coverView");
  const coverStartBtn = document.getElementById("coverStartBtn");
  const introAudio = document.getElementById("introAudio");
  const wrapEl = document.getElementById("wrap");
  const batchViewEl = document.getElementById("batchView");
  const quizViewEl = document.getElementById("quizView");
  const resultsViewEl = document.getElementById("resultsView");
  const cardEl = document.getElementById("card");
  const charBigEl = document.getElementById("charBig");
  const itemVerdictEl = document.getElementById("itemVerdict");
  const statusEl = document.getElementById("status");
  const submitBtn = document.getElementById("submitBtn");
  const replayBtn = document.getElementById("replayBtn");
  const retryWriteBtn = document.getElementById("retryWriteBtn");
  const nextBtn = document.getElementById("nextBtn");
  const overrideRow = document.getElementById("overrideRow");
  const overrideRightBtn = document.getElementById("overrideRightBtn");
  const overrideWrongBtn = document.getElementById("overrideWrongBtn");
  const speedNormalBtn = document.getElementById("speedNormalBtn");
  const speedSlowBtn = document.getElementById("speedSlowBtn");
  const starCountEl = document.getElementById("starCount");
  const counterEl = document.getElementById("counter");
  const progressFillEl = document.getElementById("progressFill");
  const noticeEl = document.getElementById("notice");
  const shuffleOpt = document.getElementById("shuffleOpt");
  const cheerBubbleEl = document.getElementById("cheerBubble");
  const cheerVoiceBtn = document.getElementById("cheerVoiceBtn");
  const scoreValueEl = document.getElementById("scoreValue");
  const summaryRightPill = document.getElementById("summaryRightPill");
  const summaryWrongPill = document.getElementById("summaryWrongPill");
  const summaryStarPill = document.getElementById("summaryStarPill");
  const resultsList = document.getElementById("resultsList");
  const restartBtn = document.getElementById("restartBtn");
  const pickBatchBtn = document.getElementById("pickBatchBtn");
  const toastEl = document.getElementById("toast");
  const boxOverlay = document.getElementById("boxOverlay");
  const boxTitle = document.getElementById("boxTitle");
  const burstLayer = document.getElementById("burstLayer");
  const confettiLayer = document.getElementById("confettiLayer");
  const confettiCanvas = document.getElementById("confettiCanvas");
  const kbPy = document.getElementById("kbPy");
  const kbIpa = document.getElementById("kbIpa");
  const kbZy = document.getElementById("kbZy");
  const fieldEls = {
    py: document.getElementById("fieldPy"),
    ipa: document.getElementById("fieldIpa"),
    zy: document.getElementById("fieldZy")
  };
  const valEls = {
    py: document.getElementById("valPy"),
    ipa: document.getElementById("valIpa"),
    zy: document.getElementById("valZy")
  };
  const ansEls = {
    py: document.getElementById("ansPy"),
    ipa: document.getElementById("ansIpa"),
    zy: document.getElementById("ansZy")
  };
  const markEls = {
    py: document.getElementById("markPy"),
    ipa: document.getElementById("markIpa"),
    zy: document.getElementById("markZy")
  };

  let deck = [];
  let currentIndex = 0;
  let results = [];
  let phase = "writing";
  let inputs = { py: "", ipa: "", zy: "" };
  let activeField = "py";
  let stars = 0;
  let streak = 0;
  let lastBatchSpec = "0-20";
  let audioUnlocked = false;
  let toastTimer = 0;
  let confettiTimer = 0;
  let confettiParts = [];
  let lastCheer = null;
  let speechRateMode = "normal";
  let cachedCanto = null;
  let cachedMando = null;

  function setSpeed(mode) {
    speechRateMode = mode === "slow" ? "slow" : "normal";
    const isSlow = speechRateMode === "slow";
    speedNormalBtn.classList.toggle("active", !isSlow);
    speedNormalBtn.setAttribute("aria-pressed", String(!isSlow));
    speedSlowBtn.classList.toggle("active", isSlow);
    speedSlowBtn.setAttribute("aria-pressed", String(isSlow));
  }

  function voiceBlob(v) { return ((v.lang || "") + " " + (v.name || "")).toLowerCase(); }
  function pickVoice(preferHK) {
    if (!("speechSynthesis" in window)) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    if (!voices.length) return null;
    let best = null, bestScore = 0;
    voices.forEach(function (v) {
      const blob = voiceBlob(v);
      let s = 0;
      if (preferHK) {
        if (/^zh[-_]hk$/i.test(v.lang)) s += 100;
        if (/hong kong|yue|cantonese|粵|粤/.test(blob)) s += 60;
      } else {
        if (/^zh[-_]cn$/i.test(v.lang)) s += 100;
        if (/xiaoxiao|putonghua|mandarin|普通话|普通話/.test(blob)) s += 40;
      }
      if (s > bestScore) { bestScore = s; best = v; }
    });
    return best || voices.find(function (v) { return /^zh/i.test(v.lang || ""); }) || null;
  }
  function refreshVoices() {
    cachedCanto = pickVoice(true);
    cachedMando = pickVoice(false);
  }
  if ("speechSynthesis" in window) {
    refreshVoices();
    window.speechSynthesis.onvoiceschanged = refreshVoices;
  }

  function recordedSrcForChar(item, slow) {
    const n = String(item.n).padStart(2, "0");
    return "voice/c" + n + (slow ? "-slow" : "") + ".mp3?v=1";
  }
  function recordedCheerSrc(text) {
    if (text === "嘩！你真係好勁呀，軒軒！") return "voice/cheer-high.mp3?v=1";
    if (text === "軒軒，你已經做得好好，你下次可以再好啲㗎！") return "voice/cheer-mid.mp3?v=2";
    if (text === "軒軒，下次再加油，你一定得的！") return "voice/cheer-low.mp3?v=1";
    return null;
  }
  function stopRecordedVoice() {
    const a = document.getElementById("voicePlayer");
    if (!a) return;
    try { a.pause(); a.onended = null; a.onerror = null; } catch (err) {}
  }
  function playRecorded(src, onend) {
    const a = document.getElementById("voicePlayer");
    if (!a) return false;
    stopRecordedVoice();
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    a.muted = false; a.volume = 1; a.src = src;
    let settled = false;
    function done() { if (settled) return; settled = true; if (onend) onend(); }
    a.onended = done; a.onerror = done;
    try {
      const p = a.play();
      if (p && p.catch) p.catch(function () { done(); });
      return true;
    } catch (err) { done(); return false; }
  }
  function speakMandarinChar(item, onend) {
    const slow = speechRateMode === "slow";
    const src = recordedSrcForChar(item, slow);
    if (src) return playRecorded(src, onend);
    if (!("speechSynthesis" in window)) { if (onend) onend(); return false; }
    window.speechSynthesis.cancel(); stopRecordedVoice();
    const utter = new SpeechSynthesisUtterance(item.ch);
    const voice = cachedMando || pickVoice(false);
    if (voice) { utter.voice = voice; utter.lang = voice.lang || "zh-CN"; }
    else utter.lang = "zh-CN";
    utter.rate = slow ? 0.55 : 0.92;
    if (onend) { utter.onend = onend; utter.onerror = onend; }
    window.speechSynthesis.speak(utter);
    return true;
  }
  function speakCantonese(text, opts) {
    const src = recordedCheerSrc(text);
    if (src) return playRecorded(src, opts && opts.onend);
    if (!("speechSynthesis" in window)) { if (opts && opts.onend) opts.onend(); return false; }
    window.speechSynthesis.cancel(); stopRecordedVoice();
    const utter = new SpeechSynthesisUtterance(text);
    const voice = cachedCanto || pickVoice(true);
    if (voice) { utter.voice = voice; utter.lang = voice.lang || "zh-HK"; }
    else utter.lang = "zh-HK";
    utter.rate = (opts && opts.rate) || 0.95;
    utter.pitch = (opts && opts.pitch) || 1.1;
    if (opts && opts.onend) { utter.onend = opts.onend; utter.onerror = opts.onend; }
    window.speechSynthesis.speak(utter);
    return true;
  }
  function cheerLines(score) {
    if (score >= 90) return { tier: 3, bubble: "嘩！你真係好勁呀，軒軒！", speak: "嘩！你真係好勁呀，軒軒！", pitch: 1.28, rate: 1.05 };
    if (score >= 50) return { tier: 2, bubble: "軒軒，你已經做得好好，你下次可以再好啲㗎！", speak: "軒軒，你已經做得好好，你下次可以再好啲㗎！", pitch: 1.2, rate: 1.02 };
    return { tier: 1, bubble: "軒軒，下次再加油，你一定得的！", speak: "軒軒，下次再加油，你一定得的！", pitch: 1.15, rate: 1.0 };
  }
  function setCheerSpeaking(isSpeaking) {
    cheerVoiceBtn.classList.toggle("is-speaking", isSpeaking);
    const label = cheerVoiceBtn.querySelector(".voice-label");
    if (label) label.textContent = isSpeaking ? "打氣緊…" : "聽打氣聲";
  }
  function speakCheer(cheer) {
    if (!cheer) return;
    setCheerSpeaking(true);
    const ok = speakCantonese(cheer.speak, { rate: cheer.rate || 1.0, pitch: cheer.pitch || 1.2, onend: function () { setCheerSpeaking(false); } });
    if (!ok) setCheerSpeaking(false);
  }

  function unlockAudio() {
    if (audioUnlocked) return;
    audioUnlocked = true;
    ["sfxCorrect","sfxWrong","sfxCoin","sfxStreak","sfxBox","sfxComplete","sfxTap","voicePlayer","introAudio"].forEach(function (id) {
      const a = document.getElementById(id);
      if (!a) return;
      a.muted = true;
      const p = a.play();
      if (p && p.then) p.then(function () { a.pause(); a.currentTime = 0; a.muted = false; }).catch(function () { a.muted = false; });
      else a.muted = false;
    });
  }
  function playSfx(id) {
    const a = document.getElementById(id);
    if (!a) return;
    try {
      const n = a.cloneNode(true);
      n.muted = false; n.volume = 1;
      n.addEventListener("ended", function () { if (n.parentNode) n.parentNode.removeChild(n); });
      document.body.appendChild(n);
      const p = n.play();
      if (p && p.catch) p.catch(function () { if (n.parentNode) n.parentNode.removeChild(n); });
    } catch (err) {}
  }

  function showToast(text) {
    toastEl.textContent = text;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 1600);
  }
  function burstAtCard(kinds) {
    const rect = cardEl.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height * 0.28;
    const bits = kinds || ["★","✦","✨","●","◆"];
    const colors = ["#7b5cff","#8ec8ff","#c9d2e8","#e8b05a","#a78bfa","#60a5fa","#f5d0fe"];
    for (let i = 0; i < 28; i++) {
      const el = document.createElement("span");
      el.className = "fx-bit";
      el.textContent = bits[i % bits.length];
      const ang = (Math.PI * 2 * i) / 28 + Math.random() * 0.35;
      const dist = 90 + Math.random() * 140;
      el.style.left = cx + "px"; el.style.top = cy + "px";
      el.style.fontSize = (26 + Math.random() * 18) + "px";
      el.style.color = colors[i % colors.length];
      el.style.setProperty("--dx", Math.cos(ang) * dist + "px");
      el.style.setProperty("--dy", Math.sin(ang) * dist - 30 + "px");
      el.style.setProperty("--rot", (Math.random() * 120 - 60) + "deg");
      burstLayer.appendChild(el);
      setTimeout(function () { el.remove(); }, 1250);
    }
  }
  function showMysteryBox(n) {
    boxTitle.textContent = "攞到 " + n + " 粒星！";
    boxOverlay.classList.remove("hidden");
    playSfx("sfxBox");
    burstAtCard(["★","✦","★"]);
    setTimeout(function () { boxOverlay.classList.add("hidden"); }, 2600);
  }
  boxOverlay.addEventListener("click", function () { boxOverlay.classList.add("hidden"); });

  function startConfetti() {
    confettiLayer.classList.remove("hidden");
    const ctx = confettiCanvas.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    const W = window.innerWidth, H = window.innerHeight;
    confettiCanvas.width = Math.floor(W * dpr);
    confettiCanvas.height = Math.floor(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const colors = ["#7b5cff","#8ec8ff","#c9d2e8","#e8b05a","#a78bfa","#60a5fa","#f5d0fe","#ffffff","#ddd6fe"];
    confettiParts = [];
    for (let i = 0; i < 180; i++) {
      confettiParts.push({
        x: Math.random() * W, y: -20 - Math.random() * H * 0.55,
        w: 7 + Math.random() * 9, h: 9 + Math.random() * 10,
        vx: -1.6 + Math.random() * 3.2, vy: 2.4 + Math.random() * 3.6,
        rot: Math.random() * 6, vr: -0.28 + Math.random() * 0.56,
        color: colors[i % colors.length], r: Math.random() < 0.4, star: Math.random() < 0.22
      });
    }
    const t0 = performance.now();
    function tick(now) {
      const elapsed = now - t0;
      ctx.clearRect(0, 0, W, H);
      confettiParts.forEach(function (p) {
        p.x += p.vx; p.y += p.vy; p.rot += p.vr;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.color;
        if (p.star) {
          ctx.beginPath();
          for (let s = 0; s < 5; s++) {
            const a = -Math.PI / 2 + s * Math.PI * 2 / 5;
            const r1 = p.w * 0.7, r2 = p.w * 0.3;
            ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
            ctx.lineTo(Math.cos(a + Math.PI / 5) * r2, Math.sin(a + Math.PI / 5) * r2);
          }
          ctx.closePath(); ctx.fill();
        } else if (p.r) { ctx.beginPath(); ctx.arc(0, 0, p.w * 0.55, 0, Math.PI * 2); ctx.fill(); }
        else ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });
      if (elapsed < 4500) confettiTimer = requestAnimationFrame(tick);
      else { ctx.clearRect(0, 0, W, H); confettiLayer.classList.add("hidden"); }
    }
    cancelAnimationFrame(confettiTimer);
    confettiTimer = requestAnimationFrame(tick);
  }

  function popStarHud() {
    starCountEl.parentElement.classList.remove("pop");
    void starCountEl.parentElement.offsetWidth;
    starCountEl.parentElement.classList.add("pop");
  }
  function celebrateCard() {
    cardEl.classList.remove("celebrate");
    void cardEl.offsetWidth;
    cardEl.classList.add("celebrate");
  }
  function updateHud() {
    starCountEl.textContent = String(stars);
    const total = deck.length || 20;
    const current = deck.length ? Math.min(currentIndex + 1, total) : 0;
    counterEl.textContent = current ? (current + " / " + total) : "";
    progressFillEl.style.width = total ? Math.round((results.length / total) * 100) + "%" : "0%";
  }

  function applyReward(correct, isOverride, prevCorrect) {
    if (isOverride) {
      if (prevCorrect && !correct) { stars = Math.max(0, stars - 1); streak = 0; updateHud(); }
      else if (!prevCorrect && correct) {
        stars += 1; streak += 1; updateHud(); playSfx("sfxCoin"); burstAtCard(["★","●"]);
        if (stars > 0 && stars % 10 === 0) showMysteryBox(stars);
      }
      return;
    }
    if (correct) {
      stars += 1; streak += 1; updateHud();
      playSfx("sfxCorrect");
      setTimeout(function () { playSfx("sfxCoin"); }, 90);
      burstAtCard(["★","✦","✨","●"]); celebrateCard(); popStarHud();
      if (streak === 3 || streak === 5 || streak === 8) { showToast("連對 " + streak + " 題！"); playSfx("sfxStreak"); }
      if (stars > 0 && stars % 10 === 0) {
        setTimeout(function () { showMysteryBox(stars); }, (streak === 3 || streak === 5 || streak === 8) ? 700 : 200);
      }
    } else { streak = 0; updateHud(); playSfx("sfxWrong"); }
  }

  function shownValue(field) {
    if (field === "py") return displayPy(inputs.py);
    return inputs[field] || "";
  }
  function refreshFieldUI(field) {
    const shown = shownValue(field);
    const el = valEls[field];
    if (!shown) {
      el.textContent = "撳呢度輸入";
      el.classList.add("empty");
    } else {
      el.textContent = shown;
      el.classList.remove("empty");
    }
  }
  function refreshAllInputs() {
    ["py", "ipa", "zy"].forEach(refreshFieldUI);
  }

  function setActiveField(field) {
    activeField = field;
    ["py", "ipa", "zy"].forEach(function (f) {
      fieldEls[f].classList.toggle("active", f === field);
    });
    document.getElementById("tabPy").classList.toggle("active", field === "py");
    document.getElementById("tabIpa").classList.toggle("active", field === "ipa");
    document.getElementById("tabZy").classList.toggle("active", field === "zy");
    kbPy.classList.toggle("hidden", field !== "py");
    kbIpa.classList.toggle("hidden", field !== "ipa");
    kbZy.classList.toggle("hidden", field !== "zy");
  }

  function setPhase(p) {
    phase = p;
    const writing = p === "writing";
    const judged = p === "judged";
    kbPy.classList.toggle("hidden", !writing || activeField !== "py");
    kbIpa.classList.toggle("hidden", !writing || activeField !== "ipa");
    kbZy.classList.toggle("hidden", !writing || activeField !== "zy");
    document.querySelector(".kb-tabs").classList.toggle("hidden", !writing);
    submitBtn.classList.toggle("hidden", !writing);
    retryWriteBtn.classList.toggle("hidden", !judged);
    nextBtn.classList.toggle("hidden", !judged);
    overrideRow.classList.toggle("hidden", !judged);
    statusEl.textContent = writing ? "寫三種" : "已交卷";
  }

  function clearJudgementChrome() {
    ["py", "ipa", "zy"].forEach(function (f) {
      fieldEls[f].classList.remove("is-ok", "is-bad");
      markEls[f].textContent = "";
      markEls[f].className = "field-mark";
      ansEls[f].classList.add("hidden");
      ansEls[f].textContent = "";
    });
    itemVerdictEl.classList.add("hidden");
    itemVerdictEl.textContent = "";
    cardEl.classList.remove("is-right", "is-wrong", "celebrate");
  }

  function renderCard(autoSpeak) {
    const item = deck[currentIndex];
    if (!item) return;
    inputs = { py: "", ipa: "", zy: "" };
    refreshAllInputs();
    clearJudgementChrome();
    charBigEl.textContent = item.ch;
    setActiveField("py");
    setPhase("writing");
    updateHud();
    noticeEl.textContent = "";
    if (autoSpeak) setTimeout(function () { speakMandarinChar(item); }, 180);
  }

  function showItemJudgement(detail, overall) {
    setPhase("judged");
    cardEl.classList.toggle("is-right", !!overall);
    cardEl.classList.toggle("is-wrong", !overall);
    itemVerdictEl.classList.remove("hidden");
    itemVerdictEl.className = "item-verdict " + (overall ? "ok" : "bad");
    itemVerdictEl.textContent = overall ? "✓ 三種都啱！" : "✕ 睇下邊格唔啱";
    const item = deck[currentIndex];
    ["py", "ipa", "zy"].forEach(function (f) {
      const ok = detail[f];
      fieldEls[f].classList.toggle("is-ok", !!ok);
      fieldEls[f].classList.toggle("is-bad", !ok);
      markEls[f].textContent = ok ? "✓" : "✕";
      markEls[f].className = "field-mark " + (ok ? "ok" : "bad");
      ansEls[f].classList.remove("hidden");
      const label = f === "py" ? item.py : (f === "ipa" ? item.ipa : item.zy);
      ansEls[f].textContent = "正確：" + label;
    });
  }

  function judgeFields() {
    const item = deck[currentIndex];
    const pyShown = displayPy(inputs.py);
    const detail = {
      py: pyEqual(pyShown, item.py),
      ipa: ipaEqual(inputs.ipa, item.ipa),
      zy: zyEqual(inputs.zy, item.zy)
    };
    const overall = detail.py && detail.ipa && detail.zy;
    return { detail: detail, overall: overall, input: { py: pyShown, ipa: inputs.ipa, zy: inputs.zy } };
  }

  function submitAuto() {
    if (phase !== "writing") return;
    const item = deck[currentIndex];
    if (!item) return;
    if (!inputs.py.trim() || !inputs.ipa.trim() || !inputs.zy.trim()) {
      noticeEl.textContent = "三格都要寫晒先可以交卷呀。";
      playSfx("sfxTap");
      return;
    }
    const judged = judgeFields();
    results.push({ item: item, correct: judged.overall, detail: judged.detail, input: judged.input, rewarded: judged.overall });
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    applyReward(judged.overall, false, null);
    showItemJudgement(judged.detail, judged.overall);
  }

  function overrideAnswer(isCorrect) {
    if (phase !== "judged") return;
    const entry = results[results.length - 1];
    if (!entry || entry.item !== deck[currentIndex]) return;
    const prev = entry.correct;
    if (prev === isCorrect) return;
    entry.correct = isCorrect;
    entry.overridden = true;
    if (isCorrect) entry.detail = { py: true, ipa: true, zy: true };
    applyReward(isCorrect, true, prev);
    entry.rewarded = isCorrect;
    showItemJudgement(entry.detail || { py: isCorrect, ipa: isCorrect, zy: isCorrect }, isCorrect);
  }

  function retryWrite() {
    if (phase !== "judged") return;
    const entry = results[results.length - 1];
    if (entry && entry.item === deck[currentIndex]) {
      if (entry.rewarded) {
        stars = Math.max(0, stars - 1);
        if (entry.correct) streak = Math.max(0, streak - 1);
        entry.rewarded = false;
      }
      results.pop();
    }
    renderCard(true);
  }

  function goNext() {
    if (phase !== "judged") return;
    if (currentIndex >= deck.length - 1) { showResults(); return; }
    currentIndex += 1;
    renderCard(true);
  }

  function showBatchView() {
    quizViewEl.classList.add("hidden");
    resultsViewEl.classList.add("hidden");
    batchViewEl.classList.remove("hidden");
    wrapEl.classList.add("batch-mode");
    wrapEl.classList.remove("results-mode");
    document.documentElement.classList.remove("results-page");
    counterEl.textContent = "";
    progressFillEl.style.width = "0%";
  }
  function itemsForSpec(spec) {
    const parts = String(spec).split("-");
    return ALL_ITEMS.slice(parseInt(parts[0], 10), parseInt(parts[1], 10));
  }
  function shuffleItems(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function startRound(spec, fromBatchClick) {
    lastBatchSpec = spec || lastBatchSpec;
    let items = itemsForSpec(lastBatchSpec);
    if (shuffleOpt.checked) items = shuffleItems(items);
    deck = items; currentIndex = 0; results = []; stars = 0; streak = 0;
    batchViewEl.classList.add("hidden");
    resultsViewEl.classList.add("hidden");
    quizViewEl.classList.remove("hidden");
    wrapEl.classList.remove("batch-mode", "results-mode");
    document.documentElement.classList.remove("results-page");
    setSpeed("normal");
    updateHud();
    renderCard(true);
    if (fromBatchClick) playSfx("sfxTap");
  }

  function showResults() {
    quizViewEl.classList.add("hidden");
    batchViewEl.classList.add("hidden");
    resultsViewEl.classList.remove("hidden");
    wrapEl.classList.add("results-mode");
    document.documentElement.classList.add("results-page");
    const right = results.filter(function (r) { return r.correct; }).length;
    const score = results.length ? Math.round((right / results.length) * 100) : 0;
    scoreValueEl.textContent = String(score);
    summaryRightPill.textContent = "✓ 啱 " + right + " 題";
    summaryWrongPill.textContent = "✕ 唔啱 " + (results.length - right) + " 題";
    summaryStarPill.textContent = "★ " + stars;
    const cheer = cheerLines(score);
    lastCheer = cheer;
    cheerBubbleEl.textContent = cheer.bubble;
    resultsList.innerHTML = "";
    results.forEach(function (r) {
      const row = document.createElement("button");
      row.type = "button";
      row.className = "result-row";
      const d = r.detail || {};
      row.innerHTML = '<div class="han">' + r.item.ch + '</div>' +
        '<div><div class="py">' + r.item.py + " · " + r.item.ipa + " · " + r.item.zy + '</div>' +
        '<div class="meta">你寫：' + (r.input ? (r.input.py + " / " + r.input.ipa + " / " + r.input.zy) : "—") +
        "　拼音" + (d.py ? "✓" : "✕") + " IPA" + (d.ipa ? "✓" : "✕") + " 注音" + (d.zy ? "✓" : "✕") + "</div></div>" +
        '<div class="mark ' + (r.correct ? "ok" : "bad") + '">' + (r.correct ? "✓" : "✕") + "</div>";
      row.addEventListener("click", function () { unlockAudio(); speakMandarinChar(r.item); });
      resultsList.appendChild(row);
    });
    playSfx("sfxComplete");
    startConfetti();
    setTimeout(function () { speakCheer(cheer); }, 280);
  }

  // --- keyboards ---
  function appendKey(row, label, payload, extraClass) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "kb-key" + (extraClass ? " " + extraClass : "");
    b.textContent = label;
    Object.keys(payload).forEach(function (k) { b.setAttribute("data-" + k, payload[k]); });
    row.appendChild(b);
  }
  function makeRow(parent) {
    const row = document.createElement("div");
    row.className = "kb-row";
    parent.appendChild(row);
    return row;
  }
  function buildPyKb() {
    kbPy.innerHTML = "";
    const rows = [
      ["q","w","e","r","t","y","u","i","o","p"],
      ["a","s","d","f","g","h","j","k","l"],
      ["z","x","c","v","b","n","m","ü"]
    ];
    rows.forEach(function (keys) {
      const row = makeRow(kbPy);
      keys.forEach(function (k) { appendKey(row, k === "v" ? "v/ü" : k, { k: k }, k === "ü" ? "wide" : ""); });
    });
    const tones = makeRow(kbPy);
    [["1","1 ˉ"],["2","2 ˊ"],["3","3 ˇ"],["4","4 ˋ"],["5","˙"]].forEach(function (t) {
      appendKey(tones, t[1], { tone: t[0] }, "tone");
    });
    const acts = makeRow(kbPy);
    appendKey(acts, "刪除", { act: "back" }, "wide danger");
    appendKey(acts, "清除", { act: "clear" }, "wide");
  }
  function buildIpaKb() {
    kbIpa.innerHTML = "";
    const groups = [
      ["p","pʰ","t","tʰ","k","kʰ","f","m","n","l","x"],
      ["tɕ","tɕʰ","ɕ","tʂ","tʂʰ","ʂ","ʐ","ts","tsʰ","s"],
      ["i","u","y","a","ʌ","o","ɤ","ɛ","æ","ə","ɿ","ʅ"],
      ["ai","ei","au","ou","iau","iou","uai","uei"],
      ["an","ən","ʌŋ","aŋ","əŋ","iɛn","in","iŋ","uan","uən","uŋ","yæn","yn","yŋ"],
      ["ʰ","ŋ","ʐʅ"]
    ];
    groups.forEach(function (keys) {
      const row = makeRow(kbIpa);
      keys.forEach(function (k) { appendKey(row, k, { ipa: k }, "ipa"); });
    });
    const tones = makeRow(kbIpa);
    [["55","⁵⁵"],["35","³⁵"],["214","²¹⁴"],["51","⁵¹"]].forEach(function (t) {
      appendKey(tones, t[1], { ipatone: t[0] }, "tone");
    });
    const acts = makeRow(kbIpa);
    appendKey(acts, "刪除", { act: "back" }, "wide danger");
    appendKey(acts, "清除", { act: "clear" }, "wide");
  }
  function buildZyKb() {
    kbZy.innerHTML = "";
    const initials = ["ㄅ","ㄆ","ㄇ","ㄈ","ㄉ","ㄊ","ㄋ","ㄌ","ㄍ","ㄎ","ㄏ","ㄐ","ㄑ","ㄒ","ㄓ","ㄔ","ㄕ","ㄖ","ㄗ","ㄘ","ㄙ"];
    const finals = ["ㄚ","ㄛ","ㄜ","ㄝ","ㄞ","ㄟ","ㄠ","ㄡ","ㄢ","ㄣ","ㄤ","ㄥ","ㄦ","ㄧ","ㄨ","ㄩ"];
    let row = makeRow(kbZy);
    initials.forEach(function (k, i) {
      if (i && i % 11 === 0) row = makeRow(kbZy);
      appendKey(row, k, { zy: k }, "zy");
    });
    row = makeRow(kbZy);
    finals.forEach(function (k) { appendKey(row, k, { zy: k }, "zy"); });
    const tones = makeRow(kbZy);
    [["ˉ","ˉ"],["ˊ","ˊ"],["ˇ","ˇ"],["ˋ","ˋ"],["˙","˙"]].forEach(function (t) {
      appendKey(tones, t[1], { zy: t[0] }, "tone zy");
    });
    const acts = makeRow(kbZy);
    appendKey(acts, "刪除", { act: "back" }, "wide danger");
    appendKey(acts, "清除", { act: "clear" }, "wide");
  }
  buildPyKb(); buildIpaKb(); buildZyKb();

  function handleAct(act) {
    if (act === "back") inputs[activeField] = inputs[activeField].slice(0, -1);
    else if (act === "clear") inputs[activeField] = "";
    refreshFieldUI(activeField);
  }

  function onKbClick(e) {
    const btn = e.target.closest("button");
    if (!btn || phase !== "writing") return;
    playSfx("sfxTap");
    const act = btn.getAttribute("data-act");
    if (act) { handleAct(act); return; }

    if (activeField === "py") {
      const tone = btn.getAttribute("data-tone");
      const k = btn.getAttribute("data-k");
      if (tone) {
        let base = inputs.py.replace(/[1-5]$/, "");
        base = base.split("").map(function (ch) { return MARK_TO_PLAIN[ch] ? MARK_TO_PLAIN[ch].base : ch; }).join("");
        if (!base) return;
        inputs.py = base + tone;
      } else if (k) {
        const ch = (k === "v" || k === "ü") ? "ü" : k;
        if (/[1-5]$/.test(inputs.py)) inputs.py = inputs.py.replace(/[1-5]$/, "") + ch;
        else inputs.py += ch;
      }
      refreshFieldUI("py");
      return;
    }
    if (activeField === "ipa") {
      const ipa = btn.getAttribute("data-ipa");
      const ipatone = btn.getAttribute("data-ipatone");
      if (ipatone) {
        // replace trailing tone
        let body = inputs.ipa;
        body = toAsciiToneDigits(body);
        ["214","55","35","51"].forEach(function (t) {
          if (body.endsWith(t)) body = body.slice(0, -t.length);
        });
        // also strip superscripts at end
        body = body.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+$/g, "");
        const map = { "55":"⁵⁵", "35":"³⁵", "214":"²¹⁴", "51":"⁵¹" };
        inputs.ipa = body + map[ipatone];
      } else if (ipa) {
        inputs.ipa += ipa;
      }
      refreshFieldUI("ipa");
      return;
    }
    if (activeField === "zy") {
      const zy = btn.getAttribute("data-zy");
      if (zy) inputs.zy += zy;
      refreshFieldUI("zy");
    }
  }
  kbPy.addEventListener("click", onKbClick);
  kbIpa.addEventListener("click", onKbClick);
  kbZy.addEventListener("click", onKbClick);

  ["py", "ipa", "zy"].forEach(function (f) {
    fieldEls[f].addEventListener("click", function () {
      if (phase !== "writing") return;
      playSfx("sfxTap");
      setActiveField(f);
    });
  });
  document.querySelectorAll(".kb-tab").forEach(function (tab) {
    tab.addEventListener("click", function () {
      if (phase !== "writing") return;
      playSfx("sfxTap");
      setActiveField(tab.getAttribute("data-kb"));
    });
  });

  window.addEventListener("keydown", function (e) {
    if (phase !== "writing" || quizViewEl.classList.contains("hidden")) return;
    if (e.key === "Tab") {
      e.preventDefault();
      const order = ["py", "ipa", "zy"];
      setActiveField(order[(order.indexOf(activeField) + (e.shiftKey ? 2 : 1)) % 3]);
      return;
    }
    if (e.key === "Backspace") {
      e.preventDefault();
      inputs[activeField] = inputs[activeField].slice(0, -1);
      refreshFieldUI(activeField);
      return;
    }
    if (e.key === "Enter") { e.preventDefault(); submitAuto(); return; }
    if (activeField === "py") {
      if (/^[a-zA-Z]$/.test(e.key)) {
        e.preventDefault();
        const ch = e.key.toLowerCase() === "v" ? "ü" : e.key.toLowerCase();
        if (/[1-5]$/.test(inputs.py)) inputs.py = inputs.py.replace(/[1-5]$/, "") + ch;
        else inputs.py += ch;
        refreshFieldUI("py");
      } else if (/^[1-5]$/.test(e.key)) {
        e.preventDefault();
        let base = inputs.py.replace(/[1-5]$/, "");
        base = base.split("").map(function (ch) { return MARK_TO_PLAIN[ch] ? MARK_TO_PLAIN[ch].base : ch; }).join("");
        if (!base) return;
        inputs.py = base + e.key;
        refreshFieldUI("py");
      }
    } else if (activeField === "ipa") {
      if (e.key.length === 1 && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        inputs.ipa += e.key;
        refreshFieldUI("ipa");
      }
    } else if (activeField === "zy") {
      if (e.key.length === 1 && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        inputs.zy += e.key;
        refreshFieldUI("zy");
      }
    }
  });

  submitBtn.addEventListener("click", function () { playSfx("sfxTap"); submitAuto(); });
  replayBtn.addEventListener("click", function () {
    unlockAudio(); playSfx("sfxTap");
    const item = deck[currentIndex];
    if (item) speakMandarinChar(item);
  });
  retryWriteBtn.addEventListener("click", function () { playSfx("sfxTap"); retryWrite(); });
  nextBtn.addEventListener("click", function () { playSfx("sfxTap"); goNext(); });
  overrideRightBtn.addEventListener("click", function () { playSfx("sfxTap"); overrideAnswer(true); });
  overrideWrongBtn.addEventListener("click", function () { playSfx("sfxTap"); overrideAnswer(false); });
  speedNormalBtn.addEventListener("click", function () { setSpeed("normal"); playSfx("sfxTap"); });
  speedSlowBtn.addEventListener("click", function () { setSpeed("slow"); playSfx("sfxTap"); });
  restartBtn.addEventListener("click", function () { unlockAudio(); playSfx("sfxTap"); startRound(lastBatchSpec, false); });
  pickBatchBtn.addEventListener("click", function () { unlockAudio(); playSfx("sfxTap"); showBatchView(); });
  cheerVoiceBtn.addEventListener("click", function (e) { e.stopPropagation(); unlockAudio(); speakCheer(lastCheer); });
  document.querySelectorAll(".batch-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      unlockAudio(); playSfx("sfxTap"); startRound(btn.getAttribute("data-batch"), true);
    });
  });

  // cover enter
  let coverFinished = false, introStarted = false, introToken = 0;
  function finishCoverAndEnter() {
    if (coverFinished) return;
    coverFinished = true;
    if (introAudio) { try { introAudio.pause(); } catch (err) {} }
    coverViewEl.classList.add("hidden");
    wrapEl.classList.remove("hidden");
    document.documentElement.classList.remove("cover-page");
    showBatchView();
  }
  function exitAfterIntro() { setTimeout(finishCoverAndEnter, INTRO_EXIT_MS); }
  function setCoverPlaying(isPlaying) {
    coverStartBtn.classList.toggle("is-playing", isPlaying);
    coverStartBtn.classList.toggle("is-waiting", !isPlaying);
    coverStartBtn.disabled = false;
    coverStartBtn.textContent = isPlaying ? "點一下進入練習" : "點一下開始";
  }
  function isMp3ActuallyPlaying() {
    return introAudio && !introAudio.paused && !introAudio.ended && introAudio.currentTime > 0;
  }
  function isSpeechActuallyPlaying() {
    return ("speechSynthesis" in window) && window.speechSynthesis.speaking;
  }
  function playIntroSpeech(token) {
    return new Promise(function (resolve) {
      if (!("speechSynthesis" in window)) { resolve(false); return; }
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(INTRO_LINE);
      const voice = cachedCanto || pickVoice(true);
      if (voice) { utter.voice = voice; utter.lang = voice.lang || "zh-HK"; }
      else utter.lang = "zh-HK";
      utter.rate = 0.92; utter.pitch = 1.12;
      let settled = false;
      function done(ok) { if (settled) return; settled = true; resolve(ok); }
      utter.onend = function () { if (token === introToken) done(true); };
      utter.onerror = function () { done(false); };
      window.speechSynthesis.speak(utter);
      setTimeout(function () { if (isSpeechActuallyPlaying()) done(true); }, 400);
    });
  }
  function armIntroExit(token) {
    let done = false, timer = 0;
    function go() {
      if (done) return;
      done = true;
      if (introAudio) {
        introAudio.removeEventListener("ended", go);
        introAudio.removeEventListener("error", go);
      }
      clearTimeout(timer);
      if (token === introToken && !coverFinished) exitAfterIntro();
    }
    if (introAudio) {
      introAudio.addEventListener("ended", go);
      introAudio.addEventListener("error", go);
      if (introAudio.ended) { go(); return; }
    }
    const dur = (introAudio && isFinite(introAudio.duration) && introAudio.duration > 0) ? introAudio.duration : 5;
    timer = setTimeout(go, Math.round(dur * 1000) + 800);
  }
  async function startIntroFromGesture() {
    if (coverFinished) return;
    if (introStarted) { finishCoverAndEnter(); return; }
    introStarted = true;
    introToken += 1;
    const token = introToken;
    unlockAudio(); refreshVoices(); setCoverPlaying(true);
    let usedMp3 = false;
    if (introAudio) {
      try {
        introAudio.currentTime = 0;
        const p = introAudio.play();
        if (p && p.then) await p;
        usedMp3 = true;
      } catch (err) { usedMp3 = isMp3ActuallyPlaying(); }
    }
    if (coverFinished || token !== introToken) return;
    if (usedMp3) { armIntroExit(token); return; }
    const speechOk = await playIntroSpeech(token);
    if (coverFinished || token !== introToken) return;
    if (speechOk) {
      const waitEnd = function () {
        if (coverFinished || token !== introToken) return;
        if (!isSpeechActuallyPlaying()) exitAfterIntro();
        else setTimeout(waitEnd, 200);
      };
      setTimeout(waitEnd, 800);
      setTimeout(function () { if (token === introToken && !coverFinished) exitAfterIntro(); }, 6000);
    } else exitAfterIntro();
  }
  coverStartBtn.addEventListener("click", function (e) { e.stopPropagation(); startIntroFromGesture(); });
  coverViewEl.addEventListener("click", function () { startIntroFromGesture(); });
})();
