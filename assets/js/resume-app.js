/**
 * =========================================================================
 * VectorLine Studio — Executive Personal & Multi-Member Resume Engine
 * Handles `resume.html?member=<slug>` for all co-equal members:
 * sajjadi | toghyani | ramezani (and any member added via Control Room).
 * =========================================================================
 */
(() => {
  "use strict";

  const DB = window.VectorLineDB;
  const UI = window.VectorLineUI;
  const ICONS = UI.ICONS;
  const esc = UI.esc;

  let DATA = null;
  let S = {};
  let MEMBER = null;
  let MEMBER_PROJECTS = [];
  let USING_SHARED_PROJECTS = false;

  const state = {
    lang: DB.safeGet(DB.KEYS.lang) === "en" ? "en" : "fa",
    theme: DB.safeGet(DB.KEYS.theme) === "light" ? "light" : "dark",
    activeProjectId: null,
    modalMediaItems: [],
    modalGalleryItems: [],
    modalGalleryIndex: 0,
    lightbox: { open: false, items: [], index: 0, zoomed: false, touchStartX: 0 },
    a4Open: false,
    toastTimer: null,
    revealObserver: null
  };

  const t = (obj) => UI.t(obj, state.lang);
  const fmtCount = (n) => UI.fmtCount(n, state.lang);
  const smartImgAttrs = UI.smartImgAttrs;

  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => el.classList.remove("show"), 3200);
  }

  function getDirectResumeUrl() {
    const base = (window.VECTORLINE_CONFIG?.SITE_URL || window.location.origin + window.location.pathname).replace(/\/+$/, "");
    const pageUrl = base.endsWith(".html") ? base : `${base}/resume.html`;
    return `${pageUrl}?member=${encodeURIComponent(MEMBER?.slug || "sajjadi")}`;
  }

  function brandLogoHtml(size = 28) {
    const b = S.brand_assets || {};
    const primary = state.theme === "light" && b.logoLight ? b.logoLight : (b.logoDark || b.fallbackLogo || "assets/img/placeholders/logo.svg");
    return `<img ${smartImgAttrs(primary, [b.fallbackLogo || "assets/img/placeholders/logo.svg"])} alt="VectorLine Studio" width="${size}" height="${size}" />`;
  }

  function applyTheme() {
    document.documentElement.setAttribute("data-theme", state.theme);
    document.getElementById("meta-theme-color")?.setAttribute("content", state.theme === "dark" ? "#090D16" : "#F4F6FB");
    const btn = document.getElementById("theme-toggle");
    if (btn) btn.innerHTML = state.theme === "dark" ? ICONS.sun : ICONS.moon;
    const mark = document.getElementById("header-brand-mark");
    if (mark) mark.innerHTML = brandLogoHtml(28);
  }

  function updateDynamicSeo() {
    const html = document.documentElement;
    html.lang = state.lang;
    html.dir = state.lang === "fa" ? "rtl" : "ltr";
    document.getElementById("lang-toggle-label").textContent = state.lang === "fa" ? "EN" : "FA";

    if (!MEMBER) {
      document.title = state.lang === "fa" ? "رزومه یافت نشد | استودیو وکتورلاین" : "Member Not Found | VectorLine Studio";
      return;
    }

    const name = t(MEMBER.name);
    const headline = t(MEMBER.headline);
    const brandName = t(S.brand_name) || "VectorLine Studio";
    const title = state.lang === "fa" ? `رزومه ${name} | ${brandName}` : `${name} — Executive Resume | ${brandName}`;
    const desc = (t(MEMBER.bio) || headline).replace(/\s+/g, " ").trim().slice(0, 230);
    const canonUrl = getDirectResumeUrl();

    document.title = title;
    const setMeta = (sel, val) => { const el = document.querySelector(sel); if (el && val) el.setAttribute("content", val); };
    setMeta("#meta-description", desc);
    setMeta("#og-title", title);
    setMeta("#og-description", desc);
    setMeta("#og-url", canonUrl);
    setMeta("#og-site-name", brandName);
    setMeta("#twitter-title", title);
    setMeta("#twitter-description", desc);
    document.getElementById("canonical-link")?.setAttribute("href", canonUrl);

    const ldEl = document.getElementById("person-json-ld");
    if (ldEl) {
      const skillsFlat = (MEMBER.skills || []).flatMap(g => (g.items || []).map(i => i.name));
      const sameAs = [MEMBER.contact?.github, MEMBER.contact?.linkedin].filter(Boolean);
      const schema = {
        "@context": "https://schema.org",
        "@type": "Person",
        name: MEMBER.name?.en || MEMBER.name?.fa || "",
        alternateName: MEMBER.name?.fa || "",
        jobTitle: MEMBER.studio_role?.en || MEMBER.headline?.en || "",
        description: MEMBER.bio?.en || MEMBER.bio?.fa || "",
        url: canonUrl,
        image: MEMBER.avatar_url ? `https://vectorline-studio.github.io/${MEMBER.avatar_url.replace(/^\/+/, "")}` : undefined,
        knowsAbout: skillsFlat.length ? skillsFlat : undefined,
        sameAs: sameAs.length ? sameAs : undefined,
        memberOf: {
          "@type": "Organization",
          name: "VectorLine Studio",
          alternateName: "استودیو وکتورلاین",
          url: "https://vectorline-studio.github.io/"
        }
      };
      ldEl.textContent = JSON.stringify(schema, null, 2);
    }
  }

  /* ---------------- Member Not Found State ---------------- */
  function renderNotFound(requestedSlug) {
    const rp = S.ui?.resumePage || {};
    document.getElementById("resume-header-name").textContent = t(S.brand_name) || "VectorLine Studio";
    document.getElementById("resume-header-sub").textContent = state.lang === "fa" ? "اعضای استودیو" : "Team Resumes";
    document.getElementById("header-a4-btn").hidden = true;
    document.getElementById("resume-jump-wrap").hidden = true;
    ["tshaped-section", "timeline-section", "skills-section", "certifications-section", "projects-section"].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.hidden = true;
    });

    const publicMembers = DB.getPublicMembers(DATA);
    const linksHtml = publicMembers.map(m =>
      `<a href="./resume.html?member=${encodeURIComponent(m.slug)}" class="btn btn-primary btn-sm">${ICONS.userCheck}<span>${esc(t(m.name))}</span></a>`
    ).join("");

    document.getElementById("resume-hero-container").innerHTML = `
      <div class="glass-card notfound-card">
        <div class="notfound-code">404</div>
        <h1 style="font-size:clamp(1.3rem,3vw,1.8rem);font-weight:800">${esc(t(rp.notFoundTitle) || "Member Not Found")}</h1>
        <p style="color:var(--text-secondary);max-width:48ch">${esc(t(rp.notFoundDesc))} <code class="font-mono" style="color:var(--accent-cyan-bright)">${esc(requestedSlug)}</code></p>
        <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-block-start:8px">
          ${linksHtml}
          <a href="./index.html" class="btn btn-secondary btn-sm">${ICONS.arrowBack}<span>${esc(t(rp.backToStudio))}</span></a>
        </div>
      </div>
    `;
    renderFooter();
  }

  /* ---------------- Header ---------------- */
  function renderHeader() {
    const rp = S.ui?.resumePage || {};
    document.getElementById("resume-header-name").textContent = t(MEMBER.name);
    document.getElementById("resume-header-sub").textContent = t(S.brand_name) || "VectorLine Studio";
    document.getElementById("header-studio-back-label").textContent = t(rp.backToStudio) || (state.lang === "fa" ? "استودیو وکتورلاین" : "VectorLine Studio");
    document.getElementById("header-a4-btn").hidden = false;
    document.getElementById("header-a4-label").textContent = state.lang === "fa" ? "رزومه A4" : "A4 PDF";
  }

  /* ---------------- 1. Top Member Switcher Pill Bar + 2. Executive Bento Hero + 3-Card Quick Facts ---------------- */
  function renderHero() {
    const rp = S.ui?.resumePage || {};
    const c = MEMBER.contact || {};
    const publicMembers = DB.getPublicMembers(DATA);

    const switcherHtml = publicMembers.length > 1 ? `
      <div class="glass-card resume-member-switcher top-bar-pill" role="navigation" aria-label="Team Members">
        <span style="font-size:12px;color:var(--text-muted);font-weight:700;padding-inline:6px">${esc(t(rp.switcherLabel))}</span>
        <div class="switcher-pills">
          ${publicMembers.map(m => `
            <a href="./resume.html?member=${encodeURIComponent(m.slug)}" class="switcher-pill ${m.slug === MEMBER.slug ? "active" : ""}" aria-current="${m.slug === MEMBER.slug ? "page" : "false"}">
              <img class="switcher-avatar" ${smartImgAttrs(m.avatar_url, [m.fallback_avatar || "assets/img/placeholders/avatar.svg"])} alt="" />
              <span>${esc(t(m.name))}</span>
            </a>
          `).join("")}
        </div>
      </div>
    ` : "";

    const rawFacts = Array.isArray(MEMBER.facts) ? MEMBER.facts.slice(0, 3) : [];
    const highlightIcons = ["cpu", "award", "globe"];
    const highlightTones = ["", "violet", "emerald"];
    const highlightsHtml = rawFacts.length ? `
      <div class="resume-highlights-strip reveal">
        ${rawFacts.map((f, idx) => `
          <div class="glass-card glow-card ${idx === 1 ? "glow-violet" : ""} resume-highlight-card">
            <div class="resume-highlight-icon ${highlightTones[idx % 3]}">${ICONS[highlightIcons[idx % 3]]}</div>
            <div>
              <div class="resume-highlight-label">${esc(t(f.label))}</div>
              <div class="resume-highlight-val">${esc(t(f.value))}</div>
            </div>
          </div>
        `).join("")}
      </div>
    ` : "";

    document.getElementById("resume-hero-container").innerHTML = `
      ${switcherHtml}

      <div class="resume-hero-grid">
        <div class="glass-card glow-card glow-dual resume-hero-main">
          <div>
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-block-end:14px">
              ${MEMBER.availability ? `<span class="status-pill"><span class="pulse-dot" aria-hidden="true"></span><span>${esc(t(MEMBER.availability))}</span></span>` : ""}
              <span class="tag-pill">${esc(t(S.ui?.sections?.team?.memberBadge) || (state.lang === "fa" ? "عضو اصلی وکتورلاین" : "Core Member"))}</span>
            </div>

            <h1 class="hero-title" style="font-size:clamp(2rem,4.4vw,3.35rem)">${esc(t(MEMBER.name))}</h1>
            <p style="font-size:clamp(0.98rem,1.8vw,1.16rem);color:var(--accent-cyan-bright);font-weight:700;margin-block-start:10px;line-height:1.58">${esc(t(MEMBER.headline))}</p>
            ${MEMBER.university_badge ? `<div class="iut-badge" style="margin-block-start:14px;display:inline-flex">${ICONS.award}<span>${esc(t(MEMBER.university_badge))}</span></div>` : ""}
            <p class="hero-lead" style="margin-block-start:16px">${esc(t(MEMBER.bio))}</p>
          </div>

          <div class="hero-cta-row" style="margin-block-start:12px">
            <button type="button" class="btn btn-primary btn-lg" id="open-a4-primary-btn">
              ${ICONS.file}
              <span>${esc(t(rp.viewA4Btn))}</span>
            </button>
            <button type="button" class="btn btn-secondary btn-lg" id="copy-resume-link-btn">
              ${ICONS.link}
              <span>${esc(t(rp.copyLinkBtn))}</span>
            </button>
            <button type="button" class="btn btn-ghost btn-sm" id="copy-exec-summary-btn">
              ${ICONS.copy}
              <span>${esc(t(rp.copySummaryBtn))}</span>
            </button>
          </div>
        </div>

        <!-- Framed Squircle Portrait (NO public click-to-upload file picker!) -->
        <aside class="glass-card glow-card resume-hero-side">
          <div class="resume-squircle-frame">
            <div class="resume-squircle-inner">
              <img ${smartImgAttrs(MEMBER.avatar_url, [MEMBER.fallback_avatar || "assets/img/placeholders/avatar.svg"])} alt="${esc(t(MEMBER.name))}" />
            </div>
          </div>
          ${MEMBER.studio_role ? `<p style="font-size:13px;font-weight:700;color:var(--text-primary);line-height:1.65;max-width:26ch">${esc(t(MEMBER.studio_role))}</p>` : ""}
          ${MEMBER.location_short ? `<span class="hero-location" style="justify-content:center">${ICONS.pin}<span>${esc(t(MEMBER.location_short))}</span></span>` : ""}

          <div class="profile-socials" style="margin-block-start:4px">
            ${c.baleUsername ? `<a class="icon-btn" href="https://ble.ir/${esc(c.baleUsername)}" target="_blank" rel="noopener noreferrer" aria-label="Bale (بله)" title="Bale (بله)">${ICONS.bale}</a>` : ""}
            ${c.telegramUsername ? `<a class="icon-btn" href="https://t.me/${esc(c.telegramUsername)}" target="_blank" rel="noopener noreferrer" aria-label="Telegram" title="Telegram">${ICONS.send}</a>` : ""}
            ${c.whatsappNumber ? `<a class="icon-btn" href="https://wa.me/${esc(c.whatsappNumber)}" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" title="WhatsApp">${ICONS.whatsapp}</a>` : ""}
            ${c.email ? `<a class="icon-btn" href="mailto:${esc(c.email)}" aria-label="Email" title="Email">${ICONS.mail}</a>` : ""}
            ${c.github ? `<a class="icon-btn" href="${esc(c.github)}" target="_blank" rel="noopener noreferrer" aria-label="GitHub" title="GitHub">${ICONS.github}</a>` : ""}
            ${c.linkedin ? `<a class="icon-btn" href="${esc(c.linkedin)}" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" title="LinkedIn">${ICONS.linkedin}</a>` : ""}
          </div>
        </aside>
      </div>

      ${highlightsHtml}
    `;
  }

  /* ---------------- 3. Sticky Section Sub-Navigation Jump Bar ---------------- */
  function renderJumpBar() {
    const isFa = state.lang === "fa";
    const items = [
      { id: "overview-section", show: true, fa: "درباره و توانمندی‌ها", en: "Overview" },
      { id: "tshaped-section", show: Boolean(MEMBER.t_shaped_card?.pillars?.length), fa: "مزیت چندبعدی", en: "T-Shaped Edge" },
      { id: "timeline-section", show: Boolean(MEMBER.timeline?.length), fa: "سوابق و تحصیلات", en: "Timeline" },
      { id: "skills-section", show: Boolean(MEMBER.skills?.length), fa: "مهارت‌ها و ابزارها", en: "Skills" },
      { id: "certifications-section", show: Boolean(MEMBER.certifications?.length), fa: "گواهی‌نامه‌ها", en: "Certifications" },
      { id: "projects-section", show: MEMBER_PROJECTS.length > 0, fa: "نمونه کارهای مرتبط", en: "Projects" }
    ].filter(x => x.show);

    const wrap = document.getElementById("resume-jump-wrap");
    const bar = document.getElementById("resume-jump-bar");
    if (!wrap || !bar) return;
    wrap.hidden = false;
    bar.innerHTML = items.map((it, idx) =>
      `<a href="#${it.id}" class="jump-link ${idx === 0 ? "active" : ""}" data-jump="${it.id}">${esc(isFa ? it.fa : it.en)}</a>`
    ).join("");
  }

  /* ---------------- T-Shaped Card ---------------- */
  function renderTShapedCard() {
    const sec = document.getElementById("tshaped-section");
    const card = MEMBER.t_shaped_card;
    if (!card || !Array.isArray(card.pillars) || !card.pillars.length) {
      if (sec) sec.hidden = true;
      return;
    }
    if (sec) sec.hidden = false;
    document.getElementById("tshaped-container").innerHTML = `
      <div class="glass-card glow-card glow-dual tshaped-card reveal">
        <div class="tshaped-head">
          <div>
            <div class="section-eyebrow">${esc(t(card.badge) || "T-SHAPED SYSTEM BUILDER")}</div>
            <h2 class="tshaped-title">${esc(t(card.title))}</h2>
            <p class="tshaped-summary">${esc(t(card.summary))}</p>
          </div>
        </div>
        <div class="tshaped-pillars">
          ${card.pillars.map(pl => `
            <div class="tshaped-pillar ${esc(pl.tone || "cyan")}">
              <div class="dept-icon ${esc(pl.tone || "cyan")}">${ICONS[pl.icon] || ICONS.spark}</div>
              <h4>${esc(t(pl.title))}</h4>
              <p>${esc(t(pl.desc))}</p>
            </div>
          `).join("")}
        </div>
      </div>
    `;
  }

  /* ---------------- 4. Visual Career & Academic Timeline (Glowing Vertical Rail) ---------------- */
  function renderTimeline() {
    const sec = document.getElementById("timeline-section");
    const tl = MEMBER.timeline || [];
    if (!tl.length) {
      if (sec) sec.hidden = true;
      return;
    }
    if (sec) sec.hidden = false;
    const isFa = state.lang === "fa";

    const tlHtml = tl.map(item => `
      <article class="glass-card glow-card ${item.type === "org" ? "glow-violet" : ""} exec-tl-item type-${esc(item.type || "work")} reveal">
        <span class="exec-tl-node" aria-hidden="true"></span>
        <div class="timeline-meta">
          <span class="timeline-date">${esc(t(item.date))}</span>
          <span class="exec-tl-badge">${esc(t(item.typeLabel))}</span>
        </div>
        <h3 class="timeline-title" style="margin-block-start:8px">${esc(t(item.title))}</h3>
        <div class="timeline-org">${esc(t(item.org))}</div>
        <ul class="timeline-bullets" style="margin-block-start:8px">
          ${(item.bullets?.[state.lang] || item.bullets?.fa || []).map(b => `<li>${esc(b)}</li>`).join("")}
        </ul>
      </article>
    `).join("");

    document.getElementById("timeline-container").innerHTML = `
      <div class="section-head reveal">
        <div class="section-head-text">
          <div class="section-eyebrow">CAREER &amp; EDUCATION</div>
          <h2 class="section-title">${isFa ? "سوابق شغلی، اجرایی و تحصیلی" : "Career & Academic Timeline"}</h2>
          <p class="section-subtitle">${isFa ? "مسیر رشد تخصصی، تجربه‌های اجرایی و پیشینه دانشگاهی." : "Verified professional roles, team milestones, and academic progression."}</p>
        </div>
      </div>
      <div class="exec-timeline-rail">${tlHtml}</div>
    `;
  }

  /* ---------------- 5. Visual Categorized Skills Matrix (3-Segment Mastery Dots) ---------------- */
  function renderSkills() {
    const sec = document.getElementById("skills-section");
    const groups = MEMBER.skills || [];
    if (!groups.length) {
      if (sec) sec.hidden = true;
      return;
    }
    if (sec) sec.hidden = false;
    const isFa = state.lang === "fa";
    const lvls = {
      advanced: isFa ? "پیشرفته" : "Advanced",
      intermediate: isFa ? "متوسط" : "Intermediate",
      familiar: isFa ? "آشنا" : "Familiar"
    };
    const dotCount = { advanced: 3, intermediate: 2, familiar: 1 };

    const dotsHtml = (level) => {
      const n = dotCount[level] || 2;
      return `<span class="mastery-dots" aria-hidden="true">${[1, 2, 3].map(i => `<span class="mastery-dot ${i <= n ? `on ${esc(level)}` : ""}"></span>`).join("")}</span>`;
    };

    const groupsHtml = groups.map(g => `
      <div class="glass-card glow-card ${g.tone === "violet" ? "glow-violet" : g.tone === "dual" ? "glow-dual" : ""} skill-group reveal">
        <div class="skill-group-head">
          <div class="dept-icon ${esc(g.tone || "cyan")}">${ICONS[g.icon] || ICONS.cpu}</div>
          <div>
            <h3>${esc(t(g.title))}</h3>
            <p>${esc(t(g.subtitle))}</p>
          </div>
        </div>
        <div class="skill-pills">
          ${(g.items || []).map(it => `
            <span class="skill-pill ${esc(it.level)}" title="${esc(lvls[it.level] || it.level)}">
              <span class="ltr-isolate">${esc(it.name)}</span>
              ${dotsHtml(it.level)}
            </span>
          `).join("")}
        </div>
      </div>
    `).join("");

    document.getElementById("skills-container").innerHTML = `
      <div class="section-head reveal">
        <div class="section-head-text">
          <div class="section-eyebrow">SKILLS &amp; TOOLING</div>
          <h2 class="section-title">${isFa ? "ماتریس مهارت‌ها و ابزارها" : "Visual Skills & Tools Matrix"}</h2>
          <p class="section-subtitle">${isFa ? "سطح تسلط عملی هر ابزار با شاخص سه‌بخشی نمایش داده شده است." : "Practical proficiency shown with a clean 3-segment visual mastery gauge."}</p>
        </div>
        <div class="skills-legend">
          <span class="legend-item">${dotsHtml("advanced")}<span>${lvls.advanced}</span></span>
          <span class="legend-item">${dotsHtml("intermediate")}<span>${lvls.intermediate}</span></span>
          <span class="legend-item">${dotsHtml("familiar")}<span>${lvls.familiar}</span></span>
        </div>
      </div>
      <div class="skills-grid">${groupsHtml}</div>
    `;
  }

  /* ---------------- 6A. Interactive Certificate Cards with Thumbnail Previews ---------------- */
  function renderCertifications() {
    const sec = document.getElementById("certifications-section");
    const certs = MEMBER.certifications || [];
    if (!certs.length) {
      if (sec) sec.hidden = true;
      return;
    }
    if (sec) sec.hidden = false;
    const isFa = state.lang === "fa";

    const cards = certs.map((c, idx) => `
      <button type="button" class="glass-card glow-card glow-violet cert-thumb-card reveal" data-open-cert="${idx}">
        <div class="cert-thumb-media">
          <img ${smartImgAttrs(c.image || c.fallbackImage, [c.fallbackImage || "assets/img/placeholders/cert-qbronze172.svg"])} alt="${esc(t(c.title))}" loading="lazy" decoding="async" />
        </div>
        <div class="cert-thumb-body">
          <div class="cert-code">${esc(c.code || "")}</div>
          <h3 class="cert-title">${esc(t(c.title))}</h3>
          <p class="cert-issuer">${esc(t(c.issuer))}</p>
          <span class="cert-preview-link" style="margin-block-start:auto;padding-block-start:6px">${ICONS.zoom}<span>${isFa ? "بزرگ‌نمایی گواهی" : "View Full Certificate"}</span></span>
        </div>
      </button>
    `).join("");

    document.getElementById("certifications-container").innerHTML = `
      <div class="section-head reveal">
        <div class="section-head-text">
          <div class="section-eyebrow violet">CERTIFICATIONS &amp; HONORS</div>
          <h2 class="section-title">${isFa ? "گواهی‌نامه‌ها و افتخارات علمی" : "Certifications & Honors"}</h2>
          <p class="section-subtitle">${isFa ? "روی هر کارت کلیک کنید تا تصویر کامل مدرک در لایت‌باکس باز شود." : "Click any certificate card to open the full-resolution Lightbox viewer."}</p>
        </div>
      </div>
      <div class="certs-thumb-grid">${cards}</div>
    `;
  }

  /* ---------------- 6B. Contributed & Related Projects Grid (16:10 Cards) ---------------- */
  function renderProjects() {
    const sec = document.getElementById("projects-section");
    if (!MEMBER_PROJECTS.length) {
      if (sec) sec.hidden = true;
      return;
    }
    if (sec) sec.hidden = false;
    const rp = S.ui?.resumePage || {};
    const cats = S.ui?.categories || {};

    const cards = MEMBER_PROJECTS.map(proj => {
      const primary = proj.cover_image || proj.coverImage || "";
      const fallback = proj.fallback_image || proj.fallbackImage || `assets/img/placeholders/project-${proj.category || "web"}.svg`;
      const catLabel = t(cats[proj.category] || cats.web || proj.category);
      const extUrl = proj.live_url || proj.drive_url || "";
      return `
        <article class="glass-card glow-card ${proj.category === "media" ? "glow-violet" : ""} project-card reveal">
          <div class="project-thumb">
            <img ${smartImgAttrs(primary, [fallback])} alt="${esc(t(proj.title))}" loading="lazy" decoding="async" />
            <span class="project-cat-badge ${esc(proj.category || "web")}">${esc(catLabel)}</span>
            <span class="project-year-badge">${esc(t(proj.year))}</span>
          </div>
          <div class="project-body">
            <h3 class="project-title">${esc(t(proj.title))}</h3>
            <p class="project-summary">${esc(t(proj.summary))}</p>
            <div class="project-tags">
              ${(proj.tools || []).slice(0, 4).map(tl => `<span class="tag-pill">${esc(tl)}</span>`).join("")}
            </div>
            <div class="project-actions">
              <button type="button" class="btn btn-primary btn-sm" data-open-project="${esc(proj.id)}">
                <span>${state.lang === "fa" ? "جزئیات پروژه" : "Case Study"}</span>
              </button>
              ${extUrl ? `<a href="${esc(extUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">${ICONS.external}<span>${esc(t(proj.live_label) || (state.lang === "fa" ? "مشاهده" : "Open"))}</span></a>` : ""}
            </div>
          </div>
        </article>
      `;
    }).join("");

    document.getElementById("projects-container").innerHTML = `
      <div class="section-head reveal">
        <div class="section-head-text">
          <div class="section-eyebrow violet">SELECTED WORKS</div>
          <h2 class="section-title">${esc(t(rp.selectedProjectsTitle))}</h2>
          <p class="section-subtitle">${esc(t(rp.selectedProjectsSub))}</p>
        </div>
        ${USING_SHARED_PROJECTS ? `<span class="tag-pill">${esc(t(rp.sharedProjectsBadge))}</span>` : ""}
      </div>
      <div class="portfolio-grid">${cards}</div>
    `;
  }

  /* ---------------- Rich Case-Study Modal ---------------- */
  function openProjectModal(id) {
    const proj = MEMBER_PROJECTS.find(p => p.id === id);
    if (!proj) return;
    state.activeProjectId = id;
    const m = S.ui?.modal || {};
    const primary = proj.cover_image || proj.coverImage || "";
    const fallback = proj.fallback_image || proj.fallbackImage || `assets/img/placeholders/project-${proj.category || "web"}.svg`;
    const extraGallery = Array.isArray(proj.gallery) ? proj.gallery.filter(g => g && g.src) : [];
    state.modalMediaItems = [
      { src: primary, fallback, caption: t(proj.title) },
      ...extraGallery.map((g, i) => ({ src: g.src, fallback: g.fallback || fallback, caption: t(g.caption) || `${t(proj.title)} #${i + 1}` }))
    ];
    state.modalGalleryItems = extraGallery;
    state.modalGalleryIndex = 0;

    const videosHtml = (Array.isArray(proj.videos) ? proj.videos : [])
      .map(v => UI.renderVideoEmbedCard(v, state.lang)).filter(Boolean).join("");
    const galleryHtml = extraGallery.length ? (extraGallery.length <= 3 ? `
      <div class="modal-rich-section">
        <div class="modal-rich-title">${ICONS.image}<span>${esc(t(m.gallery))}</span></div>
        <div class="modal-gallery-grid">
          ${extraGallery.map((g, i) => `<button type="button" class="gallery-item-btn" data-open-modal-lb="${i + 1}"><img ${smartImgAttrs(g.src, [g.fallback || fallback])} alt="${esc(t(g.caption) || t(proj.title))}" loading="lazy" />${t(g.caption) ? `<span class="gallery-item-cap">${esc(t(g.caption))}</span>` : ""}</button>`).join("")}
        </div>
      </div>
    ` : `
      <div class="modal-rich-section featured-gallery-section">
        <div class="modal-rich-title">${ICONS.image}<span>${esc(t(m.gallery))}</span></div>
        <div class="featured-gallery-viewer">
          <button type="button" class="featured-gallery-arrow prev" data-gallery-step="-1">‹</button>
          <button type="button" class="featured-gallery-stage" data-open-modal-lb="1">
            <img ${smartImgAttrs(extraGallery[0].src, [extraGallery[0].fallback || fallback])} data-gallery-featured-image alt="" />
            <span class="featured-gallery-expand">${ICONS.zoom}</span>
            <span class="featured-gallery-caption" data-gallery-featured-caption>${esc(t(extraGallery[0].caption) || "")}</span>
          </button>
          <button type="button" class="featured-gallery-arrow next" data-gallery-step="1">›</button>
        </div>
        <div class="featured-gallery-thumbs">
          ${extraGallery.map((g, i) => `<button type="button" class="featured-gallery-thumb ${i === 0 ? "active" : ""}" data-gallery-index="${i}"><img ${smartImgAttrs(g.src, [g.fallback || fallback])} alt="" /><span>${fmtCount(i + 1)}</span></button>`).join("")}
        </div>
      </div>
    `) : "";

    const cs = proj.code_or_schematic || proj.codeOrSchematic;
    const techHtml = (cs && cs.code) ? `
      <div class="tech-artifact-card">
        <div class="tech-artifact-head">
          <span>${esc(t(cs.title) || cs.language || "Code")}</span>
          <button type="button" class="btn btn-secondary btn-sm" data-copy-snippet>${ICONS.copy}<span>${esc(t(m.copyCode))}</span></button>
        </div>
        <pre class="tech-code-pre" id="modal-tech-code">${esc(cs.code)}</pre>
      </div>` : "";

    const extUrl = proj.live_url || proj.drive_url || "";
    document.getElementById("project-modal-dialog").innerHTML = `
      <div class="modal-hero modal-hero-zoom" data-open-modal-lb="0">
        <img ${smartImgAttrs(primary, [fallback])} alt="${esc(t(proj.title))}" />
        <div class="modal-top-bar"><span></span><button type="button" class="modal-close" data-close-modal="project-modal" aria-label="Close">${ICONS.close}</button></div>
        <span class="modal-zoom-pill">${ICONS.zoom}<span>${esc(t(m.zoomHint))}</span></span>
      </div>
      <div class="modal-body">
        <div class="modal-meta-row">
          <span class="tag-pill">${esc(t(S.ui?.categories?.[proj.category] || proj.category))}</span>
          <span class="tag-pill">${esc(t(proj.year))}</span>
        </div>
        <h3 class="modal-title" id="modal-project-title">${esc(t(proj.title))}</h3>
        <p class="section-subtitle">${esc(t(proj.summary))}</p>
        ${videosHtml ? `<div class="modal-rich-section"><div class="modal-videos-stack">${videosHtml}</div></div>` : ""}
        ${galleryHtml}
        ${techHtml}
        <div class="case-grid">
          <div class="case-block"><h4>${esc(t(m.problem))}</h4><p>${esc(t(proj.problem))}</p></div>
          <div class="case-block violet"><h4>${esc(t(m.solution))}</h4><p>${esc(t(proj.solution))}</p></div>
          <div class="case-block"><h4>${esc(t(m.deliverables))}</h4><ul>${(proj.deliverables?.[state.lang] || []).map(d => `<li>${esc(d)}</li>`).join("")}</ul></div>
          <div class="case-block violet"><h4>${esc(t(m.roleTeam))}</h4><p><strong>${esc(t(proj.role))}</strong></p><div class="project-tags" style="margin-block-start:10px">${(proj.tools || []).map(tl => `<span class="tag-pill">${esc(tl)}</span>`).join("")}</div></div>
        </div>
        <div class="modal-footer-actions">
          ${extUrl ? `<a href="${esc(extUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">${ICONS.external}<span>${esc(t(proj.live_label) || "Open")}</span></a>` : ""}
          <button type="button" class="btn btn-secondary" data-close-modal="project-modal">${esc(t(m.close))}</button>
        </div>
      </div>
    `;
    const backdrop = document.getElementById("project-modal");
    backdrop.classList.add("open");
    backdrop.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeModal(id) {
    document.getElementById(id)?.classList.remove("open");
    document.getElementById(id)?.setAttribute("aria-hidden", "true");
    if (id === "project-modal") {
      state.activeProjectId = null;
      const d = document.getElementById("project-modal-dialog");
      if (d) d.innerHTML = "";
    }
    if (!state.lightbox.open && !state.a4Open) document.body.style.overflow = "";
  }

  /* ---------------- 7. In-App A4 Resume Reader Modal ---------------- */
  function openA4Reader() {
    if (!MEMBER) return;
    const rp = S.ui?.resumePage || {};
    const html = UI.buildPrintResumeHtml(MEMBER, state.lang, MEMBER_PROJECTS, t(S.brand_name) || "VectorLine Studio");
    document.getElementById("a4-reader-title").textContent = `${t(rp.readerTitle) || "A4 Resume"} — ${t(MEMBER.name)}`;
    document.getElementById("a4-reader-hint").textContent = t(rp.readerHint) || "";
    document.getElementById("a4-copy-summary-btn").innerHTML = `${ICONS.copy}<span>${esc(t(rp.copySummaryBtn))}</span>`;
    document.getElementById("a4-print-btn").innerHTML = `${ICONS.printer}<span>${esc(t(rp.printA4Btn))}</span>`;
    document.getElementById("a4-reader-sheet").innerHTML = html;
    document.getElementById("print-resume").innerHTML = html;
    const backdrop = document.getElementById("a4-reader-backdrop");
    backdrop.classList.add("open");
    backdrop.setAttribute("aria-hidden", "false");
    state.a4Open = true;
    document.body.style.overflow = "hidden";
  }

  function closeA4Reader() {
    state.a4Open = false;
    document.getElementById("a4-reader-backdrop")?.classList.remove("open");
    document.getElementById("a4-reader-backdrop")?.setAttribute("aria-hidden", "true");
    if (!state.activeProjectId && !state.lightbox.open) document.body.style.overflow = "";
  }

  /* ---------------- Lightbox ---------------- */
  function openLightbox(items, startIndex = 0) {
    if (!Array.isArray(items) || !items.length) return;
    state.lightbox = { ...state.lightbox, items, index: Math.max(0, Math.min(startIndex, items.length - 1)), zoomed: false, open: true };
    renderLightbox();
    document.getElementById("lightbox-backdrop").classList.add("open");
    document.getElementById("lightbox-backdrop").setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function renderLightbox() {
    const item = state.lightbox.items[state.lightbox.index];
    if (!item) return;
    const img = document.getElementById("lightbox-img");
    img.setAttribute("data-fallbacks", item.fallback || "");
    img.onerror = function () { window.__handleImgError(this); };
    img.src = item.src || item.fallback || "";
    img.alt = item.caption || "";
    img.classList.toggle("is-zoomed", state.lightbox.zoomed);
    document.getElementById("lightbox-counter").textContent = `${fmtCount(state.lightbox.index + 1)} / ${fmtCount(state.lightbox.items.length)}`;
    document.getElementById("lightbox-caption").textContent = item.caption || "";
    document.getElementById("lightbox-zoom-btn").innerHTML = `${ICONS.zoom}<span>${esc(state.lightbox.zoomed ? (state.lang === "fa" ? "بازگشت" : "Reset") : (state.lang === "fa" ? "بزرگ‌نمایی" : "Zoom"))}</span>`;
    const multi = state.lightbox.items.length > 1;
    document.getElementById("lightbox-prev").hidden = !multi;
    document.getElementById("lightbox-next").hidden = !multi;
  }

  function stepLightbox(delta) {
    if (!state.lightbox.open || state.lightbox.items.length <= 1) return;
    state.lightbox.index = (state.lightbox.index + delta + state.lightbox.items.length) % state.lightbox.items.length;
    state.lightbox.zoomed = false;
    renderLightbox();
  }

  function closeLightbox() {
    state.lightbox.open = false;
    state.lightbox.zoomed = false;
    document.getElementById("lightbox-backdrop")?.classList.remove("open");
    document.getElementById("lightbox-backdrop")?.setAttribute("aria-hidden", "true");
    if (!state.activeProjectId && !state.a4Open) document.body.style.overflow = "";
  }

  /* ---------------- Footer (ZERO admin links) ---------------- */
  function renderFooter() {
    const rp = S.ui?.resumePage || {};
    document.getElementById("site-footer").innerHTML = `
      <div class="container">
        <div class="footer-bottom" style="border-top:0;padding-top:0">
          <span>${esc(t(S.ui?.footer?.rights) || "© VectorLine Studio")}</span>
          <div class="footer-utils">
            <a href="./index.html" class="btn btn-secondary btn-sm">${ICONS.arrowBack}<span>${esc(t(rp.backToStudio))}</span></a>
            ${MEMBER ? `<button type="button" class="btn btn-secondary btn-sm" id="footer-copy-link">${ICONS.link}<span>${esc(t(rp.copyLinkBtn))}</span></button>` : ""}
            ${MEMBER ? `<button type="button" class="btn btn-primary btn-sm" data-action="open-a4">${ICONS.file}<span>${esc(t(rp.viewA4Btn))}</span></button>` : ""}
          </div>
        </div>
      </div>
    `;
  }

  /* ---------------- Scroll Reveal & Jump-Bar Scroll Spy ---------------- */
  function initReveal() {
    if (state.revealObserver) state.revealObserver.disconnect();
    const els = document.querySelectorAll(".reveal");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      els.forEach(el => el.classList.add("visible"));
      return;
    }
    state.revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.classList.add("visible"); state.revealObserver.unobserve(entry.target); }
      });
    }, { threshold: 0.08 });
    els.forEach(el => state.revealObserver.observe(el));
  }

  function initScrollSpy() {
    const onScroll = () => {
      document.getElementById("site-header")?.classList.toggle("scrolled", window.scrollY > 18);
      const bar = document.getElementById("scroll-progress-bar");
      if (bar) {
        const h = document.documentElement.scrollHeight - window.innerHeight;
        bar.style.width = `${h > 0 ? Math.min(100, Math.max(0, (window.scrollY / h) * 100)) : 0}%`;
      }
      const links = Array.from(document.querySelectorAll("[data-jump]"));
      if (!links.length) return;
      let activeId = links[0].getAttribute("data-jump");
      const offset = window.scrollY + 185;
      links.forEach(l => {
        const id = l.getAttribute("data-jump");
        const sec = document.getElementById(id);
        if (sec && !sec.hidden && sec.offsetTop <= offset) activeId = id;
      });
      links.forEach(l => l.classList.toggle("active", l.getAttribute("data-jump") === activeId));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  function renderAll() {
    applyTheme();
    updateDynamicSeo();
    if (!MEMBER) {
      renderNotFound(new URLSearchParams(window.location.search).get("member") || "sajjadi");
      return;
    }
    renderHeader();
    renderHero();
    renderTShapedCard();
    renderTimeline();
    renderSkills();
    renderCertifications();
    renderProjects();
    renderJumpBar();
    renderFooter();
    document.getElementById("print-resume").innerHTML = UI.buildPrintResumeHtml(
      MEMBER, state.lang, MEMBER_PROJECTS, t(S.brand_name) || "VectorLine Studio"
    );
    initReveal();
  }

  function bindEvents() {
    document.addEventListener("click", async (e) => {
      if (e.target.closest("#exit-draft-preview")) {
        DB.disableLiveDraftPreview();
        const url = new URL(window.location.href);
        url.searchParams.delete("preview");
        window.location.replace(url.href);
        return;
      }
      if (e.target.closest("#theme-toggle")) {
        state.theme = state.theme === "dark" ? "light" : "dark";
        DB.safeSet(DB.KEYS.theme, state.theme);
        applyTheme();
        return;
      }
      if (e.target.closest("#lang-toggle")) {
        state.lang = state.lang === "fa" ? "en" : "fa";
        DB.safeSet(DB.KEYS.lang, state.lang);
        renderAll();
        return;
      }
      if (e.target.closest("#header-a4-btn") || e.target.closest("#open-a4-primary-btn") || e.target.closest("[data-action='open-a4']")) {
        openA4Reader();
        return;
      }
      if (e.target.closest("#a4-close-btn") || e.target.id === "a4-reader-backdrop") { closeA4Reader(); return; }
      if (e.target.closest("#a4-print-btn")) { window.print(); return; }
      if (e.target.closest("#a4-copy-summary-btn") || e.target.closest("#copy-exec-summary-btn")) {
        await UI.copyText(UI.buildExecutiveSummaryText(MEMBER, state.lang, MEMBER_PROJECTS));
        showToast(t(S.ui?.resumePage?.summaryCopied));
        return;
      }
      if (e.target.closest("#copy-resume-link-btn") || e.target.closest("#footer-copy-link")) {
        await UI.copyText(getDirectResumeUrl());
        showToast(t(S.ui?.resumePage?.linkCopied));
        return;
      }
      const openProj = e.target.closest("[data-open-project]");
      if (openProj) { openProjectModal(openProj.getAttribute("data-open-project")); return; }
      const closeBtn = e.target.closest("[data-close-modal]");
      if (closeBtn) { closeModal(closeBtn.getAttribute("data-close-modal")); return; }
      if (e.target.classList.contains("modal-backdrop")) { closeModal(e.target.id); return; }
      if (e.target.closest("[data-copy-snippet]")) {
        await UI.copyText(document.getElementById("modal-tech-code")?.textContent || "");
        showToast(state.lang === "fa" ? "کد کپی شد." : "Code copied.");
        return;
      }
      const certBtn = e.target.closest("[data-open-cert]");
      if (certBtn) {
        const idx = Number(certBtn.getAttribute("data-open-cert")) || 0;
        const items = (MEMBER.certifications || []).map(c => ({
          src: c.image || c.fallbackImage,
          fallback: c.fallbackImage || "assets/img/placeholders/cert-qbronze172.svg",
          caption: `${t(c.title)} — ${t(c.issuer)}`
        }));
        openLightbox(items, idx);
        return;
      }
      const modalLb = e.target.closest("[data-open-modal-lb]");
      if (modalLb && !e.target.closest(".modal-close")) {
        openLightbox(state.modalMediaItems, Number(modalLb.getAttribute("data-open-modal-lb")) || 0);
        return;
      }
      const galleryStep = e.target.closest("[data-gallery-step]");
      if (galleryStep && state.modalGalleryItems.length) {
        const total = state.modalGalleryItems.length;
        state.modalGalleryIndex = (state.modalGalleryIndex + Number(galleryStep.getAttribute("data-gallery-step")) + total) % total;
        const item = state.modalGalleryItems[state.modalGalleryIndex];
        const img = document.querySelector("[data-gallery-featured-image]");
        if (img) img.src = item.src;
        document.querySelector(".featured-gallery-stage")?.setAttribute("data-open-modal-lb", String(state.modalGalleryIndex + 1));
        document.querySelectorAll("[data-gallery-index]").forEach((btn, i) => btn.classList.toggle("active", i === state.modalGalleryIndex));
        return;
      }
      const galleryThumb = e.target.closest("[data-gallery-index]");
      if (galleryThumb) {
        const idx = Number(galleryThumb.getAttribute("data-gallery-index"));
        state.modalGalleryIndex = idx;
        const item = state.modalGalleryItems[idx];
        const img = document.querySelector("[data-gallery-featured-image]");
        if (img && item) img.src = item.src;
        document.querySelector(".featured-gallery-stage")?.setAttribute("data-open-modal-lb", String(idx + 1));
        document.querySelectorAll("[data-gallery-index]").forEach((btn, i) => btn.classList.toggle("active", i === idx));
        return;
      }
      if (e.target.closest("#lightbox-close") || e.target.id === "lightbox-backdrop" || e.target.id === "lightbox-stage") { closeLightbox(); return; }
      if (e.target.closest("#lightbox-prev")) { stepLightbox(-1); return; }
      if (e.target.closest("#lightbox-next")) { stepLightbox(1); return; }
      if (e.target.closest("#lightbox-zoom-btn") || e.target.id === "lightbox-img") {
        state.lightbox.zoomed = !state.lightbox.zoomed;
        renderLightbox();
      }
    });

    document.addEventListener("keydown", (e) => {
      if (state.lightbox.open) {
        if (e.key === "Escape") closeLightbox();
        else if (e.key === "ArrowRight") stepLightbox(document.documentElement.dir === "rtl" ? -1 : 1);
        else if (e.key === "ArrowLeft") stepLightbox(document.documentElement.dir === "rtl" ? 1 : -1);
      } else if (e.key === "Escape") {
        if (state.a4Open) closeA4Reader();
        closeModal("project-modal");
      }
    });

    if (window.matchMedia("(hover: hover)").matches) {
      document.addEventListener("pointermove", (e) => {
        const card = e.target.closest(".glow-card");
        if (!card) return;
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - r.left}px`);
        card.style.setProperty("--my", `${e.clientY - r.top}px`);
      }, { passive: true });
    }
  }

  async function boot() {
    const { data, source } = await DB.loadPlatformData();
    if (!data) {
      document.body.innerHTML = '<main style="padding:3rem;font:16px sans-serif;text-align:center">Could not load resume data.</main>';
      return;
    }
    DATA = data;
    S = data.studio_settings || {};
    if (source === "local_draft") {
      const banner = document.getElementById("draft-preview-banner");
      if (banner) {
        banner.hidden = false;
        if (state.lang === "en") {
          document.getElementById("draft-preview-label").textContent = "Live draft preview is active. These edits have not been published yet.";
          document.getElementById("exit-draft-preview").textContent = "Exit preview";
        }
      }
    }

    const slug = (new URLSearchParams(window.location.search).get("member") || window.VECTORLINE_CONFIG?.DEFAULT_MEMBER_SLUG || "sajjadi").trim().toLowerCase();
    MEMBER = DB.getMemberBySlug(slug, DATA, false);
    if (MEMBER) {
      const directProjects = DB.getProjectsForMember(MEMBER.slug, DATA);
      if (directProjects.length > 0) {
        MEMBER_PROJECTS = directProjects;
        USING_SHARED_PROJECTS = false;
      } else {
        // Show studio showcase as shared team work until dedicated projects are assigned
        MEMBER_PROJECTS = (DATA.studio_projects || []).slice(0, 3);
        USING_SHARED_PROJECTS = MEMBER_PROJECTS.length > 0;
      }
    }

    document.addEventListener("error", event => {
      const img = event.target;
      if (img && img.tagName === "IMG" && typeof img.onerror !== "function") window.__handleImgError(img);
    }, true);

    renderAll();
    bindEvents();
    initScrollSpy();
  }

  boot();
})();
