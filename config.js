/**
 * Akshar Studio — Central configuration file
 * Edit this file directly or use the private Admin Panel to customise
 * brand info, rates, samples, and download an updated config.js.
 */

export const BRAND_CONFIG = {
  name: { en: "Akshar Studio", hi: "अक्षर स्टूडियो" },
  tagline: {
    en: "Complete Digital Content & Print-Ready Workplace for Coaching Institutes",
    hi: "कोचिंग संस्थानों के लिए संपूर्ण डिजिटल कंटेंट और प्रिंट-रेडी स्टूडियो"
  },
  // Digits only with country code (e.g. "919876543210") — update with your real WhatsApp number
  whatsappNumber: "91XXXXXXXXXX",
  whatsappDefaultText: {
    hi: "नमस्ते Akshar Studio, मुझे अपने कोचिंग के लिए नोट्स/बुक/क्वेश्चन बैंक/पोस्टर/प्रेजेंटेशन बनवाना है। कृपया जानकारी दें।",
    en: "Hello Akshar Studio, I want to get notes, books, question banks, posters or presentations created for my coaching institute. Please share details."
  },
  email: "",
  upi: {
    id: "aksharstudio@upi",
    payeeName: "Akshar Studio",
    qrImage: "/assets/upi-qr.svg"
  },
  payments: { mode: "upi_manual" },
  backend: {
    ordersEndpoint: "",
    timeoutMs: 10000
  },
  admin: {
    defaultPin: "1234"
  },
  features: {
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
  minimumOrder: 49,
  notes: { clean: 12, heavy: 18 },
  book: { clean: 18, heavy: 25, min: 149 },
  qbank: {
    perQuestion: 1.2,
    bundles: [
      { upTo: 100, price: 119 },
      { upTo: 200, price: 219 },
      { upTo: 500, price: 499 }
    ],
    overflowPerQuestion: 0.9,
    overflowFrom: 500
  },
  mcq: {
    perQuestion: 1,
    bundles: [
      { upTo: 100, price: 99 },
      { upTo: 150, price: 139 },
      { upTo: 200, price: 179 }
    ],
    overflowPerQuestion: 0.8,
    overflowFrom: 200
  },
  test: { perPage: 25, min: 49, max4Pages: 99 },
  ppt: { perSlide: 15, min: 99 },
  poster: { perDesign: 79 },
  retainer: {
    tiers: [
      { pages: 40, price: 499 },
      { pages: 60, price: 699 },
      { pages: 80, price: 899 }
    ],
    extraPerPage: 10
  },
  urgent: {
    notesPerPage: 5,
    bookPerPage: 5,
    mcqFlat: 40,
    qbankFlat: 50,
    testFlat: 40,
    pptFlat: 40,
    posterFlat: 30,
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
    accent: "blue",
    badge: { hi: "₹12/पेज से", en: "From ₹12/page" },
    title: { hi: "नोट्स → ब्रांडेड PDF", en: "Notes → Branded PDF" },
    desc: {
      hi: "हाथ से लिखे नोट्स या स्कैन को साफ़, कम-पेज, आपके कोचिंग के नाम वाले प्रिंट-रेडी PDF में बदलें।",
      en: "Turn handwritten notes or scans into compact, print-ready PDFs with your institute branding."
    },
    defaultQty: 10
  },
  {
    id: "book",
    accent: "red",
    badge: { hi: "₹18/पेज से", en: "From ₹18/page" },
    title: { hi: "पूरी किताब / मॉड्यूल निर्माण", en: "Book & Module from Scratch" },
    desc: {
      hi: "जीरो से पूरी कोचिंग बुक, स्टडी मॉड्यूल, वर्कबुक या फ़ॉर्मूला हैंडबुक — कवर, इंडेक्स और प्रिंट लेआउट सहित।",
      en: "Complete coaching books, study modules, workbooks or formula handbooks from scratch — with cover & index."
    },
    defaultQty: 20
  },
  {
    id: "qbank",
    accent: "green",
    badge: { hi: "₹119 / 100 प्रश्न", en: "₹119 / 100 Qs" },
    title: { hi: "कस्टम क्वेश्चन बैंक", en: "Custom Question Bank" },
    desc: {
      hi: "अध्याय-वार, Easy/Medium/Hard स्तर, PYQ और विस्तृत हल के साथ शुरुआत से कस्टम क्वेश्चन बैंक।",
      en: "Built from scratch: chapter-wise, difficulty-graded, PYQs, MCQs & detailed step-by-step solutions."
    },
    defaultQty: 100
  },
  {
    id: "test",
    accent: "amber",
    badge: { hi: "₹25/पेज से", en: "From ₹25/page" },
    title: { hi: "टेस्ट पेपर, DPP व उत्तर-कुंजी", en: "Test Papers, DPP & Keys" },
    desc: {
      hi: "बोर्ड पैटर्न टेस्ट पेपर, साप्ताहिक परीक्षा, OMR-रेडी शीट और Daily Practice Problems (DPP)।",
      en: "Board-pattern exam papers, weekly tests, OMR-ready sets and Daily Practice Problems (DPP)."
    },
    defaultQty: 4
  },
  {
    id: "ppt",
    accent: "indigo",
    badge: { hi: "₹15/स्लाइड से", en: "From ₹15/slide" },
    title: { hi: "प्रेजेंटेशन और टीचिंग स्लाइड्स", en: "Presentations & Teaching Slides" },
    desc: {
      hi: "स्मार्टबोर्ड, क्लासरूम या YouTube लेक्चर के लिए आकर्षक, साफ़ और ब्रांडेड PPT / PDF स्लाइड्स।",
      en: "Crisp, branded PPTX & PDF slides designed for smartboards, classrooms and YouTube classes."
    },
    defaultQty: 10
  },
  {
    id: "poster",
    accent: "teal",
    badge: { hi: "₹79/डिज़ाइन", en: "₹79/design" },
    title: { hi: "पोस्टर, बैनर और पैम्फलेट", en: "Posters, Banners & Flyers" },
    desc: {
      hi: "एडमिशन पोस्टर, टॉपर रिज़ल्ट बैनर, नए बैच का विज्ञापन, व्हाट्सएप/इंस्टा क्रिएटिव और ब्रोशर।",
      en: "Admission posters, topper result banners, batch launch flyers, WhatsApp/Instagram creatives & brochures."
    },
    defaultQty: 1
  },
  {
    id: "mcq",
    accent: "blue",
    badge: { hi: "₹99 / 100 MCQ", en: "₹99 / 100 MCQs" },
    title: { hi: "MCQ पैक और क्विज़ सेट", en: "MCQ Packs & Quiz Sets" },
    desc: {
      hi: "तेज़ प्रैक्टिस के लिए 2-कॉलम कॉम्पैक्ट 4-विकल्प वाले MCQ सेट और अलग उत्तर-कुंजी।",
      en: "Compact 2-column 4-option MCQ packs with clean numbering and separate answer key."
    },
    defaultQty: 100
  },
  {
    id: "retainer",
    accent: "green",
    badge: { hi: "₹499/माह से", en: "From ₹499/mo" },
    title: { hi: "मासिक स्टूडियो पार्टनर", en: "Monthly Studio Partner" },
    desc: {
      hi: "नोट्स, टेस्ट, पोस्टर और स्लाइड्स — हर महीने प्राथमिकता के साथ आपके कोचिंग का पूरा कंटेंट काम।",
      en: "All-in-one monthly plan for notes, tests, posters and slides with priority 12h delivery included."
    },
    defaultQty: 40
  }
];

export const SAMPLES = [
  {
    id: "history-mcq",
    title: {
      hi: "इतिहास MCQ नोट्स (कॉम्पैक्ट)",
      en: "Compact History MCQ Notes"
    },
    tags: ["hi"],
    before: "/assets/samples/history-before.jpg",
    after: "/assets/samples/history-after.jpg",
    thumb: "/assets/samples/history-after.jpg",
    description: {
      hi: "दो-कॉलम कॉम्पैक्ट लेआउट — कम पेज, कम फोटोकॉपी खर्च।",
      en: "Two-column compact layout — fewer pages, lower photocopy cost."
    }
  },
  {
    id: "science-formula",
    title: {
      hi: "विज्ञान फ़ॉर्मूला शीट",
      en: "Science Formula Sheet"
    },
    tags: ["hi", "en"],
    before: "/assets/samples/science-before.jpg",
    after: "/assets/samples/science-after.jpg",
    thumb: "/assets/samples/science-after.jpg",
    description: {
      hi: "साफ़ गणितीय समीकरण, बॉक्स किए हुए सूत्र और SI मात्रक तालिका।",
      en: "Crisp equations, boxed formulas and SI units table."
    }
  },
  {
    id: "hindi-test-paper",
    title: {
      hi: "हिंदी टेस्ट पेपर + उत्तर-कुंजी",
      en: "Hindi Test Paper + Answer Key"
    },
    tags: ["hi"],
    before: "/assets/samples/hindi-test-before.jpg",
    after: "/assets/samples/hindi-test-after.jpg",
    thumb: "/assets/samples/hindi-test-after.jpg",
    description: {
      hi: "बोर्ड पैटर्न हेडर, रोल नंबर बॉक्स और उत्तर-कुंजी सहित।",
      en: "Board-pattern header, roll number box and answer key."
    }
  },
  {
    id: "bilingual-dpp",
    title: {
      hi: "द्विभाषी कोचिंग DPP",
      en: "Bilingual Coaching DPP"
    },
    tags: ["bilingual"],
    before: "/assets/samples/bilingual-dpp-before.jpg",
    after: "/assets/samples/bilingual-dpp-after.jpg",
    thumb: "/assets/samples/bilingual-dpp-after.jpg",
    description: {
      hi: "हिंदी और English दोनों माध्यम के छात्रों के लिए एक ही शीट।",
      en: "One clean sheet for both Hindi and English medium students."
    }
  }
];

export const TEMPLATES = [
  "history-mcq",
  "science-formula",
  "hindi-test-paper",
  "bilingual-dpp"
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
      hi: "हम कोचिंग का पूरा डिजिटल काम करते हैं — शुरुआत से किताब/मॉड्यूल निर्माण, कस्टम क्वेश्चन बैंक, टेस्ट पेपर, स्मार्टबोर्ड PPT स्लाइड्स, एडमिशन/रिज़ल्ट पोस्टर, ब्रोशर और द्विभाषी अनुवाद।",
      en: "We are a complete coaching studio — books & study modules from scratch, custom question banks with solutions, test papers, smartboard/YouTube PPT slides, admission & result posters, brochures, and bilingual translation."
    }
  },
  {
    q: { hi: "हिंदी और गणित के फ़ॉर्मूला ठीक आएँगे?", en: "Will Hindi text and maths formulas be accurate?" },
    a: {
      hi: "AI और आधुनिक टूल्स से तैयार करने के बाद हम हर पेज खुद जाँचते हैं। गलती दिखे तो 1–2 सुधार बिल्कुल मुफ़्त।",
      en: "After AI-assisted drafting, we proofread every page by hand. 1–2 corrections are completely free."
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
    pageTitle: "अक्षर स्टूडियो — कोचिंग संस्थानों का संपूर्ण डिजिटल कंटेंट स्टूडियो",
    metaDesc: "नोट्स से PDF, शुरुआत से किताब व क्वेश्चन बैंक, टेस्ट पेपर, PPT स्लाइड्स और एडमिशन पोस्टर — 24 घंटे में आपके कोचिंग के नाम से। पहले प्रीव्यू, फिर पेमेंट।",
    skipToContent: "मुख्य सामग्री पर जाएँ",
    navServices: "सेवाएँ",
    navSamples: "सैंपल",
    navWorkbench: "रेट और ऑर्डर",
    navStatus: "स्टेटस",
    navFaq: "सवाल-जवाब",
    langToggleLabel: "भाषा बदलें",
    mobileWhatsapp: "WhatsApp",
    mobileOrder: "ऑर्डर करें",

    heroEyebrow: "पहले प्रीव्यू देखिए, फिर पेमेंट • ₹49 से शुरू",
    heroTitleBefore: "आपके कोचिंग का पूरा कंटेंट स्टूडियो — ",
    heroTitleHighlight: "नोट्स, किताबें, क्वेश्चन बैंक, PPT और पोस्टर",
    heroSub: "सिर्फ़ टाइपिंग नहीं — अब हाथ से लिखे नोट्स से PDF, शुरुआत से पूरी किताब व कस्टम क्वेश्चन बैंक, स्मार्टबोर्ड प्रेजेंटेशन और एडमिशन पोस्टर सब एक ही जगह। 24 घंटे में तैयार, कम कीमत में।",
    heroCtaPrimary: "मुफ़्त प्रीव्यू व ऑर्डर करें",
    heroCtaSecondary: "WhatsApp पर सीधे बात करें",
    heroBeforeLabel: "पहले (कच्चा स्कैन)",
    heroAfterLabel: "बाद में (ब्रांडेड PDF)",
    heroSamplePlaceholder: "सैंपल",

    trust1: "पसंद आए तभी पेमेंट (₹0 एडवांस)",
    trust2: "24 घंटे डिलीवरी (12 घंटे अर्जेंट)",
    trust3: "AI + इंसान द्वारा 100% प्रूफ़रीड",
    trust4: "कम रेट • कोई छात्र डेटा नहीं चाहिए",

    servicesTitle: "कोचिंग के लिए संपूर्ण डिजिटल वर्कप्लेस",
    servicesSub: "नोट्स टाइपिंग से लेकर पूरी किताब, कस्टम क्वेश्चन बैंक, PPT स्लाइड्स और पोस्टर तक — हर ज़रूरी कंटेंट आपके कोचिंग की ब्रांडिंग के साथ।",
    servicesMoreLabel: "इसके अलावा भी उपलब्ध:",
    servicesMoreItems: "हिंदी ↔ English अनुवाद · रिविज़न चीट-शीट व माइंडमैप · सिलेबस/बैच प्लानर · सर्टिफिकेट व ID टेम्पलेट · YouTube/क्लास स्टडी समरी",
    serviceCardEstimate: "रेट देखें",
    serviceCardOrder: "ऑर्डर करें",

    showcaseTitle: "सैंपल और टेम्पलेट स्टाइल",
    showcaseSub: "ऊपर स्लाइडर खिसकाकर पहले और बाद का साफ़ अंतर देखें — नीचे पूरा पेज बिना कटे देखें और ज़ूम करने के लिए क्लिक करें।",
    baBefore: "पहले",
    baAfter: "बाद में",
    baSliderAria: "पहले और बाद में तुलना स्लाइडर",
    sampleComingSoon: "सैंपल जोड़ना बाकी है",
    templatesHeading: "पूरे सैंपल पेज देखें (ज़ूम के लिए क्लिक करें)",
    chooseTemplate: "यह स्टाइल चुनें",
    zoomHintChip: "ज़ूम करें",
    templateSelectedToast: "चुना गया: {title}",
    tagHi: "हिंदी",
    tagEn: "English",
    tagBilingual: "द्विभाषी",
    lightboxClose: "बंद करें",
    lightboxZoomHint: "बड़ा देखने के लिए पिंच-ज़ूम करें",

    workbenchTitle: "रेट जानें, ऑर्डर करें या स्टेटस देखें",
    workbenchSub: "किफ़ायती रेट, साफ़ ऑर्डर फ़ॉर्म और तुरंत WhatsApp रीडायरेक्ट — सब एक ही जगह।",
    tabPricing: "1. रेट कैलकुलेटर",
    tabOrder: "2. ऑर्डर भेजें",
    tabStatus: "3. ऑर्डर स्टेटस / प्रीव्यू",

    calcDisclaimer: "यह अंदाज़ा है। सामग्री देखने के बाद WhatsApp पर फ़ाइनल रेट पक्का होगा।",
    serviceLabel: "सेवा चुनिए",
    serviceNotes: "नोट्स → PDF",
    serviceNotesMeta: "₹12/पेज से • साफ़ लेआउट",
    serviceBook: "किताब / मॉड्यूल (शुरुआत से)",
    serviceBookMeta: "₹18/पेज से • कवर + इंडेक्स",
    serviceQbank: "कस्टम क्वेश्चन बैंक",
    serviceQbankMeta: "₹119 / 100 प्रश्न • हल सहित",
    serviceTest: "टेस्ट पेपर / DPP",
    serviceTestMeta: "₹25/पेज से • उत्तर-कुंजी सहित",
    servicePpt: "प्रेजेंटेशन / PPT स्लाइड्स",
    servicePptMeta: "₹15/स्लाइड • स्मार्टबोर्ड रेडी",
    servicePoster: "पोस्टर / बैनर / पैम्फलेट",
    servicePosterMeta: "₹79/डिज़ाइन • एडमिशन व रिज़ल्ट",
    serviceMcq: "MCQ पैक",
    serviceMcqMeta: "₹99 / 100 MCQ • बंडल रेट",
    serviceRetainer: "मासिक स्टूडियो पार्टनर",
    serviceRetainerMeta: "₹499/माह से • प्राथमिकता सेवा",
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
    calcMinApplied: "न्यूनतम ऑर्डर शुल्क लागू",
    calcUnsureNote: "सामग्री देखकर तय होगा",
    calcBrandingLabel: "ब्रांडिंग सेटअप",
    calcFree: "₹0 (मुफ़्त)",
    calcTotalLabel: "अनुमानित कुल",
    calcInvalidQty: "कृपया सही संख्या डालें",
    calcOverLimit: "बहुत बड़ा काम है — WhatsApp पर बात करें",
    calcUseEstimate: "इस अंदाज़े के साथ ऑर्डर करें →",
    calcWhatsappBtn: "यह रेट WhatsApp पर भेजें",

    orderStep1Tab: "1. आपकी जानकारी",
    orderStep2Tab: "2. काम का विवरण",
    orderStep1Badge: "चरण 1 / 2 — आपकी जानकारी (अनिवार्य)",
    orderStep2Badge: "चरण 2 / 2 — काम और सेवा का विवरण",
    orderStep1Hint: "अपना नाम, कोचिंग का नाम और WhatsApp नंबर भरें — कोई लॉगिन या पासवर्ड नहीं चाहिए।",
    orderContinueBtn: "आगे बढ़ें (काम का विवरण) →",
    orderBackBtn: "← वापस जाएँ",
    orderReassure: "100% सुरक्षित • कोई लॉगिन नहीं",
    fieldDirector: "आपका नाम",
    fieldDirectorPh: "जैसे: राजेश कुमार",
    fieldCoaching: "कोचिंग / संस्थान का नाम",
    fieldCoachingPh: "जैसे: संकल्प कोचिंग सेंटर",
    fieldPhone: "आपका WhatsApp नंबर",
    fieldPhonePh: "10 अंकों का मोबाइल नंबर",
    fieldBoard: "बोर्ड / परीक्षा",
    boardBihar: "Bihar Board",
    boardCbse: "CBSE",
    boardComp: "Competitive (SSC / Railway / NEET / JEE)",
    boardOther: "अन्य / सामान्य",
    fieldClass: "कक्षा (वैकल्पिक — पोस्टर/PPT के लिए छोड़ सकते हैं)",
    fieldSubject: "विषय / टॉपिक",
    fieldSubjectPh: "जैसे: विज्ञान, इतिहास, गणित, नया बैच पोस्टर",
    fieldMedium: "माध्यम",
    mediumHi: "हिंदी",
    mediumEn: "English",
    mediumBi: "Bilingual",
    fieldTemplate: "टेम्पलेट / स्टाइल",
    templateUnsure: "तय नहीं — आप सबसे अच्छा सुझाएँ",
    fieldMaterial: "सामग्री कैसे भेजेंगे?",
    materialWhatsapp: "WhatsApp पर भेजूँगा",
    materialUpload: "फ़ाइल यहाँ अपलोड करूँगा",
    fieldFiles: "फ़ाइलें चुनें (अधिकतम 10 फ़ाइल, 15 MB कुल)",
    fieldNotes: "अतिरिक्त निर्देश / कस्टमाइज़ेशन (वैकल्पिक)",
    fieldNotesPh: "जैसे: चैप्टर का नाम, रंग, दो कॉलम, कवर पेज चाहिए, हर पेज पर फोन नंबर...",
    consentText: "मैं पुष्टि करता/करती हूँ कि इसमें विद्यार्थियों का निजी डेटा या गोपनीय बोर्ड पेपर नहीं है।",
    orderSubmitWa: "ऑर्डर पक्का करें और WhatsApp खोलें",
    orderSubmit: "सिर्फ़ ऑर्डर कोड बनाएँ",
    orderSubmitting: "तैयार हो रहा है...",
    orderSummaryEst: "अनुमानित खर्च",
    errDirector: "कृपया अपना नाम लिखें (कम से कम 2 अक्षर)।",
    errCoaching: "कोचिंग का नाम 2 से 80 अक्षरों में लिखें।",
    errPhone: "सही 10 अंकों का भारतीय मोबाइल नंबर डालें।",
    errClass: "कम से कम एक कक्षा चुनें।",
    errSubject: "कृपया विषय या टॉपिक लिखें।",
    errQty: "कृपया सही संख्या डालें।",
    errConsent: "आगे बढ़ने के लिए इस शर्त पर टिक करें।",
    errFilesSize: "कुल फ़ाइल साइज़ 15 MB से कम होना चाहिए (अधिकतम 10 फ़ाइलें)।",
    orderSuccessTitle: "ऑर्डर दर्ज हो गया!",
    orderSuccessHelp: "यह कोड संभालकर रखिए। नीचे दिए बटन से तुरंत WhatsApp पर पूरा विवरण भेजें — प्रीव्यू देखने के लिए यही कोड और फोन के आख़िरी 4 अंक काम आएँगे।",
    copyCode: "कोड कॉपी करें",
    copiedToast: "कोड कॉपी हो गया",
    sendOnWhatsapp: "WhatsApp पर विवरण भेजें",
    newOrderBtn: "नया ऑर्डर करें",
    orderFailMsg: "आपका ऑर्डर लोकल सेव हो गया है और आप सीधे WhatsApp पर भेज सकते हैं।",
    retrySubmit: "दोबारा कोशिश करें",

    statusSub: "अपना ऑर्डर कोड और WhatsApp नंबर के आख़िरी 4 अंक डालें।",
    statusCodeLabel: "ऑर्डर कोड",
    statusCodePh: "जैसे: ORD-1001",
    statusPhone4Label: "फोन के आख़िरी 4 अंक",
    statusPhone4Ph: "जैसे: 4321",
    statusCheckBtn: "देखें",
    statusChecking: "जाँच रहे हैं...",
    statusErrInput: "सही ऑर्डर कोड और 4 अंक डालें।",
    statusThrottled: "बहुत बार कोशिश हो गई। कृपया 60 सेकंड बाद दोबारा जाँचें।",
    statusNetworkErr: "स्टेटस जाँचने में दिक्कत हुई। कृपया थोड़ी देर बाद कोशिश करें।",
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
    step1Desc: "सेवा चुनें, नाम-नंबर भरें और WhatsApp पर सामग्री या टॉपिक भेजें।",
    step2Title: "हम तैयार करेंगे",
    step2Desc: "AI + हमारे डिज़ाइन टूल्स से तैयार कर हर पेज/स्लाइड खुद प्रूफ़रीड करते हैं।",
    step3Title: "प्रीव्यू देखिए",
    step3Desc: "वॉटरमार्क वाला प्रीव्यू मिलता है। 1–2 सुधार बिल्कुल मुफ़्त।",
    step4Title: "पसंद आए तो पेमेंट",
    step4Desc: "UPI से पेमेंट करें और तुरंत प्रिंट-रेडी PDF / PPT / पोस्टर पाएँ।",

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
    pageTitle: "Akshar Studio — Complete Digital Content Workplace for Coaching Institutes",
    metaDesc: "Notes to PDF, books & custom question banks from scratch, test papers, PPT slides and admission posters — branded for your coaching within 24 hours. Preview first, pay later.",
    skipToContent: "Skip to main content",
    navServices: "Services",
    navSamples: "Samples",
    navWorkbench: "Pricing & Order",
    navStatus: "Track",
    navFaq: "FAQ",
    langToggleLabel: "Switch language",
    mobileWhatsapp: "WhatsApp",
    mobileOrder: "Order Now",

    heroEyebrow: "Preview first, pay later • Starts at ₹49",
    heroTitleBefore: "Your coaching's complete content studio — ",
    heroTitleHighlight: "Notes, Books, Question Banks, PPTs & Posters",
    heroSub: "Far beyond basic typing — get handwritten notes turned into PDFs, full books & custom question banks built from scratch, smartboard presentations, and admission posters in one place. 24-hour delivery at honest prices.",
    heroCtaPrimary: "Get Free Preview & Order",
    heroCtaSecondary: "Chat on WhatsApp",
    heroBeforeLabel: "Before (raw scan)",
    heroAfterLabel: "After (branded PDF)",
    heroSamplePlaceholder: "Sample",

    trust1: "Pay only if you like it (₹0 advance)",
    trust2: "24-hour delivery (12h urgent)",
    trust3: "AI-assisted + 100% human-proofread",
    trust4: "Affordable rates • No student data",

    servicesTitle: "Complete Digital Workplace for Your Institute",
    servicesSub: "From notes typing to full books, custom question banks, teaching presentations and posters — everything branded for your coaching.",
    servicesMoreLabel: "Also available on request:",
    servicesMoreItems: "Hindi ↔ English Translation · Revision Cheat-Sheets & Mindmaps · Syllabus & Batch Planners · Certificates & ID Templates · YouTube/Class Study Summaries",
    serviceCardEstimate: "Estimate",
    serviceCardOrder: "Order",

    showcaseTitle: "Samples & Template Styles",
    showcaseSub: "Drag the slider above to compare Before vs After, then view full uncropped sample pages below (click any page to zoom).",
    baBefore: "Before",
    baAfter: "After",
    baSliderAria: "Before and after comparison slider",
    sampleComingSoon: "Sample coming soon",
    templatesHeading: "Full Sample Pages (click any page to zoom)",
    chooseTemplate: "Choose this style",
    zoomHintChip: "Click to zoom",
    templateSelectedToast: "Selected: {title}",
    tagHi: "Hindi",
    tagEn: "English",
    tagBilingual: "Bilingual",
    lightboxClose: "Close",
    lightboxZoomHint: "Pinch to zoom in",

    workbenchTitle: "Estimate, Order or Track — All in One Place",
    workbenchSub: "Honest pricing, a clean order flow, and instant WhatsApp handoff — all in one studio.",
    tabPricing: "1. Price Calculator",
    tabOrder: "2. Place Order",
    tabStatus: "3. Track Order / Preview",

    calcDisclaimer: "This is an estimate. Final quote is confirmed on WhatsApp after reviewing your requirements.",
    serviceLabel: "Select service",
    serviceNotes: "Notes → PDF",
    serviceNotesMeta: "From ₹12/page • Compact layout",
    serviceBook: "Book / Module (Scratch)",
    serviceBookMeta: "From ₹18/page • Cover + Index",
    serviceQbank: "Custom Question Bank",
    serviceQbankMeta: "₹119 / 100 Qs • With solutions",
    serviceTest: "Test Paper / DPP",
    serviceTestMeta: "From ₹25/page • With answer key",
    servicePpt: "Presentation / PPT Slides",
    servicePptMeta: "₹15/slide • Smartboard ready",
    servicePoster: "Poster / Banner / Flyer",
    servicePosterMeta: "₹79/design • Admission & results",
    serviceMcq: "MCQ Pack",
    serviceMcqMeta: "₹99 / 100 MCQs • Bundle rates",
    serviceRetainer: "Monthly Studio Partner",
    serviceRetainerMeta: "From ₹499/mo • Priority delivery",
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
    calcMinApplied: "Minimum order charge applied",
    calcUnsureNote: "Confirmed after reviewing requirements",
    calcBrandingLabel: "Branding setup",
    calcFree: "₹0 (Free)",
    calcTotalLabel: "Estimated total",
    calcInvalidQty: "Enter a whole number",
    calcOverLimit: "Large project — please chat on WhatsApp",
    calcUseEstimate: "Order with this estimate →",
    calcWhatsappBtn: "Send estimate on WhatsApp",

    orderStep1Tab: "1. Your Details",
    orderStep2Tab: "2. Project Details",
    orderStep1Badge: "Step 1 / 2 — Your Contact Details (Required)",
    orderStep2Badge: "Step 2 / 2 — Project & Service Details",
    orderStep1Hint: "Enter your name, institute name and WhatsApp number — no login or password needed.",
    orderContinueBtn: "Continue to Project Details →",
    orderBackBtn: "← Back",
    orderReassure: "100% private • No login needed",
    fieldDirector: "Your name",
    fieldDirectorPh: "e.g. Rajesh Kumar",
    fieldCoaching: "Coaching / Institute name",
    fieldCoachingPh: "e.g. Sankalp Coaching Centre",
    fieldPhone: "Your WhatsApp number",
    fieldPhonePh: "10-digit mobile number",
    fieldBoard: "Board / Exam",
    boardBihar: "Bihar Board",
    boardCbse: "CBSE",
    boardComp: "Competitive (SSC / Railway / NEET / JEE)",
    boardOther: "Other / General",
    fieldClass: "Class (optional for Posters / PPTs)",
    fieldSubject: "Subject / Topic",
    fieldSubjectPh: "e.g. Science, History, Maths, New Batch Poster",
    fieldMedium: "Medium",
    mediumHi: "Hindi",
    mediumEn: "English",
    mediumBi: "Bilingual",
    fieldTemplate: "Template / Style",
    templateUnsure: "Not sure — suggest the best one",
    fieldMaterial: "How will you send material?",
    materialWhatsapp: "I will send on WhatsApp",
    materialUpload: "I will upload files here",
    fieldFiles: "Choose files (max 10 files, 15 MB total)",
    fieldNotes: "Extra instructions / customization (optional)",
    fieldNotesPh: "e.g. Chapter name, colors, 2-column layout, cover page needed, phone on every page...",
    consentText: "I confirm this has no student personal data or confidential board papers.",
    orderSubmitWa: "Confirm & Open WhatsApp",
    orderSubmit: "Get Order Code Only",
    orderSubmitting: "Creating order...",
    orderSummaryEst: "Estimated cost",
    errDirector: "Please enter your name (at least 2 characters).",
    errCoaching: "Enter coaching name (2–80 characters).",
    errPhone: "Enter a valid 10-digit Indian mobile number.",
    errClass: "Select at least one class.",
    errSubject: "Please enter a subject or topic.",
    errQty: "Please enter a valid quantity.",
    errConsent: "Please tick this confirmation box to continue.",
    errFilesSize: "Total file size must be under 15 MB (max 10 files).",
    orderSuccessTitle: "Order received!",
    orderSuccessHelp: "Keep this code safe. Click below to send your full order details on WhatsApp — use this code and the last 4 digits of your phone to view your preview.",
    copyCode: "Copy code",
    copiedToast: "Code copied",
    sendOnWhatsapp: "Send Details on WhatsApp",
    newOrderBtn: "Place another order",
    orderFailMsg: "Your order is saved locally and ready to send directly on WhatsApp.",
    retrySubmit: "Try again",

    statusSub: "Enter your Order Code and the last 4 digits of your WhatsApp number.",
    statusCodeLabel: "Order Code",
    statusCodePh: "e.g. ORD-1001",
    statusPhone4Label: "Last 4 digits of phone",
    statusPhone4Ph: "e.g. 4321",
    statusCheckBtn: "Check",
    statusChecking: "Checking...",
    statusErrInput: "Enter a valid Order Code and 4 digits.",
    statusThrottled: "Too many attempts. Please wait 60 seconds and try again.",
    statusNetworkErr: "Could not check status right now. Please try again shortly.",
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
    step1Desc: "Pick a service, enter name & number, and send your material or topic on WhatsApp.",
    step2Title: "We craft it",
    step2Desc: "Created with AI & pro formatting tools, then 100% proofread by hand.",
    step3Title: "Check preview",
    step3Desc: "You receive a watermarked preview first. 1–2 corrections are completely free.",
    step4Title: "Pay if satisfied",
    step4Desc: "Pay via UPI and get the crisp print-ready PDF, PPT or poster immediately.",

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
