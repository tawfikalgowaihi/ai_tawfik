/**
 * ============================================================================
 *  ai_tawfik — ملف الإعدادات الموحد للمنصة (Central Configuration)
 * ============================================================================
 *  يمكنك تعديل اسم المنصة، الباقات، أسعار الصرف (العملة القديمة والجديدة)،
 *  وأرقام الحسابات البنكية والمحافظ من هذا الملف فقط دون تعديل بقية الأكواد.
 */

window.AI_TAWFIK_CONFIG = {
  brand: {
    name: "ai_tawfik",
    displayNameAr: "ai_tawfik",
    displayNameEn: "ai_tawfik",
    taglineAr: "محرك نقل الحركة السينمائية والإعلانية (AI Motion Transfer)",
    taglineEn: "AI Cinematic & Commercial Motion Transfer Engine",
    version: "v1.0",
    siteUrl: "https://tawfikalgowaihi.github.io/ai_tawfik/",
    logoSvg: "assets/logo.svg"
  },

  owner: {
    fullNameAr: "توفيق سعيد يسلم الجويحي",
    shortNameAr: "توفيق الجويحي",
    fullNameEn: "Tawfik Saeed Yaslam Algowaihi",
    shortNameEn: "Tawfik Algowaihi",
    locationAr: "حضرموت، اليمن",
    locationEn: "Hadhramaut, Yemen",
    blogUrl: "https://tawfik0algwoaihi.blogspot.com/",
    bookTitleAr: "حياتي في أقل الدول نمواً: رحلة كفاح من وديان حضرموت إلى أحلام أكبر من الواقع",
    bookTitleEn: "My Life in the Least Developed Countries: A Journey of Struggle from the Valleys of Hadhramaut",
    bookUrl: "https://tawfik0algwoaihi.blogspot.com/",
    whatsappDisplay: "+967 784 074 871",
    whatsappNumber: "967784074871",
    email: "" // اختياري: أضف بريدك الإلكتروني هنا إذا رغبت
  },

  /**
   * أسعار الصرف المرجعية مقابل 1 دولار أمريكي (USD)
   * ملاحظة: يُرجى تحديث سعر الصرف حسب سعر السوق اليومي في اليمن.
   */
  currencies: {
    USD: {
      code: "USD",
      rateFromUsd: 1,
      symbolAr: "$",
      symbolEn: "$",
      labelAr: "دولار أمريكي (USD)",
      labelEn: "US Dollar (USD)",
      shortAr: "دولار",
      shortEn: "USD",
      decimals: 2,
      isReferenceRate: false
    },
    SAR: {
      code: "SAR",
      rateFromUsd: 3.75,
      symbolAr: "ر.س",
      symbolEn: "SAR",
      labelAr: "ريال سعودي (SAR)",
      labelEn: "Saudi Riyal (SAR)",
      shortAr: "ريال سعودي",
      shortEn: "SAR",
      decimals: 0,
      isReferenceRate: false
    },
    YER_OLD: {
      code: "YER_OLD",
      rateFromUsd: 535, // سعر صرف مرجعي للعملة القديمة (صنعاء) — عدّله حسب سعر اليوم
      symbolAr: "ر.ي (قديم)",
      symbolEn: "YER (Old)",
      labelAr: "ريال يمني — عملة قديمة (صنعاء)",
      labelEn: "Yemeni Rial — Old Currency (Sana'a)",
      shortAr: "عملة قديمة",
      shortEn: "Old YER",
      decimals: 0,
      isReferenceRate: true
    },
    YER_NEW: {
      code: "YER_NEW",
      rateFromUsd: 2050, // سعر صرف مرجعي للعملة الجديدة (عدن) — عدّله حسب سعر اليوم
      symbolAr: "ر.ي (جديد)",
      symbolEn: "YER (New)",
      labelAr: "ريال يمني — عملة جديدة (عدن)",
      labelEn: "Yemeni Rial — New Currency (Aden)",
      shortAr: "عملة جديدة",
      shortEn: "New YER",
      decimals: 0,
      isReferenceRate: true
    }
  },

  /**
   * الباقات المعتمدة (الأسعار الأساسية بالدولار وتُحسب لبقية العملات تلقائياً)
   */
  packages: [
    {
      id: "starter",
      nameAr: "باقة الانطلاقة",
      nameEn: "Starter Pack",
      badgeAr: "تجربة سريعة",
      badgeEn: "Quick Start",
      usdPrice: 5,
      credits: 50,
      videosEstimateAr: "حتى 5 فيديوهات 1080p",
      videosEstimateEn: "Up to 5 Videos (1080p)",
      featuresAr: [
        "نقل حركة بدقة 1080p · 60fps",
        "تطابق ملامح الوجه والمنتج 100%",
        "رصيد لا تنتهي صلاحيته أبداً"
      ],
      featuresEn: [
        "1080p · 60fps Motion Transfer",
        "100% Face & Product Consistency",
        "Credits Never Expire"
      ],
      featured: false
    },
    {
      id: "creator",
      nameAr: "باقة صنّاع المحتوى",
      nameEn: "Pro Creator Pack",
      badgeAr: "الأكثر طلباً",
      badgeEn: "Most Popular",
      usdPrice: 15,
      credits: 180,
      videosEstimateAr: "حتى 18 فيديو ترند وريلز",
      videosEstimateEn: "Up to 18 Reels & Trend Videos",
      featuresAr: [
        "أولوية معالجة فائقة السرعة",
        "إزالة العلامة المائية + جودة سينمائية",
        "توفير 20% مقارنة بسعر الفردي"
      ],
      featuresEn: [
        "Priority Fast Render Queue",
        "No Watermark + Cinema Grade",
        "20% Bonus Value Included"
      ],
      featured: true
    },
    {
      id: "business",
      nameAr: "باقة المتاجر والشركات",
      nameEn: "Business & Brands Pack",
      badgeAr: "توفير 90% إعلانات",
      badgeEn: "Commercial ROAS",
      usdPrice: 39,
      credits: 520,
      videosEstimateAr: "حتى 52 فيديو إعلاني تجاري",
      videosEstimateEn: "Up to 52 Commercial Ad Videos",
      featuresAr: [
        "ترخيص إعلاني كامل لسناب شات وتيك توك",
        "دعم المنتجات والأزياء والعطور والسيارات",
        "دعم فني مباشر عبر واتساب"
      ],
      featuresEn: [
        "Full Commercial Ad License (Snap/TikTok)",
        "Fashion, Perfume & Auto Templates",
        "Direct Priority WhatsApp Support"
      ],
      featured: false
    }
  ],

  /**
   * طرق الدفع والحسابات المعتمدة
   */
  payments: {
    beneficiaryNameAr: "توفيق سعيد يسلم الجويحي",
    beneficiaryNameEn: "Tawfik Saeed Yaslam Algowaihi",

    binance: {
      id: "binance",
      titleAr: "باينانس Pay (Binance)",
      titleEn: "Binance Pay (USDT)",
      payId: "584955834",
      accountLabel: "User-76a0c",
      qrImage: "assets/binance-qr.png",
      usdtTrc20: "", // اختياري: أضف عنوان محفظة TRC20 إذا رغبت بعرضه
      usdtBep20: "", // اختياري: أضف عنوان محفظة BEP20 إذا رغبت بعرضه
      noteAr: "تحويل فوري بدون رسوم عبر Binance Pay ID أو مسح الباركود.",
      noteEn: "Instant zero-fee transfer via Binance Pay ID or QR scan."
    },

    kuraimi: {
      id: "kuraimi",
      titleAr: "بنك الكريمي الإسلامي",
      titleEn: "Al-Kuraimi Islamic Bank",
      accounts: {
        USD: {
          currencyAr: "حساب الدولار الأمريكي (USD)",
          currencyEn: "US Dollar Account (USD)",
          number: "3112605176"
        },
        SAR: {
          currencyAr: "حساب الريال السعودي (SAR)",
          currencyEn: "Saudi Riyal Account (SAR)",
          number: "3020802207"
        },
        YER: {
          currencyAr: "حساب الريال اليمني (عملة قديمة / جديدة)",
          currencyEn: "Yemeni Rial Account (Old / New)",
          number: "3002045833"
        }
      },
      noteAr: "اختر رقم الحساب المطابق لعملة التحويل (دولار، سعودي، أو يمني).",
      noteEn: "Use the account number matching your transfer currency (USD, SAR, or YER)."
    },

    omqi: {
      id: "omqi",
      titleAr: "صرافة العمقي",
      titleEn: "Al-Omqi Exchange",
      unifiedAccount: "254196180",
      noteAr: "حساب موحد يستقبل جميع العملات (دولار، سعودي، ريال يمني قديم وجديد).",
      noteEn: "Unified account accepting all currencies (USD, SAR, Old & New YER)."
    },

    wallets: {
      id: "wallets",
      titleAr: "المحافظ الإلكترونية المحلية",
      titleEn: "Local Yemeni E-Wallets",
      supportedListAr: ["محفظة جيب (Jeeb)", "جوالي (Jawali)", "ون كاش (OneCash)", "كاش (Cash)", "كريمي جوال"],
      supportedListEn: ["Jeeb Wallet", "Jawali", "OneCash", "Cash Wallet", "Kuraimi Mfloos"],
      // إذا كان لديك رقم/كود سداد موحد للمحافظ أضفه هنا، وإلا سيطلب العميل التأكيد المباشر عبر واتساب
      walletNumber: "",
      noteAr: "يدعم التحويل عبر المحافظ بالعملة القديمة (صنعاء) أو العملة الجديدة (عدن) مع تأكيد فوري عبر واتساب.",
      noteEn: "Supports Old YER (Sana'a) and New YER (Aden) local wallets with instant WhatsApp confirmation."
    }
  },

  /**
   * قوالب الترند الجاهزة في المعاينة الحية والاستوديو
   */
  templates: [
    {
      id: "cash-flex",
      badgeAr: "💵 ترند رمي وحزم النقود",
      badgeEn: "💵 Cash Stack Trend",
      titleAr: "استعراض حزم النقود السينمائي",
      titleEn: "Cinematic Cash Flex Motion",
      origLabelAr: "فيديو الأصل: حركة اليد والكاميرا",
      origLabelEn: "Original: Hand & Camera Trajectory",
      resLabelAr: "النتيجة: تطابق ملامح 100% · 60fps",
      resLabelEn: "Result: 100% Face Match · 60fps",
      creditsCost: 10,
      accent: "#D9FF00",
      sceneType: "cash"
    },
    {
      id: "fashion-ad",
      badgeAr: "👗 أزياء وإعلانات تجارية",
      badgeEn: "👗 Fashion & Commercial Ads",
      titleAr: "إعلان أزياء ومشي استعراضي",
      titleEn: "Runway Fashion Ad Transfer",
      origLabelAr: "فيديو الأصل: حركة موديل وإضاءة",
      origLabelEn: "Original: Runway Walk & Lighting",
      resLabelAr: "النتيجة: منتجك وملابسك بهوية فاخرة",
      resLabelEn: "Result: Your Brand Apparel in 1080p",
      creditsCost: 10,
      accent: "#10B981",
      sceneType: "fashion"
    },
    {
      id: "perfume-orbit",
      badgeAr: "✨ عطور ومنتجات فاخرة",
      badgeEn: "✨ Luxury Perfume & Product",
      titleAr: "دوران سينمائي حول المنتج 360°",
      titleEn: "360° Luxury Product Orbit",
      origLabelAr: "فيديو الأصل: مسار كاميرا 360 درجة",
      origLabelEn: "Original: 360° Orbital Camera Rig",
      resLabelAr: "النتيجة: إعلان جاهز لسناب شات وتيك توك",
      resLabelEn: "Result: Snap & TikTok Ready Ad",
      creditsCost: 12,
      accent: "#A855F7",
      sceneType: "product"
    },
    {
      id: "auto-cinema",
      badgeAr: "🏎️ سيارات وأكشن سريع",
      badgeEn: "🏎️ Auto & Action Speed Ramp",
      titleAr: "تتبع ديناميكي عالي السرعة",
      titleEn: "High-Speed Dynamic Tracking",
      origLabelAr: "فيديو الأصل: سرعة فائقة وتتبع FPV",
      origLabelEn: "Original: FPV Speed Ramp Motion",
      resLabelAr: "النتيجة: مشهد أكشن سينمائي بدون تشويه",
      resLabelEn: "Result: Zero-Distortion Cinema Action",
      creditsCost: 15,
      accent: "#38BDF8",
      sceneType: "action"
    }
  ],

  /**
   * إعدادات مستقبلية لربط API خارجي للاستوديو (اختياري)
   * اتركه فارغاً ليعمل الاستوديو عبر التجهيز الذكي وإرسال الطلب مباشرة لواتساب.
   */
  studioApi: {
    endpoint: "",
    demoCreditsOnJoin: 20
  }
};
