/**
 * Akshar Studio — Central configuration file
 * Edit this file directly or use the private Admin Panel to customise
 * brand info, rates, samples, and download an updated config.js.
 */

export const BRAND_CONFIG = {
  name: { en: "Akshar Studio", hi: "अक्षर स्टूडियो" },
  tagline: {
    en: "Clean, Compact, Print-Ready PDFs for Coaching Institutes",
    hi: "कोचिंग संस्थानों के लिए साफ़, छोटे और प्रिंट-रेडी PDF"
  },
  // TODO_OWNER: Replace with your real 12-digit WhatsApp number starting with 91 (e.g. "919876543210")
  whatsappNumber: "",
  whatsappDefaultText: {
    hi: "नमस्ते Akshar Studio, मुझे अपने कोचिंग के लिए नोट्स, MCQ या टेस्ट पेपर बनवाना है। कृपया जानकारी दें।",
    en: "Hello Akshar Studio, I want to get notes, MCQs or test papers prepared for my coaching institute. Please share details."
  },
  email: "",
  // TODO_OWNER: Fill in your real name, city and WhatsApp number to show the "About" trust block
  owner: {
    name: "",
    city: "",
    tagline: { hi: "", en: "" },
    phone: ""
  },
  upi: {
    // TODO_OWNER: Replace with your real UPI ID (e.g. "yourname@okaxis")
    id: "",
    // TODO_OWNER: Replace with your real UPI payee name
    payeeName: "Akshar Studio",
    // TODO_OWNER: Replace with your real UPI QR image path (e.g. "/assets/upi-qr-real.png")
    qrImage: "/assets/upi-qr.svg"
  },
  payments: { mode: "upi_manual" },
  backend: {
    // TODO_OWNER: Paste your deployed Google Apps Script Web App URL here
    ordersEndpoint: "",
    timeoutMs: 10000
  },
  features: {
    statusLookup: false,
    formUpload: false,
    socialProof: false,
    codeSuffix: false
  },
  socialProof: {
    enabled: false,
    items: []
  },
  deliveryHours: {
    standard: 24,
    urgent: 12
  }
};

export const RATES = {
  currency: "INR",
  minimumOrder: 0,
  notes: { clean: 30, heavy: 35 },
  book: { clean: 18, heavy: 25, min: 0 },
  qbank: {
    perQuestion: 1,
    bundles: [
      { upTo: 100, price: 90 },
      { upTo: 200, price: 170 },
      { upTo: 500, price: 400 }
    ],
    overflowPerQuestion: 0.7,
    overflowFrom: 500
  },
  mcq: {
    perQuestion: 1,
    bundles: [
      { upTo: 100, price: 100 },
      { upTo: 150, price: 140 },
      { upTo: 200, price: 180 }
    ],
    overflowPerQuestion: 0.8,
    overflowFrom: 200
  },
  test: { perPage: 30, min: 0, max4Pages: 120 },
  ppt: { perSlide: 15, min: 0 },
  poster: { perDesign: 80 },
  retainer: {
    tiers: [
      { pages: 40, price: 1200 },
      { pages: 60, price: 1700 },
      { pages: 80, price: 2200 }
    ],
    extraPerPage: 30
  },
  urgent: {
    notesPerPage: 10,
    bookPerPage: 10,
    mcqFlat: 100,
    qbankFlat: 100,
    testFlat: 100,
    pptFlat: 100,
    posterFlat: 50,
    retainer: 0
  },
  brandingSetup: { firstOrder: 0, repeat: 0 },
  limits: {
    notes: 500,
    book: 500,
    qbank: 3000,
    mcq: 3000,
    test: 40,
    ppt: 200,
    poster: 50,
    retainer: 400
  }
};

export const SERVICES = [
  {
    id: "notes",
    featured: true,
    accent: "blue",
    badge: { hi: "₹30/पेज से", en: "From ₹30/page" },
    title: { hi: "नोट्स → ब्रांडेड PDF", en: "Notes → Branded PDF" },
    desc: {
      hi: "हाथ से लिखे नोट्स या स्कैन को आपके लोगो वाले साफ़ प्रिंट-रेडी PDF में बदलें।",
      en: "Turn handwritten notes or scans into compact, print-ready branded PDFs."
    },
    defaultQty: 10
  },
  {
    id: "mcq",
    featured: true,
    accent: "red",
    badge: { hi: "₹1/प्रश्न (100 MCQ = ₹100)", en: "₹1/question (100 MCQs = ₹100)" },
    title: { hi: "MCQ पैक और क्विज़ सेट", en: "MCQ Packs & Quiz Sets" },
    desc: {
      hi: "2-कॉलम कॉम्पैक्ट 4-विकल्प वाले MCQ सेट और अलग उत्तर-कुंजी।",
      en: "Compact 2-column 4-option MCQ packs with separate answer keys."
    },
    defaultQty: 100
  },
  {
    id: "test",
    featured: true,
    accent: "amber",
    badge: { hi: "₹30/पेज से", en: "From ₹30/page" },
    title: { hi: "टेस्ट पेपर, DPP व उत्तर-कुंजी", en: "Test Papers, DPP & Keys" },
    desc: {
      hi: "बोर्ड पैटर्न टेस्ट पेपर, साप्ताहिक परीक्षा और Daily Practice Problems (DPP)।",
      en: "Board-pattern exam papers, weekly tests and Daily Practice Problems."
    },
    defaultQty: 4
  },
  {
    id: "retainer",
    featured: true,
    accent: "green",
    badge: { hi: "₹1,200/माह से", en: "From ₹1,200/mo" },
    title: { hi: "मासिक स्टूडियो पार्टनर", en: "Monthly Studio Partner" },
    desc: {
      hi: "हर महीने 40–80 पेज का पक्का पैकेज और 12 घंटे प्राथमिकता डिलीवरी शामिल।",
      en: "Fixed monthly 40–80 page plans with priority 12-hour delivery included."
    },
    defaultQty: 40
  },
  {
    id: "book",
    featured: false,
    accent: "red",
    badge: { hi: "कस्टम रेट", en: "Custom quote" },
    title: { hi: "किताबें और मॉड्यूल", en: "Books & modules" },
    desc: {
      hi: "जीरो से पूरी कोचिंग बुक, स्टडी मॉड्यूल या फ़ॉर्मूला हैंडबुक।",
      en: "Complete coaching books, study modules or formula handbooks from scratch."
    },
    defaultQty: 20
  },
  {
    id: "qbank",
    featured: false,
    accent: "green",
    badge: { hi: "कस्टम रेट", en: "Custom quote" },
    title: { hi: "क्वेश्चन बैंक", en: "Question banks" },
    desc: {
      hi: "अध्याय-वार, PYQ और विस्तृत हल के साथ कस्टम क्वेश्चन बैंक।",
      en: "Chapter-wise custom question banks with PYQs and detailed solutions."
    },
    defaultQty: 100
  },
  {
    id: "ppt",
    featured: false,
    accent: "indigo",
    badge: { hi: "कस्टम रेट", en: "Custom quote" },
    title: { hi: "प्रेजेंटेशन", en: "Presentations" },
    desc: {
      hi: "स्मार्टबोर्ड, क्लासरूम या YouTube लेक्चर के लिए ब्रांडेड PPT स्लाइड्स।",
      en: "Branded PPT slides designed for smartboards, classrooms and YouTube."
    },
    defaultQty: 10
  },
  {
    id: "poster",
    featured: false,
    accent: "teal",
    badge: { hi: "कस्टम रेट", en: "Custom quote" },
    title: { hi: "पोस्टर और बैनर", en: "Posters" },
    desc: {
      hi: "एडमिशन पोस्टर, टॉपर रिज़ल्ट बैनर और नए बैच के क्रिएटिव।",
      en: "Admission posters, topper result banners and batch launch flyers."
    },
    defaultQty: 1
  }
];

