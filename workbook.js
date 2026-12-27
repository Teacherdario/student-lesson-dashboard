/* Teacher Dario · 📒 Digital Workbook — one interactive workbook per level (A1–C2).
   Each unit (one per reading lesson) has 7 sections: vocabulary · grammar · find the mistake · word order ·
   extra reading · dictation · writing. Auto-checked, saved progress, printable. New content lives in wb-*.js. */
(function () {
  if (typeof LESSONS === "undefined") return;
  const LV = ["A1", "A2", "B1", "B2", "C1", "C2"];
  const NAME = { A1: "Beginner", A2: "Elementary", B1: "Intermediate", B2: "Upper-intermediate", C1: "Advanced", C2: "Proficiency" };
  const E = t => String(t == null ? "" : t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const rnd = seed => { let h = 2166136261; for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 100000) / 100000; }; };
  const shuf = (a, r) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const norm = s => String(s || "").toLowerCase().replace(/[’‘`]/g, "'").replace(/[.,!?;:"“”()]/g, " ").replace(/\s+/g, " ").trim();
  const okAns = (v, ans) => { const n = norm(v); return n !== "" && String(ans).split("|").some(a => norm(a) === n); };
  const SPK = "speechSynthesis" in window;
  const say = (t, r) => { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = "en-US"; u.rate = r || .9; speechSynthesis.speak(u); } catch (e) { } };
  const st = () => { if (typeof S === "undefined") return {}; return S.wb || (S.wb = {}); };
  const U = id => { const s = st(); return s[id] || (s[id] = {}); };
  const persist = () => { try { save(); } catch (e) { } };
  const xp = n => { try { window.dispatchEvent(new CustomEvent("td-xp", { detail: { n, src: "workbook" } })); } catch (e) { } };
  const miss = d => { try { window.dispatchEvent(new CustomEvent("td-miss", { detail: Object.assign({ src: "workbook" }, d) })); } catch (e) { } };
  const ALLL = () => window.ALL_LESSONS || LESSONS;
  const myLevels = () => { if (window.TD_TEACHER || !(window.TD_CODES || []).length) return LV; return LV.filter(l => (window.TD_WB || []).includes(l)); };
  const V = { lv: null, id: null, open: {} };

  /* ---------- build a unit from lesson + workbook data ---------- */
  function build(l) {
    const W = (window.WB || {})[l.id] || {}; const r = rnd(l.id + "wb"); const keys = Object.keys(l.g || {});
    const voc = shuf(keys, r).slice(0, 8).map(k => ({ k, m: l.g[k] }));
    const vopts = shuf(voc.map(v => v.k), r);
    const k0 = LV.indexOf(l.level), cand = l.s.filter(t => { const n = t.split(/\s+/).length; return n >= 5 && n <= 13 + k0 * 4 && !/["“]/.test(t); }).sort((x, y) => x.split(/\s+/).length - y.split(/\s+/).length);
    const short = cand.length >= 5 ? cand : l.s.filter(t => !/["“]/.test(t)).sort((x, y) => x.length - y.length);
    const ord = shuf(short.slice(0, 6), r).slice(0, 3).map(t => { const w = t.replace(/[.!?]$/, "").split(/\s+/); return { t, w, sh: shuf(w.map((x, i) => i), rnd(t)) }; });
    const dic = shuf(short.filter(t => !ord.some(o => o.t === t)), r).slice(0, 2);
    const k = LV.indexOf(l.level);
    return { voc, vopts, gap: W.g || [], err: W.e || [], ord, rd: W.r, dic, wr: W.w, wmin: [30, 50, 80, 120, 150, 180][k] || 50 };
  }
  const SECS = [["voc", "📚", "Vocabulary", "Vocabulario"], ["gap", "✍️", "Grammar in practice", "Gramática en práctica"], ["err", "🔍", "Find the mistake", "Encuentra el error"], ["ord", "🧩", "Put the words in order", "Ordena las palabras"], ["rd", "📖", "Extra reading", "Lectura extra"], ["dic", "🎧", "Listen and write", "Escucha y escribe"], ["wr", "📝", "Writing", "Escritura"]];
  /* photo of the lesson, the same one the library shows */
  const photo = (l, cls, lazy) => typeof PHOTOS !== "undefined" && PHOTOS[l.id] ? `<img class="${cls}" src="${PHOTOS[l.id].src}" alt="" width="600" height="400"${lazy ? ' loading="lazy"' : ""}>` : "";
  const total = (B, s) => s === "voc" ? B.voc.length : s === "gap" ? B.gap.length : s === "err" ? B.err.length : s === "ord" ? B.ord.length : s === "rd" ? (B.rd ? B.rd[2].length : 0) : s === "dic" ? B.dic.length : s === "wr" ? (B.wr ? 1 : 0) : 0;
  function score(l, ext) { const B = build(l), u = ext ? (ext[l.id] || {}) : U(l.id); let ok = 0, n = 0; SECS.forEach(([s]) => { const t = total(B, s); n += t; ok += Math.min(t, (u[s] && u[s].ok) || 0); }); return { ok, n, pct: n ? Math.round(ok / n * 100) : 0 }; }

  /* ---------- sections ---------- */
  function secHtml(l, B, s) {
    const u = U(l.id), d = u[s] || {}, a = d.a || {}, done = d.done;
    const mark = (i, good) => done ? (good ? ' wb-ok' : ' wb-no') : "";
    if (s === "voc") return `<p class="wb-ins">Choose the word for each meaning. · Elige la palabra para cada significado.</p><ol class="wb-list">${B.voc.map((v, i) => `<li class="${mark(i, a[i] === v.k)}"><span>${E(v.m)}</span><select data-wb-in="${i}" aria-label="Word ${i + 1}"><option value="">—</option>${B.vopts.map(o => `<option ${a[i] === o ? "selected" : ""}>${E(o)}</option>`).join("")}</select>${done && a[i] !== v.k ? `<b class="wb-fix">${E(v.k)}</b>` : ""}</li>`).join("")}</ol>`;
    if (s === "gap") return `<p class="wb-ins">Complete with the correct form. · Completa con la forma correcta.</p><ol class="wb-list">${B.gap.map((g, i) => { const [pre, post] = g[0].split("___"); const good = okAns(a[i], g[1]); return `<li class="${mark(i, good)}"><span>${E(pre)}<input data-wb-in="${i}" value="${E(a[i] || "")}" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Answer ${i + 1}">${E(post)}</span>${done && !good ? `<b class="wb-fix">${E(g[1].split("|")[0])}</b>` : ""}</li>`; }).join("")}</ol>`;
    if (s === "err") return `<p class="wb-ins">Tap the word that is wrong. · Toca la palabra incorrecta.</p><ol class="wb-list">${B.err.map((x, i) => { const toks = x[0].split(/\s+/); const pick = a[i]; return `<li class="${pick != null ? (toks[pick] && toks[pick].replace(/^[^\w'-]+|[^\w'-]+$/g, "") === x[1] ? " wb-ok" : " wb-no") : ""}"><span class="wb-toks">${toks.map((t, j) => `<button type="button" class="wb-tok ${pick === j ? "sel" : ""}" data-wb-tok="${i}" data-j="${j}" ${pick != null ? "disabled" : ""}>${E(t)}</button>`).join(" ")}</span>${pick != null ? `<span class="wb-corr">✗ <s>${E(x[1])}</s> → ✓ <b>${E(String(x[2]).replace(/\|/g, " / "))}</b></span>` : ""}</li>`; }).join("")}</ol>`;
    if (s === "ord") return `<p class="wb-ins">Tap the words in the correct order. · Toca las palabras en el orden correcto.</p><ol class="wb-list">${B.ord.map((o, i) => { const sel = a[i] || []; const built = sel.map(j => o.w[j]).join(" "); const good = built === o.w.join(" "); return `<li class="${sel.length === o.w.length ? (good ? " wb-ok" : " wb-no") : ""}"><div class="wb-built">${E(built) || "<span class='sub'>…</span>"}</div><div class="wb-toks">${o.sh.map(j => `<button type="button" class="wb-tok" data-wb-ord="${i}" data-j="${j}" ${sel.includes(j) ? "disabled" : ""}>${E(o.w[j])}</button>`).join(" ")}</div>${sel.length ? `<button type="button" class="btn ghost sm" data-wb-undo="${i}">↺ Reset</button>` : ""}${sel.length === o.w.length && !good ? `<b class="wb-fix">${E(o.t)}</b>` : ""}</li>`; }).join("")}</ol>`;
    if (s === "rd") { if (!B.rd) return ""; return `<h3 class="wb-rt">${E(B.rd[0])}</h3><div class="wb-text" lang="en">${E(B.rd[1])}</div>${SPK ? `<button type="button" class="btn ghost sm" data-wb-say="rd">🔊 Listen · Escuchar</button>` : ""}<p class="wb-ins">True or false? · ¿Verdadero o falso?</p><ol class="wb-list">${B.rd[2].map((q, i) => `<li class="${a[i] != null ? (a[i] === q[1] ? " wb-ok" : " wb-no") : ""}"><span>${E(q[0])}</span><span class="wb-tf"><button type="button" class="chip ${a[i] === 1 ? "on" : ""}" data-wb-tf="${i}" data-v="1" ${a[i] != null ? "disabled" : ""}>True</button><button type="button" class="chip ${a[i] === 0 ? "on" : ""}" data-wb-tf="${i}" data-v="0" ${a[i] != null ? "disabled" : ""}>False</button></span></li>`).join("")}</ol>`; }
    if (s === "dic") return `<p class="wb-ins">Listen and write the sentence. · Escucha y escribe la oración.</p><ol class="wb-list">${B.dic.map((t, i) => { const good = norm(a[i]) === norm(t); return `<li class="${mark(i, good)}"><span class="wb-play">${SPK ? `<button type="button" class="btn ghost sm" data-wb-dic="${i}">🔊</button><button type="button" class="btn ghost sm" data-wb-dic="${i}" data-slow="1">🐢</button>` : ""}</span><input class="wb-long" data-wb-in="${i}" value="${E(a[i] || "")}" autocomplete="off" spellcheck="false" aria-label="Sentence ${i + 1}">${done && !good ? `<b class="wb-fix">${E(t)}</b>` : ""}</li>`; }).join("")}</ol>`;
    if (s === "wr") { const txt = a.t || ""; const n = txt.trim() ? txt.trim().split(/\s+/).length : 0; const used = Object.keys(l.g).filter(w => new RegExp("\\b" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "i").test(txt)); return `<p class="wb-task">${E(B.wr)}</p><textarea data-wb-wr rows="7" lang="en" spellcheck="true" placeholder="Write here… · Escribe aquí…">${E(txt)}</textarea><p class="sub">Words · Palabras: <b data-wb-n>${n}</b> / ${B.wmin}+ · Unit words used · Palabras de la unidad: <b>${used.length}</b>${used.length ? " (" + used.map(E).join(", ") + ")" : ""}</p>${d.done && !d.ok ? `<p class="wb-warn">✍️ Write at least ${B.wmin} words to complete this section. · Escribe al menos ${B.wmin} palabras para completar esta sección.</p>` : d.done ? `<p class="wb-good">✅ Saved · Guardado</p>` : ""}<p class="sub">💡 Tip: use the grammar of this unit and at least 3 words from the vocabulary. · Usa la gramática de la unidad y al menos 3 palabras del vocabulario.</p>`; }
    return "";
  }
  const needsCheck = s => ["voc", "gap", "dic", "wr"].includes(s);

  function unitHtml(l) {
    const B = build(l), u = U(l.id), sc = score(l), Ls = ALLL().filter(x => x.level === l.level), i = Ls.indexOf(l);
    return `<div class="row wb-nav"><button class="btn ghost" data-wb="lv" data-v="${l.level}">← Workbook ${l.level}</button><span class="sub">Unit ${i + 1} / ${Ls.length}</span><button class="btn ghost" data-wb="print">🖨️ Print · Imprimir</button></div>
    <div class="wb-head lv-${l.level}"><span class="wb-kick">Workbook ${l.level} · Unit ${i + 1} · ${E(l.topic)}</span><h1>${E(l.title)}</h1><p>📐 ${E(l.gr.t)}</p><div class="wb-bar"><i style="width:${sc.pct}%"></i></div><p class="wb-sc">${sc.ok} / ${sc.n} · ${sc.pct}%</p>${photo(l, "wb-hph")}</div>
    ${window.WBSTUDY ? WBSTUDY.html(l) : ""}
    ${SECS.map(([s, ic, en, es]) => { const t = total(B, s); if (!t) return ""; const d = u[s] || {}; const ok = Math.min(t, d.ok || 0); const open = V.open[l.id + s] != null ? V.open[l.id + s] : s === "voc"; return `<details class="card wb-sec" data-wb-sec="${s}" ${open ? "open" : ""}><summary><span class="wb-ic">${ic}</span><span><b>${en}</b><small>${es}</small></span><span class="wb-pill ${d.done || ok === t ? "done" : ""}">${ok}/${t}</span></summary><div class="wb-body">${secHtml(l, B, s)}
      ${needsCheck(s) ? `<div class="row"><button class="btn primary" data-wb="check" data-v="${s}">${s === "wr" ? "Save · Guardar" : "Check · Revisar"}</button>${d.done && s !== "wr" ? `<button class="btn ghost" data-wb="again" data-v="${s}">↺ Try again · Otra vez</button>` : ""}</div>` : (d.a && Object.keys(d.a).length ? `<div class="row"><button class="btn ghost" data-wb="again" data-v="${s}">↺ Try again · Otra vez</button></div>` : "")}</div></details>`; }).join("")}
    <div class="row wb-nav">${i > 0 ? `<button class="btn ghost" data-wb="unit" data-v="${Ls[i - 1].id}">← Unit ${i}</button>` : "<span></span>"}${i < Ls.length - 1 ? `<button class="btn primary" data-wb="unit" data-v="${Ls[i + 1].id}">Unit ${i + 2} →</button>` : ""}</div>`;
  }
  function levelHtml(lv) {
    const Ls = ALLL().filter(x => x.level === lv); const scs = Ls.map(score); const ok = scs.reduce((a, b) => a + b.ok, 0), n = scs.reduce((a, b) => a + b.n, 0); const pct = n ? Math.round(ok / n * 100) : 0;
    const lvs = myLevels();
    return `<div class="head"><div><h1>📒 Workbook</h1><p class="sub">Cuaderno de trabajo digital · Extra practice for every unit · Smart Results</p></div></div>
    ${lvs.length > 1 ? `<div class="seg wb-lvs" role="group" aria-label="Level">${lvs.map(x => `<button class="chip" data-wb="lv" data-v="${x}" aria-pressed="${x === lv}">${x}</button>`).join("")}</div>` : ""}
    <div class="wb-head lv-${lv}"><span class="wb-kick">${lv} · ${NAME[lv]}</span><h1>Workbook ${lv}</h1><p>${Ls.length} units · ${n} exercises · Vocabulary, grammar, reading, listening and writing</p><div class="wb-bar"><i style="width:${pct}%"></i></div><p class="wb-sc">${pct}% complete · completado</p></div>
    <div class="wb-units">${Ls.map((l, i) => `<button class="wb-ucard" type="button" data-wb="unit" data-v="${l.id}">${photo(l, "wb-uph", 1)}<span class="wb-un">Unit ${i + 1}</span><b>${E(l.title)}</b><small>${E(l.gr.t)}</small><span class="wb-bar sm"><i style="width:${scs[i].pct}%"></i></span><span class="sub">${scs[i].pct}%</span></button>`).join("")}</div>
    <p class="sub">💡 Each unit goes with the reading lesson of the same name. Do the lesson first, then the workbook. · Cada unidad acompaña a la lectura con el mismo nombre: primero la lección, luego el cuaderno.</p>${lv === "A1" && window.WBSTUDY ? WBSTUDY.credits() : ""}`;
  }
  function draw() {
    const el = document.getElementById("v-workbook"); if (!el) return;
    const lvs = myLevels(); if (!lvs.length) { el.innerHTML = `<div class="card"><p>No workbook assigned yet. Ask your teacher. · Aún no tienes cuaderno asignado; pídeselo a tu maestro.</p></div>`; return; }
    if (!V.lv || !lvs.includes(V.lv)) V.lv = lvs.includes(window.TD_LEVEL) ? window.TD_LEVEL : lvs[0];
    const l = V.id && ALLL().find(x => x.id === V.id && lvs.includes(x.level));
    el.innerHTML = l ? unitHtml(l) : levelHtml(V.lv);
  }
  function redraw(keepScroll) { const y = window.scrollY; draw(); if (keepScroll) window.scrollTo(0, y); }

  /* ---------- events ---------- */
  function collect(sec) { const out = {}; sec.querySelectorAll("[data-wb-in]").forEach(x => out[x.dataset.wbIn] = x.value); return out; }
  document.addEventListener("click", e => {
    if (e.target.closest("[data-wv]")) return;   // the picture study form has its own events (wb-study.js)
    const root = document.getElementById("v-workbook"); if (!root || !root.contains(e.target)) return;
    const l = V.id && ALLL().find(x => x.id === V.id); const b = e.target.closest("button"); if (!b) return;
    const a = b.dataset.wb;
    if (a === "lv") { V.lv = b.dataset.v; V.id = null; redraw(); window.scrollTo(0, 0); return; }
    if (a === "unit") { V.id = b.dataset.v; redraw(); window.scrollTo(0, 0); return; }
    if (a === "print") { const ds = root.querySelectorAll("details"); ds.forEach(d => d.open = true); document.body.classList.add("wb-printing"); setTimeout(() => { window.print(); setTimeout(() => document.body.classList.remove("wb-printing"), 500); }, 50); return; }
    if (!l) return; const B = build(l), u = U(l.id);
    if (a === "check") {
      const s = b.dataset.v, sec = b.closest("[data-wb-sec]"); const d = u[s] = u[s] || {};
      if (s === "wr") { const t = sec.querySelector("[data-wb-wr]").value; d.a = { t }; const n = t.trim() ? t.trim().split(/\s+/).length : 0; d.ok = n >= B.wmin ? 1 : 0; d.done = 1; if (d.ok) { xp(10); try { window.TRACK && TRACK.done && TRACK.done("📒", "Workbook " + l.level + " · " + l.title + " · writing"); } catch (er) { } } persist(); redraw(true); return; }
      d.a = collect(sec); let ok = 0;
      if (s === "voc") B.voc.forEach((v, i) => { if (d.a[i] === v.k) ok++; else miss({ w: v.k }); });
      if (s === "gap") B.gap.forEach((g, i) => { if (okAns(d.a[i], g[1])) ok++; else miss({ q: g[0], o: [g[1].split("|")[0]], a: 0 }); });
      if (s === "dic") B.dic.forEach((t, i) => { if (norm(d.a[i]) === norm(t)) ok++; });
      d.ok = ok; d.done = 1; xp(ok * 2); persist(); redraw(true); return;
    }
    if (a === "again") { const s = b.dataset.v; u[s] = {}; persist(); redraw(true); return; }
    if (b.dataset.wbTok != null) { const i = +b.dataset.wbTok, j = +b.dataset.j, d = u.err = u.err || { a: {} }; d.a = d.a || {}; d.a[i] = j; const x = B.err[i]; const good = B.err[i][0].split(/\s+/)[j].replace(/^[^\w'-]+|[^\w'-]+$/g, "") === x[1]; d.ok = Object.keys(d.a).filter(k => { const xx = B.err[k]; return xx && xx[0].split(/\s+/)[d.a[k]].replace(/^[^\w'-]+|[^\w'-]+$/g, "") === xx[1]; }).length; if (good) xp(2); else miss({ q: x[0], o: [x[2]], a: 0 }); persist(); redraw(true); return; }
    if (b.dataset.wbOrd != null) { const i = +b.dataset.wbOrd, j = +b.dataset.j, d = u.ord = u.ord || {}; d.a = d.a || {}; const sel = d.a[i] = d.a[i] || []; sel.push(j); const o = B.ord[i]; if (sel.length === o.w.length) { if (sel.map(k => o.w[k]).join(" ") === o.w.join(" ")) xp(3); } d.ok = B.ord.filter((oo, k) => (d.a[k] || []).map(q => oo.w[q]).join(" ") === oo.w.join(" ")).length; persist(); redraw(true); return; }
    if (b.dataset.wbUndo != null) { const d = u.ord || {}; if (d.a) d.a[b.dataset.wbUndo] = []; d.ok = B.ord.filter((oo, k) => ((d.a || {})[k] || []).map(q => oo.w[q]).join(" ") === oo.w.join(" ")).length; persist(); redraw(true); return; }
    if (b.dataset.wbTf != null) { const i = +b.dataset.wbTf, v = +b.dataset.v, d = u.rd = u.rd || {}; d.a = d.a || {}; d.a[i] = v; d.ok = B.rd[2].filter((q, k) => d.a[k] === q[1]).length; if (B.rd[2][i][1] === v) xp(2); else miss({ q: B.rd[2][i][0], o: [B.rd[2][i][1] ? "True" : "False"], a: 0 }); persist(); redraw(true); return; }
    if (b.dataset.wbSay) { say(B.rd[1]); return; }
    if (b.dataset.wbDic != null) { say(B.dic[+b.dataset.wbDic], b.dataset.slow ? .6 : .9); return; }
  });
  document.addEventListener("toggle", e => { const d = e.target; if (!d.matches || !d.matches("#v-workbook details[data-wb-sec]")) return; if (V.id) V.open[V.id + d.dataset.wbSec] = d.open; }, true);
  document.addEventListener("input", e => { const t = e.target; if (!t.matches || !t.matches("#v-workbook [data-wb-wr]")) return; const n = t.value.trim() ? t.value.trim().split(/\s+/).length : 0; const o = t.closest(".wb-body").querySelector("[data-wb-n]"); if (o) o.textContent = n; });

  /* ---------- styles ---------- */
  const css = document.createElement("style");
  css.textContent = `#v-workbook .wb-head{border-radius:18px;padding:18px 20px;margin:12px 0 16px;color:#fff;background:linear-gradient(135deg,#1f4e9c,#3a7bd5)}
#v-workbook .wb-head.lv-A2{background:linear-gradient(135deg,#1b7a5a,#33a37a)}#v-workbook .wb-head.lv-B1{background:linear-gradient(135deg,#b4531a,#e07b39)}#v-workbook .wb-head.lv-B2{background:linear-gradient(135deg,#7a2a8c,#a755c2)}#v-workbook .wb-head.lv-C1{background:linear-gradient(135deg,#8c1d3b,#c94a6a)}#v-workbook .wb-head.lv-C2{background:linear-gradient(135deg,#2c3e50,#4b6584)}
#v-workbook .wb-head h1{margin:4px 0;color:#fff}#v-workbook .wb-head p{margin:4px 0;opacity:.95}.wb-kick{font-size:.8rem;letter-spacing:.06em;text-transform:uppercase;opacity:.9}
.wb-bar{display:block;height:8px;border-radius:8px;background:rgba(255,255,255,.3);overflow:hidden;margin-top:8px}.wb-bar i{display:block;height:100%;background:#ffd54a}.wb-bar.sm{background:#e6ebf3}.wb-bar.sm i{background:#2e9b5f}.wb-sc{font-weight:700}
.wb-lvs{margin:8px 0}.wb-units{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:12px;margin-bottom:14px}
.wb-ucard{text-align:left;border:1px solid #dfe5ee;background:#fff;border-radius:14px;padding:12px 14px;display:grid;gap:4px;cursor:pointer;font:inherit;color:inherit}.wb-ucard:hover{border-color:#3a7bd5;box-shadow:0 2px 10px rgba(30,60,120,.1)}.wb-un{font-size:.75rem;color:#5d6779;text-transform:uppercase;letter-spacing:.05em}.wb-ucard small{color:#5d6779}
.wb-nav{justify-content:space-between;align-items:center;margin:8px 0}
.wb-sec{padding:0;margin-bottom:12px;overflow:hidden}.wb-sec>summary{display:flex;align-items:center;gap:12px;padding:14px 16px;cursor:pointer;list-style:none}.wb-sec>summary::-webkit-details-marker{display:none}.wb-sec>summary>span:nth-child(2){flex:1;display:grid}.wb-sec>summary small{color:#5d6779}
.wb-ic{font-size:1.4rem}.wb-pill{font-size:.8rem;font-weight:700;padding:3px 10px;border-radius:20px;background:#eef2f8;color:#445}.wb-pill.done{background:#d8f3e3;color:#1b7a3a}
.wb-body{padding:0 16px 16px}.wb-ins{font-weight:600;margin:4px 0 10px}.wb-list{padding-left:22px;display:grid;gap:10px;margin:0 0 12px}.wb-list li{line-height:1.7}
.wb-list li.wb-ok{background:#ecf9f1;border-radius:8px;padding:4px 8px}.wb-list li.wb-no{background:#fdeeee;border-radius:8px;padding:4px 8px}
.wb-list select,.wb-list input{font:inherit;padding:4px 8px;border:1px solid #c9d2e0;border-radius:8px;margin:0 4px;background:#fff;color:inherit}.wb-list input{width:9.5em}.wb-list input.wb-long{width:min(100%,32em)}
.wb-fix{display:inline-block;margin-left:8px;color:#1b7a3a}.wb-fix::before{content:"✓ "}
.wb-toks{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0}.wb-tok{font:inherit;border:1px solid #c9d2e0;background:#fff;border-radius:8px;padding:3px 9px;cursor:pointer;color:inherit}.wb-tok:disabled{opacity:.45;cursor:default}.wb-tok.sel{opacity:1;border-color:#b3261e;background:#fdeeee}
.wb-built{min-height:2em;border-bottom:2px dashed #c9d2e0;padding:2px 4px;margin-bottom:6px;font-weight:600}.wb-corr{display:block;font-size:.95rem}.wb-corr s{color:#b3261e}.wb-corr b{color:#1b7a3a}
.wb-rt{margin:4px 0 8px}.wb-text{background:#fbfaf6;border:1px solid #ece6d6;border-radius:12px;padding:14px 16px;line-height:1.75;margin-bottom:8px;font-size:1.05rem}
.wb-tf{display:inline-flex;gap:6px;margin-left:8px}.wb-tf .chip.on{background:#1f4e9c;color:#fff}.wb-play{display:inline-flex;gap:4px;margin-right:6px}
.wb-task{background:#f2f7ff;border-radius:10px;padding:10px 14px;font-weight:600}#v-workbook textarea{width:100%;box-sizing:border-box;font:inherit;padding:10px;border:1px solid #c9d2e0;border-radius:10px;line-height:1.6}
.wb-warn{color:#b3261e;font-weight:600}.wb-good{color:#1b7a3a;font-weight:600}.btn.sm{padding:4px 10px;font-size:.9rem}
@media print{body.wb-printing *{visibility:hidden!important}body.wb-printing #v-workbook,body.wb-printing #v-workbook *{visibility:visible!important}body.wb-printing #v-workbook{position:absolute;left:0;top:0;width:100%}body.wb-printing .wb-nav,body.wb-printing .wb-play,body.wb-printing [data-wb]{display:none!important}body.wb-printing .wb-head{color:#000;background:none!important;border:2px solid #000}body.wb-printing .wb-head h1{color:#000}}`;
  document.head.appendChild(css);

  /* ---------- register the view (after Book) ---------- */
  if (typeof VIEWS !== "undefined" && !VIEWS.some(x => x[0] === "workbook")) {
    const at = VIEWS.findIndex(x => x[0] === "book"); VIEWS.splice(at >= 0 ? at + 1 : VIEWS.length, 0, ["workbook", "Workbook", '<path d="M6 3h11a2 2 0 0 1 2 2v16H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M8 3v18M11 8h5M11 12h5"/>']);
    const lib = document.getElementById("v-library"); if (lib && !document.getElementById("v-workbook")) { const sec = document.createElement("section"); sec.className = "view"; sec.id = "v-workbook"; sec.setAttribute("aria-label", "Workbook"); lib.parentNode.insertBefore(sec, lib); }
    const tabs = document.getElementById("tabs"); if (tabs) tabs.style.gridTemplateColumns = "repeat(" + VIEWS.length + ",1fr)";
    if (typeof render === "function") { const base = render; render = function () { base.apply(this, arguments); if (location.hash.slice(1) === "workbook") draw(); }; }
  }
  window.addEventListener("hashchange", () => { if (location.hash.slice(1) === "workbook") draw(); });
  window.WORKBOOK = { draw, build, score, open: (id) => { const l = ALLL().find(x => x.id === id); if (l) { V.lv = l.level; V.id = id; } location.hash = "#workbook"; draw(); } };
})();
