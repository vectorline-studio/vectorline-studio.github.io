/**
 * =========================================================================
 * VectorLine Studio — Main Studio Website Engine (index.html)
 * Pure creative & engineering studio identity, powered by db-service.js
 * =========================================================================
 */
(() => {
  "use strict";

  const DB = window.VectorLineDB;
  const UI = window.VectorLineUI;
  const ICONS = UI.ICONS;
  const esc = UI.esc;

  let DATA = null; // { schema_version, studio_settings, studio_projects, members }
  let S = {};      // DATA.studio_settings shortcut
  let DATA_SOURCE = "local_json";

  const state = {
    lang: DB.safeGet(DB.KEYS.lang) === "en" ? "en" : "fa",
    theme: DB.safeGet(DB.KEYS.theme) === "light" ? "light" : "dark",
    pitchMode: false,
    filterCat: "all",
    filterTool: "",
    searchQuery: "",
    openFaq: 0,
    activeProjectId: null,
    modalMediaItems: [],
    modalGalleryItems: [],
    modalGalleryIndex: 0,
    lightbox: { open: false, items: [], index: 0, zoomed: false, touchStartX: 0 },
    cmd: { open: false, query: "", selectedIndex: 0 },
    a4Open: false,
    quoteDraft: {
      department: "hybrid",
      services: [],
      title: "",
      timeline: "2-4w",
      consultSlot: "none",
      name: "",
      contact: "",
      desc: ""
    },
    typingTimer: null,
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
    state.toastTimer = setTimeout(() => el.classList.remove("show"), 3400);
  }

  function getProjects() {
    return Array.isArray(DATA?.studio_projects) ? DATA.studio_projects : [];
  }

  function getProjectCover(p) {
    const primary = p.cover_image || p.coverImage || "";
    const fallback = p.fallback_image || p.fallbackImage || `assets/img/placeholders/project-${p.category || "web"}.svg`;
    return { primary, fallback };
  }

  function getFounder() {
    const slug = (window.VECTORLINE_CONFIG && window.VECTORLINE_CONFIG.DEFAULT_MEMBER_SLUG) || "sajjadi";
    return DB.getMemberBySlug(slug, DATA, true) || DB.getPublicMembers(DATA)[0] || null;
  }

  /* ---------------- Brand Logo, Favicon, Theme & Dynamic SEO ---------------- */
  function brandLogoHtml(size = 28) {
    const b = S.brand_assets || {};
    const primary = state.theme === "light" && b.logoLight ? b.logoLight : (b.logoDark || b.fallbackLogo || "assets/img/placeholders/logo.svg");
    const fallbacks = state.theme === "light"
      ? [b.logoDark, b.fallbackLogo || "assets/img/placeholders/logo.svg"]
      : [b.fallbackLogo || "assets/img/placeholders/logo.svg"];
    return `<img ${smartImgAttrs(primary, fallbacks)} alt="${esc(t(S.brand_name))}" width="${size}" height="${size}" />`;
  }

  function probeFavicon() {
    const fav = S.brand_assets && S.brand_assets.favicon;
    const link = document.getElementById("site-favicon");
    if (!fav || !link) return;
    const probe = new Image();
    probe.onload = () => {
      link.type = "image/png";
      link.href = fav;
    };
    probe.src = fav;
  }

  function applyTheme() {
    document.documentElement.setAttribute("data-theme", state.theme);
    const meta = document.getElementById("meta-theme-color");
    if (meta) meta.setAttribute("content", state.theme === "dark" ? "#090D16" : "#F4F6FB");
    const btn = document.getElementById("theme-toggle");
    if (btn) {
      btn.innerHTML = state.theme === "dark" ? ICONS.sun : ICONS.moon;
      btn.setAttribute("aria-label", state.theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode");
    }
    const headerMark = document.getElementById("header-brand-mark");
    if (headerMark) headerMark.innerHTML = brandLogoHtml(28);
  }

  function applyLangMeta() {
    const html = document.documentElement;
    html.lang = state.lang;
    html.dir = state.lang === "fa" ? "rtl" : "ltr";
    const brandName = t(S.brand_name) || "VectorLine Studio";
    const sub = t(S.brand_subtitle) || "Engineering & Creative Studio";
    const title = `${brandName} | ${sub}`;
    document.title = title;
    const description = (t(S.hero_lead) || t(S.about?.bio) || "").replace(/\s+/g, " ").trim().slice(0, 240);
    const setMeta = (sel, val) => { const el = document.querySelector(sel); if (el && val) el.setAttribute("content", val); };
    setMeta("#meta-description", description);
    setMeta("#og-title", title);
    setMeta("#og-description", description);
    setMeta("#og-site-name", brandName);
    setMeta("#twitter-title", title);
    setMeta("#twitter-description", description);
    const lbl = document.getElementById("lang-toggle-label");
    if (lbl) lbl.textContent = state.lang === "fa" ? "EN" : "FA";
  }

  /* ---------------- Chrome (Header, Drawer, Mobile Dock) ---------------- */
  function renderChrome() {
    const ui = S.ui || {};
    const headerMark = document.getElementById("header-brand-mark");
    if (headerMark) headerMark.innerHTML = brandLogoHtml(28);
    document.getElementById("brand-title").textContent = t(S.brand_name);
    document.getElementById("brand-sub").textContent = t(S.brand_subtitle);
    document.getElementById("header-pdf-label").textContent = t(ui.headerPdf);
    document.getElementById("header-cta").textContent = t(ui.headerCta);

    const nav = ui.nav || [];
    document.getElementById("desktop-nav").innerHTML = nav.map(item =>
      `<a href="${esc(item.href)}" class="nav-link" data-nav="${esc(item.href)}">${esc(t(item))}</a>`
    ).join("");

    document.getElementById("drawer-title").textContent = t(ui.drawerTitle);
    document.getElementById("drawer-links").innerHTML = nav.map(item =>
      `<a href="${esc(item.href)}" class="drawer-link">${esc(t(item))}</a>`
    ).join("");
    document.getElementById("drawer-print-btn").innerHTML = `${ICONS.download}<span>${esc(t(ui.drawerPrint))}</span>`;
    document.getElementById("drawer-cta").textContent = t(ui.drawerCta);

    const dock = ui.dock || [];
    document.getElementById("mobile-dock").innerHTML = dock.map(item =>
      `<a href="${esc(item.href)}" class="dock-item" data-dock="${esc(item.href)}">${ICONS[item.icon] || ""}<span>${esc(t(item))}</span></a>`
    ).join("");

    const exitBtn = document.getElementById("pitch-exit-btn");
    if (exitBtn) exitBtn.innerHTML = `${ICONS.monitor}<span>${esc(t(ui.footer?.pitchExit))}</span>`;
  }

  /* ---------------- Hero Bento (Pure Studio Identity) ---------------- */
  function renderHero() {
    const ui = S.ui || {};
    const c = S.contact || {};
    const cap = S.team_capacity || {};
    const about = S.about || {};
    const founder = getFounder();

    const metricsHtml = (S.metrics || []).map(m => `
      <div class="glass-card glow-card ${m.tone === "violet" ? "glow-violet" : m.tone === "grad" ? "glow-dual" : ""} hero-metric">
        <div class="metric-num ${esc(m.tone)}">${esc(t(m.value))}</div>
        <div class="metric-body">
          <h3>${esc(t(m.title))}</h3>
          <p>${esc(t(m.desc))}</p>
        </div>
      </div>
    `).join("");

    document.getElementById("hero-bento").innerHTML = `
      <div class="glass-card studio-control-bar" style="grid-column: span 12;">
        <div class="capacity-cluster" aria-label="Live Team Availability">
          ${cap.webMedia ? `
            <span class="capacity-pill violet ${cap.webMedia.status === "busy" ? "busy" : ""}">
              <span class="cap-dot" aria-hidden="true"></span>
              <span>${esc(t(cap.webMedia.label))}</span>
            </span>` : ""}
          ${cap.hardware ? `
            <span class="capacity-pill cyan ${cap.hardware.status === "busy" ? "busy" : ""}">
              <span class="cap-dot" aria-hidden="true"></span>
              <span>${esc(t(cap.hardware.label))}</span>
            </span>` : ""}
        </div>

        <div class="quick-util-btns">
          <button type="button" class="btn btn-secondary btn-sm" id="open-cmd-btn" title="Ctrl+K">
            ${ICONS.search}
            <span>${esc(t(ui.viewModes?.searchCmd))}</span>
            <span class="kbd-hint">Ctrl+K</span>
          </button>
          <button type="button" class="btn btn-secondary btn-sm" id="open-vcard-btn">
            ${ICONS.qr}
            <span>${esc(t(ui.viewModes?.vcardBtn))}</span>
          </button>
        </div>
      </div>

      <div class="glass-card glow-card glow-dual hero-main">
        <div>
          <div class="typing-badge" aria-live="polite">
            <span class="typing-dot" aria-hidden="true"></span>
            <span class="typing-text" id="typing-text"></span>
            <span class="typing-cursor" aria-hidden="true"></span>
          </div>
          <h1 class="hero-title">${t(S.hero_title_html)}</h1>
          <p class="hero-lead">${esc(t(S.hero_lead))}</p>
          <div class="hero-cta-row">
            <a href="#portfolio" class="btn btn-primary btn-lg">
              <span>${esc(t(ui.heroCtaPrimary))}</span>
              ${ICONS.arrow}
            </a>
            <a href="#contact" class="btn btn-secondary btn-lg">
              ${ICONS.send}
              <span>${esc(t(ui.heroCtaSecondary))}</span>
            </a>
            ${founder ? `<a href="./resume.html?member=${encodeURIComponent(founder.slug)}" class="btn btn-ghost btn-sm">
              ${ICONS.userCheck}
              <span>${esc(t(ui.heroCtaPdf))}</span>
            </a>` : ""}
          </div>
        </div>
        <div class="hero-meta-strip">
          <span class="hero-location">${ICONS.pin}<span>${esc(t(about.locationShort))}</span></span>
          <div class="hero-disciplines">
            <span class="tag-pill">PCB / STM32 / FPGA</span>
            <span class="tag-pill">Web / AI / Python</span>
            <span class="tag-pill">Video / Motion / Brand</span>
          </div>
        </div>
      </div>

      <div class="glass-card glow-card hero-profile">
        <div class="status-pill">
          <span class="pulse-dot" aria-hidden="true"></span>
          <span>${esc(t(about.availability))}</span>
        </div>
        <div class="studio-hero-emblem" aria-hidden="true">
          ${brandLogoHtml(64)}
        </div>
        <div>
          <h2 class="profile-name">${esc(t(S.brand_name))}</h2>
          <p class="profile-role">${esc(t(S.brand_subtitle))}</p>
        </div>
        ${about.heroVisual ? `
          <div class="studio-hero-visual-card">
            <img ${smartImgAttrs(about.heroVisual, [about.fallbackHeroVisual || "assets/img/placeholders/hero-visual.svg"])} alt="${esc(t(S.brand_name))}" loading="lazy" decoding="async" />
          </div>` : ""}
        <div class="profile-socials">
          ${c.baleUsername ? `<a class="icon-btn" href="https://ble.ir/${esc(c.baleUsername)}" target="_blank" rel="noopener noreferrer" aria-label="Bale (بله)" title="Bale (بله)">${ICONS.bale}</a>` : ""}
          ${c.telegramUsername ? `<a class="icon-btn" href="https://t.me/${esc(c.telegramUsername)}" target="_blank" rel="noopener noreferrer" aria-label="Telegram" title="Telegram">${ICONS.send}</a>` : ""}
          ${c.whatsappNumber ? `<a class="icon-btn" href="https://wa.me/${esc(c.whatsappNumber)}" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" title="WhatsApp">${ICONS.whatsapp}</a>` : ""}
          ${c.email ? `<a class="icon-btn" href="mailto:${esc(c.email)}" aria-label="Email" title="Email">${ICONS.mail}</a>` : ""}
          ${c.github ? `<a class="icon-btn" href="${esc(c.github)}" target="_blank" rel="noopener noreferrer" aria-label="GitHub" title="GitHub">${ICONS.github}</a>` : ""}
          ${c.driveShowcase ? `<a class="icon-btn" href="${esc(c.driveShowcase)}" target="_blank" rel="noopener noreferrer" aria-label="Google Drive" title="Google Drive">${ICONS.folder}</a>` : ""}
        </div>
      </div>

      ${metricsHtml}
    `;

    startTyping();
  }

  function startTyping() {
    clearTimeout(state.typingTimer);
    const el = document.getElementById("typing-text");
    if (!el) return;
    const roles = (S.typing_roles && S.typing_roles[state.lang]) || [];
    if (!roles.length) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.textContent = roles[0];
      return;
    }
    let roleIdx = 0, charIdx = 0, deleting = false;
    const tick = () => {
      const current = roles[roleIdx];
      if (!deleting) {
        charIdx++;
        el.textContent = current.slice(0, charIdx);
        if (charIdx >= current.length) {
          deleting = true;
          state.typingTimer = setTimeout(tick, 1900);
          return;
        }
        state.typingTimer = setTimeout(tick, 46);
      } else {
        charIdx--;
        el.textContent = current.slice(0, Math.max(0, charIdx));
        if (charIdx <= 0) {
          deleting = false;
          roleIdx = (roleIdx + 1) % roles.length;
          state.typingTimer = setTimeout(tick, 320);
          return;
        }
        state.typingTimer = setTimeout(tick, 24);
      }
    };
    tick();
  }

  /* ---------------- About, Dual Teams & Workflow ---------------- */
  function renderAbout() {
    const s = S.ui.sections.about;
    const about = S.about || {};

    const factsHtml = (about.facts || []).map(f => `
      <div class="bio-fact">
        <div class="bio-fact-label">${esc(t(f.label))}</div>
        <div class="bio-fact-val">${esc(t(f.value))}</div>
      </div>
    `).join("");

    const teamsHtml = (S.teams || []).map(tm => `
      <article class="glass-card glow-card ${tm.tone === "violet" ? "glow-violet" : ""} team-card reveal">
        <div class="team-media">
          <img ${smartImgAttrs(tm.image, [tm.fallbackImage])} alt="${esc(t(tm.imageAlt))}" loading="lazy" decoding="async" />
          <span class="team-badge-overlay ${esc(tm.tone)}">${esc(tm.code)}</span>
        </div>
        <div class="team-body">
          <h3 class="team-title">${esc(t(tm.title))}</h3>
          <p class="team-desc">${esc(t(tm.desc))}</p>
          <div class="team-roles">
            ${(tm.roles?.[state.lang] || []).map(r => `<span class="team-role-chip">${esc(r)}</span>`).join("")}
          </div>
        </div>
      </article>
    `).join("");

    const workflowHtml = (S.workflow || []).map(w => `
      <div class="workflow-step">
        <div class="step-num">${esc(t(w.num))}</div>
        <h4>${esc(t(w.title))}</h4>
        <p>${esc(t(w.desc))}</p>
      </div>
    `).join("");

    document.getElementById("about-container").innerHTML = `
      <div class="section-head reveal">
        <div class="section-head-text">
          <div class="section-eyebrow">${esc(t(s.eyebrow))}</div>
          <h2 class="section-title">${esc(t(s.title))}</h2>
          <p class="section-subtitle">${esc(t(s.subtitle))}</p>
        </div>
      </div>
      <div class="glass-card bio-strip reveal">
        <p class="bio-text">${esc(t(about.bio))}</p>
        <div class="bio-facts">${factsHtml}</div>
      </div>
      <div class="teams-grid">${teamsHtml}</div>
      <div class="glass-card workflow-wrap reveal">
        <div class="workflow-head">
          <h3>${esc(t(S.ui.workflowTitle))}</h3>
          <span class="tag-pill">${esc(t(S.ui.workflowSub))}</span>
        </div>
        <div class="workflow-grid">${workflowHtml}</div>
      </div>
    `;
  }

  /* ---------------- Three Core Departments ---------------- */
  function renderDepartments() {
    const s = S.ui.sections.departments;
    const cards = (S.departments || []).map(d => `
      <article class="glass-card glow-card ${d.tone === "violet" ? "glow-violet is-violet" : d.tone === "dual" ? "glow-dual" : ""} dept-card reveal">
        <div class="dept-top">
          <div class="dept-icon ${esc(d.tone)}">${ICONS[d.icon] || ICONS.layers}</div>
          <span class="dept-index">${esc(d.index)}</span>
        </div>
        <div>
          <h3 class="dept-title">${esc(t(d.title))}</h3>
          <p class="dept-desc">${esc(t(d.desc))}</p>
        </div>
        <ul class="dept-list">
          ${(d.items?.[state.lang] || []).map(li => `<li>${ICONS.check}<span>${esc(li)}</span></li>`).join("")}
        </ul>
        <div class="dept-footer">
          <div class="dept-tools">
            ${(d.tools || []).map(tl => `<button type="button" class="tag-pill" data-jump-tool="${esc(tl)}">${esc(tl)}</button>`).join("")}
          </div>
          <button type="button" class="dept-cta" data-prefill-dept="${esc(d.id)}" data-prefill-service="${esc(d.serviceKey)}">
            <span>${esc(t(s.cta))}</span>
            ${ICONS.arrow}
          </button>
        </div>
      </article>
    `).join("");

    document.getElementById("departments-container").innerHTML = `
      <div class="section-head reveal">
        <div class="section-head-text">
          <div class="section-eyebrow">${esc(t(s.eyebrow))}</div>
          <h2 class="section-title">${esc(t(s.title))}</h2>
          <p class="section-subtitle">${esc(t(s.subtitle))}</p>
        </div>
      </div>
      <div class="dept-grid">${cards}</div>
    `;
  }

  /* ---------------- Portfolio Gallery ---------------- */
  const QUICK_TOOLS = ["Altium Designer", "STM32", "FPGA", "Verilog", "WordPress", "HTML/CSS/JS", "Premiere Pro", "After Effects", "Photoshop"];

  function getFilteredProjects() {
    const q = state.searchQuery.trim().toLowerCase();
    return getProjects().filter(proj => {
      if (state.filterCat !== "all" && proj.category !== state.filterCat) return false;
      if (state.filterTool) {
        const hasTool = (proj.tools || []).some(tl => tl.toLowerCase().includes(state.filterTool.toLowerCase()));
        if (!hasTool) return false;
      }
      if (q) {
        const hay = [proj.title?.fa, proj.title?.en, proj.summary?.fa, proj.summary?.en, ...(proj.tools || [])].join(" ").toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function renderPortfolio() {
    const s = S.ui.sections.portfolio;
    const cats = ["all", "web", "hardware", "media"];
    const all = getProjects();

    const pillsHtml = cats.map(cat => {
      const count = cat === "all" ? all.length : all.filter(p => p.category === cat).length;
      return `
        <button type="button" class="filter-pill ${state.filterCat === cat ? "active" : ""}" data-filter-cat="${cat}">
          <span>${esc(t(S.ui.categories[cat]))}</span>
          <span class="filter-count">${fmtCount(count)}</span>
        </button>
      `;
    }).join("");

    const toolsHtml = QUICK_TOOLS.map(tl => `
      <button type="button" class="tool-filter-btn ${state.filterTool === tl ? "active" : ""}" data-filter-tool="${esc(tl)}">${esc(tl)}</button>
    `).join("");

    const hasActiveFilter = state.filterCat !== "all" || state.filterTool || state.searchQuery.trim();

    document.getElementById("portfolio-container").innerHTML = `
      <div class="section-head reveal">
        <div class="section-head-text">
          <div class="section-eyebrow violet">${esc(t(s.eyebrow))}</div>
          <h2 class="section-title">${esc(t(s.title))}</h2>
          <p class="section-subtitle">${esc(t(s.subtitle))}</p>
        </div>
      </div>

      <div class="portfolio-toolbar">
        <div class="portfolio-toolbar-row">
          <div class="filter-pills" id="filter-pills">${pillsHtml}</div>
          <div class="search-box">
            ${ICONS.search}
            <input type="search" id="portfolio-search" value="${esc(state.searchQuery)}" placeholder="${esc(t(s.searchPlaceholder))}" aria-label="${esc(t(s.searchPlaceholder))}" />
          </div>
        </div>
        <div class="tool-tags-strip">
          <span class="tool-tag-label">${esc(t(s.toolLabel))}</span>
          ${toolsHtml}
          <button type="button" class="btn btn-ghost btn-sm" id="clear-filters-btn" ${hasActiveFilter ? "" : "hidden"}>${esc(t(s.clearFilters))}</button>
        </div>
      </div>

      <div class="portfolio-grid" id="portfolio-grid"></div>
    `;
    renderPortfolioCards();
    document.querySelectorAll("#portfolio-container .reveal").forEach(el => el.classList.add("visible"));
  }

  function renderPortfolioCards() {
    const grid = document.getElementById("portfolio-grid");
    if (!grid) return;
    const s = S.ui.sections.portfolio;
    const list = getFilteredProjects();
    if (!list.length) {
      grid.innerHTML = `
        <div class="glass-card empty-state">
          <p>${esc(t(s.empty))}</p>
          <button type="button" class="btn btn-secondary btn-sm" style="margin-block-start:12px" id="empty-clear-btn">${esc(t(s.clearFilters))}</button>
        </div>
      `;
      return;
    }
    grid.innerHTML = list.map(proj => {
      const catLabel = t(S.ui.categories[proj.category] || S.ui.categories.web);
      const { primary, fallback } = getProjectCover(proj);
      const extUrl = proj.live_url || proj.drive_url || "";
      const liveBtn = extUrl
        ? `<a href="${esc(extUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">${ICONS.external}<span>${esc(t(proj.live_label) || t(s.liveBtn))}</span></a>`
        : `<button type="button" class="btn btn-secondary btn-sm" data-prefill-service="${esc(proj.service_key || "web")}" data-prefill-title="${esc(t(proj.title))}">${ICONS.send}<span>${esc(t(proj.live_label) || t(s.liveBtn))}</span></button>`;
      return `
        <article class="glass-card glow-card ${proj.category === "media" ? "glow-violet" : ""} project-card">
          <div class="project-thumb">
            <img ${smartImgAttrs(primary, [fallback])} alt="${esc(t(proj.title))}" loading="lazy" decoding="async" />
            <span class="project-cat-badge ${esc(proj.category)}">${esc(catLabel)}</span>
            <span class="project-year-badge">${esc(t(proj.year))}</span>
          </div>
          <div class="project-body">
            <h3 class="project-title">${esc(t(proj.title))}</h3>
            <p class="project-summary">${esc(t(proj.summary))}</p>
            <div class="project-tags">
              ${(proj.tools || []).slice(0, 4).map(tl => `<button type="button" class="tag-pill" data-filter-tool="${esc(tl)}">${esc(tl)}</button>`).join("")}
            </div>
            <div class="project-actions">
              <button type="button" class="btn btn-primary btn-sm" data-open-project="${esc(proj.id)}">
                <span>${esc(t(s.detailsBtn))}</span>
              </button>
              ${liveBtn}
            </div>
          </div>
        </article>
      `;
    }).join("");
  }

  /* ---------------- Founders & Team Members Directory ---------------- */
  function renderTeamDirectory() {
    const s = S.ui.sections.team;
    const teamMembers = DB.getStudioTeamMembers(DATA);
    const sec = document.getElementById("team");
    if (!teamMembers.length) {
      if (sec) sec.hidden = true;
      return;
    }
    if (sec) sec.hidden = false;

    const cards = teamMembers.map(m => {
      const isFounder = m.role_type === "super_admin";
      const topSkills = (m.skills || []).flatMap(g => (g.items || []).map(i => i.name)).slice(0, 5);
      const mc = m.contact || {};
      return `
        <article class="glass-card glow-card ${isFounder ? "glow-dual" : "glow-violet"} member-dir-card reveal">
          <div class="member-dir-head">
            <div class="member-dir-avatar">
              <img ${smartImgAttrs(m.avatar_url, [m.fallback_avatar || "assets/img/placeholders/avatar.svg"])} alt="${esc(t(m.name))}" loading="lazy" decoding="async" />
            </div>
            <div class="member-dir-info">
              <span class="tag-pill">${esc(t(isFounder ? s.founderBadge : s.memberBadge))}</span>
              <h3 class="member-dir-name">${esc(t(m.name))}</h3>
              <p class="member-dir-role">${esc(t(m.studio_role || m.headline))}</p>
            </div>
          </div>
          <p class="member-dir-bio">${esc(t(m.bio))}</p>
          ${m.university_badge ? `<div class="iut-badge" style="align-self:flex-start">${ICONS.award}<span>${esc(t(m.university_badge))}</span></div>` : ""}
          ${topSkills.length ? `<div class="member-dir-tags">${topSkills.map(sk => `<span class="tag-pill">${esc(sk)}</span>`).join("")}</div>` : ""}
          <div class="member-dir-actions">
            <a href="./resume.html?member=${encodeURIComponent(m.slug)}" class="btn btn-primary btn-sm">
              ${ICONS.userCheck}
              <span>${esc(t(s.viewResumeBtn))}</span>
              ${ICONS.arrow}
            </a>
            ${isFounder ? `<button type="button" class="btn btn-secondary btn-sm" data-open-a4="${esc(m.slug)}">
              ${ICONS.file}
              <span>${esc(t(S.ui.resumePage?.viewA4Btn))}</span>
            </button>` : ""}
            ${mc.github ? `<a href="${esc(mc.github)}" target="_blank" rel="noopener noreferrer" class="icon-btn" aria-label="GitHub">${ICONS.github}</a>` : ""}
            ${mc.linkedin ? `<a href="${esc(mc.linkedin)}" target="_blank" rel="noopener noreferrer" class="icon-btn" aria-label="LinkedIn">${ICONS.linkedin}</a>` : ""}
          </div>
        </article>
      `;
    }).join("");

    document.getElementById("team-container").innerHTML = `
      <div class="section-head reveal">
        <div class="section-head-text">
          <div class="section-eyebrow">${esc(t(s.eyebrow))}</div>
          <h2 class="section-title">${esc(t(s.title))}</h2>
          <p class="section-subtitle">${esc(t(s.subtitle))}</p>
        </div>
      </div>
      <div class="members-grid ${teamMembers.length === 1 ? "single-member" : ""}">${cards}</div>
    `;
  }

  /* ---------------- Packages ---------------- */
  function renderPackages() {
    const s = S.ui.sections.packages;
    const cards = (S.packages || []).map(pkg => `
      <article class="glass-card glow-card ${pkg.featured ? "featured glow-dual" : ""} pkg-card reveal">
        <span class="pkg-badge">${pkg.featured ? ICONS.spark : ""}${esc(t(pkg.badge))}</span>
        <div>
          <h3 class="pkg-title">${esc(t(pkg.title))}</h3>
          <p class="pkg-audience">${esc(t(pkg.audience))}</p>
        </div>
        <div class="pkg-price">
          <strong>${esc(t(pkg.price))}</strong>
          <span>${esc(t(pkg.duration))}</span>
        </div>
        <ul class="pkg-features">
          ${(pkg.features?.[state.lang] || []).map(f => `<li>${ICONS.check}<span>${esc(f)}</span></li>`).join("")}
        </ul>
        <button type="button" class="btn ${pkg.featured ? "btn-primary" : "btn-secondary"}" data-select-pkg="${esc(pkg.id)}">
          <span>${esc(t(s.cta))}</span>
          ${ICONS.arrow}
        </button>
      </article>
    `).join("");

    document.getElementById("packages-container").innerHTML = `
      <div class="section-head reveal">
        <div class="section-head-text">
          <div class="section-eyebrow violet">${esc(t(s.eyebrow))}</div>
          <h2 class="section-title">${esc(t(s.title))}</h2>
          <p class="section-subtitle">${esc(t(s.subtitle))}</p>
        </div>
      </div>
      <div class="packages-grid">${cards}</div>
    `;
  }

  /* ---------------- Conditional Testimonials (Hidden when show_testimonials !== true) ---------------- */
  function renderTestimonials() {
    const sec = document.getElementById("testimonials");
    const shouldShow = Boolean(S.show_testimonials) && Array.isArray(S.testimonials) && S.testimonials.length > 0;
    if (!shouldShow) {
      if (sec) sec.hidden = true;
      return;
    }
    if (sec) sec.hidden = false;
    const s = S.ui.sections.testimonials;
    const cards = S.testimonials.map(q => `
      <article class="glass-card quote-card reveal">
        <div class="quote-mark" aria-hidden="true">“</div>
        <p class="quote-text">${esc(t(q.quote))}</p>
        <div class="quote-author">
          <div class="quote-avatar">${esc(state.lang === "fa" ? q.initials : (q.initialsEn || q.initials))}</div>
          <div>
            <div class="quote-name">${esc(t(q.name))}</div>
            <div class="quote-role">${esc(t(q.role))}</div>
          </div>
        </div>
      </article>
    `).join("");

    document.getElementById("testimonials-container").innerHTML = `
      <div class="section-head reveal">
        <div class="section-head-text">
          <div class="section-eyebrow">${esc(t(s.eyebrow))}</div>
          <h2 class="section-title">${esc(t(s.title))}</h2>
        </div>
      </div>
      <div class="testimonials-grid">${cards}</div>
    `;
  }

  /* ---------------- Smart Project Brief & Quote Builder ---------------- */
  function renderContact() {
    const s = S.ui.sections.contact;
    const c = S.contact || {};
    const d = state.quoteDraft;
    const cap = S.team_capacity || {};

    const deptOpts = (S.quote_departments || []).map(opt =>
      `<option value="${esc(opt.value)}" ${d.department === opt.value ? "selected" : ""}>${esc(t(opt.label))}</option>`
    ).join("");
    const checksHtml = (S.quote_services || []).map(sv => `
      <label class="service-check">
        <input type="checkbox" name="quote-service" value="${esc(sv.key)}" ${d.services.includes(sv.key) ? "checked" : ""} />
        <span class="check-box">${ICONS.check}</span>
        <span>${esc(t(sv.label))}</span>
      </label>
    `).join("");
    const timelineOpts = (S.quote_timelines || []).map(opt =>
      `<option value="${esc(opt.value)}" ${d.timeline === opt.value ? "selected" : ""}>${esc(t(opt.label))}</option>`
    ).join("");
    const consultOpts = (S.quote_consult_slots || []).map(opt =>
      `<option value="${esc(opt.value)}" ${d.consultSlot === opt.value ? "selected" : ""}>${esc(t(opt.label))}</option>`
    ).join("");

    document.getElementById("contact-container").innerHTML = `
      <div class="section-head reveal">
        <div class="section-head-text">
          <div class="section-eyebrow">${esc(t(s.eyebrow))}</div>
          <h2 class="section-title">${esc(t(s.title))}</h2>
          <p class="section-subtitle">${esc(t(s.subtitle))}</p>
        </div>
        <div class="capacity-cluster">
          ${cap.webMedia ? `<span class="capacity-pill violet"><span class="cap-dot"></span><span>${esc(t(cap.webMedia.label))}</span></span>` : ""}
          ${cap.hardware ? `<span class="capacity-pill cyan"><span class="cap-dot"></span><span>${esc(t(cap.hardware.label))}</span></span>` : ""}
        </div>
      </div>

      <div class="contact-grid">
        <div class="contact-side">
          <div class="glass-card contact-info-card reveal">
            <h3 style="font-size:1.05rem;font-weight:800">${esc(t(s.infoTitle))}</h3>
            <div class="contact-list">
              <div class="contact-row">
                ${ICONS.pin}
                <div>
                  <span class="contact-row-label">${state.lang === "fa" ? "موقعیت" : "Location"}</span>
                  <span class="contact-row-val">${esc(t(S.about?.location))}</span>
                </div>
              </div>
              ${c.baleUsername ? `<a class="contact-row" href="https://ble.ir/${esc(c.baleUsername)}" target="_blank" rel="noopener noreferrer">
                ${ICONS.bale}
                <div>
                  <span class="contact-row-label">${state.lang === "fa" ? "پیام‌رسان بله (Bale)" : "Bale Messenger"}</span>
                  <span class="contact-row-val ltr-isolate">ble.ir/${esc(c.baleUsername)}</span>
                </div>
              </a>` : ""}
              ${c.telegramUsername ? `<a class="contact-row" href="https://t.me/${esc(c.telegramUsername)}" target="_blank" rel="noopener noreferrer">
                ${ICONS.send}
                <div>
                  <span class="contact-row-label">${state.lang === "fa" ? "تلگرام" : "Telegram"}</span>
                  <span class="contact-row-val ltr-isolate">@${esc(c.telegramUsername)}</span>
                </div>
              </a>` : ""}
              ${c.whatsappNumber ? `<a class="contact-row" href="https://wa.me/${esc(c.whatsappNumber)}" target="_blank" rel="noopener noreferrer">
                ${ICONS.phone}
                <div>
                  <span class="contact-row-label">${state.lang === "fa" ? "واتساپ / تماس" : "WhatsApp / Phone"}</span>
                  <span class="contact-row-val ltr-isolate">${esc(c.phoneDisplay || c.whatsappNumber)}</span>
                </div>
              </a>` : ""}
              ${c.email ? `<a class="contact-row" href="mailto:${esc(c.email)}">
                ${ICONS.mail}
                <div>
                  <span class="contact-row-label">${state.lang === "fa" ? "ایمیل" : "Email"}</span>
                  <span class="contact-row-val ltr-isolate">${esc(c.email)}</span>
                </div>
              </a>` : ""}
              <div class="contact-row">
                ${ICONS.clock}
                <div>
                  <span class="contact-row-label">${state.lang === "fa" ? "زمان پاسخگویی" : "Response Time"}</span>
                  <span class="contact-row-val">${esc(t(c.responseTime))}</span>
                </div>
              </div>
            </div>
          </div>

          <div class="glass-card brief-preview-card reveal">
            <div class="brief-preview-head">
              <span>${esc(t(s.previewTitle))}</span>
              <span class="tag-pill">LIVE</span>
            </div>
            <div class="brief-preview-box" id="brief-preview-box"></div>
          </div>
        </div>

        <form class="glass-card quote-form-card reveal" id="quote-form" novalidate>
          <div class="form-grid">
            <div class="form-full">
              <label class="field-label" for="q-dept">${esc(t(s.deptLabel))}</label>
              <select class="field-select" id="q-dept">${deptOpts}</select>
            </div>
            <div class="form-full">
              <span class="field-label">${esc(t(s.servicesLabel))}</span>
              <div class="service-checks">${checksHtml}</div>
            </div>
            <div>
              <label class="field-label" for="q-title">${esc(t(s.titleLabel))}</label>
              <input class="field-input" id="q-title" type="text" value="${esc(d.title)}" placeholder="${esc(t(s.titlePh))}" />
            </div>
            <div>
              <label class="field-label" for="q-timeline">${esc(t(s.timelineLabel))}</label>
              <select class="field-select" id="q-timeline">${timelineOpts}</select>
            </div>
            <div class="form-full">
              <label class="field-label" for="q-consult">${esc(t(s.consultLabel))}</label>
              <select class="field-select" id="q-consult">${consultOpts}</select>
            </div>
            <div>
              <label class="field-label" for="q-name">${esc(t(s.nameLabel))}</label>
              <input class="field-input" id="q-name" type="text" value="${esc(d.name)}" placeholder="${esc(t(s.namePh))}" />
            </div>
            <div>
              <label class="field-label" for="q-contact">${esc(t(s.contactLabel))}</label>
              <input class="field-input" id="q-contact" type="text" value="${esc(d.contact)}" placeholder="${esc(t(s.contactPh))}" />
            </div>
            <div class="form-full">
              <label class="field-label" for="q-desc">${esc(t(s.descLabel))}</label>
              <textarea class="field-textarea" id="q-desc" placeholder="${esc(t(s.descPh))}">${esc(d.desc)}</textarea>
            </div>
          </div>

          <div class="quote-actions-five">
            <button type="button" class="btn btn-bale" id="btn-send-bale">${ICONS.bale}<span>${esc(t(s.btnBale))}</span></button>
            <button type="button" class="btn btn-whatsapp" id="btn-send-wa">${ICONS.whatsapp}<span>${esc(t(s.btnWa))}</span></button>
            <button type="button" class="btn btn-telegram" id="btn-send-tg">${ICONS.send}<span>${esc(t(s.btnTg))}</span></button>
            <button type="button" class="btn btn-secondary" id="btn-send-email">${ICONS.mail}<span>${esc(t(s.btnEmail))}</span></button>
            <button type="button" class="btn btn-secondary span-full-btn" id="btn-copy-brief">${ICONS.copy}<span>${esc(t(s.btnCopy))}</span></button>
          </div>
        </form>
      </div>
    `;
    updateBriefPreview();
  }

  function syncQuoteDraftFromDom() {
    const form = document.getElementById("quote-form");
    if (!form) return;
    state.quoteDraft.department = document.getElementById("q-dept")?.value || "hybrid";
    state.quoteDraft.services = Array.from(form.querySelectorAll('input[name="quote-service"]:checked')).map(el => el.value);
    state.quoteDraft.title = document.getElementById("q-title")?.value || "";
    state.quoteDraft.timeline = document.getElementById("q-timeline")?.value || "2-4w";
    state.quoteDraft.consultSlot = document.getElementById("q-consult")?.value || "none";
    state.quoteDraft.name = document.getElementById("q-name")?.value || "";
    state.quoteDraft.contact = document.getElementById("q-contact")?.value || "";
    state.quoteDraft.desc = document.getElementById("q-desc")?.value || "";
  }

  function buildBriefText() {
    const d = state.quoteDraft;
    const deptLabel = t((S.quote_departments || []).find(x => x.value === d.department)?.label) || "—";
    const selectedLabels = d.services.map(k => (S.quote_services || []).find(s => s.key === k)).filter(Boolean).map(s => t(s.label));
    const tlLabel = t((S.quote_timelines || []).find(x => x.value === d.timeline)?.label) || "—";
    const slotLabel = t((S.quote_consult_slots || []).find(x => x.value === d.consultSlot)?.label) || "—";

    if (state.lang === "fa") {
      return [
        `سلام تیم ${t(S.brand_name)}؛ درخواست مشاوره / ثبت سفارش پروژه:`,
        "────────────────────────",
        `• دپارتمان اصلی: ${deptLabel}`,
        `• خدمات موردنیاز: ${selectedLabels.length ? selectedLabels.join("، ") : "مشخص نشده"}`,
        `• عنوان پروژه: ${d.title.trim() || "—"}`,
        `• زمان‌بندی مورد انتظار: ${tlLabel}`,
        `• زمان پیشنهادی جلسه مشاوره: ${slotLabel}`,
        `• نام / مجموعه: ${d.name.trim() || "—"}`,
        `• راه ارتباطی: ${d.contact.trim() || "—"}`,
        "• توضیحات پروژه:",
        d.desc.trim() || "—"
      ].join("\n");
    }
    return [
      `Hello ${t(S.brand_name)} — New Project Brief / Quote Inquiry:`,
      "────────────────────────",
      `• Primary Department: ${deptLabel}`,
      `• Services: ${selectedLabels.length ? selectedLabels.join(", ") : "Not specified"}`,
      `• Project Title: ${d.title.trim() || "—"}`,
      `• Estimated Timeline: ${tlLabel}`,
      `• Preferred Consultation Slot: ${slotLabel}`,
      `• Name / Organization: ${d.name.trim() || "—"}`,
      `• Contact Info: ${d.contact.trim() || "—"}`,
      "• Project Description:",
      d.desc.trim() || "—"
    ].join("\n");
  }

  function updateBriefPreview() {
    syncQuoteDraftFromDom();
    const box = document.getElementById("brief-preview-box");
    if (box) box.textContent = buildBriefText();
  }

  function validateBrief() {
    syncQuoteDraftFromDom();
    const d = state.quoteDraft;
    if (!d.services.length && !d.title.trim() && !d.desc.trim()) {
      showToast(t(S.ui.toasts.fillBrief));
      document.getElementById("q-title")?.focus();
      return false;
    }
    return true;
  }

  function prefillQuote(serviceKeys = [], titleText = "", deptKey = "") {
    const set = new Set(serviceKeys);
    state.quoteDraft.services = Array.from(set);
    if (titleText) state.quoteDraft.title = titleText;
    if (deptKey) state.quoteDraft.department = deptKey;
    else if (set.size > 1) state.quoteDraft.department = "hybrid";
    else if (set.has("hardware")) state.quoteDraft.department = "hardware";
    else if (set.has("web")) state.quoteDraft.department = "web";
    else if (set.has("video") || set.has("graphic") || set.has("admin")) state.quoteDraft.department = "media";
    renderContact();
    document.querySelectorAll("#contact-container .reveal").forEach(el => el.classList.add("visible"));
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
    showToast(t(S.ui.toasts.prefilled));
  }

  /* ---------------- Rich Case-Study Modal ---------------- */
  function getProjectDeepLink(id) {
    return `${window.location.href.split("#")[0]}#project=${encodeURIComponent(id)}`;
  }

  function syncProjectHash(id) {
    try {
      if (id) {
        const target = `#project=${encodeURIComponent(id)}`;
        if (window.location.hash !== target) history.replaceState(null, "", target);
      } else if (window.location.hash.startsWith("#project=")) {
        history.replaceState(null, "", window.location.pathname + window.location.search);
      }
    } catch {
      if (id) window.location.hash = `project=${encodeURIComponent(id)}`;
    }
  }

  function openProjectModal(id, updateHash = true) {
    const proj = getProjects().find(p => p.id === id);
    if (!proj) return;
    state.activeProjectId = id;
    if (updateHash) syncProjectHash(id);

    const m = S.ui.modal;
    const catLabel = t(S.ui.categories[proj.category] || S.ui.categories.web);
    const { primary, fallback } = getProjectCover(proj);
    const dialog = document.getElementById("project-modal-dialog");
    const backdrop = document.getElementById("project-modal");

    const extraGallery = Array.isArray(proj.gallery) ? proj.gallery.filter(g => g && g.src) : [];
    const mediaList = [
      { src: primary, fallback, caption: t(proj.title) },
      ...extraGallery.map((g, i) => ({
        src: g.src,
        fallback: g.fallback || fallback,
        caption: t(g.caption) || `${t(proj.title)} #${i + 1}`
      }))
    ];
    const cs = proj.code_or_schematic || proj.codeOrSchematic;
    let schematicLbIdx = -1;
    if (cs && cs.image) {
      schematicLbIdx = mediaList.length;
      mediaList.push({ src: cs.image, fallback: cs.fallback || fallback, caption: t(cs.title) || t(proj.title) });
    }
    state.modalMediaItems = mediaList;

    const videosHtml = (Array.isArray(proj.videos) ? proj.videos : [])
      .map(v => UI.renderVideoEmbedCard(v, state.lang))
      .filter(Boolean)
      .join("");

    state.modalGalleryItems = extraGallery;
    state.modalGalleryIndex = 0;
    const galleryHtml = extraGallery.length ? (extraGallery.length <= 3 ? `
      <div class="modal-rich-section">
        <div class="modal-rich-title">${ICONS.image}<span>${esc(t(m.gallery))}</span></div>
        <div class="modal-gallery-grid">
          ${extraGallery.map((g, i) => `
            <button type="button" class="gallery-item-btn" data-open-modal-lb="${i + 1}">
              <img ${smartImgAttrs(g.src, [g.fallback || fallback])} alt="${esc(t(g.caption) || t(proj.title))}" loading="lazy" decoding="async" />
              ${t(g.caption) ? `<span class="gallery-item-cap">${esc(t(g.caption))}</span>` : ""}
            </button>
          `).join("")}
        </div>
      </div>
    ` : `
      <div class="modal-rich-section featured-gallery-section">
        <div class="modal-rich-title">${ICONS.image}<span>${esc(t(m.gallery))}</span><span class="tag-pill">${fmtCount(extraGallery.length)} ${state.lang === "fa" ? "تصویر" : "images"}</span></div>
        <div class="featured-gallery-viewer">
          <button type="button" class="featured-gallery-arrow prev" data-gallery-step="-1" aria-label="Previous image">‹</button>
          <button type="button" class="featured-gallery-stage" data-open-modal-lb="1" aria-label="Open image in fullscreen">
            <img ${smartImgAttrs(extraGallery[0].src, [extraGallery[0].fallback || fallback])} data-gallery-featured-image alt="${esc(t(extraGallery[0].caption) || t(proj.title))}" />
            <span class="featured-gallery-expand">${ICONS.zoom}</span>
            <span class="featured-gallery-caption" data-gallery-featured-caption>${esc(t(extraGallery[0].caption) || "")}</span>
          </button>
          <button type="button" class="featured-gallery-arrow next" data-gallery-step="1" aria-label="Next image">›</button>
        </div>
        <div class="featured-gallery-thumbs" role="list">
          ${extraGallery.map((g, i) => `
            <button type="button" class="featured-gallery-thumb ${i === 0 ? "active" : ""}" data-gallery-index="${i}" role="listitem">
              <img ${smartImgAttrs(g.src, [g.fallback || fallback])} alt="" loading="lazy" decoding="async" />
              <span>${fmtCount(i + 1)}</span>
            </button>
          `).join("")}
        </div>
      </div>
    `) : "";

    const audioHtml = proj.audio && proj.audio.src ? `
      <div class="modal-rich-section">
        <div class="modal-rich-title">${ICONS.volume}<span>${esc(t(m.audio))}</span></div>
        <div class="glass-audio-player" data-audio-wrap>
          <button type="button" class="audio-play-btn" data-audio-toggle aria-label="Play / Pause">${ICONS.play}</button>
          <div class="audio-meta">
            <div class="audio-title-row">
              <span>${esc(t(proj.audio.title) || t(proj.title))}</span>
              <span class="audio-time" data-audio-time>00:00 / 00:00</span>
            </div>
            <div class="audio-scrubber" data-audio-seek role="slider" aria-label="Audio Seek" tabindex="0">
              <div class="audio-progress-fill" data-audio-fill></div>
            </div>
          </div>
          <audio preload="metadata" src="${esc(proj.audio.src)}"></audio>
        </div>
      </div>
    ` : "";

    let techHtml = "";
    if (cs) {
      const csTitle = t(cs.title) || cs.language || "Technical Artifact";
      if (cs.code) {
        techHtml = `
          <div class="tech-artifact-card">
            <div class="tech-artifact-head">
              <span>${esc(csTitle)}${cs.language ? ` <span class="tag-pill" style="margin-inline-start:6px">${esc(cs.language)}</span>` : ""}</span>
              <button type="button" class="btn btn-secondary btn-sm" data-copy-snippet>${ICONS.copy}<span>${esc(t(m.copyCode))}</span></button>
            </div>
            <pre class="tech-code-pre" id="modal-tech-code">${esc(cs.code)}</pre>
          </div>
        `;
      } else if (cs.image) {
        techHtml = `
          <div class="tech-artifact-card">
            <div class="tech-artifact-head">
              <span>${esc(csTitle)}</span>
              <span class="tag-pill">${esc(t(m.zoomHint))}</span>
            </div>
            <button type="button" class="tech-schematic-btn" data-open-modal-lb="${schematicLbIdx}">
              <img ${smartImgAttrs(cs.image, [cs.fallback || fallback])} alt="${esc(csTitle)}" loading="lazy" />
            </button>
          </div>
        `;
      }
    }

    const extUrl = proj.live_url || proj.drive_url || "";
    const ownerMember = proj.owner_member_slug ? DB.getMemberBySlug(proj.owner_member_slug, DATA, false) : null;

    dialog.innerHTML = `
      <div class="modal-hero modal-hero-zoom" data-open-modal-lb="0">
        <img ${smartImgAttrs(primary, [fallback])} alt="${esc(t(proj.title))}" />
        <div class="modal-top-bar">
          <button type="button" class="modal-share-btn" data-copy-proj-link="${esc(proj.id)}">
            ${ICONS.link}<span>${esc(t(m.copyLink))}</span>
          </button>
          <button type="button" class="modal-close" data-close-modal="project-modal" aria-label="${esc(t(m.close))}">${ICONS.close}</button>
        </div>
        <span class="modal-zoom-pill">${ICONS.zoom}<span>${esc(t(m.zoomHint))}</span></span>
      </div>
      <div class="modal-body">
        <div class="modal-meta-row">
          <span class="tag-pill">${esc(catLabel)}</span>
          <span class="tag-pill">${esc(t(proj.year))}</span>
          ${proj.team ? `<span class="tag-pill">${esc(t(proj.team))}</span>` : ""}
          ${ownerMember ? `<a href="./resume.html?member=${encodeURIComponent(ownerMember.slug)}" class="tag-pill">${ICONS.userCheck} ${esc(t(ownerMember.name))}</a>` : ""}
        </div>
        <h3 class="modal-title" id="modal-project-title">${esc(t(proj.title))}</h3>
        <p class="section-subtitle">${esc(t(proj.summary))}</p>

        ${videosHtml ? `<div class="modal-rich-section"><div class="modal-rich-title">${ICONS.play}<span>${esc(t(m.videos))}</span></div><div class="modal-videos-stack">${videosHtml}</div></div>` : ""}
        ${galleryHtml}
        ${audioHtml}
        ${techHtml}

        <div class="case-grid">
          <div class="case-block"><h4>${esc(t(m.problem))}</h4><p>${esc(t(proj.problem))}</p></div>
          <div class="case-block violet"><h4>${esc(t(m.solution))}</h4><p>${esc(t(proj.solution))}</p></div>
          <div class="case-block">
            <h4>${esc(t(m.deliverables))}</h4>
            <ul>${(proj.deliverables?.[state.lang] || []).map(d => `<li>${esc(d)}</li>`).join("")}</ul>
          </div>
          <div class="case-block violet">
            <h4>${esc(t(m.roleTeam))}</h4>
            <p><strong>${esc(t(proj.role))}</strong></p>
            <p style="margin-block-start:4px">${esc(t(proj.team))}</p>
            <h4 style="margin-block-start:14px">${esc(t(m.tools))}</h4>
            <div class="project-tags">${(proj.tools || []).map(tl => `<span class="tag-pill">${esc(tl)}</span>`).join("")}</div>
          </div>
        </div>

        <div class="modal-footer-actions">
          ${extUrl ? `<a href="${esc(extUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">${ICONS.external}<span>${esc(t(proj.live_label) || t(S.ui.sections.portfolio.liveBtn))}</span></a>` : ""}
          <button type="button" class="btn btn-secondary" data-order-similar="${esc(proj.service_key || "web")}" data-order-title="${esc(t(proj.title))}">
            ${ICONS.send}<span>${esc(t(m.orderSimilar))}</span>
          </button>
          <button type="button" class="btn btn-ghost" data-copy-proj-link="${esc(proj.id)}">
            ${ICONS.link}<span>${esc(t(m.copyLink))}</span>
          </button>
        </div>
      </div>
    `;

    wireModalAudio(dialog);
    backdrop.classList.add("open");
    backdrop.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function setFeaturedGallery(index) {
    const items = state.modalGalleryItems || [];
    if (!items.length) return;
    state.modalGalleryIndex = (index + items.length) % items.length;
    const item = items[state.modalGalleryIndex];
    const proj = getProjects().find(p => p.id === state.activeProjectId);
    const fallback = item.fallback || (proj && getProjectCover(proj).fallback) || "assets/img/placeholders/hero-visual.svg";
    const img = document.querySelector("[data-gallery-featured-image]");
    const stage = document.querySelector(".featured-gallery-stage");
    const caption = document.querySelector("[data-gallery-featured-caption]");
    if (img) {
      img.setAttribute("data-fallbacks", fallback);
      img.onerror = function () { window.__handleImgError(this); };
      img.src = item.src || fallback;
      img.alt = t(item.caption) || (proj ? t(proj.title) : "Project image");
    }
    if (stage) stage.setAttribute("data-open-modal-lb", String(state.modalGalleryIndex + 1));
    if (caption) caption.textContent = t(item.caption) || "";
    document.querySelectorAll("[data-gallery-index]").forEach(btn => {
      const active = Number(btn.getAttribute("data-gallery-index")) === state.modalGalleryIndex;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-current", active ? "true" : "false");
    });
  }

  function wireModalAudio(container) {
    const wrap = container.querySelector("[data-audio-wrap]");
    if (!wrap) return;
    const audio = wrap.querySelector("audio");
    const btn = wrap.querySelector("[data-audio-toggle]");
    const timeEl = wrap.querySelector("[data-audio-time]");
    const fillEl = wrap.querySelector("[data-audio-fill]");
    const seekEl = wrap.querySelector("[data-audio-seek]");
    if (!audio || !btn) return;
    const fmtSec = sec => !isFinite(sec) || sec < 0 ? "00:00" : `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(Math.floor(sec % 60)).padStart(2, "0")}`;
    const updateUi = () => {
      const cur = audio.currentTime || 0, dur = audio.duration || 0;
      if (timeEl) timeEl.textContent = `${fmtSec(cur)} / ${fmtSec(dur)}`;
      if (fillEl) fillEl.style.width = dur > 0 ? `${Math.min(100, (cur / dur) * 100)}%` : "0%";
    };
    btn.addEventListener("click", () => {
      if (audio.paused) { audio.play().catch(() => {}); btn.innerHTML = ICONS.pause; }
      else { audio.pause(); btn.innerHTML = ICONS.play; }
    });
    audio.addEventListener("loadedmetadata", updateUi);
    audio.addEventListener("timeupdate", updateUi);
    audio.addEventListener("ended", () => { btn.innerHTML = ICONS.play; });
    seekEl?.addEventListener("click", e => {
      const rect = seekEl.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      if (isFinite(audio.duration)) audio.currentTime = ratio * audio.duration;
    });
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.remove("open");
    el.setAttribute("aria-hidden", "true");
    if (id === "project-modal") {
      state.activeProjectId = null;
      state.modalGalleryItems = [];
      state.modalGalleryIndex = 0;
      syncProjectHash("");
      const dialog = document.getElementById("project-modal-dialog");
      if (dialog) dialog.innerHTML = "";
    }
    if (!state.lightbox.open && !state.cmd.open && !state.a4Open) document.body.style.overflow = "";
  }

  function checkHashRoute() {
    const match = (window.location.hash || "").match(/^#project=([^&]+)/i);
    if (match && match[1]) {
      const pid = decodeURIComponent(match[1]);
      if (getProjects().some(p => p.id === pid)) openProjectModal(pid, false);
    }
  }

  /* ---------------- In-App A4 Resume Reader Modal (Founder Quick View) ---------------- */
  let activeA4Member = null;
  function openA4Reader(slug) {
    const member = DB.getMemberBySlug(slug, DATA, true) || getFounder();
    if (!member) return;
    activeA4Member = member;
    const rp = S.ui.resumePage || {};
    const projects = DB.getProjectsForMember(member.slug, DATA);
    const html = UI.buildPrintResumeHtml(member, state.lang, projects, t(S.brand_name));
    document.getElementById("a4-reader-title").textContent = `${t(rp.readerTitle) || "A4 Resume"} — ${t(member.name)}`;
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
    const backdrop = document.getElementById("a4-reader-backdrop");
    backdrop?.classList.remove("open");
    backdrop?.setAttribute("aria-hidden", "true");
    if (!state.activeProjectId && !state.lightbox.open && !state.cmd.open) document.body.style.overflow = "";
  }

  /* ---------------- Fullscreen Lightbox ---------------- */
  function openLightbox(items, startIndex = 0) {
    if (!Array.isArray(items) || !items.length) return;
    state.lightbox = { ...state.lightbox, items, index: Math.max(0, Math.min(startIndex, items.length - 1)), zoomed: false, open: true };
    renderLightbox();
    const backdrop = document.getElementById("lightbox-backdrop");
    backdrop.classList.add("open");
    backdrop.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function renderLightbox() {
    const lb = state.lightbox;
    const item = lb.items[lb.index];
    if (!item) return;
    const img = document.getElementById("lightbox-img");
    img.setAttribute("data-fallbacks", item.fallback || "");
    img.onerror = function () { window.__handleImgError(this); };
    img.src = item.src || item.fallback || "";
    img.alt = item.caption || "";
    img.classList.toggle("is-zoomed", lb.zoomed);
    document.getElementById("lightbox-counter").textContent = `${fmtCount(lb.index + 1)} / ${fmtCount(lb.items.length)}`;
    document.getElementById("lightbox-caption").textContent = item.caption || "";
    const zoomBtn = document.getElementById("lightbox-zoom-btn");
    if (zoomBtn) zoomBtn.innerHTML = `${ICONS.zoom}<span>${esc(t(lb.zoomed ? S.ui.lightbox.zoomOut : S.ui.lightbox.zoomIn))}</span>`;
    const multi = lb.items.length > 1;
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
    if (!state.activeProjectId && !state.cmd.open && !state.a4Open) document.body.style.overflow = "";
  }

  /* ---------------- Digital Studio Card & QR Modal ---------------- */
  function openVcardModal() {
    const c = S.contact || {};
    const v = S.ui.vcard;
    const siteUrl = c.website || "https://vectorline-studio.github.io/";
    const qrSvg = UI.generateQrSvg(siteUrl);
    const dialog = document.getElementById("vcard-modal-dialog");
    const backdrop = document.getElementById("vcard-modal");

    dialog.innerHTML = `
      <div class="admin-head">
        <div>
          <h3 id="vcard-modal-title" style="font-size:1.1rem;font-weight:800">${esc(t(v.title))}</h3>
          <p style="font-size:12px;color:var(--text-muted)">${esc(t(v.subtitle))}</p>
        </div>
        <button type="button" class="modal-close static" data-close-modal="vcard-modal" aria-label="Close">${ICONS.close}</button>
      </div>
      <div class="modal-body">
        <div class="vcard-box">
          <div class="qr-frame" aria-label="Studio QR Code">${qrSvg}</div>
          <div style="display:flex;flex-direction:column;gap:10px">
            <div>
              <strong style="font-size:1.15rem;display:block">${esc(t(S.brand_name))}</strong>
              <span style="font-size:12.5px;color:var(--text-secondary)">${esc(t(S.brand_subtitle))}</span>
            </div>
            <div class="vcard-copy-list">
              ${c.baleUsername ? `<div class="vcard-copy-row"><span><strong>Bale:</strong> <span class="ltr-isolate">ble.ir/${esc(c.baleUsername)}</span></span><button type="button" class="btn btn-secondary btn-sm" data-copy-val="https://ble.ir/${esc(c.baleUsername)}">${ICONS.copy}</button></div>` : ""}
              ${c.telegramUsername ? `<div class="vcard-copy-row"><span><strong>Telegram:</strong> <span class="ltr-isolate">@${esc(c.telegramUsername)}</span></span><button type="button" class="btn btn-secondary btn-sm" data-copy-val="@${esc(c.telegramUsername)}">${ICONS.copy}</button></div>` : ""}
              ${c.phoneDisplay ? `<div class="vcard-copy-row"><span><strong>WhatsApp:</strong> <span class="ltr-isolate">${esc(c.phoneDisplay)}</span></span><button type="button" class="btn btn-secondary btn-sm" data-copy-val="${esc(c.phoneDisplay)}">${ICONS.copy}</button></div>` : ""}
              ${c.email ? `<div class="vcard-copy-row"><span><strong>Email:</strong> <span class="ltr-isolate">${esc(c.email)}</span></span><button type="button" class="btn btn-secondary btn-sm" data-copy-val="${esc(c.email)}">${ICONS.copy}</button></div>` : ""}
            </div>
          </div>
        </div>
        <div class="modal-footer-actions">
          <button type="button" class="btn btn-primary" id="download-vcf-btn">${ICONS.download}<span>${esc(t(v.downloadVcf))}</span></button>
          <button type="button" class="btn btn-secondary" data-copy-val="${esc(siteUrl)}">${ICONS.link}<span>${esc(t(v.copyUrl))}</span></button>
        </div>
      </div>
    `;
    backdrop.classList.add("open");
    backdrop.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function downloadVcfFile() {
    const c = S.contact || {};
    const vcf = [
      "BEGIN:VCARD",
      "VERSION:3.0",
      `FN:${S.brand_name?.en || "VectorLine Studio"}`,
      `ORG:${S.brand_name?.en || "VectorLine Studio"}`,
      `TITLE:${S.brand_subtitle?.en || "Engineering & Creative Studio"}`,
      c.phoneDisplay ? `TEL;TYPE=CELL,VOICE:${c.phoneDisplay}` : "",
      c.email ? `EMAIL;TYPE=INTERNET:${c.email}` : "",
      `URL:${c.website || "https://vectorline-studio.github.io/"}`,
      c.baleUsername ? `X-SOCIALPROFILE;TYPE=bale:https://ble.ir/${c.baleUsername}` : "",
      c.telegramUsername ? `X-SOCIALPROFILE;TYPE=telegram:https://t.me/${c.telegramUsername}` : "",
      "ADR;TYPE=WORK:;;Isfahan;;Isfahan;;Iran",
      "END:VCARD"
    ].filter(Boolean).join("\r\n");
    UI.downloadTextFile("VectorLine-Studio.vcf", vcf, "text/vcard;charset=utf-8");
    showToast(t(S.ui.toasts.downloaded));
  }

  /* ---------------- Command Palette (Ctrl + K) ---------------- */
  let currentCmdMatches = [];
  function buildCommandItems(query) {
    const q = (query || "").trim().toLowerCase();
    const isFa = state.lang === "fa";
    const items = [];
    (S.ui.nav || []).forEach(n => {
      items.push({
        type: "section", label: t(n), sub: isFa ? "بخش صفحه" : "Section", keywords: `${n.fa} ${n.en} ${n.href}`,
        run: () => { closeCommandPalette(); document.querySelector(n.href)?.scrollIntoView({ behavior: "smooth" }); }
      });
    });
    getProjects().forEach(p => {
      items.push({
        type: "project", label: t(p.title), sub: `${t(S.ui.categories[p.category])} • ${(p.tools || []).join(", ")}`,
        keywords: `${p.title?.fa} ${p.title?.en} ${p.summary?.fa} ${p.summary?.en} ${(p.tools || []).join(" ")}`,
        run: () => { closeCommandPalette(); openProjectModal(p.id, true); }
      });
    });
    DB.getPublicMembers(DATA).forEach(m => {
      items.push({
        type: "resume", label: t(m.name), sub: isFa ? "مشاهده صفحه رزومه مستقل" : "Open standalone resume page",
        keywords: `${m.name?.fa} ${m.name?.en} ${m.slug} resume رزومه`,
        run: () => { window.location.href = `./resume.html?member=${encodeURIComponent(m.slug)}`; }
      });
    });
    items.push(
      {
        type: "action", label: isFa ? "پیش‌نمایش رزومه A4 بنیان‌گذار" : "Founder A4 Resume Reader", sub: "In-App PDF Reader",
        keywords: "pdf print resume رزومه چاپ دانلود",
        run: () => { closeCommandPalette(); const f = getFounder(); if (f) openA4Reader(f.slug); }
      },
      {
        type: "action", label: t(S.ui.viewModes?.vcardBtn), sub: "QR Code + .vcf",
        keywords: "qr vcard contact کارت ویزیت",
        run: () => { closeCommandPalette(); openVcardModal(); }
      },
      {
        type: "action", label: isFa ? "تغییر تم روشن / تیره" : "Toggle Dark / Light Theme", sub: state.theme === "dark" ? "Light" : "Dark",
        keywords: "theme dark light تم",
        run: () => { state.theme = state.theme === "dark" ? "light" : "dark"; DB.safeSet(DB.KEYS.theme, state.theme); applyTheme(); closeCommandPalette(); }
      }
    );
    if (!q) return items.slice(0, 12);
    return items.filter(it => `${it.label} ${it.sub} ${it.keywords}`.toLowerCase().includes(q)).slice(0, 14);
  }

  function openCommandPalette() {
    state.cmd = { open: true, query: "", selectedIndex: 0 };
    const backdrop = document.getElementById("cmd-backdrop");
    const input = document.getElementById("cmd-input");
    if (input) { input.placeholder = t(S.ui.cmd.placeholder); input.value = ""; }
    renderCommandResults();
    backdrop.classList.add("open");
    backdrop.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    setTimeout(() => input?.focus(), 40);
  }

  function closeCommandPalette() {
    state.cmd.open = false;
    document.getElementById("cmd-backdrop")?.classList.remove("open");
    document.getElementById("cmd-backdrop")?.setAttribute("aria-hidden", "true");
    if (!state.activeProjectId && !state.lightbox.open && !state.a4Open) document.body.style.overflow = "";
  }

  function renderCommandResults() {
    const listEl = document.getElementById("cmd-results");
    if (!listEl) return;
    currentCmdMatches = buildCommandItems(state.cmd.query);
    if (!currentCmdMatches.length) {
      listEl.innerHTML = `<div style="padding:20px;text-align:center;color:var(--text-muted);font-size:13px">${esc(t(S.ui.cmd.empty))}</div>`;
      return;
    }
    state.cmd.selectedIndex = Math.max(0, Math.min(state.cmd.selectedIndex, currentCmdMatches.length - 1));
    listEl.innerHTML = currentCmdMatches.map((it, idx) => `
      <button type="button" class="cmd-item ${idx === state.cmd.selectedIndex ? "selected" : ""}" data-cmd-idx="${idx}">
        <span><strong style="display:block;font-size:13px">${esc(it.label)}</strong><span class="cmd-item-sub">${esc(it.sub)}</span></span>
        <span class="tag-pill">${esc(it.type.toUpperCase())}</span>
      </button>
    `).join("");
  }

  /* ---------------- FAQ ---------------- */
  function renderFaq() {
    const s = S.ui.sections.faq;
    const items = (S.faqs || []).map((f, idx) => `
      <div class="glass-card faq-item ${state.openFaq === idx ? "open" : ""}">
        <button type="button" class="faq-trigger" data-faq-idx="${idx}" aria-expanded="${state.openFaq === idx}">
          <span>${esc(t(f.q))}</span>
          <span class="faq-chevron">${ICONS.chevronDown}</span>
        </button>
        <div class="faq-panel"><div class="faq-panel-inner"><p class="faq-answer">${esc(t(f.a))}</p></div></div>
      </div>
    `).join("");

    document.getElementById("faq-container").innerHTML = `
      <div class="section-head reveal" style="justify-content:center;text-align:center">
        <div class="section-head-text" style="margin-inline:auto">
          <div class="section-eyebrow" style="justify-content:center">${esc(t(s.eyebrow))}</div>
          <h2 class="section-title">${esc(t(s.title))}</h2>
          <p class="section-subtitle" style="margin-inline:auto">${esc(t(s.subtitle))}</p>
        </div>
      </div>
      <div class="faq-wrap reveal">${items}</div>
    `;
  }

  /* ---------------- Footer (ZERO public admin links!) ---------------- */
  function renderFooter() {
    const f = S.ui.footer || {};
    const founder = getFounder();
    const navLinks = (S.ui.nav || []).map(n => `<a href="${esc(n.href)}">${esc(t(n))}</a>`).join("");

    document.getElementById("site-footer").innerHTML = `
      <div class="container">
        <div class="footer-top">
          <div class="footer-brand-col">
            <div class="brand">
              <span class="brand-mark">${brandLogoHtml(26)}</span>
              <span class="brand-text">
                <span class="brand-title">${esc(t(S.brand_name))}</span>
                <span class="brand-sub">${esc(t(S.brand_subtitle))}</span>
              </span>
            </div>
            <p class="footer-desc">${esc(t(f.desc))}</p>
          </div>
          <nav class="footer-links" aria-label="Footer Navigation">${navLinks}</nav>
        </div>
        <div class="footer-bottom">
          <span>${esc(t(f.rights))}</span>
          <div class="footer-utils">
            <button type="button" class="btn btn-secondary btn-sm" id="toggle-pitch-btn">${ICONS.monitor}<span>${esc(t(f.pitchBtn))}</span></button>
            ${founder ? `<a href="./resume.html?member=${encodeURIComponent(founder.slug)}" class="btn btn-secondary btn-sm">${ICONS.userCheck}<span>${esc(t(f.founderResumeBtn))}</span></a>` : ""}
            ${founder ? `<button type="button" class="btn btn-secondary btn-sm" data-open-a4="${esc(founder.slug)}">${ICONS.file}<span>${esc(t(f.printBtn))}</span></button>` : ""}
          </div>
        </div>
      </div>
    `;
  }

  /* ---------------- Helpers: Pitch, Reveal, Glow, Scroll-Spy, Drawer ---------------- */
  function togglePitchMode(force) {
    state.pitchMode = typeof force === "boolean" ? force : !state.pitchMode;
    document.body.classList.toggle("pitch-mode", state.pitchMode);
  }

  function initReveal() {
    if (state.revealObserver) state.revealObserver.disconnect();
    const els = document.querySelectorAll(".reveal");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      els.forEach(el => el.classList.add("visible"));
      return;
    }
    state.revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          state.revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -30px 0px" });
    els.forEach(el => state.revealObserver.observe(el));
  }

  function initGlowTracking() {
    if (!window.matchMedia("(hover: hover)").matches) return;
    document.addEventListener("pointermove", (e) => {
      const card = e.target.closest(".glow-card");
      if (!card) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
      card.style.setProperty("--my", `${e.clientY - rect.top}px`);
    }, { passive: true });
  }

  function initScrollSpy() {
    const header = document.getElementById("site-header");
    const progBar = document.getElementById("scroll-progress-bar");
    const ids = ["hero", "about", "departments", "portfolio", "team", "packages", "contact"];
    const onScroll = () => {
      if (header) header.classList.toggle("scrolled", window.scrollY > 18);
      if (progBar) {
        const docH = document.documentElement.scrollHeight - window.innerHeight;
        progBar.style.width = `${docH > 0 ? Math.min(100, Math.max(0, (window.scrollY / docH) * 100)) : 0}%`;
      }
      let current = "hero";
      const offset = window.scrollY + 140;
      for (const id of ids) {
        const sec = document.getElementById(id);
        if (sec && !sec.hidden && sec.offsetTop <= offset) current = id;
      }
      document.querySelectorAll("[data-nav]").forEach(a => a.classList.toggle("active", a.getAttribute("data-nav") === `#${current}`));
      document.querySelectorAll("[data-dock]").forEach(a => {
        const mapped = current === "about" ? "#hero" : current === "packages" ? "#departments" : `#${current}`;
        a.classList.toggle("active", a.getAttribute("data-dock") === mapped);
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  function setDrawer(open) {
    document.getElementById("mobile-drawer")?.classList.toggle("open", open);
    document.getElementById("drawer-backdrop")?.classList.toggle("open", open);
    document.getElementById("mobile-drawer")?.setAttribute("aria-hidden", String(!open));
    document.getElementById("drawer-backdrop")?.setAttribute("aria-hidden", String(!open));
    document.getElementById("menu-toggle")?.setAttribute("aria-expanded", String(open));
    document.body.style.overflow = open ? "hidden" : "";
  }

  function renderAll() {
    syncQuoteDraftFromDom();
    applyLangMeta();
    applyTheme();
    renderChrome();
    renderHero();
    renderAbout();
    renderDepartments();
    renderPortfolio();
    renderTeamDirectory();
    renderPackages();
    renderTestimonials();
    renderContact();
    renderFaq();
    renderFooter();
    const founder = getFounder();
    if (founder) {
      document.getElementById("print-resume").innerHTML = UI.buildPrintResumeHtml(
        founder, state.lang, DB.getProjectsForMember(founder.slug, DATA), t(S.brand_name)
      );
    }
    initReveal();
    if (state.activeProjectId) openProjectModal(state.activeProjectId, false);
    if (state.lightbox.open) renderLightbox();
  }

  /* ---------------- Event Binding ---------------- */
  function bindEvents() {
    document.addEventListener("click", async (e) => {
      if (e.target.closest("#exit-draft-preview")) {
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
      if (e.target.closest("#toggle-pitch-btn") || e.target.closest("#pitch-exit-btn")) {
        togglePitchMode();
        return;
      }
      if (e.target.closest("#open-cmd-btn")) { openCommandPalette(); return; }
      const cmdItem = e.target.closest("[data-cmd-idx]");
      if (cmdItem) { currentCmdMatches[Number(cmdItem.getAttribute("data-cmd-idx"))]?.run(); return; }
      if (e.target.id === "cmd-backdrop") { closeCommandPalette(); return; }

      if (e.target.closest("#open-vcard-btn")) { openVcardModal(); return; }
      if (e.target.closest("#download-vcf-btn")) { downloadVcfFile(); return; }
      const copyValBtn = e.target.closest("[data-copy-val]");
      if (copyValBtn) {
        await UI.copyText(copyValBtn.getAttribute("data-copy-val"));
        showToast(t(S.ui.toasts.copied));
        return;
      }

      // In-App A4 Resume Reader
      const a4Btn = e.target.closest("[data-open-a4]");
      if (a4Btn) { openA4Reader(a4Btn.getAttribute("data-open-a4")); return; }
      if (e.target.closest("#drawer-print-btn")) {
        setDrawer(false);
        const f = getFounder();
        if (f) openA4Reader(f.slug);
        return;
      }
      if (e.target.closest("#a4-close-btn") || e.target.id === "a4-reader-backdrop") { closeA4Reader(); return; }
      if (e.target.closest("#a4-print-btn")) { window.print(); return; }
      if (e.target.closest("#a4-copy-summary-btn")) {
        if (activeA4Member) {
          const txt = UI.buildExecutiveSummaryText(activeA4Member, state.lang, DB.getProjectsForMember(activeA4Member.slug, DATA));
          await UI.copyText(txt);
          showToast(t(S.ui.resumePage?.summaryCopied));
        }
        return;
      }

      if (e.target.closest("#menu-toggle")) { setDrawer(true); return; }
      if (e.target.closest("#drawer-close") || e.target.id === "drawer-backdrop" || e.target.closest(".drawer-link") || e.target.closest("#drawer-cta")) {
        setDrawer(false);
      }

      const catBtn = e.target.closest("[data-filter-cat]");
      if (catBtn) { state.filterCat = catBtn.getAttribute("data-filter-cat"); renderPortfolio(); return; }
      const toolBtn = e.target.closest("[data-filter-tool]");
      if (toolBtn) {
        const tl = toolBtn.getAttribute("data-filter-tool");
        state.filterTool = state.filterTool === tl ? "" : tl;
        renderPortfolio();
        return;
      }
      const jumpTool = e.target.closest("[data-jump-tool]");
      if (jumpTool) {
        state.filterCat = "all";
        state.filterTool = jumpTool.getAttribute("data-jump-tool");
        state.searchQuery = "";
        renderPortfolio();
        document.getElementById("portfolio")?.scrollIntoView({ behavior: "smooth" });
        return;
      }
      if (e.target.closest("#clear-filters-btn") || e.target.closest("#empty-clear-btn")) {
        state.filterCat = "all"; state.filterTool = ""; state.searchQuery = "";
        renderPortfolio();
        return;
      }

      const openProj = e.target.closest("[data-open-project]");
      if (openProj) { openProjectModal(openProj.getAttribute("data-open-project"), true); return; }
      const copyProjLink = e.target.closest("[data-copy-proj-link]");
      if (copyProjLink) {
        await UI.copyText(getProjectDeepLink(copyProjLink.getAttribute("data-copy-proj-link")));
        showToast(t(S.ui.toasts.linkCopied));
        return;
      }
      if (e.target.closest("[data-copy-snippet]")) {
        await UI.copyText(document.getElementById("modal-tech-code")?.textContent || "");
        showToast(t(S.ui.toasts.codeCopied));
        return;
      }

      const galleryStep = e.target.closest("[data-gallery-step]");
      if (galleryStep) { setFeaturedGallery(state.modalGalleryIndex + Number(galleryStep.getAttribute("data-gallery-step"))); return; }
      const galleryThumb = e.target.closest("[data-gallery-index]");
      if (galleryThumb) { setFeaturedGallery(Number(galleryThumb.getAttribute("data-gallery-index"))); return; }
      const modalLb = e.target.closest("[data-open-modal-lb]");
      if (modalLb && !e.target.closest("button.modal-share-btn") && !e.target.closest("button.modal-close")) {
        openLightbox(state.modalMediaItems, Number(modalLb.getAttribute("data-open-modal-lb")) || 0);
        return;
      }
      if (e.target.closest("#lightbox-close") || e.target.id === "lightbox-backdrop" || e.target.id === "lightbox-stage") { closeLightbox(); return; }
      if (e.target.closest("#lightbox-prev")) { stepLightbox(-1); return; }
      if (e.target.closest("#lightbox-next")) { stepLightbox(1); return; }
      if (e.target.closest("#lightbox-zoom-btn") || e.target.id === "lightbox-img") {
        state.lightbox.zoomed = !state.lightbox.zoomed;
        renderLightbox();
        return;
      }

      const closeBtn = e.target.closest("[data-close-modal]");
      if (closeBtn) { closeModal(closeBtn.getAttribute("data-close-modal")); return; }
      if (e.target.classList.contains("modal-backdrop")) { closeModal(e.target.id); return; }

      const simBtn = e.target.closest("[data-order-similar]");
      if (simBtn) {
        closeModal("project-modal");
        prefillQuote([simBtn.getAttribute("data-order-similar")], (state.lang === "fa" ? "پروژه مشابه: " : "Similar to: ") + (simBtn.getAttribute("data-order-title") || ""));
        return;
      }
      const preBtn = e.target.closest("[data-prefill-service]");
      if (preBtn) {
        const ttl = preBtn.getAttribute("data-prefill-title") || "";
        prefillQuote([preBtn.getAttribute("data-prefill-service")], ttl ? (state.lang === "fa" ? "درخواست درباره: " : "Inquiry about: ") + ttl : "", preBtn.getAttribute("data-prefill-dept") || "");
        return;
      }
      const pkgBtn = e.target.closest("[data-select-pkg]");
      if (pkgBtn) {
        const pkg = (S.packages || []).find(p => p.id === pkgBtn.getAttribute("data-select-pkg"));
        if (pkg) prefillQuote(pkg.serviceKeys, t(pkg.presetTitle), pkg.departmentKey || "");
        return;
      }
      const faqBtn = e.target.closest("[data-faq-idx]");
      if (faqBtn) {
        const idx = Number(faqBtn.getAttribute("data-faq-idx"));
        state.openFaq = state.openFaq === idx ? -1 : idx;
        document.querySelectorAll(".faq-item").forEach((item, i) => {
          item.classList.toggle("open", i === state.openFaq);
          item.querySelector(".faq-trigger")?.setAttribute("aria-expanded", String(i === state.openFaq));
        });
        return;
      }

      if (e.target.closest("#btn-send-bale")) {
        if (!validateBrief()) return;
        await UI.copyText(buildBriefText());
        showToast(t(S.ui.toasts.baleCopied));
        window.open(`https://ble.ir/${encodeURIComponent(S.contact.baleUsername || "")}`, "_blank", "noopener,noreferrer");
        return;
      }
      if (e.target.closest("#btn-send-wa")) {
        if (!validateBrief()) return;
        window.open(`https://wa.me/${encodeURIComponent(S.contact.whatsappNumber || "")}?text=${encodeURIComponent(buildBriefText())}`, "_blank", "noopener,noreferrer");
        return;
      }
      if (e.target.closest("#btn-send-tg")) {
        if (!validateBrief()) return;
        await UI.copyText(buildBriefText());
        showToast(t(S.ui.toasts.tgCopied));
        window.open(`https://t.me/${encodeURIComponent(S.contact.telegramUsername || "")}`, "_blank", "noopener,noreferrer");
        return;
      }
      if (e.target.closest("#btn-send-email")) {
        if (!validateBrief()) return;
        const subj = state.quoteDraft.title.trim() || (state.lang === "fa" ? "درخواست پروژه جدید — استودیو وکتورلاین" : "New Project Inquiry — VectorLine Studio");
        window.location.href = `mailto:${encodeURIComponent(S.contact.email || "")}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(buildBriefText())}`;
        return;
      }
      if (e.target.closest("#btn-copy-brief")) {
        if (!validateBrief()) return;
        await UI.copyText(buildBriefText());
        showToast(t(S.ui.toasts.copied));
      }
    });

    document.addEventListener("input", (e) => {
      if (e.target.id === "portfolio-search") {
        state.searchQuery = e.target.value;
        renderPortfolioCards();
        const clearBtn = document.getElementById("clear-filters-btn");
        if (clearBtn) clearBtn.hidden = !(state.filterCat !== "all" || state.filterTool || state.searchQuery.trim());
      } else if (e.target.id === "cmd-input") {
        state.cmd.query = e.target.value;
        state.cmd.selectedIndex = 0;
        renderCommandResults();
      } else if (e.target.closest("#quote-form")) {
        updateBriefPreview();
      }
    });

    document.addEventListener("change", (e) => {
      if (e.target.id === "q-dept") {
        const dept = e.target.value;
        if (!document.querySelectorAll('input[name="quote-service"]:checked').length) {
          const map = { hardware: ["hardware"], web: ["web"], media: ["video", "graphic"], hybrid: ["web", "graphic"] };
          document.querySelectorAll('input[name="quote-service"]').forEach(cb => { cb.checked = (map[dept] || []).includes(cb.value); });
        }
        updateBriefPreview();
      } else if (e.target.closest("#quote-form")) {
        updateBriefPreview();
      }
    });

    const lbStage = document.getElementById("lightbox-stage");
    lbStage?.addEventListener("touchstart", e => { if (e.changedTouches?.[0]) state.lightbox.touchStartX = e.changedTouches[0].clientX; }, { passive: true });
    lbStage?.addEventListener("touchend", e => {
      if (!e.changedTouches?.[0] || state.lightbox.zoomed) return;
      const dx = e.changedTouches[0].clientX - state.lightbox.touchStartX;
      if (Math.abs(dx) > 45) stepLightbox(dx > 0 ? (document.documentElement.dir === "rtl" ? 1 : -1) : (document.documentElement.dir === "rtl" ? -1 : 1));
    }, { passive: true });

    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (state.cmd.open) closeCommandPalette(); else openCommandPalette();
        return;
      }
      if (state.cmd.open) {
        if (e.key === "Escape") closeCommandPalette();
        else if (e.key === "ArrowDown") { e.preventDefault(); state.cmd.selectedIndex = (state.cmd.selectedIndex + 1) % Math.max(1, currentCmdMatches.length); renderCommandResults(); }
        else if (e.key === "ArrowUp") { e.preventDefault(); state.cmd.selectedIndex = (state.cmd.selectedIndex - 1 + Math.max(1, currentCmdMatches.length)) % Math.max(1, currentCmdMatches.length); renderCommandResults(); }
        else if (e.key === "Enter" && currentCmdMatches[state.cmd.selectedIndex]) { e.preventDefault(); currentCmdMatches[state.cmd.selectedIndex].run(); }
        return;
      }
      if (state.lightbox.open) {
        if (e.key === "Escape") closeLightbox();
        else if (e.key === "ArrowRight") stepLightbox(document.documentElement.dir === "rtl" ? -1 : 1);
        else if (e.key === "ArrowLeft") stepLightbox(document.documentElement.dir === "rtl" ? 1 : -1);
        return;
      }
      if (e.key === "Escape") {
        if (state.a4Open) closeA4Reader();
        closeModal("project-modal");
        closeModal("vcard-modal");
        setDrawer(false);
        if (state.pitchMode) togglePitchMode(false);
      }
    });

    window.addEventListener("hashchange", checkHashRoute);
  }

  /* ---------------- Boot ---------------- */
  async function boot() {
    const { data, source } = await DB.loadPlatformData();
    if (!data || !data.studio_settings) {
      document.body.innerHTML = '<main style="padding:3rem;font:16px sans-serif;text-align:center">Could not load VectorLine Studio data. Please check assets/data/site-data.json.</main>';
      return;
    }
    DATA = data;
    S = data.studio_settings;
    DATA_SOURCE = source;

    if (DATA_SOURCE === "local_draft") {
      const banner = document.getElementById("draft-preview-banner");
      if (banner) {
        banner.hidden = false;
        if (state.lang === "en") {
          document.getElementById("draft-preview-label").textContent = "Draft preview is active. These changes have not been published yet.";
          document.getElementById("exit-draft-preview").textContent = "Exit preview";
        }
      }
    }

    document.addEventListener("error", event => {
      const img = event.target;
      if (img && img.tagName === "IMG" && typeof img.onerror !== "function") window.__handleImgError(img);
    }, true);

    probeFavicon();
    renderAll();
    bindEvents();
    initGlowTracking();
    initScrollSpy();
    checkHashRoute();
  }

  boot();
})();
