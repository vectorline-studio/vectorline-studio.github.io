# راهنمای ساختار، رسانه‌ها و رزومه‌های استودیو وکتورلاین (VectorLine Studio)

پلتفرم **VectorLine Studio** یک جمع تخصصی سه‌نفره و هم‌تراز با معماری دو-هویتی (Dual-Identity) است:

1. **صفحه اصلی استودیو (`index.html`)** — معرفی جمعی استودیو وکتورلاین، ۳ دپارتمان، ۲ تیم اجرایی، نمونه‌کارها، شبکه ۳ ستونه **اعضای تیم وکتورلاین** (بدون سلسله‌مراتب تک‌مدیر)، پکیج‌ها و فرم هوشمند ثبت سفارش (بله، واتساپ، تلگرام، ایمیل).
2. **صفحه رزومه اختصاصی و چندعضوی (`resume.html`)** — طراحی اجرایی مدرن با نوار جابه‌جایی بالای صفحه، کارت هیرو Bento، نوار آمار سریع، منوی چسبان پرش به بخش‌ها (`Jump Bar`)، تایم‌لاین عمودی درخشان، ماتریس مهارت‌های سه‌نقطه‌ای، پیش‌نمایش گواهی‌ها، نمونه‌کارهای مرتبط و مودال **خواندن A4 داخل صفحه** (سازگار با مرورگر داخلی تلگرام، بله و واتساپ):
   - سید مهدی سجادی: `resume.html?member=sajjadi`
   - محمد جواد طغیانی: `resume.html?member=toghyani`
   - مهدی رمضانی: `resume.html?member=ramezani`
3. **اتاق کنترل محافظت‌شده (`vl-control-room.html`)** — تنها مسیر مدیریت استودیو و رزومه‌ها، مجهز به **پیش‌نمایش زنده دوپنجره‌ای (`iframe`)**، **انتشار مستقیم به GitHub Pages**، **اتصال ابری Supabase** و حالت آفلاین/محلی.
   - نشانی‌های قدیمی `admin.html` و `admin-helper.html` فوراً به `404.html` هدایت می‌شوند و هیچ لینک مدیریتی در فوتر سایت نیست.

---

## ۱) ساختار پوشه تصاویر اعضا و پروژه‌ها

قرار دادن فایل `avatar.jpg` در پوشه هر عضو به‌صورت خودکار تصویر او را در `index.html` و `resume.html` نمایش می‌دهد (در نبود عکس واقعی، آواتار برداری اختصاصی همان عضو نمایش داده می‌شود):

```text
assets/img/
├── brand/
│   ├── logo-dark.png             # لوگوی اختیاری تم تیره
│   ├── logo-light.png            # لوگوی اختیاری تم روشن
│   └── favicon.png               # فاوآیکون اختصاصی (۶۴×۶۴ یا ۱۲۸×۱۲۸)
├── members/
│   ├── sajjadi/
│   │   ├── avatar.jpg            # عکس پرسنلی سید مهدی سجادی
│   │   └── cert-*.jpg            # تصاویر گواهی‌نامه‌ها
│   ├── toghyani/
│   │   ├── avatar.jpg            # عکس پرسنلی محمد جواد طغیانی
│   │   └── cert-1.jpg
│   └── ramezani/
│       ├── avatar.jpg            # عکس پرسنلی مهدی رمضانی
│       └── cert-1.jpg
├── teams/
│   ├── team-media.jpg            # تصویر تیم وب و رسانه (Team A)
│   └── team-hardware.jpg         # تصویر تیم برق و سخت‌افزار (Team B)
├── projects/
│   └── <project-slug>/
│       ├── cover.jpg
│       └── shot-1.jpg ... shot-6.jpg
├── certificates/
│   ├── qbronze172.jpg
│   ├── qprep20.jpg
│   └── quera.jpg
└── placeholders/
    ├── logo.svg                  # لوگوی برداری VectorLine
    ├── avatar-sajjadi.svg        # آواتار جایگزین سید مهدی سجادی
    ├── avatar-toghyani.svg       # آواتار جایگزین محمد جواد طغیانی
    └── avatar-ramezani.svg       # آواتار جایگزین مهدی رمضانی
```

---

## ۲) اولویت بارگذاری و همگام‌سازی داده‌ها (3-Tier Sync)

هر سه فایل `studio-app.js`، `resume-app.js` و `admin-app.js` از طریق `assets/js/db-service.js` دقیقاً با یک قرارداد داده واحد (`studio_settings`، `studio_projects`، `members`) کار می‌کنند:

1. **پیش‌نویس زنده محلی (`vl_studio_draft_data`)** — وقتی از داخل اتاق کنترل دکمه **«ذخیره پیش‌نمایش»** یا **«پیش‌نمایش زنده»** را می‌زنید، نوار بنفش پیش‌نمایش در بالای `index.html` و `resume.html` نمایش داده می‌شود تا تمام تغییرات را قبل از انتشار بررسی کنید.
2. **دیتابیس ابری Supabase** — اگر `SUPABASE_URL` و `SUPABASE_ANON_KEY` در `assets/js/config.js` تکمیل شده باشند.
3. **فایل مرجع استاتیک (`assets/data/site-data.json?v=...`)** — با cache-busting خودکار تا بلافاصله پس از Commit در GitHub Pages دیده شود.

---

## ۳) روش‌های انتشار تغییرات از `vl-control-room.html`

- **انتشار مستقیم به GitHub Pages (بدون نیاز به Supabase):** در تب **۰۵ / انتشار (GitHub / Supabase)** توکن **GitHub PAT** را وارد کنید تا هم فایل `site-data.json` و هم تصاویر آواتار/کاور مستقیماً در مخزن `vectorline-studio/vectorline-studio.github.io` آپلود شوند.
- **انتشار ابری با Supabase:** راهنمای گام‌به‌گام در فایل **`SETUP-DATABASE-GUIDE.md`** موجود است.
- **دانلود دستی `site-data.json`:** فایل خروجی را دریافت و در مسیر `assets/data/site-data.json` جایگزین کنید.
