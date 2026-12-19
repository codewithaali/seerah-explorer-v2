/* ==========================================================================
   Seerah Explorer — Core Application Logic (js/main.js)
   Handles Home-first navigation, Back-to-Top, full English/Urdu mode,
   Lineage, Personalities, Scholarly Notes, Chapters, Inline Doc Slots,
   Team Photos/Links, Admin Lock, JSON Import/Export, Role Filters & Popups.
   ========================================================================== */

(function () {
  'use strict';

  const TEAM_STORAGE_KEY = 'seerah_explorer_team_v3';
  const LANG_STORAGE_KEY = 'seerah_explorer_lang_v1';
  const ADMIN_SESSION_KEY = 'seerah_team_admin_unlocked_v1';
  const ADMIN_PIN = '2026';

  const I18N = {
    en: {
      skipLink: 'Skip to main content',
      topNotice: '<strong>Verified Source:</strong> <em>Ar-Raheeq Al-Makhtum</em> (الرحیق المختوم — Urdu Ed., Printed pp. 33–95) &bull; <strong>Visual Standard:</strong> Zero physical depictions of Prophets or Sahaba (RAA)',
      printBtn: 'Print Handout',
      brandTitle: 'Seerah Explorer',
      navHome: 'Home',
      navAbout: 'About',
      navTimeline: 'Timeline',
      navChapters: 'Chapters',
      navLineage: 'Lineage',
      navPersonalities: 'Personalities',
      navPlaces: 'Places & Map',
      navDisputes: 'Scholarly Notes',
      navDocumentary: 'Documentary',
      navLibrary: 'Library',
      navQuiz: 'Quiz',
      navTeam: 'Team',
      heroKicker: 'HITMS • Computer Science • Events, Dates, Age & History',
      heroTitleStart: 'The First Twenty Years of',
      heroLead: 'An interactive frosted-glass Seerah exploration covering Events, Dates, Age, and History from pre-Islamic Arabia through age twenty—verified against Ar-Raheeq Al-Makhtum (printed pp. 33–95).',
      ctaTimeline: 'Explore Timeline',
      ctaPlaces: 'Places & Photos',
      ctaDocumentary: 'Watch Documentary',
      statAgeScope: 'Age & Historical Scope',
      statMilestones: 'Events & Chapters',
      statPages: 'Ar-Raheeq Al-Makhtum',
      aboutTag: 'Academic Scope & Methodology',
      aboutTitle: 'About This Seerah Research',
      aboutSub: 'Covers Events, Dates, Age, and History from pre-Islamic Arabia through age ~20.',
      aboutCard1Title: 'Events, Dates, Age & History',
      aboutCard1Body: 'Every milestone presents the Event, historical Date, Prophetic Age, and broader History up to ~20 years (with brief context for ages 25, 35, and 40).',
      aboutCard2Title: 'Ar-Raheeq Al-Makhtum Verification',
      aboutCard2Body: 'Verified against Ar-Raheeq Al-Makhtum (Urdu edition, printed pp. 33–95) and coursework notes, highlighting disputed dates, ages, and Isnad notes.',
      aboutCard3Title: 'Real Place Photos & Zero Depictions',
      aboutCard3Body: 'Zero physical depictions of Prophets or Sahaba. Real place and background photos can be stored in assets/images/ or attached directly via the button on any place card.',
      timelineTitle: 'Interactive Seerah Timeline',
      timelineSub: 'Filter by stage or search by event, date, age, or location; click "Open History Popup" for full details.',
      chaptersTitle: 'Detailed Historical Chapters',
      chaptersSub: 'Search chapters or select a tab to inspect historical points, lessons, or open a popup box.',
      lineageTitle: 'Prophetic Lineage',
      lineageSub: 'Click any ancestor node to open a popup box with era, role, and historical notes.',
      personalitiesTitle: 'Key Personalities in the Early Years',
      personalitiesSub: 'Calligraphic monograms only (zero physical depictions)—click any card to open a popup box.',
      placesTitle: 'Historical Places, Photos & Schematic Map',
      placesSub: 'Each place box supports real photos (assets/images/places/...) plus live photo attachment and popup view.',
      placesGalleryTitle: 'Historical Place Photo Boxes',
      disputesTitle: 'Scholarly Notes & Variant Reports',
      disputesSub: 'Variant dates, ages, and Isnad notes highlighted in Ar-Raheeq Al-Makhtum (printed pp. 33–95).',
      docTitle: 'Seerah Documentary Showcase',
      docSub: 'Save your exported documentary at assets/videos/Documentary.mp4 or choose a local MP4 file below.',
      libraryTitle: 'Research Library & Bibliography',
      librarySub: 'Search verified sources and page numbers from Ar-Raheeq Al-Makhtum (printed pp. 33–95).',
      quizTitle: 'Interactive Seerah Quiz (12 Questions)',
      quizSub: 'Test Events, Dates, Age, and History with shuffle mode and missed-question review.',
      teamTag: 'Academic Credits',
      teamTitle: 'Project Team & Course Details',
      teamPublicView: 'Public View',
      adminLoginBtn: 'Admin Login',
      editTeamBtn: 'Edit Team & Photos',
      exportJsonBtn: 'Export JSON',
      importJsonBtn: 'Import JSON',
      filterAll: 'All',
      filterWebDev: 'Web Dev',
      filterResearch: 'Research'
    },
    ur: {
      skipLink: 'بنیادی متن تک جائیں',
      topNotice: '<strong>مستند ماخذ:</strong> <em>الرحیق المختوم</em> (اردو ایڈیشن، مطبوعہ صفحات 33 تا 95) • <strong>بصری اصول:</strong> انبیاء کرام یا صحابہ کرام (رضی اللہ عنہم) کی کوئی جسمانی تصویر نہیں',
      printBtn: 'ہینڈ آؤٹ پرنٹ کریں',
      brandTitle: 'سیرت ایکسپلورر',
      navHome: 'ہوم',
      navAbout: 'تعارف',
      navTimeline: 'ٹائم لائن',
      navChapters: 'ابواب',
      navLineage: 'نسب نامہ',
      navPersonalities: 'شخصیات',
      navPlaces: 'مقامات و نقشہ',
      navDisputes: 'علمی تنبیہات',
      navDocumentary: 'ڈاکیومنٹری',
      navLibrary: 'لائبریری',
      navQuiz: 'کوئز',
      navTeam: 'ٹیم',
      heroKicker: 'ہٹمز • کمپیوٹر سائنس • واقعات، تاریخیں، عمر اور تاریخ',
      heroTitleStart: 'نبی کریم ﷺ کے ابتدائی بیس سال',
      heroLead: 'شیشے کی شفاف طرز (فروسٹڈ گلاس) میں تیار کردہ سیرت مطالعہ جو قبل از اسلام عرب سے تقریباً بیس سال کی عمر تک واقعات، تاریخوں، عمر اور تاریخ کو الرحیق المختوم (صفحات 33 تا 95) کی روشنی میں پیش کرتا ہے۔',
      ctaTimeline: 'ٹائم لائن دیکھیں',
      ctaPlaces: 'مقامات و تصاویر',
      ctaDocumentary: 'ڈاکیومنٹری دیکھیں',
      statAgeScope: 'عمر اور تاریخی دائرہ کار',
      statMilestones: 'واقعات اور ابواب',
      statPages: 'الرحیق المختوم',
      aboutTag: 'علمی دائرہ کار اور طریق تحقیق',
      aboutTitle: 'اس سیرت تحقیق کا تعارف',
      aboutSub: 'قبل از اسلام عرب سے تقریباً بیس سال کی عمر تک واقعات، تاریخوں، عمر اور تاریخ کا احاطہ۔',
      aboutCard1Title: 'واقعات، تاریخیں، عمر اور تاریخ',
      aboutCard1Body: 'ہر مرحلے میں واقعہ، تاریخی زمانہ/تاریخ، عمرِ مبارک اور تفصیلی تاریخ بیان کی گئی ہے (25، 35 اور 40 سال کے مختصر سیاق و سباق کے ساتھ)۔',
      aboutCard2Title: 'الرحیق المختوم سے تصدیق',
      aboutCard2Body: 'الرحیق المختوم (اردو ایڈیشن، صفحات 33 تا 95) اور کورس نوٹس سے جانچ پڑتال، جہاں مختلف اقوال یا اسناد کی تنبیہات ہوں وہاں واضح نشان دہی کی گئی ہے۔',
      aboutCard3Title: 'حقیقی مقامات کی تصاویر اور احتیاط',
      aboutCard3Body: 'انبیاء یا صحابہ کرام کی کوئی جسمانی تصویر نہیں۔ مقامات اور سیکشنز کے پس منظر میں حقیقی تصاویر (assets/images/) لگائی جا سکتی ہیں اور کسی بھی کارڈ پر تصویر منسلک کی جا سکتی ہے۔',
      timelineTitle: 'تفاعلی ٹائم لائن (واقعات، تاریخ، عمر اور تاریخ)',
      timelineSub: 'مرحلے کے مطابق فلٹر کریں یا واقعہ، تاریخ، عمر یا مقام تلاش کریں؛ مکمل تفصیل کے لیے پاپ اپ کھولیں۔',
      chaptersTitle: 'تفصیلی تاریخی ابواب',
      chaptersSub: 'ابواب تلاش کریں یا کسی باب پر کلک کر کے اہم نکات، سبق اور پاپ اپ تفصیل دیکھیں۔',
      lineageTitle: 'نسب نامہ مبارک',
      lineageSub: 'کسی بھی شخصیت کے کارڈ پر کلک کر کے زمانہ، کردار اور تاریخی تفصیل کا پاپ اپ باکس کھولیں۔',
      personalitiesTitle: 'ابتدائی زمانے کی اہم شخصیات',
      personalitiesSub: 'صرف خطاطی کے نشانات (کوئی جسمانی تصویر نہیں) — تفصیل کے پاپ اپ کے لیے کارڈ پر کلک کریں۔',
      placesTitle: 'تاریخی مقامات، تصاویر اور خاکہ نقشہ',
      placesSub: 'ہر مقام کے خانے میں حقیقی تصویر (assets/images/places/...) لگائی جا سکتی ہے، نئی تصویر شامل کی جا سکتی ہے اور پاپ اپ دیکھا جا سکتا ہے۔',
      placesGalleryTitle: 'تاریخی مقامات کی تصویری خانے',
      disputesTitle: 'علمی تنبیہات اور مختلف اقوال',
      disputesSub: 'الرحیق المختوم (صفحات 33 تا 95) میں مذکور تاریخوں، عمروں اور اسناد سے متعلق اہم علمی نکات۔',
      docTitle: 'گروپ ڈاکیومنٹری شوکیس',
      docSub: 'اپنی ویڈیو کو assets/videos/Documentary.mp4 میں رکھیں یا کمپیوٹر/فون سے مقامی MP4 فائل منتخب کریں۔',
      libraryTitle: 'تحقیقی لائبریری اور حوالہ جات',
      librarySub: 'الرحیق المختوم (صفحات 33 تا 95) اور دیگر مستند مراجع و صفحات تلاش کریں۔',
      quizTitle: 'تفاعلی سیرت کوئز (12 سوالات)',
      quizSub: 'واقعات، تاریخوں، عمر اور تاریخ کا امتحان دیں — شفل اور غلط سوالات کے جائزے کے ساتھ۔',
      teamTag: 'علمی اسناد',
      teamTitle: 'پروجیکٹ ٹیم اور کورس کی تفصیل',
      teamPublicView: 'عمومی منظر',
      adminLoginBtn: 'ایڈمن لاگ ان',
      editTeamBtn: 'ٹیم اور تصاویر بدلیں',
      exportJsonBtn: 'JSON برآمد کریں',
      importJsonBtn: 'JSON درآمد کریں',
      filterAll: 'سب',
      filterWebDev: 'ویب ڈویلپمنٹ',
      filterResearch: 'تحقیق'
    }
  };

  const ROLE_URDU_MAP = {
    'Team Lead • Website Development': 'ٹیم لیڈ • ویب سائٹ ڈویلپمنٹ',
    'Website Development': 'ویب سائٹ ڈویلپمنٹ',
    'Research': 'تحقیق و حوالہ جات',
    'Historical Research': 'تاریخی تحقیق',
    'Documentary Production': 'ڈاکیومنٹری پروڈکشن',
    'Presentation Design': 'پریزنٹیشن ڈیزائن',
    'Research Verification & QA': 'تحقیقی تصدیق و معیار'
  };

  const TIMELINE_DOCS = [
    {
      badgeEn: 'Clip 1 • 571 CE',
      badgeUr: 'قسط 1 • 571ء',
      titleEn: 'Year of the Elephant & Birth',
      titleUr: 'عام الفیل اور ولادتِ مبارکہ',
      noteEn: "Short segment covering Abraha's campaign and early Makkah context.",
      noteUr: 'ابرہہ کے لشکر اور مکہ کے ابتدائی پس منظر کا مختصر حصہ۔',
      src: 'assets/videos/Documentary.mp4'
    },
    {
      badgeEn: 'Clip 2 • Ages 0–5',
      badgeUr: 'قسط 2 • عمر 0 تا 5 سال',
      titleEn: "Banu Sa'd & Shaq al-Sadr",
      titleUr: 'بنو سعد اور شقِ صدر',
      noteEn: "Fosterage years with Halimah al-Sa'diyyah and scholarly notes.",
      noteUr: 'حلیمہ سعدیہؓ کے ہاں پرورش اور علمی تنبیہات۔',
      src: 'assets/videos/Documentary.mp4'
    },
    {
      badgeEn: 'Clip 3 • Ages 12–20',
      badgeUr: 'قسط 3 • عمر 12 تا 20 سال',
      titleEn: 'Busra, Fijar & Hilf al-Fudul',
      titleUr: 'بصریٰ، حربِ فجار اور حلف الفضول',
      noteEn: 'Trade journey, youth events, and covenant of justice.',
      noteUr: 'تجارتی سفر، ایامِ شباب اور حلف الفضول کا بیان۔',
      src: 'assets/videos/Documentary.mp4'
    }
  ];

  const CHAPTER_DOCS = [
    {
      badgeEn: 'Chapter Doc • pp. 33–65',
      badgeUr: 'باب کی ڈاکیومنٹری • ص 33–65',
      titleEn: 'Pre-Islamic Arabia & Lineage Documentary',
      titleUr: 'قبل از اسلام عرب اور نسب نامہ ڈاکیومنٹری',
      noteEn: 'Pairs with early chapters for quick revision before the quiz.',
      noteUr: 'کوئز سے پہلے ابتدائی ابواب کے مختصر اعادے کے لیے۔',
      src: 'assets/videos/Documentary.mp4'
    },
    {
      badgeEn: 'Chapter Doc • pp. 66–95',
      badgeUr: 'باب کی ڈاکیومنٹری • ص 66–95',
      titleEn: 'Early Guardianship & Youth Documentary',
      titleUr: 'کفالت اور دورِ شباب ڈاکیومنٹری',
      noteEn: 'Pairs with guardianship & youth chapters plus scholarly variant notes.',
      noteUr: 'کفالت و شباب کے ابواب اور اختلافی اقوال کے ساتھ منسلک۔',
      src: 'assets/videos/Documentary.mp4'
    }
  ];

  const LINEAGE_NODES = [
    {
      step: '01 • Blessed Subject',
      urduStep: '01 • شخصیتِ مبارکہ',
      name: 'Prophet Muhammad ﷺ',
      urduName: 'نبی کریم محمد بن عبد اللہ ﷺ',
      arabic: 'محمد بن عبد اللہ ﷺ',
      role: "Born in Shi'b Bani Hashim, Makkah; known as Al-Amin.",
      urduRole: 'شعب ابی طالب/بنی ہاشم مکہ میں ولادت؛ الصادق اور الامین کے القاب سے معروف۔',
      history: "Raised in Banu Sa'd, orphaned in childhood, cared for by grandfather Abdul Muttalib and uncle Abu Talib, witnessed Harb al-Fijar at age 15 and Hilf al-Fudul around age 20.",
      urduHistory: 'بنو سعد میں پرورش، بچپن میں یتیمی، دادا عبد المطلب اور چچا ابو طالب کی کفالت، 15 سال کی عمر میں حربِ فجار اور تقریباً 20 سال میں حلف الفضول کا مشاہدہ۔',
      ref: 'Ar-Raheeq Al-Makhtum, pp. 83–95'
    },
    {
      step: '02 • Father',
      urduStep: '02 • والدِ گرامی',
      name: 'Abdullah ibn Abdul Muttalib',
      urduName: 'حضرت عبد اللہ بن عبد المطلب',
      arabic: 'عبد اللہ بن عبد المطلب',
      role: 'Ransomed for 100 camels; married Aminah bint Wahb.',
      urduRole: 'سو اونٹوں کے فدیے سے بچائے گئے؛ حضرت آمنہ بنت وہب سے نکاح ہوا۔',
      history: 'Passed away in Yathrib (majority report: before birth), leaving five camels, sheep, and Umm Ayman.',
      urduHistory: 'جمہور کے مطابق ولادت سے قبل یثرب میں وفات پائی؛ ترکے میں پانچ اونٹ، بکریاں اور ام ایمن چھوڑیں۔',
      ref: 'Ar-Raheeq Al-Makhtum, pp. 80–82'
    },
    {
      step: '03 • Paternal Grandfather',
      urduStep: '03 • دادا جان',
      name: 'Abdul Muttalib (Shaybah)',
      urduName: 'حضرت عبد المطلب (شیبہ بن ہاشم)',
      arabic: 'عبد المطلب (شیبہ بن ہاشم)',
      role: 'Leader of Quraysh, holder of Siqayah & Rifadah, excavator of Zamzam.',
      urduRole: 'سردارِ قریش، سقایہ و رفادہ کے ذمہ دار اور زمزم دوبارہ کھودنے والے۔',
      history: 'Named the newborn Muhammad ﷺ at the Kaaba and cared for him until passing away when the Prophet ﷺ was 8 years, 2 months, and 10 days old.',
      urduHistory: 'خانہ کعبہ میں نام رکھا اور کفالت فرمائی؛ وفات کے وقت نبی کریم ﷺ کی عمر 8 سال، 2 ماہ، 10 دن تھی۔',
      ref: 'Ar-Raheeq Al-Makhtum, pp. 77–81, 87–88'
    },
    {
      step: '04 • Great-Grandfather',
      urduStep: '04 • پردادا',
      name: "Hashim ('Amr)",
      urduName: 'ہاشم بن عبد مناف',
      arabic: 'ہاشم بن عبد مناف',
      role: "Established Quraysh's winter/summer trade treaties (Ilaf).",
      urduRole: 'قریش کے گرما و سرما کے تجارتی معاہدے (ایلاف) قائم کیے۔',
      history: "Married Salma bint 'Amr of Banu Najjar in Yathrib; died in Gaza while on a trade journey to Syria.",
      urduHistory: 'یثرب میں سلمیٰ بنت عمرو سے نکاح کیا؛ شام کے تجارتی سفر میں غزہ میں وفات ہوئی۔',
      ref: 'Ar-Raheeq Al-Makhtum, pp. 76–77'
    },
    {
      step: '05 • Ancestor',
      urduStep: '05 • جدِ امجد',
      name: 'Abd Manaf (Al-Mughirah)',
      urduName: 'عبد مناف بن قصی',
      arabic: 'عبد مناف بن قصی',
      role: 'Honored elder of Quraysh; sons included Hashim, Muttalib, Nawfal & Abd Shams.',
      urduRole: 'قریش کے معزز بزرگ؛ ہاشم، مطلب، نوفل اور عبد شمس ان کے صاحبزادے تھے۔',
      history: "His descendants held central roles in Makkah's trade and hospitality.",
      urduHistory: 'ان کی اولاد مکہ کی تجارت اور مہمان نوازی میں مرکزی مناصب پر رہی۔',
      ref: 'Ar-Raheeq Al-Makhtum, p. 76'
    },
    {
      step: '06 • Unifier of Quraysh',
      urduStep: '06 • قریش کے جامع',
      name: 'Qusayy ibn Kilab',
      urduName: 'قصی بن کلاب',
      arabic: 'قصی بن کلاب',
      role: 'Gathered Quraysh into Makkah, built Dar al-Nadwah, and organized Kaaba offices.',
      urduRole: 'قریش کو مکہ میں جمع کیا، دار الندوہ بنایا اور خانہ کعبہ کے مناصب منظم کیے۔',
      history: 'Established Hijabah, Siqayah, Rifadah, and Liwa in the mid-5th century CE.',
      urduHistory: 'پانچویں صدی عیسوی کے وسط میں حجابت، سقایہ، رفادہ اور لوا کے مناصب قائم کیے۔',
      ref: 'Ar-Raheeq Al-Makhtum, pp. 50–53, 76'
    },
    {
      step: '07 • Agreed Lineage Root',
      urduStep: '07 • متفقہ سلسلہ نسب',
      name: "'Adnan (to Ismail & Ibrahim عليهما السلام)",
      urduName: 'عدنان (حضرت اسماعیل و ابراہیم علیہما السلام تک)',
      arabic: 'عدنان (من ذریۃ اسماعیل و ابراہیم علیہما السلام)',
      role: 'Agreed consensus point of Arab genealogists; descendant of Prophet Ismail عليه السلام.',
      urduRole: 'ماہرینِ انساب کا متفقہ سلسلہ یہاں تک ہے؛ اس سے آگے حضرت اسماعیل و ابراہیم علیہما السلام تک نسب محفوظ ہے۔',
      history: 'Genealogists agree up to Adnan; beyond Adnan to Prophet Ismail and Prophet Ibrahim عليهما السلام is preserved in classical genealogy.',
      ref: 'Ar-Raheeq Al-Makhtum, p. 75'
    }
  ];

  const SCHOLARLY_DISPUTES = [
    {
      id: 'disp-01',
      topic: "Date of Birth in Rabi' al-Awwal",
      urduTopic: 'ماہ ربیع الاول میں تاریخِ ولادت',
      dateContext: 'Year of the Elephant (571 CE)',
      ageContext: 'Birth (Day 1)',
      mainView: "Ar-Raheeq Al-Makhtum (p. 83) prefers Monday, 9 Rabi' al-Awwal (20 or 22 April 571 CE).",
      urduMain: 'الرحیق المختوم (ص 83) کے مطابق راجح قول پیر 9 ربیع الاول (20 یا 22 اپریل 571ء) ہے۔',
      variantView: "12th of Rabi' al-Awwal is also widely cited; 8th and 10th are occasionally mentioned.",
      urduVariant: '12 ربیع الاول بھی مشہور ہے؛ 8 اور 10 تاریخ کا ذکر بھی ملتا ہے۔',
      ref: 'Ar-Raheeq Al-Makhtum, Printed p. 83'
    },
    {
      id: 'disp-02',
      topic: "Father Abdullah's Passing",
      urduTopic: 'والد حضرت عبد اللہ کی وفات کا وقت',
      dateContext: 'c. 570–571 CE',
      ageContext: 'Pre-Birth / Infancy',
      mainView: 'Majority of historians state Abdullah passed away in Yathrib before birth.',
      urduMain: 'جمہور مؤرخین کے مطابق حضرت عبد اللہ کی وفات یثرب میں ولادت سے قبل ہوئی۔',
      variantView: 'A minority report states he passed away two months after birth.',
      urduVariant: 'ایک مرجوح روایت کے مطابق ولادت کے دو ماہ بعد وفات ہوئی۔',
      ref: 'Ar-Raheeq Al-Makhtum, Printed p. 82'
    },
    {
      id: 'disp-03',
      topic: 'Opening of the Chest (Shaq al-Sadr)',
      urduTopic: 'شق صدر مبارک کی عمر',
      dateContext: 'c. 574–576 CE',
      ageContext: 'Age ~4–5 vs. Age 3',
      mainView: "Most Seerah scholars place Shaq al-Sadr in his 4th or 5th year in Banu Sa'd (Sahih Muslim).",
      urduMain: 'اکثر سیرت نگاروں کے مطابق شق صدر کا واقعہ بنو سعد میں چوتھے یا پانچویں سال پیش آیا (صحیح مسلم)۔',
      variantView: "Ibn Ishaq's report places the incident in his 3rd year.",
      urduVariant: 'ابن اسحاق کی روایت میں یہ واقعہ تیسرے سال ذکر ہوا ہے۔',
      ref: 'Ar-Raheeq Al-Makhtum, Printed pp. 86–87'
    },
    {
      id: 'disp-04',
      topic: 'Journey to Busra & Monk Bahira Narration',
      urduTopic: 'سفرِ بصریٰ اور راہب بحیرا کی روایت',
      dateContext: 'c. 583 CE',
      ageContext: '12 Yrs, 2 Mos, 10 Days',
      mainView: "Ar-Raheeq Al-Makhtum (pp. 88–89) cites age 12 years, 2 months, 10 days, noting weakness in the narration's Isnad.",
      urduMain: 'الرحیق المختوم (ص 88–89) میں عمر 12 سال، 2 ماہ، 10 دن ذکر کی گئی ہے اور روایت کی سند پر علمی تنبیہ موجود ہے۔',
      variantView: "Clarifies Tirmidhi transmission error regarding Bilal and Abu Bakr (per Zad al-Ma'ad).",
      urduVariant: 'زاد المعاد کے مطابق ترمذی کی سند میں بلال اور ابوبکر سے متعلق وہم کی وضاحت کی گئی ہے۔',
      ref: 'Ar-Raheeq Al-Makhtum, Printed pp. 88–89'
    }
  ];

  const DEFAULT_TEAM_DATA = {
    institution: 'Hyderabad Institute for Management and Science (HITMS)',
    department: 'Computer Science',
    instructor: 'Sir Hafiz Sufiyan',
    instructorProfile: {
      name: 'Sir Hafiz Sufiyan',
      bio: 'Course Instructor & Project Supervisor — Academic guidance, source verification for Ar-Raheeq Al-Makhtum (pp. 33–95), and evaluation review.',
      photo: '',
      photoPosition: 'center 20%'
    },
    members: [
      {
        role: 'Team Lead • Website Development',
        name: 'Abdul Aali',
        idOrInfo: 'Roll #: 001 • Team Leader',
        task: 'Team leadership & coordination, core UI/UX theme styling, navigation bar, language switch, interactive Timeline, and Chapters module.',
        photo: '',
        photoPosition: 'center 20%',
        linkedin: '',
        github: ''
      },
      {
        role: 'Website Development',
        name: 'M. Hammad',
        idOrInfo: 'Roll #: 23',
        task: 'Places & Map integration, Research Library search, Interactive Quiz, Documentary section, and GitHub deployment.',
        photo: '',
        photoPosition: 'center 20%',
        linkedin: '',
        github: ''
      },
      {
        role: 'Research',
        name: 'M. Lakhmeer Allam',
        idOrInfo: 'Roll #: 27',
        task: 'Historical research and data collection on the first 20 years of the Seerah.',
        photo: '',
        photoPosition: 'center 20%',
        linkedin: '',
        github: ''
      },
      {
        role: 'Research',
        name: 'M. Rafay',
        idOrInfo: 'Roll #: 30',
        task: 'Historical research, source verification, and event documentation.',
        photo: '',
        photoPosition: 'center 20%',
        linkedin: '',
        github: ''
      },
      {
        role: 'Research',
        name: 'M. Waqar',
        idOrInfo: 'Roll #: 35',
        task: 'Historical research and compilation of verified timeline details.',
        photo: '',
        photoPosition: 'center 20%',
        linkedin: '',
        github: ''
      }
    ]
  };

  function cloneTeamDefaults() {
    return JSON.parse(JSON.stringify(DEFAULT_TEAM_DATA));
  }

  function isSafeUrl(url) {
    return typeof url === 'string' && /^https?:\/\//i.test(url.trim());
  }

  function isAdminUnlocked() {
    return sessionStorage.getItem(ADMIN_SESSION_KEY) === '1';
  }

  function getInitials(name = '') {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    return parts.length ? parts.slice(0, 2).map((p) => p[0].toUpperCase()).join('') : 'TM';
  }

  function renderAvatarHTML(name, photo, pos) {
    const { escapeHTML } = window.SeerahApp;
    const initials = escapeHTML(getInitials(name));
    const safe = photo && (isSafeUrl(photo) || photo.startsWith('data:image/') || photo.startsWith('assets/'))
      ? escapeHTML(photo)
      : '';
    if (!safe) {
      return `<div class="member-avatar-wrap" aria-hidden="true"><span class="member-initials">${initials}</span></div>`;
    }
    return `
      <div class="member-avatar-wrap">
        <img
          src="${safe}"
          alt="${escapeHTML(name)} portrait"
          style="object-position:${escapeHTML(pos || 'center 20%')};"
          onerror="const p=this.parentElement;if(p){p.innerHTML='<span class=&quot;member-initials&quot;>${initials}</span>';}"
        />
      </div>
    `;
  }

  function getChapterDoc(chap) {
    if (chap && chap.doc && typeof chap.doc === 'object') {
      return { ...CHAPTER_DOCS[0], ...chap.doc };
    }
    const num = Number(chap?.number || chap?.id || 1);
    return num <= 5 ? CHAPTER_DOCS[0] : CHAPTER_DOCS[1];
  }

  function getTimelineDoc(ev, index = 0) {
    if (ev && ev.doc && typeof ev.doc === 'object') {
      return { ...TIMELINE_DOCS[index % TIMELINE_DOCS.length], ...ev.doc };
    }
    const t = `${ev?.ageLabel || ''} ${ev?.title || ''}`.toLowerCase();
    if (t.includes('elephant') || t.includes('birth') || t.includes('571')) return TIMELINE_DOCS[0];
    if (t.includes("sa'd") || t.includes('shaq') || t.includes('0–5')) return TIMELINE_DOCS[1];
    if (t.includes('busra') || t.includes('fijar') || t.includes('fudul') || t.includes('20')) return TIMELINE_DOCS[2];
    return TIMELINE_DOCS[index % TIMELINE_DOCS.length];
  }

  function renderInlineDocBox(doc, contextType = 'chapter') {
    const { escapeHTML, isUrdu } = window.SeerahApp;
    const ur = isUrdu();
    const item = doc || (contextType === 'timeline' ? TIMELINE_DOCS[0] : CHAPTER_DOCS[0]);
    const badge = ur ? (item.badgeUr || item.badgeEn) : (item.badgeEn || item.badgeUr);
    const title = ur ? (item.titleUr || item.titleEn) : (item.titleEn || item.titleUr);
    const note = ur ? (item.noteUr || item.noteEn) : (item.noteEn || item.noteUr);
    const src = item.src || 'assets/videos/Documentary.mp4';

    return `
      <div class="doc-box-card inline-doc-slot" data-doc-type="${escapeHTML(contextType)}">
        <span class="doc-box-badge">${escapeHTML(badge)}</span>
        <h4 class="doc-box-title">${escapeHTML(title)}</h4>
        <p class="doc-box-meta">${escapeHTML(note)}</p>
        <div class="inline-doc-actions" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">
          <button type="button" class="btn btn-outline-dark btn-sm doc-inline-preview-btn" data-doc-title="${escapeHTML(title)}" data-doc-note="${escapeHTML(note)}" data-doc-src="${escapeHTML(src)}">
            ${ur ? 'پریویو دیکھیں' : 'Preview Clip'}
          </button>
          <button type="button" class="btn btn-amber btn-sm doc-inline-full-btn" data-doc-src="${escapeHTML(src)}">
            ${ur ? 'مکمل ڈاکیومنٹری' : 'Full Player'}
          </button>
        </div>
      </div>
    `;
  }

  let docDelegationBound = false;
  function bindInlineDocEvents() {
    if (docDelegationBound) return;
    docDelegationBound = true;

    document.addEventListener('click', (e) => {
      const previewBtn = e.target.closest('.doc-inline-preview-btn');
      if (previewBtn) {
        const { escapeHTML, isUrdu, openModal } = window.SeerahApp;
        const ur = isUrdu();
        const title = previewBtn.dataset.docTitle || (ur ? 'ڈاکیومنٹری پریویو' : 'Documentary Preview');
        const note = previewBtn.dataset.docNote || '';
        const src = previewBtn.dataset.docSrc || 'assets/videos/Documentary.mp4';

        openModal(
          title,
          `
          <p>${escapeHTML(note)}</p>
          <video controls preload="metadata" style="width:100%;border-radius:10px;background:#07131f;">
            <source src="${escapeHTML(src)}" type="video/mp4" />
          </video>
          `
        );
        return;
      }

      const fullBtn = e.target.closest('.doc-inline-full-btn');
      if (fullBtn) {
        const src = fullBtn.dataset.docSrc;
        const video = document.getElementById('seerah-video-player');
        if (video && src) {
          video.dataset.localLoaded = 'true';
          video.src = src;
          video.load();
        }
        openSection('documentary');
      }
    });
  }

  let allChapters = [];
  let activeChapterId = null;
  let allPersonalities = [];
  let activeRoleFilter = 'all';
  let pendingPhotoTarget = null;

  window.SeerahApp = {
    isUrdu() {
      return (localStorage.getItem(LANG_STORAGE_KEY) || 'en') === 'ur';
    },

    escapeHTML(str) {
      if (typeof str !== 'string') return '';
      return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    },

    async loadJSON(path) {
      const response = await fetch(path);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status} while loading ${path}`);
      }
      return response.json();
    },

    getChapterDoc,
    getTimelineDoc,
    renderInlineDocBox,

    openModal(title, htmlContent) {
      const backdrop = document.getElementById('modal-backdrop');
      const titleEl = document.getElementById('modal-title');
      const bodyEl = document.getElementById('modal-body');
      if (!backdrop || !titleEl || !bodyEl) return;

      titleEl.textContent = title;
      bodyEl.innerHTML = htmlContent;
      backdrop.hidden = false;
      document.body.style.overflow = 'hidden';

      const closeBtn = document.getElementById('modal-close-btn');
      if (closeBtn) closeBtn.focus();
    },

    closeModal() {
      const backdrop = document.getElementById('modal-backdrop');
      if (!backdrop) return;
      backdrop.hidden = true;
      document.body.style.overflow = '';
    }
  };

  function getLocalizedRole(role, ur) {
    if (!ur) return role;
    return ROLE_URDU_MAP[role] || role;
  }

  function applyLanguage(lang) {
    const safeLang = lang === 'ur' ? 'ur' : 'en';
    const ur = safeLang === 'ur';
    localStorage.setItem(LANG_STORAGE_KEY, safeLang);
    document.body.classList.toggle('urdu-active', ur);
    document.documentElement.lang = ur ? 'ur' : 'en';
    document.documentElement.dir = ur ? 'rtl' : 'ltr';

    const dict = I18N[safeLang];
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.dataset.i18n;
      if (dict[key]) {
        el.innerHTML = dict[key];
      }
    });

    const chapterSearch = document.getElementById('chapter-search');
    if (chapterSearch) {
      chapterSearch.placeholder = ur ? 'باب، عنوان یا صفحہ تلاش کریں...' : 'Search chapters, title, or page...';
    }

    const toggleBtn = document.getElementById('btn-lang-toggle');
    if (toggleBtn) {
      toggleBtn.textContent = ur ? 'English / EN' : 'اردو / UR';
    }

    initLineageTree();
    initScholarlyDisputes();
    renderTeamSection();
    if (allChapters.length) {
      renderChaptersUI(chapterSearch ? chapterSearch.value : '');
    }
    if (allPersonalities.length) {
      renderPersonalitiesGrid();
    }

    document.dispatchEvent(new CustomEvent('seerah:langchange', { detail: { lang: safeLang } }));
  }

  function buildPrintHandoutHTML() {
    const { escapeHTML, isUrdu } = window.SeerahApp;
    const ur = isUrdu();
    const team = getTeamData();

    const teamRows = team.members
      .map(
        (m) => `
        <tr>
          <td>${escapeHTML(m.name)}</td>
          <td>${escapeHTML(m.idOrInfo)}</td>
          <td>${escapeHTML(getLocalizedRole(m.role, ur))}</td>
          <td>${escapeHTML(m.task)}</td>
        </tr>
      `
      )
      .join('');

    const disputesHTML = SCHOLARLY_DISPUTES.map(
      (d) => `
        <li>
          <strong>${escapeHTML(ur ? d.urduTopic : d.topic)}</strong> (${escapeHTML(d.ageContext)} • ${escapeHTML(d.dateContext)})<br />
          ${escapeHTML(ur ? d.urduMain : d.mainView)}<br />
          <em>${escapeHTML(ur ? d.urduVariant : d.variantView)}</em> — <small>${escapeHTML(d.ref)}</small>
        </li>
      `
    ).join('');

    const lineageHTML = LINEAGE_NODES.map(
      (n) => `<li><strong>${escapeHTML(ur ? n.urduName : n.name)}</strong> (${escapeHTML(n.arabic)}) — ${escapeHTML(ur ? n.urduRole : n.role)} <small>[${escapeHTML(n.ref)}]</small></li>`
    ).join('');

    const chaptersHTML = allChapters.length
      ? allChapters
          .map((c) => {
            const title = ur && c.urduTitle ? c.urduTitle : c.title;
            const summary = ur && c.urduSummary ? c.urduSummary : c.summary;
            return `<li><strong>Ch. ${escapeHTML(c.number)}: ${escapeHTML(title)}</strong> (${escapeHTML(c.pageRange)}) — ${escapeHTML(summary)}</li>`;
          })
          .join('')
      : `<li>${ur ? 'ابواب کا ڈیٹا لائیو سرور سے لوڈ کریں۔' : 'Load chapters via Live Server to include full chapter list.'}</li>`;

    const peopleHTML = allPersonalities.length
      ? allPersonalities
          .map((p) => {
            const name = ur && p.urduName ? p.urduName : p.name;
            const bio = ur && p.urduBiography ? p.urduBiography : p.biography;
            return `<li><strong>${escapeHTML(name)}</strong> (${escapeHTML(p.dates)}) — ${escapeHTML(bio)}</li>`;
          })
          .join('')
      : `<li>${ur ? 'شخصیات کا ڈیٹا لائیو سرور سے لوڈ کریں۔' : 'Load personalities via Live Server to include full list.'}</li>`;

    return `
      <div class="handout-header">
        <h1>${ur ? 'سیرت ایکسپلورر — تحقیقی ہینڈ آؤٹ' : 'Seerah Explorer — Academic Data Handout'}</h1>
        <p>
          <strong>${ur ? 'ادارہ:' : 'Institution:'}</strong> ${escapeHTML(team.institution)} |
          <strong>${ur ? 'شعبہ:' : 'Department:'}</strong> ${escapeHTML(team.department)} |
          <strong>${ur ? 'استاد:' : 'Instructor:'}</strong> ${escapeHTML(team.instructor)}
        </p>
        <p><small>${ur ? 'ماخذ: الرحیق المختوم (اردو ایڈیشن، صفحات 33–95) • انبیاء و صحابہ کی کوئی جسمانی تصویر نہیں' : 'Source: Ar-Raheeq Al-Makhtum (Urdu Ed., pp. 33–95) • Zero Physical Depictions'}</small></p>
      </div>

      <h2>${ur ? 'پروجیکٹ ٹیم' : 'Project Team Credits'}</h2>
      <table class="handout-table">
        <thead>
          <tr>
            <th>${ur ? 'نام' : 'Name'}</th>
            <th>${ur ? 'رول نمبر' : 'Roll / Info'}</th>
            <th>${ur ? 'کردار' : 'Role'}</th>
            <th>${ur ? 'ذمہ داری' : 'Contribution'}</th>
          </tr>
        </thead>
        <tbody>${teamRows}</tbody>
      </table>

      <h2>${ur ? 'علمی تنبیہات و اختلافی اقوال' : 'Scholarly Notes & Variant Reports'}</h2>
      <ul class="handout-list">${disputesHTML}</ul>

      <h2>${ur ? 'نسب نامہ مبارک' : 'Prophetic Lineage'}</h2>
      <ol class="handout-list">${lineageHTML}</ol>

      <h2>${ur ? 'تاریخی ابواب' : 'Historical Chapters'}</h2>
      <ul class="handout-list">${chaptersHTML}</ul>

      <h2>${ur ? 'ابتدائی شخصیات' : 'Key Personalities'}</h2>
      <ul class="handout-list">${peopleHTML}</ul>
    `;
  }

  function printDataHandout() {
    let sheet = document.getElementById('print-handout-sheet');
    if (!sheet) {
      sheet = document.createElement('section');
      sheet.id = 'print-handout-sheet';
      sheet.setAttribute('aria-hidden', 'true');
      document.body.appendChild(sheet);
    }

    const ur = window.SeerahApp.isUrdu();
    sheet.dir = ur ? 'rtl' : 'ltr';
    sheet.lang = ur ? 'ur' : 'en';
    sheet.innerHTML = buildPrintHandoutHTML();

    document.body.classList.add('printing-handout');
    const cleanup = () => {
      document.body.classList.remove('printing-handout');
      window.removeEventListener('afterprint', cleanup);
    };
    window.addEventListener('afterprint', cleanup);
    window.print();
    setTimeout(cleanup, 1200);
  }

  function initLanguageAndPrint() {
    const savedLang = localStorage.getItem(LANG_STORAGE_KEY) || 'en';
    applyLanguage(savedLang);

    const langBtn = document.getElementById('btn-lang-toggle');
    if (langBtn) {
      langBtn.addEventListener('click', () => {
        const current = localStorage.getItem(LANG_STORAGE_KEY) || 'en';
        applyLanguage(current === 'en' ? 'ur' : 'en');
      });
    }

    const printBtn = document.getElementById('btn-print-summary');
    if (printBtn) {
      printBtn.addEventListener('click', () => printDataHandout());
    }
  }

  function checkProtocolBadge() {
    const badge = document.getElementById('server-status-badge');
    if (!badge) return;
    if (window.location.protocol === 'file:') {
      badge.textContent = 'Use Live Server for JSON';
      badge.style.color = '#FFD166';
    } else {
      badge.textContent = 'Source Verified • Live';
    }
  }

  function showOnlyHome() {
    document.querySelectorAll('.page-section').forEach((sec) => sec.classList.add('hidden-page'));
    document.querySelectorAll('.nav-link').forEach((link) => {
      link.classList.toggle('active', link.dataset.section === 'home');
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function openSection(sectionId) {
    if (!sectionId || sectionId === 'home') {
      showOnlyHome();
      return;
    }

    const target = document.getElementById(sectionId);
    const footer = document.getElementById('site-footer');

    document.querySelectorAll('.page-section').forEach((sec) => {
      if (sec.id === 'site-footer') return;
      sec.classList.toggle('hidden-page', sec.id !== sectionId);
    });

    if (footer) footer.classList.remove('hidden-page');

    document.querySelectorAll('.nav-link').forEach((link) => {
      link.classList.toggle('active', link.dataset.section === sectionId);
    });

    if (target) {
      target.classList.remove('hidden-page');
      setTimeout(() => {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 30);
    }
  }

  function initNavigation() {
    const toggleBtn = document.getElementById('nav-toggle');
    const navEl = document.getElementById('primary-nav');
    const triggers = Array.from(document.querySelectorAll('[data-section]'));
    const backToTopBtn = document.getElementById('btn-back-to-top');
    const homeOnlyBtn = document.getElementById('btn-home-only');

    if (toggleBtn && navEl) {
      toggleBtn.addEventListener('click', () => {
        const isOpen = navEl.classList.toggle('open');
        toggleBtn.setAttribute('aria-expanded', String(isOpen));
      });
    }

    triggers.forEach((el) => {
      el.addEventListener('click', (e) => {
        const secId = el.dataset.section;
        if (!secId) return;
        e.preventDefault();
        openSection(secId);

        if (navEl && toggleBtn) {
          navEl.classList.remove('open');
          toggleBtn.setAttribute('aria-expanded', 'false');
        }
      });
    });

    if (backToTopBtn) {
      backToTopBtn.addEventListener('click', (e) => {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    if (homeOnlyBtn) {
      homeOnlyBtn.addEventListener('click', (e) => {
        e.preventDefault();
        showOnlyHome();
      });
    }
  }

  function initModal() {
    const backdrop = document.getElementById('modal-backdrop');
    const closeBtn = document.getElementById('modal-close-btn');

    if (closeBtn) closeBtn.addEventListener('click', () => window.SeerahApp.closeModal());
    if (backdrop) {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) window.SeerahApp.closeModal();
      });
    }
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && backdrop && !backdrop.hidden) window.SeerahApp.closeModal();
    });
  }

  function renderChaptersUI(filterQuery = '') {
    const tabsContainer = document.getElementById('chapter-tabs');
    const panelContainer = document.getElementById('chapter-detail-panel');
    const countEl = document.getElementById('chapter-count');
    if (!tabsContainer || !panelContainer) return;

    const { escapeHTML, openModal, isUrdu } = window.SeerahApp;
    const ur = isUrdu();
    const q = filterQuery.trim().toLowerCase();

    const filtered = !q
      ? allChapters
      : allChapters.filter((ch) => {
          const text = [
            ch.number, ch.title, ch.urduTitle, ch.arabicTitle, ch.pageRange,
            ch.summary, ch.urduSummary, ch.historicalLesson, ch.urduHistoricalLesson,
            ...(ch.keyPoints || []), ...(ch.urduKeyPoints || [])
          ].join(' ').toLowerCase();
          return text.includes(q);
        });

    if (countEl) {
      countEl.textContent = ur
        ? `کل ${allChapters.length} میں سے ${filtered.length} ابواب`
        : `Showing ${filtered.length} of ${allChapters.length} chapters`;
    }

    if (!filtered.length) {
      tabsContainer.innerHTML = '';
      panelContainer.innerHTML = ur ? '<p>کوئی باب نہیں ملا۔</p>' : '<p>No chapters matched your search.</p>';
      return;
    }

    if (!filtered.some((c) => c.id === activeChapterId)) {
      activeChapterId = filtered[0].id;
    }

    function showDetail(chap) {
      activeChapterId = chap.id;
      const title = ur && chap.urduTitle ? chap.urduTitle : chap.title;
      const summary = ur && chap.urduSummary ? chap.urduSummary : chap.summary;
      const lesson = ur && chap.urduHistoricalLesson ? chap.urduHistoricalLesson : chap.historicalLesson;
      const keyPoints = ur && Array.isArray(chap.urduKeyPoints) && chap.urduKeyPoints.length
        ? chap.urduKeyPoints
        : (chap.keyPoints || []);
      const pointsHTML = keyPoints.map((pt) => `<li>${escapeHTML(pt)}</li>`).join('');
      const chapterDocHTML = renderInlineDocBox(getChapterDoc(chap), 'chapter');

      panelContainer.innerHTML = `
        <div class="real-photo-box" style="height:120px;">
          <img src="assets/images/bg-library.jpg.jpg" alt="Historical manuscript and study background" onerror="this.style.display='none';" />
          <span class="photo-caption-tag">${escapeHTML(chap.pageRange)}</span>
        </div>
        <div class="chapter-head-meta">
          <span class="age-pill">${ur ? 'باب' : 'Chapter'} ${escapeHTML(chap.number)}</span>
          <span class="page-ref-tag">${escapeHTML(chap.pageRange)}</span>
        </div>
        <h3 class="chapter-detail-title">${escapeHTML(title)}</h3>
        <p class="chapter-detail-arabic" lang="ar" dir="rtl">${escapeHTML(chap.arabicTitle)}</p>
        <p>${escapeHTML(summary)}</p>
        <h4>${ur ? 'اہم تاریخی نکات' : 'Key Historical Points'}</h4>
        <ul class="chapter-keypoints">${pointsHTML}</ul>
        <div class="chapter-lesson-box">
          <strong>${ur ? 'تاریخی سبق:' : 'Historical Takeaway:'}</strong> ${escapeHTML(lesson)}
        </div>
        ${chapterDocHTML}
        <div class="timeline-footer">
          <span><strong>${ur ? 'حوالہ:' : 'Reference:'}</strong> ${escapeHTML(chap.reference)}</span>
          <button type="button" class="btn btn-outline-dark btn-sm" id="btn-chapter-popup">${ur ? 'پاپ اپ' : 'Popup View'}</button>
        </div>
      `;

      document.getElementById('btn-chapter-popup')?.addEventListener('click', () => {
        openModal(
          `${ur ? 'باب' : 'Chapter'} ${chap.number}: ${title}`,
          `
          <p class="chapter-detail-arabic" lang="ar" dir="rtl">${escapeHTML(chap.arabicTitle)}</p>
          <p><span class="page-ref-tag">${escapeHTML(chap.pageRange)}</span></p>
          <p>${escapeHTML(summary)}</p>
          <h4>${ur ? 'اہم نکات' : 'Key Points'}</h4>
          <ul class="chapter-keypoints">${pointsHTML}</ul>
          <div class="chapter-lesson-box"><strong>${ur ? 'سبق:' : 'Lesson:'}</strong> ${escapeHTML(lesson)}</div>
          ${chapterDocHTML}
          <p class="person-footer"><strong>${ur ? 'حوالہ:' : 'Reference:'}</strong> ${escapeHTML(chap.reference)}</p>
          `
        );
      });
    }

    tabsContainer.innerHTML = '';
    filtered.forEach((chap) => {
      const btn = document.createElement('button');
      const tabTitle = ur && chap.urduTitle ? chap.urduTitle : chap.title;
      btn.type = 'button';
      btn.className = `chapter-tab-btn${chap.id === activeChapterId ? ' active' : ''}`;
      btn.setAttribute('role', 'tab');
      btn.innerHTML = `
        <span class="chapter-tab-num">${ur ? 'باب' : 'Chapter'} ${escapeHTML(chap.number)} • ${escapeHTML(chap.pageRange)}</span>
        <span class="chapter-tab-title">${escapeHTML(tabTitle)}</span>
      `;
      btn.addEventListener('click', () => {
        tabsContainer.querySelectorAll('.chapter-tab-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        showDetail(chap);
      });
      tabsContainer.appendChild(btn);
    });

    const currentChap = filtered.find((c) => c.id === activeChapterId) || filtered[0];
    showDetail(currentChap);
  }

  async function initChapters() {
    const panelContainer = document.getElementById('chapter-detail-panel');
    const searchInput = document.getElementById('chapter-search');
    if (!panelContainer) return;

    const { escapeHTML, loadJSON } = window.SeerahApp;
    searchInput?.addEventListener('input', (e) => renderChaptersUI(e.target.value));

    try {
      const chapters = await loadJSON('data/chapters.json');
      allChapters = Array.isArray(chapters) ? chapters : [];
      activeChapterId = allChapters[0]?.id || null;
      renderChaptersUI(searchInput ? searchInput.value : '');
    } catch (err) {
      panelContainer.innerHTML = `<p>Unable to load chapters. Please run via Live Server. (${escapeHTML(err.message)})</p>`;
    }
  }

  function initLineageTree() {
    const container = document.getElementById('lineage-tree-container');
    if (!container) return;

    const { escapeHTML, openModal, isUrdu } = window.SeerahApp;
    const ur = isUrdu();

    container.innerHTML = LINEAGE_NODES.map(
      (node, idx) => `
      <article class="lineage-node-card" data-lineage-idx="${idx}" tabindex="0" role="button">
        <span class="lineage-step">${escapeHTML(ur && node.urduStep ? node.urduStep : node.step)}</span>
        <h3 class="lineage-name">${escapeHTML(ur ? node.urduName : node.name)}</h3>
        <p class="lineage-arabic" lang="ar" dir="rtl">${escapeHTML(node.arabic)}</p>
        <p class="lineage-role">${escapeHTML(ur ? node.urduRole : node.role)}</p>
        <span class="btn btn-outline-dark btn-sm">${ur ? 'پاپ اپ دیکھیں' : 'Open Popup'}</span>
      </article>
    `
    ).join('');

    container.querySelectorAll('.lineage-node-card').forEach((card) => {
      const openItem = () => {
        const item = LINEAGE_NODES[Number(card.dataset.lineageIdx)];
        if (!item) return;
        openModal(
          ur ? item.urduName : item.name,
          `
          <p class="chapter-detail-arabic" lang="ar" dir="rtl">${escapeHTML(item.arabic)}</p>
          <p><strong>${ur ? 'کردار:' : 'Role:'}</strong> ${escapeHTML(ur ? item.urduRole : item.role)}</p>
          <p><strong>${ur ? 'تاریخی پس منظر:' : 'Historical Context:'}</strong> ${escapeHTML(ur && item.urduHistory ? item.urduHistory : item.history)}</p>
          <p class="person-footer"><strong>${ur ? 'حوالہ:' : 'Reference:'}</strong> ${escapeHTML(item.ref)}</p>
          `
        );
      };
      card.addEventListener('click', openItem);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openItem();
        }
      });
    });
  }

  function initScholarlyDisputes() {
    const grid = document.getElementById('disputes-grid');
    if (!grid) return;

    const { escapeHTML, openModal, isUrdu } = window.SeerahApp;
    const ur = isUrdu();

    grid.innerHTML = SCHOLARLY_DISPUTES.map(
      (d, idx) => `
      <article class="dispute-card">
        <div class="timeline-top-meta">
          <span class="age-pill">${escapeHTML(d.ageContext)}</span>
          <span class="date-pill">${escapeHTML(d.dateContext)}</span>
        </div>
        <h3>${escapeHTML(ur ? d.urduTopic : d.topic)}</h3>
        <p>${escapeHTML(ur ? d.urduMain : d.mainView)}</p>
        <p><strong>${ur ? 'مختلف قول:' : 'Variant Note:'}</strong> ${escapeHTML(ur && d.urduVariant ? d.urduVariant : d.variantView)}</p>
        <div class="timeline-footer">
          <span>${escapeHTML(d.ref)}</span>
          <button type="button" class="btn btn-outline-dark btn-sm btn-dispute-popup" data-d-idx="${idx}">${ur ? 'پاپ اپ' : 'Popup'}</button>
        </div>
      </article>
    `
    ).join('');

    grid.querySelectorAll('.btn-dispute-popup').forEach((btn) => {
      btn.addEventListener('click', () => {
        const d = SCHOLARLY_DISPUTES[Number(btn.dataset.dIdx)];
        if (!d) return;
        openModal(
          ur ? d.urduTopic : d.topic,
          `
          <div class="timeline-top-meta" style="margin-bottom:10px;">
            <span class="age-pill">${escapeHTML(d.ageContext)}</span>
            <span class="date-pill">${escapeHTML(d.dateContext)}</span>
          </div>
          <p><strong>${ur ? 'اردو:' : 'English:'}</strong> ${escapeHTML(ur ? d.urduMain : d.mainView)}</p>
          <div class="dispute-box"><strong>${ur ? 'سند / اختلافی قول:' : 'Variant / Isnad Note:'}</strong> ${escapeHTML(ur && d.urduVariant ? d.urduVariant : d.variantView)}</div>
          <p class="person-footer"><strong>${ur ? 'حوالہ:' : 'Reference:'}</strong> ${escapeHTML(d.ref)}</p>
          `
        );
      });
    });
  }

  function renderPersonalitiesGrid() {
    const grid = document.getElementById('personalities-grid');
    if (!grid) return;

    const { escapeHTML, openModal, isUrdu } = window.SeerahApp;
    const ur = isUrdu();

    grid.innerHTML = allPersonalities
      .map((person, idx) => {
        const name = ur && person.urduName ? person.urduName : person.name;
        const role = ur && person.urduRole ? person.urduRole : person.role;
        const bio = ur && person.urduBiography ? person.urduBiography : person.biography;
        return `
          <article class="person-card">
            <div>
              <div class="person-monogram" lang="ar" aria-hidden="true">${escapeHTML(person.monogram)}</div>
              <h3 class="person-name">${escapeHTML(name)}</h3>
              <p class="person-arabic" lang="ar" dir="rtl">${escapeHTML(person.arabicName)}</p>
              <p class="person-role">${escapeHTML(role)} • <span>${escapeHTML(person.dates)}</span></p>
              <p class="person-bio">${escapeHTML(bio)}</p>
            </div>
            <div class="timeline-footer">
              <span>${escapeHTML(person.reference)}</span>
              <button type="button" class="btn btn-outline-dark btn-sm btn-person-popup" data-p-idx="${idx}">${ur ? 'تفصیل' : 'Details Popup'}</button>
            </div>
          </article>
        `;
      })
      .join('');

    grid.querySelectorAll('.btn-person-popup').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = allPersonalities[Number(btn.dataset.pIdx)];
        if (!p) return;
        const name = ur && p.urduName ? p.urduName : p.name;
        const role = ur && p.urduRole ? p.urduRole : p.role;
        const bio = ur && p.urduBiography ? p.urduBiography : p.biography;
        const relevance = ur && p.urduRelevance ? p.urduRelevance : p.relevance;
        openModal(
          name,
          `
          <p class="chapter-detail-arabic" lang="ar" dir="rtl">${escapeHTML(p.arabicName)}</p>
          <p><strong>${ur ? 'کردار و زمانہ:' : 'Role & Era:'}</strong> ${escapeHTML(role)} (${escapeHTML(p.dates)})</p>
          <p>${escapeHTML(bio)}</p>
          <div class="chapter-lesson-box"><strong>${ur ? 'ابتدائی دور میں اہمیت:' : 'Significance in Early Years:'}</strong> ${escapeHTML(relevance)}</div>
          <p class="person-footer"><strong>${ur ? 'حوالہ:' : 'Reference:'}</strong> ${escapeHTML(p.reference)}</p>
          `
        );
      });
    });
  }

  async function initPersonalities() {
    const grid = document.getElementById('personalities-grid');
    if (!grid) return;

    const { escapeHTML, loadJSON } = window.SeerahApp;
    try {
      const people = await loadJSON('data/personalities.json');
      allPersonalities = Array.isArray(people) ? people : [];
      renderPersonalitiesGrid();
    } catch (err) {
      grid.innerHTML = `<p>Unable to load personalities data. (${escapeHTML(err.message)})</p>`;
    }
  }

  function initDocumentaryPlayer() {
    const video = document.getElementById('seerah-video-player');
    const overlay = document.getElementById('video-fallback-overlay');
    const fileInput = document.getElementById('local-video-input');
    const durationBadge = document.getElementById('video-duration-badge');
    const fullscreenBtn = document.getElementById('btn-fullscreen-video');

    if (!video || !overlay) return;

    function formatDuration(sec) {
      if (!Number.isFinite(sec) || sec <= 0) return 'MP4 Ready';
      const mins = Math.floor(sec / 60);
      const rem = Math.floor(sec % 60);
      return `${mins}:${rem < 10 ? '0' : ''}${rem}`;
    }

    video.addEventListener('loadedmetadata', () => {
      overlay.classList.add('hidden');
      if (durationBadge) durationBadge.textContent = `Duration: ${formatDuration(video.duration)}`;
    });

    video.addEventListener('error', () => {
      if (!video.dataset.localLoaded) overlay.classList.remove('hidden');
    });

    fileInput?.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      video.dataset.localLoaded = 'true';
      video.src = URL.createObjectURL(file);
      video.load();
      overlay.classList.add('hidden');
      if (durationBadge) durationBadge.textContent = file.name;
    });

    fullscreenBtn?.addEventListener('click', async () => {
      try {
        if (video.requestFullscreen) await video.requestFullscreen();
        else if (video.webkitRequestFullscreen) video.webkitRequestFullscreen();
      } catch (_) {}
    });
  }

  function getTeamData() {
    try {
      const saved = localStorage.getItem(TEAM_STORAGE_KEY);
      if (!saved) return cloneTeamDefaults();
      const parsed = JSON.parse(saved);
      const defaults = cloneTeamDefaults();
      const members = Array.isArray(parsed.members) && parsed.members.length
        ? parsed.members.map((m, idx) => ({
            role: m.role || defaults.members[idx]?.role || 'Research',
            name: m.name || defaults.members[idx]?.name || `Member ${idx + 1}`,
            idOrInfo: m.idOrInfo || defaults.members[idx]?.idOrInfo || '',
            task: m.task || defaults.members[idx]?.task || '',
            photo: m.photo || defaults.members[idx]?.photo || '',
            photoPosition: m.photoPosition || defaults.members[idx]?.photoPosition || 'center 20%',
            linkedin: m.linkedin || '',
            github: m.github || ''
          }))
        : defaults.members;

      const instructorName = parsed.instructor || defaults.instructor;
      const instructorProfile = {
        ...defaults.instructorProfile,
        ...(parsed.instructorProfile || {}),
        name: (parsed.instructorProfile && parsed.instructorProfile.name) || instructorName
      };

      return {
        institution: parsed.institution || defaults.institution,
        department: parsed.department || defaults.department,
        instructor: instructorProfile.name || instructorName,
        instructorProfile,
        members
      };
    } catch (_) {
      return cloneTeamDefaults();
    }
  }

  function saveTeamData(data) {
    localStorage.setItem(TEAM_STORAGE_KEY, JSON.stringify(data));
  }

  function syncAdminControls() {
    const unlocked = isAdminUnlocked();
    const badge = document.getElementById('team-mode-badge');
    const loginBtn = document.getElementById('btn-toggle-admin');
    const dict = I18N[window.SeerahApp.isUrdu() ? 'ur' : 'en'];

    if (badge) {
      badge.textContent = unlocked ? 'Admin Mode' : dict.teamPublicView;
      badge.classList.toggle('is-admin', unlocked);
    }
    if (loginBtn) {
      loginBtn.textContent = unlocked ? 'Lock Admin' : dict.adminLoginBtn;
    }
    document.querySelectorAll('#team .team-admin-only').forEach((el) => {
      el.hidden = !unlocked;
    });
  }

  function matchesTeamRoleFilter(role, filter) {
    if (!filter || filter === 'all') return true;
    return String(role || '').toLowerCase().includes(String(filter).toLowerCase());
  }

  function renderTeamSection() {
    const teamGrid = document.getElementById('team-grid');
    const metaDisplay = document.getElementById('course-meta-display');
    const spotlight = document.getElementById('instructor-spotlight');
    if (!teamGrid) return;

    const { escapeHTML, isUrdu, openModal } = window.SeerahApp;
    const ur = isUrdu();
    const unlocked = isAdminUnlocked();
    const data = getTeamData();

    syncAdminControls();

    if (metaDisplay) {
      metaDisplay.innerHTML = ur
        ? `<strong>ادارہ:</strong> ${escapeHTML(data.institution)} • <strong>شعبہ:</strong> ${escapeHTML(data.department)} • <strong>استاد:</strong> ${escapeHTML(data.instructor)}`
        : `<strong>Institution:</strong> ${escapeHTML(data.institution)} &bull; <strong>Department:</strong> ${escapeHTML(data.department)} &bull; <strong>Instructor:</strong> ${escapeHTML(data.instructor)}`;
    }

    if (spotlight) {
      const inst = data.instructorProfile || {};
      spotlight.innerHTML = `
        ${renderAvatarHTML(inst.name || data.instructor, inst.photo, inst.photoPosition)}
        <div>
          <span class="instructor-label">${ur ? 'کورس انسٹرکٹر و نگران' : 'Course Instructor & Supervisor'}</span>
          <h3 class="instructor-name">${escapeHTML(inst.name || data.instructor)}</h3>
          <p class="instructor-meta">${escapeHTML(data.institution)} • ${escapeHTML(data.department)}</p>
          <p class="team-member-task">${escapeHTML(inst.bio || '')}</p>
          ${unlocked ? `<div class="team-card-actions"><button type="button" class="team-photo-mini-btn btn-instructor-photo">${ur ? 'تصویر بدلیں' : 'Upload Photo'}</button></div>` : ''}
        </div>
      `;

      spotlight.querySelector('.btn-instructor-photo')?.addEventListener('click', () => {
        triggerTeamPhotoPicker({ type: 'instructor' });
      });
    }

    const filteredMembers = data.members
      .map((m, idx) => ({ m, idx }))
      .filter(({ m }) => matchesTeamRoleFilter(m.role, activeRoleFilter));

    teamGrid.innerHTML = filteredMembers
      .map(
        ({ m, idx }) => `
        <article class="team-card">
          <div class="team-card-top">
            ${renderAvatarHTML(m.name, m.photo, m.photoPosition)}
            <div>
              <span class="team-role-badge">${escapeHTML(getLocalizedRole(m.role, ur))}</span>
              <h3 class="team-member-name">${escapeHTML(m.name)}</h3>
              <p class="team-member-meta">${escapeHTML(m.idOrInfo)}</p>
            </div>
          </div>
          <p class="team-member-task">${escapeHTML(m.task)}</p>
          <div class="team-card-actions">
            ${isSafeUrl(m.linkedin) ? `<a class="social-link-pill" href="${escapeHTML(m.linkedin)}" target="_blank" rel="noopener noreferrer">LinkedIn</a>` : ''}
            ${isSafeUrl(m.github) ? `<a class="social-link-pill secondary" href="${escapeHTML(m.github)}" target="_blank" rel="noopener noreferrer">GitHub</a>` : ''}
            <button type="button" class="social-link-pill secondary btn-team-details" data-idx="${idx}">${ur ? 'تفصیل' : 'Details'}</button>
            ${unlocked ? `<button type="button" class="team-photo-mini-btn btn-team-photo" data-idx="${idx}">${ur ? 'تصویر' : 'Photo'}</button>` : ''}
          </div>
        </article>
      `
      )
      .join('');

    teamGrid.querySelectorAll('.btn-team-details').forEach((btn) => {
      btn.addEventListener('click', () => {
        const m = data.members[Number(btn.dataset.idx)];
        if (!m) return;
        openModal(
          m.name,
          `
          <div style="display:flex;gap:14px;align-items:center;margin-bottom:12px;">
            ${renderAvatarHTML(m.name, m.photo, m.photoPosition)}
            <div>
              <span class="team-role-badge">${escapeHTML(getLocalizedRole(m.role, ur))}</span>
              <p style="margin:2px 0 0;font-weight:700;">${escapeHTML(m.idOrInfo)}</p>
            </div>
          </div>
          <p>${escapeHTML(m.task)}</p>
          <div class="team-card-actions" style="margin-top:12px;">
            ${isSafeUrl(m.linkedin) ? `<a class="social-link-pill" href="${escapeHTML(m.linkedin)}" target="_blank" rel="noopener noreferrer">LinkedIn</a>` : ''}
            ${isSafeUrl(m.github) ? `<a class="social-link-pill secondary" href="${escapeHTML(m.github)}" target="_blank" rel="noopener noreferrer">GitHub</a>` : ''}
          </div>
          `
        );
      });
    });

    teamGrid.querySelectorAll('.btn-team-photo').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!isAdminUnlocked()) return;
        triggerTeamPhotoPicker({ type: 'member', index: Number(btn.dataset.idx) });
      });
    });
  }

  function readFileAsCompressedDataURL(file, maxSide = 360, quality = 0.72) {
    return new Promise((resolve) => {
      const objectUrl = URL.createObjectURL(file);
      const img = new Image();

      img.onload = () => {
        try {
          const scale = Math.min(1, maxSide / Math.max(img.width || 1, img.height || 1));
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            URL.revokeObjectURL(objectUrl);
            return resolve('');
          }
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const out = canvas.toDataURL('image/jpeg', quality);
          URL.revokeObjectURL(objectUrl);
          resolve(out);
        } catch (_) {
          URL.revokeObjectURL(objectUrl);
          resolve('');
        }
      };

      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => resolve('');
        reader.readAsDataURL(file);
      };

      img.src = objectUrl;
    });
  }

function triggerTeamPhotoPicker(target) {
    if (!isAdminUnlocked()) return;

    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.style.display = 'none';
    document.body.appendChild(input);

    input.addEventListener('change', () => {
      const file = input.files && input.files[0];
      input.remove();
      if (!file) return;

      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = String(reader.result || '');
        if (!dataUrl.startsWith('data:image/')) return;

        const latest = getTeamData();
        if (target.type === 'instructor') {
          latest.instructorProfile = {
            ...(latest.instructorProfile || {}),
            photo: dataUrl
          };
        } else if (typeof target.index === 'number' && latest.members[target.index]) {
          latest.members[target.index].photo = dataUrl;
        }

        try {
          localStorage.setItem(TEAM_STORAGE_KEY, JSON.stringify(latest));
        } catch (err) {
          alert('Photo bohot badi hai — choti image (under 1MB) use karein.');
          return;
        }

        renderTeamSection();
      };

      reader.readAsDataURL(file);
    });

    input.click();
  }

  function openAdminLoginModal() {
    if (isAdminUnlocked()) {
      sessionStorage.removeItem(ADMIN_SESSION_KEY);
      renderTeamSection();
      return;
    }

    window.SeerahApp.openModal(
      'Admin Login',
      `
      <form id="team-admin-form" class="admin-auth-box">
        <div class="edit-form-field">
          <label for="team-admin-pin">Admin PIN</label>
          <input id="team-admin-pin" type="password" inputmode="numeric" required />
        </div>
        <p id="team-admin-err" class="admin-auth-error" hidden>Incorrect PIN.</p>
        <div class="modal-actions">
          <button type="submit" class="btn btn-amber btn-sm">Unlock</button>
        </div>
      </form>
      `
    );

    document.getElementById('team-admin-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      if (document.getElementById('team-admin-pin')?.value === ADMIN_PIN) {
        sessionStorage.setItem(ADMIN_SESSION_KEY, '1');
        window.SeerahApp.closeModal();
        renderTeamSection();
      } else {
        const err = document.getElementById('team-admin-err');
        if (err) err.hidden = false;
      }
    });
  }

  function openTeamEditorModal() {
    if (!isAdminUnlocked()) {
      openAdminLoginModal();
      return;
    }

    const { escapeHTML, openModal, closeModal } = window.SeerahApp;
    const data = getTeamData();

    const membersFormHTML = data.members
      .map(
        (m, i) => `
        <div class="member-edit-block">
          <h4>Member ${i + 1}</h4>
          <div class="edit-form-grid">
            <div class="edit-form-field">
              <label for="m-role-${i}">Role</label>
              <input id="m-role-${i}" type="text" value="${escapeHTML(m.role)}" required />
            </div>
            <div class="edit-form-field">
              <label for="m-name-${i}">Full Name</label>
              <input id="m-name-${i}" type="text" value="${escapeHTML(m.name)}" required />
            </div>
            <div class="edit-form-field">
              <label for="m-info-${i}">Roll No / ID / Info</label>
              <input id="m-info-${i}" type="text" value="${escapeHTML(m.idOrInfo)}" />
            </div>
            <div class="edit-form-field">
              <label for="m-task-${i}">Responsibility / Contribution</label>
              <input id="m-task-${i}" type="text" value="${escapeHTML(m.task)}" />
            </div>
            <div class="edit-form-field">
              <label for="m-linkedin-${i}">LinkedIn URL</label>
              <input id="m-linkedin-${i}" type="url" placeholder="https://linkedin.com/in/..." value="${escapeHTML(m.linkedin || '')}" />
            </div>
            <div class="edit-form-field">
              <label for="m-github-${i}">GitHub URL</label>
              <input id="m-github-${i}" type="url" placeholder="https://github.com/..." value="${escapeHTML(m.github || '')}" />
            </div>
            <div class="edit-form-field">
              <label for="m-photo-${i}">Photo Path / URL</label>
              <input id="m-photo-${i}" type="text" value="${escapeHTML(m.photo || '')}" />
            </div>
            <div class="edit-form-field">
              <label for="m-pos-${i}">Photo Framing</label>
              <select id="m-pos-${i}">
                <option value="center 20%" ${m.photoPosition === 'center 20%' ? 'selected' : ''}>Portrait / Top</option>
                <option value="center center" ${m.photoPosition === 'center center' ? 'selected' : ''}>Center</option>
                <option value="center top" ${m.photoPosition === 'center top' ? 'selected' : ''}>Top Edge</option>
              </select>
            </div>
          </div>
        </div>
      `
      )
      .join('');

    openModal(
      'Edit Project Team & Course Details',
      `
      <form id="team-editor-form">
        <div class="edit-form-grid">
          <div class="edit-form-field">
            <label for="edit-institution">Institution</label>
            <input id="edit-institution" type="text" value="${escapeHTML(data.institution)}" required />
          </div>
          <div class="edit-form-field">
            <label for="edit-department">Department</label>
            <input id="edit-department" type="text" value="${escapeHTML(data.department)}" required />
          </div>
          <div class="edit-form-field full-span">
            <label for="edit-instructor">Instructor Name</label>
            <input id="edit-instructor" type="text" value="${escapeHTML(data.instructor)}" required />
          </div>
        </div>
        ${membersFormHTML}
        <div class="modal-actions">
          <button type="button" class="btn btn-outline-dark btn-sm" id="btn-reset-team">Reset Defaults</button>
          <button type="submit" class="btn btn-amber btn-sm">Save Team Changes</button>
        </div>
      </form>
      `
    );

    document.getElementById('btn-reset-team')?.addEventListener('click', () => {
      localStorage.removeItem(TEAM_STORAGE_KEY);
      renderTeamSection();
      closeModal();
    });

    document.getElementById('team-editor-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const instructorName = document.getElementById('edit-instructor').value.trim();
      const updatedMembers = data.members.map((orig, i) => ({
        role: document.getElementById(`m-role-${i}`).value.trim(),
        name: document.getElementById(`m-name-${i}`).value.trim(),
        idOrInfo: document.getElementById(`m-info-${i}`).value.trim(),
        task: document.getElementById(`m-task-${i}`).value.trim(),
        linkedin: document.getElementById(`m-linkedin-${i}`).value.trim(),
        github: document.getElementById(`m-github-${i}`).value.trim(),
        photo: document.getElementById(`m-photo-${i}`).value.trim(),
        photoPosition: document.getElementById(`m-pos-${i}`).value || orig.photoPosition || 'center 20%'
      }));

      saveTeamData({
        institution: document.getElementById('edit-institution').value.trim(),
        department: document.getElementById('edit-department').value.trim(),
        instructor: instructorName,
        instructorProfile: { ...data.instructorProfile, name: instructorName },
        members: updatedMembers
      });

      renderTeamSection();
      closeModal();
    });
  }

  function initTeamSection() {
    renderTeamSection();

    document.getElementById('btn-toggle-admin')?.addEventListener('click', openAdminLoginModal);
    document.getElementById('btn-open-team-editor')?.addEventListener('click', openTeamEditorModal);

    document.getElementById('btn-export-team-json')?.addEventListener('click', () => {
      if (!isAdminUnlocked()) return;
      const blob = new Blob([JSON.stringify(getTeamData(), null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'team.json';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });

    const importInput = document.getElementById('import-team-json-input');
    importInput?.addEventListener('change', () => {
      if (!isAdminUnlocked()) return;
      const file = importInput.files && importInput.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result || '{}'));
          const current = getTeamData();
          saveTeamData({
            ...current,
            ...parsed,
            instructorProfile: { ...current.instructorProfile, ...(parsed.instructorProfile || {}) }
          });
          renderTeamSection();
        } catch (_) {}
      };
      reader.readAsText(file);
      importInput.value = '';
    });

    document.querySelectorAll('#team-role-filters [data-team-role]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeRoleFilter = btn.dataset.teamRole || 'all';
        document.querySelectorAll('#team-role-filters [data-team-role]').forEach((b) => {
          b.classList.toggle('active', b === btn);
        });
        renderTeamSection();
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    bindInlineDocEvents();
    checkProtocolBadge();
    initNavigation();
    initModal();
    initLanguageAndPrint();
    initChapters();
    initPersonalities();
    initDocumentaryPlayer();
    initTeamSection();
  });
})();