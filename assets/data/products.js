/* =====================================================================
   مسار أكتيف — قاعدة بيانات المنتجات
   ---------------------------------------------------------------------
   هذا الملف هو المصدر الوحيد للمنتجات والألوان والتصنيفات.
   لإضافة منتج أو صورة: عدّل هنا فقط، بدون تعديل أي كود آخر.

   قاعدة مسار الصور (ثابتة):
     assets/img/products/{productId}/{productId}-{colorId}-{role}.webp
   مثال:
     assets/img/products/tee/tee-shaqh-main.webp

   الأدوار المعتمدة (role) بالترتيب المعروض في صفحة المنتج:
     main · studio · detail · lifestyle · campaign · social

   يمكن أيضًا كتابة المسار الكامل للصورة داخل images (مثل ملفات webp من manifest.json).
   لإضافة صور لون جديد: ضع الملفات بالاسم الصحيح، ثم اكتب أدوارها
   في مصفوفة images داخل variant اللون. اللون بلا صور يعرض صور اللون
   الأول تلقائيًا مع تنبيه «صور هذا اللون قيد التجهيز».

   مشروع أكاديمي افتراضي. مصدر كل سعر مكتوب في priceSource:
     "report"     = من تقرير المشروع (MBA904A)
     "assumption" = سعر افتراضي مقترح لأغراض المحاكاة الأكاديمية
   المنتج بلا صور: يظهر ببطاقة الهوية حتى تصل صوره (انظر CHATGPT_REQUIREMENTS.md).
   sizes: "apparel" = XS–XL · "one" = مقاس واحد
   ===================================================================== */
