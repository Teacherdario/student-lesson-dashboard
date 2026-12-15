/* Smart Results · 🎥 Live class
   Teacher: plan classes (title, date/time, level, theme, content for Leo, Leo mode) and invite students.
   Students: see the classes they're invited to and join them (only invited students can enter;
   the token server checks the invitation).
   Storage: each invited student's roster/{uid}.liveclasses array (the teacher already writes roster
   docs for tasks, and each student already reads their own roster doc). */
(function () {
  const esc = t => String(t == null ? "" : t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const LV = ["A1", "A2", "B1", "B2", "C1", "C2"];
  const LEO = { call: "🤖 Students can call Leo · Pueden llamar a Leo", auto: "🤖 Leo joins automatically · Leo entra solo", off: "🚫 No Leo · Sin Leo" };
  const EARLY = 15 * 60e3, LATE = 30 * 60e3;
  const $ = id => document.getElementById(id);
  const FB = () => window.TD_FB;
  const label = id => { const v = (typeof VIEWS !== "undefined" ? VIEWS : []).find(x => x[0] === id); return v ? v[1] : id; };
  function themeNow(id) {
    if (id === "phrasal" && window.PVC && window.PV_UNITS) { const n = PVC.state().u, u = n && PV_UNITS.find(x => x.n === n);
      if (u) return `Phrasal verbs, Unit ${u.n}: ${u.t} (particles ${u.p.map(p => p[0]).join(", ")}; verbs like ${u.p.map(p => p[4][0][0]).join(", ")})`; }
    return label(id);
  }
  function remember() { try { const id = curView(); if (id && id !== "liveclass") localStorage.setItem("td-last-view", id); } catch (e) { } }
  const lvl = () => LV.includes(window.TD_LEVEL) ? window.TD_LEVEL : "";
  const fmt = t => new Date(t).toLocaleString([], { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  const endOf = c => c.at + (c.dur || 60) * 60e3;
  function status(c, now = Date.now()) {
    if (now < c.at - EARLY) { const m = Math.round((c.at - now) / 60e3); return { open: false, txt: m < 90 ? `Starts in ${m} min` : "Upcoming · Próxima" }; }
    if (now <= endOf(c) + LATE) return { open: true, txt: now < c.at ? "Opens now · Ya puedes entrar" : "🔴 Live now · En vivo" };
    return { open: false, txt: "Ended · Terminó", ended: true };
  }
  const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  function joinUrl(c) {
    try { localStorage.setItem("td-meet-cls", JSON.stringify(c)); } catch (e) { }
    const p = new URLSearchParams({ class: c.id, title: c.title, theme: c.theme || "", level: c.level || "", leo: c.leo || "call", at: String(c.at), dur: String(c.dur || 60), name: window.TD_ME || "", role: window.TD_TEACHER ? "teacher" : "student" });
    return "meet/?" + p.toString();
  }

  const css = document.createElement("style");
  css.textContent = `#v-liveclass a.btn{text-decoration:none;display:inline-flex;align-items:center;gap:6px}
#v-liveclass input:not([type=checkbox]):not([type=radio]),#v-liveclass select,#v-liveclass textarea{font:inherit;border:1.5px solid var(--line);border-radius:10px;padding:8px 10px;background:var(--surface);color:var(--ink);min-height:42px;width:100%;box-sizing:border-box}
#v-liveclass textarea{min-height:110px;resize:vertical}
#v-liveclass input:focus,#v-liveclass select:focus,#v-liveclass textarea:focus{outline:2px solid #1f4e9c;border-color:#1f4e9c}
#v-liveclass input[type=checkbox],#v-liveclass input[type=radio]{width:18px;height:18px;accent-color:#1f4e9c}
#v-liveclass summary{cursor:pointer}`;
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
  const sessUrl = x => "meet/?" + new URLSearchParams({ code: x.code, title: x.title || "", theme: x.theme || "", name: window.TD_ME || "" }).toString();
  const shareText = x => `Join my English practice session · Únete a mi sesión de práctica 🎥\n${x.title || ""}\nCode · Código: ${x.code}\n${new URL(sessUrl({ code: x.code, title: x.title, theme: x.theme }), location.href).href.replace(/&name=[^&]*/, "")}`;
  const recent = () => { try { return (JSON.parse(localStorage.getItem("td-my-sessions") || "[]") || []).filter(x => Date.now() - x.at < 6 * 3600e3); } catch (e) { return []; } };
  /* Course content for practice sessions: units of each level (My course), grammar topics, unit words. */
  const ALLL = () => (window.ALL_LESSONS || (typeof LESSONS !== "undefined" ? LESSONS : []));
  const unitsOf = L => ALLL().filter(l => l.level === L);
  function myLevels() {
    if (window.TD_TEACHER) return LV.slice();
    const c = (window.TD_CODES || []).filter(x => LV.includes(x));
    if (c.length) return c;
    return (window.TD_CODES || []).length ? [] : LV.slice(); // no codes at all = every level (same rule as the dashboard)
  }
  const grTitle = l => (l && l.gr && (l.gr.t || (typeof l.gr === "string" ? l.gr : ""))) || "";
  const wordsOf = l => l && l.g ? Object.keys(l.g).slice(0, 14) : [];
  function grammarOptions(L, unit) {
    const seen = new Set(), out = [];
    const add = t => { t = String(t || "").trim(); if (t && !seen.has(t)) { seen.add(t); out.push(t); } };
    add(grTitle(unit)); (window.GR_TOPICS || []).filter(g => g.lv === L).forEach(g => add(g.t));
    return out;
  }
  function unitFields(L, uid) {
    const us = unitsOf(L), u = us.find(x => x.id === uid) || null, gr = grammarOptions(L, u);
    return `<label class="field"><span class="flabel">Unit · Unidad</span><select id="ls-unit"><option value="">💬 Free conversation · Conversación libre</option>
        ${us.map((x, i) => `<option value="${esc(x.id)}"${u && u.id === x.id ? " selected" : ""}>Unit ${i + 1} · ${esc(x.topic)} — ${esc(x.title)}</option>`).join("")}</select></label>
      <label class="field"><span class="flabel">Theme · Tema</span><input id="ls-theme" maxlength="160" value="${esc(u ? `${u.topic}: ${u.title}` : "")}" placeholder="Hobbies, travel, my weekend…"></label>
      <label class="field"><span class="flabel">Grammar · Gramática</span><select id="ls-gr"><option value="">— None · Ninguna —</option>${gr.map((t, i) => `<option${u && i === 0 ? " selected" : ""}>${esc(t)}</option>`).join("")}</select></label>
      <fieldset class="field" style="border:0;padding:0;margin:0"><legend class="flabel">Vocabulary · Vocabulario</legend>
        <div id="ls-vocab" class="row" style="flex-wrap:wrap;gap:6px 14px">${u ? wordsOf(u).map(w => `<label class="row" style="gap:6px"><input type="checkbox" value="${esc(w)}" checked> ${esc(w)}</label>`).join("") : `<span class="sub">Choose a unit to see its words, or add your own. · Elige una unidad o escribe tus palabras.</span>`}</div>
        <input id="ls-more" maxlength="200" placeholder="More words, separated by commas · Más palabras, separadas por comas" style="margin-top:8px"></fieldset>`;
  }
  function sessionCardHtml() {
    const lvs = myLevels(), mine = recent(), cur = lvs.includes(lvl()) ? lvl() : lvs[0];
    const make = lvs.length ? `
      <div style="display:grid;gap:12px">
        <label class="field"><span class="flabel">Level · Nivel</span><select id="ls-level">${lvs.map(l => `<option${l === cur ? " selected" : ""}>${l}</option>`).join("")}</select></label>
        <div id="ls-unitbox" style="display:grid;gap:12px">${unitFields(cur, "")}</div>
        <label class="field"><span class="flabel">Session name · Nombre</span><input id="ls-title" maxlength="80" value="Practice with friends"></label></div>
      <div class="row" style="margin-top:12px"><button type="button" class="btn primary" id="ls-new">➕ Create session · Crear sesión</button></div>
      <p id="ls-st" class="sub" role="status" style="min-height:20px;margin:8px 0 0"></p>`
      : `<p class="sub">Your teacher hasn't given you a level for practice sessions yet. You can still join with a code. · Tu maestro aún no te asigna un nivel.</p>`;
    return `<div class="card" id="lc-sess"><h2 style="margin:0 0 6px">👥 Practice session · Sesión de práctica</h2>
      <p class="sub" style="margin:0 0 10px">Choose your level, a unit, grammar and words, then send the code to classmates of your level. You can call Leo to help. · Elige nivel, unidad, gramática y vocabulario, y comparte el código.</p>
      ${make}
      <div id="ls-made">${mine.map(madeHtml).join("")}</div>
      <hr style="border:0;border-top:1px solid var(--line);margin:12px 0">
      <form id="ls-join" class="row" novalidate><label class="field" style="flex:1;min-width:160px"><span class="flabel">Have a code? · ¿Tienes un código?</span><input id="ls-code" maxlength="8" autocomplete="off" autocapitalize="characters" placeholder="K7P2QX" style="text-transform:uppercase;letter-spacing:.15em"></label>
        <button type="submit" class="btn primary" style="align-self:flex-end">🎥 Join · Entrar</button></form>
      <p id="ls-jst" class="sub" role="status" style="min-height:20px;margin:6px 0 0"></p></div>`;
  }
  document.addEventListener("change", e => {
    const t = e.target;
    if (t.id === "ls-level") { $("ls-unitbox").innerHTML = unitFields(t.value, ""); return; }
    if (t.id === "ls-unit") { $("ls-unitbox").innerHTML = unitFields($("ls-level").value, t.value);
      const u = unitsOf($("ls-level").value).find(x => x.id === t.value); if (u) $("ls-title").value = ("Practice: " + u.title).slice(0, 80); }
  });
  function sessionPlan() {
    const L = $("ls-level").value, u = unitsOf(L).find(x => x.id === $("ls-unit").value), i = u ? unitsOf(L).indexOf(u) + 1 : 0;
    const words = [...document.querySelectorAll("#ls-vocab input:checked")].map(x => x.value).concat(($("ls-more").value || "").split(",").map(w => w.trim()).filter(Boolean));
    const gr = $("ls-gr").value, theme = $("ls-theme").value.trim();
    const content = [u ? `Course unit: ${L} Unit ${i}, ${u.topic}: "${u.title}".` : "Free conversation.", theme ? `Theme: ${theme}.` : "", gr ? `Grammar to practise: ${gr}.` : "", words.length ? `Vocabulary to use: ${words.join(", ")}.` : ""].filter(Boolean).join("\n");
    return { level: L, theme: theme || (u ? u.topic : ""), content, unit: u ? `Unit ${i}` : "" };
  }
  function madeHtml(x) {
    return `<div class="card" style="margin-top:10px;background:#eef4ff;border-color:#c9d9f5"><b>${esc(x.title)}</b>${x.level ? ` <span class="sub">· ${esc(x.level)}</span>` : ""}
      <p style="margin:4px 0;font-size:1.4rem;letter-spacing:.2em;font-weight:700">🔑 ${esc(x.code)}</p>
      <div class="row"><a class="btn primary" href="${esc(sessUrl(x))}" target="_blank" rel="noopener">🎥 Join · Entrar</a>
        <a class="btn" href="https://wa.me/?text=${encodeURIComponent(shareText(x))}" target="_blank" rel="noopener">💬 WhatsApp</a>
        <button type="button" class="btn" data-ls-copy="${esc(x.code)}">📋 Copy link · Copiar</button></div>
      <p class="sub" style="margin:6px 0 0">The session closes 15 minutes after everybody leaves. · Se cierra 15 min después de que todos salen.</p></div>`;
  }
  function teacherSessHtml(list, err) {
    const rows = (list || []).map(x => `<div class="row" style="justify-content:space-between;border-top:1px solid var(--line);padding:8px 0">
      <span><b>${esc(x.title)}</b> · 🔑 ${esc(x.code)}${x.level ? " · " + esc(x.level) : ""} · ${esc(x.by || "?")} · ${x.people} online${x.theme ? `<br><span class="sub">📚 ${esc(x.theme)}</span>` : ""}</span>
      <a class="btn" href="${esc(sessUrl(x))}" target="_blank" rel="noopener">👀 Join</a></div>`).join("");
    return `<div class="card" id="lc-tsess"><div class="row" style="justify-content:space-between"><h2 style="margin:0">👥 Student sessions now · Sesiones de alumnos</h2><button type="button" class="btn" id="lc-tsess-r">🔄 Refresh</button></div>
      <p class="sub" style="margin:6px 0">Practice sessions your students opened. You can join any of them as a participant. · Puedes entrar a cualquiera como participante.</p>${err ? `<p class="sub">${esc(err)}</p>` : rows || `<p class="sub">No student sessions open right now.</p>`}</div>`;
  }
  async function loadTeacherSess() { const el = $("lc-tsess"); if (!el) return;
    try { const j = await api({ action: "sessions" }); el.outerHTML = teacherSessHtml(j.sessions); } catch (e) { el.outerHTML = teacherSessHtml([], e.message); } }

  /* ---------------- data ---------------- */
  let ROSTER = [];      // teacher: [{id,name,level,role,liveclasses}]
  let MYCLASSES = [];   // student
  let unsub = null, loadedFor = "", editing = null;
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
      const has = r.liveclasses.some(c => c && c.id === (cls.id));
      if (!has && !want.has(r.id)) continue;
      const keep = r.liveclasses.filter(c => c && c.id !== cls.id && !(c.at && endOf(c) < Date.now() - 30 * 864e5)); // also drop classes older than 30 days
      const next = want.has(r.id) && !cls.deleted ? keep.concat([cls]) : keep;
      jobs.push(setDoc(doc(db, "roster", r.id), { liveclasses: next }, { merge: true }));
    }
    await Promise.all(jobs); await loadRoster();
  }

  /* ---------------- student view ---------------- */
  function studentHtml() {
    const list = MYCLASSES.filter(c => !status(c).ended || Date.now() - endOf(c) < 864e5).sort((a, b) => a.at - b.at);
    const cards = list.map(c => { const s = status(c);
      return `<div class="card lc-cls"><div class="row" style="justify-content:space-between"><b style="font-size:1.05rem">${esc(c.title)}</b><span class="sub">${esc(s.txt)}</span></div>
        <p class="sub" style="margin:6px 0">📅 ${esc(fmt(c.at))} · ${c.dur || 60} min${c.level ? " · " + esc(c.level) : ""}</p>
        ${c.theme ? `<p style="margin:4px 0">📚 ${esc(c.theme)}</p>` : ""}
        <p class="sub" style="margin:4px 0">${esc(LEO[c.leo || "call"])}</p>
        <div class="row" style="margin-top:8px"><a class="btn primary" ${s.open ? `href="${esc(joinUrl(c))}" target="_blank" rel="noopener"` : `aria-disabled="true" style="opacity:.55;pointer-events:none"`}>🎥 Join · Entrar</a>
        ${s.open ? "" : `<span class="sub">${s.ended ? "" : "Opens 15 min before · Se abre 15 min antes"}</span>`}</div></div>`; }).join("");
    return `<div class="card" style="max-width:760px"><h1 style="margin:0 0 8px">🎥 Live class · Clase en vivo</h1>
      <p class="sub">Video classes with Teacher Dario. In some classes you can press <b>🤖 Call Leo</b>, the AI assistant, to practice speaking. · Clases en video con Teacher Dario.</p></div>
      <div id="lc-list" style="display:grid;gap:12px;max-width:760px;margin-top:12px">${cards || `<div class="card"><b>No classes yet · Aún no tienes clases</b><p class="sub" style="margin:6px 0 0">When Teacher Dario invites you to a live class, it will appear here with the day and time. · Cuando Teacher Dario te invite, aparecerá aquí.</p></div>`}</div>
      <div style="max-width:760px;margin-top:12px">${sessionCardHtml()}</div>`;
  }

  /* ---------------- teacher view ---------------- */
  function themeOptions() {
    const seen = new Set(), out = [];
    const add = t => { if (t && !seen.has(t)) { seen.add(t); out.push(t); } };
    add(themeNow(localStorage.getItem("td-last-view") || "course"));
    if (window.PV_UNITS) PV_UNITS.forEach(u => add(`Phrasal verbs, Unit ${u.n}: ${u.t}`));
    (typeof VIEWS !== "undefined" ? VIEWS : []).forEach(v => v[0] !== "liveclass" && add(v[1]));
    return out.map(t => `<option value="${esc(t)}">`).join("");
  }
  function pad(n) { return String(n).padStart(2, "0"); }
  function localInput(t) { const d = new Date(t); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`; }
  function teacherListHtml() {
    const all = teacherClasses().filter(e => !status(e.c).ended || Date.now() - endOf(e.c) < 2 * 864e5);
    if (!all.length) return `<div class="card"><b>No classes planned yet</b><p class="sub" style="margin:6px 0 0">Use the form below to plan one and invite students. · Usa el formulario para planear una clase.</p></div>`;
    return all.map(({ c, who }) => { const s = status(c);
      return `<div class="card"><div class="row" style="justify-content:space-between"><b style="font-size:1.05rem">${esc(c.title)}</b><span class="sub">${esc(s.txt)}</span></div>
        <p class="sub" style="margin:6px 0">📅 ${esc(fmt(c.at))} · ${c.dur || 60} min${c.level ? " · " + esc(c.level) : ""} · ${esc(LEO[c.leo || "call"])}</p>
        ${c.theme ? `<p style="margin:4px 0">📚 ${esc(c.theme)}</p>` : ""}
        ${c.content ? `<details><summary class="sub">Content for Leo · Contenido</summary><p style="white-space:pre-wrap;margin:6px 0">${esc(c.content)}</p></details>` : ""}
        <p class="sub" style="margin:6px 0">👥 ${who.length} invited: ${esc(who.map(w => w.name).join(", "))}</p>
        <div class="row" style="margin-top:8px"><a class="btn primary" href="${esc(joinUrl(c))}" target="_blank" rel="noopener">🎥 Start / Join</a>
          <button type="button" class="btn" data-lc-edit="${esc(c.id)}">✏️ Edit</button>
          <button type="button" class="btn" data-lc-del="${esc(c.id)}">🗑️ Delete</button></div></div>`; }).join("");
  }
  function formHtml() {
    const st = students(), soon = Date.now() + 60 * 60e3, start = Math.ceil(soon / (15 * 60e3)) * 15 * 60e3;
    const lvs = [...new Set(st.map(s => s.level).filter(Boolean))].sort();
    return `<form id="lc-form" class="card" style="display:grid;gap:12px" novalidate>
      <h2 id="lc-ftitle" style="margin:0">➕ Plan a class · Planear clase</h2>
      <label class="field"><span class="flabel">Title · Título</span><input id="lc-title" maxlength="80" required placeholder="Conversation: travel stories"></label>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px">
        <label class="field"><span class="flabel">Date & time · Fecha y hora</span><input id="lc-at" type="datetime-local" required value="${localInput(start)}"></label>
        <label class="field"><span class="flabel">Minutes · Minutos</span><input id="lc-dur" type="number" min="10" max="240" step="5" value="60"></label>
        <label class="field"><span class="flabel">Level · Nivel</span><select id="lc-level"><option value="">Mixed · Mixto</option>${LV.map(l => `<option>${l}</option>`).join("")}</select></label>
      </div>
      <label class="field"><span class="flabel">Theme · Tema</span><input id="lc-theme" list="lc-themes" maxlength="160" placeholder="Phrasal verbs, Unit 3…"><datalist id="lc-themes">${themeOptions()}</datalist></label>
      <label class="field"><span class="flabel">Content for Leo · Contenido para Leo <span class="sub">(vocabulary, questions, grammar point, role-play…)</span></span>
        <textarea id="lc-content" rows="5" maxlength="3000" placeholder="Vocabulary: check in, take off, get on…&#10;Questions: Where did you go on your last trip?&#10;Grammar: past simple vs present perfect&#10;Role-play: at the airport check-in desk"></textarea></label>
      <fieldset class="field" style="border:0;padding:0;margin:0"><legend class="flabel">Leo (AI assistant)</legend>
        ${Object.entries(LEO).map(([k, t], i) => `<label class="row"><input type="radio" name="lc-leo" value="${k}"${i === 0 ? " checked" : ""}> ${esc(t)}</label>`).join("")}</fieldset>
      <fieldset class="field" style="border:0;padding:0;margin:0"><legend class="flabel">Invite students · Invitar alumnos</legend>
        <div class="row"><button type="button" class="btn" data-lc-pick="all">All · Todos</button><button type="button" class="btn" data-lc-pick="none">None · Ninguno</button>
          ${lvs.map(l => `<button type="button" class="btn" data-lc-pick="${esc(l)}">${esc(l)}</button>`).join("")}</div>
        <div id="lc-who" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:4px 12px;max-height:260px;overflow:auto;padding:4px 0">
          ${st.map(s => `<label class="row"><input type="checkbox" value="${esc(s.id)}" data-lv="${esc(s.level)}"> ${esc(s.name)} <span class="sub">${esc(s.level)}</span></label>`).join("") || `<span class="sub">No students on the class list yet.</span>`}</div></fieldset>
      <p id="lc-st" class="sub" role="status" style="margin:0;min-height:20px"></p>
      <div class="row"><button type="submit" class="btn primary" id="lc-save">💾 Save & invite · Guardar e invitar</button><button type="button" class="btn" id="lc-cancel" hidden>Cancel edit</button></div>
    </form>`;
  }
  function quickHtml() {
    const lv = lvl(), th = themeNow(localStorage.getItem("td-last-view") || "course");
    return `<details class="card"><summary><b>⚡ Quick room (no invitations) · Sala rápida</b></summary>
      <p class="sub">A room only you can open right away; students can't enter it. Use it to try the camera, microphone and Leo.</p>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;margin:8px 0">
        <label class="field"><span class="flabel">Room</span><input id="lc-qroom" value="${esc(localStorage.getItem("td-meet-room") || "teacher-test")}" maxlength="40"></label>
        <label class="field"><span class="flabel">Level</span><select id="lc-qlevel"><option value="">—</option>${LV.map(l => `<option${l === lv ? " selected" : ""}>${l}</option>`).join("")}</select></label></div>
      <label class="field"><span class="flabel">Theme</span><input id="lc-qtheme" value="${esc(th)}" maxlength="140"></label>
      <div class="row" style="margin-top:8px"><button type="button" class="btn primary" id="lc-qgo">🎥 Open quick room</button></div></details>`;
  }
  function teacherHtml() {
    return `<div style="display:grid;gap:12px;max-width:820px">
      <div class="card"><h1 style="margin:0 0 8px">🎥 Live classes · Clases en vivo</h1>
        <p class="sub" style="margin:0">Plan a class, choose the theme and content Leo will use, and invite students. Only invited students can enter, from 15 minutes before the start until 30 minutes after the end.</p></div>
      <h2 style="margin:8px 0 0">📅 Your classes · Tus clases</h2>
      <div id="lc-list" style="display:grid;gap:12px">${teacherListHtml()}</div>
      ${teacherSessHtml([], "Loading… · Cargando…")}
      ${formHtml()}${quickHtml()}</div>`;
  }

  /* ---------------- drawing ---------------- */
  function draw(force) {
    const el = $("v-liveclass"); if (!el || curView() !== "liveclass") { loadedFor = ""; return; }
    if (!window.TD_SIGNED || !FB()) { el.innerHTML = `<div class="card"><b>Sign in first · Inicia sesión</b></div>`; clearTimeout(draw._t); draw._t = setTimeout(draw, 700); return; }
    const key = (window.TD_TEACHER ? "t:" : "s:") + ((FB().auth.currentUser || {}).uid || "");
    if (loadedFor === key && !force) return;
    loadedFor = key;
    if (window.TD_TEACHER) {
      el.innerHTML = `<div class="card">Loading… · Cargando…</div>`;
      loadRoster().then(() => { if (curView() === "liveclass") { el.innerHTML = teacherHtml(); loadTeacherSess(); } }).catch(() => { el.innerHTML = `<div class="card">Could not load the class list. Check your connection.</div>`; });
    } else {
      el.innerHTML = studentHtml();
      if (unsub) unsub();
      const listOnly = () => { const l = $("lc-list"); if (!l) { el.innerHTML = studentHtml(); return; } const tmp = document.createElement("div"); tmp.innerHTML = studentHtml(); l.replaceWith(tmp.querySelector("#lc-list")); };
      const { db, doc, onSnapshot } = FB(); const uid = FB().auth.currentUser.uid;
      unsub = onSnapshot(doc(db, "roster", uid), s => { const v = s.exists() ? s.data() : {}; MYCLASSES = Array.isArray(v.liveclasses) ? v.liveclasses : []; if (curView() === "liveclass") listOnly(); }, () => { });
    }
  }
  const refreshList = () => { const l = $("lc-list"); if (l) l.innerHTML = window.TD_TEACHER ? teacherListHtml() : studentHtml(); };
  setInterval(() => { if (curView() === "liveclass" && !window.TD_TEACHER) { const l = $("lc-list"); if (l && MYCLASSES.length) { const tmp = document.createElement("div"); tmp.innerHTML = studentHtml(); l.replaceWith(tmp.querySelector("#lc-list")); } } else if (curView() === "liveclass") { const l = $("lc-list"); if (l && !document.activeElement?.closest?.("#lc-list")) l.innerHTML = teacherListHtml(); } }, 60e3);

  function fillForm(c, whoIds) {
    $("lc-title").value = c.title || ""; $("lc-at").value = localInput(c.at); $("lc-dur").value = c.dur || 60; $("lc-level").value = c.level || "";
    $("lc-theme").value = c.theme || ""; $("lc-content").value = c.content || "";
    document.querySelectorAll('input[name="lc-leo"]').forEach(r => r.checked = r.value === (c.leo || "call"));
    document.querySelectorAll("#lc-who input").forEach(x => x.checked = whoIds.includes(x.value));
    $("lc-ftitle").textContent = "✏️ Edit class · Editar clase"; $("lc-cancel").hidden = false; $("lc-save").textContent = "💾 Save changes · Guardar cambios";
    $("lc-form").scrollIntoView({ behavior: "smooth", block: "start" });
  }
  function resetForm() { editing = null; const f = $("lc-form"); if (!f) return; f.outerHTML = formHtml(); }

  document.addEventListener("click", async e => {
    const t = e.target.closest && e.target.closest("button,a"); if (!t) return;
    if (t.id === "lc-tsess-r") { loadTeacherSess(); return; }
    if (t.dataset.lsCopy) { const x = recent().find(r => r.code === t.dataset.lsCopy); if (!x) return;
      try { await navigator.clipboard.writeText(shareText(x)); t.textContent = "✓ Copied · Copiado"; } catch (err) { t.textContent = x.code; } setTimeout(() => { if (t.isConnected) t.textContent = "📋 Copy link · Copiar"; }, 2500); return; }
    if (t.id === "ls-new") {
      const st = $("ls-st"); t.disabled = true; st.textContent = "Creating… · Creando…";
      try { const pl = sessionPlan(); const x = await api({ action: "create", title: $("ls-title").value.trim() || "Practice session", theme: pl.theme, level: pl.level, content: pl.content, name: window.TD_ME || "" });
        const item = { code: x.code, title: x.title, theme: x.theme, level: x.level, at: Date.now() }; const all = [item].concat(recent()).slice(0, 5);
        try { localStorage.setItem("td-my-sessions", JSON.stringify(all)); } catch (e) { }
        $("ls-made").innerHTML = all.map(madeHtml).join(""); st.textContent = "✓ Session ready. Send the code to your classmates, then join. · Sesión lista.";
      } catch (err) { st.textContent = String(err.message || err); }
      t.disabled = false; return;
    }
    if (t.id === "lc-qgo") {
      const p = new URLSearchParams({ room: $("lc-qroom").value.trim() || "teacher-test", level: $("lc-qlevel").value, theme: $("lc-qtheme").value.trim(), name: window.TD_ME || "", role: "teacher" });
      window.open("meet/?" + p.toString(), "_blank", "noopener"); return;
    }
    if (t.dataset.lcPick) { const k = t.dataset.lcPick; document.querySelectorAll("#lc-who input").forEach(x => { x.checked = k === "all" ? true : k === "none" ? false : (x.dataset.lv === k ? true : x.checked); }); return; }
    if (t.id === "lc-cancel") { resetForm(); return; }
    if (t.dataset.lcEdit) { const e2 = teacherClasses().find(x => x.c.id === t.dataset.lcEdit); if (e2) { editing = e2.c; fillForm(e2.c, e2.who.map(w => w.id)); } return; }
    if (t.dataset.lcDel) {
      if (t.dataset.sure !== "1") { t.dataset.sure = "1"; t.textContent = "Sure? Delete · ¿Seguro?"; setTimeout(() => { if (t.isConnected) { t.dataset.sure = ""; t.textContent = "🗑️ Delete"; } }, 4000); return; }
      const e2 = teacherClasses().find(x => x.c.id === t.dataset.lcDel); if (!e2) return;
      t.disabled = true; t.textContent = "Deleting…";
      try { await writeClass({ ...e2.c, deleted: true }, []); refreshList(); } catch (err) { t.disabled = false; t.textContent = "Could not delete. Try again."; }
    }
  });
  document.addEventListener("submit", async e => {
    if (e.target.id === "ls-join") { e.preventDefault();
      const code = $("ls-code").value.toUpperCase().replace(/[^A-Z0-9]/g, ""); const st = $("ls-jst");
      if (code.length < 4) { st.textContent = "Write the code your classmate sent you. · Escribe el código."; $("ls-code").focus(); return; }
      window.open(sessUrl({ code }), "_blank", "noopener"); st.textContent = ""; return; }
    if (e.target.id !== "lc-form") return; e.preventDefault();
    const st = $("lc-st"), title = $("lc-title").value.trim(), at = new Date($("lc-at").value).getTime();
    const who = [...document.querySelectorAll("#lc-who input:checked")].map(x => x.value);
    if (!title) { st.textContent = "Write a title. · Escribe un título."; $("lc-title").focus(); return; }
    if (!at) { st.textContent = "Choose the date and time. · Elige fecha y hora."; return; }
    if (!who.length) { st.textContent = "Invite at least one student. · Invita al menos a un alumno."; return; }
    const cls = { id: editing ? editing.id : newId(), v: (editing ? (editing.v || 1) : 0) + 1, title, at, dur: Math.max(10, Math.min(240, +$("lc-dur").value || 60)),
      level: $("lc-level").value, theme: $("lc-theme").value.trim(), content: $("lc-content").value.trim().slice(0, 3000),
      leo: (document.querySelector('input[name="lc-leo"]:checked') || {}).value || "call", by: window.TD_ME || "Teacher Dario" };
    const btn = $("lc-save"); btn.disabled = true; st.textContent = "Saving… · Guardando…";
    try { await writeClass(cls, who); st.textContent = `✓ Saved. ${who.length} student${who.length === 1 ? "" : "s"} invited. · Guardado.`; refreshList(); setTimeout(resetForm, 1200); }
    catch (err) { st.textContent = "Could not save. Check your connection and try again. · No se pudo guardar."; btn.disabled = false; }
  });

  if (typeof VIEWS !== "undefined" && !VIEWS.some(x => x[0] === "liveclass")) {
    VIEWS.splice(1, 0, ["liveclass", "Live class", '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3z"/>']);
    const lib = document.getElementById("v-library"); if (lib && !document.getElementById("v-liveclass")) { const s = document.createElement("section"); s.className = "view"; s.id = "v-liveclass"; s.setAttribute("aria-label", "Live class"); lib.parentNode.appendChild(s); }
    const tabs = document.getElementById("tabs"); if (tabs) tabs.style.gridTemplateColumns = "repeat(" + VIEWS.length + ",1fr)";
    if (typeof render === "function") { const base = render; render = function () { remember(); base.apply(this, arguments); draw(); }; try { render(); } catch (e) { } }
  }
})();
