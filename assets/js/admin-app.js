/**
 * =========================================================================
 * VectorLine Studio — Protected Role-Based Control Room Engine
 * =========================================================================
 * - Super Admin (Seyyed Mahdi Sajjadi) or Local Offline Mode:
 *   Full access to Studio Settings, Projects CRUD, My Resume, Team Members
 *   & Permissions (with Supabase Auth account creation), and Backup/Sync.
 * - Team Member Role (`member`):
 *   Strictly restricted to editing ONLY their own personal resume row
 *   (`members` where auth.uid() = user_id) and copying their resume link.
 */
(() => {
  "use strict";

  const DB = window.VectorLineDB;
  const UI = window.VectorLineUI;
  const esc = UI.esc;

  let DATA = null;
  let MODE = "offline"; // "supabase" | "offline"
  let ROLE = "super_admin"; // "super_admin" | "member"
  let CURRENT_USER = null;
  let CURRENT_MEMBER_SLUG = "sajjadi";
  let ACTIVE_TAB = "studio";
  let EDITING_MEMBER_SLUG = "sajjadi";
  let toastTimer = null;

  const TAB_META = {
    studio: {
      eyebrow: "01 / STUDIO SETTINGS",
      title: "تنظیمات استودیو وکتورلاین",
      desc: "ویرایش هویت برند، تیتر هیرو، ظرفیت دو تیم، کلید نمایش نظرات مشتریان، اطلاعات تماس، پکیج‌ها و سوالات متداول."
    },
    projects: {
      eyebrow: "02 / PORTFOLIO & GALLERIES",
      title: "مدیریت نمونه‌کارهای استودیو",
      desc: "افزودن، ویرایش، حذف و تخصیص پروژه‌ها به اعضا (owner_member_slug) همراه با گالری ۱ تا ۶+ تصویر، ویدئو، صوت و کد."
    },
    "my-resume": {
      eyebrow: "03 / PERSONAL RESUME",
      title: "ویرایش رزومه شخصی",
      desc: "تغییر عکس پرسنلی، عنوان حرفه‌ای، بیوگرافی، کارت T-Shaped، سوابق شغلی/تحصیلی، گواهی‌نامه‌ها و مهارت‌ها."
    },
    team: {
      eyebrow: "04 / TEAM & ACCESS",
      title: "مدیریت اعضای تیم و دسترسی‌ها",
      desc: "افزودن اعضای جدید، تعیین سطح دسترسی (Super Admin / Member)، ساخت حساب ایمیل و رمز عبور در Supabase و کپی لینک رزومه."
    },
    backup: {
      eyebrow: "05 / BACKUP & SYNC",
      title: "پشتیبان‌گیری، خروجی JSON و همگام‌سازی Supabase",
      desc: "دانلود فایل مرجع site-data.json، بازیابی نسخه پشتیبان، پیش‌نمایش زنده پیش‌نویس و انتقال اولیه کل داده‌ها به Supabase."
    }
  };

  function showToast(msg) {
    const el = document.getElementById("admin-toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 3600);
  }

  function setSaveState(msg, isError = false) {
    const el = document.getElementById("save-state");
    if (!el) return;
    el.textContent = msg;
    el.style.color = isError ? "#f87171" : "var(--accent-emerald)";
  }

  function setNotice(html) {
    const el = document.getElementById("admin-notice");
    if (!el) return;
    if (!html) { el.hidden = true; el.innerHTML = ""; return; }
    el.hidden = false;
    el.innerHTML = html;
  }

  function getMember(slug) {
    return (DATA?.members || []).find(m => m.slug === slug) || null;
  }

  function getResumeUrl(slug) {
    const base = (window.VECTORLINE_CONFIG?.SITE_URL || "https://vectorline-studio.github.io/").replace(/\/+$/, "");
    return `${base}/resume.html?member=${encodeURIComponent(slug || "sajjadi")}`;
  }

  /* ---------------- Auth Gate Logic ---------------- */
  function updateAuthChip() {
    const chip = document.getElementById("auth-mode-chip");
    const submitBtn = document.getElementById("login-submit-btn");
    if (!chip) return;
    if (DB.isSupabaseConfigured()) {
      chip.className = "auth-status-chip cloud";
      chip.textContent = "اتصال ابری Supabase فعال است (ورود با ایمیل و رمز عبور)";
      if (submitBtn) submitBtn.disabled = false;
    } else {
      chip.className = "auth-status-chip offline";
      chip.textContent = "Supabase هنوز پیکربندی نشده — از حالت آفلاین / محلی استفاده کنید یا config.js را تکمیل نمایید.";
      if (submitBtn) submitBtn.disabled = true;
    }
  }

  function showAuthError(msg) {
    const el = document.getElementById("auth-error");
    if (!el) return;
    if (!msg) { el.hidden = true; el.textContent = ""; return; }
    el.hidden = false;
    el.textContent = msg;
  }

  async function enterControlRoom({ mode, role, memberSlug, user }) {
    MODE = mode;
    ROLE = role;
    CURRENT_USER = user || null;
    CURRENT_MEMBER_SLUG = memberSlug || "sajjadi";
    EDITING_MEMBER_SLUG = CURRENT_MEMBER_SLUG;

    // Load working dataset
    const loaded = await DB.loadPlatformData({
      previewDraft: false,
      includePrivateMembers: mode === "supabase" && role === "super_admin"
    });
    if (!loaded.data) {
      showAuthError("امکان بارگذاری اطلاعات سایت وجود ندارد. فایل assets/data/site-data.json را بررسی کنید.");
      return;
    }
    DATA = loaded.data;

    // Ensure member record exists in DATA for self-edit
    if (ROLE === "member" && CURRENT_MEMBER_SLUG && !getMember(CURRENT_MEMBER_SLUG)) {
      const own = await DB.getCurrentMemberProfile().catch(() => null);
      if (own) DATA.members.push(own);
    }

    document.getElementById("auth-gate").hidden = true;
    document.getElementById("admin-shell").hidden = false;

    // Apply Role-Based UI lockdown
    const isSuper = ROLE === "super_admin";
    document.querySelectorAll("[data-role='super_admin']").forEach(el => {
      el.hidden = !isSuper;
    });

    const roleBadge = document.getElementById("current-role-badge");
    roleBadge.className = `role-badge ${ROLE}`;
    roleBadge.textContent = MODE === "offline" ? "OFFLINE ADMIN" : (isSuper ? "SUPER ADMIN" : "MEMBER");

    const activeMem = getMember(CURRENT_MEMBER_SLUG);
    document.getElementById("sidebar-user-name").textContent = activeMem?.name?.fa || (isSuper ? "مدیر استودیو" : "عضو تیم");
    document.getElementById("sidebar-user-sub").textContent = CURRENT_USER?.email || (MODE === "offline" ? "ویرایش محلی و خروجی site-data.json" : "");
    document.getElementById("connection-status").textContent = MODE === "supabase" ? "متصل به Supabase Cloud" : "حالت محلی (site-data.json)";

    const myLink = document.getElementById("view-my-resume-link");
    if (myLink) myLink.href = `./resume.html?member=${encodeURIComponent(CURRENT_MEMBER_SLUG)}`;

    if (isSuper) {
      ACTIVE_TAB = "studio";
      setNotice(MODE === "offline"
        ? "<strong>حالت آفلاین / محلی فعال است.</strong> تغییرات در مرورگر ذخیره می‌شوند؛ برای انتشار نهایی فایل <code>site-data.json</code> را از تب ۰۵ دانلود و در <code>assets/data/</code> جایگزین کنید."
        : "");
    } else {
      ACTIVE_TAB = "my-resume";
      setNotice(`شما با نقش <strong>عضو تیم</strong> وارد شده‌اید و فقط به ویرایش رزومه شخصی خود (<code>${esc(CURRENT_MEMBER_SLUG)}</code>) دسترسی دارید.`);
    }

    switchTab(ACTIVE_TAB);
  }

  async function tryResumeCloudSession() {
    if (!DB.isSupabaseConfigured()) return;
    const session = await DB.getSession();
    if (!session) return;
    try {
      const profile = await DB.getCurrentMemberProfile();
      if (!profile) {
        await DB.signOut();
        return;
      }
      await enterControlRoom({
        mode: "supabase",
        role: profile.role_type === "super_admin" ? "super_admin" : "member",
        memberSlug: profile.slug,
        user: session.user
      });
    } catch {
      await DB.signOut();
    }
  }

  /* ---------------- Tab Switching ---------------- */
  function switchTab(tab) {
    if (ROLE !== "super_admin" && tab !== "my-resume") tab = "my-resume";
    ACTIVE_TAB = tab;
    document.querySelectorAll(".admin-nav-item").forEach(btn => {
      btn.classList.toggle("active", btn.getAttribute("data-tab") === tab);
    });
    const meta = TAB_META[tab] || TAB_META.studio;
    document.getElementById("active-eyebrow").textContent = meta.eyebrow;
    document.getElementById("active-title").textContent = meta.title;
    document.getElementById("active-description").textContent = meta.desc;

    const panel = document.getElementById("editor-panel");
    if (tab === "studio") renderStudioTab(panel);
    else if (tab === "projects") renderProjectsTab(panel);
    else if (tab === "my-resume") renderMemberResumeTab(panel, EDITING_MEMBER_SLUG);
    else if (tab === "team") renderTeamTab(panel);
    else if (tab === "backup") renderBackupTab(panel);
  }

  /* ---------------- Shared Field Builders ---------------- */
  function fieldBi(label, idPrefix, obj, isArea = false) {
    const fa = obj?.fa ?? "";
    const en = obj?.en ?? "";
    const tag = isArea ? "textarea" : "input";
    return `
      <div class="bilingual-editor">
        <div class="editor-field">
          <label class="field-language">${esc(label)} <span class="language-pill">FA</span></label>
          <${tag} data-bi="${esc(idPrefix)}.fa" ${isArea ? "" : 'type="text"'}>${isArea ? esc(fa) : ""}</${isArea ? "textarea" : "input"}>
        </div>
        <div class="editor-field">
          <label class="field-language">${esc(label)} <span class="language-pill">EN</span></label>
          <${tag} dir="ltr" data-bi="${esc(idPrefix)}.en" ${isArea ? "" : 'type="text"'}>${isArea ? esc(en) : ""}</${isArea ? "textarea" : "input"}>
        </div>
      </div>
    `.replace(`data-bi="${esc(idPrefix)}.fa" type="text">`, `data-bi="${esc(idPrefix)}.fa" type="text" value="${esc(fa)}">`)
     .replace(`data-bi="${esc(idPrefix)}.en" type="text">`, `data-bi="${esc(idPrefix)}.en" type="text" value="${esc(en)}">`);
  }

  /* ---------------- Tab 1: Studio Settings ---------------- */
  function renderStudioTab(panel) {
    const S = DATA.studio_settings || {};
    const c = S.contact || {};
    const cap = S.team_capacity || { webMedia: { status: "available", label: {} }, hardware: { status: "available", label: {} } };

    panel.innerHTML = `
      <div class="admin-section">
        <div class="admin-section-head">
          <div><h3>هویت برند و هیرو استودیو وکتورلاین</h3><p>نام، زیرعنوان، شعار و تنظیمات نمایش نظرات مشتریان.</p></div>
          <span class="admin-section-tag">BRAND</span>
        </div>
        <div class="editor-grid">
          ${fieldBi("نام برند", "s.brand_name", S.brand_name)}
          ${fieldBi("زیرعنوان برند", "s.brand_subtitle", S.brand_subtitle)}
          ${fieldBi("تیتر اصلی هیرو (HTML مجاز)", "s.hero_title_html", S.hero_title_html, true)}
          ${fieldBi("توضیح اصلی هیرو", "s.hero_lead", S.hero_lead, true)}
          ${fieldBi("متن درباره استودیو", "s.about.bio", S.about?.bio, true)}
          <div class="editor-field full">
            <label class="field-check">
              <input type="checkbox" id="s-show-testimonials" ${S.show_testimonials ? "checked" : ""} />
              <span><strong>نمایش بخش «دیدگاه کارفرمایان» (Testimonials) روی سایت عمومی</strong> — تا زمان ثبت نظرات واقعی غیرفعال بماند.</span>
            </label>
          </div>
        </div>
      </div>

      <div class="admin-section">
        <div class="admin-section-head">
          <div><h3>ظرفیت زنده دو تیم اجرایی</h3><p>در نوار بالای صفحه اصلی نمایش داده می‌شود.</p></div>
          <span class="admin-section-tag">CAPACITY</span>
        </div>
        <div class="editor-grid">
          <div class="editor-field">
            <label>وضعیت تیم وب و رسانه (Team A)</label>
            <select id="cap-web-status">
              <option value="available" ${cap.webMedia?.status !== "busy" ? "selected" : ""}>آماده پذیرش پروژه (سبز)</option>
              <option value="busy" ${cap.webMedia?.status === "busy" ? "selected" : ""}>ظرفیت محدود / پر (نارنجی)</option>
            </select>
          </div>
          <div class="editor-field">
            <label>وضعیت تیم مهندسی برق (Team B)</label>
            <select id="cap-hw-status">
              <option value="available" ${cap.hardware?.status !== "busy" ? "selected" : ""}>آماده پذیرش پروژه (سبز)</option>
              <option value="busy" ${cap.hardware?.status === "busy" ? "selected" : ""}>ظرفیت محدود / پر (نارنجی)</option>
            </select>
          </div>
          ${fieldBi("برچسب تیم وب و رسانه", "s.cap_web", cap.webMedia?.label)}
          ${fieldBi("برچسب تیم مهندسی برق", "s.cap_hw", cap.hardware?.label)}
        </div>
      </div>

      <div class="admin-section">
        <div class="admin-section-head">
          <div><h3>اطلاعات تماس مستقیم استودیو</h3><p>در فرم ثبت سفارش، هدر، QR و دکمه‌های بله/واتساپ/تلگرام استفاده می‌شود.</p></div>
          <span class="admin-section-tag">CONTACT</span>
        </div>
        <div class="editor-grid">
          <div class="editor-field"><label>آیدی بله (بدون @)</label><input dir="ltr" id="sc-bale" value="${esc(c.baleUsername || "")}" /></div>
          <div class="editor-field"><label>آیدی تلگرام (بدون @)</label><input dir="ltr" id="sc-tg" value="${esc(c.telegramUsername || "")}" /></div>
          <div class="editor-field"><label>شماره واتساپ (با کد کشور مثل 98912...)</label><input dir="ltr" id="sc-wa" value="${esc(c.whatsappNumber || "")}" /></div>
          <div class="editor-field"><label>شماره تماس نمایشی</label><input dir="ltr" id="sc-phone" value="${esc(c.phoneDisplay || "")}" /></div>
          <div class="editor-field"><label>ایمیل رسمی استودیو</label><input dir="ltr" id="sc-email" value="${esc(c.email || "")}" /></div>
          <div class="editor-field"><label>لینک گوگل درایو نمونه‌کارها</label><input dir="ltr" id="sc-drive" value="${esc(c.driveShowcase || "")}" /></div>
          <div class="editor-field"><label>آدرس وب‌سایت</label><input dir="ltr" id="sc-website" value="${esc(c.website || "https://vectorline-studio.github.io/")}" /></div>
          <div class="editor-field"><label>لینک GitHub استودیو</label><input dir="ltr" id="sc-github" value="${esc(c.github || "")}" /></div>
        </div>
      </div>

      <div class="admin-section">
        <div class="admin-section-head">
          <div><h3>پکیج‌ها و سوالات متداول (JSON پیشرفته)</h3><p>برای انعطاف کامل، می‌توانید فهرست پکیج‌ها، نظرات و FAQ را مستقیماً ویرایش کنید.</p></div>
          <span class="admin-section-tag">JSON</span>
        </div>
        <div class="editor-grid">
          <div class="editor-field full"><label>پکیج‌ها (packages JSON)</label><textarea dir="ltr" id="s-packages-json" rows="6">${esc(JSON.stringify(S.packages || [], null, 2))}</textarea></div>
          <div class="editor-field full"><label>نظرات کارفرمایان (testimonials JSON)</label><textarea dir="ltr" id="s-testimonials-json" rows="5">${esc(JSON.stringify(S.testimonials || [], null, 2))}</textarea></div>
          <div class="editor-field full"><label>سوالات متداول (faqs JSON)</label><textarea dir="ltr" id="s-faqs-json" rows="6">${esc(JSON.stringify(S.faqs || [], null, 2))}</textarea></div>
        </div>
      </div>
    `;
  }

  function collectStudioTab() {
    const S = DATA.studio_settings;
    const g = (sel) => document.querySelector(sel)?.value ?? "";
    S.brand_name = { fa: g("[data-bi='s.brand_name.fa']"), en: g("[data-bi='s.brand_name.en']") };
    S.brand_subtitle = { fa: g("[data-bi='s.brand_subtitle.fa']"), en: g("[data-bi='s.brand_subtitle.en']") };
    S.hero_title_html = { fa: g("[data-bi='s.hero_title_html.fa']"), en: g("[data-bi='s.hero_title_html.en']") };
    S.hero_lead = { fa: g("[data-bi='s.hero_lead.fa']"), en: g("[data-bi='s.hero_lead.en']") };
    S.about = S.about || {};
    S.about.bio = { fa: g("[data-bi='s.about.bio.fa']"), en: g("[data-bi='s.about.bio.en']") };
    S.show_testimonials = Boolean(document.getElementById("s-show-testimonials")?.checked);
    S.team_capacity = {
      webMedia: {
        status: document.getElementById("cap-web-status")?.value || "available",
        label: { fa: g("[data-bi='s.cap_web.fa']"), en: g("[data-bi='s.cap_web.en']") }
      },
      hardware: {
        status: document.getElementById("cap-hw-status")?.value || "available",
        label: { fa: g("[data-bi='s.cap_hw.fa']"), en: g("[data-bi='s.cap_hw.en']") }
      }
    };
    S.contact = {
      ...(S.contact || {}),
      baleUsername: g("#sc-bale").trim().replace(/^@/, ""),
      telegramUsername: g("#sc-tg").trim().replace(/^@/, ""),
      whatsappNumber: g("#sc-wa").trim().replace(/\D/g, ""),
      phoneDisplay: g("#sc-phone").trim(),
      email: g("#sc-email").trim(),
      driveShowcase: g("#sc-drive").trim(),
      website: g("#sc-website").trim(),
      github: g("#sc-github").trim()
    };
    S.packages = JSON.parse(document.getElementById("s-packages-json").value || "[]");
    S.testimonials = JSON.parse(document.getElementById("s-testimonials-json").value || "[]");
    S.faqs = JSON.parse(document.getElementById("s-faqs-json").value || "[]");
  }

  /* ---------------- Tab 2: Projects CRUD ---------------- */
  let editingProjectIndex = 0;
  function renderProjectsTab(panel) {
    const projects = DATA.studio_projects || [];
    if (!projects.length) {
      panel.innerHTML = `<div class="admin-section"><p class="empty-repeater">هنوز پروژه‌ای ثبت نشده است.</p><button type="button" class="btn btn-primary btn-sm" id="add-project-btn">+ افزودن اولین پروژه</button></div>`;
      return;
    }
    editingProjectIndex = Math.max(0, Math.min(editingProjectIndex, projects.length - 1));
    const p = projects[editingProjectIndex];
    const memberOpts = (DATA.members || []).map(m =>
      `<option value="${esc(m.slug)}" ${p.owner_member_slug === m.slug ? "selected" : ""}>${esc(m.name?.fa || m.slug)} (${esc(m.slug)})</option>`
    ).join("");

    panel.innerHTML = `
      <div class="admin-section">
        <div class="admin-section-head">
          <div><h3>فهرست پروژه‌های استودیو (${projects.length})</h3><p>یک پروژه را برای ویرایش انتخاب کنید یا پروژه جدید بسازید.</p></div>
          <button type="button" class="btn btn-primary btn-sm" id="add-project-btn">+ افزودن پروژه جدید</button>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          ${projects.map((it, idx) => `
            <button type="button" class="btn btn-sm ${idx === editingProjectIndex ? "btn-primary" : "btn-secondary"}" data-select-proj="${idx}">
              ${esc(it.title?.fa || it.id)}
            </button>
          `).join("")}
        </div>
      </div>

      <div class="admin-section">
        <div class="admin-section-head">
          <div><h3>ویرایش پروژه: ${esc(p.id)}</h3><p>پوشه تصاویر محلی: <code>assets/img/projects/${esc(p.id)}/</code></p></div>
          <button type="button" class="btn btn-secondary btn-sm" id="delete-project-btn" style="color:#f87171;border-color:rgba(239,68,68,.4)">حذف این پروژه</button>
        </div>

        <div class="editor-grid">
          <div class="editor-field"><label>شناسه یکتا (slug انگلیسی)</label><input dir="ltr" id="p-id" value="${esc(p.id)}" /></div>
          <div class="editor-field">
            <label>دسته‌بندی</label>
            <select id="p-cat">
              <option value="web" ${p.category === "web" ? "selected" : ""}>وب و نرم‌افزار / AI</option>
              <option value="hardware" ${p.category === "hardware" ? "selected" : ""}>مهندسی برق و سخت‌افزار</option>
              <option value="media" ${p.category === "media" ? "selected" : ""}>گرافیک، تدوین و رسانه</option>
            </select>
          </div>
          <div class="editor-field">
            <label>عضو مالک / راهبر پروژه (نمایش در رزومه او)</label>
            <select id="p-owner">
              <option value="">— فقط استودیو (بدون اتصال به رزومه خاص) —</option>
              ${memberOpts}
            </select>
          </div>
          <div class="editor-field"><label>ترتیب نمایش (عدد کوچکتر = بالاتر)</label><input type="number" dir="ltr" id="p-sort" value="${esc(p.sort_order ?? 10)}" /></div>
          ${fieldBi("سال اجرا", "p.year", p.year)}
          ${fieldBi("عنوان پروژه", "p.title", p.title)}
          ${fieldBi("خلاصه کوتاه", "p.summary", p.summary, true)}
          ${fieldBi("چالش / مسئله", "p.problem", p.problem, true)}
          ${fieldBi("راه‌حل و اجرا", "p.solution", p.solution, true)}
          ${fieldBi("نقش در پروژه", "p.role", p.role)}
          ${fieldBi("تیم مجری", "p.team", p.team)}
          <div class="editor-field">
            <label>مسیر / URL تصویر کاور</label>
            <input dir="ltr" id="p-cover" value="${esc(p.cover_image || "")}" />
            <div class="image-field-tools">
              <input type="file" accept="image/*" id="upload-proj-cover" />
              <span class="field-help">در حالت Supabase مستقیم در Storage آپلود می‌شود.</span>
            </div>
          </div>
          <div class="editor-field"><label>ابزارها (با کاما جدا کنید)</label><input dir="ltr" id="p-tools" value="${esc((p.tools || []).join(", "))}" /></div>
          <div class="editor-field"><label>لینک زنده (Live URL)</label><input dir="ltr" id="p-live" value="${esc(p.live_url || "")}" /></div>
          <div class="editor-field"><label>لینک Google Drive</label><input dir="ltr" id="p-drive" value="${esc(p.drive_url || "")}" /></div>
          <div class="editor-field full"><label>خروجی‌های فارسی (هر خط یک مورد)</label><textarea id="p-deliv-fa" rows="3">${esc((p.deliverables?.fa || []).join("\n"))}</textarea></div>
          <div class="editor-field full"><label>خروجی‌های انگلیسی (هر خط یک مورد)</label><textarea dir="ltr" id="p-deliv-en" rows="3">${esc((p.deliverables?.en || []).join("\n"))}</textarea></div>
          <div class="editor-field full"><label>گالری ۱ تا ۶+ تصویر (gallery JSON: آرایه‌ای از {src, caption:{fa,en}})</label><textarea dir="ltr" id="p-gallery-json" rows="4">${esc(JSON.stringify(p.gallery || [], null, 2))}</textarea></div>
          <div class="editor-field full"><label>ویدئوها (videos JSON: آپارات / یوتیوب / MP4)</label><textarea dir="ltr" id="p-videos-json" rows="3">${esc(JSON.stringify(p.videos || [], null, 2))}</textarea></div>
          <div class="editor-field full"><label>صوت / نریشن (audio JSON یا null)</label><textarea dir="ltr" id="p-audio-json" rows="2">${esc(JSON.stringify(p.audio || null, null, 2))}</textarea></div>
          <div class="editor-field full"><label>قطعه کد یا شماتیک (code_or_schematic JSON یا null)</label><textarea dir="ltr" id="p-code-json" rows="4">${esc(JSON.stringify(p.code_or_schematic || null, null, 2))}</textarea></div>
        </div>
      </div>
    `;
  }

  function collectProjectsTab() {
    const p = DATA.studio_projects[editingProjectIndex];
    if (!p) return null;
    const g = (sel) => document.querySelector(sel)?.value ?? "";
    const newId = UI.slugify(g("#p-id") || p.id);
    p.id = newId || p.id;
    p.category = g("#p-cat") || "web";
    p.owner_member_slug = g("#p-owner") || null;
    p.sort_order = Number(g("#p-sort")) || 10;
    p.year = { fa: g("[data-bi='p.year.fa']"), en: g("[data-bi='p.year.en']") };
    p.title = { fa: g("[data-bi='p.title.fa']"), en: g("[data-bi='p.title.en']") };
    p.summary = { fa: g("[data-bi='p.summary.fa']"), en: g("[data-bi='p.summary.en']") };
    p.problem = { fa: g("[data-bi='p.problem.fa']"), en: g("[data-bi='p.problem.en']") };
    p.solution = { fa: g("[data-bi='p.solution.fa']"), en: g("[data-bi='p.solution.en']") };
    p.role = { fa: g("[data-bi='p.role.fa']"), en: g("[data-bi='p.role.en']") };
    p.team = { fa: g("[data-bi='p.team.fa']"), en: g("[data-bi='p.team.en']") };
    p.cover_image = g("#p-cover").trim();
    p.fallback_image = `assets/img/placeholders/project-${p.category}.svg`;
    p.tools = g("#p-tools").split(",").map(s => s.trim()).filter(Boolean);
    p.live_url = g("#p-live").trim();
    p.drive_url = g("#p-drive").trim();
    p.deliverables = {
      fa: g("#p-deliv-fa").split("\n").map(s => s.trim()).filter(Boolean),
      en: g("#p-deliv-en").split("\n").map(s => s.trim()).filter(Boolean)
    };
    p.gallery = JSON.parse(g("#p-gallery-json") || "[]");
    p.videos = JSON.parse(g("#p-videos-json") || "[]");
    p.audio = JSON.parse(g("#p-audio-json") || "null");
    p.code_or_schematic = JSON.parse(g("#p-code-json") || "null");
    return p;
  }

  /* ---------------- Tab 3: Personal Resume Editor (Admin or Member) ---------------- */
  function renderMemberResumeTab(panel, slug) {
    const m = getMember(slug) || DATA.members[0];
    if (!m) {
      panel.innerHTML = `<div class="admin-section"><p>پروفایل عضو یافت نشد.</p></div>`;
      return;
    }
    EDITING_MEMBER_SLUG = m.slug;
    const mc = m.contact || {};
    const resumeLink = getResumeUrl(m.slug);

    const switchBar = ROLE === "super_admin" ? `
      <div class="admin-section">
        <div class="admin-section-head">
          <div><h3>انتخاب رزومه برای ویرایش</h3><p>به‌عنوان Super Admin می‌توانید رزومه هر یک از اعضا را ویرایش کنید.</p></div>
          <a href="./resume.html?member=${encodeURIComponent(m.slug)}" target="_blank" class="btn btn-secondary btn-sm">باز کردن صفحه عمومی ↗</a>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          ${DATA.members.map(mem => `
            <button type="button" class="btn btn-sm ${mem.slug === m.slug ? "btn-primary" : "btn-secondary"}" data-edit-member-resume="${esc(mem.slug)}">
              ${esc(mem.name?.fa || mem.slug)}
            </button>
          `).join("")}
        </div>
      </div>
    ` : "";

    panel.innerHTML = `
      ${switchBar}
      <div class="admin-section">
        <div class="admin-section-head">
          <div>
            <h3>اطلاعات اصلی رزومه: ${esc(m.name?.fa || m.slug)}</h3>
            <p>لینک مستقیم رزومه: <code class="font-mono">${esc(resumeLink)}</code></p>
          </div>
          <button type="button" class="btn btn-secondary btn-sm" data-copy-text="${esc(resumeLink)}">کپی لینک رزومه</button>
        </div>

        <div class="editor-grid">
          ${fieldBi("نام و نام خانوادگی", "m.name", m.name)}
          ${fieldBi("عنوان حرفه‌ای (Headline)", "m.headline", m.headline)}
          ${fieldBi("نقش در استودیو وکتورلاین", "m.studio_role", m.studio_role)}
          ${fieldBi("نشان دانشگاه / اعتبار", "m.university_badge", m.university_badge)}
          ${fieldBi("وضعیت همکاری", "m.availability", m.availability)}
          ${fieldBi("موقعیت مکانی (کامل)", "m.location", m.location)}
          ${fieldBi("موقعیت مکانی (کوتاه)", "m.location_short", m.location_short)}
          ${fieldBi("درباره من / خلاصه اجرایی (Bio)", "m.bio", m.bio, true)}

          <div class="editor-field full">
            <label>عکس پرسنلی (مسیر فایل یا آپلود مستقیم در Supabase Storage)</label>
            <input dir="ltr" id="m-avatar" value="${esc(m.avatar_url || "")}" />
            <div class="image-field-tools">
              <input type="file" accept="image/*" id="upload-member-avatar" />
              <img class="image-local-preview" id="member-avatar-preview" src="${esc(m.avatar_url || m.fallback_avatar || "assets/img/placeholders/avatar.svg")}" onerror="window.__handleImgError(this)" alt="" style="max-width:90px;max-height:90px;border-radius:14px" />
            </div>
          </div>

          <div class="editor-field"><label>آیدی بله (بدون @)</label><input dir="ltr" id="mc-bale" value="${esc(mc.baleUsername || "")}" /></div>
          <div class="editor-field"><label>آیدی تلگرام (بدون @)</label><input dir="ltr" id="mc-tg" value="${esc(mc.telegramUsername || "")}" /></div>
          <div class="editor-field"><label>شماره واتساپ</label><input dir="ltr" id="mc-wa" value="${esc(mc.whatsappNumber || "")}" /></div>
          <div class="editor-field"><label>شماره تماس نمایشی</label><input dir="ltr" id="mc-phone" value="${esc(mc.phoneDisplay || "")}" /></div>
          <div class="editor-field"><label>ایمیل شخصی</label><input dir="ltr" id="mc-email" value="${esc(mc.email || "")}" /></div>
          <div class="editor-field"><label>لینک GitHub</label><input dir="ltr" id="mc-github" value="${esc(mc.github || "")}" /></div>
          <div class="editor-field"><label>لینک LinkedIn</label><input dir="ltr" id="mc-linkedin" value="${esc(mc.linkedin || "")}" /></div>
          <div class="editor-field"><label>لینک آرشیو Google Drive</label><input dir="ltr" id="mc-drive" value="${esc(mc.driveShowcase || "")}" /></div>
        </div>
      </div>

      <div class="admin-section">
        <div class="admin-section-head">
          <div><h3>سوابق، مهارت‌ها، گواهی‌نامه‌ها و کارت T-Shaped</h3><p>ساختار کامل دوزبانه رزومه در قالب JSON تمیز.</p></div>
          <span class="admin-section-tag">RESUME DATA</span>
        </div>
        <div class="editor-grid">
          <div class="editor-field full"><label>سوابق شغلی، تحصیلات و فعالیت‌ها (timeline JSON)</label><textarea dir="ltr" id="m-timeline-json" rows="7">${esc(JSON.stringify(m.timeline || [], null, 2))}</textarea></div>
          <div class="editor-field full"><label>گواهی‌نامه‌ها و افتخارات (certifications JSON)</label><textarea dir="ltr" id="m-certs-json" rows="5">${esc(JSON.stringify(m.certifications || [], null, 2))}</textarea></div>
          <div class="editor-field full"><label>ماتریس مهارت‌ها (skills JSON)</label><textarea dir="ltr" id="m-skills-json" rows="6">${esc(JSON.stringify(m.skills || [], null, 2))}</textarea></div>
          <div class="editor-field full"><label>کارت مهندس چندبعدی (t_shaped_card JSON یا null)</label><textarea dir="ltr" id="m-tshaped-json" rows="5">${esc(JSON.stringify(m.t_shaped_card || null, null, 2))}</textarea></div>
          <div class="editor-field full"><label>پروژه‌های شخصی خارج از استودیو (personal_projects JSON)</label><textarea dir="ltr" id="m-personal-projects-json" rows="3">${esc(JSON.stringify(m.personal_projects || [], null, 2))}</textarea></div>
        </div>
      </div>
    `;
  }

  function collectMemberResumeTab() {
    const m = getMember(EDITING_MEMBER_SLUG);
    if (!m) return null;
    const g = (sel) => document.querySelector(sel)?.value ?? "";
    m.name = { fa: g("[data-bi='m.name.fa']"), en: g("[data-bi='m.name.en']") };
    m.headline = { fa: g("[data-bi='m.headline.fa']"), en: g("[data-bi='m.headline.en']") };
    m.studio_role = { fa: g("[data-bi='m.studio_role.fa']"), en: g("[data-bi='m.studio_role.en']") };
    m.university_badge = { fa: g("[data-bi='m.university_badge.fa']"), en: g("[data-bi='m.university_badge.en']") };
    m.availability = { fa: g("[data-bi='m.availability.fa']"), en: g("[data-bi='m.availability.en']") };
    m.location = { fa: g("[data-bi='m.location.fa']"), en: g("[data-bi='m.location.en']") };
    m.location_short = { fa: g("[data-bi='m.location_short.fa']"), en: g("[data-bi='m.location_short.en']") };
    m.bio = { fa: g("[data-bi='m.bio.fa']"), en: g("[data-bi='m.bio.en']") };
    m.avatar_url = g("#m-avatar").trim();
    m.contact = {
      ...(m.contact || {}),
      baleUsername: g("#mc-bale").trim().replace(/^@/, ""),
      telegramUsername: g("#mc-tg").trim().replace(/^@/, ""),
      whatsappNumber: g("#mc-wa").trim().replace(/\D/g, ""),
      phoneDisplay: g("#mc-phone").trim(),
      email: g("#mc-email").trim(),
      github: g("#mc-github").trim(),
      linkedin: g("#mc-linkedin").trim(),
      driveShowcase: g("#mc-drive").trim(),
      website: getResumeUrl(m.slug)
    };
    m.timeline = JSON.parse(g("#m-timeline-json") || "[]");
    m.certifications = JSON.parse(g("#m-certs-json") || "[]");
    m.skills = JSON.parse(g("#m-skills-json") || "[]");
    m.t_shaped_card = JSON.parse(g("#m-tshaped-json") || "null");
    m.personal_projects = JSON.parse(g("#m-personal-projects-json") || "[]");
    return m;
  }

  /* ---------------- Tab 4: Team Members & Access (Super Admin Only) ---------------- */
  function renderTeamTab(panel) {
    const members = DATA.members || [];
    const listHtml = members.map(m => {
      const url = getResumeUrl(m.slug);
      return `
        <div class="member-card-row">
          <div class="member-card-meta">
            <img src="${esc(m.avatar_url || m.fallback_avatar || "assets/img/placeholders/avatar.svg")}" onerror="window.__handleImgError(this)" alt="" />
            <div style="min-width:0">
              <strong style="display:block;font-size:13.5px">${esc(m.name?.fa || m.slug)} <span class="role-badge ${esc(m.role_type || "member")}">${esc(m.role_type || "member")}</span></strong>
              <span style="font-size:11.5px;color:var(--text-muted);display:block;overflow-wrap:anywhere">
                slug: <code>${esc(m.slug)}</code> • ${m.is_public ? "عمومی" : "مخفی"} • ${m.show_on_studio_team ? "نمایش در تیم استودیو" : "فقط رزومه مستقل"} ${m.email ? `• ${esc(m.email)}` : ""}
              </span>
            </div>
          </div>
          <div class="member-card-actions">
            <button type="button" class="btn btn-secondary btn-sm" data-copy-text="${esc(url)}">کپی لینک</button>
            <button type="button" class="btn btn-secondary btn-sm" data-toggle-member-public="${esc(m.slug)}">${m.is_public ? "مخفی کردن" : "انتشار عمومی"}</button>
            <button type="button" class="btn btn-primary btn-sm" data-jump-edit-member="${esc(m.slug)}">ویرایش رزومه</button>
            ${m.slug !== "sajjadi" ? `<button type="button" class="btn btn-secondary btn-sm" style="color:#f87171" data-delete-member="${esc(m.slug)}">حذف</button>` : ""}
          </div>
        </div>
      `;
    }).join("");

    panel.innerHTML = `
      <div class="admin-section">
        <div class="admin-section-head">
          <div><h3>اعضای فعلی استودیو وکتورلاین (${members.length})</h3><p>مدیریت وضعیت انتشار، نقش و لینک رزومه اختصاصی هر عضو.</p></div>
          <span class="admin-section-tag">TEAM DIRECTORY</span>
        </div>
        <div class="repeat-list">${listHtml}</div>
      </div>

      <div class="admin-section">
        <div class="admin-section-head">
          <div><h3>افزودن عضو جدید و ساخت حساب کاربری</h3><p>در حالت Supabase، هم پروفایل رزومه ساخته می‌شود و هم حساب ورود ایمیل/رمز عبور برای او ثبت می‌گردد.</p></div>
          <span class="admin-section-tag">CREATE ACCOUNT</span>
        </div>
        <div class="editor-grid">
          <div class="editor-field"><label>شناسه انگلیسی URL (مثال: sara-ahmadi)</label><input dir="ltr" id="nm-slug" placeholder="sara-ahmadi" /></div>
          <div class="editor-field"><label>نام فارسی</label><input id="nm-name-fa" placeholder="سارا احمدی" /></div>
          <div class="editor-field"><label>نام انگلیسی</label><input dir="ltr" id="nm-name-en" placeholder="Sara Ahmadi" /></div>
          <div class="editor-field">
            <label>نقش دسترسی (Role)</label>
            <select id="nm-role">
              <option value="member">Member (فقط ویرایش رزومه خودش)</option>
              <option value="super_admin">Super Admin (دسترسی کامل استودیو)</option>
            </select>
          </div>
          <div class="editor-field"><label>ایمیل ورود (اختیاری در حالت آفلاین)</label><input dir="ltr" type="email" id="nm-email" placeholder="sara@vectorline-studio.ir" /></div>
          <div class="editor-field"><label>رمز عبور اولیه (حداقل ۶ کاراکتر، برای ساخت حساب Supabase)</label><input dir="ltr" type="password" id="nm-password" placeholder="StrongPass123!" /></div>
          <div class="editor-field"><label class="field-check"><input type="checkbox" id="nm-public" checked /><span>نمایش عمومی رزومه</span></label></div>
          <div class="editor-field"><label class="field-check"><input type="checkbox" id="nm-show-team" checked /><span>نمایش در بخش تیم صفحه اصلی استودیو</span></label></div>
          <div class="editor-field full">
            <button type="button" class="btn btn-primary" id="create-member-btn">+ افزودن عضو و ایجاد دسترسی</button>
          </div>
        </div>
      </div>
    `;
  }

  /* ---------------- Tab 5: Dual Publishing (GitHub API + Supabase + Backup) ---------------- */
  function renderBackupTab(panel) {
    const gh = DB.getGithubConfig();
    panel.innerHTML = `
      <div class="publish-grid">
        <div class="publish-card full">
          <h3>انتشار مستقیم در GitHub Pages (بدون نیاز به Supabase)</h3>
          <p>تغییرات <code>site-data.json</code> و تصاویر آپلودشده را مستقیماً در مخزن <code>vectorline-studio/vectorline-studio.github.io</code> commit و منتشر کنید.</p>
          <div class="github-grid">
            <div class="github-field"><label>Owner</label><input id="gh-owner" value="${esc(gh.owner)}" /></div>
            <div class="github-field"><label>Repository</label><input id="gh-repo" value="${esc(gh.repo)}" /></div>
            <div class="github-field"><label>Branch</label><input id="gh-branch" value="${esc(gh.branch)}" /></div>
            <div class="github-field"><label>Data Path</label><input id="gh-path" value="${esc(gh.dataPath)}" /></div>
            <div class="github-field full">
              <label>GitHub Personal Access Token (Fine-grained PAT — فقط روی همین مرورگر ذخیره می‌شود)</label>
              <input id="gh-token" type="password" value="${esc(gh.token)}" placeholder="github_pat_..." />
            </div>
          </div>
          <div class="export-actions" style="margin-top:14px">
            <button type="button" class="btn btn-secondary btn-sm" id="save-gh-cfg-btn">ذخیره تنظیمات GitHub</button>
            <button type="button" class="btn btn-primary btn-sm" id="publish-gh-btn">انتشار مستقیم site-data.json در GitHub ↗</button>
          </div>
          <div class="github-warning">
            توکن PAT فقط داخل <code>localStorage</code> همین مرورگر نگهداری می‌شود و هرگز داخل فایل‌های سایت یا مخزن قرار نمی‌گیرد. برای آپلود مستقیم آواتار یا کاور پروژه به GitHub نیز ابتدا این تنظیمات را ذخیره کنید.
          </div>
        </div>

        <div class="publish-card">
          <h3>خروجی و بازیابی site-data.json</h3>
          <p>فایل مرجع آفلاین/fallback سایت را دانلود کنید یا از یک نسخه پشتیبان بازیابی نمایید.</p>
          <div class="export-actions">
            <button type="button" class="btn btn-primary btn-sm" id="export-json-btn">دانلود site-data.json</button>
            <button type="button" class="btn btn-secondary btn-sm" id="import-json-btn">بازیابی از فایل JSON</button>
            <button type="button" class="btn btn-secondary btn-sm" id="preview-site-btn">باز کردن پیش‌نمایش زنده ↗</button>
          </div>
        </div>

        <div class="publish-card">
          <h3>انتقال / Seed کل داده‌ها به Supabase</h3>
          <p>پس از اجرای <code>supabase-schema.sql</code> و تنظیم کلیدها در <code>config.js</code>، با یک کلیک تمام تنظیمات، پروژه‌ها و هر ۳ عضو را به دیتابیس ابری منتقل کنید.</p>
          <div class="export-actions">
            <button type="button" class="btn btn-primary btn-sm" id="seed-supabase-btn" ${MODE === "supabase" ? "" : "disabled"}>ارسال کل داده‌ها به Supabase</button>
          </div>
          ${MODE !== "supabase" ? `<p class="field-help" style="margin-top:8px">برای فعال شدن این دکمه، ابتدا با حساب Super Admin در حالت Supabase وارد شوید.</p>` : ""}
        </div>
      </div>
    `;
  }

  /* ---------------- Built-In Live Split-View Preview Drawer ---------------- */
  let CURRENT_PREVIEW_URL = "./index.html?preview=1";
  function renderPreviewTabs() {
    const wrap = document.getElementById("live-preview-tabs");
    if (!wrap) return;
    if (ROLE === "member") {
      const ownUrl = `./resume.html?member=${encodeURIComponent(CURRENT_MEMBER_SLUG)}&preview=1`;
      CURRENT_PREVIEW_URL = ownUrl;
      wrap.innerHTML = `<button type="button" class="btn btn-primary btn-sm" data-preview-url="${esc(ownUrl)}">رزومه من (${esc(CURRENT_MEMBER_SLUG)})</button>`;
      return;
    }
    const items = [
      { url: "./index.html?preview=1", label: "استودیو (index)" },
      ...(DATA?.members || []).map(m => ({
        url: `./resume.html?member=${encodeURIComponent(m.slug)}&preview=1`,
        label: m.name?.fa?.split(" ").slice(-1)[0] || m.slug
      }))
    ];
    wrap.innerHTML = items.map(it =>
      `<button type="button" class="btn btn-sm ${it.url === CURRENT_PREVIEW_URL ? "btn-primary" : "btn-secondary"}" data-preview-url="${esc(it.url)}">${esc(it.label)}</button>`
    ).join("");
  }

  function reloadPreviewIframe(url) {
    if (url) CURRENT_PREVIEW_URL = url;
    const iframe = document.getElementById("live-preview-iframe");
    if (!iframe) return;
    const sep = CURRENT_PREVIEW_URL.includes("?") ? "&" : "?";
    iframe.src = `${CURRENT_PREVIEW_URL}${sep}_ts=${Date.now()}`;
    renderPreviewTabs();
  }

  function setLivePreviewDrawer(open) {
    const drawer = document.getElementById("live-preview-drawer");
    const backdrop = document.getElementById("live-preview-backdrop");
    drawer?.classList.toggle("open", open);
    backdrop?.classList.toggle("open", open);
    drawer?.setAttribute("aria-hidden", String(!open));
    if (open) {
      DB.saveLiveDraft(DATA, true);
      reloadPreviewIframe(CURRENT_PREVIEW_URL);
    }
  }

  /* ---------------- Save Active Tab Handler ---------------- */
  async function handlePrimarySave() {
    try {
      if (ACTIVE_TAB === "studio") {
        collectStudioTab();
        if (MODE === "supabase") await DB.saveStudioSettings(DATA.studio_settings);
        else DB.safeSet(DB.KEYS.draft, JSON.stringify(DATA));
      } else if (ACTIVE_TAB === "projects") {
        const proj = collectProjectsTab();
        if (proj && MODE === "supabase") await DB.upsertProject(proj);
        else DB.safeSet(DB.KEYS.draft, JSON.stringify(DATA));
      } else if (ACTIVE_TAB === "my-resume") {
        const mem = collectMemberResumeTab();
        if (mem && MODE === "supabase") await DB.upsertMember(mem);
        else DB.safeSet(DB.KEYS.draft, JSON.stringify(DATA));
      } else {
        DB.safeSet(DB.KEYS.draft, JSON.stringify(DATA));
      }
      setSaveState(MODE === "supabase" ? "ذخیره در Supabase ✓" : "ذخیره در پیش‌نویس محلی ✓");
      showToast(MODE === "supabase" ? "تغییرات با موفقیت در Supabase ذخیره و منتشر شد." : "تغییرات در مرورگر ذخیره شد؛ برای انتشار فایل site-data.json را دانلود کنید.");
    } catch (err) {
      setSaveState("خطا در ذخیره", true);
      showToast(`خطا: ${err.message}`);
    }
  }

  /* ---------------- Event Binding ---------------- */
  function bindEvents() {
    document.getElementById("login-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      showAuthError("");
      const email = document.getElementById("login-email").value.trim();
      const pass = document.getElementById("login-password").value;
      if (!email || !pass) { showAuthError("لطفاً ایمیل و رمز عبور را وارد کنید."); return; }
      const btn = document.getElementById("login-submit-btn");
      btn.disabled = true; btn.textContent = "در حال ورود…";
      try {
        const session = await DB.signIn(email, pass);
        const profile = await DB.getCurrentMemberProfile();
        if (!profile) {
          throw new Error("حساب کاربری معتبر است اما هنوز هیچ ردیفی در جدول members به user_id شما متصل نشده است. راهنمای SETUP-DATABASE-GUIDE.md را بررسی کنید.");
        }
        await enterControlRoom({
          mode: "supabase",
          role: profile.role_type === "super_admin" ? "super_admin" : "member",
          memberSlug: profile.slug,
          user: session.user
        });
      } catch (err) {
        showAuthError(err.message || "ورود ناموفق بود.");
      } finally {
        btn.disabled = !DB.isSupabaseConfigured();
        btn.textContent = "ورود به پنل";
      }
    });

    document.getElementById("offline-mode-btn")?.addEventListener("click", () => {
      enterControlRoom({ mode: "offline", role: "super_admin", memberSlug: "sajjadi", user: null });
    });

    document.getElementById("logout-btn")?.addEventListener("click", async () => {
      await DB.signOut();
      window.location.reload();
    });

    document.getElementById("admin-theme-toggle")?.addEventListener("click", () => {
      const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      DB.safeSet(DB.KEYS.theme, next);
    });

    document.getElementById("copy-my-resume-btn")?.addEventListener("click", async () => {
      await UI.copyText(getResumeUrl(CURRENT_MEMBER_SLUG));
      showToast("لینک مستقیم رزومه شما کپی شد!");
    });

    document.getElementById("save-draft-btn")?.addEventListener("click", () => {
      try {
        if (ACTIVE_TAB === "studio") collectStudioTab();
        else if (ACTIVE_TAB === "projects") collectProjectsTab();
        else if (ACTIVE_TAB === "my-resume") collectMemberResumeTab();
        DB.saveLiveDraft(DATA, true);
        setSaveState("پیش‌نمایش زنده ذخیره شد ✓");
        showToast("پیش‌نمایش زنده ذخیره شد — صفحات سایت و پنل پیش‌نمایش به‌روزرسانی شدند.");
        if (document.getElementById("live-preview-drawer")?.classList.contains("open")) {
          reloadPreviewIframe(CURRENT_PREVIEW_URL);
        }
      } catch (err) { showToast(`خطای JSON: ${err.message}`); }
    });

    document.getElementById("open-live-preview-btn")?.addEventListener("click", () => {
      try {
        if (ACTIVE_TAB === "studio") collectStudioTab();
        else if (ACTIVE_TAB === "projects") collectProjectsTab();
        else if (ACTIVE_TAB === "my-resume") collectMemberResumeTab();
      } catch { /* ignore */ }
      setLivePreviewDrawer(true);
    });
    document.getElementById("close-live-preview")?.addEventListener("click", () => setLivePreviewDrawer(false));
    document.getElementById("live-preview-backdrop")?.addEventListener("click", () => setLivePreviewDrawer(false));
    document.getElementById("refresh-preview-iframe")?.addEventListener("click", () => reloadPreviewIframe());
    document.getElementById("open-preview-newtab")?.addEventListener("click", () => {
      DB.saveLiveDraft(DATA, true);
      window.open(CURRENT_PREVIEW_URL, "_blank", "noopener");
    });

    document.getElementById("primary-save-btn")?.addEventListener("click", handlePrimarySave);

    document.addEventListener("click", async (e) => {
      const navBtn = e.target.closest("[data-tab]");
      if (navBtn) { switchTab(navBtn.getAttribute("data-tab")); return; }

      const copyBtn = e.target.closest("[data-copy-text]");
      if (copyBtn) { await UI.copyText(copyBtn.getAttribute("data-copy-text")); showToast("کپی شد!"); return; }

      const selProj = e.target.closest("[data-select-proj]");
      if (selProj) {
        try { collectProjectsTab(); } catch { /* ignore */ }
        editingProjectIndex = Number(selProj.getAttribute("data-select-proj"));
        renderProjectsTab(document.getElementById("editor-panel"));
        return;
      }

      if (e.target.closest("#add-project-btn")) {
        const slug = `project-${Date.now().toString(36)}`;
        DATA.studio_projects.push({
          id: slug, category: "web", featured: false,
          year: { fa: "۱۴۰۵", en: "2026" },
          cover_image: `assets/img/projects/${slug}/cover.jpg`,
          fallback_image: "assets/img/placeholders/project-web.svg",
          gallery: [], videos: [], audio: null, code_or_schematic: null,
          live_url: "", drive_url: "", live_label: { fa: "مشاهده پروژه", en: "View Project" },
          service_key: "web",
          title: { fa: "پروژه جدید", en: "New Project" },
          summary: { fa: "توضیح کوتاه پروژه", en: "Short summary" },
          problem: { fa: "", en: "" }, solution: { fa: "", en: "" },
          deliverables: { fa: [], en: [] },
          role: { fa: "", en: "" }, team: { fa: "", en: "" },
          tools: [], owner_member_slug: CURRENT_MEMBER_SLUG,
          sort_order: (DATA.studio_projects.length + 1) * 10
        });
        editingProjectIndex = DATA.studio_projects.length - 1;
        renderProjectsTab(document.getElementById("editor-panel"));
        return;
      }

      if (e.target.closest("#delete-project-btn")) {
        const p = DATA.studio_projects[editingProjectIndex];
        if (!p || !confirm(`پروژه «${p.title?.fa || p.id}» حذف شود؟`)) return;
        try {
          if (MODE === "supabase") await DB.deleteProject(p.id);
          DATA.studio_projects.splice(editingProjectIndex, 1);
          editingProjectIndex = 0;
          renderProjectsTab(document.getElementById("editor-panel"));
          showToast("پروژه حذف شد.");
        } catch (err) { showToast(`خطا: ${err.message}`); }
        return;
      }

      const editMem = e.target.closest("[data-edit-member-resume]");
      if (editMem) {
        try { collectMemberResumeTab(); } catch { /* ignore */ }
        renderMemberResumeTab(document.getElementById("editor-panel"), editMem.getAttribute("data-edit-member-resume"));
        return;
      }

      const jumpMem = e.target.closest("[data-jump-edit-member]");
      if (jumpMem) {
        EDITING_MEMBER_SLUG = jumpMem.getAttribute("data-jump-edit-member");
        switchTab("my-resume");
        return;
      }

      const pubToggle = e.target.closest("[data-toggle-member-public]");
      if (pubToggle) {
        const mem = getMember(pubToggle.getAttribute("data-toggle-member-public"));
        if (!mem) return;
        mem.is_public = !mem.is_public;
        try {
          if (MODE === "supabase") await DB.upsertMember(mem);
          else DB.safeSet(DB.KEYS.draft, JSON.stringify(DATA));
          renderTeamTab(document.getElementById("editor-panel"));
          showToast(mem.is_public ? "رزومه این عضو عمومی شد." : "رزومه این عضو مخفی شد.");
        } catch (err) { showToast(`خطا: ${err.message}`); }
        return;
      }

      const delMem = e.target.closest("[data-delete-member]");
      if (delMem) {
        const slug = delMem.getAttribute("data-delete-member");
        if (!confirm(`عضو «${slug}» حذف شود؟`)) return;
        try {
          if (MODE === "supabase") await DB.deleteMember(slug);
          DATA.members = DATA.members.filter(m => m.slug !== slug);
          renderTeamTab(document.getElementById("editor-panel"));
          showToast("عضو حذف شد.");
        } catch (err) { showToast(`خطا: ${err.message}`); }
        return;
      }

      if (e.target.closest("#create-member-btn")) {
        const slug = UI.slugify(document.getElementById("nm-slug").value);
        const nameFa = document.getElementById("nm-name-fa").value.trim();
        const nameEn = document.getElementById("nm-name-en").value.trim() || nameFa;
        const role = document.getElementById("nm-role").value === "super_admin" ? "super_admin" : "member";
        const email = document.getElementById("nm-email").value.trim();
        const password = document.getElementById("nm-password").value;
        const isPublic = document.getElementById("nm-public").checked;
        const showTeam = document.getElementById("nm-show-team").checked;

        if (!slug || !nameFa) { showToast("شناسه انگلیسی (slug) و نام فارسی الزامی هستند."); return; }
        if (getMember(slug)) { showToast("این شناسه (slug) قبلاً ثبت شده است."); return; }

        let userId = null;
        try {
          if (MODE === "supabase" && email && password) {
            if (password.length < 6) throw new Error("رمز عبور حداقل باید ۶ کاراکتر باشد.");
            const signup = await DB.signUpMemberAccount(email, password, { slug, role });
            userId = signup.userId;
          }
          const newMem = {
            slug, user_id: userId, email, role_type: role,
            is_public: isPublic, show_on_studio_team: showTeam,
            name: { fa: nameFa, en: nameEn }, monogram: { fa: nameFa.slice(0, 2), en: nameEn.slice(0, 2).toUpperCase() },
            headline: { fa: "عضو تیم استودیو وکتورلاین", en: "VectorLine Studio Team Member" },
            studio_role: { fa: "متخصص تیم اجرایی", en: "Execution Team Specialist" },
            university_badge: { fa: "", en: "" },
            availability: { fa: "عضو تیم وکتورلاین", en: "VectorLine Team" },
            location: { fa: "اصفهان، ایران", en: "Isfahan, Iran" },
            location_short: { fa: "اصفهان، ایران", en: "Isfahan, Iran" },
            avatar_url: `assets/img/members/${slug}/avatar.jpg`,
            fallback_avatar: "assets/img/placeholders/avatar.svg",
            hero_visual: "", fallback_hero_visual: "assets/img/placeholders/hero-visual.svg",
            bio: { fa: "", en: "" }, t_shaped_card: null, facts: [],
            contact: { email, website: getResumeUrl(slug) },
            timeline: [], certifications: [], skills: [], personal_projects: [],
            sort_order: (DATA.members.length + 1) * 10
          };
          if (MODE === "supabase") await DB.upsertMember(newMem);
          DATA.members.push(newMem);
          DB.safeSet(DB.KEYS.draft, JSON.stringify(DATA));
          renderTeamTab(document.getElementById("editor-panel"));
          showToast(userId ? "عضو و حساب کاربری Supabase با موفقیت ساخته شد!" : "عضو جدید به لیست اضافه شد.");
        } catch (err) {
          showToast(`خطا: ${err.message}`);
        }
        return;
      }

      const prevTab = e.target.closest("[data-preview-url]");
      if (prevTab) {
        reloadPreviewIframe(prevTab.getAttribute("data-preview-url"));
        return;
      }

      if (e.target.closest("#save-gh-cfg-btn")) {
        DB.saveGithubConfig({
          owner: document.getElementById("gh-owner")?.value,
          repo: document.getElementById("gh-repo")?.value,
          branch: document.getElementById("gh-branch")?.value,
          dataPath: document.getElementById("gh-path")?.value,
          token: document.getElementById("gh-token")?.value
        });
        showToast("تنظیمات GitHub API ذخیره شد.");
        return;
      }

      if (e.target.closest("#publish-gh-btn")) {
        const cfg = {
          owner: document.getElementById("gh-owner")?.value,
          repo: document.getElementById("gh-repo")?.value,
          branch: document.getElementById("gh-branch")?.value,
          dataPath: document.getElementById("gh-path")?.value,
          token: document.getElementById("gh-token")?.value
        };
        DB.saveGithubConfig(cfg);
        if (!cfg.token) { showToast("لطفاً ابتدا GitHub PAT را وارد کنید."); return; }
        try {
          setSaveState("در حال انتشار در GitHub...");
          await DB.publishDataToGithub(DATA);
          DB.clearLiveDraft();
          setSaveState("منتشر شد در GitHub ✓");
          showToast("فایل site-data.json با موفقیت در GitHub Pages منتشر شد! (حدود ۱ دقیقه بعد زنده می‌شود)");
        } catch (err) {
          setSaveState("خطای GitHub API", true);
          showToast(`خطا در انتشار GitHub: ${err.message}`);
        }
        return;
      }

      if (e.target.closest("#export-json-btn")) {
        UI.downloadTextFile("site-data.json", JSON.stringify(DATA, null, 2) + "\n");
        showToast("فایل site-data.json دانلود شد.");
        return;
      }
      if (e.target.closest("#import-json-btn")) {
        document.getElementById("restore-json-input")?.click();
        return;
      }
      if (e.target.closest("#preview-site-btn")) {
        DB.saveLiveDraft(DATA, true);
        window.open("./index.html?preview=1", "_blank", "noopener");
        return;
      }
      if (e.target.closest("#seed-supabase-btn")) {
        if (!confirm("تمام تنظیمات، پروژه‌ها و اعضا به Supabase ارسال/به‌روزرسانی شوند؟")) return;
        try {
          await DB.seedAllToSupabase(DATA);
          showToast("همگام‌سازی کامل با Supabase با موفقیت انجام شد!");
        } catch (err) { showToast(`خطا در Seed: ${err.message}`); }
      }
    });

    // File uploads (Avatar, Project Cover, JSON Restore)
    document.addEventListener("change", async (e) => {
      if (e.target.id === "restore-json-input") {
        const file = e.target.files?.[0];
        if (!file) return;
        try {
          const parsed = JSON.parse(await file.text());
          DATA = DB.normalizeData(parsed);
          DB.safeSet(DB.KEYS.draft, JSON.stringify(DATA));
          switchTab(ACTIVE_TAB);
          showToast("فایل JSON با موفقیت بازیابی شد.");
        } catch (err) { showToast(`JSON نامعتبر است: ${err.message}`); }
        e.target.value = "";
        return;
      }

      if (e.target.id === "upload-member-avatar") {
        const file = e.target.files?.[0];
        if (!file) return;
        const ext = (file.name.split(".").pop() || "jpg").toLowerCase();
        const repoPath = `assets/img/members/${EDITING_MEMBER_SLUG}/avatar.${ext}`;
        if (MODE === "supabase") {
          try {
            showToast("در حال آپلود تصویر در Supabase Storage...");
            const url = await DB.uploadMediaFile(file, `members/${EDITING_MEMBER_SLUG}/avatar.${ext}`);
            document.getElementById("m-avatar").value = url;
            document.getElementById("member-avatar-preview").src = url;
            showToast("تصویر با موفقیت آپلود شد! دکمه «ذخیره تغییرات» را بزنید.");
          } catch (err) { showToast(`خطا در آپلود: ${err.message}`); }
        } else if (DB.getGithubConfig().token) {
          try {
            showToast("در حال آپلود مستقیم آواتار در GitHub...");
            await DB.uploadMediaToGithub(file, repoPath);
            document.getElementById("m-avatar").value = repoPath;
            const reader = new FileReader();
            reader.onload = () => { document.getElementById("member-avatar-preview").src = reader.result; };
            reader.readAsDataURL(file);
            showToast(`آواتار در ${repoPath} آپلود شد! حالا site-data.json را منتشر کنید.`);
          } catch (err) { showToast(`خطا در آپلود GitHub: ${err.message}`); }
        } else {
          document.getElementById("m-avatar").value = repoPath;
          const reader = new FileReader();
          reader.onload = () => { document.getElementById("member-avatar-preview").src = reader.result; };
          reader.readAsDataURL(file);
          showToast(`پیش‌نمایش آماده شد؛ فایل را در ${repoPath} قرار دهید.`);
        }
        return;
      }

      if (e.target.id === "upload-proj-cover") {
        const file = e.target.files?.[0];
        if (!file) return;
        const proj = DATA.studio_projects[editingProjectIndex];
        const ext = (file.name.split(".").pop() || "jpg").toLowerCase();
        const repoPath = proj ? `assets/img/projects/${proj.id}/cover.${ext}` : "";
        if (MODE === "supabase" && proj) {
          try {
            showToast("در حال آپلود کاور پروژه...");
            const url = await DB.uploadMediaFile(file, `projects/${proj.id}/cover.${ext}`);
            document.getElementById("p-cover").value = url;
            showToast("کاور آپلود شد! دکمه ذخیره را بزنید.");
          } catch (err) { showToast(`خطا: ${err.message}`); }
        } else if (proj && DB.getGithubConfig().token) {
          try {
            showToast("در حال آپلود مستقیم کاور در GitHub...");
            await DB.uploadMediaToGithub(file, repoPath);
            document.getElementById("p-cover").value = repoPath;
            showToast(`کاور در ${repoPath} آپلود شد!`);
          } catch (err) { showToast(`خطا در آپلود GitHub: ${err.message}`); }
        } else if (proj) {
          document.getElementById("p-cover").value = repoPath;
          showToast(`مسیر پیشنهادی درج شد: ${repoPath}`);
        }
      }
    });
  }

  // Boot
  const savedTheme = DB.safeGet(DB.KEYS.theme) === "light" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", savedTheme);
  updateAuthChip();
  bindEvents();
  tryResumeCloudSession();
})();
