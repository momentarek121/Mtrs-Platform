import React, { createContext, useContext, useState, useEffect } from "react";

export type Lang = "en" | "ar";

interface LanguageContextValue {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: string) => string;
  isAr: boolean;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: "en",
  setLang: () => {},
  t: (k) => k,
  isAr: false,
});

const translations: Record<Lang, Record<string, string>> = {
  en: {
    // Navbar
    "nav.about": "About",
    "nav.journey": "Our Journey",
    "nav.coach": "Coach",
    "nav.contact": "Contact",
    "nav.courses": "Courses",
    "nav.store": "Store",
    "nav.login": "Login",
    "nav.register": "Join Now",
    "nav.follow": "Follow Us",

    // Hero
    "hero.subtitle": "Champions Rise. Legends Are Made. Victory Is Ours.",
    "hero.cta1": "Our Legacy",
    "hero.cta2": "Follow Us",
    "hero.badge": "Elite Brazilian Jiu-Jitsu Training | Mixed Martial Arts Excellence",

    // About
    "about.title": "About",
    "about.us": "Us",
    "about.desc": "Team Momen Tarek is a community of dedicated athletes committed to pushing boundaries and achieving greatness together.",
    "about.mission.title": "Our Mission",
    "about.mission.desc": "To inspire and empower athletes to reach their full potential through dedication, teamwork, and relentless pursuit of excellence.",
    "about.excellence.title": "Excellence",
    "about.excellence.desc": "We strive for excellence in every training session, every competition, and every moment. Success is built on consistent effort.",
    "about.brotherhood.title": "Brotherhood",
    "about.brotherhood.desc": "More than a team, we're a family. We support, motivate, and push each other to become the best versions of ourselves.",

    // Stats
    "stats.medals": "Medals Won",
    "stats.medals.desc": "in national and international competitions since 2021",
    "stats.ranked": "Egypt's Top Ranked",
    "stats.ranked.desc": "champion in the Middle East",
    "stats.athletes": "Athletes Trained",
    "stats.athletes.desc": "with world-class coaching and programs",

    // Journey
    "journey.title": "CHAMPIONSHIP JOURNEY",
    "journey.subtitle": "A legacy built on victories, dedication, and unwavering pursuit of excellence",
    "journey.desc": "From humble beginnings to championship glory — the journey of Team Momen Tarek",
    "journey.2021.title": "The Beginning",
    "journey.2021.desc": "Team Momen Tarek was founded with a vision to create champions and inspire excellence in athletic performance.",
    "journey.2022.title": "Building Champions",
    "journey.2022.desc": "Rapid growth with athletes winning medals in local and regional competitions. Our training methods prove successful.",
    "journey.2023.title": "International Recognition",
    "journey.2023.desc": "Breaking into international competitions with athletes representing Egypt on the world stage. Training over 200 people.",
    "journey.2024.title": "Elite Status",
    "journey.2024.desc": "Over 200 medals won, 10+ international athletes, 30+ local champions. Training 300+ people with Egypt's #1 ranked champion.",
    "journey.2025.title": "Championship Glory",
    "journey.2025.desc": "Dominating the competition with victories at AJP and National Championships. Our athletes continue to set new standards of excellence.",

    // Coach
    "coach.badge": "The Visionary Leader",
    "coach.title": "The visionary leader behind",
    "coach.title2": "Team Momen Tarek",
    "coach.item1.title": "Competitive Excellence",
    "coach.item1.desc": "Won double gold medals consistently, competing in over 150 fights across Egypt's top BJJ competitions.",
    "coach.item2.title": "Coaching Path",
    "coach.item2.desc": "Began training career as assistant coach, sharing knowledge and experience with the next generation.",
    "coach.item3.title": "Team Founder",
    "coach.item3.desc": "Founded Team Momen Tarek, building one of Egypt's most successful athletic programs.",
    "coach.item4.title": "Championship Titles",
    "coach.item4.desc": "Won AJP championships in both Gi and No-Gi divisions, plus SSBJJ victory.",
    "coach.quote": "\"Champions are not born, they are made through dedication, discipline, and the relentless pursuit of excellence.\"",
    "coach.stats": "Over 200 medals won, 300+ athletes trained, 40+ champions developed including 10+ international athletes and Egypt's #1 ranked champion.",
    "coach.name": "Coach Momen Tarek",
    "coach.role": "Master Trainer & Champion Builder",

    // Instagram
    "insta.title": "Follow Our",
    "insta.title2": "Journey",
    "insta.desc": "Follow us on Instagram to see our latest training sessions, achievements, and team moments.",
    "insta.cta": "View More on Instagram",

    // Contact
    "contact.badge": "Get In Touch",
    "contact.title": "Ready to push your",
    "contact.title2": "limits?",
    "contact.desc": "Join our community of dedicated athletes and take your training to the next level. Get in touch with us today.",
    "contact.whatsapp": "Chat on WhatsApp",
    "contact.instagram": "Follow Us on Instagram",
    "contact.courses": "Browse Courses",

    // Footer
    "footer.sub": "Elite Brazilian Jiu-Jitsu",
    "footer.rights": "All rights reserved.",

    // Login / Register
    "auth.login": "Sign In",
    "auth.register": "Create Account",
    "auth.email": "Email",
    "auth.password": "Password",
    "auth.name": "Full Name",
    "auth.no.account": "Don't have an account?",
    "auth.have.account": "Already have an account?",

    // Courses page
    "courses.title": "BJJ Courses",
    "courses.subtitle": "Master Brazilian Jiu-Jitsu with world-class training from Egypt's top champions",
    "courses.enroll": "Enroll Now",
    "courses.free": "Free Preview",
    "courses.login_to_enroll": "Login to Enroll",

    // Store page
    "store.title": "MTRS Store",
    "store.subtitle": "Premium gear for champions — represent Team Momen Tarek",
    "store.add_cart": "Add to Cart",
    "store.buy_now": "Buy Now",
    "store.empty": "Store is empty",
    "store.empty.desc": "New gear drops coming soon. Check back later.",
    "store.out_of_stock": "Out of Stock",
    "store.sold_out": "Sold Out",
    "store.exclusive": "Exclusive",
    "store.back": "Back to Store",
    "store.not_found": "Product Not Found",
    "store.qty": "Quantity",
    "store.premium": "Premium Quality",
    "store.premium.desc": "Built to last",
    "store.shipping": "Fast Shipping",
    "store.shipping.desc": "Worldwide delivery",
    "store.returns": "Free Returns",
    "store.returns.desc": "Within 30 days",
    "store.sale": "Sale",

    // Cart & Checkout
    "cart.title": "Your Cart",
    "cart.empty": "Your cart is empty",
    "cart.empty.desc": "Add some products to get started",
    "cart.checkout": "Proceed to Checkout",
    "cart.continue": "Continue Shopping",
    "cart.remove": "Remove",
    "cart.total": "Total",
    "cart.subtotal": "Subtotal",
    "cart.shipping_cost": "Shipping",
    "cart.free_shipping": "Free",
    "cart.items": "items",

    // Checkout form
    "checkout.title": "Complete Your Order",
    "checkout.customer_info": "Customer Information",
    "checkout.name": "Full Name",
    "checkout.email": "Email Address",
    "checkout.phone": "Phone Number",
    "checkout.shipping_info": "Shipping Address",
    "checkout.city": "City",
    "checkout.address": "Full Address",
    "checkout.payment": "Payment Method",
    "checkout.cod": "Cash on Delivery",
    "checkout.cod.desc": "Pay when your order arrives",
    "checkout.bank": "Bank Transfer",
    "checkout.bank.desc": "Transfer to our bank account",
    "checkout.bank_details": "Bank Transfer Details",
    "checkout.order_summary": "Order Summary",
    "checkout.place_order": "Place Order",
    "checkout.placing": "Placing Order...",
    "checkout.success": "Order Placed Successfully!",
    "checkout.success.desc": "We'll contact you soon to confirm your order.",
    "checkout.required": "This field is required",
  },

  ar: {
    // Navbar
    "nav.about": "من نحن",
    "nav.journey": "مسيرتنا",
    "nav.coach": "المدرب",
    "nav.contact": "تواصل معنا",
    "nav.courses": "الكورسات",
    "nav.store": "المتجر",
    "nav.login": "تسجيل الدخول",
    "nav.register": "انضم الآن",
    "nav.follow": "تابعنا",

    // Hero
    "hero.subtitle": "الأبطال يرتفعون. الأساطير تُصنع. النصر لنا.",
    "hero.cta1": "تراثنا",
    "hero.cta2": "تابعنا",
    "hero.badge": "تدريب البرازيلي جيو جيتسو النخبة | التميز في فنون القتال المختلطة",

    // About
    "about.title": "من",
    "about.us": "نحن",
    "about.desc": "فريق مومن طارق هو مجتمع من الرياضيين المتفانين الملتزمين بتجاوز الحدود وتحقيق العظمة معاً.",
    "about.mission.title": "مهمتنا",
    "about.mission.desc": "إلهام الرياضيين وتمكينهم من الوصول لإمكاناتهم الكاملة من خلال التفاني والعمل الجماعي والسعي الدؤوب نحو التميز.",
    "about.excellence.title": "التميز",
    "about.excellence.desc": "نسعى للتميز في كل جلسة تدريب وكل منافسة وكل لحظة. النجاح يُبنى على جهد متواصل.",
    "about.brotherhood.title": "الأخوة",
    "about.brotherhood.desc": "أكثر من مجرد فريق، نحن عائلة. ندعم بعضنا ونحفز بعضنا لنصبح أفضل نسخة من أنفسنا.",

    // Stats
    "stats.medals": "ميدالية مُحرزة",
    "stats.medals.desc": "في المنافسات المحلية والدولية منذ 2021",
    "stats.ranked": "الأفضل في مصر",
    "stats.ranked.desc": "بطل في الشرق الأوسط",
    "stats.athletes": "رياضي مدرَّب",
    "stats.athletes.desc": "بتدريب على مستوى عالمي",

    // Journey
    "journey.title": "رحلة البطولات",
    "journey.subtitle": "إرث بُني على الانتصارات والتفاني والسعي الدؤوب نحو التميز",
    "journey.desc": "من البدايات المتواضعة إلى مجد البطولة — رحلة فريق مومن طارق",
    "journey.2021.title": "البداية",
    "journey.2021.desc": "تأسس فريق مومن طارق برؤية لصنع أبطال وإلهام التميز في الأداء الرياضي.",
    "journey.2022.title": "بناء الأبطال",
    "journey.2022.desc": "نمو سريع مع الرياضيين الفائزين بالميداليات في المنافسات المحلية والإقليمية. أساليب تدريبنا تُثبت نجاحها.",
    "journey.2023.title": "الاعتراف الدولي",
    "journey.2023.desc": "اقتحام المنافسات الدولية مع رياضيين يمثلون مصر على الساحة العالمية. تدريب أكثر من 200 شخص.",
    "journey.2024.title": "مستوى النخبة",
    "journey.2024.desc": "أكثر من 200 ميدالية، 10+ رياضيين دوليين، 30+ بطلاً محلياً. تدريب 300+ شخص مع بطل مصر رقم 1.",
    "journey.2025.title": "مجد البطولة",
    "journey.2025.desc": "الهيمنة على المنافسة بالفوز في بطولات AJP والبطولات الوطنية. رياضيونا يواصلون وضع معايير جديدة للتميز.",

    // Coach
    "coach.badge": "القائد الرؤيوي",
    "coach.title": "القائد الرؤيوي خلف",
    "coach.title2": "فريق مومن طارق",
    "coach.item1.title": "التميز التنافسي",
    "coach.item1.desc": "فاز بميداليات ذهبية مزدوجة باستمرار، خاض أكثر من 150 مباراة في أبرز منافسات BJJ في مصر.",
    "coach.item2.title": "مسيرة التدريب",
    "coach.item2.desc": "بدأ مسيرة التدريب كمساعد مدرب، يشارك المعرفة والخبرة مع الجيل القادم.",
    "coach.item3.title": "مؤسس الفريق",
    "coach.item3.desc": "أسس فريق مومن طارق وبنى أحد أنجح البرامج الرياضية في مصر.",
    "coach.item4.title": "ألقاب البطولة",
    "coach.item4.desc": "فاز ببطولات AJP في فئتي Gi وNo-Gi، بالإضافة إلى الفوز في SSBJJ.",
    "coach.quote": "\"الأبطال لا يُولدون، بل يُصنعون من خلال التفاني والانضباط والسعي الدؤوب نحو التميز.\"",
    "coach.stats": "أكثر من 200 ميدالية، 300+ رياضي مدرَّب، 40+ بطل تم تطويره منهم 10+ رياضيين دوليين والمرتبة الأولى في مصر.",
    "coach.name": "المدرب مومن طارق",
    "coach.role": "المدرب الرئيسي وصانع الأبطال",

    // Instagram
    "insta.title": "تابع",
    "insta.title2": "رحلتنا",
    "insta.desc": "تابعنا على إنستقرام لرؤية أحدث جلسات التدريب والإنجازات ولحظات الفريق.",
    "insta.cta": "شاهد المزيد على إنستقرام",

    // Contact
    "contact.badge": "تواصل معنا",
    "contact.title": "هل أنت مستعد لتجاوز",
    "contact.title2": "حدودك؟",
    "contact.desc": "انضم إلى مجتمعنا من الرياضيين المتفانين وارتقِ بتدريبك إلى المستوى التالي. تواصل معنا اليوم.",
    "contact.whatsapp": "تحدث على واتساب",
    "contact.instagram": "تابعنا على إنستقرام",
    "contact.courses": "استعرض الكورسات",

    // Footer
    "footer.sub": "البرازيلي جيو جيتسو النخبة",
    "footer.rights": "جميع الحقوق محفوظة.",

    // Login / Register
    "auth.login": "تسجيل الدخول",
    "auth.register": "إنشاء حساب",
    "auth.email": "البريد الإلكتروني",
    "auth.password": "كلمة المرور",
    "auth.name": "الاسم الكامل",
    "auth.no.account": "ليس لديك حساب؟",
    "auth.have.account": "لديك حساب بالفعل؟",

    // Courses page
    "courses.title": "كورسات BJJ",
    "courses.subtitle": "أتقن فن البرازيلي جيو جيتسو مع تدريب على مستوى عالمي من أبطال مصر",
    "courses.enroll": "سجّل الآن",
    "courses.free": "معاينة مجانية",
    "courses.login_to_enroll": "سجّل دخولك للاشتراك",

    // Store page
    "store.title": "متجر MTRS",
    "store.subtitle": "معدات مميزة للأبطال — مثّل فريق مومن طارق",
    "store.add_cart": "أضف للسلة",
    "store.buy_now": "اشتري الآن",
    "store.empty": "المتجر فارغ",
    "store.empty.desc": "منتجات جديدة قادمة قريباً. تحقق لاحقاً.",
    "store.out_of_stock": "نفذت الكمية",
    "store.sold_out": "نفذ المخزون",
    "store.exclusive": "حصري",
    "store.back": "العودة للمتجر",
    "store.not_found": "المنتج غير موجود",
    "store.qty": "الكمية",
    "store.premium": "جودة عالية",
    "store.premium.desc": "مصنوع للاستمرار",
    "store.shipping": "شحن سريع",
    "store.shipping.desc": "توصيل في كل مكان",
    "store.returns": "إرجاع مجاني",
    "store.returns.desc": "خلال 30 يوم",
    "store.sale": "تخفيض",

    // Cart & Checkout
    "cart.title": "سلة التسوق",
    "cart.empty": "سلتك فارغة",
    "cart.empty.desc": "أضف منتجات للبدء",
    "cart.checkout": "إتمام الشراء",
    "cart.continue": "مواصلة التسوق",
    "cart.remove": "حذف",
    "cart.total": "الإجمالي",
    "cart.subtotal": "المجموع",
    "cart.shipping_cost": "الشحن",
    "cart.free_shipping": "مجاني",
    "cart.items": "منتجات",

    // Checkout form
    "checkout.title": "إتمام الطلب",
    "checkout.customer_info": "بيانات العميل",
    "checkout.name": "الاسم الكامل",
    "checkout.email": "البريد الإلكتروني",
    "checkout.phone": "رقم الهاتف",
    "checkout.shipping_info": "عنوان الشحن",
    "checkout.city": "المدينة",
    "checkout.address": "العنوان بالتفصيل",
    "checkout.payment": "طريقة الدفع",
    "checkout.cod": "الدفع عند الاستلام",
    "checkout.cod.desc": "ادفع عند وصول طلبك",
    "checkout.bank": "تحويل بنكي",
    "checkout.bank.desc": "حوّل إلى حسابنا البنكي",
    "checkout.bank_details": "تفاصيل التحويل البنكي",
    "checkout.order_summary": "ملخص الطلب",
    "checkout.place_order": "تأكيد الطلب",
    "checkout.placing": "جاري تأكيد الطلب...",
    "checkout.success": "تم تأكيد طلبك بنجاح!",
    "checkout.success.desc": "سنتواصل معك قريباً لتأكيد طلبك.",
    "checkout.required": "هذا الحقل مطلوب",
  },
};

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    try {
      return (localStorage.getItem("mtrs_lang") as Lang) || "en";
    } catch {
      return "en";
    }
  });

  const setLang = (l: Lang) => {
    setLangState(l);
    try {
      localStorage.setItem("mtrs_lang", l);
    } catch {}
    document.documentElement.lang = l;
    document.documentElement.dir = l === "ar" ? "rtl" : "ltr";
  };

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);

  const t = (key: string): string => {
    return translations[lang][key] ?? translations["en"][key] ?? key;
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, t, isAr: lang === "ar" }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLang() {
  return useContext(LanguageContext);
}
