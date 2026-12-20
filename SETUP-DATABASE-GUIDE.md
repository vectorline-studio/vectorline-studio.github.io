# راهنمای گام‌به‌گام راه‌اندازی دیتابیس ابری Supabase + GitHub Pages

پلتفرم **VectorLine Studio (استودیو وکتورلاین)** به‌گونه‌ای طراحی شده که بدون هیچ تنظیماتی هم با فایل محلی `assets/data/site-data.json` کاملاً بدون خطا کار می‌کند. اما برای اینکه شما و اعضای تیم بتوانید با **ایمیل و رمز عبور** وارد اتاق کنترل (`vl-control-room.html`) شوید و تغییرات را **در لحظه و به‌صورت ابری** منتشر کنید، کافی است مراحل رایگان زیر را انجام دهید.

---

## گام ۱: ساخت پروژه رایگان در Supabase

1. وارد سایت [supabase.com](https://supabase.com/) شوید و با اکانت GitHub خود ثبت‌نام/ورود کنید.
2. روی **New Project** کلیک کنید.
3. نام پروژه (مثلاً `vectorline-studio`)، یک **Database Password** قوی و نزدیک‌ترین منطقه (Region) را انتخاب کنید.
4. حدود ۱ تا ۲ دقیقه منتظر بمانید تا پروژه آماده شود.

---

## گام ۲: اجرای اسکریپت دیتابیس و قوانین امنیت (RLS)

1. در منوی سمت چپ پنل Supabase وارد بخش **SQL Editor** شوید.
2. روی **New query** کلیک کنید.
3. تمام محتوای فایل `supabase-schema.sql` موجود در مخزن را کپی کرده و داخل ویرایشگر SQL قرار دهید.
4. روی دکمه **Run** کلیک کنید.

این اسکریپت به‌صورت خودکار موارد زیر را می‌سازد:
- جدول `studio_settings` (تنظیمات استودیو، هیرو، ظرفیت تیم‌ها، پکیج‌ها، نظرات و FAQ)
- جدول `members` (پروفایل و رزومه مستقل بنیان‌گذار و هر عضو تیم)
- جدول `studio_projects` (پروژه‌ها و گالری‌ها با قابلیت اتصال به عضو مالک `owner_member_slug`)
- قوانین سخت‌گیرانه **Row-Level Security (RLS)** (مدیر ارشد به همه چیز دسترسی دارد؛ هر عضو فقط ردیف رزومه خودش را ویرایش می‌کند)
- باکت عمومی فضای ذخیره‌سازی تصاویر `studio-media`

---

## گام ۳: بررسی باکت `studio-media` در Storage

1. از منوی چپ به **Storage** بروید.
2. مطمئن شوید باکت **`studio-media`** با وضعیت **Public** ساخته شده است (اسکریپت SQL این کار را خودکار انجام می‌دهد).

---

## گام ۴: ساخت حساب Super Admin (سید مهدی سجادی)

1. از منوی چپ وارد **Authentication → Users** شوید.
2. روی **Add user → Create new user** کلیک کنید.
3. ایمیل و رمز عبور دلخواه خودتان را وارد کنید و گزینه **Auto Confirm User** را فعال بگذارید.
4. پس از ساخت کاربر، **User UID** (کد UUID نمایش‌داده‌شده در جدول کاربران) را کپی کنید.
5. دوباره به **SQL Editor** برگردید و دستور زیر را با جایگزینی `UUID` و `EMAIL` خودتان اجرا کنید:

```sql
insert into public.members (slug, user_id, email, role_type, is_public, show_on_studio_team, name, sort_order)
values (
  'sajjadi',
  'YOUR-AUTH-USER-UUID-HERE',
  'your-email@example.com',
  'super_admin',
  true,
  true,
  '{"fa":"سید مهدی سجادی","en":"Seyyed Mahdi Sajjadi"}'::jsonb,
  1
)
on conflict (slug) do update
  set user_id = excluded.user_id,
      email = excluded.email,
      role_type = 'super_admin',
      is_public = true,
      show_on_studio_team = true;
```

---

## گام ۵: قرار دادن کلیدهای عمومی در `assets/js/config.js`

1. در پنل Supabase به **Project Settings → API** بروید.
2. دو مقدار زیر را کپی کنید:
   - **Project URL**
   - **anon public** key (هرگز کلید `service_role` را در سایت قرار ندهید!)
3. فایل `assets/js/config.js` را باز کرده و مقدارها را قرار دهید:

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

## گام ۶: ورود به `vl-control-room.html` و انتقال اولیه داده‌ها (Seed)

1. فایل‌ها را روی **GitHub Pages** منتشر کنید (یا با یک وب‌سرور محلی باز کنید).
2. به آدرس اختصاصی و غیرعمومی **`/vl-control-room.html`** بروید.
3. با ایمیل و رمز عبور Super Admin وارد شوید.
4. به تب **«۰۵ / پشتیبان‌گیری و Supabase»** بروید و روی دکمه **«ارسال کل داده‌ها به Supabase»** کلیک کنید.
   - تمام تنظیمات استودیو، پروژه‌ها و رزومه کامل سید مهدی سجادی در لحظه داخل دیتابیس Supabase ثبت می‌شوند!

> نکته امنیتی: هیچ لینکی به `vl-control-room.html` در فوتر سایت قرار ندارد و آدرس‌های قدیمی `admin.html` و `admin-helper.html` فوراً به `404.html` هدایت می‌شوند.

---

## گام ۷: افزودن اعضای جدید تیم و دادن دسترسی اختصاصی رزومه

دو روش بسیار ساده وجود دارد:

### روش ۱ (از داخل اتاق کنترل `vl-control-room.html`):
1. با حساب **Super Admin** وارد شوید.
2. به تب **«۰۴ / اعضای تیم و دسترسی‌ها»** بروید.
3. شناسه انگلیسی (مثلاً `sara-ahmadi`)، نام فارسی/انگلیسی، ایمیل و رمز عبور اولیه را وارد کنید و نقش را روی **`Member`** بگذارید.
4. دکمه **«+ افزودن عضو و ایجاد دسترسی»** را بزنید.
5. لینک رزومه اختصاصی (`resume.html?member=sara-ahmadi`) را کپی کنید و اطلاعات ورود را در اختیار عضو تیم قرار دهید.

> توجه: اگر در تنظیمات **Authentication → Providers → Email** گزینه **Confirm email** روشن باشد، کاربر جدید ابتدا باید ایمیل تأیید خود را باز کند یا مدیر از بخش Users ایمیل او را Confirm نماید.

### روش ۲ (دستی در پنل Supabase):
1. در **Authentication → Users** حساب ایمیل/رمز عضو جدید را بسازید و UUID او را بردارید.
2. در **SQL Editor** او را با `role_type = 'member'` در جدول `members` ثبت کنید.

### سطح دسترسی عضو تیم:
وقتی عضو تیم با ایمیل و رمز خودش وارد `vl-control-room.html` می‌شود:
- تب‌های **تنظیمات استودیو**، **پروژه‌های استودیو**، **اعضای تیم** و **پشتیبان‌گیری** به‌طور کامل مخفی می‌شوند.
- حتی اگر از طریق ابزارهای مرورگر تلاش به ویرایش جدول‌های دیگر کند، **PostgreSQL RLS** اجازه تغییر هیچ چیزی به‌جز ردیف رزومه شخصی خودش را نمی‌دهد!

---

## نکات مهم درباره GitHub Pages

- فایل `.nojekyll` در ریشه مخزن باید حفظ شود.
- برای تست و پیش‌نمایش محلی از `python -m http.server` یا افزونه Live Server استفاده کنید تا `fetch` روی `site-data.json` بدون محدودیت مرورگر کار کند.
- اگر روزی اینترنت کاربر به Supabase دسترسی نداشت، سایت به‌صورت خودکار و بدون هیچ خطایی از `assets/data/site-data.json` بارگذاری می‌شود.
