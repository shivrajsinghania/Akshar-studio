/**
 * Akshar Studio — Central configuration file
 * Edit this file directly or use the built-in Admin Panel (/admin.html)
 * to customise brand info, rates, samples, and download an updated config.js.
 */

export const BRAND_CONFIG = {
  name: { en: "Akshar Studio", hi: "अक्षर स्टूडियो" },
  tagline: {
    en: "Print-ready branded PDFs for coaching institutes",
    hi: "कोचिंग संस्थानों के लिए प्रिंट-रेडी ब्रांडेड PDF"
  },
  // Digits only with country code (e.g. "919876543210")
  whatsappNumber: "91XXXXXXXXXX",
  whatsappDefaultText: {
    hi: "नमस्ते Akshar Studio, मुझे PDF सेवा के बारे में जानकारी चाहिए।",
    en: "Hello Akshar Studio, I need information about your PDF service."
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
  minimumOrder: 150,
  notes: { clean: 30, heavy: 40 },
  mcq: {
    perQuestion: 2.5,
    bundles: [
      { upTo: 100, price: 250 },
      { upTo: 150, price: 330 },
      { upTo: 200, price: 400 }
    ],
    overflowPerQuestion: 2.0,
    overflowFrom: 200
  },
  test: { perPage: 75, min: 150, max4Pages: 300 },
  retainer: {
    tiers: [
      { pages: 40, price: 1200 },
      { pages: 60, price: 1700 },
      { pages: 80, price: 2200 }
    ],
    extraPerPage: 30
  },
  urgent: { notesPerPage: 10, mcqFlat: 100, testFlat: 100, retainer: 0 },
  brandingSetup: { firstOrder: 0, repeat: 0 },
  limits: { notes: 500, mcq: 3000, test: 40, retainer: 400 }
};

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
  hi: ["गणित", "भौतिकी", "रसायन विज्ञान", "जीव विज्ञान", "इतिहास", "भूगोल", "राजनीति विज्ञान", "अर्थशास्त्र", "हिंदी", "English", "सामाजिक विज्ञान", "विज्ञान"],
  en: ["Mathematics", "Physics", "Chemistry", "Biology", "History", "Geography", "Political Science", "Economics", "Hindi", "English", "Social Science", "Science"]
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
    q: { hi: "हिंदी और फ़ॉर्मूला ठीक आएँगे?", en: "Will Hindi text and maths formulas be accurate?" },
    a: {
      hi: "AI से टेक्स्ट निकालने के बाद हम हर पेज खुद जाँचते हैं। गलती दिखे तो 1–2 सुधार मुफ़्त।",
      en: "After AI extraction, we check every page by hand. 1–2 corrections are free."
    }
  },
  {
    q: { hi: "कितने दिन या घंटे लगेंगे?", en: "How long does delivery take?" },
    a: {
      hi: "सामान्यतः 24 घंटे के अंदर। ज़रूरी हो तो 12 घंटे (थोड़ा अतिरिक्त शुल्क)। बहुत बड़ा काम हो तो पहले बता देंगे।",
      en: "Normally within 24 hours; 12 hours if urgent (small extra fee). For very large jobs we tell you upfront."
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
      hi: "UPI QR से। पेमेंट के बाद साफ़ PDF WhatsApp पर मिलता है।",
      en: "By UPI QR. The clean PDF arrives on WhatsApp after payment."
    }
  },
  {
    q: {
      hi: "क्या आप उत्तर-पुस्तिका जाँचते हैं या छात्रों का डेटा लेते हैं?",
      en: "Do you check answer sheets or take student data?"
    },
    a: {
      hi: "नहीं। हम विद्यार्थियों के नंबर, नाम या उत्तर-पुस्तिकाएँ नहीं लेते।",
      en: "No. We do not take student marks, names or answer sheets."
    }
  },
  {
    q: { hi: "क्या लाइव बोर्ड परीक्षा का पेपर बना देंगे?", en: "Will you type a live board exam paper?" },
    a: {
      hi: "नहीं। गोपनीय या लीक हुए बोर्ड पेपर पर हम काम नहीं करते।",
      en: "No. We do not work on confidential or leaked board papers."
    }
  }
];

