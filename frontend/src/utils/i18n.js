/**
 * Internationalization (i18n) Utility
 * Supports English ('en') and Bangla ('bn') with local storage persistence
 */

const LANG_STORAGE_KEY = "varsity_lang";

export const translations = {
  en: {
    // Navigation
    nav_home: "Home",
    nav_about: "About",
    nav_how_it_works: "How It Works",
    nav_safety: "Safety",
    nav_universities: "Universities",
    nav_faq: "FAQ",
    nav_contact: "Contact",
    nav_account: "Account",
    nav_admin: "Admin Portal",
    nav_login: "Log In",
    nav_register: "Create Account",
    nav_logout: "Log Out",
    nav_signed_in_as: "Signed in as",
    nav_student_commuter: "Student Commuter",
    nav_admin_user: "Administrator",
    nav_health_live: "API Live (DIU)",
    nav_theme_dark: "Dark Mode",
    nav_theme_light: "Light Mode",

    // Hero Slider Slides
    slide1_badge: "Safe University Commuting",
    slide1_title: "Safe, Student-Only Motorcycle Ride-Sharing",
    slide1_desc: "Connect exclusively with verified campus peers. 1 rider + 1 student seat, mandatory helmets, and community accountability.",
    slide1_cta1: "Join Campus Network",
    slide1_cta2: "Safety Charter",

    slide2_badge: "Cost-Sharing Model",
    slide2_title: "Share the Journey, Split the Fuel",
    slide2_desc: "Turn empty pillion seats into shared rides. Cut daily commute expenses by up to 60% without commercial fees.",
    slide2_cta1: "Offer a Seat",
    slide2_cta2: "How It Works",

    slide3_badge: "Institutional Trust",
    slide3_title: "100% Verified University Community",
    slide3_desc: "Only students with verified institutional credentials (@diu.edu.bd) can access the network. Zero outside strangers.",
    slide3_cta1: "Explore Campus Routes",
    slide3_cta2: "Verify with Student ID",

    slide4_badge: "Affordable Shared Travel",
    slide4_title: "Fair Cost-Sharing, Zero Commute Stress",
    slide4_desc: "Transparent peer-to-peer fuel contribution. No surge fares, no commercial commission — strictly student-to-student mobility.",
    slide4_cta1: "Route Calculator",
    slide4_cta2: "Get Started",

    slide5_badge: "Smart Campus Mobility",
    slide5_title: "Bypass Highway Traffic, Arrive on Time",
    slide5_desc: "Skip overcrowded highway buses and shuttle queues between Dhanmondi, Mirpur, Uttara, and Daffodil Smart City Ashulia.",
    slide5_cta1: "Find a Ride",
    slide5_cta2: "Campus Schedule",

    // Trust Metrics
    metric_campuses: "1 Campus",
    metric_campuses_sub: "DIU Verified Launch",
    metric_ratio: "1 : 1 Only",
    metric_ratio_sub: "1 Rider + 1 Student Seat",
    metric_savings: "50-60%",
    metric_savings_sub: "Commute Cost Saved",

    // Why Varsity Chaka
    why_badge: "Why Varsity Chaka",
    why_title: "Built Exclusively for Campus Mobility",
    why_subtitle: "Unlike commercial ride-hailing apps, Varsity Chaka is tailored for university students who commute along common routes every day.",
    why_card1_title: "Equitable Cost-Sharing",
    why_card1_desc: "Not a profit-driven taxi service. Students fairly split actual fuel expenses, keeping daily travel affordable for both riders and pillions.",
    why_card2_title: "100% University Verified",
    why_card2_desc: "Every user registers with an active institutional email (@diu.edu.bd) and provides student ID verification. Zero unknown strangers.",
    why_card3_title: "Bypass Highway Traffic",
    why_card3_desc: "Avoid crowded university shuttle queues and heavy highway bus delays. Reach morning classes and exams comfortably on time.",
    why_card4_title: "Greener Campus Footprint",
    why_card4_desc: "Filling empty motorcycle seats already on the road reduces redundant single-rider trips, congestion, and campus parking load.",

    // How It Works
    how_badge: "Simple 3-Step Flow",
    how_title: "How Varsity Chaka Operates",
    how_subtitle: "Designed for seamless convenience between students travelling between campus gates and nearby neighborhoods.",
    how_step1_num: "01",
    how_step1_title: "Join with DIU Credentials",
    how_step1_desc: "Students sign up using their official @diu.edu.bd university email and student identity.",
    how_step2_num: "02",
    how_step2_title: "Offer or Search Seat",
    how_step2_desc: "A student rider posts routine commute schedule; a fellow student searches for an empty seat matching that path.",
    how_step3_num: "03",
    how_step3_title: "Confirm, Ride & Split",
    how_step3_desc: "Both students confirm, meet with helmets at the pickup point, ride safely to campus, and share fuel cost.",
    how_cta_btn: "Explore Complete Step-by-Step Guide →",

    // Launch Tenant (DIU)
    diu_badge: "Launch University Tenant",
    diu_title: "Daffodil International University (DIU)",
    diu_desc: "Varsity Chaka debuts exclusively for DIU students travelling between the Daffodil Smart City (Ashulia) main campus, Dhanmondi campus, Mirpur, Uttara, and Gazipur commuter corridors.",
    diu_btn_routes: "View DIU Campus Routes & Details",
    diu_btn_request: "Request Another University",

    // FAQ
    faq_badge: "Quick Answers",
    faq_title: "Frequently Asked Questions",
    faq_subtitle: "Everything you need to know about our student-first mobility model.",
    faq_q1: "Is Varsity Chaka a commercial ride-hailing app like Pathao or Uber?",
    faq_a1: "No. Varsity Chaka is strictly a non-commercial, university-exclusive mobility optimization and cost-sharing platform. Riders are fellow students already making the commute to campus who offer their single spare pillion seat to cover fuel costs, not commercial drivers seeking full-time income.",
    faq_q2: "Who is eligible to join and use the service?",
    faq_a2: "Only verified university students, faculty, and administrative staff with valid university email accounts (currently launching with @diu.edu.bd) and active university ID cards.",
    faq_q3: "What is the rule regarding helmets and passenger limit?",
    faq_a3: "Safety is non-negotiable. Every ride is strictly limited to 1 rider and 1 passenger (no overloading). Both the rider and the passenger must wear certified motorcycle helmets at all times during the journey.",
    faq_all_btn: "Read All Frequently Asked Questions →",

    // Final CTA
    cta_badge: "Join the Movement",
    cta_title: "Ready for Smarter Campus Commuting?",
    cta_subtitle: "Be part of the pioneer community at Daffodil International University. Connect with campus peers, share the road responsibly, and reduce your commute costs.",
    cta_btn_register: "Register with DIU Email",
    cta_btn_safety: "Review Safety Charter",

    // Footer
    footer_desc: "The verified multi-university motorcycle ride-sharing and cost-sharing platform. Built for university students to share empty seats safely, save money, and simplify daily campus commutes.",
    footer_tenant: "Launch Tenant: Daffodil International University (DIU)",
    footer_platform: "Platform",
    footer_community: "Community",
    footer_principles: "Principles",
    footer_principles_p1: "Varsity Chaka is a peer mobility optimization and cost-sharing system. It is NOT a commercial ride-hailing company.",
    footer_principles_p2: "1 Bike = 1 Verified Student Rider + 1 Verified University Passenger. Mandatory helmets required.",
    footer_copyright: "Varsity Chaka. All rights reserved."
  },

  bn: {
    // Navigation
    nav_home: "হোম",
    nav_about: "পরিচিতি",
    nav_how_it_works: "কিভাবে কাজ করে",
    nav_safety: "নিরাপত্তা",
    nav_universities: "বিশ্ববিদ্যালয়",
    nav_faq: "প্রশ্নোত্তর",
    nav_contact: "যোগাযোগ",
    nav_account: "অ্যাকাউন্ট",
    nav_admin: "অ্যাডমিন পোর্টাল",
    nav_login: "লগ ইন",
    nav_register: "অ্যাকাউন্ট খুলুন",
    nav_logout: "লগ আউট",
    nav_signed_in_as: "লগইন আছেন",
    nav_student_commuter: "শিক্ষার্থী যাত্রী",
    nav_admin_user: "অ্যাডমিনিস্ট্রেটর",
    nav_health_live: "এপিআই সচল (ডিআইইউ)",
    nav_theme_dark: "ডার্ক মোড",
    nav_theme_light: "লাইট মোড",

    // Hero Slider Slides
    slide1_badge: "নিরাপদ ক্যাম্পাস যাতায়াত",
    slide1_title: "নিরাপদ, শুধুমাত্র শিক্ষার্থীদের মোটরসাইকেল রাইড-শেয়ারিং",
    slide1_desc: "শুধুমাত্র আপনার বিশ্ববিদ্যালয়ের যাচাইকৃত সহপাঠীদের সাথে যাতায়াত করুন। ১ জন বাইকার + ১ জন শিক্ষার্থী যাত্রী, বাধ্যতামূলক হেলমেট ও নিরাপত্তা।",
    slide1_cta1: "ক্যাম্পাস নেটওয়ার্কে যুক্ত হন",
    slide1_cta2: "নিরাপত্তা নীতিমালা",

    slide2_badge: "খরচ ভাগাভাগির মডেল",
    slide2_title: "একসাথে পথচলা, তেলের খরচ ভাগাভাগি",
    slide2_desc: "খালি সিটকে কাজে লাগান। কোনো বাণিজ্যিক চার্জ ছাড়াই দৈনন্দিন যাতায়াতের খরচ বাঁচান ৬০% পর্যন্ত।",
    slide2_cta1: "সিট অফার করুন",
    slide2_cta2: "কিভাবে কাজ করে",

    slide3_badge: "প্রাতিষ্ঠানিক বিশ্বাস",
    slide3_title: "১০০% যাচাইকৃত বিশ্ববিদ্যালয় কমিউনিটি",
    slide3_desc: "শুধুমাত্র প্রাতিষ্ঠানিক ইমেইল (@diu.edu.bd) ও আইডি কার্ড দিয়ে নিবন্ধিত শিক্ষার্থীরাই সেবাটি ব্যবহার করতে পারবে। কোনো অপরিচিত বহিরাগত নয়।",
    slide3_cta1: "ক্যাম্পাস রুট দেখুন",
    slide3_cta2: "আইডি ভেরিফাই করুন",

    slide4_badge: "সাশ্রয়ী যাতায়াত",
    slide4_title: "ন্যায্য খরচ ভাগাভাগি, নেই কোনো ঝামেলা",
    slide4_desc: "পারস্পরিক জ্বালানি খরচ ভাগ করে নেওয়ার স্বচ্ছ নিয়ম। বাড়তি ভাড়া বা কমিশন নেই — সম্পূর্ণ শিক্ষার্থী বান্ধব।",
    slide4_cta1: "রুট ক্যালকুলেটর",
    slide4_cta2: "শুরু করুন",

    slide5_badge: "স্মার্ট ক্যাম্পাস মোবিলিটি",
    slide5_title: "যানজট এড়িয়ে ক্যাম্পাসে পৌঁছান সময়মতো",
    slide5_desc: "ধানমন্ডি, মিরপুর, উত্তরা থেকে ড্যাফোডিল স্মার্ট সিটি আশুলিয়া যাওয়ার ভিড় ও বাসের অপেক্ষা এড়িয়ে সহজে ক্লাসে পৌঁছান।",
    slide5_cta1: "রাইড খুঁজুন",
    slide5_cta2: "ক্যাম্পাস শিডিউল",

    // Trust Metrics
    metric_campuses: "১টি ক্যাম্পাস",
    metric_campuses_sub: "ডিআইইউ দিয়ে শুভ সূচনা",
    metric_ratio: "১ : ১ শুধুমাত্র",
    metric_ratio_sub: "১ রাইডার + ১ সহপাঠী সিট",
    metric_savings: "৫০-৬০%",
    metric_savings_sub: "যাতায়াত খরচ সাশ্রয়",

    // Why Varsity Chaka
    why_badge: "ভার্সিটি চাকা কেন?",
    why_title: "ক্যাম্পাস যাতায়াতের জন্য নিবেদিত প্ল্যাটফর্ম",
    why_subtitle: "বাণিজ্যিক রাইড-শেয়ারিং অ্যাপের মতো নয়, ভার্সিটি চাকা তৈরি হয়েছে নিয়মিত ক্যাম্পাসগামী শিক্ষার্থীদের সুবিধার্থে।",
    why_card1_title: "ন্যায্য খরচ ভাগাভাগি",
    why_card1_desc: "লাভজনক ট্যাক্সি ব্যবসা নয়। শিক্ষার্থীরা শুধুমাত্র প্রকৃত জ্বালানি খরচ ভাগাভাগি করে, যা উভয়ের জন্যই সাশ্রয়ী।",
    why_card2_title: "১০০% ক্যাম্পাস যাচাইকৃত",
    why_card2_desc: "প্রত্যেক ব্যবহারকারীকে সচল প্রাতিষ্ঠানিক ইমেইল (@diu.edu.bd) ও স্টুডেন্ট আইডি দিয়ে নিবন্ধন করতে হয়। অপরিচিত কেউ থাকবে না।",
    why_card3_title: "হাইওয়ের জ্যাম মুক্ত যাতায়াত",
    why_card3_desc: "ক্যাম্পাস বাসের দীর্ঘ লাইন ও বাসের যানজট এড়িয়ে সহজেই সকালের ক্লাস এবং পরীক্ষায় সময়মতো অংশ নিন।",
    why_card4_title: "পরিবেশবান্ধব ও সবুজ ক্যাম্পাস",
    why_card4_desc: "রাস্তায় চলমান বাইকের খালি সিট শেয়ারিংয়ের মাধ্যমে অতিরিক্ত যানবাহনের ভিড়, শব্দ ও পার্কিং সংকট হ্রাস পায়।",

    // How It Works
    how_badge: "সহজ ৩ ধাপের প্রক্রিয়া",
    how_title: "ভার্সিটি চাকা যেভাবে কাজ করে",
    how_subtitle: "ক্যাম্পাস ও আশেপাশের এলাকার শিক্ষার্থীদের মধ্যে সহজে যোগাযোগের জন্য পরিকল্পিত।",
    how_step1_num: "০১",
    how_step1_title: "ডিআইইউ অ্যাকাউন্টে যুক্ত হন",
    how_step1_desc: "শিক্ষার্থীরা তাদের নিজস্ব @diu.edu.bd ইমেইল ও স্টুডেন্ট আইডি দিয়ে সহজে সাইন আপ করবেন।",
    how_step2_num: "০২",
    how_step2_title: "সিট অফার বা অনুসন্ধান করুন",
    how_step2_desc: "রাইডার শিক্ষার্থী তার যাতায়াত সময় পোস্ট করবেন এবং যাত্রী শিক্ষার্থী একই রুটের খালি সিট বুক করবেন।",
    how_step3_num: "০৩",
    how_step3_title: "নিশ্চিত করুন, হেলমেট পরে চলুন",
    how_step3_desc: "উভয়ে নিশ্চিত হয়ে নির্ধারিত স্থান থেকে হেলমেট পরে নিরাপদে ক্যাম্পাসে পৌঁছান এবং তেলের খরচ ভাগ করে নিন।",
    how_cta_btn: "বিস্তারিত গাইডলাইন দেখুন →",

    // Launch Tenant (DIU)
    diu_badge: "প্রথম ক্যাম্পাস পার্টনার",
    diu_title: "ড্যাফোডিল ইন্টারন্যাশনাল ইউনিভার্সিটি (ডিআইইউ)",
    diu_desc: "ভার্সিটি চাকার যাত্রা শুরু হচ্ছে ডিআইইউ শিক্ষার্থীদের জন্য—ড্যাফোডিল স্মার্ট সিটি (আশুলিয়া) মূল ক্যাম্পাস, ধানমন্ডি, মিরপুর, উত্তরা ও গাজীপুর রুটে।",
    diu_btn_routes: "ডিআইইউ ক্যাম্পাস রুট ও তথ্য দেখুন",
    diu_btn_request: "অন্য বিশ্ববিদ্যালয়ের জন্য অনুরোধ করুন",

    // FAQ
    faq_badge: "সাধারণ জিজ্ঞাসা",
    faq_title: "সচরাচর জিজ্ঞাসিত প্রশ্নাবলী",
    faq_subtitle: "আমাদের শিক্ষার্থী-বান্ধব মোবিলিটি মডেল সম্পর্কে গুরুত্বপূর্ণ প্রশ্নোত্তর।",
    faq_q1: "ভার্সিটি চাকা কি পাঠাও বা উবারের মতো বাণিজ্যিক রাইড সেবা?",
    faq_a1: "না। ভার্সিটি চাকা সম্পূর্ণ অবাণিজ্যিক এবং শিক্ষার্থীদের জন্য একান্ত একটি ক্যাম্পাস মোবিলিটি ও খরচ ভাগাভাগির প্ল্যাটফর্ম। রাইডাররা হলেন সহপাঠী শিক্ষার্থী যারা এমনিতেই ক্যাম্পাসে যাচ্ছিলেন এবং তেলের খরচ ভাগ করতে খালি সিট শেয়ার করছেন।",
    faq_q2: "কারা এই প্ল্যাটফর্ম ব্যবহার করতে পারবেন?",
    faq_a2: "শুধুমাত্র সক্রিয় বিশ্ববিদ্যালয়ের শিক্ষার্থী, শিক্ষক এবং কর্মকর্তা-কর্মচারী যাদের বৈধ প্রাতিষ্ঠানিক ইমেইল (@diu.edu.bd) ও আইডি কার্ড রয়েছে।",
    faq_q3: "হেলমেট ও যাত্রী সংখ্যা সংক্রান্ত নিয়ম কি?",
    faq_a3: "নিরাপত্তা সর্বোচ্চ অগ্রাধিকার। প্রতিটি রাইডে বাধ্যতামূলকভাবে ১ জন রাইডার ও ১ জন যাত্রী থাকবে (অতিরিক্ত যাত্রী নিষিদ্ধ)। ভ্রমণের পুরো সময় উভয়কেই হেলমেট পরতে হবে।",
    faq_all_btn: "সকল প্রশ্নোত্তর বিস্তারিত পড়ুন →",

    // Final CTA
    cta_badge: "আমাদের সাথে যুক্ত হন",
    cta_title: "স্মার্ট ক্যাম্পাস যাতায়াতের জন্য আপনি প্রস্তুত?",
    cta_subtitle: "ড্যাফোডিল ইন্টারন্যাশনাল ইউনিভার্সিটির অগ্রণী প্ল্যাটফর্মে যুক্ত হন। সহপাঠীদের সাথে যাতায়াত করুন, খরচ বাঁচান এবং রাস্তা নিরাপদ রাখুন।",
    cta_btn_register: "ডিআইইউ ইমেইল দিয়ে নিবন্ধন করুন",
    cta_btn_safety: "নিরাপত্তা সনদ দেখুন",

    // Footer
    footer_desc: "যাচাইকৃত আন্তঃবিশ্ববিদ্যালয় মোটরসাইকেল রাইড-শেয়ারিং ও খরচ ভাগাভাগির প্ল্যাটফর্ম। শিক্ষার্থীদের নিরাপদ, সাশ্রয়ী ও সহজ ক্যাম্পাস যাতায়াতের জন্য নির্মিত।",
    footer_tenant: "লঞ্চ পার্টনার: ড্যাফোডিল ইন্টারন্যাশনাল ইউনিভার্সিটি (ডিআইইউ)",
    footer_platform: "প্ল্যাটফর্ম",
    footer_community: "কমিউনিটি",
    footer_principles: "নীতিমালা",
    footer_principles_p1: "ভার্সিটি চাকা শিক্ষার্থীদের গতিশীলতা ও খরচ ভাগাভাগির একটি ব্যবস্থা। এটি বাণিজ্যিক রাইড-হেইলিং প্রতিষ্ঠান নয়।",
    footer_principles_p2: "১টি বাইক = ১ জন যাচাইকৃত শিক্ষার্থী চালক + ১ জন যাচাইকৃত শিক্ষার্থী যাত্রী। হেলমেট পরিধান বাধ্যতামূলক।",
    footer_copyright: "ভার্সিটি চাকা। সর্বস্বত্ব সংরক্ষিত।"
  }
};

export function getLang() {
  const saved = localStorage.getItem(LANG_STORAGE_KEY);
  if (saved === "bn" || saved === "en") {
    return saved;
  }
  return "en";
}

export function setLang(lang) {
  const current = lang === "bn" ? "bn" : "en";
  localStorage.setItem(LANG_STORAGE_KEY, current);
  document.documentElement.setAttribute("lang", current);
  document.documentElement.setAttribute("data-lang", current);
  window.dispatchEvent(new CustomEvent("languageChanged", { detail: { lang: current } }));
  return current;
}

export function initLang() {
  const current = getLang();
  document.documentElement.setAttribute("lang", current);
  document.documentElement.setAttribute("data-lang", current);
}

export function toggleLang() {
  const current = getLang();
  const next = current === "en" ? "bn" : "en";
  return setLang(next);
}

export function t(key) {
  const lang = getLang();
  const dict = translations[lang] || translations.en;
  return dict[key] || translations.en[key] || key;
}

