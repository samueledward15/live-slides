// ===== Themes + slide types + renderer. Shared by the editor, the screen, the remote, the phones and the export. =====
const B = "/studio/themes/", OLD = "/themes/";
// Decorative elements: x,y,w,h in stage px (1600x900), written for Arabic (RTL); English decks mirror them.
// off = hidden until switched on · flow = lives in the layout, so it can only be hidden
const SAM_BLOCKS = `<svg viewBox="50 0 572 900"><rect x="50" y="-60" width="350" height="320" rx="48" fill="#D7E5F5"/><rect x="50" y="292" width="350" height="700" rx="48" fill="#F7D9CA"/><rect x="432" y="-60" width="190" height="540" rx="48" fill="#1E2A3B"/><rect x="432" y="512" width="190" height="170" rx="48" fill="#FCE7B2"/><rect x="432" y="714" width="190" height="280" rx="48" fill="#D9E8D0"/><rect x="470" y="60" width="114" height="32" rx="16" fill="#FCE7B2"/><rect x="470" y="124" width="80" height="32" rx="16" fill="#D7E5F5"/><rect x="470" y="188" width="114" height="32" rx="16" fill="#D9E8D0"/><rect x="470" y="252" width="62" height="32" rx="16" fill="#F7D9CA"/><circle cx="150" cy="130" r="42" fill="#fff"/><rect x="216" y="114" width="130" height="32" rx="16" fill="#fff"/><circle cx="527" cy="597" r="42" fill="#fff"/><rect x="470" y="764" width="114" height="32" rx="16" fill="#fff"/></svg>`;
const NICHE = `<svg viewBox="0 0 560 900" stroke="#2b1d14" stroke-width="5" stroke-linejoin="round"><path d="M60 930V330A220 220 0 0 1 500 330V930Z" fill="#1f3a75"/><path d="M96 930V332A184 184 0 0 1 464 332V930Z" fill="none" stroke="#d4952a" stroke-width="5"/><g stroke="#d4952a" stroke-width="9" stroke-linecap="round">${[-80, -60, -40, -20, 0, 20, 40, 60, 80].map((a) => `<path d="M280 208V178" transform="rotate(${a} 280 380)"/>`).join("")}</g></svg>`;
let plaidN = 0;   // each copy needs its own pattern id: a hidden twin would switch it off in print
const PLAID = () => { const id = "zyp" + ++plaidN; return `<svg viewBox="0 0 600 760" preserveAspectRatio="xMidYMid slice"><defs><pattern id="${id}" width="76" height="76" patternUnits="userSpaceOnUse"><rect width="76" height="76" fill="#B67D52"/><path d="M38 0V76M0 38H76" stroke="#5A3829" stroke-opacity=".5" stroke-width="7"/></pattern></defs><rect x="8" y="22" width="584" height="730" rx="44" fill="#2E0E07"/><rect x="8" y="8" width="584" height="730" rx="44" fill="url(#${id})" stroke="#2E0E07" stroke-width="10"/></svg>`; };
const COVER = ["title", "end"], BIGT = ["title", "section", "end"];
const THEMES = {
  samwill: { name: "Samwill", logo: B + "samwill-mark.svg", icon: B + "samwill-mark.svg", side: 720,
    tones: [["white", "أبيض", "#FFFFFF"], ["mind", "أزرق", "#D7E5F5"], ["do", "أخضر", "#D9E8D0"], ["money", "كاكي", "#EDE3CF"], ["body", "نعناعي", "#CDEBE4"], ["people", "خوخي", "#F7D9CA"], ["showcase", "دهبي", "#FCE7B2"]],
    toneFor: { section: "mind", stat: "showcase", quote: "people", quiz: "mind", wheel: "showcase" },
    els: (t) => COVER.includes(t) ? [{ id: "art", n: "المربعات", x: 50, y: 0, w: 572, h: 900, html: SAM_BLOCKS, mir: 1 }, { id: "hero", n: "سام", x: 88, y: 324, w: 337, h: 590, src: B + (t === "end" ? "sam-celebrate" : "sam") + ".svg" }]
      : t === "section" ? [{ id: "orb", n: "الدايرة الكبيرة", x: -150, y: 520, w: 620, h: 620, html: `<i style="background:#fff;opacity:.5"></i>` }, { id: "orb2", n: "الدايرة الصغيرة", x: 480, y: 620, w: 210, h: 210, html: `<i style="background:var(--accent);opacity:.9"></i>` }] : [],
    lib: [B + "sam.svg", B + "sam-celebrate.svg", B + "samwill-mark.svg"] },
  cota: { name: "COTA", logo: OLD + "cota/logo-mark.svg", icon: OLD + "cota/logo-icon.svg", rule: 1, center: 1,
    tones: [["papyrus", "بردي", "#EFE3CA"], ["cream", "كريمي", "#FBF6EA"], ["wine", "نبيتي", "#5B241E"]], toneFor: { section: "wine", quote: "cream" },
    els: (t) => t === "full" ? [] : [{ id: "orn", n: "زخرفة فوق", x: -150, y: -150, w: 430, h: 430, src: OLD + "cota/orn.svg", o: 75, off: 1 }, ...(t === "half" ? [] : [{ id: "orn2", n: "زخرفة تحت", x: 1360, y: 660, w: 430, h: 430, src: OLD + "cota/orn.svg", o: 60, off: 1 }]),
      ...(BIGT.includes(t) ? [{ id: "braid", n: "الجديلة", x: 0, y: 874, w: 1600, h: 26, html: `<b style="background:url(${OLD}cota/braid-tile.svg) 0 0/auto 26px repeat-x"></b>` }] : [])],
    lib: "arch braid candle capital censer codex coin cross dove hourglass inkwell lamp library pharos scroll seal star".split(" ").map((x) => `${OLD}cota/el/${x}.svg`).concat(OLD + "cota/orn.svg") },
  youtubian: { name: "اليوتيوبي", logo: B + "zy-mark.webp", icon: B + "zy-mark.webp", side: 760, nologo: 1,
    tones: [["cream", "كريمي", "#FFF6EC"], ["white", "أبيض", "#FFFFFF"], ["red", "أحمر", "#E30E0E"], ["dark", "بني غامق", "#1A0B07"], ["tan", "كاروهات", "#F1DCC4"]], toneFor: { section: "red", quote: "tan", quiz: "tan" },
    els: (t) => COVER.includes(t) ? [{ id: "art", n: "الكاروهات", x: 70, y: 74, w: 600, h: 760, html: PLAID() }, { id: "hero", n: "المحقق", x: 60, y: 150, w: 620, h: 620, src: B + "zy-mascot.svg" }]
      : t === "section" ? [{ id: "hero", n: "العدسة", x: 110, y: 190, w: 500, h: 500, src: B + "zy-lens.svg" }]
      : ["half", "full"].includes(t) ? [] : [{ id: "band", n: "شريط الكاروهات", x: 0, y: 0, w: 1600, h: 26, html: `<b class="zy-band"></b>` }],
    lib: [B + "zy-mascot.svg", B + "zy-lens.svg", B + "zy-mark.webp"] },
  siraj: { name: "سراج", logo: OLD + "siraj/mark.svg", icon: OLD + "siraj/mark.svg", rule: 1, side: 700, nologo: 1,
    tones: [["papyrus", "بردي", "#F1E4CB"], ["raised", "كريمي", "#FFFAF0"], ["lapis", "أزرق ليلي", "#14254F"]], toneFor: { section: "lapis", wheel: "lapis" },
    els: (t) => [...(COVER.includes(t) ? [{ id: "art", n: "القوس", x: 90, y: 0, w: 560, h: 900, html: NICHE }, { id: "hero", n: "السراج", x: 210, y: 240, w: 320, h: 320, src: OLD + "siraj/mark.svg" }] : []),
      ...(["half", "full"].includes(t) ? [] : [{ id: "band", n: "الشريط فوق", x: 0, y: 0, w: 1600, h: 24, html: `<b class="sj-band"></b>` }, { id: "band2", n: "الشريط تحت", x: 0, y: 876, w: 1600, h: 24, html: `<b class="sj-band"></b>` }]),
      ...(t === "section" || t === "quote" ? [{ id: "ros", n: "الوردة", x: 90, y: 330, w: 240, h: 240, src: OLD + "siraj/el/rosette-star.svg", off: t === "quote" ? 1 : 0 }] : [])],
    lib: "siraj-lamp rosette-star candle prayer-book c3-name-seal c6-heart-life calendar line-apps line-prints step-further step-key step-read".split(" ").map((x) => `${OLD}siraj/el/${x}.svg`).concat(OLD + "siraj/mark.svg") },
};