export const SAMPLES = [
  {
    id: "maths10-booklet",
    title: {
      hi: "कक्षा 10 गणित: त्रिकोणमिति व निर्देशांक ज्यामिति",
      en: "Class 10 Maths: Trigonometry & Coordinate Geometry"
    },
    tags: ["bilingual"],
    pageCount: 6,
    thumb: "/assets/samples/maths10-booklet/thumb.webp",
    before: [
      "/assets/samples/maths10-booklet/before-1.webp",
      "/assets/samples/maths10-booklet/before-2.webp"
    ],
    pages: [
      "/assets/samples/maths10-booklet/page-1.webp",
      "/assets/samples/maths10-booklet/page-2.webp",
      "/assets/samples/maths10-booklet/page-3.webp",
      "/assets/samples/maths10-booklet/page-4.webp",
      "/assets/samples/maths10-booklet/page-5.webp",
      "/assets/samples/maths10-booklet/page-6.webp"
    ],
    description: {
      hi: "6-पृष्ठ प्रिंटेड बुकलेट — सूत्र संकलन, मानक कोण सारणी, ऊँचाई-दूरी आरेख, त्रिभुज-केन्द्रक ग्राफ एवं 12 अभ्यास प्रश्न।",
      en: "6-page branded booklet with formula sheet, trig table, heights & distances diagram, centroid graph, and 12 practice questions."
    }
  },
  {
    id: "maths12-calculus",
    title: {
      hi: "कक्षा 12 गणित: अवकलन, समाकलन व आव्यूह",
      en: "Class 12 Maths: Calculus, Integration & Matrices"
    },
    tags: ["bilingual"],
    pageCount: 4,
    thumb: "/assets/samples/maths12-calculus/thumb.webp",
    before: [
      "/assets/samples/maths12-calculus/before-1.webp",
      "/assets/samples/maths12-calculus/before-2.webp"
    ],
    pages: [
      "/assets/samples/maths12-calculus/page-1.webp",
      "/assets/samples/maths12-calculus/page-2.webp",
      "/assets/samples/maths12-calculus/page-3.webp",
      "/assets/samples/maths12-calculus/page-4.webp"
    ],
    description: {
      hi: "4-पृष्ठ बोर्ड रिवीजन शीट — अवकलन-समाकलन सारणी, छायांकित क्षेत्रफल ग्राफ, 3×3 सारणिक, क्रेमर नियम एवं 20 MCQs।",
      en: "4-page board revision pack with derivatives/integrals, shaded area curve, 3×3 determinant, Cramer's rule, and 20 MCQs."
    }
  },
  {
    id: "maths10-graphs-dpp",
    title: {
      hi: "द्विघात समीकरण एवं परवलय ग्राफ (DPP)",
      en: "Quadratic Equations & Parabola Graphs DPP"
    },
    tags: ["bilingual"],
    pageCount: 2,
    thumb: "/assets/samples/maths10-graphs-dpp/thumb.webp",
    before: [
      "/assets/samples/maths10-graphs-dpp/before-1.webp",
      "/assets/samples/maths10-graphs-dpp/before-2.webp"
    ],
    pages: [
      "/assets/samples/maths10-graphs-dpp/page-1.webp",
      "/assets/samples/maths10-graphs-dpp/page-2.webp"
    ],
    description: {
      hi: "2-पृष्ठ द्विभाषी DPP — परवलय ग्राफ (मूल, शीर्ष व अक्ष सहित), संख्या रेखा, 10 प्रश्न एवं चरणबद्ध हल।",
      en: "2-page bilingual DPP featuring plotted parabola y = x² - 4x + 3, number line, 10 problems, and complete worked solutions."
    }
  },
  {
    id: "science10-numericals",
    title: {
      hi: "कक्षा 10 भौतिकी: विद्युत व प्रकाश संख्यात्मक",
      en: "Class 10 Physics: Electricity & Light Numericals"
    },
    tags: ["bilingual"],
    pageCount: 4,
    thumb: "/assets/samples/science10-numericals/thumb.webp",
    before: [
      "/assets/samples/science10-numericals/before-1.webp",
      "/assets/samples/science10-numericals/before-2.webp"
    ],
    pages: [
      "/assets/samples/science10-numericals/page-1.webp",
      "/assets/samples/science10-numericals/page-2.webp",
      "/assets/samples/science10-numericals/page-3.webp",
      "/assets/samples/science10-numericals/page-4.webp"
    ],
    description: {
      hi: "4-पृष्ठ फिजिक्स पैक — सूत्र तालिका, श्रेणी/पार्श्व/मिश्रित परिपथ आरेख, अवतल दर्पण व उत्तल लेंस किरण आरेख एवं 12 प्रश्न।",
      en: "4-page physics pack with formula sheet, series/parallel/mixed circuits, mirror/lens ray diagrams, and 12 numericals."
    }
  },
  {
    id: "hindi-test-board",
    title: {
      hi: "बिहार बोर्ड पैटर्न मॉडल टेस्ट पेपर — हिंदी (70 अंक)",
      en: "Bihar Board Pattern Hindi Test Paper (70 Marks)"
    },
    tags: ["hi"],
    pageCount: 3,
    thumb: "/assets/samples/hindi-test-board/thumb.webp",
    before: [
      "/assets/samples/hindi-test-board/before-1.webp",
      "/assets/samples/hindi-test-board/before-2.webp"
    ],
    pages: [
      "/assets/samples/hindi-test-board/page-1.webp",
      "/assets/samples/hindi-test-board/page-2.webp",
      "/assets/samples/hindi-test-board/page-3.webp"
    ],
    description: {
      hi: "3-पृष्ठ पूर्ण बोर्ड प्रश्न-पत्र — वस्तुनिष्ठ, लघु/दीर्घ उत्तरीय, व्याकरण, अपठित गद्यांश एवं शिक्षक उत्तर कुंजी।",
      en: "3-page 70-mark BSEB-style Hindi test paper with MCQs, grammar, unseen passage, and teacher marking scheme."
    }
  },
  {
    id: "history10-notes",
    title: {
      hi: "कक्षा 10 इतिहास: भारत में राष्ट्रवाद (1857–1947)",
      en: "Class 10 History: Nationalism in India (1857–1947)"
    },
    tags: ["hi"],
    pageCount: 4,
    thumb: "/assets/samples/history10-notes/thumb.webp",
    before: [
      "/assets/samples/history10-notes/before-1.webp",
      "/assets/samples/history10-notes/before-2.webp"
    ],
    pages: [
      "/assets/samples/history10-notes/page-1.webp",
      "/assets/samples/history10-notes/page-2.webp",
      "/assets/samples/history10-notes/page-3.webp",
      "/assets/samples/history10-notes/page-4.webp"
    ],
    description: {
      hi: "4-पृष्ठ रिवीजन नोट्स — एक-पृष्ठ सारांश, रंगीन 1857–1947 कालरेखा, आंदोलन तुलना सारणी एवं 30 वस्तुनिष्ठ प्रश्न।",
      en: "4-page revision notes with one-page summary, colour-coded 1857–1947 timeline, movements comparison table, and 30 MCQs."
    }
  },
  {
    id: "chemistry10-equations",
    title: {
      hi: "कक्षा 10 रसायन: समीकरण, pH स्केल व मोल संकल्पना",
      en: "Class 10 Chemistry: Equations, pH Scale & Mole Concept"
    },
    tags: ["bilingual"],
    pageCount: 3,
    thumb: "/assets/samples/chemistry10-equations/thumb.webp",
    before: [
      "/assets/samples/chemistry10-equations/before-1.webp",
      "/assets/samples/chemistry10-equations/before-2.webp"
    ],
    pages: [
      "/assets/samples/chemistry10-equations/page-1.webp",
      "/assets/samples/chemistry10-equations/page-2.webp",
      "/assets/samples/chemistry10-equations/page-3.webp"
    ],
    description: {
      hi: "3-पृष्ठ केमिस्ट्री शीट — संतुलित समीकरण तालिका, रंगीन 0–14 pH स्केल, 8 मोल संख्यात्मक हल एवं 10 MCQs।",
      en: "3-page chemistry sheet with balanced equations table, coloured 0–14 pH scale bar, 8 solved mole numericals, and 10 MCQs."
    }
  },
  {
    id: "weekly-dpp-pack",
    title: {
      hi: "साप्ताहिक DPP पैक (गणित, विज्ञान, हिंदी व GK)",
      en: "Weekly Partner DPP Pack (Maths, Science, Hindi & GK)"
    },
    tags: ["bilingual"],
    pageCount: 4,
    thumb: "/assets/samples/weekly-dpp-pack/thumb.webp",
    before: [
      "/assets/samples/weekly-dpp-pack/before-1.webp",
      "/assets/samples/weekly-dpp-pack/before-2.webp"
    ],
    pages: [
      "/assets/samples/weekly-dpp-pack/page-1.webp",
      "/assets/samples/weekly-dpp-pack/page-2.webp",
      "/assets/samples/weekly-dpp-pack/page-3.webp",
      "/assets/samples/weekly-dpp-pack/page-4.webp"
    ],
    description: {
      hi: "4-पृष्ठ मंथली पार्टनर सैंपल — एकसमान कोचिंग ब्रांडिंग के साथ 4 विषयों की दैनिक अभ्यास शीट्स व उत्तर कुंजी।",
      en: "4-page monthly-partner sample showing consistent institute branding across Maths, Science, Hindi, and GK daily sheets."
    }
  }
];

