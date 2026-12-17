/**
 * =========================================================================
 * Sajjadi Hybrid Studio & Executive Portfolio — Interactive Engine (ES6+)
 * Zero-framework, offline-first, RTL/LTR native
 * =========================================================================
 */
(() => {
  "use strict";

  // Canonical data is fetched from assets/data/portfolio-data.json during boot.
  // The legacy global remains an offline fallback for file:// previews.
  let DATA = window.PORTFOLIO_DATA || {};

  const STORAGE_KEYS = {
    lang: "sajjadi_lang",
    theme: "sajjadi_theme",
    viewMode: "sajjadi_view_mode",
    avatar: "sajjadi_avatar",
    previews: "sajjadi_preview_projects",
    dataDraft: "sajjadi_portfolio_draft"
  };

  /* ---------------- Global Zero-Broken-Image Fallback Handler ---------------- */
  const LAST_RESORT_IMAGE = "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="#111827"/><stop offset="1" stop-color="#1e293b"/></linearGradient></defs><rect width="800" height="500" rx="28" fill="url(#g)"/><circle cx="400" cy="205" r="62" fill="#22d3ee" fill-opacity=".12"/><path d="M250 355l90-95 60 58 65-76 85 113H250z" fill="#64748b" fill-opacity=".55"/><circle cx="520" cy="150" r="18" fill="#8b5cf6" fill-opacity=".8"/></svg>'
  );
  window.__handleImgError = function (img) {
    if (!img) return;
    const queue = (img.getAttribute("data-fallbacks") || "").split("|").map(s => s.trim()).filter(Boolean);
    while (queue.length) {
      const next = queue.shift();
      img.setAttribute("data-fallbacks", queue.join("|"));
      if (img.getAttribute("src") !== next) {
        img.src = next;
        return;
      }
    }
    if (img.getAttribute("src") !== LAST_RESORT_IMAGE) {
      img.setAttribute("data-fallbacks", "");
      img.src = LAST_RESORT_IMAGE;
      return;
    }
    img.onerror = null;
    img.style.visibility = "hidden";
  };

  function smartImgAttrs(primary, fallbacks = []) {
    const chain = [primary, ...fallbacks].map(s => (s || "").trim()).filter(Boolean);
    const first = chain.shift() || "";
    return `src="${esc(first)}" data-fallbacks="${esc(chain.join("|"))}" onerror="window.__handleImgError(this)"`;
  }

  /* ---------------- Application State ---------------- */
  const state = {
    lang: safeGet(STORAGE_KEYS.lang) === "en" ? "en" : "fa",
    theme: safeGet(STORAGE_KEYS.theme) === "light" ? "light" : "dark",
    viewMode: safeGet(STORAGE_KEYS.viewMode) === "recruiter" ? "recruiter" : "client",
    pitchMode: false,
    filterCat: "all",
    filterTool: "",
    searchQuery: "",
    openFaq: 0,
    previewProjects: loadJson(STORAGE_KEYS.previews, []),
    avatarOverride: safeGet(STORAGE_KEYS.avatar) || "",
    activeProjectId: null,
    modalMediaItems: [],
    modalGalleryItems: [],
    modalGalleryIndex: 0,
    lightbox: {
      open: false,
      items: [],
      index: 0,
      zoomed: false,
      touchStartX: 0
    },
    cmd: {
      open: false,
      query: "",
      selectedIndex: 0
    },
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

  /* ---------------- Utilities ---------------- */
  function safeGet(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  }
  function safeSet(key, val) {
    try { localStorage.setItem(key, val); } catch { /* ignore */ }
  }
  function safeRemove(key) {
    try { localStorage.removeItem(key); } catch { /* ignore */ }
  }
  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch { return fallback; }
  }
  function t(obj) {
    if (obj == null) return "";
    if (typeof obj === "string") return obj;
    return obj[state.lang] ?? obj.fa ?? obj.en ?? "";
  }
  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }
  function toFaDigits(num) {
    return String(num).replace(/\d/g, d => "۰۱۲۳۴۵۶۷۸۹"[d]);
  }
  function fmtCount(num) {
    return state.lang === "fa" ? toFaDigits(num) : String(num);
  }
  function getAllProjects() {
    return [...state.previewProjects, ...DATA.projects];
  }
  function getProjectCover(p) {
    const primary = p.coverImage || p.image || "";
    const fallback = p.fallbackImage || `assets/img/placeholders/project-${p.category || "web"}.svg`;
    return { primary, fallback };
  }

  /* ---------------- Smart Video Embedder (Aparat, YouTube, MP4/WebM) ---------------- */
  function parseVideoEmbed(rawUrl) {
    if (!rawUrl || typeof rawUrl !== "string") return null;
    const url = rawUrl.trim();
    if (!url) return null;

    // 1. Aparat
    const aparatMatch =
      url.match(/aparat\.com\/v\/([a-zA-Z0-9_-]+)/i) ||
      url.match(/aparat\.com\/video\/video\/embed\/videohash\/([a-zA-Z0-9_-]+)/i);
    if (aparatMatch && aparatMatch[1]) {
      return {
        type: "iframe",
        provider: "Aparat",
        embedUrl: `https://www.aparat.com/video/video/embed/videohash/${encodeURIComponent(aparatMatch[1])}/vt/frame`
      };
    }

    // 2. YouTube (watch?v=, youtu.be/, shorts/, embed/)
    const ytMatch = url.match(
      /(?:youtube\.com\/watch\?(?:.*&)?v=|youtu\.be\/|youtube\.com\/shorts\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{6,15})/i
    );
    if (ytMatch && ytMatch[1]) {
      return {
        type: "iframe",
        provider: "YouTube",
        embedUrl: `https://www.youtube.com/embed/${encodeURIComponent(ytMatch[1])}`
      };
    }

    // 3. Direct MP4 / WebM
    if (/\.(mp4|webm)(?:[?#].*)?$/i.test(url)) {
      return {
        type: "video",
        provider: "Video",
        src: url
      };
    }

    return null;
  }
  window.parseVideoEmbed = parseVideoEmbed;

  function renderVideoEmbedCard(v) {
    const parsed = parseVideoEmbed(v && v.url);
    if (!parsed) return "";
    const title = t(v.title) || parsed.provider;
    const player = parsed.type === "iframe"
      ? `<iframe src="${esc(parsed.embedUrl)}" title="${esc(title)}" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen="true" webkitallowfullscreen="true" mozallowfullscreen="true"></iframe>`
      : `<video controls playsinline preload="metadata" src="${esc(parsed.src)}"></video>`;

    return `
      <div class="video-embed-card">
        <div class="video-embed-head">
          <span class="video-embed-title">${esc(title)}</span>
          <span class="tag-pill">${esc(parsed.provider)}</span>
        </div>
        <div class="video-embed-frame">${player}</div>
      </div>
    `;
  }

  /* ---------------- Offline Pure-JS QR Code SVG Generator (Version 2-L / Byte Mode) ---------------- */
  function generateQrSvg(text) {
    // Compact deterministic QR Code generator (Byte mode, ECC Level L, auto-version 1..4)
    const bytes = Array.from(new TextEncoder().encode(text || "https://omniliveq.ir/"));
    const versions = [
      { v: 1, size: 21, total: 26, data: 19, ecc: 7, align: [] },
      { v: 2, size: 25, total: 44, data: 34, ecc: 10, align: [18] },
      { v: 3, size: 29, total: 70, data: 55, ecc: 15, align: [22] },
      { v: 4, size: 33, total: 100, data: 80, ecc: 20, align: [26] }
    ];
    const ver = versions.find(x => bytes.length + 2 <= x.data) || versions[versions.length - 1];
    const payload = bytes.slice(0, ver.data - 2);
    const size = ver.size;

    // Bit buffer: Mode 0100 (4 bits) + Length (8 bits) + Data + Terminator
    const bits = [];
    const pushBits = (val, len) => {
      for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
    };
    pushBits(0b0100, 4);
    pushBits(payload.length, 8);
    payload.forEach(b => pushBits(b, 8));
    pushBits(0, Math.min(4, ver.data * 8 - bits.length));
    while (bits.length % 8 !== 0) bits.push(0);

    const codewords = [];
    for (let i = 0; i < bits.length; i += 8) {
      let byte = 0;
      for (let j = 0; j < 8; j++) byte = (byte << 1) | bits[i + j];
      codewords.push(byte);
    }
    const pads = [0xec, 0x11];
    let pIdx = 0;
    while (codewords.length < ver.data) {
      codewords.push(pads[pIdx % 2]);
      pIdx++;
    }

    // GF(256) Reed-Solomon ECC
    const exp = new Uint8Array(512);
    const log = new Uint8Array(256);
    let x = 1;
    for (let i = 0; i < 255; i++) {
      exp[i] = x;
      log[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) exp[i] = exp[i - 255];
    const gfMul = (a, b) => (a === 0 || b === 0 ? 0 : exp[log[a] + log[b]]);

    let gen = [1];
    for (let i = 0; i < ver.ecc; i++) {
      const next = new Array(gen.length + 1).fill(0);
      const factor = exp[i];
      for (let j = 0; j < gen.length; j++) {
        next[j] ^= gen[j];
        next[j + 1] ^= gfMul(gen[j], factor);
      }
      gen = next;
    }

    const rem = new Array(ver.ecc).fill(0);
    for (const cw of codewords) {
      const lead = cw ^ rem[0];
      rem.shift();
      rem.push(0);
      for (let i = 0; i < ver.ecc; i++) rem[i] ^= gfMul(gen[i + 1], lead);
    }
    const allCodewords = codewords.concat(rem);
    const allBits = [];
    allCodewords.forEach(cw => pushBits.call({ push: b => allBits.push(b) }, cw, 8));
    // Re-encode allCodewords cleanly into bit stream
    const stream = [];
    for (const cw of allCodewords) {
      for (let b = 7; b >= 0; b--) stream.push((cw >> b) & 1);
    }

    const mod = Array.from({ length: size }, () => new Array(size).fill(null));
    const func = Array.from({ length: size }, () => new Array(size).fill(false));

    const setFunc = (r, c, val) => {
      if (r >= 0 && r < size && c >= 0 && c < size) {
        mod[r][c] = val ? 1 : 0;
        func[r][c] = true;
      }
    };

    const drawFinder = (r0, c0) => {
      for (let dr = -1; dr <= 7; dr++) {
        for (let dc = -1; dc <= 7; dc++) {
          const in7 = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
          const dark = in7 && (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
          setFunc(r0 + dr, c0 + dc, dark);
        }
      }
    };
    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    for (const ac of ver.align) {
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const dark = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
          setFunc(ac + dr, ac + dc, dark);
        }
      }
    }

    for (let i = 8; i < size - 8; i++) {
      if (!func[6][i]) setFunc(6, i, i % 2 === 0);
      if (!func[i][6]) setFunc(i, 6, i % 2 === 0);
    }
    setFunc(size - 8, 8, true);

    // Reserve format info
    for (let i = 0; i < 9; i++) {
      if (!func[8][i]) func[8][i] = true;
      if (!func[i][8]) func[i][8] = true;
    }
    for (let i = 0; i < 8; i++) {
      func[8][size - 1 - i] = true;
      func[size - 1 - i][8] = true;
    }

    // Zigzag data placement with Mask 0 ((r + c) % 2 === 0)
    let bitIdx = 0;
    let dirUp = true;
    for (let col = size - 1; col > 0; col -= 2) {
      if (col === 6) col--;
      for (let step = 0; step < size; step++) {
        const r = dirUp ? size - 1 - step : step;
        for (let dc = 0; dc < 2; dc++) {
          const c = col - dc;
          if (!func[r][c]) {
            const bit = bitIdx < stream.length ? stream[bitIdx++] : 0;
            const masked = ((r + c) % 2 === 0) ? (bit ^ 1) : bit;
            mod[r][c] = masked;
          }
        }
      }
      dirUp = !dirUp;
    }

    // Format info for ECC L (01) + Mask 0 (000) -> 111011111000100
    const fmt = [1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 0, 0, 1, 0, 0];
    const coords1 = [[8,0],[8,1],[8,2],[8,3],[8,4],[8,5],[8,7],[8,8],[7,8],[5,8],[4,8],[3,8],[2,8],[1,8],[0,8]];
    const coords2 = [[size-1,8],[size-2,8],[size-3,8],[size-4,8],[size-5,8],[size-6,8],[size-7,8],[8,size-8],[8,size-7],[8,size-6],[8,size-5],[8,size-4],[8,size-3],[8,size-2],[8,size-1]];
    for (let i = 0; i < 15; i++) {
      mod[coords1[i][0]][coords1[i][1]] = fmt[i];
      mod[coords2[i][0]][coords2[i][1]] = fmt[i];
    }

    const rects = [];
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (mod[r][c] === 1) {
          rects.push(`<rect x="${c + 2}" y="${r + 2}" width="1" height="1" rx="0.18"/>`);
        }
      }
    }
    const totalBox = size + 4;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalBox} ${totalBox}" shape-rendering="geometricPrecision"><rect width="${totalBox}" height="${totalBox}" fill="#FFFFFF"/><g fill="#090D16">${rects.join("")}</g></svg>`;
  }

  /* ---------------- Crisp SVG Icon Library ---------------- */
  const ICONS = {
    sun: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`,
    moon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`,
    cpu: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"/></svg>`,
    code: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/><line x1="14" y1="4" x2="10" y2="20"/></svg>`,
    film: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="2.18"/><line x1="7" y1="2" x2="7" y2="22"/><line x1="17" y1="2" x2="17" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/><line x1="2" y1="7" x2="7" y2="7"/><line x1="2" y1="17" x2="7" y2="17"/><line x1="17" y1="17" x2="22" y2="17"/><line x1="17" y1="7" x2="22" y2="7"/></svg>`,
    file: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`,
    check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
    arrow: `<svg class="rtl-flip" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>`,
    external: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>`,
    pin: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>`,
    download: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
    search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`,
    chevronDown: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>`,
    close: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
    award: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>`,
    home: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`,
    grid: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>`,
    layers: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>`,
    send: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>`,
    bale: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M8 10h8M8 14h5"/></svg>`,
    mail: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>`,
    phone: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`,
    copy: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`,
    clock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
    plus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
    github: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/></svg>`,
    linkedin: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>`,
    folder: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>`,
    whatsapp: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>`,
    spark: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/></svg>`,
    image: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>`,
    play: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 3 19 12 5 21 5 3"/></svg>`,
    pause: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>`,
    volume: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`,
    zoom: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg>`,
    link: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>`,
    qr: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3zM18 18h3v3h-3zM14 19h2M19 14v2"/></svg>`,
    briefcase: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>`,
    userCheck: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><polyline points="17 11 19 13 23 9"/></svg>`,
    eye: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`,
    monitor: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>`
  };

  /* ---------------- Toast ---------------- */
  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => el.classList.remove("show"), 3400);
  }

  /* ---------------- Brand Logo, Favicon, Theme & Language ---------------- */
  function brandLogoHtml(size = 24) {
    const b = DATA.brand || {};
    const primary = state.theme === "light" && b.logoLight ? b.logoLight : (b.logoDark || b.fallbackLogo);
    const fallbacks = state.theme === "light"
      ? [b.logoDark, b.fallbackLogo]
      : [b.fallbackLogo];
    return `<img ${smartImgAttrs(primary, fallbacks)} alt="${esc(t(DATA.profile.brandName))}" width="${size}" height="${size}" />`;
  }

  function probeFavicon() {
    const fav = DATA.brand && DATA.brand.favicon;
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

  function applyViewMode() {
    document.body.setAttribute("data-view-mode", state.viewMode);
    safeSet(STORAGE_KEYS.viewMode, state.viewMode);
  }

  function applyLangMeta() {
    const html = document.documentElement;
    html.lang = state.lang;
    html.dir = state.lang === "fa" ? "rtl" : "ltr";
    const brandName = t(DATA.profile?.brandName) || "Sajjadi Studio";
    const founderName = t(DATA.profile?.name) || "Seyyed Mahdi Sajjadi";
    const headline = t(DATA.profile?.headline) || "Engineering, Web & Creative Studio";
    const title = `${brandName} | ${founderName} — ${headline}`;
    document.title = title;
    const description = (t(DATA.profile?.heroLead) || t(DATA.profile?.bio) || "").replace(/\s+/g, " ").trim().slice(0, 240);
    const setMeta = (selector, value) => { const el = document.querySelector(selector); if (el && value) el.setAttribute("content", value); };
    setMeta("#meta-description", description);
    setMeta("#og-title", title);
    setMeta("#og-description", description);
    setMeta("#og-site-name", brandName);
    setMeta("#twitter-title", title);
    setMeta("#twitter-description", description);
    const lbl = document.getElementById("lang-toggle-label");
    if (lbl) lbl.textContent = state.lang === "fa" ? "EN" : "FA";
  }

  /* ---------------- Header, Drawer & Mobile Dock ---------------- */
  function renderChrome() {
    const p = DATA.profile;
    const ui = DATA.ui;

    const headerMark = document.getElementById("header-brand-mark");
    if (headerMark) headerMark.innerHTML = brandLogoHtml(28);

    document.getElementById("brand-title").textContent = t(p.brandName);
    document.getElementById("brand-sub").textContent = t(p.brandSubtitle);
    document.getElementById("header-pdf-label").textContent = t(ui.headerPdf);
    document.getElementById("header-cta").textContent = t(ui.headerCta);

    const navHtml = ui.nav.map(item =>
      `<a href="${item.href}" class="nav-link" data-nav="${item.href}">${esc(t(item))}</a>`
    ).join("");
    document.getElementById("desktop-nav").innerHTML = navHtml;

    document.getElementById("drawer-title").textContent = t(ui.drawerTitle);
    document.getElementById("drawer-links").innerHTML = ui.nav.map(item =>
      `<a href="${item.href}" class="drawer-link">${esc(t(item))}</a>`
    ).join("");
    document.getElementById("drawer-print-btn").innerHTML = `${ICONS.download}<span>${esc(t(ui.drawerPrint))}</span>`;
    document.getElementById("drawer-cta").textContent = t(ui.drawerCta);

    document.getElementById("mobile-dock").innerHTML = ui.dock.map(item =>
      `<a href="${item.href}" class="dock-item" data-dock="${item.href}">
        ${ICONS[item.icon]}
        <span>${esc(t(item))}</span>
      </a>`
    ).join("");

    const exitBtn = document.getElementById("pitch-exit-btn");
    if (exitBtn) {
      exitBtn.innerHTML = `${ICONS.monitor}<span>${esc(t(ui.footer.pitchExit))}</span>`;
    }
  }

  /* ---------------- Hero Bento + Control Strip (View Switcher & Live Capacity) ---------------- */
  function avatarMarkup() {
    const p = DATA.profile;
    if (state.avatarOverride) {
      return `<img ${smartImgAttrs(state.avatarOverride, [p.fallbackAvatar])} alt="${esc(t(p.name))}" />`;
    }
    return `<img ${smartImgAttrs(p.avatar, [p.fallbackAvatar])} alt="${esc(t(p.name))}" />`;
  }

  function renderHero() {
    const p = DATA.profile;
    const ui = DATA.ui;
    const c = p.contact;
    const cap = DATA.teamCapacity || {};

    const metricsHtml = DATA.metrics.map(m => `
      <div class="glass-card glow-card ${m.tone === "violet" ? "glow-violet" : m.tone === "grad" ? "glow-dual" : ""} hero-metric">
        <div class="metric-num ${m.tone}">${esc(t(m.value))}</div>
        <div class="metric-body">
          <h3>${esc(t(m.title))}</h3>
          <p>${esc(t(m.desc))}</p>
        </div>
      </div>
    `).join("");

    document.getElementById("hero-bento").innerHTML = `
      <!-- Studio Control Strip: Client/Recruiter Switcher + Live Team Capacity + Quick Tools -->
      <div class="glass-card studio-control-bar" style="grid-column: span 12;">
        <div class="view-switcher" role="group" aria-label="View Mode Switcher">
          <button type="button" class="view-mode-btn ${state.viewMode === "client" ? "active" : ""}" data-set-view="client">
            ${ICONS.briefcase}
            <span>${esc(t(ui.viewModes.client))}</span>
          </button>
          <button type="button" class="view-mode-btn ${state.viewMode === "recruiter" ? "active" : ""}" data-set-view="recruiter">
            ${ICONS.userCheck}
            <span>${esc(t(ui.viewModes.recruiter))}</span>
          </button>
        </div>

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
            <span>${esc(t(ui.viewModes.searchCmd))}</span>
            <span class="kbd-hint">Ctrl+K</span>
          </button>
          <button type="button" class="btn btn-secondary btn-sm" id="open-vcard-btn">
            ${ICONS.qr}
            <span>${esc(t(ui.viewModes.vcardBtn))}</span>
          </button>
        </div>
      </div>

      <!-- Recruiter Mode Notice Banner -->
      <div class="recruiter-banner" style="grid-column: span 12;">
        <div>
          <strong style="font-size:13.5px;display:block">${esc(t(ui.viewModes.recruiterBannerTitle))}</strong>
          <span style="font-size:12px;color:var(--text-secondary)">${esc(t(ui.viewModes.recruiterBannerDesc))}</span>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button type="button" class="btn btn-primary btn-sm" data-action="print">${ICONS.download}<span>${esc(t(ui.heroCtaPdf))}</span></button>
          <button type="button" class="btn btn-secondary btn-sm" data-set-view="client">${esc(t(ui.viewModes.client))}</button>
        </div>
      </div>

      <div class="glass-card glow-card glow-dual hero-main">
        <div>
          <div class="typing-badge" aria-live="polite">
            <span class="typing-dot" aria-hidden="true"></span>
            <span class="typing-text" id="typing-text"></span>
            <span class="typing-cursor" aria-hidden="true"></span>
          </div>
          <h1 class="hero-title">${t(p.heroTitleHtml)}</h1>
          <p class="hero-lead">${esc(t(p.heroLead))}</p>
          <div class="hero-cta-row">
            <a href="#portfolio" class="btn btn-primary btn-lg">
              <span>${esc(t(ui.heroCtaPrimary))}</span>
              ${ICONS.arrow}
            </a>
            <a href="#contact" class="btn btn-secondary btn-lg">
              ${ICONS.send}
              <span>${esc(t(ui.heroCtaSecondary))}</span>
            </a>
            <button type="button" class="btn btn-ghost btn-sm" data-action="print">
              ${ICONS.download}
              <span>${esc(t(ui.heroCtaPdf))}</span>
            </button>
          </div>
        </div>
        <div class="hero-meta-strip">
          <span class="hero-location">${ICONS.pin}<span>${esc(t(p.locationShort))}</span></span>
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
          <span>${esc(t(p.availability))}</span>
        </div>
        <div class="avatar-frame" id="avatar-trigger" title="${esc(t(ui.avatarHint))}" role="button" tabindex="0" aria-label="${esc(t(ui.avatarHint))}">
          <div class="avatar-inner">
            ${avatarMarkup()}
            <span class="avatar-hint">${esc(t(ui.avatarHint))}</span>
          </div>
        </div>
        <div>
          <h2 class="profile-name">${esc(t(p.name))}</h2>
          <p class="profile-role">${esc(t(p.headline))}</p>
        </div>
        ${p.heroVisual ? `<div class="hero-showcase-visual"><img ${smartImgAttrs(p.heroVisual, [p.fallbackHeroVisual])} alt="${esc(state.lang === "fa" ? "نمایی از فضای کاری و پروژه‌ها" : "Studio and project showcase")}" loading="lazy" decoding="async" /></div>` : ""}
        <div class="iut-badge">
          ${ICONS.award}
          <span>${esc(t(p.iutBadge))}</span>
        </div>
        <div class="profile-socials">
          <a class="icon-btn" href="https://ble.ir/${esc(c.baleUsername)}" target="_blank" rel="noopener noreferrer" aria-label="Bale (بله)" title="Bale (بله)">${ICONS.bale}</a>
          <a class="icon-btn" href="https://t.me/${esc(c.telegramUsername)}" target="_blank" rel="noopener noreferrer" aria-label="Telegram" title="Telegram">${ICONS.send}</a>
          <a class="icon-btn" href="https://wa.me/${esc(c.whatsappNumber)}" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" title="WhatsApp">${ICONS.whatsapp}</a>
          <a class="icon-btn" href="mailto:${esc(c.email)}" aria-label="Email" title="Email">${ICONS.mail}</a>
          <a class="icon-btn" href="${esc(c.github)}" target="_blank" rel="noopener noreferrer" aria-label="GitHub" title="GitHub">${ICONS.github}</a>
          <a class="icon-btn" href="${esc(c.driveShowcase)}" target="_blank" rel="noopener noreferrer" aria-label="Google Drive" title="Google Drive">${ICONS.folder}</a>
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
    const roles = DATA.profile.typingRoles[state.lang] || [];
    if (!roles.length) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      el.textContent = roles[0];
      return;
    }

    let roleIdx = 0;
    let charIdx = 0;
    let deleting = false;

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
        state.typingTimer = setTimeout(tick, 48);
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
    const s = DATA.ui.sections.about;
    const p = DATA.profile;

    const factsHtml = p.facts.map(f => `
      <div class="bio-fact">
        <div class="bio-fact-label">${esc(t(f.label))}</div>
        <div class="bio-fact-val">${esc(t(f.value))}</div>
      </div>
    `).join("");

    const teamsHtml = DATA.teams.map(tm => `
      <article class="glass-card glow-card ${tm.tone === "violet" ? "glow-violet" : ""} team-card reveal">
        <div class="team-media">
          <img ${smartImgAttrs(tm.image, [tm.fallbackImage])} alt="${esc(t(tm.imageAlt))}" loading="lazy" decoding="async" />
          <span class="team-badge-overlay ${tm.tone}">${esc(tm.code)}</span>
        </div>
        <div class="team-body">
          <h3 class="team-title">${esc(t(tm.title))}</h3>
          <p class="team-desc">${esc(t(tm.desc))}</p>
          <div class="team-roles">
            ${(tm.roles[state.lang] || []).map(r => `<span class="team-role-chip">${esc(r)}</span>`).join("")}
          </div>
        </div>
      </article>
    `).join("");

    const workflowHtml = DATA.workflow.map(w => `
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
        <p class="bio-text">${esc(t(p.bio))}</p>
        <div class="bio-facts">${factsHtml}</div>
      </div>

      <div class="teams-grid">${teamsHtml}</div>

      <div class="glass-card workflow-wrap reveal">
        <div class="workflow-head">
          <h3>${esc(t(DATA.ui.workflowTitle))}</h3>
          <span class="tag-pill">${esc(t(DATA.ui.workflowSub))}</span>
        </div>
        <div class="workflow-grid">${workflowHtml}</div>
      </div>
    `;
  }

  /* ---------------- Three Core Departments ---------------- */
  function renderDepartments() {
    const s = DATA.ui.sections.departments;
    const cards = DATA.departments.map(d => `
      <article class="glass-card glow-card ${d.tone === "violet" ? "glow-violet is-violet" : d.tone === "dual" ? "glow-dual" : ""} dept-card reveal">
        <div class="dept-top">
          <div class="dept-icon ${d.tone}">${ICONS[d.icon]}</div>
          <span class="dept-index">${esc(d.index)}</span>
        </div>
        <div>
          <h3 class="dept-title">${esc(t(d.title))}</h3>
          <p class="dept-desc">${esc(t(d.desc))}</p>
        </div>
        <ul class="dept-list">
          ${(d.items[state.lang] || []).map(li => `<li>${ICONS.check}<span>${esc(li)}</span></li>`).join("")}
        </ul>
        <div class="dept-footer">
          <div class="dept-tools">
            ${d.tools.map(tl => `<button type="button" class="tag-pill" data-jump-tool="${esc(tl)}">${esc(tl)}</button>`).join("")}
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
    const all = getAllProjects();
    const q = state.searchQuery.trim().toLowerCase();
    return all.filter(proj => {
      if (state.filterCat !== "all" && proj.category !== state.filterCat) return false;
      if (state.filterTool) {
        const hasTool = (proj.tools || []).some(tl => tl.toLowerCase().includes(state.filterTool.toLowerCase()));
        if (!hasTool) return false;
      }
      if (q) {
        const hay = [
          proj.title?.fa, proj.title?.en,
          proj.summary?.fa, proj.summary?.en,
          ...(proj.tools || [])
        ].join(" ").toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function renderPortfolio() {
    const s = DATA.ui.sections.portfolio;
    const cats = ["all", "web", "hardware", "media"];
    const all = getAllProjects();

    const pillsHtml = cats.map(cat => {
      const count = cat === "all" ? all.length : all.filter(p => p.category === cat).length;
      return `
        <button type="button" class="filter-pill ${state.filterCat === cat ? "active" : ""}" data-filter-cat="${cat}">
          <span>${esc(t(DATA.ui.categories[cat]))}</span>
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

      <div class="preview-banner ${state.previewProjects.length ? "show" : ""}" id="preview-banner">
        <span>${esc(t(s.previewNotice))}</span>
        <button type="button" class="btn btn-secondary btn-sm" id="clear-previews-btn">${esc(t(s.previewClear))}</button>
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
    const s = DATA.ui.sections.portfolio;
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
      const catLabel = t(DATA.ui.categories[proj.category] || DATA.ui.categories.web);
      const { primary, fallback } = getProjectCover(proj);
      const extUrl = proj.liveUrl || proj.driveUrl || "";
      const liveBtn = extUrl
        ? `<a href="${esc(extUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">${ICONS.external}<span>${esc(t(proj.liveLabel) || t(s.liveBtn))}</span></a>`
        : `<button type="button" class="btn btn-secondary btn-sm" data-prefill-service="${esc(proj.serviceKey || "web")}" data-prefill-title="${esc(t(proj.title))}">${ICONS.send}<span>${esc(t(proj.liveLabel) || t(s.liveBtn))}</span></button>`;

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

  /* ---------------- Rich Case-Study Modal (Gallery, Videos, Audio, Code/Schematic, Deep-Link) ---------------- */
  function getProjectDeepLink(id) {
    const base = window.location.href.split("#")[0];
    return `${base}#project=${encodeURIComponent(id)}`;
  }

  function syncProjectHash(id) {
    try {
      if (id) {
        const target = `#project=${encodeURIComponent(id)}`;
        if (window.location.hash !== target) {
          history.replaceState(null, "", target);
        }
      } else if (window.location.hash.startsWith("#project=")) {
        history.replaceState(null, "", window.location.pathname + window.location.search);
      }
    } catch {
      if (id) window.location.hash = `project=${encodeURIComponent(id)}`;
    }
  }

  function openProjectModal(id, updateHash = true) {
    const proj = getAllProjects().find(p => p.id === id);
    if (!proj) return;
    state.activeProjectId = id;
    if (updateHash) syncProjectHash(id);

    const m = DATA.ui.modal;
    const catLabel = t(DATA.ui.categories[proj.category] || DATA.ui.categories.web);
    const { primary, fallback } = getProjectCover(proj);
    const dialog = document.getElementById("project-modal-dialog");
    const backdrop = document.getElementById("project-modal");

    // Assemble Lightbox media items: Cover + Gallery + Schematic image (if any)
    const extraGallery = Array.isArray(proj.gallery) ? proj.gallery.filter(g => g && g.src) : [];
    const mediaList = [
      { src: primary, fallback, caption: t(proj.title) },
      ...extraGallery.map((g, i) => ({
        src: g.src,
        fallback: g.fallback || fallback,
        caption: t(g.caption) || `${t(proj.title)} #${i + 1}`
      }))
    ];

    let schematicLbIdx = -1;
    if (proj.codeOrSchematic && proj.codeOrSchematic.image) {
      schematicLbIdx = mediaList.length;
      mediaList.push({
        src: proj.codeOrSchematic.image,
        fallback: proj.codeOrSchematic.fallback || fallback,
        caption: t(proj.codeOrSchematic.title) || t(proj.title)
      });
    }
    state.modalMediaItems = mediaList;

    // Videos Section
    const videosHtml = (Array.isArray(proj.videos) ? proj.videos : [])
      .map(v => renderVideoEmbedCard(v))
      .filter(Boolean)
      .join("");

    // Adaptive Gallery: simple responsive grid for up to 3 images,
    // featured viewer + thumbnail rail for 4+ images.
    state.modalGalleryItems = extraGallery;
    state.modalGalleryIndex = 0;
    const galleryHtml = extraGallery.length ? (extraGallery.length <= 3 ? `
      <div class="modal-rich-section">
        <div class="modal-rich-title">${ICONS.image}<span>${esc(t(m.gallery))}</span></div>
        <div class="modal-gallery-grid">
          ${extraGallery.map((g, i) => {
            const cap = t(g.caption);
            return `
              <button type="button" class="gallery-item-btn" data-open-modal-lb="${i + 1}">
                <img ${smartImgAttrs(g.src, [g.fallback || fallback])} alt="${esc(cap || t(proj.title))}" loading="lazy" decoding="async" />
                ${cap ? `<span class="gallery-item-cap">${esc(cap)}</span>` : ""}
              </button>
            `;
          }).join("")}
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
            <button type="button" class="featured-gallery-thumb ${i === 0 ? "active" : ""}" data-gallery-index="${i}" role="listitem" aria-label="${esc((state.lang === "fa" ? "تصویر " : "Image ") + (i + 1))}">
              <img ${smartImgAttrs(g.src, [g.fallback || fallback])} alt="" loading="lazy" decoding="async" />
              <span>${fmtCount(i + 1)}</span>
            </button>
          `).join("")}
        </div>
      </div>
    `) : "";

    // Custom Glassmorphic Audio Player Section
    const audioHtml = proj.audio && proj.audio.src ? `
      <div class="modal-rich-section">
        <div class="modal-rich-title">${ICONS.volume}<span>${esc(t(m.audio))}</span></div>
        <div class="glass-audio-player" data-audio-wrap>
          <button type="button" class="audio-play-btn" data-audio-toggle aria-label="Play / Pause">
            ${ICONS.play}
          </button>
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

    // Technical Code Snippet or Zoomable Schematic
    let techHtml = "";
    if (proj.codeOrSchematic) {
      const cs = proj.codeOrSchematic;
      const csTitle = t(cs.title) || (cs.language || "Technical Artifact");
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

    const extUrl = proj.liveUrl || proj.driveUrl || "";
    const liveAction = extUrl
      ? `<a href="${esc(extUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">${ICONS.external}<span>${esc(t(proj.liveLabel) || t(DATA.ui.sections.portfolio.liveBtn))}</span></a>`
      : "";

    dialog.innerHTML = `
      <div class="modal-hero modal-hero-zoom" data-open-modal-lb="0">
        <img ${smartImgAttrs(primary, [fallback])} alt="${esc(t(proj.title))}" />
        <div class="modal-top-bar">
          <button type="button" class="modal-share-btn" data-copy-proj-link="${esc(proj.id)}">
            ${ICONS.link}
            <span>${esc(t(m.copyLink))}</span>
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
        </div>
        <h3 class="modal-title" id="modal-project-title">${esc(t(proj.title))}</h3>
        <p class="section-subtitle">${esc(t(proj.summary))}</p>

        ${videosHtml ? `<div class="modal-rich-section"><div class="modal-rich-title">${ICONS.play}<span>${esc(t(m.videos))}</span></div><div class="modal-videos-stack">${videosHtml}</div></div>` : ""}
        ${galleryHtml}
        ${audioHtml}
        ${techHtml}

        <div class="case-grid">
          <div class="case-block">
            <h4>${esc(t(m.problem))}</h4>
            <p>${esc(t(proj.problem))}</p>
          </div>
          <div class="case-block violet">
            <h4>${esc(t(m.solution))}</h4>
            <p>${esc(t(proj.solution))}</p>
          </div>
          <div class="case-block">
            <h4>${esc(t(m.deliverables))}</h4>
            <ul>${(proj.deliverables?.[state.lang] || []).map(d => `<li>${esc(d)}</li>`).join("")}</ul>
          </div>
          <div class="case-block violet">
            <h4>${esc(t(m.roleTeam))}</h4>
            <p><strong>${esc(t(proj.role))}</strong></p>
            <p style="margin-block-start:4px">${esc(t(proj.team))}</p>
            <h4 style="margin-block-start:14px">${esc(t(m.tools))}</h4>
            <div class="project-tags">
              ${(proj.tools || []).map(tl => `<span class="tag-pill">${esc(tl)}</span>`).join("")}
            </div>
          </div>
        </div>

        <div class="modal-footer-actions">
          ${liveAction}
          <button type="button" class="btn btn-secondary" data-order-similar="${esc(proj.serviceKey || "web")}" data-order-title="${esc(t(proj.title))}">
            ${ICONS.send}
            <span>${esc(t(m.orderSimilar))}</span>
          </button>
          <button type="button" class="btn btn-ghost" data-copy-proj-link="${esc(proj.id)}">
            ${ICONS.link}
            <span>${esc(t(m.copyLink))}</span>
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
    const proj = getAllProjects().find(p => p.id === state.activeProjectId);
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

    const fmtSec = sec => {
      if (!isFinite(sec) || sec < 0) return "00:00";
      const m = Math.floor(sec / 60);
      const s = Math.floor(sec % 60);
      return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    };

    const updateUi = () => {
      const cur = audio.currentTime || 0;
      const dur = audio.duration || 0;
      if (timeEl) timeEl.textContent = `${fmtSec(cur)} / ${fmtSec(dur)}`;
      if (fillEl) fillEl.style.width = dur > 0 ? `${Math.min(100, (cur / dur) * 100)}%` : "0%";
    };

    btn.addEventListener("click", () => {
      if (audio.paused) {
        audio.play().catch(() => {});
        btn.innerHTML = ICONS.pause;
      } else {
        audio.pause();
        btn.innerHTML = ICONS.play;
      }
    });
    audio.addEventListener("loadedmetadata", updateUi);
    audio.addEventListener("timeupdate", updateUi);
    audio.addEventListener("ended", () => {
      btn.innerHTML = ICONS.play;
    });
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
      if (dialog) dialog.innerHTML = ""; // Stop active iframes/audio cleanly
    }
    if (!state.lightbox.open && !state.cmd.open) {
      document.body.style.overflow = "";
    }
  }

  function checkHashRoute() {
    const h = window.location.hash || "";
    const projMatch = h.match(/^#project=([^&]+)/i);
    if (projMatch && projMatch[1]) {
      const pid = decodeURIComponent(projMatch[1]);
      if (getAllProjects().some(p => p.id === pid)) {
        openProjectModal(pid, false);
      }
      return;
    }
    if (h === "#admin-helper") {
      openAdminModal();
    }
  }

  /* ---------------- Fullscreen Lightbox (Images + Certificates + Zoom) ---------------- */
  function openLightbox(items, startIndex = 0) {
    if (!Array.isArray(items) || !items.length) return;
    state.lightbox.items = items;
    state.lightbox.index = Math.max(0, Math.min(startIndex, items.length - 1));
    state.lightbox.zoomed = false;
    state.lightbox.open = true;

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
    const uiLb = DATA.ui.lightbox;

    const img = document.getElementById("lightbox-img");
    img.setAttribute("data-fallbacks", item.fallback || "");
    img.onerror = function () { window.__handleImgError(this); };
    img.src = item.src || item.fallback || "";
    img.alt = item.caption || "";
    img.classList.toggle("is-zoomed", lb.zoomed);

    document.getElementById("lightbox-counter").textContent = `${fmtCount(lb.index + 1)} / ${fmtCount(lb.items.length)}`;
    document.getElementById("lightbox-caption").textContent = item.caption || "";

    const zoomBtn = document.getElementById("lightbox-zoom-btn");
    if (zoomBtn) {
      zoomBtn.innerHTML = `${ICONS.zoom}<span>${esc(t(lb.zoomed ? uiLb.zoomOut : uiLb.zoomIn))}</span>`;
    }

    const multi = lb.items.length > 1;
    document.getElementById("lightbox-prev").hidden = !multi;
    document.getElementById("lightbox-next").hidden = !multi;
  }

  function stepLightbox(delta) {
    const lb = state.lightbox;
    if (!lb.open || lb.items.length <= 1) return;
    lb.index = (lb.index + delta + lb.items.length) % lb.items.length;
    lb.zoomed = false;
    renderLightbox();
  }

  function closeLightbox() {
    state.lightbox.open = false;
    state.lightbox.zoomed = false;
    const backdrop = document.getElementById("lightbox-backdrop");
    backdrop.classList.remove("open");
    backdrop.setAttribute("aria-hidden", "true");
    if (!state.activeProjectId && !state.cmd.open) {
      document.body.style.overflow = "";
    }
  }

  /* ---------------- Skills Matrix ---------------- */
  function renderSkills() {
    const s = DATA.ui.sections.skills;
    const lvls = s.levels;

    const groupsHtml = DATA.skills.map(g => `
      <div class="glass-card glow-card ${g.tone === "violet" ? "glow-violet" : g.tone === "dual" ? "glow-dual" : ""} skill-group reveal">
        <div class="skill-group-head">
          <div class="dept-icon ${g.tone}">${ICONS[g.icon]}</div>
          <div>
            <h3>${esc(t(g.title))}</h3>
            <p>${esc(t(g.subtitle))}</p>
          </div>
        </div>
        <div class="skill-pills">
          ${g.items.map(it => `
            <span class="skill-pill ${esc(it.level)}">
              <span class="level-dot ${esc(it.level)}" aria-hidden="true"></span>
              <span class="ltr-isolate">${esc(it.name)}</span>
              <span class="skill-lvl">${esc(t(lvls[it.level]))}</span>
            </span>
          `).join("")}
        </div>
      </div>
    `).join("");

    document.getElementById("skills-container").innerHTML = `
      <div class="section-head reveal">
        <div class="section-head-text">
          <div class="section-eyebrow">${esc(t(s.eyebrow))}</div>
          <h2 class="section-title">${esc(t(s.title))}</h2>
          <p class="section-subtitle">${esc(t(s.subtitle))}</p>
        </div>
        <div class="skills-legend" aria-label="Proficiency Legend">
          <span class="legend-item"><span class="level-dot advanced"></span>${esc(t(lvls.advanced))}</span>
          <span class="legend-item"><span class="level-dot intermediate"></span>${esc(t(lvls.intermediate))}</span>
          <span class="legend-item"><span class="level-dot familiar"></span>${esc(t(lvls.familiar))}</span>
        </div>
      </div>
      <div class="skills-grid">${groupsHtml}</div>
    `;
  }

  /* ---------------- Timeline & Certifications (Clickable Cert Lightbox) ---------------- */
  function renderResume() {
    const s = DATA.ui.sections.resume;

    const tlHtml = DATA.timeline.map(item => `
      <article class="glass-card timeline-item type-${esc(item.type)} reveal">
        <div class="timeline-meta">
          <span class="timeline-date">${esc(t(item.date))}</span>
          <span class="timeline-type">${esc(t(item.typeLabel))}</span>
        </div>
        <h3 class="timeline-title">${esc(t(item.title))}</h3>
        <div class="timeline-org">${esc(t(item.org))}</div>
        <ul class="timeline-bullets">
          ${(item.bullets[state.lang] || []).map(b => `<li>${esc(b)}</li>`).join("")}
        </ul>
      </article>
    `).join("");

    const certsHtml = DATA.certifications.map((c, idx) => `
      <button type="button" class="glass-card glow-card glow-violet cert-card is-clickable reveal" data-open-cert="${idx}">
        <div class="cert-icon">${ICONS.award}</div>
        <div>
          <div class="cert-code">${esc(c.code)}</div>
          <h4 class="cert-title">${esc(t(c.title))}</h4>
          <p class="cert-issuer">${esc(t(c.issuer))}</p>
          <span class="cert-preview-link">${ICONS.eye}<span>${esc(t(s.viewCertBtn))}</span></span>
        </div>
      </button>
    `).join("");

    document.getElementById("resume-container").innerHTML = `
      <div class="section-head reveal">
        <div class="section-head-text">
          <div class="section-eyebrow">${esc(t(s.eyebrow))}</div>
          <h2 class="section-title">${esc(t(s.title))}</h2>
          <p class="section-subtitle">${esc(t(s.subtitle))}</p>
        </div>
      </div>
      <div class="resume-grid">
        <div class="timeline-list">${tlHtml}</div>
        <div class="cert-stack">
          <h3 style="font-size:1.05rem;font-weight:800;margin-block-end:2px">${esc(t(s.certHeading))}</h3>
          ${certsHtml}
          <div class="glass-card print-cta-card reveal">
            <h4>${esc(t(s.printTitle))}</h4>
            <p>${esc(t(s.printDesc))}</p>
            <button type="button" class="btn btn-primary" data-action="print">
              ${ICONS.download}
              <span>${esc(t(s.printBtn))}</span>
            </button>
          </div>
        </div>
      </div>
    `;
  }

  /* ---------------- Packages ---------------- */
  function renderPackages() {
    const s = DATA.ui.sections.packages;
    const cards = DATA.packages.map(pkg => `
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
          ${(pkg.features[state.lang] || []).map(f => `<li>${ICONS.check}<span>${esc(f)}</span></li>`).join("")}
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

  /* ---------------- Testimonials ---------------- */
  function renderTestimonials() {
    const s = DATA.ui.sections.testimonials;
    const cards = DATA.testimonials.map(q => `
      <article class="glass-card quote-card reveal">
        <div class="quote-mark" aria-hidden="true">“</div>
        <p class="quote-text">${esc(t(q.quote))}</p>
        <div class="quote-author">
          <div class="quote-avatar">${esc(state.lang === "fa" ? q.initials : q.initialsEn)}</div>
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
        <span class="placeholder-note">${esc(t(s.note))}</span>
      </div>
      <div class="testimonials-grid">${cards}</div>
    `;
  }

  /* ---------------- Smart Quote Builder & Contact (With Bale / بله) ---------------- */
  function renderContact() {
    const s = DATA.ui.sections.contact;
    const c = DATA.profile.contact;
    const d = state.quoteDraft;
    const cap = DATA.teamCapacity || {};

    const deptOpts = DATA.quoteDepartments.map(opt =>
      `<option value="${esc(opt.value)}" ${d.department === opt.value ? "selected" : ""}>${esc(t(opt.label))}</option>`
    ).join("");

    const checksHtml = DATA.quoteServices.map(sv => `
      <label class="service-check">
        <input type="checkbox" name="quote-service" value="${esc(sv.key)}" ${d.services.includes(sv.key) ? "checked" : ""} />
        <span class="check-box">${ICONS.check}</span>
        <span>${esc(t(sv.label))}</span>
      </label>
    `).join("");

    const timelineOpts = DATA.quoteTimelines.map(opt =>
      `<option value="${esc(opt.value)}" ${d.timeline === opt.value ? "selected" : ""}>${esc(t(opt.label))}</option>`
    ).join("");

    const consultOpts = DATA.quoteConsultSlots.map(opt =>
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
                  <span class="contact-row-val">${esc(t(DATA.profile.location))}</span>
                </div>
              </div>
              <a class="contact-row" href="https://ble.ir/${esc(c.baleUsername)}" target="_blank" rel="noopener noreferrer">
                ${ICONS.bale}
                <div>
                  <span class="contact-row-label">${state.lang === "fa" ? "پیام‌رسان بله (Bale)" : "Bale Messenger"}</span>
                  <span class="contact-row-val ltr-isolate">ble.ir/${esc(c.baleUsername)}</span>
                </div>
              </a>
              <a class="contact-row" href="https://t.me/${esc(c.telegramUsername)}" target="_blank" rel="noopener noreferrer">
                ${ICONS.send}
                <div>
                  <span class="contact-row-label">${state.lang === "fa" ? "تلگرام" : "Telegram"}</span>
                  <span class="contact-row-val ltr-isolate">@${esc(c.telegramUsername)}</span>
                </div>
              </a>
              <a class="contact-row" href="https://wa.me/${esc(c.whatsappNumber)}" target="_blank" rel="noopener noreferrer">
                ${ICONS.phone}
                <div>
                  <span class="contact-row-label">${state.lang === "fa" ? "واتساپ / تماس" : "WhatsApp / Phone"}</span>
                  <span class="contact-row-val ltr-isolate">${esc(c.phoneDisplay)}</span>
                </div>
              </a>
              <a class="contact-row" href="mailto:${esc(c.email)}">
                ${ICONS.mail}
                <div>
                  <span class="contact-row-label">${state.lang === "fa" ? "ایمیل" : "Email"}</span>
                  <span class="contact-row-val ltr-isolate">${esc(c.email)}</span>
                </div>
              </a>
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
    const deptObj = DATA.quoteDepartments.find(x => x.value === d.department);
    const deptLabel = deptObj ? t(deptObj.label) : "—";
    const selectedLabels = d.services
      .map(k => DATA.quoteServices.find(s => s.key === k))
      .filter(Boolean)
      .map(s => t(s.label));
    const tlObj = DATA.quoteTimelines.find(x => x.value === d.timeline);
    const tlLabel = tlObj ? t(tlObj.label) : "—";
    const slotObj = DATA.quoteConsultSlots.find(x => x.value === d.consultSlot);
    const slotLabel = slotObj ? t(slotObj.label) : "—";

    if (state.lang === "fa") {
      return [
        "سلام آقای سجادی؛ درخواست مشاوره / ثبت سفارش پروژه:",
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
      "Hello Mahdi — New Project Brief / Quote Inquiry:",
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
      showToast(t(DATA.ui.toasts.fillBrief));
      document.getElementById("q-title")?.focus();
      return false;
    }
    return true;
  }

  function prefillQuote(serviceKeys = [], titleText = "", deptKey = "") {
    const set = new Set(serviceKeys);
    state.quoteDraft.services = Array.from(set);
    if (titleText) state.quoteDraft.title = titleText;
    if (deptKey) {
      state.quoteDraft.department = deptKey;
    } else if (set.size > 1) {
      state.quoteDraft.department = "hybrid";
    } else if (set.has("hardware")) {
      state.quoteDraft.department = "hardware";
    } else if (set.has("web")) {
      state.quoteDraft.department = "web";
    } else if (set.has("video") || set.has("graphic") || set.has("admin")) {
      state.quoteDraft.department = "media";
    }
    renderContact();
    document.querySelectorAll("#contact-container .reveal").forEach(el => el.classList.add("visible"));
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
    showToast(t(DATA.ui.toasts.prefilled));
  }

  async function copyText(text, toastMsg) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        throw new Error("fallback");
      }
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    if (toastMsg) showToast(toastMsg);
  }

  /* ---------------- Digital Business Card & QR Modal + vCard (.vcf) ---------------- */
  function openVcardModal() {
    const p = DATA.profile;
    const c = p.contact;
    const v = DATA.ui.vcard;
    const siteUrl = c.website || window.location.href.split("#")[0];
    const qrSvg = generateQrSvg(siteUrl);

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
          <div class="qr-frame" aria-label="Website QR Code">${qrSvg}</div>
          <div style="display:flex;flex-direction:column;gap:10px">
            <div>
              <strong style="font-size:1.15rem;display:block">${esc(t(p.name))}</strong>
              <span style="font-size:12.5px;color:var(--text-secondary)">${esc(t(p.brandName))} • ${esc(t(p.iutBadge))}</span>
            </div>
            <div class="vcard-copy-list">
              <div class="vcard-copy-row">
                <span><strong>Bale (بله):</strong> <span class="ltr-isolate">ble.ir/${esc(c.baleUsername)}</span></span>
                <button type="button" class="btn btn-secondary btn-sm" data-copy-val="https://ble.ir/${esc(c.baleUsername)}">${ICONS.copy}</button>
              </div>
              <div class="vcard-copy-row">
                <span><strong>Telegram:</strong> <span class="ltr-isolate">@${esc(c.telegramUsername)}</span></span>
                <button type="button" class="btn btn-secondary btn-sm" data-copy-val="@${esc(c.telegramUsername)}">${ICONS.copy}</button>
              </div>
              <div class="vcard-copy-row">
                <span><strong>WhatsApp:</strong> <span class="ltr-isolate">${esc(c.phoneDisplay)}</span></span>
                <button type="button" class="btn btn-secondary btn-sm" data-copy-val="${esc(c.phoneDisplay)}">${ICONS.copy}</button>
              </div>
              <div class="vcard-copy-row">
                <span><strong>Email:</strong> <span class="ltr-isolate">${esc(c.email)}</span></span>
                <button type="button" class="btn btn-secondary btn-sm" data-copy-val="${esc(c.email)}">${ICONS.copy}</button>
              </div>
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
    const p = DATA.profile;
    const c = p.contact;
    const vcf = [
      "BEGIN:VCARD",
      "VERSION:3.0",
      "N:Sajjadi;Seyyed Mahdi;;;",
      `FN:${p.name.en} (${p.name.fa})`,
      `ORG:${p.brandName.en}`,
      `TITLE:${p.headline.en}`,
      `TEL;TYPE=CELL,VOICE:${c.phoneDisplay}`,
      `EMAIL;TYPE=INTERNET:${c.email}`,
      `URL:${c.website || "https://omniliveq.ir/"}`,
      `X-SOCIALPROFILE;TYPE=bale:https://ble.ir/${c.baleUsername}`,
      `X-SOCIALPROFILE;TYPE=telegram:https://t.me/${c.telegramUsername}`,
      "ADR;TYPE=WORK:;;Isfahan;;Isfahan;;Iran",
      "END:VCARD"
    ].join("\r\n");

    const blob = new Blob([vcf], { type: "text/vcard;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Seyyed-Mahdi-Sajjadi.vcf";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(t(DATA.ui.toasts.downloaded));
  }

  /* ---------------- Command Palette (Ctrl + K / Cmd + K) ---------------- */
  function buildCommandItems(query) {
    const q = (query || "").trim().toLowerCase();
    const isFa = state.lang === "fa";
    const items = [];

    // Sections
    DATA.ui.nav.forEach(n => {
      items.push({
        type: "section",
        label: t(n),
        sub: isFa ? "بخش صفحه" : "Page Section",
        keywords: `${n.fa} ${n.en} ${n.href}`,
        run: () => {
          closeCommandPalette();
          document.querySelector(n.href)?.scrollIntoView({ behavior: "smooth" });
        }
      });
    });

    // Projects
    getAllProjects().forEach(p => {
      items.push({
        type: "project",
        label: t(p.title),
        sub: `${t(DATA.ui.categories[p.category])} • ${(p.tools || []).join(", ")}`,
        keywords: `${p.title.fa} ${p.title.en} ${p.summary.fa} ${p.summary.en} ${(p.tools || []).join(" ")}`,
        run: () => {
          closeCommandPalette();
          openProjectModal(p.id, true);
        }
      });
    });

    // Skills & Tools
    DATA.skills.forEach(g => {
      g.items.forEach(sk => {
        items.push({
          type: "tool",
          label: sk.name,
          sub: `${t(g.title)} • ${t(DATA.ui.sections.skills.levels[sk.level])}`,
          keywords: `${sk.name} ${g.title.fa} ${g.title.en}`,
          run: () => {
            closeCommandPalette();
            state.filterCat = "all";
            state.filterTool = sk.name;
            state.searchQuery = "";
            renderPortfolio();
            document.getElementById("portfolio")?.scrollIntoView({ behavior: "smooth" });
          }
        });
      });
    });

    // Quick Actions
    items.push(
      {
        type: "action",
        label: isFa ? "دانلود / چاپ رزومه PDF" : "Download / Print PDF Resume",
        sub: "A4 Print Layout",
        keywords: "pdf print resume رزومه چاپ دانلود",
        run: () => {
          closeCommandPalette();
          renderPrintResume();
          setTimeout(() => window.print(), 80);
        }
      },
      {
        type: "action",
        label: t(DATA.ui.viewModes.vcardBtn),
        sub: "QR Code + .vcf Contact",
        keywords: "qr vcard contact کارت ویزیت مخاطب",
        run: () => {
          closeCommandPalette();
          openVcardModal();
        }
      },
      {
        type: "action",
        label: isFa ? "تغییر تم روشن / تیره" : "Toggle Dark / Light Theme",
        sub: state.theme === "dark" ? "Light Mode" : "Dark Mode",
        keywords: "theme dark light تم روشن تیره",
        run: () => {
          state.theme = state.theme === "dark" ? "light" : "dark";
          safeSet(STORAGE_KEYS.theme, state.theme);
          applyTheme();
          closeCommandPalette();
        }
      },
      {
        type: "action",
        label: isFa ? "تغییر حالت ارائه (Pitch Mode)" : "Toggle Pitch / Presentation Mode",
        sub: isFa ? "نمایش تمام‌صفحه برای ارائه به کارفرما" : "Distraction-free showcase mode",
        keywords: "pitch presentation mode ارائه نمایش",
        run: () => {
          closeCommandPalette();
          togglePitchMode();
        }
      }
    );

    if (!q) return items.slice(0, 12);
    return items.filter(it => `${it.label} ${it.sub} ${it.keywords}`.toLowerCase().includes(q)).slice(0, 14);
  }

  function openCommandPalette() {
    state.cmd.open = true;
    state.cmd.query = "";
    state.cmd.selectedIndex = 0;
    const backdrop = document.getElementById("cmd-backdrop");
    const input = document.getElementById("cmd-input");
    if (input) {
      input.placeholder = t(DATA.ui.cmd.placeholder);
      input.value = "";
    }
    renderCommandResults();
    backdrop.classList.add("open");
    backdrop.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    setTimeout(() => input?.focus(), 40);
  }

  function closeCommandPalette() {
    state.cmd.open = false;
    const backdrop = document.getElementById("cmd-backdrop");
    backdrop.classList.remove("open");
    backdrop.setAttribute("aria-hidden", "true");
    if (!state.activeProjectId && !state.lightbox.open) {
      document.body.style.overflow = "";
    }
  }

  let currentCmdMatches = [];
  function renderCommandResults() {
    const listEl = document.getElementById("cmd-results");
    if (!listEl) return;
    currentCmdMatches = buildCommandItems(state.cmd.query);
    if (!currentCmdMatches.length) {
      listEl.innerHTML = `<div style="padding:20px;text-align:center;color:var(--text-muted);font-size:13px">${esc(t(DATA.ui.cmd.empty))}</div>`;
      return;
    }
    state.cmd.selectedIndex = Math.max(0, Math.min(state.cmd.selectedIndex, currentCmdMatches.length - 1));
    listEl.innerHTML = currentCmdMatches.map((it, idx) => `
      <button type="button" class="cmd-item ${idx === state.cmd.selectedIndex ? "selected" : ""}" data-cmd-idx="${idx}">
        <span>
          <strong style="display:block;font-size:13px">${esc(it.label)}</strong>
          <span class="cmd-item-sub">${esc(it.sub)}</span>
        </span>
        <span class="tag-pill">${esc(it.type.toUpperCase())}</span>
      </button>
    `).join("");
  }

  /* ---------------- Pitch / Presentation Mode ---------------- */
  function togglePitchMode(force) {
    state.pitchMode = typeof force === "boolean" ? force : !state.pitchMode;
    document.body.classList.toggle("pitch-mode", state.pitchMode);
  }

  /* ---------------- FAQ Accordion ---------------- */
  function renderFaq() {
    const s = DATA.ui.sections.faq;
    const items = DATA.faqs.map((f, idx) => `
      <div class="glass-card faq-item ${state.openFaq === idx ? "open" : ""}">
        <button type="button" class="faq-trigger" data-faq-idx="${idx}" aria-expanded="${state.openFaq === idx}">
          <span>${esc(t(f.q))}</span>
          <span class="faq-chevron">${ICONS.chevronDown}</span>
        </button>
        <div class="faq-panel">
          <div class="faq-panel-inner">
            <p class="faq-answer">${esc(t(f.a))}</p>
          </div>
        </div>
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

  /* ---------------- Footer ---------------- */
  function renderFooter() {
    const f = DATA.ui.footer;
    const p = DATA.profile;
    const navLinks = DATA.ui.nav.map(n => `<a href="${n.href}">${esc(t(n))}</a>`).join("");

    document.getElementById("site-footer").innerHTML = `
      <div class="container">
        <div class="footer-top">
          <div class="footer-brand-col">
            <div class="brand">
              <span class="brand-mark">${brandLogoHtml(26)}</span>
              <span class="brand-text">
                <span class="brand-title">${esc(t(p.brandName))}</span>
                <span class="brand-sub">${esc(t(p.brandSubtitle))}</span>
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
            <button type="button" class="btn btn-secondary btn-sm" data-action="print">${ICONS.download}<span>${esc(t(f.printBtn))}</span></button>
            <a href="admin.html" class="btn btn-secondary btn-sm">${ICONS.plus}<span>${esc(t(f.adminBtn))}</span></a>
          </div>
        </div>
      </div>
    `;
  }

  /* ---------------- Print-Ready A4 Executive Resume ---------------- */
  function renderPrintResume() {
    const p = DATA.profile;
    const c = p.contact;
    const isFa = state.lang === "fa";
    const lvls = DATA.ui.sections.skills.levels;

    const tlHtml = DATA.timeline.map(it => `
      <div class="pr-item">
        <div class="pr-item-head">
          <span class="pr-item-title">${esc(t(it.title))} — ${esc(t(it.org))}</span>
          <span class="pr-item-date">${esc(t(it.date))}</span>
        </div>
        <ul class="pr-bullets">
          ${(it.bullets[state.lang] || []).map(b => `<li>${esc(b)}</li>`).join("")}
        </ul>
      </div>
    `).join("");

    const skillsHtml = DATA.skills.map(g => `
      <div class="pr-skill-row">
        <strong>${esc(t(g.title))}:</strong>
        ${g.items.map(it => `${esc(it.name)} (${esc(t(lvls[it.level]))})`).join(" • ")}
      </div>
    `).join("");

    const certsHtml = DATA.certifications.map(ct => `
      <div class="pr-item">
        <div class="pr-item-title">${esc(t(ct.title))} <span style="font-weight:500;color:#0891B2">[${esc(ct.code)}]</span></div>
        <div class="pr-item-sub">${esc(t(ct.issuer))}</div>
      </div>
    `).join("");

    const projHtml = DATA.projects.slice(0, 6).map(pr => `
      <div class="pr-item">
        <div class="pr-item-head">
          <span class="pr-item-title">${esc(t(pr.title))}</span>
          <span class="pr-item-date">${esc(t(pr.year))}</span>
        </div>
        <div style="font-size:8.3pt;color:#334155">${esc(t(pr.summary))}${pr.liveUrl ? ` — <span class="ltr-isolate">${esc(pr.liveUrl)}</span>` : ""}</div>
      </div>
    `).join("");

    document.getElementById("print-resume").innerHTML = `
      <header class="pr-header">
        <div>
          <div class="pr-name">${esc(t(p.name))}</div>
          <div class="pr-headline">${esc(t(p.headline))}</div>
          <div class="pr-location">${esc(t(p.location))}</div>
        </div>
        <div class="pr-contacts">
          <div>${esc(c.email)}</div>
          <div>${esc(c.phoneDisplay)}</div>
          <div>ble.ir/${esc(c.baleUsername)}</div>
          <div>t.me/${esc(c.telegramUsername)}</div>
          <div>omniliveq.ir</div>
        </div>
      </header>

      <section class="pr-section">
        <h2 class="pr-section-title">${isFa ? "خلاصه اجرایی" : "Executive Summary"}</h2>
        <p class="pr-summary">${esc(t(p.bio))}</p>
      </section>

      <section class="pr-section">
        <h2 class="pr-section-title">${isFa ? "تحصیلات و سوابق شغلی / اجرایی" : "Education & Experience"}</h2>
        ${tlHtml}
      </section>

      <section class="pr-section">
        <h2 class="pr-section-title">${isFa ? "مهارت‌های تخصصی و ابزارها" : "Technical Skills & Tools"}</h2>
        <div class="pr-skills-grid">${skillsHtml}</div>
      </section>

      <section class="pr-section">
        <h2 class="pr-section-title">${isFa ? "گواهی‌نامه‌ها و دستاوردهای علمی" : "Certifications & Honors"}</h2>
        ${certsHtml}
      </section>

      <section class="pr-section">
        <h2 class="pr-section-title">${isFa ? "پروژه‌های منتخب" : "Selected Projects"}</h2>
        <div class="pr-two-col">${projHtml}</div>
      </section>

      <footer class="pr-footer">
        <span>${esc(t(p.brandName))} — ${esc(t(p.name))}</span>
        <span>${isFa ? "راهبر تیم وب/رسانه و تیم مهندسی برق/سخت‌افزار" : "Lead of Web/Media & Electrical Engineering/Hardware Teams"}</span>
      </footer>
    `;
  }

  /* ---------------- Built-in Admin Helper Modal Fallback ---------------- */
  function openAdminModal() {
    window.location.href = "admin.html";
  }

  /* ---------------- Scroll Reveal, Glow, Progress Bar & Scroll-Spy ---------------- */
  function initReveal() {
    if (state.revealObserver) state.revealObserver.disconnect();
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const els = document.querySelectorAll(".reveal");
    if (prefersReduced || !("IntersectionObserver" in window)) {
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
    const ids = ["hero", "about", "departments", "portfolio", "resume", "packages", "contact"];
    const onScroll = () => {
      if (header) header.classList.toggle("scrolled", window.scrollY > 18);
      if (progBar) {
        const docH = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docH > 0 ? Math.min(100, Math.max(0, (window.scrollY / docH) * 100)) : 0;
        progBar.style.width = `${pct}%`;
      }
      let current = "hero";
      const offset = window.scrollY + 140;
      for (const id of ids) {
        const sec = document.getElementById(id);
        if (sec && sec.offsetTop <= offset) current = id;
      }
      document.querySelectorAll("[data-nav]").forEach(a => {
        a.classList.toggle("active", a.getAttribute("data-nav") === `#${current}`);
      });
      document.querySelectorAll("[data-dock]").forEach(a => {
        const href = a.getAttribute("data-dock");
        const mapped = current === "about" ? "#hero" : current === "packages" ? "#departments" : `#${current}`;
        a.classList.toggle("active", href === mapped);
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------------- Drawer ---------------- */
  function setDrawer(open) {
    const drawer = document.getElementById("mobile-drawer");
    const backdrop = document.getElementById("drawer-backdrop");
    const toggle = document.getElementById("menu-toggle");
    drawer?.classList.toggle("open", open);
    backdrop?.classList.toggle("open", open);
    drawer?.setAttribute("aria-hidden", String(!open));
    backdrop?.setAttribute("aria-hidden", String(!open));
    toggle?.setAttribute("aria-expanded", String(open));
    document.body.style.overflow = open ? "hidden" : "";
  }

  /* ---------------- Full Render ---------------- */
  function renderAll() {
    syncQuoteDraftFromDom();
    applyLangMeta();
    applyTheme();
    applyViewMode();
    renderChrome();
    renderHero();
    renderAbout();
    renderDepartments();
    renderPortfolio();
    renderSkills();
    renderResume();
    renderPackages();
    renderTestimonials();
    renderContact();
    renderFaq();
    renderFooter();
    renderPrintResume();
    initReveal();
    if (state.activeProjectId) openProjectModal(state.activeProjectId, false);
    if (state.lightbox.open) renderLightbox();
  }

  /* ---------------- Event Delegation ---------------- */
  function bindEvents() {
    document.addEventListener("click", async (e) => {
      if (e.target.closest("#exit-draft-preview")) {
        const url = new URL(window.location.href);
        url.searchParams.delete("preview");
        window.location.replace(url.href);
        return;
      }
      // Theme toggle
      if (e.target.closest("#theme-toggle")) {
        state.theme = state.theme === "dark" ? "light" : "dark";
        safeSet(STORAGE_KEYS.theme, state.theme);
        applyTheme();
        return;
      }
      // Language toggle
      if (e.target.closest("#lang-toggle")) {
        state.lang = state.lang === "fa" ? "en" : "fa";
        safeSet(STORAGE_KEYS.lang, state.lang);
        renderAll();
        return;
      }
      // Client vs Recruiter View Switcher
      const viewBtn = e.target.closest("[data-set-view]");
      if (viewBtn) {
        state.viewMode = viewBtn.getAttribute("data-set-view") === "recruiter" ? "recruiter" : "client";
        applyViewMode();
        renderHero();
        initReveal();
        return;
      }
      // Pitch / Presentation Mode toggle
      if (e.target.closest("#toggle-pitch-btn") || e.target.closest("#pitch-exit-btn")) {
        togglePitchMode();
        return;
      }
      // Command Palette trigger
      if (e.target.closest("#open-cmd-btn")) {
        openCommandPalette();
        return;
      }
      const cmdItem = e.target.closest("[data-cmd-idx]");
      if (cmdItem) {
        const idx = Number(cmdItem.getAttribute("data-cmd-idx"));
        currentCmdMatches[idx]?.run();
        return;
      }
      if (e.target.id === "cmd-backdrop") {
        closeCommandPalette();
        return;
      }
      // Digital Business Card & QR Modal
      if (e.target.closest("#open-vcard-btn")) {
        openVcardModal();
        return;
      }
      if (e.target.closest("#download-vcf-btn")) {
        downloadVcfFile();
        return;
      }
      const copyValBtn = e.target.closest("[data-copy-val]");
      if (copyValBtn) {
        await copyText(copyValBtn.getAttribute("data-copy-val"), t(DATA.ui.toasts.copied));
        return;
      }
      // Print resume
      if (e.target.closest("[data-action='print']") || e.target.closest("#header-print-btn") || e.target.closest("#drawer-print-btn")) {
        setDrawer(false);
        renderPrintResume();
        setTimeout(() => window.print(), 80);
        return;
      }
      // Mobile drawer
      if (e.target.closest("#menu-toggle")) { setDrawer(true); return; }
      if (e.target.closest("#drawer-close") || e.target.id === "drawer-backdrop" || e.target.closest(".drawer-link") || e.target.closest("#drawer-cta")) {
        setDrawer(false);
      }
      // Avatar local preview upload
      if (e.target.closest("#avatar-trigger")) {
        document.getElementById("avatar-upload-input")?.click();
        return;
      }
      // Portfolio category filter
      const catBtn = e.target.closest("[data-filter-cat]");
      if (catBtn) {
        state.filterCat = catBtn.getAttribute("data-filter-cat");
        renderPortfolio();
        return;
      }
      // Portfolio tool filter
      const toolBtn = e.target.closest("[data-filter-tool]");
      if (toolBtn) {
        const tl = toolBtn.getAttribute("data-filter-tool");
        state.filterTool = state.filterTool === tl ? "" : tl;
        renderPortfolio();
        return;
      }
      // Jump from department tool tag to portfolio filter
      const jumpTool = e.target.closest("[data-jump-tool]");
      if (jumpTool) {
        state.filterCat = "all";
        state.filterTool = jumpTool.getAttribute("data-jump-tool");
        state.searchQuery = "";
        renderPortfolio();
        document.getElementById("portfolio")?.scrollIntoView({ behavior: "smooth" });
        return;
      }
      // Clear portfolio filters
      if (e.target.closest("#clear-filters-btn") || e.target.closest("#empty-clear-btn")) {
        state.filterCat = "all";
        state.filterTool = "";
        state.searchQuery = "";
        renderPortfolio();
        return;
      }
      // Clear local preview projects
      if (e.target.closest("#clear-previews-btn")) {
        state.previewProjects = [];
        safeRemove(STORAGE_KEYS.previews);
        renderPortfolio();
        showToast(t(DATA.ui.toasts.previewCleared));
        return;
      }
      // Open project case-study modal
      const openProj = e.target.closest("[data-open-project]");
      if (openProj) {
        openProjectModal(openProj.getAttribute("data-open-project"), true);
        return;
      }
      // Copy direct project link (#project=<id>)
      const copyProjLink = e.target.closest("[data-copy-proj-link]");
      if (copyProjLink) {
        const pid = copyProjLink.getAttribute("data-copy-proj-link");
        await copyText(getProjectDeepLink(pid), t(DATA.ui.toasts.linkCopied));
        return;
      }
      // Copy technical code snippet inside modal
      if (e.target.closest("[data-copy-snippet]")) {
        const codeText = document.getElementById("modal-tech-code")?.textContent || "";
        await copyText(codeText, t(DATA.ui.toasts.codeCopied));
        return;
      }
      // Featured gallery controls (4+ images)
      const galleryStep = e.target.closest("[data-gallery-step]");
      if (galleryStep) {
        const total = state.modalGalleryItems.length;
        if (total) setFeaturedGallery(state.modalGalleryIndex + Number(galleryStep.getAttribute("data-gallery-step")));
        return;
      }
      const galleryThumb = e.target.closest("[data-gallery-index]");
      if (galleryThumb) {
        setFeaturedGallery(Number(galleryThumb.getAttribute("data-gallery-index")));
        return;
      }
      // Open Lightbox from Project Modal (Cover, Gallery, Schematic)
      const modalLbTrigger = e.target.closest("[data-open-modal-lb]");
      if (modalLbTrigger && !e.target.closest("button.modal-share-btn") && !e.target.closest("button.modal-close")) {
        const idx = Number(modalLbTrigger.getAttribute("data-open-modal-lb")) || 0;
        openLightbox(state.modalMediaItems, idx);
        return;
      }
      // Open Lightbox from Certification card
      const certBtn = e.target.closest("[data-open-cert]");
      if (certBtn) {
        const idx = Number(certBtn.getAttribute("data-open-cert")) || 0;
        const certItems = DATA.certifications.map(c => ({
          src: c.image || c.fallbackImage,
          fallback: c.fallbackImage,
          caption: `${t(c.title)} — ${t(c.issuer)}`
        }));
        openLightbox(certItems, idx);
        return;
      }
      // Lightbox controls
      if (e.target.closest("#lightbox-close") || e.target.id === "lightbox-backdrop" || e.target.id === "lightbox-stage") {
        closeLightbox();
        return;
      }
      if (e.target.closest("#lightbox-prev")) {
        stepLightbox(-1);
        return;
      }
      if (e.target.closest("#lightbox-next")) {
        stepLightbox(1);
        return;
      }
      if (e.target.closest("#lightbox-zoom-btn") || e.target.id === "lightbox-img") {
        state.lightbox.zoomed = !state.lightbox.zoomed;
        renderLightbox();
        return;
      }
      // Close modals
      const closeBtn = e.target.closest("[data-close-modal]");
      if (closeBtn) {
        closeModal(closeBtn.getAttribute("data-close-modal"));
        return;
      }
      if (e.target.classList.contains("modal-backdrop")) {
        closeModal(e.target.id);
        return;
      }
      // Order similar from modal
      const simBtn = e.target.closest("[data-order-similar]");
      if (simBtn) {
        const svc = simBtn.getAttribute("data-order-similar");
        const ttl = simBtn.getAttribute("data-order-title") || "";
        closeModal("project-modal");
        const prefix = state.lang === "fa" ? "پروژه مشابه: " : "Similar to: ";
        prefillQuote([svc], prefix + ttl);
        return;
      }
      // Pre-fill from department or project card
      const preBtn = e.target.closest("[data-prefill-service]");
      if (preBtn) {
        const svc = preBtn.getAttribute("data-prefill-service");
        const dept = preBtn.getAttribute("data-prefill-dept") || "";
        const ttl = preBtn.getAttribute("data-prefill-title") || "";
        const prefix = ttl ? (state.lang === "fa" ? "درخواست درباره: " : "Inquiry about: ") + ttl : "";
        prefillQuote([svc], prefix, dept);
        return;
      }
      // Select package
      const pkgBtn = e.target.closest("[data-select-pkg]");
      if (pkgBtn) {
        const pkg = DATA.packages.find(p => p.id === pkgBtn.getAttribute("data-select-pkg"));
        if (pkg) prefillQuote(pkg.serviceKeys, t(pkg.presetTitle), pkg.departmentKey || "");
        return;
      }
      // FAQ toggle
      const faqBtn = e.target.closest("[data-faq-idx]");
      if (faqBtn) {
        const idx = Number(faqBtn.getAttribute("data-faq-idx"));
        state.openFaq = state.openFaq === idx ? -1 : idx;
        document.querySelectorAll(".faq-item").forEach((item, i) => {
          const isOpen = i === state.openFaq;
          item.classList.toggle("open", isOpen);
          item.querySelector(".faq-trigger")?.setAttribute("aria-expanded", String(isOpen));
        });
        return;
      }
      // Quote builder: Bale (بله) Messenger
      if (e.target.closest("#btn-send-bale")) {
        if (!validateBrief()) return;
        await copyText(buildBriefText(), t(DATA.ui.toasts.baleCopied));
        const baleUrl = `https://ble.ir/${encodeURIComponent(DATA.profile.contact.baleUsername)}`;
        window.open(baleUrl, "_blank", "noopener,noreferrer");
        return;
      }
      // Quote builder: WhatsApp
      if (e.target.closest("#btn-send-wa")) {
        if (!validateBrief()) return;
        const url = `https://wa.me/${encodeURIComponent(DATA.profile.contact.whatsappNumber)}?text=${encodeURIComponent(buildBriefText())}`;
        window.open(url, "_blank", "noopener,noreferrer");
        return;
      }
      // Quote builder: Telegram
      if (e.target.closest("#btn-send-tg")) {
        if (!validateBrief()) return;
        await copyText(buildBriefText(), t(DATA.ui.toasts.tgCopied));
        const url = `https://t.me/${encodeURIComponent(DATA.profile.contact.telegramUsername)}`;
        window.open(url, "_blank", "noopener,noreferrer");
        return;
      }
      // Quote builder: Email
      if (e.target.closest("#btn-send-email")) {
        if (!validateBrief()) return;
        const subj = state.quoteDraft.title.trim() || (state.lang === "fa" ? "درخواست پروژه جدید — استودیو سجادی" : "New Project Inquiry — Sajjadi Studio");
        const url = `mailto:${encodeURIComponent(DATA.profile.contact.email)}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(buildBriefText())}`;
        window.location.href = url;
        return;
      }
      // Quote builder: Copy brief
      if (e.target.closest("#btn-copy-brief")) {
        if (!validateBrief()) return;
        await copyText(buildBriefText(), t(DATA.ui.toasts.copied));
        return;
      }
    });

    // Live input listeners
    document.addEventListener("input", (e) => {
      if (e.target.id === "portfolio-search") {
        state.searchQuery = e.target.value;
        renderPortfolioCards();
        const clearBtn = document.getElementById("clear-filters-btn");
        if (clearBtn) {
          clearBtn.hidden = !(state.filterCat !== "all" || state.filterTool || state.searchQuery.trim());
        }
        return;
      }
      if (e.target.id === "cmd-input") {
        state.cmd.query = e.target.value;
        state.cmd.selectedIndex = 0;
        renderCommandResults();
        return;
      }
      if (e.target.closest("#quote-form")) {
        updateBriefPreview();
        return;
      }
    });

    document.addEventListener("change", (e) => {
      if (e.target.id === "q-dept") {
        // Auto-suggest matching service checkbox if none selected yet
        const dept = e.target.value;
        const checked = document.querySelectorAll('input[name="quote-service"]:checked');
        if (checked.length === 0) {
          const map = { hardware: ["hardware"], web: ["web"], media: ["video", "graphic"], hybrid: ["web", "graphic"] };
          const targets = map[dept] || [];
          document.querySelectorAll('input[name="quote-service"]').forEach(cb => {
            cb.checked = targets.includes(cb.value);
          });
        }
        updateBriefPreview();
        return;
      }
      if (e.target.closest("#quote-form")) {
        updateBriefPreview();
        return;
      }
      if (e.target.id === "avatar-upload-input") {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          state.avatarOverride = String(reader.result || "");
          safeSet(STORAGE_KEYS.avatar, state.avatarOverride);
          renderHero();
          showToast(t(DATA.ui.toasts.avatarSaved));
        };
        reader.readAsDataURL(file);
      }
    });

    // Touch swipe on Lightbox
    const lbStage = document.getElementById("lightbox-stage");
    lbStage?.addEventListener("touchstart", e => {
      if (e.changedTouches?.[0]) state.lightbox.touchStartX = e.changedTouches[0].clientX;
    }, { passive: true });
    lbStage?.addEventListener("touchend", e => {
      if (!e.changedTouches?.[0] || state.lightbox.zoomed) return;
      const dx = e.changedTouches[0].clientX - state.lightbox.touchStartX;
      if (Math.abs(dx) > 45) {
        const isRtl = document.documentElement.dir === "rtl";
        stepLightbox(dx > 0 ? (isRtl ? 1 : -1) : (isRtl ? -1 : 1));
      }
    }, { passive: true });

    // Keyboard shortcuts (Ctrl+K / Cmd+K, Lightbox arrows, Escape)
    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (state.cmd.open) closeCommandPalette();
        else openCommandPalette();
        return;
      }
      if (state.cmd.open) {
        if (e.key === "Escape") { closeCommandPalette(); return; }
        if (e.key === "ArrowDown") {
          e.preventDefault();
          state.cmd.selectedIndex = (state.cmd.selectedIndex + 1) % Math.max(1, currentCmdMatches.length);
          renderCommandResults();
          return;
        }
        if (e.key === "ArrowUp") {
          e.preventDefault();
          state.cmd.selectedIndex = (state.cmd.selectedIndex - 1 + Math.max(1, currentCmdMatches.length)) % Math.max(1, currentCmdMatches.length);
          renderCommandResults();
          return;
        }
        if (e.key === "Enter" && currentCmdMatches[state.cmd.selectedIndex]) {
          e.preventDefault();
          currentCmdMatches[state.cmd.selectedIndex].run();
          return;
        }
      }
      if (state.lightbox.open) {
        if (e.key === "Escape") closeLightbox();
        else if (e.key === "ArrowRight") stepLightbox(document.documentElement.dir === "rtl" ? -1 : 1);
        else if (e.key === "ArrowLeft") stepLightbox(document.documentElement.dir === "rtl" ? 1 : -1);
        return;
      }
      if (e.key === "Escape") {
        closeModal("project-modal");
        closeModal("vcard-modal");
        setDrawer(false);
        if (state.pitchMode) togglePitchMode(false);
      }
      if ((e.key === "Enter" || e.key === " ") && document.activeElement?.id === "avatar-trigger") {
        e.preventDefault();
        document.getElementById("avatar-upload-input")?.click();
      }
    });

    window.addEventListener("hashchange", checkHashRoute);
  }

  /* ---------------- JSON Data Loading & Boot ---------------- */
  async function loadPortfolioData() {
    const params = new URLSearchParams(window.location.search);
    const previewMode = params.get("preview") === "1";
    try {
      const response = await fetch(`./assets/data/portfolio-data.json?v=${Date.now()}`, { cache: "no-store" });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      DATA = await response.json();
    } catch (error) {
      console.warn("Could not load portfolio-data.json; using the legacy offline fallback.", error);
    }
    if (previewMode) {
      const rawDraft = safeGet(STORAGE_KEYS.dataDraft);
      if (rawDraft) {
        try { DATA = JSON.parse(rawDraft); }
        catch (error) { console.error("Invalid local portfolio draft.", error); }
      }
      const banner = document.getElementById("draft-preview-banner");
      if (banner) {
        banner.hidden = false;
        const label = document.getElementById("draft-preview-label");
        const exit = document.getElementById("exit-draft-preview");
        if (state.lang === "en") {
          if (label) label.textContent = "Draft preview is active. These changes have not been published yet.";
          if (exit) exit.textContent = "Exit preview";
        }
      }
    }
    if (!DATA || !Object.keys(DATA).length) {
      document.body.innerHTML = '<main style="padding:3rem;font:16px sans-serif">Portfolio data could not be loaded. Check assets/data/portfolio-data.json.</main>';
      return false;
    }
    return true;
  }

  async function boot() {
    const loaded = await loadPortfolioData();
    if (!loaded) return;
    // Catch image errors on every static or dynamically-created image, including those
    // that do not explicitly carry an inline onerror handler.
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