// Every type draws from the same fields, so switching type keeps the content.
// f = panel fields · item = labels of one item · max = most items · live = phones answer · g = group in the gallery
const TYPES = {
  title:    { n: "غلاف", g: "أساسي", f: ["kicker", "title", "body"] },
  section:  { n: "فاصل", g: "أساسي", f: ["kicker", "title", "body"] },
  text:     { n: "نص ونقط", g: "أساسي", f: ["kicker", "title", "body", "items"], item: ["النقطة"], max: 6 },
  cards:    { n: "كروت", g: "أساسي", f: ["kicker", "title", "items"], item: ["العنوان", "الشرح"], max: 4 },
  timeline: { n: "خط زمني", g: "أساسي", f: ["kicker", "title", "items"], item: ["المحطة", "الشرح"], max: 6 },
  versus:   { n: "مقارنة", g: "أساسي", f: ["kicker", "title", "items"], item: ["العنوان", "الشرح"], max: 2 },
  stat:     { n: "رقم كبير", g: "أساسي", f: ["kicker", "num", "title", "body"] },
  quote:    { n: "اقتباس", g: "أساسي", f: ["kicker", "title", "body"] },
  end:      { n: "ختام", g: "أساسي", f: ["kicker", "title", "body"] },
  half:     { n: "صورة ونص", g: "صور", f: ["kicker", "title", "body", "image"], flip: 1 },
  full:     { n: "صورة كاملة", g: "صور", f: ["kicker", "title", "body", "image"], flip: 1 },
  trio:     { n: "معرض صور", g: "صور", f: ["kicker", "title", "items"], item: ["الاسم", "الشرح"], pics: 1, max: 4 },
  qr:       { n: "كود لأي لينك", g: "صور", f: ["kicker", "title", "body", "url"] },
  join:     { n: "ادخلوا معانا", g: "تفاعلي", f: ["kicker", "title", "body"], tip: "الكود بيتعمل لوحده أول ما تبدأ العرض." },
  poll:     { n: "تصويت", g: "تفاعلي", f: ["kicker", "title", "items", "many", "hide"], item: ["الاختيار"], max: 6, live: 1, tip: "كل موبايل يصوّت مرة، ويقدر يغيّر رأيه." },
  quiz:     { n: "سؤال بنقط", g: "تفاعلي", f: ["kicker", "title", "items", "secs", "why"], item: ["الإجابة"], right: 1, max: 4, live: 1, tip: "علّم على الإجابة الصح. اللي يجاوب أسرع ياخد نقط أكتر، والعداد بيبدأ لوحده." },
  board:    { n: "ترتيب المتسابقين", g: "تفاعلي", f: ["kicker", "title"], tip: "بيجمع نقط كل أسئلة النقط اللي قبله." },
  compare:  { n: "قبل وبعد", g: "تفاعلي", f: ["kicker", "title", "ref"], live: 1, tip: "بيعيد تصويت قديم، ويقارن رأي الناس قبل وبعد." },
  rank:     { n: "رتّب الأولويات", g: "تفاعلي", f: ["kicker", "title", "items", "hide"], item: ["العنصر"], max: 6, live: 1, tip: "كل واحد يرتّب العناصر، والشاشة تطلع ترتيب المجموعة." },
  scale:    { n: "مقياس ١ لـ ٥", g: "تفاعلي", f: ["kicker", "title", "low", "high", "hide"], live: 1 },
  guess:    { n: "خمّن الرقم", g: "تفاعلي", f: ["kicker", "title", "target", "unit", "why"], live: 1, tip: "الرقم الصح مش بيظهر غير لما تكشفه، وبيطلع أقرب تلاتة." },
  tap:      { n: "دوس على الصورة", g: "تفاعلي", f: ["kicker", "title", "image", "aim", "why"], live: 1, tip: "كل واحد يحط نقطة على الصورة. لو فيه مكان صح، حدده وهيظهر لما تكشف." },
  cloud:    { n: "سحابة كلمات", g: "تفاعلي", f: ["kicker", "title"], live: 1, tip: "لحد ٣ كلمات من كل موبايل." },
  wall:     { n: "حيطة الأفكار", g: "تفاعلي", f: ["kicker", "title"], live: 1, tip: "جمل قصيرة بتظهر كروت على الشاشة." },
  qa:       { n: "أسئلة الناس", g: "تفاعلي", f: ["kicker", "title"], live: 1, tip: "الناس تسأل وتعمل لايك، والأعلى يطلع الأول." },
  wheel:    { n: "اختيار عشوائي", g: "تفاعلي", f: ["kicker", "title", "names"], tip: "بيسحب اسم من اللي دخلوا، أو من أسماء تكتبها إنت." },
};
const FIELD = { kicker: "سطر صغير فوق", title: "العنوان", body: "النص", num: "الرقم", url: "اللينك", low: "معنى ١", high: "معنى ٥", secs: "وقت الإجابة بالثواني", why: "الشرح بعد الكشف", target: "الرقم الصح", unit: "الوحدة", names: "أسماء من عندك (كل اسم في سطر)" };
const SAMPLE = {
  title: { kicker: "اسم المكان أو المناسبة", title: "عنوان العرض", body: "اسمك هنا" }, section: { kicker: "الجزء الأول", title: "عنوان الجزء" },
  text: { title: "الفكرة الأساسية", body: "اكتب هنا فقرة قصيرة تشرح الفكرة.", items: [{ title: "أول نقطة" }, { title: "تاني نقطة" }, { title: "تالت نقطة" }] },
  cards: { title: "تلات حاجات مهمة", items: [{ title: "الأولى", text: "سطر يشرحها." }, { title: "التانية", text: "سطر يشرحها." }, { title: "التالتة", text: "سطر يشرحها." }] },
  timeline: { title: "الرحلة خطوة خطوة", items: [{ title: "البداية", text: "شرح قصير" }, { title: "التجربة", text: "شرح قصير" }, { title: "التعديل", text: "شرح قصير" }, { title: "النتيجة", text: "شرح قصير" }] },
  versus: { title: "قبل وبعد", items: [{ title: "قبل", text: "الوضع كان عامل إزاي." }, { title: "بعد", text: "إيه اللي اتغيّر." }] },
  stat: { kicker: "رقم يفتكروه", num: "٣×", title: "الرقم ده معناه إيه؟" }, quote: { title: "جملة قصيرة تستاهل تقف لوحدها", body: "اسم صاحبها" },
  end: { title: "شكرًا", body: "طريقة التواصل معاك" }, half: { title: "عنوان جنب الصورة", body: "سطرين يشرحوا اللي في الصورة." },
  full: { title: "الصورة هي البطل", body: "سطر واحد كفاية." }, trio: { title: "تلات صور جنب بعض", items: [{ title: "الأولى", text: "وصف" }, { title: "التانية", text: "وصف" }, { title: "التالتة", text: "وصف" }] },
  qr: { title: "امسح الكود", body: "افتح الكاميرا ووجّهها على الكود.", url: "https://samueledward.com" }, join: { kicker: "خطوة واحدة", title: "شارك معانا من موبايلك", body: "امسح الكود بالكاميرا. من غير تطبيق ومن غير تسجيل." },
  poll: { kicker: "صوّت", title: "سؤالك هنا؟", items: [{ title: "الاختيار الأول" }, { title: "الاختيار التاني" }, { title: "الاختيار التالت" }] },
  quiz: { kicker: "سؤال بنقط", title: "سؤال ليه إجابة واحدة صح؟", items: [{ title: "إجابة" }, { title: "إجابة تانية" }, { title: "إجابة تالتة" }, { title: "إجابة رابعة" }], correct: 0, secs: "20" },
  board: { title: "المتصدرين" }, compare: { kicker: "نرجع للسؤال", title: "رأيك اتغيّر؟" }, rank: { kicker: "رتّب", title: "إيه الأهم بالنسبة لك؟", items: [{ title: "الوقت" }, { title: "الفلوس" }, { title: "الراحة" }, { title: "التعلّم" }] },
  scale: { kicker: "رأيك", title: "قد إيه موافق على الجملة دي؟", low: "مش موافق", high: "موافق جدًا" }, guess: { kicker: "خمّن", title: "تفتكر الرقم كام؟", target: "50", unit: "" },
  tap: { kicker: "دوس على الصورة", title: "فين أهم حاجة في الصورة؟" }, cloud: { kicker: "كلمة واحدة", title: "أول كلمة تيجي في بالك؟" }, wall: { kicker: "شاركنا", title: "إيه أكتر حاجة طلعت بيها؟" },
  qa: { kicker: "أسئلتكم", title: "عايزين تسألوا عن إيه؟" }, wheel: { kicker: "مين عليه الدور؟", title: "السحب" },
};

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const rich = (s) => esc(s).replace(/\*\*(.+?)\*\*/gs, "<b>$1</b>");   // **word** = highlighted
const digits = (n, rtl) => rtl ? String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]).replace(".", "٫") : String(n);
const toNum = (s) => { const v = parseFloat(String(s ?? "").replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/٫/g, ".").replace(/[,٬\s]/g, "")); return Number.isFinite(v) ? v : null; };
const LETTER = ["أ", "ب", "ج", "د", "هـ", "و"], LATIN = "ABCDEF";
const clamp = (v, a, b, d) => { v = Number(v); return Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : d; };

