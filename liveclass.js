/* Smart Results · 🎥 Live class (simple version)
   Students: their invited classes + practice sessions (level → unit → create; more options folded away).
   Teacher: 3 tabs — Classes (list + "New class"), Student sessions (join as teacher, allow Leo), Test room.
   Storage: invitations live in each invited student's roster/{uid}.liveclasses (teacher already writes
   roster docs; each student reads their own). The token server checks invitations and levels. */
(function () {
  const esc = t => String(t == null ? "" : t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const LV = ["A1", "A2", "B1", "B2", "C1", "C2"];
  const LEO = { call: "🤖 Leo if needed · Leo si se necesita", auto: "🤖 Leo from the start · Leo desde el inicio", off: "🚫 No Leo · Sin Leo" };
  const EARLY = 15 * 60e3, LATE = 30 * 60e3;
  const $ = id => document.getElementById(id);
  const FB = () => window.TD_FB;
  const lvl = () => LV.includes(window.TD_LEVEL) ? window.TD_LEVEL : "";
  function remember() { try { const id = curView(); if (id && id !== "liveclass") localStorage.setItem("td-last-view", id); } catch (e) { } }
  const fmt = t => new Date(t).toLocaleString([], { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  const endOf = c => c.at + (c.dur || 60) * 60e3;
  function status(c, now = Date.now(), early = EARLY) {
    if (now < c.at - early) { const m = Math.round((c.at - now) / 60e3); return { open: false, txt: m < 90 ? `Starts in ${m} min · Empieza en ${m} min` : "Upcoming · Próxima" }; }
    if (now <= endOf(c) + LATE) return { open: true, txt: now < c.at ? "Open · Abierta" : "🔴 Live · En vivo" };
    return { open: false, txt: "Ended · Terminó", ended: true };
  }
  const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  function joinUrl(c) {
    try { localStorage.setItem("td-meet-cls", JSON.stringify(c)); } catch (e) { }
    return "meet/?" + new URLSearchParams({ class: c.id, title: c.title, theme: c.theme || "", level: c.level || "", leo: c.leo || "call", at: String(c.at), dur: String(c.dur || 60), name: window.TD_ME || "", role: window.TD_TEACHER ? "teacher" : "student" }).toString();
  }
  const sessUrl = x => "meet/?" + new URLSearchParams({ code: x.code, title: x.title || "", theme: x.theme || "", name: window.TD_ME || "", role: window.TD_TEACHER ? "teacher" : "student" }).toString();
  const shareText = x => `Join my English practice session · Únete a mi sesión de práctica 🎥\n${x.title || ""}\nCode · Código: ${x.code}\n${new URL("meet/?" + new URLSearchParams({ code: x.code, title: x.title || "", theme: x.theme || "" }), location.href).href}`;
  const recent = () => { try { return (JSON.parse(localStorage.getItem("td-my-sessions") || "[]") || []).filter(x => Date.now() - x.at < 6 * 3600e3); } catch (e) { return []; } };

  const css = document.createElement("style");
  css.textContent = `#v-liveclass a.btn{text-decoration:none;display:inline-flex;align-items:center;gap:6px}
#v-liveclass input:not([type=checkbox]):not([type=radio]),#v-liveclass select,#v-liveclass textarea{font:inherit;border:1.5px solid var(--line);border-radius:10px;padding:8px 10px;background:var(--surface);color:var(--ink);min-height:44px;width:100%;box-sizing:border-box}
#v-liveclass textarea{min-height:96px;resize:vertical}
#v-liveclass input:focus,#v-liveclass select:focus,#v-liveclass textarea:focus{outline:2px solid #1f4e9c;border-color:#1f4e9c}
#v-liveclass input[type=checkbox]{width:18px;height:18px;accent-color:#1f4e9c}
#v-liveclass .lc-wrap{display:grid;gap:12px;max-width:760px}
#v-liveclass .lc-g2{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px}
#v-liveclass .lc-more>summary{cursor:pointer;color:var(--muted);font-weight:600;padding:4px 0}
#v-liveclass .lc-code{font-size:1.5rem;letter-spacing:.25em;font-weight:700;margin:4px 0}
#v-liveclass .lc-hd{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
#v-liveclass .lc-hd h2{margin:0;font-size:1.1rem}
#v-liveclass .lc-who{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:6px 12px;max-height:260px;overflow-y:auto;overflow-x:hidden;padding:6px 0}
#v-liveclass .lc-who label{display:flex;align-items:center;gap:8px;min-width:0;min-height:36px}
#v-liveclass .lc-who .nm{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#v-liveclass .lc-who .lv{flex:none;font-size:12px;color:var(--muted);white-space:nowrap}`;
  document.head.appendChild(css);

  /* ---------------- token server (address in meet/config.js) ---------------- */
  let cfgP = null;
  function cfg() {
    if (window.TD_MEET) return Promise.resolve(window.TD_MEET);
    return cfgP || (cfgP = new Promise(res => { const sc = document.createElement("script"); sc.src = "meet/config.js?t=" + Date.now(); sc.onload = () => res(window.TD_MEET || {}); sc.onerror = () => res({}); document.head.appendChild(sc); }));
  }
  async function api(body) {
    const c = await cfg(); if (!c.tokenUrl) throw new Error("Live sessions are not set up yet. · Las sesiones aún no están configuradas.");
    const idToken = await FB().auth.currentUser.getIdToken();
    const r = await fetch(c.tokenUrl, { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + idToken }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || "Request failed"); return j;
  }

  /* ---------------- course content: units of each level, grammar, unit words ---------------- */
  const ALLL = () => (window.ALL_LESSONS || (typeof LESSONS !== "undefined" ? LESSONS : []));
  const unitsOf = L => ALLL().filter(l => l.level === L);
  function myLevels() {
    if (window.TD_TEACHER) return LV.slice();
    const c = (window.TD_CODES || []).filter(x => LV.includes(x));
    if (c.length) return c;
    return (window.TD_CODES || []).length ? [] : LV.slice(); // no codes at all = every level (dashboard rule)
  }
  const grTitle = l => (l && l.gr && (l.gr.t || (typeof l.gr === "string" ? l.gr : ""))) || "";
  const wordsOf = l => l && l.g ? Object.keys(l.g).slice(0, 12) : [];
  const unitOpts = (L, sel) => `<option value="">💬 Free conversation · Conversación libre</option>` + unitsOf(L).map((x, i) => `<option value="${esc(x.id)}"${x.id === sel ? " selected" : ""}>Unit ${i + 1} · ${esc(x.topic)} — ${esc(x.title)}</option>`).join("");
  function grammarOptions(L, unit) {
    const seen = new Set(), out = [];
    const add = t => { t = String(t || "").trim(); if (t && !seen.has(t)) { seen.add(t); out.push(t); } };
    add(grTitle(unit)); (window.GR_TOPICS || []).filter(g => g.lv === L).forEach(g => add(g.t));
    return out;
  }
  const vocTopics = L => ((window.PICDICT && PICDICT.data && PICDICT.data[L]) || []);
  function grOpts(L, uid, sel) {
    const u = unitsOf(L).find(x => x.id === uid), list = grammarOptions(L, u), pick = sel != null ? sel : grTitle(u);
    return `<option value="">— Any · Cualquiera —</option>` + list.map(t => `<option${t === pick ? " selected" : ""}>${esc(t)}</option>`).join("");
  }
  function vocOpts(L, uid, sel) {
    const u = unitsOf(L).find(x => x.id === uid), pick = sel != null ? sel : (u ? "unit" : "");
    return `<option value="">— Free · Libre —</option>` + (u ? `<option value="unit"${pick === "unit" ? " selected" : ""}>📘 Words of the unit · Palabras de la unidad</option>` : "")
      + vocTopics(L).map(t => `<option value="pd:${esc(t.id)}"${pick === "pd:" + t.id ? " selected" : ""}>${esc(t.em || "")} ${esc(t.en)} · ${esc(t.es)}</option>`).join("");
  }
  // Level → Theme (course units) → Grammar and Vocabulary of that level, as dropdowns.
  function pickerHtml(P, L) {
    return `<label class="field"><span class="flabel">Theme · Tema</span><select id="${P}unit">${unitOpts(L, "")}</select></label>
      <label class="field"><span class="flabel">Grammar · Gramática</span><select id="${P}gr">${grOpts(L, "")}</select></label>
      <label class="field"><span class="flabel">Vocabulary · Vocabulario</span><select id="${P}voc">${vocOpts(L, "")}</select></label>`;
  }
  function refreshPicker(P, L, keepUnit) {
    const uid = keepUnit ? $(P + "unit").value : "";
    if (!keepUnit) $(P + "unit").innerHTML = unitOpts(L, "");
    $(P + "gr").innerHTML = grOpts(L, uid); $(P + "voc").innerHTML = vocOpts(L, uid);
  }
  function readPicker(P, L) {
    const us = unitsOf(L), u = us.find(x => x.id === $(P + "unit").value), v = $(P + "voc").value, gr = $(P + "gr").value;
    let words = [];
    if (v === "unit") words = wordsOf(u);
    else if (v.startsWith("pd:")) { const t = vocTopics(L).find(x => x.id === v.slice(3)); words = t ? t.items.slice(0, 12).map(i => i.w) : []; }
    const vt = v.startsWith("pd:") ? (vocTopics(L).find(x => x.id === v.slice(3)) || {}).en : "";
    const theme = u ? `${u.topic}: ${u.title}` : (vt || "");
    const content = [u ? `Course unit: ${L} Unit ${us.indexOf(u) + 1} — ${u.topic}: "${u.title}".` : "Free conversation.", vt ? `Vocabulary topic: ${vt}.` : "", gr ? `Grammar to practise: ${gr}.` : "", words.length ? `Vocabulary to use: ${words.join(", ")}.` : ""].filter(Boolean).join("\n");
    return { theme, content, title: u ? u.title : (vt || "") };
  }

  // The call page (meet/) shows the same Theme / Grammar / Vocabulary menus, so we hand it a compact copy.
  function saveMenu() {
    try {
      const M = {};
      for (const L of myLevels()) {
        M[L] = { u: unitsOf(L).map((x, i) => [x.id, `Unit ${i + 1} · ${x.topic} — ${x.title}`, x.title, x.topic, grTitle(x), wordsOf(x)]),
          g: grammarOptions(L, null), v: vocTopics(L).map(t => [t.id, t.em || "", t.en, t.es, t.items.slice(0, 16).map(i => i.w)]) };
      }
      localStorage.setItem("td-meet-menu", JSON.stringify(M));
    } catch (e) { }
  }

  /* ---------------- data ---------------- */
  let ROSTER = [], MYCLASSES = [], unsub = null, loadedFor = "", editing = null, TAB = "classes", SESS = null;
  async function loadRoster() {
    const { db, collection, getDocs } = FB();
    const qs = await getDocs(collection(db, "roster")); const R = [];
    qs.forEach(d => { const v = d.data(); if (v.b1hub) return; R.push({ id: d.id, name: v.name || d.id, level: v.level || "", role: v.role || "student", liveclasses: Array.isArray(v.liveclasses) ? v.liveclasses : [] }); });
    ROSTER = R.sort((a, b) => String(a.name).localeCompare(String(b.name)));
  }
  const students = () => ROSTER.filter(r => r.role !== "teacher" && r.role !== "demo");
  function teacherClasses() {
    const m = new Map();
    for (const r of ROSTER) for (const c of r.liveclasses) { if (!c || !c.id) continue; const e = m.get(c.id) || { c, who: [] }; if ((c.v || 0) >= (e.c.v || 0)) e.c = c; e.who.push(r); m.set(c.id, e); }
    return [...m.values()].sort((a, b) => a.c.at - b.c.at);
  }
  async function writeClass(cls, inviteIds) {
    const { db, doc, setDoc } = FB(); await loadRoster();
    const want = new Set(inviteIds), jobs = [];
    for (const r of ROSTER) {
      const has = r.liveclasses.some(c => c && c.id === cls.id);
      if (!has && !want.has(r.id)) continue;
      const keep = r.liveclasses.filter(c => c && c.id !== cls.id && !(c.at && endOf(c) < Date.now() - 30 * 864e5));
      jobs.push(setDoc(doc(db, "roster", r.id), { liveclasses: want.has(r.id) && !cls.deleted ? keep.concat([cls]) : keep }, { merge: true }));
    }
    await Promise.all(jobs); await loadRoster();
  }

  /* ================= STUDENT ================= */
  function classCards(list) {
    return list.map(c => { const s = status(c, Date.now(), c.wait !== false ? 60 * 60e3 : EARLY);
      return `<div class="card"><div class="lc-hd"><b>${esc(c.title)}</b><span class="sub">${esc(s.txt)}</span></div>
        <p class="sub" style="margin:6px 0">📅 ${esc(fmt(c.at))}${c.level ? " · " + esc(c.level) : ""}${c.theme ? " · 📚 " + esc(c.theme) : ""}</p>
        ${s.open ? `<a class="btn primary" href="${esc(joinUrl(c))}" target="_blank" rel="noopener">🎥 Join · Entrar</a>` : s.ended ? "" : `<span class="sub">${c.wait !== false ? "You can enter when Teacher Dario starts · Entras cuando el maestro inicie" : "Opens 15 min before · Se abre 15 min antes"}</span>`}</div>`; }).join("");
  }
  function madeHtml(x) {
    return `<div class="card" style="background:#eef4ff;border-color:#c9d9f5"><b>${esc(x.title)}</b>${x.level ? ` <span class="sub">· ${esc(x.level)}</span>` : ""}
      <p class="lc-code">🔑 ${esc(x.code)}</p>
      <div class="row"><a class="btn primary" href="${esc(sessUrl(x))}" target="_blank" rel="noopener">🎥 Join · Entrar</a>
        <a class="btn" href="https://wa.me/?text=${encodeURIComponent(shareText(x))}" target="_blank" rel="noopener">💬 WhatsApp</a>
        <button type="button" class="btn" data-ls-copy="${esc(x.code)}">📋 Copy · Copiar</button></div></div>`;
  }
  function newSessionHtml() {
    const lvs = myLevels(), cur = lvs.includes(lvl()) ? lvl() : lvs[0];
    if (!lvs.length) return `<p class="sub">Your teacher hasn't given you a level yet. You can still join with a code. · Tu maestro aún no te asigna un nivel.</p>`;
    return `<div id="ls-form" style="display:grid;gap:12px">
      ${lvs.length > 1 ? `<label class="field"><span class="flabel">Level · Nivel</span><select id="ls-level">${lvs.map(l => `<option${l === cur ? " selected" : ""}>${l}</option>`).join("")}</select></label>` : `<input type="hidden" id="ls-level" value="${cur}"><span class="sub">Level · Nivel: <b>${cur}</b></span>`}
      ${pickerHtml("ls-", cur)}
      <label class="row" style="gap:8px"><input type="checkbox" id="ls-img"> 🖼️ Pictures · Imágenes</label>
      <div class="row"><button type="button" class="btn primary" id="ls-new">➕ Create · Crear</button></div>
      <p id="ls-st" class="sub" role="status" style="min-height:20px;margin:0"></p></div>`;
  }
  function studentHtml() {
    const list = MYCLASSES.filter(c => !status(c).ended || Date.now() - endOf(c) < 864e5).sort((a, b) => a.at - b.at);
    return `<div class="lc-wrap">
      <h1 style="margin:0">🎥 Live class · Clase en vivo</h1>
      <div id="lc-list" style="display:grid;gap:12px">${list.length ? `<h2 style="margin:4px 0 0;font-size:1.1rem">📅 Your classes · Tus clases</h2>` + classCards(list) : ""}</div>
      <div class="card" id="lc-sess"><h2 style="margin:0 0 10px;font-size:1.1rem">👥 Practice with classmates · Practica con compañeros</h2>
        <div class="seg"><button type="button" class="chip" id="ls-t-new" aria-pressed="false">➕ New session · Nueva sesión</button><button type="button" class="chip" id="ls-t-code" aria-pressed="false">🔑 I have a code · Tengo un código</button></div>
        <div id="ls-pane" style="margin-top:12px"></div>
        <div id="ls-made" style="display:grid;gap:10px;margin-top:10px">${recent().map(madeHtml).join("")}</div></div></div>`;
  }
  const codeHtml = () => `<form id="ls-join" class="row" novalidate><input id="ls-code" maxlength="8" autocomplete="off" autocapitalize="characters" placeholder="K7P2QX" aria-label="Code · Código" style="text-transform:uppercase;letter-spacing:.2em;flex:1;min-width:140px">
      <button type="submit" class="btn primary">🎥 Join · Entrar</button></form><p id="ls-jst" class="sub" role="status" style="min-height:20px;margin:6px 0 0"></p>`;

  /* ================= TEACHER ================= */
  function teacherHtml() {
    const tab = (id, t) => `<button type="button" class="chip" data-lc-tab="${id}" aria-pressed="${TAB === id}">${t}</button>`;
    return `<div class="lc-wrap">
      <h1 style="margin:0">🎥 Live classes · Clases en vivo</h1>
      <div class="seg">${tab("classes", "📅 Classes · Clases")}${tab("sessions", "👥 Student sessions · Sesiones")}${tab("test", "⚡ Test · Probar")}</div>
      <div id="lc-tab">${tabHtml()}</div></div>`;
  }
  function tabHtml() {
    if (TAB === "sessions") return sessionsHtml();
    if (TAB === "test") return `<div class="card"><p style="margin:0 0 10px">A private room only you can open, to try the camera, microphone and Leo. · Una sala solo para ti, para probar.</p>
      <button type="button" class="btn primary" id="lc-qgo">⚡ Open test room · Abrir sala de prueba</button></div>`;
    return `<div class="row"><button type="button" class="btn primary" id="lc-newcls">➕ New class · Nueva clase</button></div>
      <div id="lc-formbox"></div><div id="lc-list" style="display:grid;gap:12px">${teacherListHtml()}</div>`;
  }
  function teacherListHtml() {
    const all = teacherClasses().filter(e => !status(e.c).ended || Date.now() - endOf(e.c) < 2 * 864e5);
    if (!all.length) return `<p class="sub">No classes yet. Press “New class”. · Aún no hay clases.</p>`;
    return all.map(({ c, who }) => { const s = status(c);
      return `<div class="card"><div class="lc-hd"><b>${esc(c.title)}</b><span class="sub">${esc(s.txt)}</span></div>
        <p class="sub" style="margin:6px 0">📅 ${esc(fmt(c.at))} · ${c.dur || 60} min${c.level ? " · " + esc(c.level) : ""} · ${esc(LEO[c.leo || "call"])}</p>
        <p class="sub" style="margin:0 0 8px">👥 ${who.length}: ${esc(who.map(w => w.name).join(", "))}</p>
        <div class="row"><a class="btn primary" href="${esc(joinUrl(c))}" target="_blank" rel="noopener">🎥 Start · Iniciar</a>
          <button type="button" class="btn" data-lc-edit="${esc(c.id)}">✏️ Edit</button>
          <button type="button" class="btn" data-lc-del="${esc(c.id)}">🗑️ Delete</button></div></div>`; }).join("");
  }
  function pad(n) { return String(n).padStart(2, "0"); }
  function localInput(t) { const d = new Date(t); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`; }
  const cefrOf = lv => String(lv || "").split(",").map(x => x.trim()).filter(x => LV.includes(x));
  function formHtml(c, whoIds) {
    c = c || {}; whoIds = whoIds || [];
    const st = students(), start = c.at || Math.ceil((Date.now() + 60 * 60e3) / (15 * 60e3)) * 15 * 60e3, L = c.level || "";
    const lvs = LV.filter(l => st.some(s => cefrOf(s.level).includes(l)));
    return `<form id="lc-form" class="card" style="display:grid;gap:12px" novalidate>
      <div class="lc-hd"><h2>${c.id ? "✏️ Edit class · Editar" : "➕ New class · Nueva clase"}</h2><button type="button" class="btn" id="lc-cancel" aria-label="Close">✕</button></div>
      <label class="field"><span class="flabel">Title · Título</span><input id="lc-title" maxlength="80" value="${esc(c.title || "")}" placeholder="Conversation club"></label>
      <div class="lc-g2">
        <label class="field"><span class="flabel">When · Cuándo</span><input id="lc-at" type="datetime-local" value="${localInput(start)}"></label>
        <label class="field"><span class="flabel">Length · Duración</span><select id="lc-dur">${[10, 15, 20, 30, 45, 60, 90, 120].map(m => `<option value="${m}"${m === (c.dur || 60) ? " selected" : ""}>${m} min</option>`).join("")}</select></label>
        <label class="field"><span class="flabel">Level · Nivel</span><select id="lc-level"><option value="">Mixed · Mixto</option>${LV.map(l => `<option${l === L ? " selected" : ""}>${l}</option>`).join("")}</select></label>
        <label class="field"><span class="flabel">Leo</span><select id="lc-leo">${Object.entries(LEO).map(([k, t]) => `<option value="${k}"${k === (c.leo || "call") ? " selected" : ""}>${esc(t)}</option>`).join("")}</select></label>
      </div>
      <div id="lc-pick" class="lc-g2"${L ? "" : " hidden"}>${L ? pickerHtml("lc-", L) : ""}</div>
      <label class="row" style="gap:8px"><input type="checkbox" id="lc-img"${c.img ? " checked" : ""}> 🖼️ Pictures: Leo asks with pictures · Imágenes: Leo pregunta con imágenes</label>
      <label class="row" style="gap:8px"><input type="checkbox" id="lc-wait"${c.wait === false ? "" : " checked"}> 🧑‍🏫 Students enter only after I start · Los alumnos entran cuando yo inicie</label>
      <details class="lc-more"${c.content ? " open" : ""}><summary>Content for Leo · Contenido para Leo</summary><div style="display:grid;gap:12px;margin-top:8px">
        <label class="field"><span class="flabel">Theme · Tema</span><input id="lc-theme" maxlength="160" value="${esc(c.theme || "")}"></label>
        <textarea id="lc-content" maxlength="3000" aria-label="Content for Leo" placeholder="Grammar, words, questions, role-play…">${esc(c.content || "")}</textarea></div></details>
      <fieldset class="field" style="border:0;padding:0;margin:0"><legend class="flabel">Invite · Invitar <span class="sub" id="lc-nwho">(${whoIds.length})</span></legend>
        <div class="seg sm"><button type="button" class="chip" data-lc-pick="all">All · Todos</button>${lvs.map(l => `<button type="button" class="chip" data-lc-pick="${l}">${l}</button>`).join("")}<button type="button" class="chip" data-lc-pick="none">None · Nadie</button></div>
        <details class="lc-more"><summary>Choose students · Elegir alumnos</summary>
        <div id="lc-who" class="lc-who">${st.map(s => { const cf = cefrOf(s.level); return `<label title="${esc(s.name)} · ${esc(s.level)}"><input type="checkbox" value="${esc(s.id)}" data-lv="${esc(cf.join(","))}"${whoIds.includes(s.id) ? " checked" : ""}><span class="nm">${esc(s.name)}</span><span class="lv">${esc(cf.length ? (cf.length > 2 ? cf[0] + "–" + cf[cf.length - 1] : cf.join(", ")) : "—")}</span></label>`; }).join("") || `<span class="sub">No students on the class list yet.</span>`}</div></details></fieldset>
      <p id="lc-st" class="sub" role="status" style="margin:0;min-height:20px"></p>
      <div class="row"><button type="submit" class="btn primary" id="lc-save">💾 Save & invite · Guardar e invitar</button></div></form>`;
  }
  const countWho = () => { const n = document.querySelectorAll("#lc-who input:checked").length; if ($("lc-nwho")) $("lc-nwho").textContent = `(${n})`; };
  function sessionsHtml() {
    if (!SESS) return `<div class="card" id="lc-tsess"><p class="sub">Loading… · Cargando…</p></div>`;
    if (SESS.err) return `<div class="card" id="lc-tsess"><p class="sub">${esc(SESS.err)}</p><button type="button" class="btn" id="lc-tsess-r">🔄 Refresh</button></div>`;
    const rows = SESS.list.map(x => `<div style="border-top:1px solid var(--line);padding:10px 0">
      <div class="lc-hd"><span><b>${esc(x.title)}</b> · ${esc(x.level || "—")} · ${esc(x.by || "?")} · ${x.people} 👤</span><span class="sub">🔑 ${esc(x.code)}</span></div>
      ${x.theme ? `<p class="sub" style="margin:4px 0">📚 ${esc(x.theme)}</p>` : ""}
      <div class="row" style="margin-top:6px"><a class="btn primary" href="${esc(sessUrl(x))}" target="_blank" rel="noopener">🧑‍🏫 Join as teacher · Entrar</a>
        <button type="button" class="chip" data-lc-leo="${esc(x.code)}" aria-pressed="${x.leo === "call"}">${x.leo === "call" ? "🤖 Leo allowed · Permitido" : "🤖 Allow Leo · Permitir Leo"}</button></div></div>`).join("");
    return `<div class="card" id="lc-tsess"><div class="lc-hd"><h2>👥 Open now · Abiertas ahora</h2><button type="button" class="btn" id="lc-tsess-r">🔄</button></div>
      <p class="sub" style="margin:6px 0 0">Leo stays off in student sessions until you allow him. · Leo está apagado hasta que lo permitas.</p>
      ${rows || `<p class="sub">No student sessions right now. · No hay sesiones ahora.</p>`}</div>`;
  }
  async function loadSess() {
    try { const j = await api({ action: "sessions" }); SESS = { list: j.sessions || [] }; } catch (e) { SESS = { err: e.message }; }
    if (TAB === "sessions" && $("lc-tab")) $("lc-tab").innerHTML = sessionsHtml();
  }

  /* ---------------- drawing ---------------- */
  function draw(force) {
    const el = $("v-liveclass"); if (!el || curView() !== "liveclass") { loadedFor = ""; return; }
    if (!window.TD_SIGNED || !FB()) { el.innerHTML = `<div class="card"><b>Sign in first · Inicia sesión</b></div>`; clearTimeout(draw._t); draw._t = setTimeout(draw, 700); return; }
    const key = (window.TD_TEACHER ? "t:" : "s:") + ((FB().auth.currentUser || {}).uid || "");
    saveMenu();
    if (loadedFor === key && !force) return;
    loadedFor = key;
    if (window.TD_TEACHER) {
      el.innerHTML = `<div class="card">Loading… · Cargando…</div>`;
      loadRoster().then(() => { if (curView() === "liveclass") el.innerHTML = teacherHtml(); }).catch(() => { el.innerHTML = `<div class="card">Could not load the class list. Check your connection.</div>`; });
    } else {
      el.innerHTML = studentHtml();
      if (unsub) unsub();
      const { db, doc, onSnapshot } = FB(); const uid = FB().auth.currentUser.uid;
      unsub = onSnapshot(doc(db, "roster", uid), s => { const v = s.exists() ? s.data() : {}; MYCLASSES = Array.isArray(v.liveclasses) ? v.liveclasses : []; if (curView() === "liveclass") refreshStudentList(); }, () => { });
    }
  }
  function refreshStudentList() { const l = $("lc-list"); if (!l) return; const list = MYCLASSES.filter(c => !status(c).ended || Date.now() - endOf(c) < 864e5).sort((a, b) => a.at - b.at); l.innerHTML = list.length ? `<h2 style="margin:4px 0 0;font-size:1.1rem">📅 Your classes · Tus clases</h2>` + classCards(list) : ""; }
  setInterval(() => { if (curView() !== "liveclass") return; if (!window.TD_TEACHER) refreshStudentList(); else if (TAB === "classes" && $("lc-list") && !$("lc-form")) $("lc-list").innerHTML = teacherListHtml(); }, 60e3);

  /* ---------------- events ---------------- */
  document.addEventListener("change", e => {
    const t = e.target;
    if (t.id === "ls-level") { refreshPicker("ls-", t.value, false); return; }
    if (t.id === "ls-unit") { refreshPicker("ls-", $("ls-level").value, true); return; }
    if (t.id === "lc-level") { const w = $("lc-pick"); w.hidden = !t.value; w.innerHTML = t.value ? pickerHtml("lc-", t.value) : ""; teacherPlan(); return; }
    if (t.id === "lc-unit") refreshPicker("lc-", $("lc-level").value, true);
    if (t.id === "lc-unit" || t.id === "lc-gr" || t.id === "lc-voc") { teacherPlan(); return; }
    if (t.closest && t.closest("#lc-who")) countWho();
  });
  function teacherPlan() { const L = $("lc-level").value; if (!L || !$("lc-unit")) return; const p = readPicker("lc-", L);
    $("lc-theme").value = p.theme; $("lc-content").value = p.content; if (!$("lc-title").value && p.title) $("lc-title").value = p.title; }

  document.addEventListener("click", async e => {
    const t = e.target.closest && e.target.closest("button,a"); if (!t || !t.closest("#v-liveclass")) return;
    // student panes
    if (t.id === "ls-t-new" || t.id === "ls-t-code") {
      const on = t.getAttribute("aria-pressed") !== "true";
      $("ls-t-new").setAttribute("aria-pressed", String(on && t.id === "ls-t-new")); $("ls-t-code").setAttribute("aria-pressed", String(on && t.id === "ls-t-code"));
      $("ls-pane").innerHTML = !on ? "" : t.id === "ls-t-new" ? newSessionHtml() : codeHtml();
      if (on && t.id === "ls-t-code") $("ls-code").focus(); return;
    }
    if (t.dataset.lsCopy) { const x = recent().find(r => r.code === t.dataset.lsCopy); if (!x) return;
      try { await navigator.clipboard.writeText(shareText(x)); t.textContent = "✓ Copied · Copiado"; } catch (err) { t.textContent = x.code; } setTimeout(() => { if (t.isConnected) t.textContent = "📋 Copy · Copiar"; }, 2500); return; }
    if (t.id === "ls-new") {
      const st = $("ls-st"), L = $("ls-level").value, p = readPicker("ls-", L);
      t.disabled = true; st.textContent = "Creating… · Creando…";
      try { const x = await api({ action: "create", title: p.title ? "Practice: " + p.title : "Practice with friends", theme: p.theme, level: L, content: p.content, img: !!($("ls-img") && $("ls-img").checked), name: window.TD_ME || "" });
        const item = { code: x.code, title: x.title, theme: x.theme, level: x.level, at: Date.now() }; const all = [item].concat(recent()).slice(0, 3);
        try { localStorage.setItem("td-my-sessions", JSON.stringify(all)); } catch (e) { }
        $("ls-made").innerHTML = all.map(madeHtml).join(""); $("ls-pane").innerHTML = ""; $("ls-t-new").setAttribute("aria-pressed", "false");
      } catch (err) { st.textContent = String(err.message || err); t.disabled = false; }
      return;
    }
    // teacher
    if (t.dataset.lcTab) { TAB = t.dataset.lcTab; document.querySelectorAll("[data-lc-tab]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.lcTab === TAB))); $("lc-tab").innerHTML = tabHtml(); if (TAB === "sessions") loadSess(); return; }
    if (t.id === "lc-tsess-r") { SESS = null; $("lc-tab").innerHTML = sessionsHtml(); loadSess(); return; }
    if (t.dataset.lcLeo) { const x = (SESS && SESS.list || []).find(s => s.code === t.dataset.lcLeo); if (!x) return; t.disabled = true;
      try { await api({ action: "leoallow", code: x.code, allow: x.leo !== "call" }); x.leo = x.leo === "call" ? "off" : "call"; } catch (err) { t.textContent = String(err.message || err); }
      if ($("lc-tab")) $("lc-tab").innerHTML = sessionsHtml(); return; }
    if (t.id === "lc-qgo") { window.open("meet/?" + new URLSearchParams({ room: "teacher-test", name: window.TD_ME || "Teacher Dario", role: "teacher" }), "_blank", "noopener"); return; }
    if (t.id === "lc-newcls") { editing = null; $("lc-formbox").innerHTML = formHtml(); $("lc-title").focus(); return; }
    if (t.id === "lc-cancel") { editing = null; $("lc-formbox").innerHTML = ""; return; }
    if (t.dataset.lcPick) { const k = t.dataset.lcPick; document.querySelectorAll("#lc-who input").forEach(x => { x.checked = k === "all" ? true : k === "none" ? false : (x.dataset.lv.split(",").includes(k) ? true : x.checked); }); countWho(); return; }
    if (t.dataset.lcEdit) { const e2 = teacherClasses().find(x => x.c.id === t.dataset.lcEdit); if (!e2) return; editing = e2.c; $("lc-formbox").innerHTML = formHtml(e2.c, e2.who.map(w => w.id)); $("lc-formbox").scrollIntoView({ behavior: "smooth", block: "start" }); return; }
    if (t.dataset.lcDel) {
      if (t.dataset.sure !== "1") { t.dataset.sure = "1"; t.textContent = "Sure? · ¿Seguro?"; setTimeout(() => { if (t.isConnected) { t.dataset.sure = ""; t.textContent = "🗑️ Delete"; } }, 4000); return; }
      const e2 = teacherClasses().find(x => x.c.id === t.dataset.lcDel); if (!e2) return; t.disabled = true;
      try { await writeClass({ ...e2.c, deleted: true }, []); $("lc-list").innerHTML = teacherListHtml(); } catch (err) { t.disabled = false; t.textContent = "Could not delete. Try again."; }
    }
  });
  document.addEventListener("submit", async e => {
    if (e.target.id === "ls-join") { e.preventDefault();
      const code = $("ls-code").value.toUpperCase().replace(/[^A-Z0-9]/g, "");
      if (code.length < 4) { $("ls-jst").textContent = "Write the code your classmate sent you. · Escribe el código."; $("ls-code").focus(); return; }
      window.open(sessUrl({ code }), "_blank", "noopener"); $("ls-jst").textContent = ""; return; }
    if (e.target.id !== "lc-form") return; e.preventDefault();
    const st = $("lc-st"), title = $("lc-title").value.trim(), at = new Date($("lc-at").value).getTime();
    const who = [...document.querySelectorAll("#lc-who input:checked")].map(x => x.value);
    if (!title) { st.textContent = "Write a title. · Escribe un título."; $("lc-title").focus(); return; }
    if (!at) { st.textContent = "Choose the date and time. · Elige fecha y hora."; return; }
    if (!who.length) { st.textContent = "Invite at least one student. · Invita al menos a un alumno."; return; }
    const cls = { id: editing ? editing.id : newId(), v: (editing ? (editing.v || 1) : 0) + 1, title, at, dur: +$("lc-dur").value || 60,
      level: $("lc-level").value, theme: $("lc-theme").value.trim(), content: $("lc-content").value.trim().slice(0, 3000), leo: $("lc-leo").value || "call", wait: $("lc-wait").checked, img: $("lc-img").checked, by: window.TD_ME || "Teacher Dario" };
    const btn = $("lc-save"); btn.disabled = true; st.textContent = "Saving… · Guardando…";
    try { await writeClass(cls, who); editing = null; $("lc-formbox").innerHTML = ""; $("lc-list").innerHTML = teacherListHtml(); }
    catch (err) { st.textContent = "Could not save. Check your connection and try again. · No se pudo guardar."; btn.disabled = false; }
  });

  if (typeof VIEWS !== "undefined" && !VIEWS.some(x => x[0] === "liveclass")) {
    VIEWS.splice(1, 0, ["liveclass", "Live class", '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3z"/>']);
    const lib = document.getElementById("v-library"); if (lib && !document.getElementById("v-liveclass")) { const s = document.createElement("section"); s.className = "view"; s.id = "v-liveclass"; s.setAttribute("aria-label", "Live class"); lib.parentNode.appendChild(s); }
    const tabs = document.getElementById("tabs"); if (tabs) tabs.style.gridTemplateColumns = "repeat(" + VIEWS.length + ",1fr)";
    if (typeof render === "function") { const base = render; render = function () { remember(); base.apply(this, arguments); draw(); }; try { render(); } catch (e) { } }
  }
})();