export const TEMPLATES = [
  "maths10-booklet",
  "maths12-calculus",
  "maths10-graphs-dpp",
  "science10-numericals",
  "hindi-test-board",
  "history10-notes",
  "chemistry10-equations",
  "weekly-dpp-pack"
];

export const SUBJECT_SUGGESTIONS = {
  hi: ["गणित", "भौतिकी", "रसायन विज्ञान", "जीव विज्ञान", "इतिहास", "भूगोल", "राजनीति विज्ञान", "अर्थशास्त्र", "हिंदी", "English", "सामाजिक विज्ञान", "विज्ञान", "एडमिशन / बैच प्रचार", "कंप्यूटर / GK"],
  en: ["Mathematics", "Physics", "Chemistry", "Biology", "History", "Geography", "Political Science", "Economics", "Hindi", "English", "Social Science", "Science", "Admission / Batch Promo", "Computer / GK"]
};

export const FAQ = [
  {
    q: { hi: "क्या पहले पैसे देने होंगे?", en: "Do I have to pay upfront?" },
    a: {
      hi: "नहीं। पहले प्रीव्यू भेजते हैं, पसंद आए तभी पेमेंट।",
      en: "No. You see a preview first and pay only if you like it."
    }
  },
  {
    q: {
      hi: "मेरे नोट्स या सवाल-पत्र किसी दूसरे कोचिंग को तो नहीं दिखेंगे?",
      en: "Will my notes or question papers be shown to any other coaching?"
    },
    a: {
      hi: "बिल्कुल नहीं। आपकी सामग्री सिर्फ़ आपके काम के लिए इस्तेमाल होती है, किसी और को नहीं दिखाई जाती।",
      en: "Never. Your material is used only for your job and is not shown to anyone else, including rival coachings."
    }
  },
  {
    q: {
      hi: "क्या आप सिर्फ़ नोट्स टाइप करते हैं या नई किताब, क्वेश्चन बैंक, पोस्टर और PPT भी बनाते हैं?",
      en: "Do you only type notes, or also build books, question banks, posters & PPTs?"
    },
    a: {
      hi: "नोट्स, MCQ पैक और टेस्ट पेपर हमारी मुख्य सेवाएँ हैं। माँग पर हम किताबें/मॉड्यूल, क्वेश्चन बैंक, स्मार्टबोर्ड प्रेजेंटेशन और पोस्टर भी कस्टम रेट पर तैयार करते हैं।",
      en: "Notes, MCQ packs and test papers are our core services. On request, we also build books & modules, question banks, presentations and posters on custom quotes."
    }
  },
  {
    q: { hi: "हिंदी और गणित के फ़ॉर्मूला ठीक आएँगे?", en: "Will Hindi text and maths formulas be accurate?" },
    a: {
      hi: "तैयार करने के बाद हम हर पेज हाथ से जाँचते हैं। गलती दिखे तो 1–2 सुधार बिल्कुल मुफ़्त।",
      en: "Every page is checked by hand before delivery. 1–2 corrections are completely free."
    }
  },
  {
    q: { hi: "कितने दिन या घंटे लगेंगे?", en: "How long does delivery take?" },
    a: {
      hi: "सामान्यतः 24 घंटे के अंदर। ज़रूरी हो तो 12 घंटे अर्जेंट सेवा उपलब्ध है (अतिरिक्त शुल्क कैलकुलेटर में साफ़ दिखता है)। पूरी किताब के लिए समय पहले तय कर लेते हैं।",
      en: "Normally within 24 hours; 12-hour urgent delivery is available (exact extra fee is shown upfront in the calculator). For full books, we confirm the schedule upfront."
    }
  },
  {
    q: { hi: "हमारा लोगो और हेडर कैसे लगेगा?", en: "How is our logo and header added?" },
    a: {
      hi: "पहले ऑर्डर पर लोगो, हेडर, फुटर, फोन नंबर और वॉटरमार्क मुफ़्त लगाते हैं। अगली बार वही सेव रहता है।",
      en: "Logo, header, footer, phone and watermark are free on the first order and saved for repeat orders."
    }
  },
  {
    q: { hi: "पेमेंट कैसे होगा?", en: "How do I pay?" },
    a: {
      hi: "UPI QR या UPI ID से। पेमेंट के बाद साफ़, बिना वॉटरमार्क वाली प्रिंट-रेडी फ़ाइल WhatsApp पर मिलती है।",
      en: "By UPI QR or UPI ID. The clean, watermark-free print-ready file arrives on WhatsApp right after payment."
    }
  },
  {
    q: {
      hi: "क्या आप उत्तर-पुस्तिका जाँचते हैं या लाइव बोर्ड परीक्षा पेपर बनाते हैं?",
      en: "Do you grade answer sheets or process live board exam papers?"
    },
    a: {
      hi: "नहीं। हम विद्यार्थियों के निजी डेटा/मार्क्स लिस्ट, उत्तर-पुस्तिका जाँच या गोपनीय/लीक बोर्ड पेपर पर काम नहीं करते।",
      en: "No. We do not handle student personal data/marks lists, grade answer sheets, or work on confidential/leaked board papers."
    }
  }
];