// ---------- pictures: "img:<id>" lives in the database and is fetched once; the rest are plain paths ----------
const IMG = { got: new Map(), wait: new Map(), load: null };
function imgSrc(v) {
  v = String(v || "");
  if (/^(data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/=]+|\/(studio\/)?(themes|sample)\/[\w/-]+\.(svg|webp|png))$/.test(v)) return v;
  if (!/^img:\w+$/.test(v)) return ""; const id = v.slice(4);
  if (!IMG.got.has(id) && !IMG.wait.has(id) && IMG.load) IMG.wait.set(id, IMG.load(id).then((d) => { if (!d) throw 0; IMG.got.set(id, d); document.querySelectorAll(`img[data-id="${id}"]`).forEach((e) => { e.src = d; }); }).catch(() => {}).finally(() => IMG.wait.delete(id)));
  return IMG.got.get(id) || "wait:" + id;
}
const imgTag = (src, attr = "") => src.startsWith("wait:") ? `<img data-id="${src.slice(5)}" alt="" ${attr}>` : `<img src="${esc(src)}" alt="" ${attr}>`;
const PH = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="M4 18l5-4 3 2 4-5 4 5"/></svg>`;

// ---------- elements ----------
function elements(s, deck) {
  const th = THEMES[deck.theme] || THEMES.samwill, ltr = deck.dir === "ltr", out = [];
  th.els(TYPES[s.type] ? s.type : "text").forEach((e) => { const base = { ...e, x: ltr ? 1600 - e.x - e.w : e.x, hide: !!e.off, mir: ltr && e.mir }, o = { ...(deck.el?.[e.id] || {}), ...(s.el?.[e.id] || {}) };
    const k = o.k ? clamp(o.k, .1, 5, 1) : 1; out.push({ ...base, x: clamp(o.x, -1500, 1600, base.x), y: clamp(o.y, -900, 900, base.y), w: base.w * k, h: base.h * k, k, o: clamp(o.o, 5, 100, e.o || 100), r: clamp(o.r, -180, 180, 0), hide: o.hide === undefined ? base.hide : !!o.hide }); });
  (s.ex || []).slice(0, 20).forEach((e) => out.push({ id: e.id, n: e.t !== undefined ? "نص: " + String(e.t).slice(0, 18) : "صورة", ex: 1, t: e.t, img: e.image, x: clamp(e.x, -1500, 1600, 600), y: clamp(e.y, -900, 900, 300), w: clamp(e.w, 40, 1600, 300), k: 1, fs: clamp(e.fs, 14, 220, 48), c: e.c, o: clamp(e.o, 5, 100, 100), r: clamp(e.r, -180, 180, 0), hide: !!e.hide, front: e.front !== 0 }));
  return out;
}
const flowOff = (s, deck, id) => { const v = s.el?.[id]?.hide ?? deck.el?.[id]?.hide; return !!v; };
const COLORS = ["ink", "accent", "c1", "c2", "c3", "c4", "bg"];
function elHTML(e, edit) {
  const inner = e.t !== undefined ? `<div class="et" ${edit ? `data-et="${esc(e.id)}"` : ""} style="font-size:${e.fs}px;color:var(--${COLORS.includes(e.c) ? e.c : "ink"})">${rich(e.t) || (edit ? "اكتب هنا" : "")}</div>` : e.html ? e.html : (() => { const src = imgSrc(e.src || e.img); return src ? imgTag(src) : `<div class="ph">${PH}</div>`; })();
  return `<div class="el${e.ex ? " ex" : ""}" data-el="${esc(e.id)}" style="left:${e.x}px;top:${e.y}px;width:${e.w}px;${e.h ? `height:${e.h}px;` : ""}opacity:${e.o / 100};${e.r ? `rotate:${e.r}deg;` : ""}${e.mir ? "scale:-1 1;" : ""}">${inner}${edit ? `<u class="grip"></u>` : ""}</div>`;
}

// ---------- counting answers ----------
const vis = (rows) => (rows || []).filter((r) => !r.x);
const tally = (rows, n) => { const c = Array(n).fill(0); (rows || []).forEach((r) => (r.v.is || [r.v.i]).forEach((i) => { if (i >= 0 && i < n) c[i]++; })); return c; };
const norm = (w) => String(w).trim().toLowerCase().replace(/[\u064B-\u0652\u0640]/g, "").replace(/[أإآ]/g, "ا").replace(/ة$/, "ه").replace(/ى$/, "ي");
const points = (s, r) => r.v.i === Number(s.correct) ? Math.round(1000 * (1 - .5 * clamp(r.t / (clamp(toNum(s.secs), 5, 300, 20) * 1000), 0, 1, 1))) : 0;
function standings(deck, all, upto = 999) { const m = new Map(); deck.slides.slice(0, upto + 1).forEach((s) => { if (s.type !== "quiz") return; (all[s.id] || []).forEach((r) => { const e = m.get(r.h) || { n: "", p: 0, ok: 0 }; const p = points(s, r); e.p += p; if (p) e.ok++; e.n = r.n || e.n; m.set(r.h, e); }); }); return [...m.values()].sort((a, b) => b.p - a.p); }
// believable numbers for the editor and the gallery only
function demoRows(s) { const R = (v, k = 0) => ({ v, h: "d" + k, n: ["مينا", "سارة", "يوسف", "مريم", "كيرلس"][k % 5], t: 4000 + k * 1500, up: 0 }), rep = (c, f) => c.flatMap((n, i) => Array(n).fill(0).map(() => R(f(i)))), n = (s.items || []).length;
  return { poll: () => rep([12, 7, 4, 3, 2, 1].slice(0, n), (i) => ({ is: [i] })), compare: () => rep([4, 15, 6, 2, 1, 1], (i) => ({ is: [i] })), quiz: () => rep([11, 3, 2, 4].slice(0, n), (i) => ({ i })), scale: () => rep([1, 2, 5, 9, 6], (i) => ({ i })),
    rank: () => [[0, 1, 2, 3, 4, 5], [1, 0, 2, 3, 4, 5], [0, 2, 1, 3, 5, 4]].map((o) => R({ o: o.filter((x) => x < n) })), guess: () => [30, 42, 48, 55, 60, 75].map((x, k) => R({ n: x }, k)), tap: () => [[48, 40], [52, 46], [45, 52], [58, 38], [30, 65], [50, 44]].map(([x, y]) => R({ x, y })),
    cloud: () => [["أمل", 9], ["تعب", 4], ["فرصة", 6], ["بداية", 5], ["قلق", 3], ["شغف", 7], ["وقت", 2]].flatMap(([t, c]) => Array(c).fill(0).map(() => R({ t }))), wall: () => ["فكرة قصيرة من حد في القاعة", "رأي تاني مختلف", "حاجة أول مرة أعرفها", "هجرّبها من بكرة"].map((t) => R({ t })), qa: () => [["هنا بتظهر أسئلة الناس", 8], ["الأعلى لايكات بيطلع الأول", 5], ["وتقدر تخفي أي سؤال من الريموت", 2]].map(([t, up]) => ({ ...R({ t }), up })) }[s.type]?.() || []; }

// opts.mode: thumb (default) · edit · live · print    live also gets {rows, all, state, people, joinUrl, code, names, now}
function slideHTML(s, deck, i, opts = {}) {
  const mode = opts.mode || "thumb", edit = mode === "edit", live = mode === "live", print = mode === "print", L = live ? opts : {}, st = L.state || {};
  const th = THEMES[deck.theme] || THEMES.samwill, D = TYPES[s.type] ? s.type : "text", rtl = deck.dir !== "ltr", N = (n) => digits(n, rtl);
  const ref = D === "compare" ? deck.slides.find((x) => x.id === s.ref && x.type === "poll") : null;
  const items = ((ref ? ref.items : s.items) || []).slice(0, ref ? 6 : TYPES[D].max || 0), rows = live ? L.rows || [] : demoRows({ ...s, items }), seen = vis(rows);
  const shown = live ? !!st.shown?.[s.id] : false, veil = live && s.hide && !shown;   // veil = results wait for the reveal
  const tone = th.tones.some((t) => t[0] === s.tone) ? s.tone : (th.toneFor[D] || th.tones[0][0]), off = (id) => flowOff(s, deck, id);
  const T = (path, val, cls, ph, tag = "div") => edit ? `<${tag} class="${cls}" data-f="${path}" data-ph="${ph}" contenteditable="plaintext-only" spellcheck="false">${rich(val)}</${tag}>` : val ? `<${tag} class="${cls} t">${rich(val)}</${tag}>` : "";
  const K = () => s.kicker ? T("kicker", s.kicker, "kicker", "") : "", H = (ph = "العنوان") => T("title", s.title, "title", ph), rule = th.rule && !off("rule") ? `<span class="rule"></span>` : "";
  const head = `<div class="head">${K()}${H()}${rule}</div>`, body = (cls = "body") => T("body", s.body, cls, "اكتب النص هنا");
  const pic = (path, v, pos, cls = "") => { const src = imgSrc(v), p = Array.isArray(pos) ? pos.map((x) => clamp(x, 0, 100, 50)) : [50, 50];
    return `<div class="pic ${cls}"${edit ? ` data-img="${path}"` : ""}>${src ? imgTag(src, `style="object-position:${p[0]}% ${p[1]}%"`) : `<div class="ph">${PH}</div>`}</div>`; };
  const it = (k, x) => T(`items.${k}.title`, x.title, "it", "العنوان"), ix = (k, x) => T(`items.${k}.text`, x.text, "ix", "الشرح"), opt = (k, x, cls = "bt") => ref ? `<div class="${cls}">${rich(x.title)}</div>` : T(`items.${k}.title`, x.title, cls, "اختيار");
  const C = (k) => `var(--c${k % 5 + 1})`, grid = (cls, inner) => `<div class="grid ${cls}" style="--n:${Math.max(1, items.length)}">${inner}</div>`;
  const logo = th.nologo || off("logo") ? "" : `<img class="logo" src="${th.logo}" alt="" style="align-self:${th.center ? "center" : "flex-start"}">`;
  const tot = (n, w = "مشاركة") => live ? `<div class="tot" data-k="tot">${N(n)} ${w}${veil ? " · النتيجة هتظهر لما نكشفها" : ""}</div>` : "", waitT = (t) => `<div class="empty">${t}</div>`;
  const why = shown && s.why ? `<div class="why t">${rich(s.why)}</div>` : "";
  const clock = shown ? "" : live && st.ends?.[s.id] ? `<div class="clock" data-ends="${Number(st.ends[s.id])}" data-from="${Number(st.opened?.[s.id] || 0)}"><b></b></div>` : D === "quiz" && !live && !print ? `<div class="clock"><b>${N(clamp(toNum(s.secs), 5, 300, 20))}</b></div>` : "";
  const staticList = () => grid("opts", items.map((x, k) => `<div class="card"><div class="no">${rtl ? LETTER[k] : LATIN[k]}</div><div class="it t">${rich(x.title)}</div></div>`).join(""));
  const pollBars = (c, extra) => { const m = Math.max(1, ...c, ...(extra || [])), t = c.reduce((a, b) => a + b, 0);
    return `<div class="bars${extra ? " dbl" : ""}">${items.map((x, k) => `<div class="bar" data-vote="${k}">${opt(k, x)}<div class="tracks">${extra ? `<div class="track old"><div class="fill" data-k="o${k}" style="width:${veil ? 0 : extra[k] / m * 100}%;background:var(--muted)"></div></div>` : ""}<div class="track"><div class="fill" data-k="f${k}" style="width:${veil ? 0 : c[k] / m * 100}%;background:${C(k)}"></div></div></div><div class="num" data-k="n${k}">${veil ? "؟" : N(s.pct && t ? Math.round(c[k] / t * 100) + "٪" : c[k])}</div></div>`).join("")}</div>`; };
  const R = {
    title: () => `${logo}${head}${body()}`, section: () => `${head}${body()}`, end: () => `${th.center ? logo : ""}${head}${body()}`,
    text: () => { const l = items.length ? `<div class="lst">${items.map((x, k) => `<div class="li" style="--i:${k}">${T(`items.${k}.title`, x.title, "lt", "نقطة")}</div>`).join("")}</div>` : ""; return `<div class="two${l ? "" : " solo"}"><div class="stack">${head}${body()}</div>${l}</div>`; },
    cards: () => head + grid("", items.map((x, k) => `<div class="card" style="--i:${k}"><div class="no">${N(k + 1)}</div>${it(k, x)}${ix(k, x)}</div>`).join("")),
    versus: () => head + `<div class="versus">${items.map((x, k) => `<div class="card" style="--i:${k}">${it(k, x)}${ix(k, x)}</div>`).join("")}</div>`,
    timeline: () => head + `<div class="tl" style="--n:${Math.max(1, items.length)}">${items.map((x, k) => `<div class="nd" style="--i:${k}"><div class="dot" style="background:${C(k)}">${N(k + 1)}</div>${it(k, x)}${ix(k, x)}</div>`).join("")}</div>`,
    trio: () => head + grid("gal", items.map((x, k) => `<figure style="--i:${k}">${pic(`items.${k}`, x.image, x.pos)}${it(k, x)}${ix(k, x)}</figure>`).join("")),
    stat: () => `${K()}${T("num", s.num, "big", "٠")}${H("معنى الرقم")}${body()}`, quote: () => `${K()}${H("الاقتباس")}${rule}${body("cite")}`,
    half: () => `${head}${body()}`, full: () => `<div class="slab">${head}${body()}</div>`,
    qr: () => `<div class="join"><div class="stack">${head}${body()}${s.url ? `<div class="url">${esc(String(s.url).replace(/^https?:\/\//, "").replace(/\/$/, ""))}</div>` : ""}</div><div class="qr" data-qr="${esc(s.url)}">${s.url ? "" : "حُط اللينك من لوحة التعديل"}</div></div>`,
    join: () => { const u = L.joinUrl || location.origin + "/j"; return `<div class="join"><div class="stack">${head}${body()}<div class="url">${esc(u.replace(/^https?:\/\//, "").replace(/\/\d+$/, ""))}</div>${live && L.code ? `<div class="code">${esc(L.code.slice(0, 3))} ${esc(L.code.slice(3))}</div><div class="tot" data-k="tot">${N(L.people || 0)} دخلوا</div>` : `<div class="code">123 456</div>`}</div><div class="qr" data-qr="${esc(u)}"></div></div>`; },
    poll: () => head + (print ? staticList() : pollBars(tally(rows, items.length)) + tot(rows.length)),
    compare: () => { if (!ref) return head + waitT("اختار التصويت اللي هتقارن بيه من لوحة التعديل"); const a = live ? L.all?.[s.ref] || [] : demoRows({ type: "poll", items });
      return head + (print ? staticList() : `<div class="keys"><span style="--q:var(--muted)">قبل</span><span style="--q:var(--c1)">بعد</span></div>` + pollBars(tally(rows, items.length), tally(a, items.length)) + tot(rows.length)); },
    quiz: () => { const c = tally(rows, items.length), ok = Number(s.correct); return head + `<div class="quiz${shown ? " shown" : ""}">${items.map((x, k) => `<div class="qo${k === ok && (shown || edit) ? " ok" : ""}" style="--q:${C(k)}" data-vote="${k}"><i>${rtl ? LETTER[k] : LATIN[k]}</i>${opt(k, x)}<b data-k="n${k}">${shown ? N(c[k]) : ""}</b></div>`).join("")}</div>${why}${tot(rows.length, "جاوبوا")}`; },
    rank: () => { if (print) return head + staticList(); const n = items.length, sc = Array(n).fill(0); rows.forEach((r) => (r.v.o || []).forEach((k, p) => { if (k < n) sc[k] += n - p; })); const m = Math.max(1, ...sc), o = sc.map((_, k) => k); if (live && !veil || !live && !edit) o.sort((a, b) => sc[b] - sc[a]);
      return head + `<div class="bars rk">${o.map((k, p) => `<div class="bar"><div class="no">${rows.length && !veil && !edit ? N(p + 1) : "·"}</div>${opt(k, items[k])}<div class="track"><div class="fill" data-k="f${k}" style="width:${veil ? 0 : sc[k] / m * 100}%;background:${C(k)}"></div></div></div>`).join("")}</div>${tot(rows.length)}`; },
    scale: () => { const v = print ? [0, 0, 0, 0, 0] : tally(rows, 5), t = v.reduce((a, b) => a + b, 0), m = Math.max(1, ...v);
      return head + `<div class="scale${print ? " solo" : ""}">${print ? "" : `<div class="avg"><strong data-k="avg">${t && !veil ? N((v.reduce((a, b, k) => a + b * (k + 1), 0) / t).toFixed(1)) : "–"}</strong>المتوسط</div>`}<div><div class="cols">${v.map((n, k) => `<div class="col" data-vote="${k}"><span data-k="n${k}">${print || veil ? "" : N(n)}</span><div class="track"><div class="fill" data-k="f${k}" style="height:${veil ? 0 : n / m * 100}%;background:${C(k)}"></div></div><span>${N(k + 1)}</span></div>`).join("")}</div><div class="ends">${T("low", s.low, "", "معنى ١", "span")}${T("high", s.high, "", "معنى ٥", "span")}</div></div></div>${tot(t)}`; },
    guess: () => { const tg = toNum(s.target), g = rows.map((r) => ({ n: r.n, v: Number(r.v.n) })).filter((x) => Number.isFinite(x.v)), un = s.unit ? ` ${esc(s.unit)}` : "", f = (x) => N(Math.round(x * 100) / 100) + un;
      if (print) return head; if (!(shown || edit)) return head + `<div class="gq"><div class="big" data-k="big">؟</div></div>${tot(g.length, "تخمين")}`;
      const near = tg === null ? [] : [...g].sort((a, b) => Math.abs(a.v - tg) - Math.abs(b.v - tg)).slice(0, 3), av = g.length ? g.reduce((a, b) => a + b.v, 0) / g.length : null;
      return head + `<div class="gz"><div><div class="big">${tg === null ? "–" : f(tg)}</div><div class="tot">متوسط تخمينكم: ${av === null ? "–" : f(av)}</div></div><div class="near"><div class="ix">الأقرب</div>${near.map((x, k) => `<div class="card"><div class="no">${N(k + 1)}</div><div class="it t">${esc(x.n || "من غير اسم")}</div><div class="ix">${f(x.v)}</div></div>`).join("")}</div></div>${why}`; },
    tap: () => { const src = imgSrc(s.image), a = Array.isArray(s.aim) ? s.aim : null; return `<div class="tapx"><div class="stack">${head}${print ? "" : tot(rows.length, "نقطة")}${why}</div><div class="tapw"><div class="tapi"${edit ? ` data-img=""` : ""}>${src ? imgTag(src) : `<div class="ph">${PH}</div>`}${print ? "" : `<div class="dots" data-k="dots">${rows.map((r) => `<i style="left:${clamp(r.v.x, 0, 100, 50)}%;top:${clamp(r.v.y, 0, 100, 50)}%"></i>`).join("")}</div>`}${a && (shown || edit) ? `<span class="ring" style="left:${clamp(a[0], 0, 100, 50)}%;top:${clamp(a[1], 0, 100, 50)}%"></span>` : ""}</div></div></div>`; },
    cloud: () => { const w = new Map(); seen.forEach((r) => { const k = norm(r.v.t); if (!k) return; const e = w.get(k) || [String(r.v.t).trim(), 0]; e[1]++; w.set(k, e); }); const l = [...w.values()].sort((a, b) => b[1] - a[1]).slice(0, 36), m = Math.max(1, ...l.map((x) => x[1])), o = []; l.forEach((x, k) => (k % 2 ? o.push([...x, k]) : o.unshift([...x, k])));
      return print ? head : head + `<div class="cloud">${o.map((x) => `<span style="font-size:${40 + 80 * Math.sqrt(x[1] / m)}px;color:${C(x[2])}">${esc(x[0])}</span>`).join("") || waitT("مستنيين أول كلمة…")}</div>${tot(seen.length, "كلمة")}`; },
    wall: () => print ? head : head + `<div class="wall">${seen.slice(-9).reverse().map((r, k) => `<div class="note" style="--q:${C(k)}">${esc(r.v.t)}</div>`).join("") || waitT("مستنيين أول فكرة…")}</div>${tot(seen.length)}`,
    qa: () => { const q = [...seen].sort((a, b) => !!a.d - !!b.d || b.up - a.up).slice(0, 5); return print ? head : head + `<div class="qs">${q.map((r) => `<div class="qq${r.d ? " done" : ""}"><strong>${N(r.up || 0)}</strong><span>${esc(r.v.t)}</span></div>`).join("") || waitT("مستنيين أول سؤال…")}</div>${tot(seen.length, "سؤال")}`; },
    board: () => { const b = live ? standings(deck, L.all || {}, i) : [["سارة", 2710], ["مينا", 2480], ["يوسف", 1930], ["مريم", 1650], ["كيرلس", 900]].map(([n, p]) => ({ n, p })), m = Math.max(1, b[0]?.p || 1); return print ? head : head + `<div class="bars bd">${b.slice(0, 5).map((x, k) => `<div class="bar"><div class="no">${N(k + 1)}</div><div class="bt t">${esc(x.n || "من غير اسم")}</div><div class="track"><div class="fill" style="width:${x.p / m * 100}%;background:${C(k)}"></div></div><div class="num">${N(x.p)}</div></div>`).join("") || waitT("لسه مفيش نقط")}</div>`; },
    wheel: () => { const w = st.spin?.[s.id]; return print ? head : head + `<div class="reel"><div class="big" data-k="reel" data-spin="${w ? Number(w.at) : ""}">${live ? (w ? esc(w.w) : "؟") : "سارة"}</div></div>${live ? `<div class="tot">${N((L.names || []).length)} اسم في السحب</div>` : ""}`; },
  };
  const flip = TYPES[D].flip && s.flip ? 1 : 0, els = elements(s, deck).filter((e) => !e.hide), art = els.some((e) => e.id === "art"), mini = TYPES[D].live && !print && !off("mini");
  return `<div class="stage t-${THEMES[deck.theme] ? deck.theme : "samwill"} ${mode}" dir="${rtl ? "rtl" : "ltr"}" data-type="${D}" data-tone="${tone}" data-size="${["s", "l"].includes(s.size) ? s.size : "m"}" data-flip="${flip}" data-art="${art ? 1 : 0}" data-mini="${mini ? 1 : 0}">
    <div class="deco"></div><div class="els">${els.filter((e) => !e.front).map((e) => elHTML(e, edit)).join("")}</div>${D === "half" ? pic("", s.image, s.pos, "halfpic") : D === "full" ? pic("", s.image, s.pos, "fullpic") : ""}
    <div class="in">${R[D]()}</div>${clock}${mini ? `<div class="mini"><div data-qr="${esc(L.joinUrl || location.origin + "/j")}" data-px="132"></div><span>${live && L.code ? esc(L.code) : "الكود"}</span></div>` : ""}
    <div class="foot">${off("foot") ? "" : `<img src="${th.icon}" alt=""><span>${esc(deck.footer)}</span>`}${off("num") ? "" : `<i>${N(i + 1)}</i>`}</div><div class="els top">${els.filter((e) => e.front).map((e) => elHTML(e, edit)).join("")}</div></div>`;
}

// Long text shrinks the whole slide a step at a time instead of breaking the layout
function fit(st) {
  const box = st.querySelector(".in"); let k = 1; st.style.setProperty("--k", 1);
  const over = () => box.scrollHeight > box.clientHeight + 2 || box.scrollWidth > box.clientWidth + 2 || [...st.querySelectorAll(".title,.it,.big")].some((e) => e.scrollWidth > e.clientWidth + 2);
  while (over() && k > .36) { k -= .05; st.style.setProperty("--k", k.toFixed(2)); }
}
function drawQR(st) { st.querySelectorAll("[data-qr]").forEach((q) => { if (!q.dataset.qr || !window.QRCode) return; const px = Number(q.dataset.px) || 400; try { q.textContent = ""; new QRCode(q, { text: q.dataset.qr, width: px * 2, height: px * 2, correctLevel: QRCode.CorrectLevel.M }); } catch { q.textContent = "اللينك طويل زيادة على الكود"; } }); }
// Put a slide in a box and scale 1600x900 to the box width
function mount(box, s, deck, i, opts) { box.innerHTML = slideHTML(s, deck, i, opts); const st = box.firstElementChild; st.style.transform = `scale(${box.clientWidth / 1600})`; drawQR(st); fit(st); return st; }
const FONTS = "https://fonts.googleapis.com/css2?family=Markazi+Text:wght@600;700&family=Amiri:wght@400;700&family=Tajawal:wght@400;500;700;800&family=Outfit:wght@500;700;800&family=Baloo+Bhaijaan+2:wght@500;700;800&family=Readex+Pro:wght@400;500;700&family=Reem+Kufi:wght@500;600;700&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap";
