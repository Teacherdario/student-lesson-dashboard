/* Smart Results · 🎥 Live class: a dashboard section that opens the live meeting room (/meet/)
   with the student's level and the theme of the section they were just studying. */
(function () {
  const esc = t => String(t == null ? "" : t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const LV = ["A1", "A2", "B1", "B2", "C1", "C2"];
  const label = id => { const v = (typeof VIEWS !== "undefined" ? VIEWS : []).find(x => x[0] === id); return v ? v[1] : id; };
  function themeNow(id) {
    if (id === "phrasal" && window.PVC && window.PV_UNITS) { const n = PVC.state().u, u = n && PV_UNITS.find(x => x.n === n);
      if (u) return `Phrasal verbs, Unit ${u.n}: ${u.t} (particles ${u.p.map(p => p[0]).join(", ")}; verbs like ${u.p.map(p => p[4][0][0]).join(", ")})`; }
    return label(id);
  }
  function remember() { try { const id = curView(); if (id && id !== "liveclass") localStorage.setItem("td-last-view", id); } catch (e) { } }
  const lvl = () => LV.includes(window.TD_LEVEL) ? window.TD_LEVEL : (localStorage.getItem("td-meet-level") || "");
  function html() {
    const lv = lvl(), th = themeNow(localStorage.getItem("td-last-view") || "course"), room = localStorage.getItem("td-meet-room") || (lv ? "class-" + lv.toLowerCase() : "class");
    return `<div class="card" style="max-width:720px">
      <h1 style="margin:0 0 8px">🎥 Live class · Clase en vivo</h1>
      <p class="sub">Join a video call with your classmates and Teacher Dario. Whenever you want, press <b>🤖 Call Leo</b>, the AI assistant who talks with you and helps you correct mistakes. · Entra a una videollamada y llama a Leo, el asistente con IA, solo cuando quieras practicar.</p>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;margin:16px 0">
        <label class="field"><span>Room · Sala</span><input id="lc-room" value="${esc(room)}" maxlength="40"></label>
        <label class="field"><span>Level · Nivel</span><select id="lc-level"><option value="">Choose · Elige</option>${LV.map(l => `<option${l === lv ? " selected" : ""}>${l}</option>`).join("")}</select></label>
      </div>
      <label class="field"><span>Theme · Tema (from your last section · de tu última sección)</span><input id="lc-theme" value="${esc(th)}" maxlength="140"></label>
      <p class="sub" style="margin-top:12px">💡 Everyone in the same room joins the same class. Use headphones. · Todos los que escriban la misma sala entran a la misma clase. Usa audífonos.</p>
      <div class="row" style="margin-top:12px"><button type="button" class="btn primary" id="lc-go">🎥 Join the live class · Entrar a la clase</button></div>
    </div>`;
  }
  function draw() { const el = document.getElementById("v-liveclass"); if (el && curView() === "liveclass") el.innerHTML = html(); }
  document.addEventListener("click", e => { if (!e.target.closest || !e.target.closest("#lc-go")) return;
    const p = new URLSearchParams({ room: document.getElementById("lc-room").value.trim() || "class", level: document.getElementById("lc-level").value, theme: document.getElementById("lc-theme").value.trim(), name: window.TD_ME || "", role: window.TD_TEACHER ? "teacher" : "student" });
    window.open("meet/?" + p.toString(), "_blank", "noopener"); });
  if (typeof VIEWS !== "undefined" && !VIEWS.some(x => x[0] === "liveclass")) {
    VIEWS.splice(1, 0, ["liveclass", "Live class", '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3z"/>']);
    const lib = document.getElementById("v-library"); if (lib && !document.getElementById("v-liveclass")) { const s = document.createElement("section"); s.className = "view"; s.id = "v-liveclass"; s.setAttribute("aria-label", "Live class"); lib.parentNode.appendChild(s); }
    const tabs = document.getElementById("tabs"); if (tabs) tabs.style.gridTemplateColumns = "repeat(" + VIEWS.length + ",1fr)";
    if (typeof render === "function") { const base = render; render = function () { remember(); base.apply(this, arguments); draw(); }; try { render(); } catch (e) { } }
  }
})();
