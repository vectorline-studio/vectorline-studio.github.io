/**
 * =========================================================================
 * PORTFOLIO & STUDIO DATABASE (Bilingual: FA / EN)
 * -------------------------------------------------------------------------
 * راهنمای شخصی‌سازی (برای توضیحات کامل فایل MEDIA-GUIDE.md را ببینید):
 * 1. اطلاعات تماس، آیدی پیام‌رسان بله (baleUsername)، تلگرام، واتساپ و ایمیل
 *    را در بخش `profile.contact` ویرایش کنید.
 * 2. فایل‌های تصویری خود را در پوشه‌های زیر قرار دهید تا خودکار نمایش داده شوند:
 *    - لوگو: assets/img/brand/logo-dark.png (و اختیاری logo-light.png)
 *    - عکس پرسنلی: assets/img/profile/avatar.jpg
 *    - کاور پروژه: assets/img/projects/<slug>/cover.jpg
 *    - گواهینامه‌ها: assets/img/certificates/<name>.jpg
 * 3. برای افزودن پروژه جدید با گالری تصویر، ویدئوی آپارات/یوتیوب یا نمونه صوتی،
 *    فایل `admin-helper.html` را در مرورگر باز کنید و کد تولیدشده را در ابتدای
 *    آرایه `projects` قرار دهید.
 * =========================================================================
 */
