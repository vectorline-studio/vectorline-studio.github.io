(() => {
  "use strict";

  const DATA_URL = "./assets/data/portfolio-data.json";
  const DRAFT_KEY = "sajjadi_portfolio_draft";
  const GITHUB_KEY = "sajjadi_github_settings";
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  let draft = null;
  let activeTab = "identity";
  let isDirty = false;
  let language = "fa";
  let toastTimer = null;
  const localImagePreviews = new Map();

  const UI = {
    fa: {
      dashboardTitle: "مدیریت محتوای استودیو",
      dashboardSubtitle: "بدون ویرایش مستقیم کد، تمام بخش‌های پویا را مدیریت کنید.",
      tabs: {
        identity: ["هویت، پروفایل و ظرفیت تیم‌ها", "اطلاعات برند، راه‌های ارتباطی، تصاویر و وضعیت تیم‌های اجرایی."],
        projects: ["مدیریت کامل نمونه‌کارها", "افزودن، ویرایش، حذف، مرتب‌سازی و مدیریت رسانهٔ هر پروژه."],
        career: ["سوابق و گواهی‌نامه‌ها", "مدیریت سوابق تحصیلی، تجربیات، فعالیت‌ها و مدارک."],
        skills: ["ماتریس مهارت‌ها و ابزارها", "مدیریت دسته‌بندی‌ها، مهارت‌ها و سطح تسلط."],
        content: ["پکیج‌ها، نظرات و محتوای سایت", "ویرایش پکیج‌های خدمات، نظرات، پرسش‌ها و سایر بخش‌های پویا."],
        publish: ["انتشار، پشتیبان و GitHub", "پیش‌نمایش محلی، دریافت JSON، بازیابی نسخه و انتشار مستقیم در GitHub."]
      },
      add: "افزودن مورد", delete: "حذف", moveUp: "بالا", moveDown: "پایین", edit: "ویرایش فیلدها",
      empty: "هنوز موردی ثبت نشده است.", saveDraft: "پیش‌نویس در مرورگر ذخیره شد.", dirty: "تغییرات ذخیره‌نشده",
      saved: "پیش‌نویس ذخیره‌شده در مرورگر", export: "دانلود JSON", preview: "پیش‌نمایش زنده",
      confirmDelete: "این مورد حذف شود؟", restoreOk: "فایل پشتیبان با موفقیت بارگذاری شد.",
      noData: "فایل JSON بارگذاری نشد؛ نسخهٔ جایگزین موجود در پروژه استفاده می‌شود.",
      loading: "در حال بارگذاری داده‌های سایت…", previewHint: "پیش‌نمایش فایل انتخاب‌شده در همین پنل؛ برای انتشار، از آپلودر GitHub استفاده کنید.",
      imageTarget: "مسیر هدف تصویر", chooseImage: "انتخاب تصویر برای پیش‌نمایش", optional: "اختیاری",
      projectPaths: "ساختار تصاویر این پروژه", projectSlug: "شناسه پوشه (slug)", projectCover: "کاور پروژه",
      projectShots: "گالری: shot-1.jpg تا shot-6.jpg و بیشتر", githubNeed: "برای اتصال، Owner، نام مخزن، Branch و توکن دارای دسترسی Contents را وارد کنید.",
      githubSaved: "تنظیمات GitHub در مرورگر ذخیره شد.", publishOk: "فایل JSON در GitHub ثبت شد.", uploadOk: "تصویر در مسیر انتخاب‌شده GitHub بارگذاری شد.",
      operationFailed: "عملیات انجام نشد", tokenWarning: "توکن فقط در localStorage همین مرورگر نگهداری می‌شود؛ روی دستگاه مشترک ذخیره نکنید و پس از اتمام کار آن را از تنظیمات مرورگر پاک کنید.",
      noToken: "ابتدا تنظیمات GitHub را ذخیره و توکن را وارد کنید.", fileTooLarge: "برای آپلود مستقیم، لطفاً تصویری کوچک‌تر از ۱۵ مگابایت انتخاب کنید.",
      connection: "داده‌ها آماده‌اند", directPublish: "انتشار portfolio-data.json", directUpload: "آپلود مستقیم تصویر", settingsSave: "ذخیره تنظیمات GitHub",
      branch: "شاخه (Branch)", owner: "مالک یا سازمان (Owner)", repository: "نام مخزن (Repository)", token: "توکن دسترسی شخصی (PAT)",
      uploadPreset: "مقصد تصویر", projectFolder: "شناسه پوشه پروژه", certificateName: "نام فایل گواهی‌نامه", customPath: "مسیر دقیق فایل در مخزن",
      pickFile: "انتخاب فایل تصویر", saveAndPreview: "ذخیره پیش‌نویس و بازکردن سایت", restore: "بازیابی JSON", confirmPublish: "تغییرات فعلی در مخزن GitHub ثبت شوند؟",
      optionalObject: "این بخش اختیاری است و هنوز ساخته نشده.", enable: "فعال‌سازی", videoInvalid: "لینک ویدئو شناسایی نشد. لینک آپارات، YouTube یا فایل MP4/WebM وارد کنید.",
      sections: { brand: "هویت برند", teamCapacity: "ظرفیت زندهٔ تیم‌ها", profile: "پروفایل، معرفی و تماس", teams: "تصاویر و اطلاعات کارت‌های تیم" }
    },
    en: {
      dashboardTitle: "Studio Content Management",
      dashboardSubtitle: "Manage dynamic sections without editing source code.",
      tabs: {
        identity: ["Identity, Profile & Team Capacity", "Brand details, contact channels, image paths and team availability."],
        projects: ["Complete Project Management", "Add, edit, delete, reorder and manage project media."],
        career: ["Timeline & Certificates", "Manage education, work experience, activities and certificates."],
        skills: ["Skills Matrix & Tools", "Manage skill categories, individual skills and proficiency levels."],
        content: ["Packages, Reviews & Site Content", "Edit service packages, testimonials, FAQs and other dynamic sections."],
        publish: ["Publish, Backup & GitHub", "Preview drafts, export JSON, restore backups and publish to GitHub."]
      },
      add: "Add item", delete: "Delete", moveUp: "Up", moveDown: "Down", edit: "Edit fields",
      empty: "No items yet.", saveDraft: "Draft saved in this browser.", dirty: "Unsaved changes",
      saved: "Draft saved locally", export: "Download JSON", preview: "Live Preview",
      confirmDelete: "Delete this item?", restoreOk: "Backup restored successfully.",
      noData: "JSON could not be loaded; the bundled fallback data is being used.", loading: "Loading site data…",
      previewHint: "Local preview of the selected file. Use the GitHub uploader to publish it.", imageTarget: "Image target path", chooseImage: "Choose image for preview", optional: "Optional",
      projectPaths: "Project image folder", projectSlug: "Folder slug", projectCover: "Project cover", projectShots: "Gallery: shot-1.jpg through shot-6.jpg and beyond",
      githubNeed: "Enter Owner, Repository, Branch and a token with Contents access.", githubSaved: "GitHub settings saved in this browser.", publishOk: "JSON file committed to GitHub.", uploadOk: "Image uploaded to the selected GitHub path.",
      operationFailed: "Operation failed", noToken: "Save GitHub settings and enter a token first.", fileTooLarge: "Choose an image smaller than 15 MB for direct upload.",
      tokenWarning: "The token is stored only in this browser's localStorage. Do not save it on a shared device; remove it from browser storage when finished.",
      connection: "Data ready", directPublish: "Publish portfolio-data.json", directUpload: "Upload image to GitHub", settingsSave: "Save GitHub settings",
      branch: "Branch", owner: "Owner / Organization", repository: "Repository", token: "Personal Access Token (PAT)",
      uploadPreset: "Image destination", projectFolder: "Project folder slug", certificateName: "Certificate filename", customPath: "Exact repository file path",
      pickFile: "Choose image file", saveAndPreview: "Save draft & open site", restore: "Restore JSON", confirmPublish: "Commit the current changes to GitHub?",
      optionalObject: "This section is optional and has not been created yet.", enable: "Enable", videoInvalid: "Video URL not recognized. Enter an Aparat, YouTube or MP4/WebM URL.",
      sections: { brand: "Brand identity", teamCapacity: "Live team capacity", profile: "Profile, introduction & contact", teams: "Team cards and images" }
    }
  };

  const FIELD_LABELS = {
    brand: ["برند", "Brand"], logoDark: ["لوگو (حالت تیره)", "Dark logo"], logoLight: ["لوگو (حالت روشن)", "Light logo"], favicon: ["فاوآیکون", "Favicon"], fallbackLogo: ["لوگوی جایگزین", "Fallback logo"],
    profile: ["پروفایل", "Profile"], brandName: ["نام برند", "Brand name"], brandSubtitle: ["زیرعنوان برند", "Brand subtitle"], name: ["نام و نام خانوادگی", "Full name"], monogram: ["مونوگرام", "Monogram"], avatar: ["تصویر پرتره", "Portrait"], fallbackAvatar: ["تصویر جایگزین پرتره", "Portrait fallback"], heroVisual: ["تصویر نمایشی هیرو", "Hero showcase visual"], fallbackHeroVisual: ["تصویر جایگزین هیرو", "Hero visual fallback"],
    headline: ["عنوان حرفه‌ای", "Professional headline"], heroTitleHtml: ["تیتر اصلی هیرو (HTML مجاز)", "Hero headline (HTML allowed)"], heroLead: ["معرفی کوتاه صفحه اصلی", "Hero introduction"], bio: ["زندگی‌نامه / معرفی کامل", "Full biography"], typingRoles: ["عنوان‌های چرخشی", "Rotating role titles"], facts: ["اطلاعات کلیدی", "Key facts"],
    iutBadge: ["نشان دانشگاه", "University badge"], availability: ["وضعیت همکاری", "Availability label"], location: ["موقعیت مکانی", "Location"], locationShort: ["موقعیت کوتاه", "Short location"], contact: ["راه‌های ارتباطی", "Contact channels"], email: ["ایمیل", "Email"], phoneDisplay: ["شماره نمایشی تلفن", "Display phone"], whatsappNumber: ["شماره واتساپ", "WhatsApp number"], baleUsername: ["شناسه بله", "Bale username"], telegramUsername: ["شناسه تلگرام", "Telegram username"], github: ["لینک GitHub", "GitHub URL"], linkedin: ["لینک LinkedIn", "LinkedIn URL"], driveShowcase: ["لینک Google Drive", "Google Drive URL"], website: ["وب‌سایت", "Website"], responseTime: ["زمان پاسخ‌گویی", "Response time"],
    teamCapacity: ["ظرفیت تیم‌ها", "Team capacity"], webMedia: ["تیم وب و رسانه", "Web & Media Team"], hardware: ["تیم سخت‌افزار", "Hardware Team"], status: ["وضعیت ظرفیت", "Capacity status"], label: ["متن وضعیت", "Status label"], available: ["آماده پذیرش", "Available"], busy: ["ظرفیت تکمیل", "Busy"],
    id: ["شناسه یکتا", "Unique ID"], code: ["کد", "Code"], title: ["عنوان", "Title"], category: ["دسته‌بندی", "Category"], featured: ["پروژه شاخص", "Featured"], year: ["سال", "Year"], coverImage: ["مسیر تصویر کاور", "Cover image path"], fallbackImage: ["تصویر جایگزین", "Fallback image"], gallery: ["گالری تصاویر", "Image gallery"], videos: ["ویدئوها", "Videos"], url: ["لینک", "URL"], caption: ["زیرنویس / کپشن", "Caption"], src: ["مسیر یا لینک فایل", "File path or URL"], audio: ["نمونه صوتی", "Audio sample"], audioTitle: ["عنوان صوتی", "Audio title"], codeOrSchematic: ["کد یا شماتیک", "Code or schematic"], language: ["زبان کدنویسی", "Code language"], image: ["تصویر", "Image"], code: ["کد", "Code"], fallback: ["تصویر جایگزین", "Fallback"], liveUrl: ["لینک زنده", "Live URL"], driveUrl: ["لینک Google Drive", "Google Drive URL"], liveLabel: ["متن دکمه لینک", "Link button label"], serviceKey: ["شناسه خدمت", "Service key"], summary: ["خلاصه", "Summary"], problem: ["مسئله و چالش", "Problem"], solution: ["راه‌حل", "Solution"], deliverables: ["خروجی‌های پروژه", "Deliverables"], role: ["نقش اجرایی", "Role"], team: ["تیم مسئول", "Team"], tools: ["ابزارها و فناوری‌ها", "Tools & technologies"],
    date: ["بازه / تاریخ", "Date / period"], org: ["سازمان / دانشگاه", "Organization / university"], type: ["نوع سابقه", "Entry type"], bullets: ["شرح فعالیت‌ها", "Activity bullets"], issuer: ["صادرکننده", "Issuer"], mastery: ["سطح تسلط", "Proficiency"], level: ["سطح مهارت", "Skill level"], items: ["موارد", "Items"],
    badge: ["برچسب", "Badge"], price: ["قیمت", "Price"], features: ["ویژگی‌ها", "Features"], name: ["نام", "Name"], role: ["سمت / نقش", "Role"], quote: ["نظر", "Quote"], q: ["پرسش", "Question"], a: ["پاسخ", "Answer"],
    tone: ["تم رنگی", "Color tone"], code: ["کد", "Code"], imageAlt: ["متن جایگزین تصویر", "Image alt text"], desc: ["توضیحات", "Description"], roles: ["نقش‌ها", "Roles"], num: ["شماره", "Number"],
    metrics: ["شاخص‌های صفحه اصلی", "Hero metrics"], departments: ["دپارتمان‌ها", "Departments"], teams: ["تیم‌ها", "Teams"], workflow: ["مراحل اجرا", "Workflow"], timeline: ["سوابق زمانی", "Timeline"], certifications: ["گواهی‌نامه‌ها", "Certifications"], skills: ["مهارت‌ها", "Skills"], projects: ["نمونه‌کارها", "Projects"], packages: ["پکیج‌های خدمات", "Service packages"], testimonials: ["نظرات مشتریان", "Testimonials"], faqs: ["سؤالات متداول", "FAQs"],
    quoteDepartments: ["دپارتمان‌های فرم سفارش", "Quote departments"], quoteServices: ["خدمات فرم سفارش", "Quote services"], quoteTimelines: ["بازه‌های زمانی سفارش", "Quote timelines"], quoteConsultSlots: ["زمان‌های مشاوره", "Consultation slots"], response: ["زمان پاسخ", "Response"],
    eyebrow: ["متن کوچک بالای عنوان", "Eyebrow"], subtitle: ["زیرعنوان", "Subtitle"], label: ["برچسب", "Label"], value: ["مقدار", "Value"],
  };

  const TAB_META = {
    identity: ["01 / IDENTITY", "هویت، پروفایل و ظرفیت تیم‌ها", "Brand, Profile & Team Capacity"],
    projects: ["02 / PORTFOLIO", "نمونه‌کارها و گالری پروژه", "Projects & Galleries"],
    career: ["03 / EXPERIENCE", "سوابق و گواهی‌نامه‌ها", "Timeline & Certificates"],
    skills: ["04 / CAPABILITIES", "ماتریس مهارت‌ها و ابزارها", "Skills Matrix & Tools"],
    content: ["05 / SITE CONTENT", "پکیج‌ها، نظرات و محتوای سایت", "Packages, Reviews & Site Content"],
    publish: ["06 / DEPLOYMENT", "انتشار، پشتیبان و GitHub", "Publish, Backup & GitHub"]
  };

  function tr(key, fallback = "") { return UI[language][key] || fallback; }
  function esc(value) {
    return String(value ?? "").replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  }
  function clone(value) { return JSON.parse(JSON.stringify(value)); }
  function toast(message) {
    const el = $("#admin-toast");
    if (!el) return;
    el.textContent = message;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 3300);
  }
  function setDirty() {
    isDirty = true;
    const el = $("#save-state");
    if (el) el.textContent = tr("dirty", "Unsaved changes");
    el?.classList.add("is-dirty");
  }
  function setSavedState() {
    isDirty = false;
    const el = $("#save-state");
    if (el) el.textContent = tr("saved", "Draft saved locally");
    el?.classList.remove("is-dirty");
  }
  function loadGitHubSettings() {
    try { return JSON.parse(localStorage.getItem(GITHUB_KEY) || "{}"); }
    catch { return {}; }
  }
  function getByPath(path) {
    return path.split(".").reduce((value, key) => value == null ? undefined : value[key], draft);
  }
  function setByPath(path, value) {
    const parts = path.split(".");
    const leaf = parts.pop();
    const parent = parts.reduce((value, key) => value[key], draft);
    parent[leaf] = value;
  }
  function isObject(value) { return value !== null && typeof value === "object" && !Array.isArray(value); }
  function isBilingual(value) { return isObject(value) && ("fa" in value || "en" in value) && Object.keys(value).every(k => k === "fa" || k === "en"); }
  function labelFor(key) {
    const item = FIELD_LABELS[key];
    if (item) return language === "fa" ? item[0] : item[1];
    return key.replace(/([A-Z])/g, " $1").replace(/^./, s => s.toUpperCase());
  }
  function guessDirection(key, value) {
    if (key === "en" || /url|path|slug|email|github|linkedin|website|username|code|language|id|tools/i.test(key) || /^[\x00-\x7F]*$/.test(String(value || ""))) return "ltr";
    return "rtl";
  }
  function isLongField(key, value) {
    return String(value || "").length > 110 || /bio|summary|problem|solution|description|desc|lead|quote|answer|bullets|snippet|code|heroTitleHtml|headline/i.test(key);
  }
  function isImagePathField(path, key) {
    return /(?:coverImage|avatar|heroVisual|logoDark|logoLight|favicon|fallbackLogo|fallbackAvatar|fallbackHeroVisual|fallbackImage|image)$/i.test(key) || /\.gallery\.\d+\.src$/.test(path);
  }
  function imageFieldTools(path, value) {
    const preview = localImagePreviews.get(path);
    const current = preview || (typeof value === "string" && /^(https?:|data:)/i.test(value) ? value : "");
    return `<div class="image-field-tools">
      <input type="file" accept="image/*" data-local-image="${esc(path)}" aria-label="${esc(tr("chooseImage"))}" />
      <span class="field-help">${esc(tr("previewHint"))}</span>
    </div>
    ${current ? `<img class="image-local-preview" src="${esc(current)}" alt="Local image preview" onerror="this.hidden=true" />` : ""}
    <span class="field-chip">${esc(value || tr("optional"))}</span>`;
  }
  function renderPrimitiveField(key, value, path) {
    const label = labelFor(key);
    const dir = guessDirection(key, value);
    let options = null;
    if (key === "status" && path.startsWith("teamCapacity.")) options = [["available", language === "fa" ? "آماده پذیرش" : "Available"], ["busy", language === "fa" ? "ظرفیت تکمیل" : "Busy"]];
    if (key === "category" && /projects\.\d+\.category$/.test(path)) options = [["web", "Web"], ["hardware", "Hardware"], ["media", "Media"]];
    if (key === "level" && /skills\.\d+\.items\.\d+\.level$/.test(path)) options = [["advanced", language === "fa" ? "پیشرفته" : "Advanced"], ["intermediate", language === "fa" ? "متوسط" : "Intermediate"], ["familiar", language === "fa" ? "آشنایی" : "Familiar"]];
    if (key === "type" && /timeline\.\d+\.type$/.test(path)) options = [["edu", language === "fa" ? "تحصیلات" : "Education"], ["work", language === "fa" ? "سوابق کاری" : "Work"], ["activity", language === "fa" ? "فعالیت علمی / اجرایی" : "Academic / Professional Activity"]];
    if (options) return `<div class="editor-field"><label>${esc(label)}</label><select data-path="${esc(path)}" data-value-type="string">${options.map(([v, text]) => `<option value="${esc(v)}" ${value === v ? "selected" : ""}>${esc(text)}</option>`).join("")}</select></div>`;
    if (typeof value === "boolean") {
      return `<div class="editor-field"><div class="field-check"><input type="checkbox" data-path="${esc(path)}" data-value-type="boolean" ${value ? "checked" : ""} id="field-${esc(path.replace(/[^a-z0-9]/gi, "-"))}" /><label for="field-${esc(path.replace(/[^a-z0-9]/gi, "-"))}">${esc(label)}</label></div></div>`;
    }
    if (typeof value === "number") {
      return `<div class="editor-field"><label>${esc(label)}</label><input type="number" data-path="${esc(path)}" data-value-type="number" value="${esc(value)}" /></div>`;
    }
    const long = isLongField(key, value);
    const inputType = /(?:url|Url|website|github|linkedin|driveShowcase)$/i.test(key) ? "url" : "text";
    const control = long
      ? `<textarea data-path="${esc(path)}" data-value-type="string" dir="${dir}" rows="${String(value || "").length > 350 ? 6 : 3}">${esc(value)}</textarea>`
      : `<input type="${inputType}" data-path="${esc(path)}" data-value-type="string" dir="${dir}" value="${esc(value)}" />`;
    const tools = isImagePathField(path, key) ? imageFieldTools(path, value) : "";
    const videoPreview = key === "url" && /\.videos\.\d+\.url$/.test(path) ? `<div class="video-preview-shell" data-video-preview-for="${esc(path)}">${videoPreviewHtml(value)}</div>` : "";
    const audioPreview = key === "src" && /\.audio\.src$/.test(path) && value ? `<audio class="audio-live-preview" controls preload="metadata" src="${esc(value)}"></audio>` : "";
    const codePreview = key === "code" && /\.codeOrSchematic\.code$/.test(path) && value ? `<pre class="code-live-preview">${esc(value)}</pre>` : "";
    return `<div class="editor-field ${long ? "full" : ""}"><label>${esc(label)}</label>${control}${tools}${videoPreview}${audioPreview}${codePreview}</div>`;
  }
  function videoPreviewHtml(rawUrl) {
    const url = String(rawUrl || "").trim();
    if (!url) return "";
    let embed = "";
    let provider = "";
    const aparat = url.match(/aparat\.com\/(?:v\/|video\/video\/embed\/videohash\/)([a-zA-Z0-9_-]+)/i);
    const youtube = url.match(/(?:youtube\.com\/watch\?(?:.*&)?v=|youtu\.be\/|youtube\.com\/shorts\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{6,15})/i);
    if (aparat) { embed = `https://www.aparat.com/video/video/embed/videohash/${encodeURIComponent(aparat[1])}/vt/frame`; provider = "Aparat"; }
    else if (youtube) { embed = `https://www.youtube.com/embed/${encodeURIComponent(youtube[1])}`; provider = "YouTube"; }
    else if (/\.(mp4|webm)(?:[?#].*)?$/i.test(url)) return `<div class="video-live-preview"><video controls playsinline preload="metadata" src="${esc(url)}"></video></div>`;
    else return `<p class="field-help">${esc(tr("videoInvalid"))}</p>`;
    return `<div class="field-help">${provider} · live preview</div><div class="video-live-preview"><iframe src="${esc(embed)}" loading="lazy" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen title="Video preview"></iframe></div>`;
  }
  function renderArrayField(path, key, value) {
    const label = labelFor(key);
    const knownStringList = /(?:\.tools$|\.serviceKeys$|\.deliverables\.(?:fa|en)$|\.roles\.(?:fa|en)$|\.typingRoles\.(?:fa|en)$|\.features\.(?:fa|en)$)/.test(path);
    if (knownStringList || (value.length && !isObject(value[0]) && !Array.isArray(value[0]))) {
      return `<div class="editor-field full"><label>${esc(label)} <span class="nested-hint">${language === "fa" ? "هر مورد در یک خط" : "One item per line"}</span></label><textarea data-list-path="${esc(path)}" dir="auto" rows="${Math.min(8, Math.max(3, value.length + 1))}">${esc(value.join("\n"))}</textarea></div>`;
    }
    return `<div class="editor-field full"><label>${esc(label)}</label>${renderRepeatList(path, key, value)}</div>`;
  }
  function renderField(key, value, path, depth = 0) {
    if (value === null) {
      return `<div class="editor-field full"><label>${esc(labelFor(key))}</label><div class="empty-repeater">${esc(tr("optionalObject"))}<div class="add-row"><button class="btn btn-secondary btn-sm" type="button" data-init-path="${esc(path)}">${esc(tr("enable"))}</button></div></div></div>`;
    }
    if (Array.isArray(value)) return renderArrayField(path, key, value);
    if (isObject(value)) {
      if (isBilingual(value)) {
        const langs = ["fa", "en"].filter(langKey => langKey in value);
        return `<div class="bilingual-editor">${langs.map(langKey => {
          const textValue = value[langKey] ?? "";
          const isList = Array.isArray(textValue);
          const long = isList || isLongField(key, textValue);
          const control = isList
            ? `<textarea data-list-path="${esc(path + "." + langKey)}" dir="${langKey === "fa" ? "rtl" : "ltr"}" rows="${Math.min(8, Math.max(3, textValue.length + 1))}">${esc(textValue.join("\n"))}</textarea>`
            : (long ? `<textarea data-path="${esc(path + "." + langKey)}" data-value-type="string" dir="${langKey === "fa" ? "rtl" : "ltr"}" rows="3">${esc(textValue)}</textarea>` : `<input type="text" data-path="${esc(path + "." + langKey)}" data-value-type="string" dir="${langKey === "fa" ? "rtl" : "ltr"}" value="${esc(textValue)}" />`);
          return `<div class="editor-field"><div class="field-language"><label>${esc(labelFor(key))}</label><span class="language-pill">${langKey.toUpperCase()}</span></div>${control}</div>`;
        }).join("")}</div>`;
      }
      return `<details class="nested-fieldset" ${depth === 0 ? "open" : ""}><summary>${esc(labelFor(key))}<span class="nested-hint">${Object.keys(value).length} ${language === "fa" ? "فیلد" : "fields"}</span></summary><div class="editor-grid">${Object.entries(value).map(([childKey, childValue]) => renderField(childKey, childValue, `${path}.${childKey}`, depth + 1)).join("")}</div></details>`;
    }
    return renderPrimitiveField(key, value, path);
  }
  function renderObjectEditor(object, path) {
    if (!isObject(object)) return "";
    const fields = Object.entries(object).map(([key, value]) => renderField(key, value, `${path}.${key}`, 0)).join("");
    const match = path.match(/^projects\.(\d+)$/);
    const hint = match ? renderProjectPathHint(object) : "";
    return `${hint}<div class="editor-grid">${fields}</div>`;
  }
  function renderProjectPathHint(project) {
    const slug = project.id || "project-slug";
    return `<div class="project-path-hint"><strong>${esc(tr("projectPaths"))}</strong><code>assets/img/projects/${esc(slug)}/cover.jpg</code><code>assets/img/projects/${esc(slug)}/shot-1.jpg … shot-6.jpg (and more)</code></div>`;
  }
  function blankFrom(template) {
    if (Array.isArray(template)) return [];
    if (isObject(template)) return Object.fromEntries(Object.entries(template).map(([key, value]) => [key, blankFrom(value)]));
    if (typeof template === "boolean") return false;
    if (typeof template === "number") return 0;
    if (typeof template === "string") return "";
    return null;
  }
  function createItemFor(arrayPath, array, key) {
    if (key === "projects") {
      const index = array.length + 1;
      return {
        id: `new-project-${index}`, category: "web", featured: false,
        year: { fa: "۱۴۰۵", en: "2026" },
        coverImage: `assets/img/projects/new-project-${index}/cover.jpg`,
        fallbackImage: "assets/img/placeholders/project-omniliveq.svg",
        gallery: [], videos: [], audio: null, codeOrSchematic: null,
        liveUrl: "", driveUrl: "", liveLabel: { fa: "مشاهده پروژه", en: "View Project" }, serviceKey: "web",
        title: { fa: "پروژه جدید", en: "New Project" }, summary: { fa: "", en: "" }, problem: { fa: "", en: "" }, solution: { fa: "", en: "" },
        deliverables: { fa: [], en: [] }, role: { fa: "", en: "" }, team: { fa: "", en: "" }, tools: []
      };
    }
    if (key === "gallery") {
      const projectIndex = Number((arrayPath.match(/^projects\.(\d+)/) || [])[1]);
      const slug = draft.projects?.[projectIndex]?.id || "project-slug";
      return { src: `assets/img/projects/${slug}/shot-${array.length + 1}.jpg`, caption: { fa: "", en: "" } };
    }
    if (key === "videos") return { url: "", title: { fa: "ویدئو معرفی پروژه", en: "Project Demo Video" } };
    if (array.length && isObject(array[0])) return blankFrom(array[0]);
    if (array.length) return "";
    return {};
  }
  function itemSummary(item, index, key) {
    if (typeof item === "string") return item || `${labelFor(key)} ${index + 1}`;
    const candidates = ["title", "name", "q", "label", "id", "code"];
    for (const candidate of candidates) {
      const value = item?.[candidate];
      if (typeof value === "string" && value) return value;
      if (isBilingual(value) && (value.fa || value.en)) return value.fa || value.en;
    }
    return `${labelFor(key)} ${index + 1}`;
  }
  function renderRepeatList(path, key, array) {
    if (!array.length) {
      return `<div class="empty-repeater">${esc(tr("empty"))}</div><div class="add-row"><button class="btn btn-secondary btn-sm" type="button" data-add-path="${esc(path)}" data-array-key="${esc(key)}">＋ ${esc(tr("add"))}</button></div>`;
    }
    const rows = array.map((item, index) => {
      const summary = itemSummary(item, index, key);
      const nested = isObject(item) ? renderObjectEditor(item, `${path}.${index}`) : `<div class="editor-grid">${renderPrimitiveField(key, item, `${path}.${index}`)}</div>`;
      return `<article class="repeater-card">
        <div class="repeat-head"><div class="repeat-title"><span class="repeat-index">${String(index + 1).padStart(2, "0")}</span><span>${esc(summary)}</span></div>
          <div class="repeat-actions">
            <button type="button" data-move-path="${esc(path)}" data-index="${index}" data-direction="-1" title="${esc(tr("moveUp"))}" aria-label="${esc(tr("moveUp"))}" ${index === 0 ? "disabled" : ""}>↑</button>
            <button type="button" data-move-path="${esc(path)}" data-index="${index}" data-direction="1" title="${esc(tr("moveDown"))}" aria-label="${esc(tr("moveDown"))}" ${index === array.length - 1 ? "disabled" : ""}>↓</button>
            <button type="button" class="danger" data-delete-path="${esc(path)}" data-index="${index}" title="${esc(tr("delete"))}" aria-label="${esc(tr("delete"))}">×</button>
          </div>
        </div>
        <details class="repeat-fold" ${index === 0 ? "open" : ""}><summary>${esc(tr("edit"))}</summary><div class="repeat-body">${nested}</div></details>
      </article>`;
    }).join("");
    return `<div class="repeat-list">${rows}</div><div class="add-row"><button class="btn btn-secondary btn-sm" type="button" data-add-path="${esc(path)}" data-array-key="${esc(key)}">＋ ${esc(tr("add"))}</button></div>`;
  }
  function renderSection(title, desc, content, tag = "CONTENT") {
    return `<section class="admin-section"><div class="admin-section-head"><div><h3>${esc(title)}</h3><p>${esc(desc || "")}</p></div><span class="admin-section-tag">${esc(tag)}</span></div>${content}</section>`;
  }
  function renderTopArray(key, title, desc) {
    return renderSection(title, desc, renderRepeatList(key, key, draft[key] || []), key.toUpperCase());
  }
  function renderIdentity() {
    const s = UI[language].sections;
    return [
      renderSection(s.brand, language === "fa" ? "نام برند، لوگو و فاوآیکون؛ فایل‌های واقعی را با همین نام‌ها در پوشه قرار دهید." : "Brand name, logo and favicon. Place real assets using the documented paths.", `<div class="editor-grid">${Object.entries(draft.brand || {}).map(([key, value]) => renderField(key, value, `brand.${key}`, 0)).join("")}</div>`, "BRAND"),
      renderSection(s.teamCapacity, language === "fa" ? "وضعیت آماده‌بودن یا تکمیل ظرفیت برای دو تیم اجرایی." : "Availability status for the two execution teams.", `<div class="editor-grid">${Object.entries(draft.teamCapacity || {}).map(([key, value]) => renderField(key, value, `teamCapacity.${key}`, 0)).join("")}</div>`, "TEAMS"),
      renderSection(s.profile, language === "fa" ? "تمام فیلدهای پروفایل، معرفی دوزبانه، مسیر تصویر و راه‌های تماس را مدیریت کنید." : "Manage profile details, bilingual biography, image paths and contact channels.", `<div class="editor-grid">${Object.entries(draft.profile || {}).map(([key, value]) => renderField(key, value, `profile.${key}`, 0)).join("")}</div>`, "PROFILE")
    ].join("");
  }
  function renderProjects() {
    const paths = language === "fa"
      ? "برای هر پروژه، فایل کاور را در پوشه‌ای با نام شناسه پروژه قرار دهید. گالری هیچ محدودیت ۶‌تایی ندارد؛ برای هر تصویر یک رکورد اضافه و فایل shot متناظر را بارگذاری کنید."
      : "Store each cover inside the project slug folder. Galleries are not capped at six: add a record for each image and upload its matching shot file.";
    return renderSection(language === "fa" ? "مدیریت نمونه‌کارها" : "Project records", paths, renderRepeatList("projects", "projects", draft.projects || []), "PROJECT CRUD") +
      renderSection(language === "fa" ? "راهنمای مسیر فایل‌ها" : "Image folder workflow", `<div class="editor-grid"><div class="editor-field full"><label>${esc(language === "fa" ? "الگوی کاور" : "Cover path pattern")}</label><span class="field-chip">assets/img/projects/&lt;slug&gt;/cover.jpg</span></div><div class="editor-field full"><label>${esc(language === "fa" ? "الگوی تصاویر گالری" : "Gallery path pattern")}</label><span class="field-chip">assets/img/projects/&lt;slug&gt;/shot-1.jpg … shot-n.jpg</span></div><div class="editor-field full"><label>${esc(language === "fa" ? "فرمت‌های ویدئو" : "Video formats")}</label><span class="field-chip">Aparat · YouTube watch / youtu.be / shorts · MP4 · WebM</span></div></div>`, "MEDIA GUIDE");
  }
  function renderCareer() {
    return renderTopArray("timeline", language === "fa" ? "سوابق تحصیلی، کاری و فعالیت‌ها" : "Education, Work & Activities", language === "fa" ? "هر سابقه می‌تواند شامل عنوان، سازمان، تاریخ و فهرست فعالیت‌ها به فارسی و انگلیسی باشد." : "Each entry can include title, organization, dates and bilingual bullet points.") +
      renderTopArray("certifications", language === "fa" ? "گواهی‌نامه‌ها و دستاوردها" : "Certificates & Achievements", language === "fa" ? "عنوان، صادرکننده، کد و مسیر تصویر گواهی را ویرایش کنید." : "Edit certificate title, issuer, code and image path.");
  }
  function renderSkills() {
    return renderTopArray("skills", language === "fa" ? "دسته‌بندی‌ها و مهارت‌ها" : "Skill categories & items", language === "fa" ? "مهارت جدید اضافه کنید، ترتیب را تغییر دهید و سطح advanced / intermediate / familiar را تنظیم کنید." : "Add skills, reorder entries and choose advanced / intermediate / familiar proficiency.");
  }
  function renderContent() {
    return renderTopArray("packages", language === "fa" ? "پکیج‌های خدمات" : "Service packages", language === "fa" ? "عنوان، توضیحات، قیمت، امکانات و نشان پکیج‌ها." : "Edit package title, descriptions, pricing, features and badges.") +
      renderTopArray("testimonials", language === "fa" ? "نظرات کارفرماها و مشتریان" : "Client testimonials", language === "fa" ? "نام، سمت و متن نظر مشتری را در هر دو زبان وارد کنید." : "Enter client name, role and testimonial in both languages.") +
      renderTopArray("faqs", language === "fa" ? "سؤالات متداول" : "Frequently asked questions", language === "fa" ? "پرسش و پاسخ‌های دو‌زبانه را مدیریت کنید." : "Manage bilingual questions and answers.") +
      renderTopArray("metrics", language === "fa" ? "شاخص‌های صفحهٔ اصلی" : "Hero metrics", language === "fa" ? "کارت‌های عددی و شاخص‌های نمایشی بالای سایت." : "Metric cards shown in the hero section.") +
      renderTopArray("departments", language === "fa" ? "دپارتمان‌ها و خدمات تخصصی" : "Departments & Services", language === "fa" ? "کارت‌های دپارتمان و ابزارهای مرتبط." : "Department cards and related tools.") +
      renderTopArray("teams", language === "fa" ? "کارت‌های تیم‌های اجرایی" : "Execution team cards", language === "fa" ? "تصویر تیم رسانه و تیم سخت‌افزار از پوشه assets/img/teams خوانده می‌شود." : "Media and hardware team photos are read from assets/img/teams.") +
      renderTopArray("workflow", language === "fa" ? "مراحل گردش‌کار پروژه" : "Project workflow", language === "fa" ? "مراحل اجرای پروژه از نیازسنجی تا تحویل را مدیریت کنید." : "Manage the process from discovery through delivery.") +
      renderSection(language === "fa" ? "گزینه‌های فرم سفارش" : "Quote builder options", language === "fa" ? "مقادیر انتخابی فرم سفارش و مشاوره را نیز می‌توانید مرتب یا ویرایش کنید." : "Edit and reorder service, department, timeline and consultation choices.", `<div class="editor-grid">${["quoteDepartments", "quoteServices", "quoteTimelines", "quoteConsultSlots"].map(key => renderField(key, draft[key] || [], key, 0)).join("")}</div>`, "QUOTE BUILDER") +
      renderSection(language === "fa" ? "متن‌ها و ترجمه‌های رابط کاربری" : "Interface labels & translations", language === "fa" ? "تنظیمات کامل UI به‌صورت گروه‌بندی‌شده و دوزبانه در دسترس است. برای جلوگیری از شلوغی، زیرگروه‌ها بسته هستند." : "All UI labels and bilingual strings are available in grouped fields. Nested groups start collapsed.", renderField("ui", draft.ui || {}, "ui", 0), "ADVANCED");
  }

  function githubPanel() {
    const config = loadGitHubSettings();
    const presets = [
      ["brand/logo-dark.png", "brand/logo-dark.png"], ["brand/logo-light.png", "brand/logo-light.png"], ["brand/favicon.png", "brand/favicon.png"],
      ["profile/avatar.jpg", "profile/avatar.jpg"], ["profile/hero-visual.jpg", "profile/hero-visual.jpg"],
      ["teams/team-media.jpg", "teams/team-media.jpg"], ["teams/team-hardware.jpg", "teams/team-hardware.jpg"],
      ["project-cover", language === "fa" ? "کاور پروژه (projects/<slug>/cover.jpg)" : "Project cover (projects/<slug>/cover.jpg)"],
      ...[1, 2, 3, 4, 5, 6].map(n => [`project-shot-${n}`, language === "fa" ? `تصویر گالری ${n} (shot-${n}.jpg)` : `Gallery image ${n} (shot-${n}.jpg)`]),
      ["certificate", language === "fa" ? "گواهی‌نامه (certificates/<name>.jpg)" : "Certificate (certificates/<name>.jpg)"]
    ];
    return `<div class="publish-grid">
      <section class="publish-card full"><h3>${language === "fa" ? "اتصال مستقیم به GitHub" : "Direct GitHub connection"}</h3><p>${esc(tr("githubNeed"))}</p>
        <div class="github-grid">
          <div class="github-field"><label>${esc(tr("owner"))}</label><input id="gh-owner" value="${esc(config.owner || "")}" placeholder="username-or-org" autocomplete="off" /></div>
          <div class="github-field"><label>${esc(tr("repository"))}</label><input id="gh-repo" value="${esc(config.repo || "")}" placeholder="repository-name" autocomplete="off" /></div>
          <div class="github-field"><label>${esc(tr("branch"))}</label><input id="gh-branch" value="${esc(config.branch || "main")}" placeholder="main" /></div>
          <div class="github-field"><label>${esc(tr("token"))}</label><input id="gh-token" type="password" value="${esc(config.token || "")}" placeholder="github_pat_…" autocomplete="new-password" /></div>
        </div>
        <div class="github-warning">${esc(tr("tokenWarning"))}</div>
        <div class="add-row"><button class="btn btn-secondary btn-sm" id="save-github-settings" type="button">${esc(tr("settingsSave"))}</button></div>
      </section>
      <section class="publish-card"><h3>${language === "fa" ? "انتشار فایل داده در مخزن" : "Publish portfolio data"}</h3><p>${language === "fa" ? "فایل فعلی assets/data/portfolio-data.json از طریق GitHub Contents API ثبت می‌شود. نسخه قبلی با SHA دریافت و به‌روزرسانی می‌شود." : "The current assets/data/portfolio-data.json is committed through GitHub Contents API. Existing SHA is fetched before updating."}</p><button class="btn btn-primary btn-sm" id="publish-json-btn" type="button">${esc(tr("directPublish"))}</button></section>
      <section class="publish-card"><h3>${language === "fa" ? "پشتیبان و بازیابی" : "Backup & Restore"}</h3><p>${language === "fa" ? "دانلود نسخه مستقل JSON یا واردکردن فایل پشتیبان قبلی." : "Download a standalone JSON backup or restore an earlier JSON file."}</p><div class="export-actions"><button class="btn btn-secondary btn-sm" id="export-json-btn" type="button">${esc(tr("export"))}</button><button class="btn btn-secondary btn-sm" id="restore-json-btn" type="button">${esc(tr("restore"))}</button></div></section>
      <section class="publish-card full"><h3>${language === "fa" ? "آپلود مستقیم تصاویر در پوشه‌های GitHub" : "Direct image upload to GitHub folders"}</h3><p>${language === "fa" ? "تصویر را از رایانه یا تلفن انتخاب کنید؛ فایل با همان مسیر در مخزن ثبت می‌شود و پوشه‌های میانی در صورت نیاز ساخته می‌شوند." : "Choose an image from your device. It is committed to the selected repository path; missing parent folders are created automatically."}</p>
        <div class="github-grid">
          <div class="github-field"><label>${esc(tr("uploadPreset"))}</label><select id="upload-preset">${presets.map(([value, label]) => `<option value="${esc(value)}">${esc(label)}</option>`).join("")}</select></div>
          <div class="github-field" id="upload-project-slug-wrap"><label>${esc(tr("projectFolder"))}</label><input id="upload-project-slug" placeholder="omniliveq" /></div>
          <div class="github-field" id="upload-certificate-name-wrap" hidden><label>${esc(tr("certificateName"))}</label><input id="upload-certificate-name" placeholder="certificate-name" /></div>
          <div class="github-field"><label>${esc(tr("pickFile"))}</label><input id="gh-image-file" type="file" accept="image/*" /></div>
          <div class="github-field full"><label>${esc(tr("customPath"))}</label><input id="upload-target-path" value="assets/img/brand/logo-dark.png" dir="ltr" /></div>
        </div>
        <div class="upload-path-final" id="upload-path-final">assets/img/brand/logo-dark.png</div>
        <div class="add-row"><button class="btn btn-primary btn-sm" id="upload-image-btn" type="button">${esc(tr("directUpload"))}</button></div>
        <p class="field-help">${language === "fa" ? "نکته: آپلودر فعلی برای تصاویر تا ۱۵ مگابایت طراحی شده است. بعد از آپلود، مسیر فایل در داده‌ها را در صورت نیاز با همین نام هماهنگ کنید." : "Note: this uploader is tuned for images up to 15 MB. Make sure the path stored in portfolio data matches the uploaded filename."}</p>
      </section>
      <section class="publish-card full"><h3>${language === "fa" ? "پیش‌نمایش، ذخیره و خروجی" : "Preview, save & export"}</h3><p>${language === "fa" ? "پیش‌نمایش از پیش‌نویس مرورگر استفاده می‌کند و فایل منتشرشده را تغییر نمی‌دهد." : "Live Preview uses the browser draft and does not change the published JSON file."}</p><div class="export-actions"><button class="btn btn-secondary btn-sm" id="publish-save-draft-btn" type="button">${esc(language === "fa" ? "ذخیره پیش‌نویس" : "Save draft")}</button><button class="btn btn-primary btn-sm" id="publish-live-preview-btn" type="button">${esc(tr("saveAndPreview"))} ↗</button></div></section>
    </div>`;
  }

  function renderTab() {
    const meta = TAB_META[activeTab];
    $("#active-eyebrow").textContent = meta[0];
    $("#active-title").textContent = language === "fa" ? meta[1] : meta[2];
    $("#active-description").textContent = UI[language].tabs[activeTab][1];
    $$(".admin-nav-item").forEach(button => button.classList.toggle("active", button.dataset.tab === activeTab));
    const panel = $("#editor-panel");
    if (activeTab === "identity") panel.innerHTML = renderIdentity();
    else if (activeTab === "projects") panel.innerHTML = renderProjects();
    else if (activeTab === "career") panel.innerHTML = renderCareer();
    else if (activeTab === "skills") panel.innerHTML = renderSkills();
    else if (activeTab === "content") panel.innerHTML = renderContent();
    else panel.innerHTML = githubPanel();
    bindTabSpecials();
  }

  function bindTabSpecials() {
    if (activeTab !== "publish") return;
    const preset = $("#upload-preset");
    const slug = $("#upload-project-slug");
    const cert = $("#upload-certificate-name");
    const pathInput = $("#upload-target-path");
    const updatePath = () => {
      const chosen = preset?.value || "brand/logo-dark.png";
      let path = chosen;
      const isProject = chosen.startsWith("project-");
      const isCert = chosen === "certificate";
      $("#upload-project-slug-wrap").hidden = !isProject;
      $("#upload-certificate-name-wrap").hidden = !isCert;
      if (isProject) {
        const folder = (slug?.value || "project-slug").trim().replace(/[^a-z0-9-]/gi, "-").toLowerCase();
        if (chosen === "project-cover") path = `projects/${folder}/cover.jpg`;
        else path = `projects/${folder}/shot-${chosen.split("-").pop()}.jpg`;
      } else if (isCert) {
        const name = (cert?.value || "certificate").trim().replace(/[^a-z0-9_-]/gi, "-").toLowerCase();
        path = `certificates/${name || "certificate"}.jpg`;
      }
      path = `assets/img/${path}`;
      if (pathInput && (!pathInput.dataset.manual || !pathInput.value)) pathInput.value = path;
      $("#upload-path-final").textContent = pathInput?.value || path;
    };
    preset?.addEventListener("change", () => { if (pathInput) { pathInput.dataset.manual = ""; } updatePath(); });
    slug?.addEventListener("input", () => { if (pathInput) pathInput.dataset.manual = ""; updatePath(); });
    cert?.addEventListener("input", () => { if (pathInput) pathInput.dataset.manual = ""; updatePath(); });
    pathInput?.addEventListener("input", () => { pathInput.dataset.manual = "1"; $("#upload-path-final").textContent = pathInput.value; });
    updatePath();
    $("#save-github-settings")?.addEventListener("click", saveGitHubSettings);
    $("#publish-json-btn")?.addEventListener("click", publishJsonToGitHub);
    $("#export-json-btn")?.addEventListener("click", downloadJson);
    $("#restore-json-btn")?.addEventListener("click", () => $("#restore-json-input").click());
    $("#upload-image-btn")?.addEventListener("click", uploadImageToGitHub);
    $("#publish-save-draft-btn")?.addEventListener("click", saveDraft);
    $("#publish-live-preview-btn")?.addEventListener("click", openLivePreview);
  }

  function saveDraft() {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
      setSavedState();
      toast(tr("saveDraft"));
      return true;
    } catch (error) {
      toast(`${tr("operationFailed")}: ${error.message}`);
      return false;
    }
  }
  function openLivePreview() {
    if (!saveDraft()) return;
    window.open("./index.html?preview=1", "_blank", "noopener");
  }
  function downloadJson() {
    const blob = new Blob([JSON.stringify(draft, null, 2) + "\n"], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "portfolio-data.json";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  }
  async function restoreJsonFile(file) {
    try {
      const parsed = JSON.parse(await file.text());
      if (!isObject(parsed) || !Array.isArray(parsed.projects) || !isObject(parsed.profile)) throw new Error("The selected JSON does not look like portfolio data.");
      draft = parsed;
      localImagePreviews.clear();
      isDirty = true;
      setDirty();
      renderTab();
      toast(tr("restoreOk"));
    } catch (error) { toast(`${tr("operationFailed")}: ${error.message}`); }
  }

  function saveGitHubSettings() {
    const settings = {
      owner: $("#gh-owner")?.value.trim() || "",
      repo: $("#gh-repo")?.value.trim() || "",
      branch: $("#gh-branch")?.value.trim() || "main",
      token: $("#gh-token")?.value.trim() || ""
    };
    if (!settings.owner || !settings.repo || !settings.token) {
      toast(language === "fa" ? "Owner، Repository و PAT الزامی هستند." : "Owner, Repository and PAT are required.");
      return;
    }
    try {
      localStorage.setItem(GITHUB_KEY, JSON.stringify(settings));
      toast(tr("githubSaved"));
    } catch (error) { toast(`${tr("operationFailed")}: ${error.message}`); }
  }
  function requireGitHubConfig() {
    const config = loadGitHubSettings();
    if (!config.owner || !config.repo || !config.token) {
      toast(tr("noToken"));
      return null;
    }
    config.branch = config.branch || "main";
    return config;
  }
  function githubHeaders(config) {
    return {
      Authorization: `Bearer ${config.token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "Content-Type": "application/json"
    };
  }
  function encodeBase64Utf8(textValue) {
    const bytes = new TextEncoder().encode(textValue);
    let binary = "";
    const chunkSize = 0x8000;
    for (let offset = 0; offset < bytes.length; offset += chunkSize) {
      binary += String.fromCharCode(...bytes.subarray(offset, offset + chunkSize));
    }
    return btoa(binary);
  }
  function encodeBytesBase64(bytes) {
    let binary = "";
    const chunkSize = 0x8000;
    for (let offset = 0; offset < bytes.length; offset += chunkSize) {
      binary += String.fromCharCode(...bytes.subarray(offset, offset + chunkSize));
    }
    return btoa(binary);
  }
  async function getExistingSha(config, path) {
    const endpoint = `https://api.github.com/repos/${encodeURIComponent(config.owner)}/${encodeURIComponent(config.repo)}/contents/${path.split("/").map(encodeURIComponent).join("/")}?ref=${encodeURIComponent(config.branch)}`;
    const response = await fetch(endpoint, { headers: githubHeaders(config) });
    if (response.status === 404) return null;
    if (!response.ok) throw new Error((await response.json().catch(() => ({}))).message || `GitHub API ${response.status}`);
    const file = await response.json();
    return file.sha || null;
  }
  async function githubPutFile(config, path, contentBase64, message) {
    const sha = await getExistingSha(config, path);
    const endpoint = `https://api.github.com/repos/${encodeURIComponent(config.owner)}/${encodeURIComponent(config.repo)}/contents/${path.split("/").map(encodeURIComponent).join("/")}`;
    const body = { message, content: contentBase64, branch: config.branch };
    if (sha) body.sha = sha;
    const response = await fetch(endpoint, { method: "PUT", headers: githubHeaders(config), body: JSON.stringify(body) });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.message || `GitHub API ${response.status}`);
    return result;
  }
  async function publishJsonToGitHub() {
    const config = requireGitHubConfig();
    if (!config) return;
    if (!window.confirm(tr("confirmPublish"))) return;
    const button = $("#publish-json-btn");
    if (button) { button.disabled = true; button.textContent = language === "fa" ? "در حال انتشار…" : "Publishing…"; }
    try {
      const json = JSON.stringify(draft, null, 2) + "\n";
      await githubPutFile(config, "assets/data/portfolio-data.json", encodeBase64Utf8(json), "Update portfolio content via Sajjadi Studio CMS");
      setSavedState();
      toast(tr("publishOk"));
    } catch (error) { toast(`${tr("operationFailed")}: ${error.message}`); }
    finally { if (button) { button.disabled = false; button.textContent = tr("directPublish"); } }
  }
  async function uploadImageToGitHub() {
    const config = requireGitHubConfig();
    if (!config) return;
    const file = $("#gh-image-file")?.files?.[0];
    let path = $("#upload-target-path")?.value.trim().replace(/^\/+/, "").replace(/\\/g, "/") || "";
    if (!file) { toast(language === "fa" ? "ابتدا یک تصویر انتخاب کنید." : "Choose an image first."); return; }
    if (!path.startsWith("assets/img/") || path.includes("..")) { toast(language === "fa" ? "مسیر باید داخل assets/img باشد." : "The path must be inside assets/img."); return; }
    if (file.size > 15 * 1024 * 1024) { toast(tr("fileTooLarge")); return; }
    const button = $("#upload-image-btn");
    if (button) { button.disabled = true; button.textContent = language === "fa" ? "در حال آپلود…" : "Uploading…"; }
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      await githubPutFile(config, path, encodeBytesBase64(bytes), `Upload ${path} via Sajjadi Studio CMS`);
      toast(tr("uploadOk"));
    } catch (error) { toast(`${tr("operationFailed")}: ${error.message}`); }
    finally { if (button) { button.disabled = false; button.textContent = tr("directUpload"); } }
  }

  function refreshVideoPreview(input) {
    const wrapper = $(`[data-video-preview-for="${CSS.escape(input.dataset.path)}"]`);
    if (wrapper) wrapper.innerHTML = videoPreviewHtml(input.value);
  }
  function bindGlobalEvents() {
    $$(".admin-nav-item").forEach(button => button.addEventListener("click", () => {
      activeTab = button.dataset.tab;
      renderTab();
    }));
    $("#save-draft-btn")?.addEventListener("click", saveDraft);
    $("#live-preview-btn")?.addEventListener("click", openLivePreview);
    $("#language-toggle")?.addEventListener("click", () => {
      language = language === "fa" ? "en" : "fa";
      document.documentElement.lang = language;
      document.documentElement.dir = language === "fa" ? "rtl" : "ltr";
      $("#language-toggle").textContent = language === "fa" ? "English" : "فارسی";
      $("#dashboard-title").textContent = UI[language].dashboardTitle;
      $("#dashboard-subtitle").textContent = UI[language].dashboardSubtitle;
      $$('[data-label-fa][data-label-en]').forEach(label => {
        label.textContent = language === "fa" ? label.dataset.labelFa : label.dataset.labelEn;
      });
      renderTab();
    });
    $("#admin-theme-toggle")?.addEventListener("click", () => {
      const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = next;
    });
    $("#editor-panel").addEventListener("input", event => {
      const target = event.target;
      if (target.matches("[data-path]")) {
        const type = target.dataset.valueType || "string";
        setByPath(target.dataset.path, type === "number" ? Number(target.value) : target.value);
        setDirty();
        if (target.dataset.path.endsWith(".videos.0.url") || /\.videos\.\d+\.url$/.test(target.dataset.path)) refreshVideoPreview(target);
        if (/^projects\.\d+\.id$/.test(target.dataset.path)) {
          const projectIndex = Number(target.dataset.path.split(".")[1]);
          const item = draft.projects?.[projectIndex];
          const hint = target.closest(".repeater-card")?.querySelector(".project-path-hint");
          if (hint && item) hint.outerHTML = renderProjectPathHint(item);
        }
      }
      if (target.matches("[data-list-path]")) {
        setByPath(target.dataset.listPath, target.value.split(/\r?\n/).map(line => line.trim()).filter(Boolean));
        setDirty();
      }
    });
    $("#editor-panel").addEventListener("change", event => {
      const target = event.target;
      if (target.matches('input[type="checkbox"][data-path]')) {
        setByPath(target.dataset.path, target.checked);
        setDirty();
      }
      if (target.matches("[data-local-image]")) {
        const file = target.files?.[0];
        if (!file) return;
        if (!file.type.startsWith("image/")) { toast(language === "fa" ? "فایل انتخاب‌شده تصویر نیست." : "Selected file is not an image."); return; }
        const reader = new FileReader();
        reader.onload = () => {
          localImagePreviews.set(target.dataset.localImage, String(reader.result || ""));
          const field = target.closest(".editor-field");
          let preview = field?.querySelector(".image-local-preview");
          if (!preview && field) {
            preview = document.createElement("img");
            preview.className = "image-local-preview";
            preview.alt = "Local image preview";
            field.appendChild(preview);
          }
          if (preview) { preview.src = String(reader.result || ""); preview.hidden = false; }
          toast(language === "fa" ? "پیش‌نمایش محلی آماده شد؛ مسیر هدف در فیلد بالا مشخص است." : "Local preview ready; the target path is shown above.");
        };
        reader.readAsDataURL(file);
      }
    });
    $("#editor-panel").addEventListener("click", event => {
      const add = event.target.closest("[data-add-path]");
      if (add) {
        const path = add.dataset.addPath;
        const array = getByPath(path);
        if (!Array.isArray(array)) return;
        array.push(createItemFor(path, array, add.dataset.arrayKey || path.split(".").pop()));
        setDirty(); renderTab(); return;
      }
      const remove = event.target.closest("[data-delete-path]");
      if (remove) {
        if (!window.confirm(tr("confirmDelete"))) return;
        const array = getByPath(remove.dataset.deletePath);
        array.splice(Number(remove.dataset.index), 1);
        setDirty(); renderTab(); return;
      }
      const move = event.target.closest("[data-move-path]");
      if (move) {
        const array = getByPath(move.dataset.movePath);
        const index = Number(move.dataset.index);
        const targetIndex = index + Number(move.dataset.direction);
        if (targetIndex < 0 || targetIndex >= array.length) return;
        [array[index], array[targetIndex]] = [array[targetIndex], array[index]];
        setDirty(); renderTab(); return;
      }
      const init = event.target.closest("[data-init-path]");
      if (init) {
        const key = init.dataset.initPath.split(".").pop();
        const value = key === "audio"
          ? { src: "", title: { fa: "", en: "" } }
          : { title: { fa: "", en: "" }, language: "", code: "", image: "", fallback: "" };
        setByPath(init.dataset.initPath, value);
        setDirty(); renderTab();
      }
    });
    $("#restore-json-input").addEventListener("change", event => {
      const file = event.target.files?.[0];
      if (file) restoreJsonFile(file);
      event.target.value = "";
    });
    window.addEventListener("beforeunload", event => {
      if (isDirty) { event.preventDefault(); event.returnValue = ""; }
    });
  }

  async function initialize() {
    $("#dashboard-title").textContent = UI[language].dashboardTitle;
    $("#dashboard-subtitle").textContent = UI[language].dashboardSubtitle;
    try {
      const response = await fetch(`${DATA_URL}?v=${Date.now()}`, { cache: "no-store" });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      draft = await response.json();
      $("#connection-status").textContent = tr("connection");
    } catch (error) {
      if (window.PORTFOLIO_DATA && Object.keys(window.PORTFOLIO_DATA).length) {
        draft = clone(window.PORTFOLIO_DATA);
        $("#connection-status").textContent = tr("noData");
        $("#admin-notice").hidden = false;
        $("#admin-notice").textContent = tr("noData");
      } else {
        $("#editor-panel").innerHTML = `<div class="admin-section">${esc(tr("noData"))}: ${esc(error.message)}</div>`;
        return;
      }
    }
    bindGlobalEvents();
    renderTab();
    setSavedState();
  }

  initialize();
})();
