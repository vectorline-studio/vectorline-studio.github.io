# راهنمای راه‌اندازی Supabase، دسترسی ۳ عضو تیم و انتشار GitHub Pages

پلتفرم **VectorLine Studio (استودیو وکتورلاین)** با ساختار هم‌تراز **۳ عضو اصلی** راه‌اندازی شده است:
- `sajjadi` — **سید مهدی سجادی** (`role_type: 'super_admin'` برای مدیریت فنی اتاق کنترل)
- `toghyani` — **محمد جواد طغیانی** (`role_type: 'member'`)
- `ramezani` — **مهدی رمضانی** (`role_type: 'member'`)

> از نظر ظاهری در صفحات عمومی (`index.html` و `resume.html`)، هر ۳ عضو کاملاً **هم‌سطح و هم‌تراز** معرفی می‌شوند و هیچ سلسله‌مراتب تک‌مدیر نمایش داده نمی‌شود.

---

## گام ۱: انتخاب روش انتشار (GitHub مستقیم یا Supabase ابری)

- **روش سریع (بدون Supabase):** کافی است وارد `vl-control-room.html` شوید، روی **«ورود به حالت آفلاین / محلی»** بزنید، تغییرات را با **پنل پیش‌نمایش زنده** بررسی کنید و در تب **۰۵ / انتشار** با وارد کردن GitHub PAT (یا دانلود `site-data.json`) تغییرات را مستقیم روی GitHub Pages منتشر کنید.
- **روش کامل و چندکاربره (Supabase رایگان):** مراحل ۲ تا ۶ زیر را دنبال کنید تا هر یک از ۳ عضو بتوانند با ایمیل و رمز عبور اختصاصی وارد `vl-control-room.html` شوند و فقط رزومه خودشان را ویرایش کنند.

---

## گام ۲: ساخت پروژه رایگان Supabase

1. وارد [supabase.com](https://supabase.com/) شوید و یک پروژه جدید (مثلاً `vectorline-studio`) بسازید.
2. پس از آماده شدن پروژه، از منوی چپ به **SQL Editor → New query** بروید.

---

## گام ۳: اجرای `supabase-schema.sql`

تمام محتوای فایل **`supabase-schema.sql`** را داخل SQL Editor قرار دهید و **Run** بزنید. این اسکریپت:
- جداول `studio_settings`، `members` و `studio_projects` را می‌سازد.
- قوانین سخت‌گیرانه **Row-Level Security (RLS)** را فعال می‌کند (`super_admin` دسترسی کامل دارد؛ هر `member` فقط ردیف رزومه شخصی خودش را ویرایش می‌کند).
- باکت عمومی **`studio-media`** را برای آپلود آواتار و تصاویر پروژه‌ها ایجاد می‌کند.
- به‌صورت خودکار رکورد اولیه هر **۳ عضو هم‌تراز** (`sajjadi`، `toghyani`، `ramezani`) را در جدول `members` درج (Seed) می‌کند.

---

## گام ۴: ساخت حساب ایمیل و رمز برای ۳ عضو تیم

1. در پنل Supabase به **Authentication → Users → Add user → Create new user** بروید.
2. برای هر عضو ایمیل و رمز عبور بسازید (گزینه **Auto Confirm User** را فعال بگذارید) و **UUID** هر کاربر را کپی کنید.
3. در **SQL Editor** دستور زیر را با جایگزینی UUID و ایمیل واقعی هر عضو اجرا کنید:

```sql
update public.members
set user_id = 'SAJJADI-AUTH-UUID', email = 'sajjadi@example.com', role_type = 'super_admin'
where slug = 'sajjadi';

update public.members
set user_id = 'TOGHYANI-AUTH-UUID', email = 'toghyani@example.com', role_type = 'member'
where slug = 'toghyani';

update public.members
set user_id = 'RAMEZANI-AUTH-UUID', email = 'ramezani@example.com', role_type = 'member'
where slug = 'ramezani';
```

---

## گام ۵: تنظیم کلیدهای عمومی در `assets/js/config.js`

از **Project Settings → API** مقادیر **Project URL** و **anon public key** را کپی و در `assets/js/config.js` قرار دهید (هرگز کلید `service_role` را در کد فرانت‌اند قرار ندهید):

```js
window.VECTORLINE_CONFIG = {
  SITE_URL: "https://vectorline-studio.github.io/",
  SUPABASE_URL: "https://YOUR-PROJECT-REF.supabase.co",
  SUPABASE_ANON_KEY: "YOUR-PUBLIC-ANON-KEY",
  STORAGE_BUCKET: "studio-media",
  FALLBACK_JSON_PATH: "./assets/data/site-data.json",
  DEFAULT_MEMBER_SLUG: "sajjadi",
  FORCE_LOCAL_JSON: false
};
```

---

## گام ۶: ورود به `vl-control-room.html` و Seed کامل

1. آدرس غیرعمومی **`/vl-control-room.html`** را باز کنید.
2. با حساب `sajjadi` (`super_admin`) وارد شوید.
3. به تب **۰۵ / انتشار (GitHub / Supabase)** بروید و روی **«ارسال کل داده‌ها به Supabase»** کلیک کنید تا تمام پروژه‌ها، تنظیمات استودیو و محتوای کامل هر ۳ رزومه همگام‌سازی شوند.

### رفتار کنترل دسترسی:
- **ورود با `sajjadi` (`super_admin`):** دسترسی کامل به تنظیمات استودیو، همه پروژه‌ها، هر ۳ رزومه (`sajjadi` / `toghyani` / `ramezani`)، ساخت اعضای جدید و انتشار GitHub/Supabase.
- **ورود با `toghyani` یا `ramezani` (`member`):** فقط تب **رزومه شخصی من**، دکمه **کپی لینک رزومه من** و **پیش‌نمایش زنده رزومه خودشان** فعال است.