window.PORTFOLIO_DATA = {
  /* ---------------- 1. Brand Assets ---------------- */
  brand: {
    logoDark: "assets/img/brand/logo-dark.png",
    logoLight: "assets/img/brand/logo-light.png",
    favicon: "assets/img/brand/favicon.png",
    fallbackLogo: "assets/img/placeholders/logo.svg"
  },

  /* ---------------- 2. Live Team Capacity Badge ---------------- */
  teamCapacity: {
    webMedia: {
      status: "available", // "available" | "busy"
      label: {
        fa: "تیم وب و رسانه: آماده پذیرش پروژه",
        en: "Web & Media Team: Open for Projects"
      }
    },
    hardware: {
      status: "available", // "available" | "busy"
      label: {
        fa: "تیم مهندسی برق: ظرفیت باز برای طراحی PCB و سخت‌افزار",
        en: "Electrical Eng. Team: Open for PCB & Hardware"
      }
    }
  },

  /* ---------------- 3. Founder & Studio Profile ---------------- */
  profile: {
    brandName: {
      fa: "استودیو سجادی",
      en: "Sajjadi Studio"
    },
    brandSubtitle: {
      fa: "راهبر فنی: سید مهدی سجادی",
      en: "Tech Lead: Seyyed Mahdi Sajjadi"
    },
    name: {
      fa: "سید مهدی سجادی",
      en: "Seyyed Mahdi Sajjadi"
    },
    monogram: {
      fa: "س.م.س",
      en: "SMS"
    },
    avatar: "assets/img/profile/avatar.jpg",
    fallbackAvatar: "assets/img/placeholders/avatar.svg",
    heroVisual: "assets/img/profile/hero-visual.jpg",
    fallbackHeroVisual: "assets/img/placeholders/hero-visual.svg",
    iutBadge: {
      fa: "مهندسی برق • دانشگاه صنعتی اصفهان (IUT)",
      en: "Electrical Engineering • IUT"
    },
    availability: {
      fa: "آماده پذیرش پروژه و همکاری",
      en: "Available for Projects & Collaboration"
    },
    location: {
      fa: "اصفهان، ایران (امکان همکاری حضوری و ریموت سراسری)",
      en: "Isfahan, Iran (On-site & Remote Worldwide)"
    },
    locationShort: {
      fa: "اصفهان، ایران • حضوری و ریموت سراسری",
      en: "Isfahan, Iran • On-site & Remote"
    },
    headline: {
      fa: "مهندس برق، توسعه‌دهنده وب و هوش مصنوعی، طراح گرافیک و تدوینگر | راهبر تیم‌های فنی و رسانه‌ای",
      en: "Electrical Engineer, Web & AI Developer, Graphic Designer & Video Editor | Lead of Technical & Media Teams"
    },
    heroTitleHtml: {
      fa: "از طراحی <span class='grad-text'>مدار و کد</span> تا روایت بصری برند شما",
      en: "From <span class='grad-text'>Circuit &amp; Code</span> to Your Brand’s Visual Story"
    },
    heroLead: {
      fa: "استودیوی ترکیبی مهندسی و خلاقیت به راهبری سید مهدی سجادی. ما با تکیه بر دو تیم اجرایی تخصصی، پروژه‌های سخت‌افزار و الکترونیک، وب‌سایت و نرم‌افزارهای مبتنی بر هوش مصنوعی، و تولید محتوای رسانه‌ای را یکپارچه از ایده تا تحویل نهایی اجرا می‌کنیم.",
      en: "A hybrid engineering and creative studio led by Seyyed Mahdi Sajjadi. Backed by two dedicated execution teams, we deliver hardware & electronics, AI-accelerated web/software, and high-impact visual media — seamlessly from concept to launch."
    },
    typingRoles: {
      fa: [
        "مهندس برق و طراح سخت‌افزار",
        "توسعه‌دهنده وب و هوش مصنوعی",
        "تدوینگر و طراح گرافیک",
        "راهبر دو تیم تخصصی فنی و رسانه‌ای"
      ],
      en: [
        "Electrical Engineer & Hardware Designer",
        "Full-Stack Web & AI Developer",
        "Video Editor & Graphic Designer",
        "Leader of Dual Tech & Media Teams"
      ]
    },
    bio: {
      fa: "سید مهدی سجادی، دانشجوی کارشناسی مهندسی برق در دانشگاه صنعتی اصفهان (IUT)، متخصصی چندرشته‌ای در تلاقی مهندسی سخت‌افزار، توسعه سریع نرم‌افزار و وب با کمک هوش مصنوعی، و تولید محتوای بصری است. تسلط هم‌زمان بر طراحی مدار و بردهای PCB، برنامه‌نویسی سیستم‌های نهفته و وب، و هنر گرافیک و تدوین ویدئو به او امکان می‌دهد پروژه‌های پیچیده را با دیدی یکپارچه مدیریت کند. او امروز دو تیم اجرایی مجزا — تیم وب، رسانه و تولید دیجیتال و تیم مهندسی برق و سخت‌افزار — را راهبری می‌کند تا کسب‌وکارها و استارت‌آپ‌ها بدون درگیری با چندین پیمانکار پراکنده، به خروجی دقیق، زیبا و قابل اتکا برسند.",
      en: "Seyyed Mahdi Sajjadi is an Electrical Engineering undergraduate at Isfahan University of Technology (IUT) and a multidisciplinary builder operating at the intersection of hardware engineering, rapid AI-assisted web/software development, and visual media production. Combining PCB & embedded systems design, full-stack web engineering, and creative direction across graphic design and video editing, he leads two specialized execution teams — Web/Media Production and Electrical Engineering/Hardware — helping startups and businesses ship cohesive, reliable products without juggling fragmented vendors."
    },
    facts: [
      {
        label: { fa: "دانشگاه", en: "University" },
        value: { fa: "صنعتی اصفهان (IUT)", en: "IUT (Isfahan)" }
      },
      {
        label: { fa: "ساختار اجرایی", en: "Execution Model" },
        value: { fa: "۲ تیم تخصصی مجزا", en: "2 Dedicated Teams" }
      },
      {
        label: { fa: "شیوه همکاری", en: "Collaboration" },
        value: { fa: "حضوری و ریموت", en: "On-site & Remote" }
      },
      {
        label: { fa: "زبان‌ها", en: "Languages" },
        value: { fa: "فارسی و انگلیسی", en: "Persian & English" }
      }
    ],
    // اطلاعات تماس واقعی خود را اینجا قرار دهید
    contact: {
      email: "contact@sajjadi-studio.ir",
      phoneDisplay: "+98 900 000 0000",
      whatsappNumber: "989000000000", // بدون + و صفر ابتدایی
      baleUsername: "mahdi_sajjadi",   // آیدی پیام‌رسان بله (بدون @) -> https://ble.ir/mahdi_sajjadi
      telegramUsername: "mahdi_sajjadi", // آیدی تلگرام (بدون @)
      github: "https://github.com/",
      linkedin: "https://linkedin.com/",
      driveShowcase: "https://drive.google.com/",
      website: "https://omniliveq.ir/",
      responseTime: {
        fa: "پاسخگویی معمولاً زیر ۶ ساعت کاری",
        en: "Typical reply within 6 business hours"
      }
    }
  },

  /* ---------------- 4. Hero Bento Metrics ---------------- */
  metrics: [
    {
      value: { fa: "۳", en: "3" },
      tone: "cyan",
      title: { fa: "دپارتمان تخصصی", en: "Core Departments" },
      desc: {
        fa: "سخت‌افزار و برق، وب و هوش مصنوعی، رسانه و گرافیک",
        en: "Hardware & EE, Web & AI, Media & Graphic Design"
      }
    },
    {
      value: { fa: "۲", en: "2" },
      tone: "violet",
      title: { fa: "تیم اجرایی مجزا", en: "Dedicated Teams" },
      desc: {
        fa: "هم‌افزایی مهندسی دقیق و تولید محتوای خلاقانه",
        en: "Precision engineering paired with creative production"
      }
    },
    {
      value: { fa: "A–Z", en: "A–Z" },
      tone: "grad",
      title: { fa: "پشتیبانی کامل از ایده تا اجرا", en: "End-to-End Delivery" },
      desc: {
        fa: "نیازسنجی، طراحی، نمونه‌سازی، تست، تحویل و آموزش",
        en: "Discovery, design, prototyping, QA, launch & support"
      }
    }
  ],

  /* ---------------- 5. Three Core Departments ---------------- */
  departments: [
    {
      id: "hardware",
      index: "01",
      tone: "cyan",
      icon: "cpu",
      serviceKey: "hardware",
      title: {
        fa: "مهندسی برق و سخت‌افزار",
        en: "Electrical Engineering & Hardware"
      },
      desc: {
        fa: "طراحی مهندسی مدار، بردهای چندلایه و سیستم‌های نهفته با تمرکز بر پایداری، استانداردهای ساخت و قابلیت تست صنعتی.",
        en: "Engineering-grade circuit design, multi-layer PCBs, and embedded systems built for reliability, manufacturability, and clean bring-up."
      },
      items: {
        fa: [
          "طراحی شماتیک و برد مدار چاپی (PCB) با Altium Designer",
          "برنامه‌نویسی میکروکنترلرهای STM32 و ARM (C/C++)",
          "طراحی مدارهای منطقی با FPGA و Verilog (Xilinx Vivado)",
          "شبیه‌سازی و تحلیل مدار در Proteus و OrCAD",
          "راه‌اندازی برد (Bring-up)، عیب‌یابی و اتصال سنسورها"
        ],
        en: [
          "Schematic capture & PCB layout in Altium Designer",
          "STM32 & ARM microcontroller firmware (C/C++)",
          "Digital logic design with FPGA & Verilog (Xilinx Vivado)",
          "Circuit simulation & analysis (Proteus, OrCAD)",
          "Board bring-up, troubleshooting & sensor integration"
        ]
      },
      tools: ["Altium Designer", "STM32", "FPGA/Verilog", "Vivado", "Proteus", "OrCAD"]
    },
    {
      id: "web",
      index: "02",
      tone: "dual",
      icon: "code",
      serviceKey: "web",
      title: {
        fa: "توسعه وب، نرم‌افزار و هوش مصنوعی",
        en: "Web Development, Software & AI"
      },
      desc: {
        fa: "طراحی و پیاده‌سازی سریع و اصولی وب‌سایت‌ها، وب‌اپلیکیشن‌ها و ابزارهای هوشمند با بهره‌گیری از گردش‌کارهای مدرن AI.",
        en: "Fast, resilient websites, web apps, and intelligent automation tools engineered with modern codebases and AI-assisted workflows."
      },
      items: {
        fa: [
          "توسعه وب اختصاصی و سریع با کمک هوش مصنوعی (AI-Assisted)",
          "طراحی، سفارشی‌سازی و پشتیبانی سایت‌های وردپرسی",
          "برنامه‌نویسی کاربردی و الگوریتمی با Python و C/C++",
          "ساخت ربات‌ها، اسکریپت‌های اتوماسیون و وب‌اپلیکیشن‌ها",
          "سئو تکنیکال، بهینه‌سازی سرعت و نگهداری مستمر"
        ],
        en: [
          "Custom & rapid AI-assisted web development",
          "WordPress design, customization & ongoing support",
          "Python & C/C++ software and algorithmic programming",
          "Automation bots, utilities & interactive web apps",
          "Technical SEO, performance tuning & maintenance"
        ]
      },
      tools: ["HTML/CSS/JS", "Python", "C/C++", "WordPress", "Django", "AI Coding"]
    },
    {
      id: "media",
      index: "03",
      tone: "violet",
      icon: "film",
      serviceKey: "video",
      title: {
        fa: "رسانه، گرافیک و تولید ویدئو",
        en: "Media, Graphic Design & Video Production"
      },
      desc: {
        fa: "خلق هویت بصری متمایز، فیلمبرداری و تدوین حرفه‌ای برای تبدیل پیام برند شما به محتوایی ماندگار و پربازده.",
        en: "Distinctive brand identities, commercial filming, and sharp post-production crafted to turn your message into memorable visual stories."
      },
      items: {
        fa: [
          "تدوین حرفه‌ای ویدئو و تیزر تبلیغاتی (Adobe Premiere Pro)",
          "طراحی موشن‌گرافیک و جلوه‌های بصری (Adobe After Effects)",
          "طراحی گرافیک، لوگو و هویت بصری یکپارچه برند",
          "طراحی کاتالوگ، پوستر و بنرهای کمپین (Adobe Photoshop)",
          "فیلمبرداری تبلیغاتی و مدیریت (ادمین) شبکه‌های اجتماعی"
        ],
        en: [
          "Commercial & narrative video editing (Adobe Premiere Pro)",
          "Motion graphics & visual effects (Adobe After Effects)",
          "Graphic design, logo & cohesive brand identity",
          "Catalogs, posters & campaign visuals (Adobe Photoshop)",
          "Commercial filming & social media administration"
        ]
      },
      tools: ["Premiere Pro", "After Effects", "Photoshop", "Branding", "Motion", "Filming"]
    }
  ],

  /* ---------------- 6. Dual-Team Structure & Workflow ---------------- */
  teams: [
    {
      id: "teamA",
      code: "TEAM A",
      tone: "violet",
      image: "assets/img/teams/team-media.jpg",
      fallbackImage: "assets/img/placeholders/team-media.svg",
      imageAlt: {
        fa: "تیم وب، رسانه و تولید دیجیتال در استودیو",
        en: "Web, Media and Digital Production Team studio setup"
      },
      title: {
        fa: "تیم طراحی وب، فیلمبرداری، تدوین و رسانه",
        en: "Web Design, Filming, Video Editing & Social Media Team"
      },
      desc: {
        fa: "تیمی چابک برای حضور قدرتمند برندها در فضای دیجیتال؛ از ساخت وب‌سایت و هویت بصری تا ضبط میدانی، تدوین، موشن‌گرافیک و مدیریت تقویم محتوایی شبکه‌های اجتماعی.",
        en: "An agile digital production squad built for complete brand presence — from web design and visual identity to on-location filming, editing, motion graphics, and ongoing social media management."
      },
      roles: {
        fa: ["طراحی وب و UI", "فیلمبرداری تبلیغاتی", "تدوین و اصلاح رنگ", "موشن‌گرافیک", "طراحی گرافیک و لوگو", "ادمین شبکه اجتماعی"],
        en: ["Web & UI Design", "Commercial Filming", "Editing & Color", "Motion Graphics", "Graphic & Logo Design", "Social Media Admin"]
      }
    },
    {
      id: "teamB",
      code: "TEAM B",
      tone: "cyan",
      image: "assets/img/teams/team-hardware.jpg",
      fallbackImage: "assets/img/placeholders/team-hardware.svg",
      imageAlt: {
        fa: "نمای نزدیک برد مدار چاپی و قطعات الکترونیکی تیم سخت‌افزار",
        en: "Close-up of PCB and electronic components from Hardware Team"
      },
      title: {
        fa: "تیم مهندسی برق، طراحی PCB و سخت‌افزار",
        en: "Electrical Engineering, PCB & Hardware Design Team"
      },
      desc: {
        fa: "متشکل از نیروهای مستعد مهندسی برق با تمرکز بر تبدیل ایده‌های فنی به نمونه اولیه واقعی؛ شامل طراحی مدار، شبیه‌سازی، روتینگ PCB، کدنویسی میکروکنترلر/FPGA و تست نهایی.",
        en: "Focused electrical engineering specialists turning technical specs into working hardware — covering circuit design, simulation, PCB routing, STM32/FPGA firmware, and benchtop validation."
      },
      roles: {
        fa: ["طراحی شماتیک و PCB", "سیستم‌های نهفته STM32", "FPGA و Verilog", "شبیه‌سازی مدار", "نمونه‌سازی و مونتاژ", "تست و عیب‌یابی"],
        en: ["Schematic & PCB", "STM32 Embedded", "FPGA & Verilog", "Circuit Simulation", "Prototyping", "Bring-up & QA"]
      }
    }
  ],

  workflow: [
    {
      num: { fa: "۰۱", en: "01" },
      title: { fa: "نیازسنجی و مشاوره تخصصی", en: "Discovery & Technical Consulting" },
      desc: {
        fa: "بررسی دقیق هدف پروژه، محدودیت‌های فنی/بودجه، مخاطب هدف و تدوین پروپوزال شفاف و زمان‌بندی‌شده.",
        en: "Deep-dive into goals, technical & budget constraints, target audience, and a clear scoped proposal with milestones."
      }
    },
    {
      num: { fa: "۰۲", en: "02" },
      title: { fa: "معماری، پروتوتایپ یا استوری‌بورد", en: "Architecture, Prototype & Storyboard" },
      desc: {
        fa: "ترسیم شماتیک و بلوک‌دیاگرام، وایرفریم رابط کاربری یا سناریو و استوری‌بورد برای تأیید پیش از اجرا.",
        en: "Schematics and block diagrams, UI wireframes, or creative storyboards reviewed and approved before build."
      }
    },
    {
      num: { fa: "۰۳", en: "03" },
      title: { fa: "توسعه، تولید و تست دقیق", en: "Development, Production & QA" },
      desc: {
        fa: "اجرای موازی توسط تیم تخصصی، گزارش پیشرفت مرحله‌ای، شبیه‌سازی/تست سخت‌افزار، بازبینی کد و کنترل کیفیت بصری.",
        en: "Focused execution by the assigned team, iterative demos, hardware/code testing, and strict visual quality control."
      }
    },
    {
      num: { fa: "۰۴", en: "04" },
      title: { fa: "تحویل نهایی، آموزش و پشتیبانی", en: "Final Delivery, Handover & Support" },
      desc: {
        fa: "ارائه مستندات کامل، فایل‌های خروجی استاندارد (Gerber/سورس/پروژه)، آموزش کارفرما و پشتیبانی پس از تحویل.",
        en: "Complete documentation, clean source/Gerber deliverables, client onboarding walkthrough, and post-launch support."
      }
    }
  ],

  /* ---------------- 7. Work Experience & Education ---------------- */
  timeline: [
    {
      type: "edu",
      typeLabel: { fa: "تحصیلات", en: "Education" },
      date: { fa: "۱۴۰۳ تاکنون", en: "2024 – Present" },
      title: { fa: "کارشناسی مهندسی برق", en: "B.Sc. in Electrical Engineering" },
      org: {
        fa: "دانشگاه صنعتی اصفهان (IUT)",
        en: "Isfahan University of Technology (IUT)"
      },
      bullets: {
        fa: [
          "تمرکز بر الکترونیک، مدارهای منطقی، طراحی PCB، میکروکنترلرهای ARM/STM32 و FPGA/Verilog.",
          "پیوند دانش آکادمیک مهندسی برق با توسعه نرم‌افزار، هوش مصنوعی و پروژه‌های عملی تیمی."
        ],
        en: [
          "Focusing on electronics, digital logic, PCB design, ARM/STM32 microcontrollers, and FPGA/Verilog.",
          "Bridging academic electrical engineering rigor with software, AI, and hands-on team projects."
        ]
      }
    },
    {
      type: "work",
      typeLabel: { fa: "سابقه شغلی", en: "Experience" },
      date: { fa: "شهریور ۱۴۰۴ تا آبان ۱۴۰۴", en: "Aug 2025 – Oct 2025" },
      title: { fa: "طراح سایت", en: "Web Designer" },
      org: {
        fa: "شرکت فرارایش (Aria Dara Pars)",
        en: "Fararayesh Co. (Aria Dara Pars)"
      },
      bullets: {
        fa: [
          "طراحی و پیاده‌سازی صفحات وب شرکتی با رویکرد واکنش‌گرا و تمرکز بر تجربه کاربری (UI/UX).",
          "بهینه‌سازی ساختار بصری، سرعت بارگذاری و هماهنگی کامل با هویت سازمانی شرکت."
        ],
        en: [
          "Designed and implemented responsive corporate web pages focused on crisp UI/UX and conversion.",
          "Refined visual hierarchy, loading performance, and alignment with the company’s brand identity."
        ]
      }
    },
    {
      type: "org",
      typeLabel: { fa: "فعالیت علمی و اجرایی", en: "Academic & Org" },
      date: { fa: "۱۴۰۳ – ۱۴۰۴", en: "2024 – 2025" },
      title: { fa: "همکاری فنی و اجرایی", en: "Technical & Executive Contributor" },
      org: {
        fa: "شاخه دانشجویی IEEE دانشگاه صنعتی اصفهان",
        en: "IUT IEEE Student Branch"
      },
      bullets: {
        fa: [
          "مشارکت در هماهنگی فنی، امور اجرایی و تولید محتوای تخصصی رویدادهای دانشجویی مهندسی برق.",
          "همکاری تیمی با دانشجویان و پژوهشگران در کارگاه‌ها و برنامه‌های ترویجی فناوری."
        ],
        en: [
          "Contributed to technical coordination, operations, and visual/digital content for engineering events.",
          "Collaborated with peers and researchers across student workshops and technology initiatives."
        ]
      }
    },
    {
      type: "work",
      typeLabel: { fa: "سابقه شغلی", en: "Experience" },
      date: { fa: "خرداد ۱۴۰۲ تا اسفند ۱۴۰۲", en: "May 2023 – Feb 2024" },
      title: { fa: "طراح گرافیک و برنامه‌نویس سایت", en: "Graphic Designer & Web Developer" },
      org: {
        fa: "استارت‌آپ (همکاری پروژه‌ای / تیمی)",
        en: "Startup (Product & Creative Team)"
      },
      bullets: {
        fa: [
          "توسعه و بروزرسانی وب‌سایت محصول و پیاده‌سازی صفحات فرود (Landing Pages) واکنش‌گرا.",
          "طراحی اقلام گرافیکی، هویت بصری، بنرهای تبلیغاتی و پشتیبانی از تولید محتوای دیجیتال."
        ],
        en: [
          "Built and maintained the startup website and responsive marketing landing pages.",
          "Crafted visual identity assets, promotional graphics, and digital campaign collateral."
        ]
      }
    }
  ],

  /* ---------------- 8. Certifications & Achievements ---------------- */
  certifications: [
    {
      id: "qbronze172",
      code: "QBronze172 • Qiskit",
      image: "assets/img/certificates/qbronze172.jpg",
      fallbackImage: "assets/img/placeholders/cert-qbronze172.svg",
      title: {
        fa: "گواهی دوره برنامه‌نویسی و محاسبات کوانتومی QBronze172",
        en: "QBronze172 Quantum Computing & Programming Certificate"
      },
      issuer: {
        fa: "QIran / QWorld / خانه فیزیک اصفهان — پیاده‌سازی الگوریتم‌های کوانتومی با Qiskit و Python",
        en: "QIran / QWorld / Isfahan House of Physics — Quantum algorithms with Qiskit & Python"
      }
    },
    {
      id: "qprep20",
      code: "QPrep20 • Python",
      image: "assets/img/certificates/qprep20.jpg",
      fallbackImage: "assets/img/placeholders/cert-qprep20.svg",
      title: {
        fa: "گواهی دوره مقدماتی QPrep20 (پیش‌نیاز محاسبات کوانتومی)",
        en: "QPrep20 Preparatory Certificate for Quantum Computing"
      },
      issuer: {
        fa: "مبانی جبر خطی، اعداد مختلط و برنامه‌نویسی پایتون ویژه محاسبات کوانتومی",
        en: "Linear algebra foundations, complex numbers, and Python for quantum computing"
      }
    },
    {
      id: "quera",
      code: "Quera • C++ / Python",
      image: "assets/img/certificates/quera.jpg",
      fallbackImage: "assets/img/placeholders/cert-quera.svg",
      title: {
        fa: "پروژه‌های الگوریتمی و برنامه‌نویسی ساختاریافته در کوئرا",
        en: "Algorithmic & Structured Programming Projects on Quera"
      },
      issuer: {
        fa: "حل مسائل الگوریتمی، ساختمان داده و توسعه کد تمیز با C++ و Python",
        en: "Algorithmic problem solving, data structures, and clean modular coding in C++ & Python"
      }
    }
  ],

  /* ---------------- 9. Categorized Skills Matrix ---------------- */
  skills: [
    {
      id: "hw",
      icon: "cpu",
      tone: "cyan",
      title: { fa: "سخت‌افزار و مهندسی برق", en: "Hardware & Engineering" },
      subtitle: { fa: "طراحی مدار، PCB و سیستم‌های نهفته", en: "Circuits, PCB & embedded systems" },
      items: [
        { name: "Altium Designer", level: "advanced" },
        { name: "PCB Design", level: "advanced" },
        { name: "STM32", level: "intermediate" },
        { name: "ARM", level: "intermediate" },
        { name: "FPGA / Verilog", level: "intermediate" },
        { name: "Xilinx Vivado", level: "intermediate" },
        { name: "Proteus", level: "advanced" },
        { name: "OrCAD", level: "intermediate" },
        { name: "MATLAB", level: "intermediate" }
      ]
    },
    {
      id: "sw",
      icon: "code",
      tone: "dual",
      title: { fa: "نرم‌افزار، وب و هوش مصنوعی", en: "Software, Web & AI" },
      subtitle: { fa: "توسعه فول‌استک، اسکریپت‌نویسی و AI", en: "Web engineering, scripting & AI" },
      items: [
        { name: "HTML / CSS / JS", level: "advanced" },
        { name: "AI-Assisted Coding", level: "advanced" },
        { name: "WordPress", level: "advanced" },
        { name: "Python", level: "advanced" },
        { name: "C / C++", level: "intermediate" },
        { name: "Git", level: "intermediate" },
        { name: "Django", level: "familiar" }
      ]
    },
    {
      id: "media",
      icon: "film",
      tone: "violet",
      title: { fa: "رسانه، تدوین و طراحی گرافیک", en: "Media, Video & Design" },
      subtitle: { fa: "تولید محتوای بصری و هویت برند", en: "Visual production & brand identity" },
      items: [
        { name: "Adobe Premiere Pro", level: "advanced" },
        { name: "Adobe Photoshop", level: "advanced" },
        { name: "Adobe After Effects", level: "intermediate" },
        { name: "Brand Identity & Logo", level: "advanced" },
        { name: "Motion Graphics", level: "intermediate" }
      ]
    },
    {
      id: "office",
      icon: "file",
      tone: "cyan",
      title: { fa: "آکادمیک، مستندسازی و اداری", en: "Office & Academic" },
      subtitle: { fa: "نگارش فنی، ارائه و مدیریت پروژه", en: "Technical writing & documentation" },
      items: [
        { name: "LaTeX", level: "intermediate" },
        { name: "MS Office", level: "advanced" },
        { name: "Qiskit", level: "familiar" },
        { name: "Technical Docs", level: "advanced" }
      ]
    }
  ],

  /* ---------------- 10. Portfolio Projects (Rich Media Schema) ---------------- */
  projects: [
    {
      id: "omniliveq",
      category: "web",
      featured: true,
      year: { fa: "۱۴۰۴", en: "2025" },
      coverImage: "assets/img/projects/omniliveq/cover.jpg",
      fallbackImage: "assets/img/placeholders/project-omniliveq.svg",
      gallery: [
        // مثال افزودن تصاویر بیشتر در مودال پروژه:
        // { src: "assets/img/projects/omniliveq/shot-1.jpg", caption: { fa: "نمای صفحه اصلی", en: "Homepage UI" } }
      ],
      videos: [
        // مثال افزودن ویدئوی آپارات / یوتیوب / MP4:
        // { url: "https://www.aparat.com/v/EXAMPLE", title: { fa: "ویدئو معرفی وب‌سایت OmniLiveQ", en: "OmniLiveQ Walkthrough" } }
      ],
      audio: null,
      codeOrSchematic: null,
      liveUrl: "https://omniliveq.ir/",
      driveUrl: "",
      liveLabel: { fa: "مشاهده omniliveq.ir", en: "Visit omniliveq.ir" },
      serviceKey: "web",
      title: {
        fa: "وب‌سایت OmniLiveQ",
        en: "OmniLiveQ Website"
      },
      summary: {
        fa: "طراحی و پیاده‌سازی وب‌سایت مدرن و واکنش‌گرا برای پلتفرم OmniLiveQ با تمرکز بر سرعت، خوانایی بالا و تجربه کاربری روان.",
        en: "Design and development of a sleek, responsive website for OmniLiveQ focused on speed, clarity, and effortless user experience."
      },
      problem: {
        fa: "نیاز به یک حضور آنلاین حرفه‌ای، سریع و ساختاریافته که پیام و خدمات پلتفرم را به شکلی شفاف و قابل اعتماد در موبایل و دسکتاپ به مخاطبان ارائه دهد.",
        en: "The platform needed a credible, fast, and cleanly structured web presence capable of communicating its value proposition clearly across mobile and desktop devices."
      },
      solution: {
        fa: "طراحی معماری اطلاعات مینیمال، پیاده‌سازی رابط کاربری کاملاً واکنش‌گرا، بهینه‌سازی سئو تکنیکال و زمان بارگذاری، و استقرار پایدار روی دامنه اصلی omniliveq.ir.",
        en: "Crafted a minimal information architecture, built a fully responsive front-end interface, optimized technical SEO and asset loading, and deployed smoothly on omniliveq.ir."
      },
      deliverables: {
        fa: ["طراحی رابط کاربری واکنش‌گرا (موبایل و دسکتاپ)", "پیاده‌سازی و استقرار زنده روی دامنه اصلی", "بهینه‌سازی سرعت، سئو تکنیکال و ساختار محتوا", "پشتیبانی و بروزرسانی پس از انتشار"],
        en: ["Responsive UI across mobile & desktop", "Production build & live deployment", "Speed & technical SEO optimization", "Post-launch maintenance & updates"]
      },
      role: {
        fa: "طراح و توسعه‌دهنده وب (راهبر فنی)",
        en: "Lead Web Designer & Developer"
      },
      team: {
        fa: "تیم وب، رسانه و تولید دیجیتال",
        en: "Web, Media & Digital Production Team"
      },
      tools: ["HTML/CSS/JS", "UI/UX", "SEO", "AI-Assisted", "Responsive"]
    },
    {
      id: "drive-media",
      category: "media",
      featured: true,
      year: { fa: "۱۴۰۲–۱۴۰۴", en: "2023–2025" },
      coverImage: "assets/img/projects/drive-media/cover.jpg",
      fallbackImage: "assets/img/placeholders/project-drive-media.svg",
      gallery: [],
      videos: [
        // مثال: { url: "https://www.aparat.com/v/EXAMPLE", title: { fa: "شوریل تدوین و موشن‌گرافیک", en: "Video Editing & Motion Showreel" } }
      ],
      // مثال نمونه صوتی (نریشن / تدوین صدا):
      // audio: { src: "assets/audio/voiceover-sample.mp3", title: { fa: "نمونه نریشن و میکس صدای تیزر", en: "Commercial Voiceover & Sound Mix Sample" } },
      audio: null,
      codeOrSchematic: null,
      liveUrl: "",
      driveUrl: "https://drive.google.com/", // لینک پوشه واقعی Google Drive خود را جایگزین کنید
      liveLabel: { fa: "مشاهده پوشه Drive", en: "Open Drive Folder" },
      serviceKey: "graphic",
      title: {
        fa: "آرشیو جامع نمونه کارهای گرافیک، تدوین و طراحی",
        en: "Comprehensive Graphic, Editing & Design Archive"
      },
      summary: {
        fa: "مجموعه‌ای منتخب از پوسترها، لوگوها، کاتالوگ‌ها، تیزرهای ویدئویی و موشن‌گرافیک‌های اجراشده در قالب پوشه Google Drive.",
        en: "A curated Google Drive showcase featuring selected posters, logos, catalogs, edited video reels, and motion graphics pieces."
      },
      problem: {
        fa: "کارفرمایان حوزه رسانه و برندینگ نیاز به مشاهده سریع و یکجای کیفیت واقعی خروجی‌های گرافیکی و ویدئویی با وضوح اصلی دارند.",
        en: "Media and branding clients need fast, full-resolution access to diverse graphic and video deliverables in one organized repository."
      },
      solution: {
        fa: "گردآوری و دسته‌بندی منظم بهترین آثار طراحی گرافیک، هویت بصری، تدوین ویدئو و موشن‌گرافیک در یک آرشیو ابری قابل دسترسی و همواره به‌روز.",
        en: "Curated and categorized flagship graphic design, brand identity, video editing, and motion graphics works into an always-updated cloud showcase."
      },
      deliverables: {
        fa: ["پوسترها، بنرها و کاورهای شبکه‌های اجتماعی", "نمونه‌های لوگو، هویت بصری و کاتالوگ", "تیزرهای تبلیغاتی، تدوین ویدئو و ریلز", "پروژه‌های موشن‌گرافیک و تایپوگرافی متحرک"],
        en: ["Posters, banners & social media covers", "Logos, brand identity & catalogs", "Commercial teasers, edits & reels", "Motion graphics & kinetic typography"]
      },
      role: {
        fa: "طراح گرافیک، تدوینگر و مدیر هنری",
        en: "Graphic Designer, Video Editor & Art Director"
      },
      team: {
        fa: "تیم وب، رسانه و تولید دیجیتال",
        en: "Web, Media & Digital Production Team"
      },
      tools: ["Photoshop", "Premiere Pro", "After Effects", "Branding", "Google Drive"]
    },
    {
      id: "stm32-pcb",
      category: "hardware",
      featured: true,
      year: { fa: "۱۴۰۴", en: "2025" },
      coverImage: "assets/img/projects/stm32-pcb/cover.jpg",
      fallbackImage: "assets/img/placeholders/project-stm32-pcb.svg",
      gallery: [
        // { src: "assets/img/projects/stm32-pcb/schematic.jpg", caption: { fa: "شماتیک مدار در Altium", en: "Altium Circuit Schematic" } }
      ],
      videos: [],
      audio: null,
      codeOrSchematic: {
        title: { fa: "قطعه کد فرم‌ور STM32 (قرائت سنسور با ADC + DMA)", en: "STM32 HAL Firmware Snippet (ADC + DMA Sensor Acquisition)" },
        language: "C / STM32 HAL",
        image: "",
        fallback: "",
        code: `/* STM32F4 Multi-Channel Sensor Acquisition (DMA Circular Buffer) */
#define SENSOR_CHANNELS 4U
volatile uint16_t adc_dma_buf[SENSOR_CHANNELS];

void Sensor_Acquisition_Init(ADC_HandleTypeDef *hadc) {
    HAL_ADC_Start_DMA(hadc, (uint32_t *)adc_dma_buf, SENSOR_CHANNELS);
}

float Sensor_ReadVoltage_mV(uint8_t ch) {
    if (ch >= SENSOR_CHANNELS) return 0.0f;
    return ((float)adc_dma_buf[ch] * 3300.0f) / 4095.0f;
}`
      },
      liveUrl: "",
      driveUrl: "",
      liveLabel: { fa: "درخواست مستندات فنی", en: "Request Spec Sheet" },
      serviceKey: "hardware",
      title: {
        fa: "طراحی برد PCB و سیستم کنترل میکروکنترلری (STM32)",
        en: "STM32 Microcontroller Control Board & PCB Design"
      },
      summary: {
        fa: "گردش‌کار کامل از طراحی شماتیک و انتخاب قطعات تا روتینگ PCB در Altium Designer و راه‌اندازی واحد کنترل مبتنی بر STM32.",
        en: "End-to-end schematic-to-PCB workflow in Altium Designer paired with STM32 firmware bring-up and sensor interfacing."
      },
      problem: {
        fa: "پیاده‌سازی یک برد کنترلی جمع‌وجور، کم‌نویز و قابل اطمینان با قابلیت اتصال چندین سنسور و رابط ارتباطی برای نمونه‌سازی مهندسی.",
        en: "Engineering a compact, low-noise, reliable control board supporting multiple sensor inputs and communication buses for prototyping."
      },
      solution: {
        fa: "طراحی شماتیک ماژولار، مدیریت تغذیه و زمین‌کشی اصولی، روتینگ دقیق برد در Altium Designer، تولید فایل‌های ساخت (Gerber/BOM) و تست فرم‌ور C/C++ روی STM32.",
        en: "Designed modular schematics, clean power regulation and grounding, routed the PCB in Altium Designer, exported Gerber/BOM fabrication packages, and validated C/C++ firmware on STM32."
      },
      deliverables: {
        fa: ["شماتیک مهندسی و لیست قطعات (BOM)", "فایل‌های روتینگ و خروجی ساخت (Gerber & Drill)", "نمای سه‌بعدی برد برای جانمایی مکانیکی", "فرم‌ور اولیه STM32 و مستندات تست"],
        en: ["Engineering schematics & BOM", "PCB layout & Gerber/Drill outputs", "3D board assembly preview", "Initial STM32 firmware & test notes"]
      },
      role: {
        fa: "طراح سخت‌افزار و راهبر تیم فنی",
        en: "Hardware Designer & Technical Lead"
      },
      team: {
        fa: "تیم مهندسی برق و سخت‌افزار",
        en: "Electrical Engineering & Hardware Team"
      },
      tools: ["Altium Designer", "STM32", "ARM", "C/C++", "PCB Design"]
    },
    {
      id: "fararayesh",
      category: "web",
      featured: false,
      year: { fa: "۱۴۰۴", en: "2025" },
      coverImage: "assets/img/projects/fararayesh/cover.jpg",
      fallbackImage: "assets/img/placeholders/project-fararayesh.svg",
      gallery: [],
      videos: [],
      audio: null,
      codeOrSchematic: null,
      liveUrl: "",
      driveUrl: "",
      liveLabel: { fa: "پروژه سازمانی", en: "Corporate Project" },
      serviceKey: "web",
      title: {
        fa: "طراحی وب‌سایت شرکتی و بهینه‌سازی رابط کاربری (فرارایش)",
        en: "Corporate Website & UI Optimization (Fararayesh)"
      },
      summary: {
        fa: "بازطراحی و بهبود تجربه کاربری صفحات وب شرکت فرارایش (Aria Dara Pars) با هدف افزایش خوانایی، اعتمادپذیری و نرخ تعامل.",
        en: "Corporate web design and UI refinement for Fararayesh (Aria Dara Pars), elevating clarity, visual trust, and user engagement."
      },
      problem: {
        fa: "نیاز به یکپارچه‌سازی ظاهر صفحات، بهبود نمایش در دستگاه‌های موبایل و ارائه دقیق‌تر خدمات شرکت به مشتریان سازمانی.",
        en: "Needed cohesive page styling, stronger mobile responsiveness, and clearer presentation of corporate services for B2B visitors."
      },
      solution: {
        fa: "تدوین سیستم بصری منظم، بازچینی بخش‌های کلیدی صفحات، بهینه‌سازی تایپوگرافی فارسی و بهبود سرعت بارگذاری برای تجربه کاربری بی‌نقص.",
        en: "Established a consistent visual hierarchy, restructured key landing sections, sharpened Persian typography, and streamlined asset performance."
      },
      deliverables: {
        fa: ["طراحی و پیاده‌سازی صفحات کلیدی شرکتی", "واکنش‌گراسازی کامل برای موبایل و تبلت", "بهبود رابط کاربری و سلسله‌مراتب محتوا", "تحویل منظم و مستندسازی تغییرات"],
        en: ["Key corporate page design & build", "Full mobile & tablet responsiveness", "UI & content hierarchy optimization", "Structured handover & documentation"]
      },
      role: {
        fa: "طراح سایت (شهریور تا آبان ۱۴۰۴)",
        en: "Web Designer (Aug – Oct 2025)"
      },
      team: {
        fa: "همکاری سازمانی — شرکت فرارایش",
        en: "In-house Collaboration — Fararayesh Co."
      },
      tools: ["WordPress", "HTML/CSS/JS", "UI/UX", "Photoshop", "SEO"]
    },
    {
      id: "startup-brand",
      category: "media",
      featured: false,
      year: { fa: "۱۴۰۲", en: "2023–2024" },
      coverImage: "assets/img/projects/startup-brand/cover.jpg",
      fallbackImage: "assets/img/placeholders/project-startup-brand.svg",
      gallery: [],
      videos: [],
      audio: null,
      codeOrSchematic: null,
      liveUrl: "",
      driveUrl: "",
      liveLabel: { fa: "درخواست مشاهده نمونه", en: "Request Reel" },
      serviceKey: "video",
      title: {
        fa: "تولید محتوای ویدئویی، موشن‌گرافیک و هویت بصری استارت‌آپ",
        en: "Video Production, Motion Graphics & Startup Brand Identity"
      },
      summary: {
        fa: "طراحی بسته کامل هویت بصری، تدوین ویدئوهای معرفی محصول و موشن‌گرافیک‌های تبلیغاتی برای جذب مخاطب و رشد استارت‌آپ.",
        en: "Full visual identity kit, product explainer edits, and promotional motion graphics engineered to accelerate startup audience growth."
      },
      problem: {
        fa: "یک استارت‌آپ نوپا برای ورود به بازار به زبان بصری یکپارچه و ویدئوهای کوتاه و جذاب برای معرفی سریع ارزش پیشنهادی خود نیاز داشت.",
        en: "An early-stage startup required a unified visual language and punchy short-form videos to communicate its value proposition quickly."
      },
      solution: {
        fa: "تعریف پالت رنگی و قالب‌های گرافیکی ثابت، تولید ویدئوهای تدوین‌شده با ریتم مدرن و اصلاح رنگ در Premiere Pro و ساخت المان‌های متحرک در After Effects.",
        en: "Defined a cohesive color palette and reusable graphic templates, produced rhythm-driven edited videos in Premiere Pro, and animated custom graphics in After Effects."
      },
      deliverables: {
        fa: ["پکیج هویت بصری و قالب‌های سوشال مدیا", "تدوین ویدئوهای معرفی و تیزرهای کمپین", "موشن‌گرافیک‌های لوگو و اینفوگرافیک متحرک", "بنرها و اقلام تبلیغاتی دیجیتال"],
        en: ["Visual identity & social templates", "Product intro & campaign video edits", "Logo reveals & animated infographics", "Digital banners & promotional assets"]
      },
      role: {
        fa: "طراح گرافیک، تدوینگر و همکار وب",
        en: "Graphic Designer, Editor & Web Contributor"
      },
      team: {
        fa: "تیم وب، رسانه و تولید دیجیتال",
        en: "Web, Media & Digital Production Team"
      },
      tools: ["Premiere Pro", "After Effects", "Photoshop", "Motion", "Branding"]
    },
    {
      id: "fpga-verilog",
      category: "hardware",
      featured: false,
      year: { fa: "۱۴۰۴", en: "2025" },
      coverImage: "assets/img/projects/fpga-verilog/cover.jpg",
      fallbackImage: "assets/img/placeholders/project-fpga-verilog.svg",
      gallery: [],
      videos: [],
      audio: null,
      codeOrSchematic: {
        title: { fa: "ماژول RTL سنکرون به زبان Verilog HDL", en: "Synthesizable Synchronous Verilog HDL Pipeline Module" },
        language: "Verilog HDL",
        image: "",
        fallback: "",
        code: `module sync_pipeline_stage #(
    parameter WIDTH = 16
)(
    input  wire             clk,
    input  wire             rst_n,
    input  wire             valid_in,
    input  wire [WIDTH-1:0] data_in,
    output reg              valid_out,
    output reg  [WIDTH-1:0] data_out
);
    always @(posedge clk or negedge rst_n) begin
        if (!rst_n) begin
            valid_out <= 1'b0;
            data_out  <= {WIDTH{1'b0}};
        end else begin
            valid_out <= valid_in;
            if (valid_in) data_out <= data_in;
        end
    end
endmodule`
      },
      liveUrl: "",
      driveUrl: "",
      liveLabel: { fa: "درخواست جزئیات فنی", en: "Request Details" },
      serviceKey: "hardware",
      title: {
        fa: "طراحی و پیاده‌سازی مدارهای منطقی با FPGA و Verilog",
        en: "Digital Logic Design with FPGA & Verilog"
      },
      summary: {
        fa: "توصیف سخت‌افزار به زبان Verilog HDL، شبیه‌سازی شکل‌موج، سنتز و تحلیل زمان‌بندی در محیط Xilinx Vivado برای مدارهای دیجیتال.",
        en: "RTL hardware description in Verilog HDL, testbench waveform simulation, synthesis, and timing analysis in Xilinx Vivado."
      },
      problem: {
        fa: "طراحی ماژول‌های دیجیتال قابل سنتز، دقیق و بهینه از نظر مصرف منابع سخت‌افزاری و تأخیر زمانی برای کاربردهای پردازش و کنترل.",
        en: "Building synthesizable, deterministic digital modules optimized for logic utilization and timing closure across control and processing tasks."
      },
      solution: {
        fa: "معماری ماژولار RTL (ماشین‌های حالت FSM، شمارنده‌ها و واحدهای محاسباتی)، نوشتن Testbench جامع برای راستی‌آزمایی، و بررسی گزارش‌های سنتز در Vivado.",
        en: "Architected modular RTL blocks (FSMs, counters, arithmetic datapaths), authored thorough verification testbenches, and analyzed Vivado synthesis reports."
      },
      deliverables: {
        fa: ["کدهای ماژولار و مستندسازی‌شده Verilog HDL", "Testbench و نتایج شبیه‌سازی شکل‌موج", "گزارش سنتز، منابع و تحلیل زمان‌بندی", "مستند فنی و بلوک‌دیاگرام معماری"],
        en: ["Modular, documented Verilog HDL source", "Verification testbenches & waveforms", "Synthesis, utilization & timing reports", "Architecture block diagrams & report"]
      },
      role: {
        fa: "طراح دیجیتال / مهندس FPGA",
        en: "Digital Logic / FPGA Designer"
      },
      team: {
        fa: "تیم مهندسی برق و سخت‌افزار",
        en: "Electrical Engineering & Hardware Team"
      },
      tools: ["FPGA", "Verilog", "Xilinx Vivado", "Digital Logic", "MATLAB"]
    }
  ],

  /* ---------------- 11. All-in-One Growth Packages ---------------- */
  packages: [
    {
      id: "pkg-hardware",
      featured: false,
      badge: { fa: "ویژه تیم‌های فنی و صنعتی", en: "For Tech & Industrial Teams" },
      title: { fa: "پکیج طراحی و نمونه‌سازی سخت‌افزار", en: "Hardware Design & Prototyping" },
      audience: {
        fa: "مناسب استارت‌آپ‌های سخت‌افزاری، پروژه‌های دانشگاهی پیشرفته و کارفرمایان صنعتی.",
        en: "Ideal for hardware startups, advanced R&D projects, and industrial clients."
      },
      price: { fa: "توافقی بر اساس اسکوپ", en: "Custom Quote" },
      duration: { fa: "۲ تا ۶ هفته", en: "2–6 Weeks" },
      features: {
        fa: [
          "نیازسنجی فنی، انتخاب قطعات و برآورد BOM",
          "طراحی شماتیک و شبیه‌سازی مدار (Proteus / OrCAD)",
          "طراحی و روتینگ PCB استاندارد در Altium Designer",
          "خروجی کامل ساخت (Gerber، Drill و نمای سه‌بعدی)",
          "توسعه فرم‌ور اولیه STM32 یا ماژول FPGA/Verilog",
          "پشتیبانی مرحله راه‌اندازی برد و عیب‌یابی"
        ],
        en: [
          "Technical scoping, component selection & BOM",
          "Schematic capture & simulation (Proteus / OrCAD)",
          "Production-grade PCB layout in Altium Designer",
          "Complete fab package (Gerber, Drill & 3D view)",
          "Initial STM32 firmware or FPGA/Verilog module",
          "Board bring-up & troubleshooting support"
        ]
      },
      departmentKey: "hardware",
      serviceKeys: ["hardware"],
      presetTitle: {
        fa: "درخواست پکیج طراحی و نمونه‌سازی سخت‌افزار",
        en: "Hardware Design & Prototyping Package Inquiry"
      }
    },
    {
      id: "pkg-launch",
      featured: true,
      badge: { fa: "محبوب‌ترین • راه‌حل یکپارچه", en: "Most Popular • All-in-One" },
      title: { fa: "پکیج راه‌اندازی دیجیتال کسب‌وکار", en: "Digital Business Launch" },
      audience: {
        fa: "لوگو + وب‌سایت + تولید محتوا؛ همه چیز برای شروعی حرفه‌ای و یکپارچه بدون نیاز به چند پیمانکار.",
        en: "Logo + Website + Content — everything required to launch a cohesive, credible brand under one roof."
      },
      price: { fa: "توافقی (پکیج اقتصادی‌تر)", en: "Custom Bundle Quote" },
      duration: { fa: "۳ تا ۵ هفته", en: "3–5 Weeks" },
      features: {
        fa: [
          "طراحی لوگو و کیت پایه هویت بصری برند",
          "طراحی و پیاده‌سازی وب‌سایت واکنش‌گرا (اختصاصی یا وردپرس)",
          "سئو تکنیکال اولیه، سرعت بالا و اتصال ابزارهای تحلیل",
          "تولید و تدوین ویدئوی معرفی / تیزر راه‌اندازی",
          "بسته قالب‌های گرافیکی برای شبکه‌های اجتماعی",
          "آموزش مدیریت سایت و ۱ ماه پشتیبانی رایگان"
        ],
        en: [
          "Logo design & foundational brand identity kit",
          "Responsive website (custom code or WordPress)",
          "Initial technical SEO, speed tuning & analytics",
          "Launch teaser / intro video production & edit",
          "Starter pack of branded social media templates",
          "CMS onboarding & 1 month complimentary support"
        ]
      },
      departmentKey: "hybrid",
      serviceKeys: ["web", "graphic", "video"],
      presetTitle: {
        fa: "درخواست پکیج راه‌اندازی دیجیتال کسب‌وکار",
        en: "Digital Business Launch Package Inquiry"
      }
    },
    {
      id: "pkg-media",
      featured: false,
      badge: { fa: "رشد مستمر برند", en: "Ongoing Brand Growth" },
      title: { fa: "پکیج مدیریت رسانه و تدوین حرفه‌ای", en: "Media Management & Pro Editing" },
      audience: {
        fa: "مناسب برندها، مجموعه‌های آموزشی و کسب‌وکارهایی که به محتوای ویدئویی و بصری منظم نیاز دارند.",
        en: "Built for brands, educators, and businesses seeking consistent, studio-grade video and visual content."
      },
      price: { fa: "قرارداد ماهانه / پروژه‌ای", en: "Monthly / Per-Project" },
      duration: { fa: "همکاری مستمر", en: "Ongoing Retainer" },
      features: {
        fa: [
          "فیلمبرداری تبلیغاتی (حضوری در اصفهان) یا دریافت راش",
          "تدوین حرفه‌ای ریلز، یوتیوب و تیزر (Premiere Pro)",
          "موشن‌گرافیک، زیرنویس پویا و اصلاح رنگ",
          "طراحی کاور، پوستر و بنرهای کمپین (Photoshop)",
          "تقویم محتوایی و ادمین شبکه‌های اجتماعی",
          "گزارش‌دهی منظم و بهینه‌سازی روند تولید"
        ],
        en: [
          "Commercial filming (Isfahan) or remote footage intake",
          "Pro editing for Reels, YouTube & teasers (Premiere Pro)",
          "Motion graphics, dynamic captions & color grading",
          "Thumbnails, posters & campaign visuals (Photoshop)",
          "Content calendar & social media administration",
          "Regular reporting & creative iteration"
        ]
      },
      departmentKey: "media",
      serviceKeys: ["video", "graphic", "admin"],
      presetTitle: {
        fa: "درخواست پکیج مدیریت رسانه و تدوین حرفه‌ای",
        en: "Media Management & Pro Editing Package Inquiry"
      }
    }
  ],

  /* ---------------- 12. Testimonials (Customizable Placeholders) ---------------- */
  testimonials: [
    {
      initials: "م.پ",
      initialsEn: "PM",
      quote: {
        fa: "«[نمونه قابل ویرایش] هماهنگی دقیق، تحویل به‌موقع و درک هم‌زمان مباحث فنی و زیبایی‌شناسی باعث شد وب‌سایت ما بسیار فراتر از انتظار اولیه آماده شود.»",
        en: "“[Editable sample] Sharp communication, on-time delivery, and a rare blend of technical rigor and visual polish brought our website far beyond expectations.”"
      },
      name: { fa: "نام کارفرما / مدیر پروژه", en: "Client Name / Project Manager" },
      role: { fa: "حوزه طراحی وب و استارت‌آپ", en: "Web & Startup Sector" }
    },
    {
      initials: "ک.ص",
      initialsEn: "IE",
      quote: {
        fa: "«[نمونه قابل ویرایش] طراحی شماتیک و برد PCB با مستندات کامل و دقت مهندسی بالا انجام شد و در مرحله تست و راه‌اندازی نیز پشتیبانی عالی دریافت کردیم.»",
        en: "“[Editable sample] Schematic and PCB layout arrived with thorough documentation and clean engineering discipline, backed by responsive bring-up support.”"
      },
      name: { fa: "نام کارفرما / سرپرست فنی", en: "Client Name / Technical Lead" },
      role: { fa: "حوزه مهندسی برق و سخت‌افزار", en: "Hardware & Electronics Sector" }
    },
    {
      initials: "ر.ع",
      initialsEn: "BD",
      quote: {
        fa: "«[نمونه قابل ویرایش] از طراحی هویت بصری تا تدوین ویدئوهای تبلیغاتی، همه خروجی‌ها یکپارچه، خوش‌ریتم و دقیقاً منطبق با لحن برند ما تولید شدند.»",
        en: "“[Editable sample] From visual identity assets to edited promotional reels, every deliverable felt unified, crisp, and spot-on for our brand voice.”"
      },
      name: { fa: "نام کارفرما / مدیر برند", en: "Client Name / Brand Director" },
      role: { fa: "حوزه رسانه و تولید محتوا", en: "Media & Content Production" }
    }
  ],

  /* ---------------- 13. Client FAQs ---------------- */
  faqs: [
    {
      q: {
        fa: "روند عقد قرارداد، زمان‌بندی و پرداخت مراحل پروژه چگونه است؟",
        en: "How do contracts, milestones, and payments work?"
      },
      a: {
        fa: "پس از جلسه یا گفت‌وگوی نیازسنجی رایگان، پروپوزال شامل شرح دقیق خروجی‌ها، زمان‌بندی و هزینه ارسال می‌شود. پروژه‌ها معمولاً با قرارداد شفاف و پرداخت مرحله‌ای (پیش‌پرداخت شروع، قسط میانی پس از تأیید پروتوتایپ/طرح اولیه، و تسویه در زمان تحویل نهایی) اجرا می‌شوند.",
        en: "After a free discovery consultation, you receive a clear proposal outlining deliverables, schedule, and pricing. Projects proceed with a transparent agreement and milestone-based payments (kickoff deposit, mid-stage approval, and final delivery)."
      }
    },
    {
      q: {
        fa: "آیا امکان همکاری ریموت (غیرحضوری) برای شهرهای دیگر یا خارج از کشور وجود دارد؟",
        en: "Do you work remotely with clients outside Isfahan or internationally?"
      },
      a: {
        fa: "بله؛ تمام خدمات طراحی وب، نرم‌افزار، هوش مصنوعی، طراحی PCB، شبیه‌سازی، گرافیک، موشن‌گرافیک و تدوین ویدئو به‌صورت کاملاً ریموت در سراسر ایران و خارج از کشور قابل انجام است. خدمات فیلمبرداری و جلسات حضوری نیز در اصفهان (و با هماهنگی در سایر شهرها) ارائه می‌شود.",
        en: "Yes. Web/software development, AI solutions, PCB design, simulation, graphic design, motion graphics, and video editing are delivered seamlessly online worldwide. On-site filming and in-person meetings are available in Isfahan (and other cities by arrangement)."
      }
    },
    {
      q: {
        fa: "در پروژه‌های مهندسی برق و PCB چه فایل‌ها و خروجی‌هایی تحویل داده می‌شود؟",
        en: "What deliverables are included in electrical engineering & PCB projects?"
      },
      a: {
        fa: "بسته به توافق پروژه، فایل‌های شماتیک و پروژه Altium Designer، لیست کامل قطعات (BOM)، فایل‌های استاندارد ساخت برد (Gerber و NC Drill)، نمای سه‌بعدی (STEP)، نتایج شبیه‌سازی، سورس‌کد فرم‌ور (STM32/Verilog) و مستندات راه‌اندازی و تست تحویل داده می‌شوند. هماهنگی ساخت و مونتاژ نمونه اولیه نیز قابل انجام است.",
        en: "Depending on scope, you receive Altium Designer schematics & project files, a complete BOM, Gerber & NC Drill manufacturing files, 3D STEP previews, simulation results, firmware source (STM32/Verilog), and bring-up documentation. Prototype fabrication coordination is also available."
      }
    },
    {
      q: {
        fa: "مدت زمان تحویل یک وب‌سایت یا پروژه رسانه‌ای چقدر است؟",
        en: "How long does a typical website or media project take?"
      },
      a: {
        fa: "سایت‌های معرفی و لندینگ‌پیج‌ها معمولاً بین ۱ تا ۳ هفته، سایت‌های شرکتی یا اختصاصی جامع‌تر بین ۳ تا ۵ هفته، و پروژه‌های تدوین ویدئو و طراحی گرافیک بسته به حجم کار بین ۲ روز تا ۲ هفته آماده تحویل هستند. در صورت نیاز فوری، امکان اجرای فشرده نیز بررسی می‌شود.",
        en: "Landing pages and portfolio sites typically take 1–3 weeks; fuller corporate or custom web builds take 3–5 weeks. Video editing and graphic design turnarounds range from 2 days to 2 weeks depending on volume, with expedited options available."
      }
    },
    {
      q: {
        fa: "پشتیبانی و نگهداری وب‌سایت پس از تحویل به چه صورت است؟",
        en: "What post-launch website support and maintenance do you offer?"
      },
      a: {
        fa: "تمام وب‌سایت‌ها همراه با آموزش کار با پنل مدیریت و یک دوره پشتیبانی اولیه برای رفع هرگونه ایراد فنی تحویل داده می‌شوند. همچنین امکان عقد قرارداد پشتیبانی ماهانه شامل بکاپ‌گیری، بروزرسانی‌های امنیتی، سئو تکنیکال و افزودن محتوا یا امکانات جدید وجود دارد.",
        en: "Every website includes a handover walkthrough and an initial warranty period covering bug fixes. Optional monthly maintenance plans cover backups, security updates, technical SEO monitoring, and ongoing content or feature additions."
      }
    },
    {
      q: {
        fa: "آیا می‌توان چند خدمت (مثلاً سخت‌افزار + سایت معرفی + تیزر محصول) را هم‌زمان سفارش داد؟",
        en: "Can we combine multiple services (e.g., hardware + website + product video)?"
      },
      a: {
        fa: "دقیقاً همین نقطه قوت اصلی استودیوی ماست! به لطف حضور هم‌زمان تیم مهندسی برق و تیم وب/رسانه تحت یک راهبری واحد، می‌توانید نمونه اولیه محصول، وب‌سایت رسمی، هویت بصری و تیزر معرفی آن را به‌صورت کاملاً هماهنگ و با هزینه و زمان بهینه‌تر سفارش دهید.",
        en: "That is our core advantage. Because our Hardware Team and Web/Media Team operate under unified technical leadership, you can commission your hardware prototype, launch website, brand identity, and product video together with tighter alignment and better efficiency."
      }
    }
  ],

  /* ---------------- 14. Quote Builder Options (Department + Services + Timeline + Consult Slot) ---------------- */
  quoteDepartments: [
    { value: "hardware", label: { fa: "مهندسی برق و سخت‌افزار (تیم B)", en: "Electrical Engineering & Hardware (Team B)" } },
    { value: "web", label: { fa: "طراحی وب، نرم‌افزار و هوش مصنوعی (تیم A)", en: "Web Development, Software & AI (Team A)" } },
    { value: "media", label: { fa: "گرافیک، تدوین و تولید رسانه (تیم A)", en: "Graphic Design, Video & Media (Team A)" } },
    { value: "hybrid", label: { fa: "پروژه ترکیبی (همکاری هم‌زمان هر دو تیم)", en: "Hybrid Multi-Department (Both Teams)" } }
  ],
  quoteServices: [
    { key: "web", label: { fa: "طراحی سایت و نرم‌افزار / AI", en: "Web Development / Software / AI" } },
    { key: "hardware", label: { fa: "مهندسی برق، PCB و سخت‌افزار", en: "Electrical Engineering & PCB" } },
    { key: "video", label: { fa: "تدوین ویدئو، موشن و فیلمبرداری", en: "Video Editing, Motion & Filming" } },
    { key: "graphic", label: { fa: "طراحی گرافیک، لوگو و هویت بصری", en: "Graphic Design, Logo & Branding" } },
    { key: "admin", label: { fa: "ادمین شبکه اجتماعی و پشتیبانی", en: "Social Media Admin & Support" } }
  ],
  quoteTimelines: [
    { value: "urgent", label: { fa: "فوری (کمتر از ۲ هفته)", en: "Urgent (Under 2 weeks)" } },
    { value: "2-4w", label: { fa: "۲ تا ۴ هفته", en: "2 to 4 weeks" } },
    { value: "1-2m", label: { fa: "۱ تا ۲ ماه", en: "1 to 2 months" } },
    { value: "ongoing", label: { fa: "همکاری بلندمدت / ماهانه", en: "Long-term / Monthly retainer" } },
    { value: "flexible", label: { fa: "منعطف (نیاز به مشاوره)", en: "Flexible (Need advice)" } }
  ],
  quoteConsultSlots: [
    { value: "none", label: { fa: "هماهنگی متنی (بدون نیاز به تماس)", en: "Text chat first (No call yet)" } },
    { value: "sat-mon-am", label: { fa: "شنبه تا دوشنبه • صبح (۱۰ تا ۱۳)", en: "Sat–Mon • Morning (10:00–13:00)" } },
    { value: "sat-mon-pm", label: { fa: "شنبه تا دوشنبه • عصر (۱۶ تا ۲۰)", en: "Sat–Mon • Evening (16:00–20:00)" } },
    { value: "tue-thu-am", label: { fa: "سه‌شنبه تا پنج‌شنبه • صبح (۱۰ تا ۱۳)", en: "Tue–Thu • Morning (10:00–13:00)" } },
    { value: "tue-thu-pm", label: { fa: "سه‌شنبه تا پنج‌شنبه • عصر (۱۶ تا ۲۰)", en: "Tue–Thu • Evening (16:00–20:00)" } }
  ],

  /* ---------------- 15. UI Dictionary (i18n) ---------------- */
  ui: {
    nav: [
      { href: "#about", fa: "درباره و تیم", en: "About & Team" },
      { href: "#departments", fa: "تخصص‌ها", en: "Departments" },
      { href: "#portfolio", fa: "نمونه کارها", en: "Portfolio" },
      { href: "#resume", fa: "سوابق و تحصیلات", en: "Resume" },
      { href: "#packages", fa: "پکیج‌ها", en: "Packages" },
      { href: "#contact", fa: "ثبت سفارش", en: "Order" }
    ],
    dock: [
      { href: "#hero", icon: "home", fa: "خانه", en: "Home" },
      { href: "#portfolio", icon: "grid", fa: "نمونه‌کار", en: "Work" },
      { href: "#departments", icon: "layers", fa: "خدمات", en: "Services" },
      { href: "#resume", icon: "award", fa: "رزومه", en: "Resume" },
      { href: "#contact", icon: "send", fa: "تماس", en: "Contact" }
    ],
    headerPdf: { fa: "رزومه PDF", en: "PDF Resume" },
    headerCta: { fa: "شروع پروژه", en: "Start Project" },
    drawerTitle: { fa: "منوی دسترسی سریع", en: "Quick Navigation" },
    drawerPrint: { fa: "دانلود / چاپ رزومه (PDF)", en: "Download / Print Resume (PDF)" },
    drawerCta: { fa: "شروع پروژه / مشاوره", en: "Start Project / Consult" },
    heroCtaPrimary: { fa: "مشاهده نمونه کارها", en: "View Portfolio" },
    heroCtaSecondary: { fa: "ثبت سفارش پروژه", en: "Request a Quote" },
    heroCtaPdf: { fa: "دانلود رزومه", en: "PDF Resume" },
    avatarHint: { fa: "پیش‌نمایش عکس شما", en: "Preview your photo" },
    viewModes: {
      client: { fa: "حالت کارفرما", en: "Client Mode" },
      recruiter: { fa: "حالت رزومه", en: "Recruiter Mode" },
      recruiterBannerTitle: {
        fa: "نمای ویژه استخدام و ارزیابی رزومه فعال است",
        en: "Executive Recruiter & Resume View Active"
      },
      recruiterBannerDesc: {
        fa: "تحصیلات دانشگاه صنعتی اصفهان، سوابق کاری، گواهی‌نامه‌ها و ماتریس مهارت‌ها در اولویت نمایش قرار گرفتند.",
        en: "IUT education, career timeline, certifications, and skills matrix are prioritized at the top."
      },
      vcardBtn: { fa: "کارت ویزیت دیجیتال و QR", en: "Digital Card & QR" },
      searchCmd: { fa: "جستجوی سریع", en: "Quick Search" }
    },
    sections: {
      about: {
        eyebrow: { fa: "ABOUT & DUAL-TEAM", en: "ABOUT & DUAL-TEAM" },
        title: { fa: "معرفی، ساختار دو تیمی و مسیر اجرا", en: "Profile, Dual-Team Structure & Workflow" },
        subtitle: {
          fa: "ترکیب دقت مهندسی برق با چابکی توسعه وب/هوش مصنوعی و خلاقیت رسانه‌ای — تحت یک راهبری یکپارچه.",
          en: "Combining electrical engineering precision, AI-assisted web agility, and creative media craft under one unified lead."
        }
      },
      departments: {
        eyebrow: { fa: "CORE DEPARTMENTS", en: "CORE DEPARTMENTS" },
        title: { fa: "سه دپارتمان تخصصی ما", en: "Three Core Departments" },
        subtitle: {
          fa: "خدمات جامع از لایه سخت‌افزار و مدار تا نرم‌افزار، وب‌سایت و تولید محتوای حرفه‌ای برند.",
          en: "Full-spectrum capabilities spanning hardware & circuits, web & AI software, and studio-grade media production."
        },
        cta: { fa: "ثبت سفارش در این حوزه", en: "Order in this department" }
      },
      portfolio: {
        eyebrow: { fa: "SELECTED WORKS", en: "SELECTED WORKS" },
        title: { fa: "نمونه کارها و مطالعات موردی", en: "Portfolio & Case Studies" },
        subtitle: {
          fa: "گزیده‌ای از پروژه‌های اجراشده در حوزه‌های وب و نرم‌افزار، مهندسی برق و سخت‌افزار، و گرافیک و رسانه.",
          en: "Selected projects across web & software, electrical engineering & hardware, and graphic/video media."
        },
        searchPlaceholder: { fa: "جستجو در عنوان، ابزار یا توضیح...", en: "Search title, tool, or summary..." },
        toolLabel: { fa: "فیلتر سریع ابزار:", en: "Quick tool filter:" },
        clearFilters: { fa: "پاک‌کردن فیلترها", en: "Clear filters" },
        detailsBtn: { fa: "جزئیات پروژه", en: "Case Study" },
        liveBtn: { fa: "لینک زنده", en: "Live Link" },
        empty: { fa: "پروژه‌ای مطابق با فیلتر یا جستجوی شما یافت نشد.", en: "No projects match your current filter or search." },
        previewNotice: { fa: "در حال نمایش پروژه‌های آزمایشی اضافه‌شده از طریق ابزار افزودن پروژه (فقط در این مرورگر).", en: "Showing local preview project(s) added via Admin Helper (this browser only)." },
        previewClear: { fa: "حذف پیش‌نمایش‌ها", en: "Clear Previews" }
      },
      skills: {
        eyebrow: { fa: "SKILLS MATRIX", en: "SKILLS MATRIX" },
        title: { fa: "ماتریس مهارت‌ها و ابزارها", en: "Skills & Tools Matrix" },
        subtitle: {
          fa: "دسته‌بندی شفاف توانمندی‌های فنی و خلاقانه بر اساس سطح تسلط واقعی.",
          en: "A transparent breakdown of engineering, software, and creative tooling by practical mastery."
        },
        levels: {
          advanced: { fa: "پیشرفته", en: "Advanced" },
          intermediate: { fa: "متوسط", en: "Intermediate" },
          familiar: { fa: "آشنا", en: "Familiar" }
        }
      },
      resume: {
        eyebrow: { fa: "EXPERIENCE & EDUCATION", en: "EXPERIENCE & EDUCATION" },
        title: { fa: "سوابق شغلی، تحصیلات و گواهی‌نامه‌ها", en: "Career Timeline, Education & Certifications" },
        subtitle: {
          fa: "مسیر آکادمیک در دانشگاه صنعتی اصفهان در کنار تجربه‌های اجرایی و دستاوردهای علمی.",
          en: "Academic foundation at IUT paired with hands-on industry work and verified technical achievements."
        },
        certHeading: { fa: "گواهی‌نامه‌ها و افتخارات علمی", en: "Certifications & Honors" },
        viewCertBtn: { fa: "مشاهده تصویر گواهی", en: "View Certificate" },
        printTitle: { fa: "نسخه رسمی و قابل چاپ رزومه (A4)", en: "Print-Ready Executive Resume (A4)" },
        printDesc: {
          fa: "با یک کلیک، رزومه شخصی و سوابق سید مهدی سجادی در قالب استاندارد A4، تمیز و بدون پس‌زمینه تیره برای ذخیره به‌صورت PDF آماده می‌شود.",
          en: "Generate a crisp, ink-friendly A4 executive resume formatted cleanly without navigation bars or dark gradients — ready to save as PDF."
        },
        printBtn: { fa: "دانلود / چاپ رزومه (PDF)", en: "Download / Print PDF Resume" }
      },
      packages: {
        eyebrow: { fa: "GROWTH PACKAGES", en: "GROWTH PACKAGES" },
        title: { fa: "پکیج‌های یکپارچه رشد کسب‌وکار", en: "All-in-One Business Growth Packages" },
        subtitle: {
          fa: "بسته‌های طراحی‌شده برای شروع سریع، نمونه‌سازی دقیق و رشد مستمر — کاملاً قابل سفارشی‌سازی.",
          en: "Structured bundles for fast launches, reliable prototyping, and ongoing growth — fully customizable."
        },
        cta: { fa: "انتخاب و ثبت درخواست", en: "Select & Request Quote" }
      },
      testimonials: {
        eyebrow: { fa: "CLIENT VOICES", en: "CLIENT VOICES" },
        title: { fa: "دیدگاه کارفرمایان و همکاران", en: "Client & Partner Testimonials" },
        note: { fa: "قالب آماده — قابل جایگزینی با نظرات واقعی در portfolio-data.js", en: "Customizable placeholders — update in portfolio-data.js" }
      },
      contact: {
        eyebrow: { fa: "PROJECT BRIEF BUILDER", en: "PROJECT BRIEF BUILDER" },
        title: { fa: "ثبت سفارش و برآورد هوشمند پروژه", en: "Smart Project Brief & Quote Builder" },
        subtitle: {
          fa: "دپارتمان و خدمات موردنیاز را انتخاب کنید تا بریف سفارش شما تنظیم شود و مستقیماً در پیام‌رسان بله، واتساپ، تلگرام یا ایمیل ارسال گردد.",
          en: "Select your department and services to generate a structured brief ready to dispatch via Bale, WhatsApp, Telegram, or Email."
        },
        infoTitle: { fa: "راه‌های ارتباط مستقیم", en: "Direct Contact Channels" },
        previewTitle: { fa: "پیش‌نمایش زنده متن سفارش", en: "Live Brief Preview" },
        deptLabel: { fa: "دپارتمان اصلی پروژه", en: "Primary Department" },
        servicesLabel: { fa: "خدمات موردنیاز (امکان انتخاب چند مورد)", en: "Required Services (select one or more)" },
        titleLabel: { fa: "عنوان پروژه", en: "Project Title" },
        titlePh: { fa: "مثال: طراحی سایت شرکتی و تیزر معرفی", en: "e.g., Corporate Website & Launch Teaser" },
        timelineLabel: { fa: "زمان‌بندی مورد انتظار", en: "Estimated Timeline" },
        consultLabel: { fa: "بازه پیشنهادی جلسه مشاوره (اختیاری)", en: "Preferred Consultation Slot (Optional)" },
        nameLabel: { fa: "نام و نام خانوادگی / مجموعه", en: "Your Name / Organization" },
        namePh: { fa: "مثال: علی رضایی — شرکت نمونه", en: "e.g., Alex Morgan — Example Co." },
        contactLabel: { fa: "شماره تماس / آیدی بله یا تلگرام", en: "Phone / Bale / Telegram ID" },
        contactPh: { fa: "مثال: 0912... یا @username", en: "e.g., +98... or @username" },
        descLabel: { fa: "توضیحات، اهداف و نیازمندی‌های پروژه", en: "Project Description, Goals & Requirements" },
        descPh: { fa: "خلاصه‌ای از ایده، امکانات مدنظر، نمونه‌های مشابه یا مشخصات فنی بنویسید...", en: "Share a brief overview of your idea, desired features, references, or technical specs..." },
        btnBale: { fa: "ارسال در پیام‌رسان بله", en: "Send via Bale" },
        btnWa: { fa: "ارسال مستقیم در واتساپ", en: "Send via WhatsApp" },
        btnTg: { fa: "ارسال در تلگرام", en: "Send via Telegram" },
        btnEmail: { fa: "ارسال از طریق ایمیل", en: "Send via Email" },
        btnCopy: { fa: "کپی متن سفارش", en: "Copy Brief Text" }
      },
      faq: {
        eyebrow: { fa: "FAQ", en: "FAQ" },
        title: { fa: "سوالات متداول کارفرمایان", en: "Frequently Asked Questions" },
        subtitle: {
          fa: "پاسخ شفاف به پرسش‌های رایج درباره قرارداد، زمان‌بندی، ساخت سخت‌افزار و پشتیبانی.",
          en: "Clear answers on contracts, timelines, hardware prototyping, and ongoing support."
        }
      }
    },
    categories: {
      all: { fa: "همه پروژه‌ها", en: "All Projects" },
      web: { fa: "طراحی وب و نرم‌افزار", en: "Web & Software" },
      hardware: { fa: "مهندسی برق و سخت‌افزار", en: "Hardware & EE" },
      media: { fa: "گرافیک، تدوین و رسانه", en: "Media & Design" }
    },
    workflowTitle: { fa: "فرآیند ۴ مرحله‌ای اجرای پروژه", en: "4-Step Execution Workflow" },
    workflowSub: { fa: "شفاف، قابل پیگیری و مستند", en: "Transparent, trackable & documented" },
    modal: {
      problem: { fa: "چالش و مسئله", en: "Problem & Context" },
      solution: { fa: "راه‌حل و رویکرد اجرا", en: "Solution & Execution" },
      deliverables: { fa: "خروجی‌های کلیدی", en: "Key Deliverables" },
      roleTeam: { fa: "نقش و مشارکت تیمی", en: "Role & Team Contribution" },
      tools: { fa: "ابزارها و فناوری‌ها", en: "Tools & Technologies" },
      gallery: { fa: "گالری تصاویر پروژه", en: "Project Gallery" },
      videos: { fa: "ویدئوهای معرفی و دمو", en: "Project Videos & Demos" },
      audio: { fa: "نمونه صوتی / نریشن", en: "Audio / Voiceover Showcase" },
      zoomHint: { fa: "کلیک برای بزرگ‌نمایی", en: "Click to expand" },
      copyLink: { fa: "کپی لینک مستقیم پروژه", en: "Copy Project Link" },
      copyCode: { fa: "کپی کد", en: "Copy Code" },
      orderSimilar: { fa: "سفارش پروژه مشابه", en: "Order a Similar Project" },
      close: { fa: "بستن", en: "Close" }
    },
    lightbox: {
      zoomIn: { fa: "بزرگ‌نمایی", en: "Zoom In" },
      zoomOut: { fa: "بازگشت به اندازه عادی", en: "Reset Zoom" },
      close: { fa: "بستن", en: "Close" }
    },
    vcard: {
      title: { fa: "کارت ویزیت دیجیتال و کد QR", en: "Digital Business Card & QR" },
      subtitle: { fa: "اسکن کنید یا اطلاعات تماس را مستقیماً در گوشی ذخیره کنید", en: "Scan QR or save contact directly to your phone (.vcf)" },
      downloadVcf: { fa: "ذخیره مخاطب (.vcf vCard)", en: "Download Contact (.vcf)" },
      copyUrl: { fa: "کپی آدرس سایت", en: "Copy Website URL" }
    },
    cmd: {
      placeholder: { fa: "جستجوی ابزار (Altium, STM32, Premiere...)، پروژه یا بخش سایت...", en: "Search tools (Altium, STM32, Premiere...), projects, or sections..." },
      empty: { fa: "نتیجه‌ای یافت نشد.", en: "No matching results." }
    },
    footer: {
      desc: {
        fa: "استودیوی ترکیبی مهندسی و خلاقیت به راهبری سید مهدی سجادی — ارائه راهکارهای یکپارچه در سخت‌افزار، وب و هوش مصنوعی، و تولید محتوای رسانه‌ای.",
        en: "Hybrid engineering & creative studio led by Seyyed Mahdi Sajjadi — unified solutions in hardware, web & AI, and visual media."
      },
      rights: {
        fa: "© ۱۴۰۴ — تمامی حقوق برای سید مهدی سجادی محفوظ است.",
        en: "© 2025 Seyyed Mahdi Sajjadi. All rights reserved."
      },
      adminBtn: { fa: "ابزار افزودن پروژه (Admin Helper)", en: "Project Generator (Admin Helper)" },
      pitchBtn: { fa: "حالت ارائه (Pitch Mode)", en: "Pitch / Presentation Mode" },
      pitchExit: { fa: "خروج از حالت ارائه", en: "Exit Presentation Mode" },
      printBtn: { fa: "چاپ رزومه PDF", en: "Print PDF Resume" }
    },
    toasts: {
      copied: { fa: "متن سفارش با موفقیت کپی شد.", en: "Project brief copied to clipboard." },
      baleCopied: { fa: "متن سفارش کپی شد! در صفحه بله Paste و ارسال کنید.", en: "Brief copied! Paste and send in Bale." },
      tgCopied: { fa: "متن سفارش کپی شد! در صفحه تلگرام Paste و ارسال کنید.", en: "Brief copied! Paste and send in Telegram." },
      linkCopied: { fa: "لینک مستقیم این پروژه در کلیپ‌بورد کپی شد!", en: "Direct project link copied to clipboard!" },
      codeCopied: { fa: "کد با موفقیت در کلیپ‌بورد کپی شد!", en: "Code copied to clipboard!" },
      fillBrief: { fa: "لطفاً حداقل یک خدمت یا عنوان/توضیح پروژه را وارد کنید.", en: "Please select a service or enter a project title/description." },
      prefilled: { fa: "فرم سفارش بر اساس انتخاب شما تنظیم شد.", en: "Quote form pre-filled with your selection." },
      avatarSaved: { fa: "پیش‌نمایش عکس پرسنلی در این مرورگر ذخیره شد.", en: "Avatar preview saved locally in this browser." },
      previewAdded: { fa: "پروژه به‌صورت آزمایشی به گالری اضافه شد.", en: "Project added to the gallery as a local preview." },
      previewCleared: { fa: "پروژه‌های آزمایشی پاک شدند.", en: "Local preview projects cleared." },
      downloaded: { fa: "فایل با موفقیت دانلود شد.", en: "File downloaded successfully." }
    }
  }
};