export const STRINGS = {
  hi: {
    pageTitle: "अक्षर स्टूडियो — कोचिंग संस्थानों के लिए साफ़, ब्रांडेड PDF",
    metaDesc: "हाथ से लिखे नोट्स, स्कैन की हुई किताबें या कच्ची प्रश्न-सूची से 24 घंटे में आपके कोचिंग के नाम से प्रिंट-रेडी PDF। पहले प्रीव्यू देखिए, फिर पेमेंट।",
    skipToContent: "मुख्य सामग्री पर जाएँ",
    navSamples: "सैंपल",
    navWorkbench: "रेट और ऑर्डर",
    navStatus: "स्टेटस",
    navFaq: "सवाल-जवाब",
    navAdmin: "एडमिन",
    langToggleLabel: "भाषा बदलें",
    mobileWhatsapp: "WhatsApp",
    mobileOrder: "ऑर्डर करें",

    heroEyebrow: "पहले प्रीव्यू देखिए, फिर पेमेंट",
    heroTitleBefore: "आपके नोट्स, आपके कोचिंग के नाम से — ",
    heroTitleHighlight: "साफ़, छोटे और प्रिंट-रेडी PDF",
    heroSub: "हाथ से लिखे नोट्स, स्कैन की हुई किताबें या कच्ची प्रश्न-सूची भेजिए। 24 घंटे में आपके लोगो, हेडर और फोन नंबर वाला PDF तैयार। पेज कम, फोटोकॉपी का खर्च कम।",
    heroCtaPrimary: "मुफ़्त प्रीव्यू मँगवाइए",
    heroCtaSecondary: "WhatsApp पर बात करें",
    heroBeforeLabel: "पहले (कच्चा स्कैन)",
    heroAfterLabel: "बाद में (ब्रांडेड PDF)",
    heroSamplePlaceholder: "सैंपल",

    trust1: "पसंद आए तभी पेमेंट",
    trust2: "24 घंटे में डिलीवरी (12 घंटे अर्जेंट)",
    trust3: "हर पेज इंसान से प्रूफ़रीड",
    trust4: "कोई छात्र डेटा नहीं चाहिए",

    showcaseTitle: "सैंपल और टेम्पलेट स्टाइल",
    showcaseSub: "बाईं तरफ़ स्लाइडर खिसकाकर पहले और बाद का अंतर देखें, दाईं तरफ़ से अपना पसंदीदा स्टाइल चुनें।",
    baBefore: "पहले",
    baAfter: "बाद में",
    baSliderAria: "पहले और बाद में तुलना स्लाइडर",
    sampleComingSoon: "सैंपल जोड़ना बाकी है",
    templatesHeading: "टेम्पलेट चुनें (ज़ूम के लिए इमेज पर क्लिक करें)",
    chooseTemplate: "यह स्टाइल चुनें",
    templateSelectedToast: "चुना गया: {title}",
    tagHi: "हिंदी",
    tagEn: "English",
    tagBilingual: "द्विभाषी",
    lightboxClose: "बंद करें",
    lightboxZoomHint: "बड़ा देखने के लिए पिंच-ज़ूम करें",

    workbenchTitle: "रेट जानें, ऑर्डर करें या स्टेटस देखें",
    workbenchSub: "नीचे टैब चुनें — बिना लंबा स्क्रॉल किए सब कुछ एक ही जगह।",
    tabPricing: "1. रेट कैलकुलेटर",
    tabOrder: "2. ऑर्डर भेजें",
    tabStatus: "3. ऑर्डर स्टेटस / प्रीव्यू",

    calcDisclaimer: "यह अंदाज़ा है। सामग्री देखने के बाद WhatsApp पर फ़ाइनल रेट पक्का होगा।",
    serviceLabel: "सेवा चुनिए",
    serviceNotes: "नोट्स → PDF",
    serviceNotesMeta: "कम पेज, साफ़ लेआउट",
    serviceMcq: "MCQ पैक",
    serviceMcqMeta: "बंडल रेट उपलब्ध",
    serviceTest: "टेस्ट पेपर + उत्तर-कुंजी",
    serviceTestMeta: "बोर्ड पैटर्न फ़ॉर्मेट",
    serviceRetainer: "मासिक पार्टनर",
    serviceRetainerMeta: "40–80 पेज/माह प्राथमिकता",
    qtyPagesLabel: "पेजों की संख्या",
    qtyQuestionsLabel: "प्रश्नों की संख्या",
    qtyMonthlyPagesLabel: "महीने के पेज",
    complexityLabel: "सामग्री कैसी है?",
    complexityClean: "साफ़ टेक्स्ट",
    complexityHeavy: "गणित / डायग्राम / गंदी लिखावट",
    complexityUnsure: "पता नहीं",
    deliveryLabel: "डिलीवरी समय",
    deliveryStandard: "24 घंटे के अंदर (मुफ़्त)",
    deliveryUrgent: "12 घंटे के अंदर (+)",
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
    calcUseEstimate: "इस अंदाज़े के साथ ऑर्डर करें",

    orderStep1Badge: "चरण 1 / 2 — आपकी जानकारी (अनिवार्य)",
    orderStep2Badge: "चरण 2 / 2 — डॉक्यूमेंट का विवरण",
    orderStep1Hint: "ऑर्डर शुरू करने के लिए आपका नाम और WhatsApp नंबर ज़रूरी है।",
    orderContinueBtn: "आगे बढ़ें (डॉक्यूमेंट विवरण) →",
    orderBackBtn: "← वापस जाएँ",
    orderReassure: "लॉगिन या पासवर्ड नहीं चाहिए।",
    fieldDirector: "आपका नाम",
    fieldDirectorPh: "जैसे: राजेश कुमार",
    fieldCoaching: "कोचिंग का नाम",
    fieldCoachingPh: "जैसे: संकल्प कोचिंग सेंटर",
    fieldPhone: "WhatsApp नंबर",
    fieldPhonePh: "10 अंकों का मोबाइल नंबर",
    fieldBoard: "बोर्ड",
    boardBihar: "Bihar Board",
    boardCbse: "CBSE",
    boardOther: "अन्य",
    fieldClass: "कक्षा",
    fieldSubject: "विषय",
    fieldSubjectPh: "जैसे: विज्ञान, इतिहास, गणित",
    fieldMedium: "माध्यम",
    mediumHi: "हिंदी",
    mediumEn: "English",
    mediumBi: "Bilingual",
    fieldTemplate: "टेम्पलेट",
    templateUnsure: "तय नहीं — आप सुझाएँ",
    fieldMaterial: "सामग्री कैसे भेजेंगे?",
    materialWhatsapp: "WhatsApp पर भेजूँगा",
    materialUpload: "फ़ाइल यहाँ अपलोड करूँगा",
    fieldFiles: "फ़ाइलें चुनें (अधिकतम 10 फ़ाइल, 15 MB कुल)",
    fieldNotes: "अतिरिक्त निर्देश (वैकल्पिक)",
    fieldNotesPh: "जैसे: दो कॉलम में चाहिए, हर पेज पर फोन नंबर...",
    consentText: "मैं मानता/मानती हूँ कि इसमें विद्यार्थियों का निजी डेटा या गोपनीय बोर्ड पेपर नहीं है।",
    orderSubmit: "ऑर्डर पक्का करें",
    orderSubmitting: "भेजा जा रहा है...",
    orderSummaryEst: "अनुमानित खर्च",
    errDirector: "कृपया अपना नाम लिखें (कम से कम 2 अक्षर)।",
    errCoaching: "कोचिंग का नाम 2 से 80 अक्षरों में लिखें।",
    errPhone: "सही 10 अंकों का भारतीय मोबाइल नंबर डालें।",
    errClass: "कम से कम एक कक्षा चुनें।",
    errSubject: "कृपया विषय लिखें।",
    errQty: "कृपया सही संख्या डालें।",
    errConsent: "आगे बढ़ने के लिए इस शर्त पर टिक करें।",
    errFilesSize: "कुल फ़ाइल साइज़ 15 MB से कम होना चाहिए (अधिकतम 10 फ़ाइलें)।",
    orderSuccessTitle: "ऑर्डर दर्ज हो गया!",
    orderSuccessHelp: "यह कोड संभालकर रखिए। प्रीव्यू देखने के लिए इसी कोड और अपने फोन के आख़िरी 4 अंकों की ज़रूरत होगी।",
    copyCode: "कोड कॉपी करें",
    copiedToast: "कोड कॉपी हो गया",
    sendOnWhatsapp: "WhatsApp पर भेजें",
    newOrderBtn: "नया ऑर्डर भेजें",
    orderFailMsg: "क्लाउड सर्वर अभी जुड़ा नहीं है — आपका ऑर्डर लोकल सेव हो गया है और आप सीधे WhatsApp पर भेज सकते हैं।",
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
    status_in_progress: "आपका PDF बन रहा है।",
    status_preview_ready: "प्रीव्यू तैयार है। नीचे देखिए।",
    status_corrections: "सुधार किए जा रहे हैं।",
    status_paid: "पेमेंट मिल गया। पूरा PDF WhatsApp पर भेजा जा रहा है।",
    status_delivered: "PDF भेज दिया गया है। WhatsApp देखिए।",
    status_not_found: "कोड या नंबर मेल नहीं खाया। कृपया दोबारा जाँचिए।",
    openPreviewBtn: "प्रीव्यू और पेमेंट देखें",
    previewModalTitle: "प्रीव्यू — {code}",
    previewBanner: "यह सिर्फ़ प्रीव्यू है — पेमेंट के बाद साफ़ PDF मिलेगा।",
    previewAmountLabel: "कुल देय राशि",
    payWithUpi: "UPI से पे करें",
    payAfterNote: "पेमेंट के बाद स्क्रीनशॉट WhatsApp पर भेजिए",
    requestCorrection: "सुधार चाहिए",
    copyUpiId: "UPI ID कॉपी करें",
    upiCopiedToast: "UPI ID कॉपी हो गई",

    howTitle: "4 आसान चरणों में काम",
    step1Title: "भेजिए",
    step1Desc: "नाम-नंबर भरें और WhatsApp पर नोट्स की फोटो/PDF भेजें।",
    step2Title: "हम बनाएँगे",
    step2Desc: "AI से टेक्स्ट निकालकर हर पेज हाथ से जाँचते हैं: हिंदी, फ़ॉर्मूला, डायग्राम।",
    step3Title: "प्रीव्यू देखिए",
    step3Desc: "पहले 1–2 पेज वॉटरमार्क के साथ मिलते हैं। 1–2 सुधार मुफ़्त।",
    step4Title: "पसंद आए तो पेमेंट",
    step4Desc: "UPI से पेमेंट करिए, फ़ौरन पूरा प्रिंट-रेडी PDF मिल जाएगा।",

    faqTitle: "अक्सर पूछे जाने वाले सवाल",
    exclusionText: "हम नहीं करते: उत्तर-पुस्तिकाओं की जाँच · विद्यार्थियों का निजी डेटा/मार्क्स लिस्ट · गोपनीय या लाइव बोर्ड पेपर",
    footerPrivacy: "गोपनीयता नीति",
    footerRefund: "सुधार और रिफ़ंड नीति",
    footerFaq: "सवाल-जवाब",
    footerStatus: "ऑर्डर स्टेटस",
    footerAdmin: "एडमिन पैनल",
    privacyTitle: "गोपनीयता नीति",
    privacyBody1: "हम सिर्फ़ ज़रूरी जानकारी लेते हैं: आपका नाम, कोचिंग का नाम, WhatsApp नंबर और जो सामग्री आप भेजते हैं।",
    privacyBody2: "इसका इस्तेमाल केवल आपका PDF बनाने और आपसे संपर्क करने के लिए होता है। आपकी सामग्री किसी और को नहीं दिखाई या बेची जाती।",
    privacyBody3: "डिलीवरी के 30 दिन बाद (या आपके कहने पर तुरंत) आपकी मूल सामग्री हटा दी जाती है।",
    privacyDeleteBtn: "मेरी सामग्री हटाएँ (WhatsApp)",
    refundTitle: "सुधार और रिफ़ंड नीति",
    refundBody1: "हमारी गलती या छोटे लेआउट बदलाव के लिए 1–2 सुधार बिल्कुल मुफ़्त हैं।",
    refundBody2: "नई सामग्री जोड़ना या पूरी तरह नया लेआउट बनवाना नए ऑर्डर के रूप में गिना जाएगा।",
    refundBody3: "अगर आपको प्रीव्यू पसंद नहीं आता, तो आपको एक भी रुपया नहीं देना है और हम आपकी सामग्री हटा देते हैं।"
  },

  en: {
    pageTitle: "Akshar Studio — Print-Ready Branded PDFs for Coaching Institutes",
    metaDesc: "Turn handwritten notes, scanned books or raw question lists into clean, compact, branded print-ready PDFs within 24 hours. Preview first, pay later.",
    skipToContent: "Skip to main content",
    navSamples: "Samples",
    navWorkbench: "Pricing & Order",
    navStatus: "Track",
    navFaq: "FAQ",
    navAdmin: "Admin",
    langToggleLabel: "Switch language",
    mobileWhatsapp: "WhatsApp",
    mobileOrder: "Order Now",

    heroEyebrow: "Preview first, pay later",
    heroTitleBefore: "Your notes, in your coaching's name — ",
    heroTitleHighlight: "clean, compact, print-ready PDFs",
    heroSub: "Send handwritten notes, scanned books or raw question lists. Within 24 hours get a PDF with your logo, header and phone number. Fewer pages, smaller photocopy bill.",
    heroCtaPrimary: "Get a free preview",
    heroCtaSecondary: "Chat on WhatsApp",
    heroBeforeLabel: "Before (raw scan)",
    heroAfterLabel: "After (branded PDF)",
    heroSamplePlaceholder: "Sample",

    trust1: "Pay only if you like it",
    trust2: "24-hour delivery (12h urgent)",
    trust3: "Every page human-proofread",
    trust4: "No student data needed",

    showcaseTitle: "Samples & Template Styles",
    showcaseSub: "Drag the slider on the left to compare Before vs After, and pick your preferred template style on the right.",
    baBefore: "Before",
    baAfter: "After",
    baSliderAria: "Before and after comparison slider",
    sampleComingSoon: "Sample coming soon",
    templatesHeading: "Choose a style (click image to zoom)",
    chooseTemplate: "Choose this style",
    templateSelectedToast: "Selected: {title}",
    tagHi: "Hindi",
    tagEn: "English",
    tagBilingual: "Bilingual",
    lightboxClose: "Close",
    lightboxZoomHint: "Pinch to zoom in",

    workbenchTitle: "Estimate, Order or Track — All in One Place",
    workbenchSub: "Switch tabs below without endless scrolling.",
    tabPricing: "1. Price Calculator",
    tabOrder: "2. Place Order",
    tabStatus: "3. Track Order / Preview",

    calcDisclaimer: "This is an estimate. Final quote is confirmed on WhatsApp after reviewing your material.",
    serviceLabel: "Select service",
    serviceNotes: "Notes → PDF",
    serviceNotesMeta: "Compact, clean layout",
    serviceMcq: "MCQ Pack",
    serviceMcqMeta: "Bundle pricing available",
    serviceTest: "Test Paper + Key",
    serviceTestMeta: "Board-pattern format",
    serviceRetainer: "Monthly Partner",
    serviceRetainerMeta: "40–80 priority pages/mo",
    qtyPagesLabel: "Number of pages",
    qtyQuestionsLabel: "Number of questions",
    qtyMonthlyPagesLabel: "Monthly pages",
    complexityLabel: "Material condition",
    complexityClean: "Clean text",
    complexityHeavy: "Heavy maths, diagrams or messy handwriting",
    complexityUnsure: "Not sure",
    deliveryLabel: "Delivery speed",
    deliveryStandard: "Within 24 hours (free)",
    deliveryUrgent: "Within 12 hours (+)",
    brandingLine: "Branding setup: free on your first order",
    calcBaseLine: "Base charge",
    calcUrgentLine: "12-hour urgent fee",
    calcPriorityIncluded: "Priority delivery included",
    calcPackageLine: "Package: {pages} pages",
    calcMinApplied: "Minimum order charge applied",
    calcUnsureNote: "Decided after we see the material",
    calcBrandingLabel: "Branding setup",
    calcFree: "₹0 (Free)",
    calcTotalLabel: "Estimated total",
    calcInvalidQty: "Enter a whole number",
    calcOverLimit: "Large job — please chat on WhatsApp",
    calcUseEstimate: "Order with this estimate",

    orderStep1Badge: "Step 1 / 2 — Your Contact Details (Required)",
    orderStep2Badge: "Step 2 / 2 — Document Details",
    orderStep1Hint: "Your name and WhatsApp number are required before placing an order.",
    orderContinueBtn: "Continue to Document Details →",
    orderBackBtn: "← Back",
    orderReassure: "No login or password needed.",
    fieldDirector: "Your name",
    fieldDirectorPh: "e.g. Rajesh Kumar",
    fieldCoaching: "Coaching name",
    fieldCoachingPh: "e.g. Sankalp Coaching Centre",
    fieldPhone: "WhatsApp number",
    fieldPhonePh: "10-digit mobile number",
    fieldBoard: "Board",
    boardBihar: "Bihar Board",
    boardCbse: "CBSE",
    boardOther: "Other",
    fieldClass: "Class",
    fieldSubject: "Subject",
    fieldSubjectPh: "e.g. Science, History, Maths",
    fieldMedium: "Medium",
    mediumHi: "Hindi",
    mediumEn: "English",
    mediumBi: "Bilingual",
    fieldTemplate: "Template",
    templateUnsure: "Not sure — suggest one",
    fieldMaterial: "How will you send material?",
    materialWhatsapp: "I will send on WhatsApp",
    materialUpload: "I will upload files here",
    fieldFiles: "Choose files (max 10 files, 15 MB total)",
    fieldNotes: "Extra instructions (optional)",
    fieldNotesPh: "e.g. Two-column layout, phone number on every page...",
    consentText: "I confirm this has no student personal data or confidential board papers.",
    orderSubmit: "Confirm Order",
    orderSubmitting: "Submitting...",
    orderSummaryEst: "Estimated cost",
    errDirector: "Please enter your name (at least 2 characters).",
    errCoaching: "Enter coaching name (2–80 characters).",
    errPhone: "Enter a valid 10-digit Indian mobile number.",
    errClass: "Select at least one class.",
    errSubject: "Please enter a subject.",
    errQty: "Please enter a valid quantity.",
    errConsent: "Please tick this confirmation box to continue.",
    errFilesSize: "Total file size must be under 15 MB (max 10 files).",
    orderSuccessTitle: "Order received!",
    orderSuccessHelp: "Keep this code safe. You need it and the last 4 digits of your phone to see your preview.",
    copyCode: "Copy code",
    copiedToast: "Code copied",
    sendOnWhatsapp: "Send on WhatsApp",
    newOrderBtn: "Place another order",
    orderFailMsg: "Cloud server not connected yet — your order is saved locally and ready to send on WhatsApp.",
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
    status_in_progress: "Your PDF is being prepared.",
    status_preview_ready: "Preview ready. See below.",
    status_corrections: "Corrections in progress.",
    status_paid: "Payment received. Sending your full PDF on WhatsApp.",
    status_delivered: "PDF delivered. Check WhatsApp.",
    status_not_found: "Code and number do not match. Please check again.",
    openPreviewBtn: "View preview & payment",
    previewModalTitle: "Preview — {code}",
    previewBanner: "Preview only — the clean PDF comes after payment.",
    previewAmountLabel: "Amount due",
    payWithUpi: "Pay with UPI",
    payAfterNote: "After paying, send the screenshot on WhatsApp",
    requestCorrection: "Request a correction",
    copyUpiId: "Copy UPI ID",
    upiCopiedToast: "UPI ID copied",

    howTitle: "How It Works in 4 Simple Steps",
    step1Title: "Send",
    step1Desc: "Enter your name & number, then share notes photos/PDF on WhatsApp.",
    step2Title: "We build it",
    step2Desc: "AI extraction followed by manual proofreading of Hindi, formulas & diagrams.",
    step3Title: "Check preview",
    step3Desc: "First 1–2 pages arrive watermarked. 1–2 corrections are free.",
    step4Title: "Pay if satisfied",
    step4Desc: "Pay by UPI and receive the crisp print-ready PDF right away.",

    faqTitle: "Frequently Asked Questions",
    exclusionText: "We do not: grade answer sheets · handle student personal data or marks lists · process confidential or live board papers",
    footerPrivacy: "Privacy",
    footerRefund: "Refund & Corrections",
    footerFaq: "FAQ",
    footerStatus: "Order status",
    footerAdmin: "Admin Panel",
    privacyTitle: "Privacy policy",
    privacyBody1: "We collect only what is needed: your name, coaching name, WhatsApp number, and the material you send.",
    privacyBody2: "We use this solely to prepare your PDF and contact you. Your material is never shared with or sold to anyone else.",
    privacyBody3: "Original material is deleted 30 days after delivery (or immediately on your request).",
    privacyDeleteBtn: "Delete my material (WhatsApp)",
    refundTitle: "Corrections & refund policy",
    refundBody1: "1–2 corrections are free for errors we made or small layout adjustments.",
    refundBody2: "Adding new content or requesting a completely new layout is billed as a fresh job.",
    refundBody3: "If you do not like the preview, you pay nothing and we delete your material."
  }
};
