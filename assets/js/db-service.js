/**
 * =========================================================================
 * VectorLine Studio — Unified Cloud Database, Auth, Storage & Shared UI
 * =========================================================================
 * - Integrates Supabase (PostgreSQL PostgREST + GoTrue Auth + Storage)
 *   via pure fetch (zero external SDK dependency, fast & resilient).
 * - Automatically falls back to `./assets/data/site-data.json` when
 *   Supabase is unconfigured, offline, or unreachable.
 */
(function () {
  "use strict";

  const CFG = window.VECTORLINE_CONFIG || {};
  const KEYS = {
    session: "vl_supabase_session",
    draft: "vl_studio_draft_data",
    draftActive: "vl_studio_draft_active",
    githubCfg: "vl_github_sync_config",
    lang: "vl_lang",
    theme: "vl_theme"
  };

  /* ---------------- Safe Storage ---------------- */
  function safeGet(k) {
    try { return localStorage.getItem(k); } catch { return null; }
  }
  function safeSet(k, v) {
    try { localStorage.setItem(k, v); } catch { /* ignore */ }
  }
  function safeRemove(k) {
    try { localStorage.removeItem(k); } catch { /* ignore */ }
  }
  function loadJson(k, fallback) {
    try {
      const raw = safeGet(k);
      return raw ? JSON.parse(raw) : fallback;
    } catch { return fallback; }
  }

  /* ---------------- Supabase Config Detection ---------------- */
  function getSupabaseConfig() {
    const url = String(CFG.SUPABASE_URL || "").trim().replace(/\/+$/, "");
    const key = String(CFG.SUPABASE_ANON_KEY || "").trim();
    const bucket = String(CFG.STORAGE_BUCKET || "studio-media").trim();
    const enabled = Boolean(url && key && !CFG.FORCE_LOCAL_JSON && /^https?:\/\//i.test(url));
    return { url, key, bucket, enabled };
  }

  function isSupabaseConfigured() {
    return getSupabaseConfig().enabled;
  }

  /* ---------------- Session Management (GoTrue Auth) ---------------- */
  function saveSession(session) {
    if (!session || !session.access_token) {
      safeRemove(KEYS.session);
      return null;
    }
    const expiresAt = session.expires_at
      ? Number(session.expires_at)
      : Math.floor(Date.now() / 1000) + Number(session.expires_in || 3600);
    const normalized = { ...session, expires_at: expiresAt };
    safeSet(KEYS.session, JSON.stringify(normalized));
    return normalized;
  }

  async function refreshSessionIfNeeded(session) {
    if (!session || !session.access_token) return null;
    const now = Math.floor(Date.now() / 1000);
    if (session.expires_at && session.expires_at - now > 90) return session;
    if (!session.refresh_token) return session;
    const sb = getSupabaseConfig();
    if (!sb.enabled) return null;
    try {
      const res = await fetch(`${sb.url}/auth/v1/token?grant_type=refresh_token`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: sb.key
        },
        body: JSON.stringify({ refresh_token: session.refresh_token })
      });
      if (!res.ok) {
        saveSession(null);
        return null;
      }
      const next = await res.json();
      return saveSession(next);
    } catch {
      return session;
    }
  }

  async function getSession() {
    const raw = loadJson(KEYS.session, null);
    if (!raw) return null;
    return refreshSessionIfNeeded(raw);
  }

  async function sbFetch(path, options = {}) {
    const sb = getSupabaseConfig();
    if (!sb.enabled) throw new Error("Supabase is not configured.");
    const session = options.skipAuth ? null : await getSession();
    const headers = {
      apikey: sb.key,
      "Content-Type": "application/json",
      ...(options.headers || {})
    };
    if (options.bearer) {
      headers.Authorization = `Bearer ${options.bearer}`;
    } else if (session && session.access_token) {
      headers.Authorization = `Bearer ${session.access_token}`;
    } else {
      headers.Authorization = `Bearer ${sb.key}`;
    }
    const res = await fetch(`${sb.url}${path}`, {
      ...options,
      headers
    });
    if (!res.ok) {
      let detail = `HTTP ${res.status}`;
      try {
        const err = await res.json();
        detail = err.msg || err.message || err.error_description || err.error || detail;
      } catch { /* ignore */ }
      throw new Error(detail);
    }
    if (res.status === 204) return null;
    const text = await res.text();
    return text ? JSON.parse(text) : null;
  }

  async function signIn(email, password) {
    const sb = getSupabaseConfig();
    if (!sb.enabled) throw new Error("Supabase is not configured in assets/js/config.js.");
    const data = await sbFetch("/auth/v1/token?grant_type=password", {
      method: "POST",
      skipAuth: true,
      body: JSON.stringify({ email: String(email || "").trim(), password: String(password || "") })
    });
    const session = saveSession(data);
    if (!session) throw new Error("Invalid authentication response.");
    return session;
  }

  async function signOut() {
    const sb = getSupabaseConfig();
    const session = await getSession();
    if (sb.enabled && session && session.access_token) {
      try {
        await sbFetch("/auth/v1/logout", { method: "POST" });
      } catch { /* ignore network errors on logout */ }
    }
    saveSession(null);
  }

  async function signUpMemberAccount(email, password, metadata = {}) {
    const sb = getSupabaseConfig();
    if (!sb.enabled) throw new Error("Supabase is not configured.");
    // Call /auth/v1/signup without overwriting current Super Admin session
    const res = await fetch(`${sb.url}/auth/v1/signup`, {
      method: "POST",
      headers: {
        apikey: sb.key,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        email: String(email || "").trim(),
        password: String(password || ""),
        data: metadata
      })
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(body.msg || body.message || body.error_description || `HTTP ${res.status}`);
    }
    // Depending on Supabase email confirm setting, user id may be at body.user.id or body.id
    const userId = body?.user?.id || body?.id || null;
    const needsConfirm = !body?.session;
    return { userId, email: body?.user?.email || body?.email || email, needsConfirm, raw: body };
  }

  /* ---------------- Data Normalization Helpers ---------------- */
  function normalizeData(raw) {
    const src = raw && typeof raw === "object" ? raw : {};
    return {
      schema_version: src.schema_version || "2.0.0",
      studio_settings: src.studio_settings || {},
      studio_projects: Array.isArray(src.studio_projects) ? [...src.studio_projects] : [],
      members: Array.isArray(src.members) ? [...src.members] : []
    };
  }

  function sortByOrder(list, fallbackKey = "id") {
    return [...(list || [])].sort((a, b) => {
      const ao = Number.isFinite(Number(a.sort_order)) ? Number(a.sort_order) : 999;
      const bo = Number.isFinite(Number(b.sort_order)) ? Number(b.sort_order) : 999;
      if (ao !== bo) return ao - bo;
      return String(a[fallbackKey] || "").localeCompare(String(b[fallbackKey] || ""));
    });
  }

  /* ---------------- Public Loaders ---------------- */
  async function loadLocalJson() {
    const jsonPath = CFG.FALLBACK_JSON_PATH || "./assets/data/site-data.json";
    const res = await fetch(`${jsonPath}?v=${Date.now()}`, { cache: "no-store" });
    if (!res.ok) throw new Error(`Failed to load ${jsonPath} (HTTP ${res.status})`);
    return normalizeData(await res.json());
  }

  async function loadFromSupabase(options = {}) {
    const includePrivateMembers = Boolean(options.includePrivateMembers);
    const memberFilter = includePrivateMembers ? "" : "&is_public=eq.true";
    const [settingsRows, projectRows, memberRows] = await Promise.all([
      sbFetch("/rest/v1/studio_settings?id=eq.main&select=*", { skipAuth: !includePrivateMembers }),
      sbFetch("/rest/v1/studio_projects?select=*&order=sort_order.asc,updated_at.desc", { skipAuth: !includePrivateMembers }),
      sbFetch(`/rest/v1/members?select=*${memberFilter}&order=sort_order.asc,slug.asc`, { skipAuth: !includePrivateMembers })
    ]);
    const studio_settings = Array.isArray(settingsRows) && settingsRows[0] ? settingsRows[0] : null;
    if (!studio_settings) {
      throw new Error("Supabase tables exist but studio_settings ('main') is empty. Seed data from Control Room.");
    }
    return normalizeData({
      schema_version: "2.0.0",
      studio_settings,
      studio_projects: Array.isArray(projectRows) ? projectRows : [],
      members: Array.isArray(memberRows) ? memberRows : []
    });
  }

  function isLiveDraftEnabled() {
    const params = new URLSearchParams(window.location.search);
    return params.get("preview") === "1" || safeGet(KEYS.draftActive) === "1";
  }

  function saveLiveDraft(dataObj, activate = true) {
    safeSet(KEYS.draft, JSON.stringify(normalizeData(dataObj)));
    if (activate) safeSet(KEYS.draftActive, "1");
  }

  function disableLiveDraftPreview() {
    safeRemove(KEYS.draftActive);
  }

  function clearLiveDraft() {
    safeRemove(KEYS.draft);
    safeRemove(KEYS.draftActive);
  }

  /* ---------------- Direct GitHub Repository Sync (Contents API) ---------------- */
  function getGithubConfig() {
    const saved = loadJson(KEYS.githubCfg, null) || {};
    return {
      owner: String(saved.owner || "vectorline-studio").trim(),
      repo: String(saved.repo || "vectorline-studio.github.io").trim(),
      branch: String(saved.branch || "main").trim(),
      dataPath: String(saved.dataPath || "assets/data/site-data.json").trim().replace(/^\/+/, ""),
      token: String(saved.token || "").trim()
    };
  }

  function saveGithubConfig(cfg) {
    safeSet(KEYS.githubCfg, JSON.stringify({
      owner: String(cfg.owner || "vectorline-studio").trim(),
      repo: String(cfg.repo || "vectorline-studio.github.io").trim(),
      branch: String(cfg.branch || "main").trim(),
      dataPath: String(cfg.dataPath || "assets/data/site-data.json").trim().replace(/^\/+/, ""),
      token: String(cfg.token || "").trim()
    }));
  }

  function githubHeaders(token) {
    return {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token}`,
      "X-GitHub-Api-Version": "2022-11-28",
      "Content-Type": "application/json"
    };
  }

  function utf8ToBase64(str) {
    const bytes = new TextEncoder().encode(str);
    let binary = "";
    for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
    return btoa(binary);
  }

  function fileToBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const res = String(reader.result || "");
        resolve(res.includes(",") ? res.split(",")[1] : res);
      };
      reader.onerror = () => reject(new Error("Could not read file."));
      reader.readAsDataURL(file);
    });
  }

  async function githubPutBase64(cfg, filePath, contentBase64, commitMessage) {
    if (!cfg || !cfg.token) throw new Error("GitHub Personal Access Token (PAT) is required.");
    const cleanPath = String(filePath || "").trim().replace(/^\/+/, "");
    const encodedPath = cleanPath.split("/").map(encodeURIComponent).join("/");
    const getUrl = `https://api.github.com/repos/${encodeURIComponent(cfg.owner)}/${encodeURIComponent(cfg.repo)}/contents/${encodedPath}?ref=${encodeURIComponent(cfg.branch)}`;
    let sha = null;
    const checkRes = await fetch(getUrl, { headers: githubHeaders(cfg.token) });
    if (checkRes.ok) {
      const existing = await checkRes.json().catch(() => ({}));
      sha = existing.sha || null;
    } else if (checkRes.status !== 404) {
      const err = await checkRes.json().catch(() => ({}));
      throw new Error(err.message || `GitHub GET HTTP ${checkRes.status}`);
    }
    const putUrl = `https://api.github.com/repos/${encodeURIComponent(cfg.owner)}/${encodeURIComponent(cfg.repo)}/contents/${encodedPath}`;
    const body = { message: commitMessage, content: contentBase64, branch: cfg.branch };
    if (sha) body.sha = sha;
    const putRes = await fetch(putUrl, {
      method: "PUT",
      headers: githubHeaders(cfg.token),
      body: JSON.stringify(body)
    });
    const out = await putRes.json().catch(() => ({}));
    if (!putRes.ok) throw new Error(out.message || `GitHub PUT HTTP ${putRes.status}`);
    return out;
  }

  async function publishDataToGithub(fullData, commitMessage = "Update site-data.json via VectorLine Control Room") {
    const cfg = getGithubConfig();
    const jsonStr = JSON.stringify(normalizeData(fullData), null, 2) + "\n";
    return githubPutBase64(cfg, cfg.dataPath, utf8ToBase64(jsonStr), commitMessage);
  }

  async function uploadMediaToGithub(file, repoPath, commitMessage) {
    const cfg = getGithubConfig();
    const b64 = await fileToBase64(file);
    await githubPutBase64(cfg, repoPath, b64, commitMessage || `Upload ${repoPath} via VectorLine Control Room`);
    return repoPath;
  }

  async function loadPlatformData(options = {}) {
    const wantDraft = options.previewDraft ?? isLiveDraftEnabled();
    let data = null;
    let source = "local_json";
    let errorMessage = "";

    // Priority Tier 1: Active Local Draft (vl_studio_draft_data) when Live Draft Mode is enabled
    if (wantDraft) {
      const draft = loadJson(KEYS.draft, null);
      if (draft && draft.studio_settings) {
        data = normalizeData(draft);
        source = "local_draft";
      }
    }

    // Priority Tier 2: Supabase Cloud Database (when configured)
    if (!data && isSupabaseConfigured()) {
      try {
        data = await loadFromSupabase({ includePrivateMembers: Boolean(options.includePrivateMembers) });
        source = "supabase";
      } catch (err) {
        errorMessage = err?.message || "Supabase unreachable";
        console.warn("[VectorLine DB] Falling back to static site-data.json:", errorMessage);
      }
    }

    // Priority Tier 3: Static Fallback JSON with cache-busting
    if (!data) {
      try {
        data = await loadLocalJson();
        source = "local_json";
      } catch (err) {
        errorMessage = err?.message || "Local JSON unavailable";
        console.error("[VectorLine DB] Could not load site-data.json:", err);
      }
    }

    if (data) {
      data.studio_projects = sortByOrder(data.studio_projects, "id");
      data.members = sortByOrder(data.members, "slug");
    }

    return { data, source, errorMessage };
  }

  /* ---------------- Member & Project Selectors ---------------- */
  function getPublicMembers(data) {
    return sortByOrder((data?.members || []).filter(m => m && m.is_public !== false), "slug");
  }

  function getStudioTeamMembers(data) {
    return sortByOrder(
      (data?.members || []).filter(m => m && m.is_public !== false && m.show_on_studio_team !== false),
      "slug"
    );
  }

  function getMemberBySlug(slug, data, allowPrivate = false) {
    const cleanSlug = String(slug || CFG.DEFAULT_MEMBER_SLUG || "sajjadi").trim().toLowerCase();
    const list = data?.members || [];
    const found = list.find(m => String(m.slug || "").toLowerCase() === cleanSlug);
    if (!found) return null;
    if (!allowPrivate && found.is_public === false) return null;
    return found;
  }

  function getProjectsForMember(slug, data) {
    const cleanSlug = String(slug || "").trim().toLowerCase();
    const studioLinked = (data?.studio_projects || []).filter(
      p => String(p.owner_member_slug || "").toLowerCase() === cleanSlug
    );
    const member = (data?.members || []).find(m => String(m.slug || "").toLowerCase() === cleanSlug);
    const personal = Array.isArray(member?.personal_projects) ? member.personal_projects : [];
    const seen = new Set();
    return [...studioLinked, ...personal].filter(p => {
      if (!p || !p.id) return false;
      if (seen.has(p.id)) return false;
      seen.add(p.id);
      return true;
    });
  }

  /* ---------------- Authenticated CRUD Operations ---------------- */
  async function getCurrentMemberProfile() {
    const session = await getSession();
    const uid = session?.user?.id;
    if (!uid) return null;
    const rows = await sbFetch(`/rest/v1/members?user_id=eq.${encodeURIComponent(uid)}&select=*&limit=1`);
    return Array.isArray(rows) && rows[0] ? rows[0] : null;
  }

  async function saveStudioSettings(settingsObj) {
    const payload = { ...settingsObj, id: "main" };
    delete payload.updated_at;
    return sbFetch("/rest/v1/studio_settings?on_conflict=id", {
      method: "POST",
      headers: { Prefer: "resolution=merge-duplicates,return=representation" },
      body: JSON.stringify(payload)
    });
  }

  async function upsertProject(projectObj) {
    const payload = { ...projectObj };
    delete payload.updated_at;
    return sbFetch("/rest/v1/studio_projects?on_conflict=id", {
      method: "POST",
      headers: { Prefer: "resolution=merge-duplicates,return=representation" },
      body: JSON.stringify(payload)
    });
  }

  async function deleteProject(id) {
    return sbFetch(`/rest/v1/studio_projects?id=eq.${encodeURIComponent(id)}`, {
      method: "DELETE"
    });
  }

  async function upsertMember(memberObj) {
    const payload = { ...memberObj };
    delete payload.updated_at;
    return sbFetch("/rest/v1/members?on_conflict=slug", {
      method: "POST",
      headers: { Prefer: "resolution=merge-duplicates,return=representation" },
      body: JSON.stringify(payload)
    });
  }

  async function deleteMember(slug) {
    return sbFetch(`/rest/v1/members?slug=eq.${encodeURIComponent(slug)}`, {
      method: "DELETE"
    });
  }

  async function seedAllToSupabase(fullData) {
    const norm = normalizeData(fullData);
    // Preserve any existing user_id bindings when pushing seed members
    const existing = await sbFetch("/rest/v1/members?select=slug,user_id,role_type").catch(() => []);
    const userMap = new Map();
    if (Array.isArray(existing)) {
      existing.forEach(r => userMap.set(r.slug, r));
    }

    await saveStudioSettings(norm.studio_settings);

    for (const m of norm.members) {
      const ex = userMap.get(m.slug);
      await upsertMember({
        ...m,
        user_id: m.user_id || ex?.user_id || null,
        role_type: ex?.role_type || m.role_type || "member"
      });
    }

    for (const p of norm.studio_projects) {
      await upsertProject(p);
    }

    return true;
  }

  /* ---------------- Storage Upload ---------------- */
  async function uploadMediaFile(file, storagePath) {
    const sb = getSupabaseConfig();
    if (!sb.enabled) throw new Error("Supabase Storage requires SUPABASE_URL & SUPABASE_ANON_KEY.");
    const session = await getSession();
    if (!session || !session.access_token) throw new Error("Authentication required for uploads.");
    const cleanPath = String(storagePath || "")
      .replace(/^\/+/, "")
      .replace(/\.\./g, "")
      .replace(/\s+/g, "-");
    const res = await fetch(`${sb.url}/storage/v1/object/${encodeURIComponent(sb.bucket)}/${cleanPath}`, {
      method: "POST",
      headers: {
        apikey: sb.key,
        Authorization: `Bearer ${session.access_token}`,
        "x-upsert": "true",
        "Content-Type": file.type || "application/octet-stream"
      },
      body: file
    });
    if (!res.ok) {
      const txt = await res.text().catch(() => "");
      throw new Error(`Upload failed (HTTP ${res.status}): ${txt}`);
    }
    return `${sb.url}/storage/v1/object/public/${encodeURIComponent(sb.bucket)}/${cleanPath}`;
  }

  /* ---------------- Global Zero-Broken-Image Fallback ---------------- */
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

  /* ---------------- Shared UI Helpers ---------------- */
  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function t(obj, lang = "fa") {
    if (obj == null) return "";
    if (typeof obj === "string") return obj;
    return obj[lang] ?? obj.fa ?? obj.en ?? "";
  }

  function toFaDigits(num) {
    return String(num).replace(/\d/g, d => "۰۱۲۳۴۵۶۷۸۹"[d]);
  }

  function fmtCount(num, lang = "fa") {
    return lang === "fa" ? toFaDigits(num) : String(num);
  }

  function smartImgAttrs(primary, fallbacks = []) {
    const chain = [primary, ...fallbacks].map(s => String(s || "").trim()).filter(Boolean);
    const first = chain.shift() || LAST_RESORT_IMAGE;
    return `src="${esc(first)}" data-fallbacks="${esc(chain.join("|"))}" onerror="window.__handleImgError(this)"`;
  }

  function slugify(input) {
    return String(input || "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60);
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
      throw new Error("fallback");
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      return ok;
    }
  }

  function downloadTextFile(filename, content, mime = "application/json;charset=utf-8") {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  /* ---------------- Smart Video Embedder ---------------- */
  function parseVideoEmbed(rawUrl) {
    if (!rawUrl || typeof rawUrl !== "string") return null;
    const url = rawUrl.trim();
    if (!url) return null;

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

    if (/\.(mp4|webm)(?:[?#].*)?$/i.test(url)) {
      return { type: "video", provider: "Video", src: url };
    }
    return null;
  }

  function renderVideoEmbedCard(v, lang = "fa") {
    const parsed = parseVideoEmbed(v && v.url);
    if (!parsed) return "";
    const title = t(v.title, lang) || parsed.provider;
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

  /* ---------------- Offline Pure-JS QR Code SVG Generator ---------------- */
  function generateQrSvg(text) {
    const fallbackUrl = CFG.SITE_URL || "https://vectorline-studio.github.io/";
    const bytes = Array.from(new TextEncoder().encode(text || fallbackUrl));
    const versions = [
      { v: 1, size: 21, total: 26, data: 19, ecc: 7, align: [] },
      { v: 2, size: 25, total: 44, data: 34, ecc: 10, align: [18] },
      { v: 3, size: 29, total: 70, data: 55, ecc: 15, align: [22] },
      { v: 4, size: 33, total: 100, data: 80, ecc: 20, align: [26] },
      { v: 5, size: 37, total: 134, data: 108, ecc: 26, align: [30] }
    ];
    const ver = versions.find(x => bytes.length + 2 <= x.data) || versions[versions.length - 1];
    const payload = bytes.slice(0, ver.data - 2);
    const size = ver.size;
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
    for (let i = 0; i < 9; i++) {
      if (!func[8][i]) func[8][i] = true;
      if (!func[i][8]) func[i][8] = true;
    }
    for (let i = 0; i < 8; i++) {
      func[8][size - 1 - i] = true;
      func[size - 1 - i][8] = true;
    }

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
            mod[r][c] = ((r + c) % 2 === 0) ? (bit ^ 1) : bit;
          }
        }
      }
      dirUp = !dirUp;
    }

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

  /* ---------------- Shared Crisp SVG Icon Library ---------------- */
  const ICONS = {
    sun: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`,
    moon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`,
    cpu: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"/></svg>`,
    code: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/><line x1="14" y1="4" x2="10" y2="20"/></svg>`,
    film: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="2.18"/><line x1="7" y1="2" x2="7" y2="22"/><line x1="17" y1="2" x2="17" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/><line x1="2" y1="7" x2="7" y2="7"/><line x1="2" y1="17" x2="7" y2="17"/><line x1="17" y1="17" x2="22" y2="17"/><line x1="17" y1="7" x2="22" y2="7"/></svg>`,
    file: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`,
    check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
    arrow: `<svg class="rtl-flip" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>`,
    arrowBack: `<svg class="rtl-flip" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>`,
    external: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>`,
    pin: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>`,
    download: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
    printer: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>`,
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
    users: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
    eye: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`,
    monitor: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>`,
    globe: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`,
    lock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,
    logout: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>`
  };

  /* ---------------- Executive A4 Resume Builder & Plain-Text Summary ---------------- */
  function buildPrintResumeHtml(member, lang = "fa", projects = [], studioName = "VectorLine Studio") {
    if (!member) return "";
    const isFa = lang === "fa";
    const c = member.contact || {};
    const lvls = {
      advanced: isFa ? "پیشرفته" : "Advanced",
      intermediate: isFa ? "متوسط" : "Intermediate",
      familiar: isFa ? "آشنا" : "Familiar"
    };

    const tlHtml = (member.timeline || []).map(it => `
      <div class="pr-item">
        <div class="pr-item-head">
          <span class="pr-item-title">${esc(t(it.title, lang))}${it.org ? ` — ${esc(t(it.org, lang))}` : ""}</span>
          <span class="pr-item-date">${esc(t(it.date, lang))}</span>
        </div>
        <ul class="pr-bullets">
          ${(it.bullets?.[lang] || it.bullets?.fa || []).map(b => `<li>${esc(b)}</li>`).join("")}
        </ul>
      </div>
    `).join("");

    const skillsHtml = (member.skills || []).map(g => `
      <div class="pr-skill-row">
        <strong>${esc(t(g.title, lang))}:</strong>
        ${(g.items || []).map(it => `${esc(it.name)} (${esc(lvls[it.level] || it.level)})`).join(" • ")}
      </div>
    `).join("");

    const certsHtml = (member.certifications || []).map(ct => `
      <div class="pr-item">
        <div class="pr-item-title">${esc(t(ct.title, lang))} ${ct.code ? `<span style="font-weight:500;color:#0891B2">[${esc(ct.code)}]</span>` : ""}</div>
        <div class="pr-item-sub">${esc(t(ct.issuer, lang))}</div>
      </div>
    `).join("");

    const projHtml = (projects || []).slice(0, 6).map(pr => `
      <div class="pr-item">
        <div class="pr-item-head">
          <span class="pr-item-title">${esc(t(pr.title, lang))}</span>
          <span class="pr-item-date">${esc(t(pr.year, lang))}</span>
        </div>
        <div style="font-size:8.3pt;color:#334155">${esc(t(pr.summary, lang))}${pr.live_url ? ` — <span class="ltr-isolate">${esc(pr.live_url)}</span>` : ""}</div>
      </div>
    `).join("");

    const contactLines = [
      c.email ? esc(c.email) : "",
      c.phoneDisplay ? esc(c.phoneDisplay) : "",
      c.baleUsername ? `ble.ir/${esc(c.baleUsername)}` : "",
      c.telegramUsername ? `t.me/${esc(c.telegramUsername)}` : "",
      c.github ? esc(c.github.replace(/^https?:\/\//, "")) : "",
      `vectorline-studio.github.io/resume.html?member=${esc(member.slug)}`
    ].filter(Boolean).map(line => `<div>${line}</div>`).join("");

    const tShaped = member.t_shaped_card;
    const tShapedHtml = tShaped ? `
      <section class="pr-section">
        <h2 class="pr-section-title">${esc(t(tShaped.title, lang))}</h2>
        <p class="pr-summary" style="margin-block-end:4px">${esc(t(tShaped.summary, lang))}</p>
        <div class="pr-skills-grid">
          ${(tShaped.pillars || []).map(pl => `<div class="pr-skill-row"><strong>${esc(t(pl.title, lang))}:</strong> ${esc(t(pl.desc, lang))}</div>`).join("")}
        </div>
      </section>
    ` : "";

    return `
      <header class="pr-header">
        <div>
          <div class="pr-name">${esc(t(member.name, lang))}</div>
          <div class="pr-headline">${esc(t(member.headline, lang))}</div>
          <div class="pr-location">${esc(t(member.location, lang))}</div>
        </div>
        <div class="pr-contacts">${contactLines}</div>
      </header>

      <section class="pr-section">
        <h2 class="pr-section-title">${isFa ? "خلاصه اجرایی" : "Executive Summary"}</h2>
        <p class="pr-summary">${esc(t(member.bio, lang))}</p>
      </section>

      ${tShapedHtml}

      ${tlHtml ? `<section class="pr-section">
        <h2 class="pr-section-title">${isFa ? "تحصیلات و سوابق شغلی / اجرایی" : "Education & Experience"}</h2>
        ${tlHtml}
      </section>` : ""}

      ${skillsHtml ? `<section class="pr-section">
        <h2 class="pr-section-title">${isFa ? "مهارت‌های تخصصی و ابزارها" : "Technical Skills & Tools"}</h2>
        <div class="pr-skills-grid">${skillsHtml}</div>
      </section>` : ""}

      ${certsHtml ? `<section class="pr-section">
        <h2 class="pr-section-title">${isFa ? "گواهی‌نامه‌ها و دستاوردهای علمی" : "Certifications & Honors"}</h2>
        ${certsHtml}
      </section>` : ""}

      ${projHtml ? `<section class="pr-section">
        <h2 class="pr-section-title">${isFa ? "پروژه‌های منتخب" : "Selected Projects"}</h2>
        <div class="pr-two-col">${projHtml}</div>
      </section>` : ""}

      <footer class="pr-footer">
        <span>${esc(studioName)} — ${esc(t(member.name, lang))}</span>
        <span>vectorline-studio.github.io/resume.html?member=${esc(member.slug)}</span>
      </footer>
    `;
  }

  function buildExecutiveSummaryText(member, lang = "fa", projects = []) {
    if (!member) return "";
    const isFa = lang === "fa";
    const c = member.contact || {};
    const resumeUrl = `${(CFG.SITE_URL || "https://vectorline-studio.github.io/").replace(/\/+$/, "")}/resume.html?member=${encodeURIComponent(member.slug)}`;
    const topSkills = (member.skills || [])
      .map(g => `${t(g.title, lang)}: ${(g.items || []).slice(0, 5).map(i => i.name).join(", ")}`)
      .join("\n• ");
    const topExp = (member.timeline || []).slice(0, 3)
      .map(it => `${t(it.title, lang)} — ${t(it.org, lang)} (${t(it.date, lang)})`)
      .join("\n• ");
    const topProj = (projects || []).slice(0, 3)
      .map(p => `${t(p.title, lang)} (${t(p.year, lang)})`)
      .join("\n• ");

    if (isFa) {
      return [
        `خلاصه رزومه — ${t(member.name, "fa")}`,
        t(member.headline, "fa"),
        "────────────────────────",
        t(member.bio, "fa"),
        "",
        topExp ? `سوابق کلیدی:\n• ${topExp}` : "",
        topSkills ? `\nمهارت‌های اصلی:\n• ${topSkills}` : "",
        topProj ? `\nپروژه‌های منتخب:\n• ${topProj}` : "",
        "",
        `لینک مستقیم رزومه کامل: ${resumeUrl}`,
        c.baleUsername ? `بله: https://ble.ir/${c.baleUsername}` : "",
        c.telegramUsername ? `تلگرام: https://t.me/${c.telegramUsername}` : "",
        c.email ? `ایمیل: ${c.email}` : ""
      ].filter(Boolean).join("\n");
    }
    return [
      `Executive Resume Summary — ${t(member.name, "en")}`,
      t(member.headline, "en"),
      "────────────────────────",
      t(member.bio, "en"),
      "",
      topExp ? `Key Experience:\n• ${topExp}` : "",
      topSkills ? `\nCore Skills:\n• ${topSkills}` : "",
      topProj ? `\nSelected Projects:\n• ${topProj}` : "",
      "",
      `Full Interactive Resume: ${resumeUrl}`,
      c.email ? `Email: ${c.email}` : "",
      c.telegramUsername ? `Telegram: https://t.me/${c.telegramUsername}` : "",
      c.baleUsername ? `Bale: https://ble.ir/${c.baleUsername}` : ""
    ].filter(Boolean).join("\n");
  }

  /* ---------------- Exports ---------------- */
  window.VectorLineDB = {
    KEYS,
    safeGet,
    safeSet,
    safeRemove,
    loadJson,
    isSupabaseConfigured,
    getSupabaseConfig,
    getSession,
    signIn,
    signOut,
    signUpMemberAccount,
    loadPlatformData,
    getPublicMembers,
    getStudioTeamMembers,
    getMemberBySlug,
    getProjectsForMember,
    getCurrentMemberProfile,
    saveStudioSettings,
    upsertProject,
    deleteProject,
    upsertMember,
    deleteMember,
    seedAllToSupabase,
    uploadMediaFile,
    isLiveDraftEnabled,
    saveLiveDraft,
    disableLiveDraftPreview,
    clearLiveDraft,
    getGithubConfig,
    saveGithubConfig,
    publishDataToGithub,
    uploadMediaToGithub,
    normalizeData
  };

  window.VectorLineUI = {
    ICONS,
    LAST_RESORT_IMAGE,
    esc,
    t,
    toFaDigits,
    fmtCount,
    smartImgAttrs,
    slugify,
    copyText,
    downloadTextFile,
    parseVideoEmbed,
    renderVideoEmbedCard,
    generateQrSvg,
    buildPrintResumeHtml,
    buildExecutiveSummaryText
  };
})();
