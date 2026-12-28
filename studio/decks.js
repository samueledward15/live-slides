// ===== Starter decks: shown until the person has decks of their own =====
const STARTERS = () => [
  { id: "sample-yt", name: "القضية رقم ١", theme: "youtubian", dir: "rtl", footer: "اليوتيوبي · يوتيوبي مش يوتيوبر", mins: "15", slides: [
    { type: "title", kicker: "القضية رقم ١", title: "إزاي تختار قناة تتعلم منها؟", body: "تحقيق سريع، وإنتوا المحققين معايا.", notes: "رحّب بيهم. قول إن الموبايل هيشتغل معانا طول العرض." },
    { type: "join" }, { id: "yt-poll", type: "poll", kicker: "سؤال نبدأ بيه", title: "بتختار الفيديو على أساس إيه؟", items: [{ title: "الصورة والعنوان" }, { title: "عدد المشاهدات" }, { title: "حد رشّحه لي" }, { title: "القناة نفسها" }], notes: "ما تعلّقش على النتيجة. هنرجع لها في الآخر." },
    { type: "section", kicker: "الدليل الأول", title: "بص على اللي ورا العنوان" },
    { type: "cards", title: "تلات أسئلة قبل ما تتفرج", items: [{ title: "مين بيشرح؟", text: "عنده خبرة ولا بينقل؟" }, { title: "جايب منين؟", text: "ذاكر مصادره؟" }, { title: "ليه أنا؟", text: "الفيديو ده لمستواك؟" }] },
    { type: "rank", kicker: "رتّبوا الأدلة", title: "إيه أهم حاجة في قناة تعليمية؟", items: [{ title: "شرح بسيط" }, { title: "مصادر واضحة" }, { title: "ترتيب الدروس" }, { title: "تصوير حلو" }] },
    { type: "quiz", kicker: "سؤال بنقط", title: "إيه أقوى دليل إن الفيديو موثوق؟", items: [{ title: "عدد المشاهدات" }, { title: "المصادر مكتوبة وتقدر تراجعها" }, { title: "العنوان بحروف كبيرة" }, { title: "الموسيقى" }], correct: 1, secs: "20", why: "المشاهدات بتقول إن الفيديو مشهور، مش إنه صح." },
    { type: "board" }, { type: "compare", kicker: "نرجع للسؤال", title: "دلوقتي هتختار على أساس إيه؟", ref: "yt-poll" }, { type: "end", title: "القضية اتقفلت", body: "@z-youtubian" }] },
  { id: "sample-siraj", name: "مثل السراج", theme: "siraj", dir: "rtl", footer: "سراج · نور لجيل جديد", slides: [
    { type: "title", kicker: "مثل السراج", title: "نور لجيل جديد", body: "لو ٨: ١٦" }, { type: "join" },
    { type: "cloud", kicker: "الصورة", title: "أول كلمة تيجي في بالك لما تسمع «نور»؟" },
    { type: "quote", kicker: "مزمور ١١٩: ١٠٥", title: "سِرَاجٌ لِرِجْلِي كَلاَمُكَ وَنُورٌ لِسَبِيلِي", body: "ترجمة فاندايك" },
    { type: "cards", title: "نقرا المثل سوا", items: [{ title: "الصورة", text: "سراج منوّر متحطّ تحت سرير." }, { title: "الحكاية", text: "حد نوّره، وبعدين خبّاه." }, { title: "المعنى", text: "النور اتعمل عشان الناس تشوف بيه." }] },
    { type: "wall", kicker: "وأنا؟", title: "إيه النور اللي عندي ومخبّيه؟" }, { type: "wheel", kicker: "مين يشاركنا؟", title: "السحب" }, { type: "end", title: "نوّر مكانك", body: "سراج · نور لجيل جديد" }] },
  { id: "sample-staff", name: "العصا في الفن القبطي", theme: "cota", dir: "rtl", footer: "صموئيل إدوارد · الفن القبطي", slides: [
    { type: "title", kicker: "الكلية الإكليريكية بالإسكندرية", title: "العصا في الفن القبطي", body: "من رمز الرعاية إلى رمز السلطة" },
    { id: "st-poll", type: "poll", kicker: "سؤال نبدأ به", title: "الحيتين دول جايين منين؟", items: [{ title: "عصا هرمس" }, { title: "الحية النحاسية" }, { title: "الصليب يغلب التنين" }, { title: "حكماء كالحيات" }] },
    { type: "section", kicker: "الفكرة", title: "عصا واحدة… خمس أيادٍ" },
    { type: "tap", kicker: "كنيسة الخروج · البجوات", title: "فين الراعي في الصورة؟", image: "/studio/sample/exodus.webp" },
    { type: "trio", kicker: "موسى", title: "موسى بثلاثة وجوه", items: [{ title: "البجوات، ق٤", text: "العصا: قائد الخروج", image: "/studio/sample/moses-bagawat.webp" }, { title: "دير الأنبا أنطونيوس، ق١٣", text: "الدرج: النبي والمشرّع", image: "/studio/sample/moses-13c.webp" }, { title: "جرجس سمير", text: "عصا وحية وصليب", image: "/studio/sample/moses-modern.webp", pos: [50, 25] }] },
    { type: "half", kicker: "الأسقف", title: "حيتان وصليب", body: "رأس عكاز أسقف سرياني، وهو نفس الشكل القبطي.", image: "/studio/sample/crozier-syriac.webp" },
    { type: "compare", kicker: "نرجع للسؤال", title: "الحيتين دول جايين منين؟", ref: "st-poll" }, { type: "end", title: "شكرًا", body: "صموئيل إدوارد" }] },
  { id: "sample-guide", name: "جولة في الاستوديو", theme: "samwill", dir: "rtl", footer: "Live Slides", slides: [
    { type: "title", kicker: "Live Slides", title: "اعمل عرضك بنفسك", body: "دوس على أي كلام في الشريحة واكتب مكانه." },
    { type: "text", kicker: "العناصر", title: "شيل، انقل، زوّد", body: "أي رسمة في الشريحة تقدر تسحبها من مكانها أو تخفيها.", items: [{ title: "اسحب **سام** أو المربعات بالماوس" }, { title: "افتح «العناصر» تحت على الجنب" }, { title: "«على كل العرض» بيطبّق التغيير مرة واحدة" }] },
    { type: "scale", kicker: "تفاعلي", title: "قد إيه الاستوديو سهل؟", low: "صعب", high: "سهل جدًا" }, { type: "guess", kicker: "خمّن", title: "كام نوع شريحة في الاستوديو؟", target: String(Object.keys(TYPES).length), unit: "نوع" }, { type: "qa" }, { type: "end", title: "دورك دلوقتي", body: "افتح «عروضي» واعمل عرض جديد." }] },
].map((d) => ({ ...d, slides: d.slides.map((s, i) => ({ id: `${d.id}-${i}`, ...(s.title ? {} : SAMPLE[s.type]), ...s })) }));