export const STRINGS = {
  hi: {
    pageTitle: "अक्षर स्टूडियो — कोचिंग के लिए साफ़, छोटे और प्रिंट-रेडी PDF",
    metaDesc: "हाथ से लिखे नोट्स या स्कैन को 24 घंटे में आपके कोचिंग के लोगो और फोन नंबर वाले प्रिंट-रेडी PDF में बदलें। ₹30/पेज से। पहले प्रीव्यू, फिर पेमेंट।",
    skipToContent: "मुख्य सामग्री पर जाएँ",
    navServices: "सेवाएँ",
    navSamples: "सैंपल",
    navWorkbench: "रेट और ऑर्डर",
    navStatus: "स्टेटस",
    navFaq: "सवाल-जवाब",
    langToggleLabel: "भाषा बदलें",
    mobileWhatsapp: "WhatsApp",
    mobileOrder: "ऑर्डर करें",

    heroEyebrow: "पहले प्रीव्यू देखिए, फिर पेमेंट",
    heroTitleBefore: "आपके नोट्स, आपके कोचिंग के नाम से — ",
    heroTitleHighlight: "साफ़, छोटे और प्रिंट-रेडी PDF",
    heroSub: "हाथ से लिखे नोट्स या स्कैन हमें भेजिए। 24 घंटे में आपके लोगो और फोन नंबर वाला PDF तैयार। पसंद आए तभी पेमेंट।",
    heroCtaPrimary: "मुफ़्त प्रीव्यू व ऑर्डर करें",
    heroCtaSecondary: "WhatsApp पर सीधे बात करें",
    heroBeforeLabel: "पहले (कच्चा स्कैन)",
    heroAfterLabel: "बाद में (ब्रांडेड PDF)",
    heroSamplePlaceholder: "सैंपल",

    trust1: "पसंद आए तभी पेमेंट (₹0 एडवांस)",
    trust2: "24 घंटे डिलीवरी (12 घंटे अर्जेंट)",
    trust3: "हर पेज हाथ से जाँचा हुआ",
    trust4: "कोई छात्र डेटा नहीं चाहिए",

    servicesTitle: "कोचिंग के लिए हमारी मुख्य सेवाएँ",
    servicesSub: "₹30/पेज से शुरू — साफ़ लेआउट, कम फोटोकॉपी खर्च और आपके कोचिंग की ब्रांडिंग के साथ।",
    servicesMoreLabel: "माँग पर यह भी:",
    serviceCardEstimate: "रेट देखें",
    serviceCardOrder: "ऑर्डर करें",

    showcaseTitle: "सैंपल और टेम्पलेट स्टाइल",
    showcaseSub: "ऊपर स्लाइडर खिसकाकर पहले और बाद का साफ़ अंतर देखें — नीचे पूरा पेज बिना कटे देखें और ज़ूम करने के लिए क्लिक करें।",
    sampleDemoCaption: "प्रदर्शन के लिए बनाए गए सैंपल पेज। दिखाए गए संस्थानों के नाम उदाहरण हैं।",
    baBefore: "पहले",
    baAfter: "बाद में",
    baFinishedOnly: "सिर्फ़ तैयार पेज",
    baSliderAria: "पहले और बाद में तुलना स्लाइडर",
    baPageCounter: "पेज {current} / {total}",
    baPrevPage: "पिछला पेज",
    baNextPage: "अगला पेज",
    sampleComingSoon: "सैंपल जोड़ना बाकी है",
    samplePageCount: "{n} पेज",
    templatesHeading: "पूरे सैंपल पेज देखें (ज़ूम के लिए क्लिक करें)",
    chooseTemplate: "यह स्टाइल चुनें",
    zoomHintChip: "ज़ूम करें",
    templateSelectedToast: "चुना गया: {title}",
    tagHi: "हिंदी",
    tagEn: "English",
    tagBilingual: "द्विभाषी",
    lightboxClose: "बंद करें",
    lightboxZoomHint: "बड़ा देखने के लिए पिंच-ज़ूम करें",
    lightboxPrev: "पिछला",
    lightboxNext: "अगला",

    workbenchTitle: "रेट जानें या सीधे ऑर्डर करें",
    workbenchSub: "साफ़ रेट कैलकुलेटर और 3-फ़ील्ड WhatsApp ऑर्डर — सब एक ही जगह।",
    tabPricing: "1. रेट कैलकुलेटर",
    tabOrder: "2. ऑर्डर भेजें",
    tabStatus: "3. ऑर्डर स्टेटस / प्रीव्यू",

    calcDisclaimer: "यह अंदाज़ा है। सामग्री देखने के बाद WhatsApp पर फ़ाइनल रेट पक्का होगा।",
    serviceLabel: "सेवा चुनिए",
    serviceNotes: "नोट्स → PDF",
    serviceNotesMeta: "₹30/पेज से • साफ़ लेआउट",
    serviceBook: "किताब / मॉड्यूल",
    serviceBookMeta: "कस्टम रेट • WhatsApp",
    serviceQbank: "कस्टम क्वेश्चन बैंक",
    serviceQbankMeta: "कस्टम रेट • WhatsApp",
    serviceTest: "टेस्ट पेपर / DPP",
    serviceTestMeta: "₹30/पेज • 2 पेज ₹49",
    servicePpt: "प्रेजेंटेशन / PPT",
    servicePptMeta: "कस्टम रेट • WhatsApp",
    servicePoster: "पोस्टर / बैनर",
    servicePosterMeta: "कस्टम रेट • WhatsApp",
    serviceMcq: "MCQ पैक",
    serviceMcqMeta: "₹1/प्रश्न • 100 MCQ = ₹100",
    serviceRetainer: "मासिक स्टूडियो पार्टनर",
    serviceRetainerMeta: "₹1,200/माह से • प्राथमिकता सेवा",
    serviceCustom: "कुछ और — कस्टम रेट (WhatsApp)",
    serviceCustomMeta: "किताब, क्वेश्चन बैंक, PPT या पोस्टर",
    calcCustomMsg: "किताब, क्वेश्चन बैंक, PPT या पोस्टर के लिए WhatsApp पर सीधे कस्टम रेट पूछें।",
    calcCustomBtn: "WhatsApp पर कस्टम रेट पूछें",
    qtyPagesLabel: "पेजों की संख्या",
    qtyQuestionsLabel: "प्रश्नों की संख्या",
    qtySlidesLabel: "स्लाइड्स की संख्या",
    qtyDesignsLabel: "पोस्टर / डिज़ाइन की संख्या",
    qtyMonthlyPagesLabel: "महीने के पेज",
    complexityLabel: "सामग्री कैसी है?",
    complexityClean: "साफ़ टेक्स्ट / सामान्य",
    complexityHeavy: "गणित / डायग्राम / कठिन लेआउट",
    complexityUnsure: "पता नहीं (अंदाज़ा दिखाएँ)",
    deliveryLabel: "डिलीवरी समय",
    deliveryStandard: "24 घंटे के अंदर (मुफ़्त)",
    deliveryUrgentPerPage: "12 घंटे के अंदर (+₹{fee}/पेज)",
    deliveryUrgentFlat: "12 घंटे के अंदर (+₹{fee} फिक्स)",
    deliveryUrgentIncluded: "12 घंटे के अंदर (शामिल — ₹0)",
    brandingLine: "ब्रांडिंग सेटअप: पहले ऑर्डर पर मुफ़्त",
    calcBaseLine: "मूल शुल्क",
    calcUrgentLine: "12 घंटे अर्जेंट शुल्क",
    calcPriorityIncluded: "प्राथमिकता डिलीवरी शामिल",
    calcPackageLine: "पैकेज: {pages} पेज",
    calcMinLine: "न्यूनतम ऑर्डर समायोजन ({min})",
    calcMinApplied: "न्यूनतम ऑर्डर {min} है — आप इतने में कम से कम {qty} {unit} बनवा सकते हैं।",
    calcMinAction: "{qty} {unit} चुनें ({min})",
    calcUnsureNote: "सामग्री देखकर तय होगा",
    calcBrandingLabel: "ब्रांडिंग सेटअप",
    calcFree: "₹0 (मुफ़्त)",
    calcTotalLabel: "अनुमानित कुल",
    calcInvalidQty: "कृपया सही संख्या डालें",
    calcOverLimit: "बहुत बड़ा काम है — WhatsApp पर बात करें",
    calcUseEstimate: "इस अंदाज़े के साथ ऑर्डर करें →",
    calcWhatsappBtn: "यह रेट WhatsApp पर भेजें",

    orderReassure: "कोई लॉगिन नहीं • सीधे WhatsApp",
    fieldDirector: "आपका नाम (वैकल्पिक)",
    fieldDirectorPh: "जैसे: राजेश कुमार",
    fieldCoaching: "कोचिंग का नाम",
    fieldCoachingPh: "जैसे: विद्या कोचिंग सेंटर",
    fieldNeed: "क्या बनवाना है?",
    fieldQtySimple: "कितने?",
    qtyNotSure: "पता नहीं",
    qtyUnitPages: "पेज",
    qtyUnitQuestions: "प्रश्न",
    orderMoreOptions: "और विकल्प (वैकल्पिक)",
    orderUrgentToggle: "जल्दी चाहिए (12 घंटे)",
    orderSendWaBtn: "WhatsApp पर भेजें",
    orderSkipWaLink: "फ़ॉर्म छोड़िए, सीधे WhatsApp खोलिए",
    orderConsentLine: "भेजकर आप मानते हैं कि सामग्री में विद्यार्थियों का निजी डेटा या गोपनीय बोर्ड पेपर नहीं है।",
    orderFallbackTitle: "WhatsApp खुल गया? अगर नहीं, यहाँ दबाइए",
    orderFallbackOpen: "WhatsApp खोलें",
    orderCopyMsgBtn: "मैसेज कॉपी करें",
    orderMsgCopied: "मैसेज कॉपी हो गया",
    fieldBoard: "बोर्ड / परीक्षा",
    boardBihar: "Bihar Board",
    boardCbse: "CBSE",
    boardComp: "Competitive (SSC / Railway / NEET / JEE)",
    boardOther: "अन्य / सामान्य",
    fieldClass: "कक्षा (वैकल्पिक)",
    fieldMedium: "माध्यम",
    mediumHi: "हिंदी",
    mediumEn: "English",
    mediumBi: "Bilingual",
    fieldNotes: "अतिरिक्त निर्देश (वैकल्पिक)",
    fieldNotesPh: "जैसे: चैप्टर का नाम, रंग, दो कॉलम, हर पेज पर फोन नंबर...",
    orderSummaryEst: "अनुमानित खर्च",
    orderUnsureHint: "मात्रा तय नहीं — सामग्री देखकर सही रेट बताएँगे",
    errCoaching: "कोचिंग का नाम 2 से 80 अक्षरों में लिखें।",
    errQty: "कृपया सही संख्या डालें या 'पता नहीं' चुनें।",
    newOrderBtn: "नया ऑर्डर करें",

    statusSub: "अपना ऑर्डर कोड और WhatsApp नंबर के आख़िरी 4 अंक डालें।",
    statusCodeLabel: "ऑर्डर कोड",
    statusCodePh: "जैसे: AS-4F9K",
    statusPhone4Label: "फोन के आख़िरी 4 अंक",
    statusPhone4Ph: "जैसे: 4321",
    statusCheckBtn: "देखें",
    statusChecking: "जाँच रहे हैं...",
    statusErrInput: "सही ऑर्डर कोड और 4 अंक डालें।",
    statusThrottled: "बहुत बार कोशिश हो गई। कृपया 60 सेकंड बाद दोबारा जाँचें।",
    statusNetworkErr: "स्टेटस जाँचने में दिक्कत हुई। कृपया थोड़ी देर बाद कोशिश करें।",
    statusLocalOnlyMsg: "यह ऑर्डर इसी डिवाइस पर बना था और अभी हमारे सर्वर तक नहीं पहुँचा है। कृपया इसे WhatsApp पर भेजें।",
    status_received: "ऑर्डर मिल गया है। हम सामग्री देख रहे हैं।",
    status_in_progress: "आपका काम तैयार हो रहा है।",
    status_preview_ready: "प्रीव्यू तैयार है। नीचे देखिए।",
    status_corrections: "सुधार किए जा रहे हैं।",
    status_paid: "पेमेंट मिल गया। पूरी फ़ाइल WhatsApp पर भेजी जा रही है।",
    status_delivered: "फ़ाइल भेज दी गई है। WhatsApp देखिए।",
    status_not_found: "कोड या नंबर मेल नहीं खाया। कृपया दोबारा जाँचिए।",
    openPreviewBtn: "प्रीव्यू और पेमेंट देखें",
    previewModalTitle: "प्रीव्यू — {code}",
    previewBanner: "यह सिर्फ़ प्रीव्यू है — पेमेंट के बाद साफ़ फ़ाइल मिलेगी।",
    previewAmountLabel: "कुल देय राशि",
    payWithUpi: "UPI से पे करें",
    payAfterNote: "पेमेंट के बाद स्क्रीनशॉट WhatsApp पर भेजिए",
    requestCorrection: "सुधार चाहिए",
    copyUpiId: "UPI ID कॉपी करें",
    upiCopiedToast: "UPI ID कॉपी हो गई",

    howTitle: "4 आसान चरणों में काम",
    step1Title: "विवरण भेजें",
    step1Desc: "सेवा चुनें, कोचिंग का नाम लिखें और WhatsApp पर सामग्री या टॉपिक भेजें।",
    step2Title: "हम तैयार करेंगे",
    step2Desc: "तैयार करने के बाद हम हर पेज हाथ से जाँचते हैं।",
    step3Title: "प्रीव्यू देखिए",
    step3Desc: "वॉटरमार्क वाला प्रीव्यू मिलता है। 1–2 सुधार बिल्कुल मुफ़्त।",
    step4Title: "पसंद आए तो पेमेंट",
    step4Desc: "UPI से पेमेंट करें और तुरंत प्रिंट-रेडी PDF पाएँ।",

    ownerTrustTitle: "अक्षर स्टूडियो के बारे में",
    ownerTrustLine: "संचालक: {name}, {city}। सीधे WhatsApp पर संदेश भेजें: {phone}",
    ownerTrustLineNoPhone: "संचालक: {name}, {city}।",

    faqTitle: "अक्सर पूछे जाने वाले सवाल",
    exclusionText: "हम नहीं करते: उत्तर-पुस्तिकाओं की जाँच · विद्यार्थियों का निजी डेटा/मार्क्स लिस्ट · गोपनीय या लाइव बोर्ड पेपर",
    footerPrivacy: "गोपनीयता नीति",
    footerRefund: "सुधार और रिफ़ंड नीति",
    footerFaq: "सवाल-जवाब",
    footerStatus: "ऑर्डर स्टेटस",
    privacyTitle: "गोपनीयता नीति",
    privacyBody1: "हम सिर्फ़ ज़रूरी जानकारी लेते हैं: आपका नाम, कोचिंग का नाम, WhatsApp नंबर और जो सामग्री आप भेजते हैं।",
    privacyBody2: "इसका इस्तेमाल केवल आपका काम तैयार करने और आपसे संपर्क करने के लिए होता है। आपकी सामग्री किसी और को नहीं दिखाई या बेची जाती।",
    privacyBody3: "डिलीवरी के 30 दिन बाद (या आपके कहने पर तुरंत) आपकी मूल सामग्री हटा दी जाती है।",
    privacyDeleteBtn: "मेरी सामग्री हटाएँ (WhatsApp)",
    refundTitle: "सुधार और रिफ़ंड नीति",
    refundBody1: "हमारी गलती या छोटे लेआउट बदलाव के लिए 1–2 सुधार बिल्कुल मुफ़्त हैं।",
    refundBody2: "नई सामग्री जोड़ना या पूरी तरह नया लेआउट बनवाना नए ऑर्डर के रूप में गिना जाएगा।",
    refundBody3: "अगर आपको प्रीव्यू पसंद नहीं आता, तो आपको एक भी रुपया नहीं देना है और हम आपकी सामग्री हटा देते हैं।"
  },

  en: {
    pageTitle: "Akshar Studio — Clean, Compact, Print-Ready PDFs for Coaching Institutes",
    metaDesc: "Send handwritten notes or scans. Within 24 hours you get a clean, compact PDF with your logo and phone number. From ₹30 per page. Preview first, pay later.",
    skipToContent: "Skip to main content",
    navServices: "Services",
    navSamples: "Samples",
    navWorkbench: "Pricing & Order",
    navStatus: "Track",
    navFaq: "FAQ",
    langToggleLabel: "Switch language",
    mobileWhatsapp: "WhatsApp",
    mobileOrder: "Order Now",

    heroEyebrow: "Preview first, pay later",
    heroTitleBefore: "Your notes, in your coaching's name — ",
    heroTitleHighlight: "clean, compact, print-ready PDFs",
    heroSub: "Send handwritten notes or scans. Within 24 hours you get a PDF with your logo and phone number. Pay only if you like it.",
    heroCtaPrimary: "Get Free Preview & Order",
    heroCtaSecondary: "Chat on WhatsApp",
    heroBeforeLabel: "Before (raw scan)",
    heroAfterLabel: "After (branded PDF)",
    heroSamplePlaceholder: "Sample",

    trust1: "Pay only if you like it (₹0 advance)",
    trust2: "24-hour delivery (12h urgent)",
    trust3: "Every page checked by hand",
    trust4: "No student data needed",

    servicesTitle: "Core Services for Your Coaching",
    servicesSub: "From ₹30 per page — compact layouts, lower photocopy costs and your institute's branding.",
    servicesMoreLabel: "Also on request:",
    serviceCardEstimate: "Estimate",
    serviceCardOrder: "Order",

    showcaseTitle: "Samples & Template Styles",
    showcaseSub: "Drag the slider above to compare Before vs After, then view full uncropped sample pages below (click any page to zoom).",
    sampleDemoCaption: "Sample pages made for demonstration. Institute names shown are examples.",
    baBefore: "Before",
    baAfter: "After",
    baFinishedOnly: "Finished page",
    baSliderAria: "Before and after comparison slider",
    baPageCounter: "Page {current} / {total}",
    baPrevPage: "Previous page",
    baNextPage: "Next page",
    sampleComingSoon: "Sample coming soon",
    samplePageCount: "{n} pages",
    samplePageCountOne: "1 page",
    templatesHeading: "Full Sample Pages (click any page to zoom)",
    chooseTemplate: "Choose this style",
    zoomHintChip: "Click to zoom",
    templateSelectedToast: "Selected: {title}",
    tagHi: "Hindi",
    tagEn: "English",
    tagBilingual: "Bilingual",
    lightboxClose: "Close",
    lightboxZoomHint: "Pinch to zoom in",
    lightboxPrev: "Prev",
    lightboxNext: "Next",

    workbenchTitle: "Estimate or Order on WhatsApp",
    workbenchSub: "Clear price calculator and 3-field WhatsApp ordering — all in one place.",
    tabPricing: "1. Price Calculator",
    tabOrder: "2. Place Order",
    tabStatus: "3. Track Order / Preview",

    calcDisclaimer: "This is an estimate. Final quote is confirmed on WhatsApp after reviewing your material.",
    serviceLabel: "Select service",
    serviceNotes: "Notes → PDF",
    serviceNotesMeta: "From ₹30/page • Compact layout",
    serviceBook: "Book / Module",
    serviceBookMeta: "Custom quote • WhatsApp",
    serviceQbank: "Custom Question Bank",
    serviceQbankMeta: "Custom quote • WhatsApp",
    serviceTest: "Test Paper / DPP",
    serviceTestMeta: "₹30/page • 2 pages ₹49",
    servicePpt: "Presentation / PPT",
    servicePptMeta: "Custom quote • WhatsApp",
    servicePoster: "Poster / Banner",
    servicePosterMeta: "Custom quote • WhatsApp",
    serviceMcq: "MCQ Pack",
    serviceMcqMeta: "₹1/question • 100 MCQs = ₹100",
    serviceRetainer: "Monthly Studio Partner",
    serviceRetainerMeta: "From ₹1,200/mo • Priority delivery",
    serviceCustom: "Something else, custom quote (WhatsApp)",
    serviceCustomMeta: "Books, question banks, PPTs or posters",
    calcCustomMsg: "For books, question banks, PPTs or posters, message us on WhatsApp for a custom quote.",
    calcCustomBtn: "Ask Custom Quote on WhatsApp",
    qtyPagesLabel: "Number of pages",
    qtyQuestionsLabel: "Number of questions",
    qtySlidesLabel: "Number of slides",
    qtyDesignsLabel: "Number of posters / designs",
    qtyMonthlyPagesLabel: "Monthly pages",
    complexityLabel: "Material / layout type",
    complexityClean: "Clean text / standard",
    complexityHeavy: "Heavy maths, diagrams or custom layout",
    complexityUnsure: "Not sure (show range)",
    deliveryLabel: "Delivery speed",
    deliveryStandard: "Within 24 hours (free)",
    deliveryUrgentPerPage: "Within 12 hours (+₹{fee}/page)",
    deliveryUrgentFlat: "Within 12 hours (+₹{fee} flat)",
    deliveryUrgentIncluded: "Within 12 hours (Included — ₹0)",
    brandingLine: "Branding setup: free on your first order",
    calcBaseLine: "Base charge",
    calcUrgentLine: "12-hour urgent fee",
    calcPriorityIncluded: "Priority delivery included",
    calcPackageLine: "Package: {pages} pages",
    calcMinLine: "Minimum order adjustment ({min})",
    calcMinApplied: "Minimum order value is {min}. For this price, you can get up to {qty} {unit}.",
    calcMinAction: "Set to {qty} {unit} ({min})",
    calcUnsureNote: "Confirmed after reviewing requirements",
    calcBrandingLabel: "Branding setup",
    calcFree: "₹0 (Free)",
    calcTotalLabel: "Estimated total",
    calcInvalidQty: "Enter a whole number",
    calcOverLimit: "Large project — please chat on WhatsApp",
    calcUseEstimate: "Order with this estimate →",
    calcWhatsappBtn: "Send estimate on WhatsApp",

    orderReassure: "No login needed • Direct WhatsApp",
    fieldDirector: "Your name (optional)",
    fieldDirectorPh: "e.g. Rajesh Kumar",
    fieldCoaching: "Coaching name",
    fieldCoachingPh: "e.g. Vidya Coaching Centre",
    fieldNeed: "What do you need?",
    fieldQtySimple: "How many?",
    qtyNotSure: "Not sure",
    qtyUnitPages: "pages",
    qtyUnitQuestions: "questions",
    orderMoreOptions: "More options (optional)",
    orderUrgentToggle: "Urgent (12 hours)",
    orderSendWaBtn: "Send on WhatsApp",
    orderSkipWaLink: "Skip the form, open WhatsApp directly",
    orderConsentLine: "By sending, you confirm the material has no student personal data or confidential board papers.",
    orderFallbackTitle: "Did WhatsApp open? If not, tap here",
    orderFallbackOpen: "Open WhatsApp",
    orderCopyMsgBtn: "Copy message",
    orderMsgCopied: "Message copied",
    fieldBoard: "Board / Exam",
    boardBihar: "Bihar Board",
    boardCbse: "CBSE",
    boardComp: "Competitive (SSC / Railway / NEET / JEE)",
    boardOther: "Other / General",
    fieldClass: "Class (optional)",
    fieldMedium: "Medium",
    mediumHi: "Hindi",
    mediumEn: "English",
    mediumBi: "Bilingual",
    fieldNotes: "Extra instructions (optional)",
    fieldNotesPh: "e.g. Chapter name, colors, 2-column layout, phone on every page...",
    orderSummaryEst: "Estimated cost",
    orderUnsureHint: "Not sure yet — final quote confirmed on WhatsApp",
    errCoaching: "Enter coaching name (2–80 characters).",
    errQty: "Enter a valid number or pick 'Not sure'.",
    newOrderBtn: "Place another order",

    statusSub: "Enter your Order Code and the last 4 digits of your WhatsApp number.",
    statusCodeLabel: "Order Code",
    statusCodePh: "e.g. AS-4F9K",
    statusPhone4Label: "Last 4 digits of phone",
    statusPhone4Ph: "e.g. 4321",
    statusCheckBtn: "Check",
    statusChecking: "Checking...",
    statusErrInput: "Enter a valid Order Code and 4 digits.",
    statusThrottled: "Too many attempts. Please wait 60 seconds and try again.",
    statusNetworkErr: "Could not check status right now. Please try again shortly.",
    statusLocalOnlyMsg: "This order was created on this device and has not reached our server yet. Please send it on WhatsApp.",
    status_received: "Order received. We are reviewing your material.",
    status_in_progress: "Your project is being prepared.",
    status_preview_ready: "Preview ready. See below.",
    status_corrections: "Corrections in progress.",
    status_paid: "Payment received. Sending your final files on WhatsApp.",
    status_delivered: "Files delivered. Check WhatsApp.",
    status_not_found: "Code and number do not match. Please check again.",
    openPreviewBtn: "View preview & payment",
    previewModalTitle: "Preview — {code}",
    previewBanner: "Preview only — the clean file arrives after payment.",
    previewAmountLabel: "Amount due",
    payWithUpi: "Pay with UPI",
    payAfterNote: "After paying, send the screenshot on WhatsApp",
    requestCorrection: "Request a correction",
    copyUpiId: "Copy UPI ID",
    upiCopiedToast: "UPI ID copied",

    howTitle: "How It Works in 4 Simple Steps",
    step1Title: "Share details",
    step1Desc: "Pick a service, enter your coaching name, and send your material or topic on WhatsApp.",
    step2Title: "We craft it",
    step2Desc: "Prepared cleanly and checked page by page by hand.",
    step3Title: "Check preview",
    step3Desc: "You receive a watermarked preview first. 1–2 corrections are completely free.",
    step4Title: "Pay if satisfied",
    step4Desc: "Pay via UPI and get the crisp print-ready PDF immediately.",

    ownerTrustTitle: "About Akshar Studio",
    ownerTrustLine: "Run by {name}, {city}. Message me on WhatsApp: {phone}",
    ownerTrustLineNoPhone: "Run by {name}, {city}.",

    faqTitle: "Frequently Asked Questions",
    exclusionText: "We do not: grade answer sheets · handle student personal data or marks lists · process confidential or live board papers",
    footerPrivacy: "Privacy",
    footerRefund: "Refund & Corrections",
    footerFaq: "FAQ",
    footerStatus: "Order status",
    privacyTitle: "Privacy policy",
    privacyBody1: "We collect only what is needed: your name, coaching name, WhatsApp number, and the material you send.",
    privacyBody2: "We use this solely to prepare your project and contact you. Your material is never shared with or sold to anyone else.",
    privacyBody3: "Original material is deleted 30 days after delivery (or immediately on your request).",
    privacyDeleteBtn: "Delete my material (WhatsApp)",
    refundTitle: "Corrections & refund policy",
    refundBody1: "1–2 corrections are free for errors we made or small layout adjustments.",
    refundBody2: "Adding new content or requesting a completely new layout is billed as a fresh job.",
    refundBody3: "If you do not like the preview, you pay nothing and we delete your material."
  }
};