window.MASAR_DATA = {
  currency: "SAR",

  // ألوان الإبل المعتمدة في الهوية — لا تُغيَّر
  colors: {
    wadh:     { name: "وضح",    hex: "#F5F0E8" },
    shaqh:    { name: "شقح",    hex: "#DCC9AE" },
    humr:     { name: "حمر",    hex: "#B0694C" },
    sufr:     { name: "صفر",    hex: "#9A7350" },
    majaheem: { name: "مجاهيم", hex: "#211D1A" },
    // لون إضافي معتمد من صور ChatGPT (بني داكن مرجعي، ليس من ألوان الهوية الخمسة)
    brown:    { name: "بني",    hex: "#4A1E14" }
  },

  categories: [
    { id: "tops", image: "assets/img/products/tee/tee-wadh-main.webp",        name: "الملابس العلوية" },
    { id: "bottoms", image: "assets/img/products/wide/wide-brown-main.webp",     name: "الملابس السفلية" },
    { id: "outerwear", image: "assets/img/campaign/categories/outerwear.webp",   name: "الملابس الخارجية" },
    { id: "accessories", image: "assets/img/products/cap/cap-wadh-main.webp", name: "إكسسوارات" },
    { id: "club", image: "assets/img/campaign/categories/club.webp",        name: "مجموعة النادي" }
  ],

  apparelSizes: ["XS", "S", "M", "L", "XL"],

  products: [
    {
      id: "tee", sku: "MA-TEE", category: "tops",
      name: "قميص رياضي يومي", price: 119, priceSource: "report",
      sizes: "apparel", featured: true, tag: "الأكثر طلبًا",
      desc: "قميص خفيف ينساب مع حركتك من أول خطوة في الممشى إلى آخر مشوار في يومك. قصّة واسعة محتشمة، وخامة تتنفس، وشعار مسار مطرّز على الصدر.",
      details: ["قصّة واسعة تغطي الورك", "خامة خفيفة تسمح بالتهوية", "شعار مسار مطرّز"],
      variants: [
        { color: "wadh", sku: "MA-TEE-WADH", images: ["assets/img/products/tee/tee-wadh-main.webp", "assets/img/products/tee/tee-wadh-angle.webp", "assets/img/products/tee/tee-wadh-back.webp", "assets/img/products/tee/tee-wadh-detail.webp"] },
        { color: "shaqh", sku: "MA-TEE-SHAQH", images: ["assets/img/products/tee/tee-shaqh-main.webp", "assets/img/products/tee/tee-shaqh-angle.webp", "assets/img/products/tee/tee-shaqh-back.webp", "assets/img/products/tee/tee-shaqh-detail.webp"] },
        { color: "brown", sku: "MA-TEE-BROWN", images: ["assets/img/products/tee/tee-brown-main.webp"] },
        { color: "humr", sku: "MA-TEE-HUMR", images: ["assets/img/products/tee/tee-humr-main.webp"] }
      ]
    },
    {
      id: "wide", sku: "MA-WIDE", category: "bottoms",
      name: "سروال رياضي واسع", price: 179, priceSource: "report",
      sizes: "apparel", featured: true, tag: "",
      desc: "سروال واسع بخصر مرن وحركة حرة، يجمع راحة التمرين مع هدوء الإطلالة اليومية. تقدرين تمشين فيه للنادي، وتكملين فيه يومك.",
      details: ["خصر مرن برباط", "أرجل واسعة تتحرك معك", "مناسب للمشي والتمرين الخفيف"],
      variants: [
        { color: "brown", sku: "MA-WIDE-BROWN", images: ["assets/img/products/wide/wide-brown-main.webp", "assets/img/products/wide/wide-brown-angle.webp", "assets/img/products/wide/wide-brown-back.webp", "assets/img/products/wide/wide-brown-detail.webp"] },
        { color: "sufr", sku: "MA-WIDE-SUFR", images: ["assets/img/products/wide/wide-sufr-main.webp", "assets/img/products/wide/wide-sufr-angle.webp", "assets/img/products/wide/wide-sufr-back.webp", "assets/img/products/wide/wide-sufr-detail.webp"] },
        { color: "wadh", sku: "MA-WIDE-WADH", images: ["assets/img/products/wide/wide-wadh-main.webp", "assets/img/products/wide/wide-wadh-angle.webp", "assets/img/products/wide/wide-wadh-back.webp", "assets/img/products/wide/wide-wadh-detail.webp"] },
        { color: "shaqh", sku: "MA-WIDE-SHAQH", images: ["assets/img/products/wide/wide-shaqh-main.webp", "assets/img/products/wide/wide-shaqh-angle.webp", "assets/img/products/wide/wide-shaqh-back.webp", "assets/img/products/wide/wide-shaqh-detail.webp"] }
      ]
    },
    {
      id: "jacket", sku: "MA-JKT", category: "outerwear",
      name: "جاكيت رياضي خفيف", price: 219, priceSource: "report",
      sizes: "apparel", featured: true, tag: "توقيع مسار",
      desc: "قطعة التوقيع في التشكيلة: جاكيت خفيف بسحّاب أمامي، وحافة سفلية منسوجة بنقش السدو، ورقعة من جلد الإبل على الصدر.",
      details: ["حافة بنقش السدو", "رقعة جلد إبل على الصدر", "طول يغطي الورك"],
      variants: [
        { color: "majaheem", sku: "MA-JKT-MAJAHEEM", images: ["main", "studio", "detail", "lifestyle", "campaign", "social"] },
        { color: "humr", sku: "MA-JKT-HUMR", images: [] },
        { color: "shaqh", sku: "MA-JKT-SHAQH", images: [] }
      ]
    },
    {
      id: "cap", sku: "MA-CAP", category: "accessories",
      name: "كاب مسار", price: 89, priceSource: "assumption",
      sizes: "one", featured: true, tag: "",
      desc: "كاب قطني بتاج شقح ومقدمة حمر، وحزام خلفي من جلد الإبل. رفيقك في مشي الصباح وشمس العصر.",
      details: ["حزام خلفي من جلد الإبل", "شعار مسار مطرّز", "قابل للتعديل"],
      variants: [
        { color: "wadh", sku: "MA-CAP-WADH", images: ["assets/img/products/cap/cap-wadh-main.webp", "assets/img/products/cap/cap-wadh-angle.webp", "assets/img/products/cap/cap-wadh-back.webp", "assets/img/products/cap/cap-wadh-detail.webp"] },
        { color: "shaqh", sku: "MA-CAP-SHAQH", images: ["assets/img/products/cap/cap-shaqh-main.webp", "assets/img/products/cap/cap-shaqh-angle.webp", "assets/img/products/cap/cap-shaqh-back.webp", "assets/img/products/cap/cap-shaqh-detail.webp"] },
        { color: "sufr", sku: "MA-CAP-SUFR", images: ["assets/img/products/cap/cap-sufr-main.webp", "assets/img/products/cap/cap-sufr-angle.webp", "assets/img/products/cap/cap-sufr-back.webp", "assets/img/products/cap/cap-sufr-detail.webp"] },
        { color: "humr", sku: "MA-CAP-HUMR", images: ["assets/img/products/cap/cap-humr-main.webp", "assets/img/products/cap/cap-humr-angle.webp", "assets/img/products/cap/cap-humr-back.webp", "assets/img/products/cap/cap-humr-detail.webp"] }
      ]
    },
    {
      id: "tennis-cap", sku: "MA-TNC", category: "club",
      name: "كاب التنس", price: 99, priceSource: "assumption",
      sizes: "one", featured: false, tag: "جديد",
      desc: "كاب تنس بتاج شقح ومقدمة حمر مطرّزة بنقش السدو، خفيف ومريح لساعات الملعب.",
      details: ["حافة مطرّزة بنقش السدو", "خامة تسمح بالتهوية", "حزام خلفي قابل للتعديل"],
      variants: [
        { color: "shaqh", sku: "MA-TNC-SHAQH", images: ["main"] },
        { color: "majaheem", sku: "MA-TNC-MAJAHEEM", images: [] }
      ]
    },
    {
      id: "backpack", sku: "MA-BPK", category: "club",
      name: "حقيبة ظهر النادي", price: 329, priceSource: "assumption",
      sizes: "one", featured: false, tag: "جديد",
      desc: "حقيبة ظهر من الكانفس بلون الشقح، بحواف وأحزمة من جلد الإبل وشريط سدو عند القاعدة، تتسع لمضرب وأغراض اليوم.",
      details: ["حواف وأحزمة من جلد الإبل", "تتسع لمضرب", "شريط سدو عند القاعدة"],
      variants: [
        { color: "shaqh", sku: "MA-BPK-SHAQH", images: ["main"] },
        { color: "majaheem", sku: "MA-BPK-MAJAHEEM", images: [] }
      ]
    },
    {
      id: "visor", sku: "MA-VSR", category: "club",
      name: "فايزر رياضي", price: 79, priceSource: "assumption",
      sizes: "one", featured: false, tag: "",
      desc: "فايزر خفيف للتنس والمشي، يحمي عينك ويترك رأسك يتنفس، بحافة مطرّزة بنقش السدو.",
      details: ["حافة مطرّزة بالسدو", "حزام خلفي قابل للتعديل", "وزن خفيف"],
      variants: [
        { color: "shaqh", sku: "MA-VSR-SHAQH", images: ["main"] },
        { color: "sufr", sku: "MA-VSR-SUFR", images: [] },
        { color: "majaheem", sku: "MA-VSR-MAJAHEEM", images: [] }
      ]
    },
    {
      id: "bracelets", sku: "MA-BRC", category: "club",
      name: "أساور جلد الإبل", price: 79, priceSource: "assumption",
      sizes: "one", featured: false, tag: "",
      desc: "أساور من جلد الإبل منقوشة بالسدو، لمسة سعودية تكمّل إطلالتك الرياضية.",
      details: ["جلد إبل طبيعي", "نقش سدو محفور", "طقم من قطعتين"],
      variants: [
        { color: "humr", sku: "MA-BRC-HUMR", images: ["main"] },
        { color: "shaqh", sku: "MA-BRC-SHAQH", images: [] }
      ]
    },
    {
      id: "tennis-bag", sku: "MA-RKT", category: "club",
      name: "حقيبة مضرب", price: 329, priceSource: "assumption",
      sizes: "one", featured: true, tag: "مجموعة النادي",
      desc: "حقيبة مضرب بلون الشقح، بشريط من نقش السدو وحزام كتف من جلد الإبل. حضورك في الملعب يبدأ من حقيبتك.",
      details: ["حزام كتف من جلد الإبل", "شريط سدو", "جيب خارجي للكرات"],
      variants: [
        { color: "shaqh", sku: "MA-RKT-SHAQH", images: ["main"] },
        { color: "humr", sku: "MA-RKT-HUMR", images: [] }
      ]
    },
    {
      id: "padel-bag", sku: "MA-PDL", category: "club",
      name: "حقيبة بادل", price: 349, priceSource: "assumption",
      sizes: "one", featured: true, tag: "مجموعة النادي",
      desc: "حقيبة بادل بلون الحمر بمقابض جلدية وشريط سدو جانبي، تتسع لمضربين وأغراضك.",
      details: ["مقابض جلد إبل", "تتسع لمضربين", "شريط سدو جانبي"],
      variants: [
        { color: "humr", sku: "MA-PDL-HUMR", images: ["main"] },
        { color: "shaqh", sku: "MA-PDL-SHAQH", images: [] }
      ]
    },
    {
      id: "golf-bag", sku: "MA-GLF", category: "club",
      name: "حقيبة قولف", price: 899, priceSource: "assumption",
      sizes: "one", featured: false, tag: "مجموعة النادي",
      desc: "حقيبة قولف بلون المجاهيم مع لمسات شقح وحمر ونقش السدو. القطعة الأفخم في مجموعة النادي.",
      details: ["لمسات من جلد الإبل", "جيوب متعددة", "حزام كتف مبطّن"],
      variants: [
        { color: "majaheem", sku: "MA-GLF-MAJAHEEM", images: ["main"] },
        { color: "shaqh", sku: "MA-GLF-SHAQH", images: [] },
        { color: "humr", sku: "MA-GLF-HUMR", images: [] }
      ]
    },
    {
      id: "weekender", sku: "MA-WKD", category: "club",
      name: "حقيبة النادي", price: 399, priceSource: "assumption",
      sizes: "one", featured: false, tag: "جديد",
      desc: "حقيبة نادي واسعة من الكانفس بلون الشقح، بمقابض وحواف من جلد الإبل وشريط سدو، وجيب جانبي للمضرب.",
      details: ["مقابض وحواف من جلد الإبل", "جيب جانبي للمضرب", "شريط سدو منسوج"],
      variants: [
        { color: "shaqh", sku: "MA-WKD-SHAQH", images: ["main"] },
        { color: "majaheem", sku: "MA-WKD-MAJAHEEM", images: [] }
      ]
    },
    {
      id: "bottle", sku: "MA-BTL", category: "accessories",
      name: "قارورة مسار", price: 79, priceSource: "assumption",
      sizes: "one", featured: false, tag: "جديد",
      desc: "قارورة معدنية معزولة بلون الشقح، بحلقة من جلد الإبل تحت الغطاء. تحفظ ماك بارد طول المشوار.",
      details: ["عزل حراري", "حلقة من جلد الإبل", "مقاس يناسب حقيبة النادي"],
      variants: [
        { color: "shaqh", sku: "MA-BTL-SHAQH", images: ["main"] },
        { color: "majaheem", sku: "MA-BTL-MAJAHEEM", images: [] }
      ]
    }
  ]
};
