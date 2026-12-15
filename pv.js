/* Teacher Dario · 🔤 Phrasal Verbs course: 15 units. Each unit = 5 particles that share one function → 20 flashcards → matching → fill the gaps → reading → speaking → writing. Data in pv-data.js (window.PV_UNITS). */
(function () {
  const U = () => window.PV_UNITS || [];
  const KEY = "td-pv";
  const esc = t => String(t == null ? "" : t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  let P = {}; try { P = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { P = {}; }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) { } };
  const up = n => P[n] || (P[n] = {});
  const STEPS = [["p", "🔤", "Particles", "Partículas"], ["f", "🃏", "Flashcards", "Tarjetas"], ["m", "🔗", "Matching", "Relacionar"], ["g", "✏️", "Fill the gaps", "Completar"], ["r", "📖", "Reading", "Lectura"], ["s", "🎤", "Speaking", "Pronunciación"], ["w", "📝", "Writing", "Escritura"]];
  const isDone = (n, k) => { const x = (P[n] || {})[k]; return !!(x && (x === 1 || x.done)); };
  const pct = n => Math.round(100 * STEPS.filter(s => isDone(n, s[0])).length / STEPS.length);
  const log = (ic, t) => { try { window.TRACK && TRACK.done && TRACK.done(ic, t); } catch (e) { } };
  const verbs = u => u.p.flatMap(p => p[4].map(v => ({ pv: v[0], en: v[1], es: v[2], ex: v[3], part: p[0], ic: p[3] })));
  const unit = n => U().find(u => u.n === n);

  /* ---------- voice ---------- */
  let VO = null; const pickV = () => { try { const vs = speechSynthesis.getVoices(); VO = vs.find(v => /^en[-_]US/i.test(v.lang) && /google|samantha|natural/i.test(v.name)) || vs.find(v => /^en[-_]US/i.test(v.lang)) || vs.find(v => /^en/i.test(v.lang)) || null; } catch (e) { } };
  try { pickV(); speechSynthesis.onvoiceschanged = pickV; } catch (e) { }
  function say(t, rate) { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(String(t)); u.lang = "en-US"; if (VO) u.voice = VO; u.rate = rate || .9; speechSynthesis.speak(u); } catch (e) { } }
  const REC = window.SpeechRecognition || window.webkitSpeechRecognition;

  /* ---------- phrasal-verb detection (any tense, object in the middle allowed) ---------- */
  const IRR = { stand: "stood", sit: "sat", lie: "lay lain lying", put: "", fall: "fell fallen", come: "came", get: "got gotten", let: "", go: "went gone goes", take: "took taken", run: "ran", drive: "drove driven", give: "gave given", bring: "brought", swim: "swam swum", break: "broke broken", see: "saw seen", eat: "ate eaten", sell: "sold", wear: "wore worn", pay: "paid", burn: "burnt", write: "wrote written", read: "", sleep: "slept", set: "", shut: "", hang: "hung", cut: "", die: "dying", throw: "threw thrown", tear: "tore torn", tell: "told", leave: "left", think: "thought", dig: "dug", hold: "held", keep: "kept", win: "won", speak: "spoke spoken", make: "made", blow: "blew blown", stick: "stuck", deal: "dealt", split: "", catch: "caught", sink: "sank sunk", fit: "", bog: "bogged", have: "has had", do: "did done does", find: "found", grow: "grew grown", know: "knew known", fly: "flew flown flies", buy: "bought", lose: "lost", feel: "felt", hear: "heard", wake: "woke woken", ride: "rode ridden", fight: "fought", send: "sent", spend: "spent", build: "built", lay: "laid" };
  function forms(v) { const f = new Set([v, v + "s", v + "es", v + "ed", v + "d", v + "ing"]); if (/e$/.test(v)) { f.add(v.slice(0, -1) + "ing"); } if (/[^aeiou]y$/.test(v)) { f.add(v.slice(0, -1) + "ies"); f.add(v.slice(0, -1) + "ied"); }
    if (/[^aeiou][aeiou][bdgklmnprtz]$/.test(v)) { const d = v + v.slice(-1); f.add(d + "ed"); f.add(d + "ing"); } (IRR[v] || "").split(" ").filter(Boolean).forEach(x => f.add(x)); return [...f]; }
  const RX = {}; function pvRx(pv) { if (RX[pv]) return RX[pv]; const w = pv.split(" "), v = w[0], rest = w.slice(1).join("(?:\\s+[\\w'’-]+)?\\s+"); return RX[pv] = new RegExp("\\b(?:" + forms(v).join("|") + ")\\b(?:\\s+[\\w'’-]+){0,3}?\\s+" + rest + "\\b", "i"); }
  const found = (text, list) => list.filter(x => pvRx(x.pv).test(text));
  const norm = t => String(t).toLowerCase().replace(/[’']/g, "'").replace(/[^a-z' ]+/g, " ").replace(/\s+/g, " ").trim();
  function hiPV(text, list) { let h = esc(text); list.forEach(x => { h = h.replace(new RegExp("(" + pvRx(x.pv).source + ")", "gi"), "<b class=\"pv-hl\">$1</b>"); }); return h; }

  /* ---------- state ---------- */
  const V = { u: null, step: "p", fc: 0, flip: false, fcOrder: null, m: null, gAns: {}, gChecked: false, rAns: {}, rChecked: false, sRes: {}, sFree: {}, rec: null, recId: null, wMsg: "" };
  function openUnit(n, step) { V.u = n; V.step = step || firstOpen(n); V.fc = 0; V.flip = false; V.fcOrder = null; V.m = null; V.gAns = {}; V.gChecked = false; V.rAns = {}; V.rChecked = false; V.sRes = {}; V.sFree = {}; V.wMsg = ""; draw(); scrollTop(); }
  const firstOpen = n => (STEPS.find(s => !isDone(n, s[0])) || STEPS[0])[0];
  const scrollTop = () => { const el = document.getElementById("v-phrasal"); if (el) try { el.scrollIntoView({ block: "start" }); } catch (e) { } };
  function setStep(k) { V.step = k; V.flip = false; draw(); scrollTop(); }
  function markDone(k, val, msg) { const p = up(V.u); const was = isDone(V.u, k); p[k] = val || 1; save(); if (!was && msg) log("🔤", `Phrasal verbs · Unit ${V.u} · ${msg}`); }

  /* ---------- views ---------- */
  function homeHTML() { const L = U(), tot = L.reduce((a, u) => a + pct(u.n), 0) / Math.max(1, L.length);
    return `<div class="pv"><header class="pv-hero"><div><p class="pv-kick">Course · Curso</p><h1>🔤 Phrasal Verbs</h1><p class="pv-sub">15 units · 300 phrasal verbs. Each unit groups 5 particles with the <b>same function</b>, so you learn the logic behind the verbs. · 15 unidades. Cada unidad agrupa 5 partículas con la <b>misma función</b> para que entiendas la lógica.</p>
      <div class="pv-bar"><i style="width:${Math.round(tot)}%"></i></div><p class="pv-sub">${Math.round(tot)}% of the course · del curso</p></div></header>
      <div class="pv-units">${L.map(u => { const c = pct(u.n); return `<button type="button" class="pv-unit${c === 100 ? " done" : ""}" data-pv="open" data-v="${u.n}"><span class="pv-uic">${u.ic}</span><span class="pv-un">Unit ${u.n}</span><b>${esc(u.t)}</b><small>${esc(u.es)}</small><span class="pv-parts">${u.p.map(p => `<i>${esc(p[0])}</i>`).join("")}</span><span class="pv-mini"><i style="width:${c}%"></i></span><span class="pv-pc">${c === 100 ? "✅ Done · Terminada" : c ? c + "%" : "Start · Empezar →"}</span></button>`; }).join("")}</div></div>`; }

  function stepNav() { const n = V.u; return `<nav class="pv-steps" aria-label="Unit sections">${STEPS.map((s, i) => `<button type="button" data-pv="step" data-v="${s[0]}" aria-current="${V.step === s[0] ? "step" : "false"}" class="${isDone(n, s[0]) ? "ok" : ""}"><span>${isDone(n, s[0]) ? "✓" : i + 1}</span>${s[1]} ${s[2]}<small>${s[3]}</small></button>`).join("")}</nav>`; }
  function nextBtn() { const i = STEPS.findIndex(s => s[0] === V.step); const nx = STEPS[i + 1]; return nx ? `<button type="button" class="pv-btn" data-pv="step" data-v="${nx[0]}">Next · Siguiente: ${nx[1]} ${nx[2]} →</button>` : (V.u < U().length ? `<button type="button" class="pv-btn" data-pv="open" data-v="${V.u + 1}">Next unit · Siguiente unidad →</button>` : `<button type="button" class="pv-btn" data-pv="home">🏁 Course map · Mapa del curso</button>`); }

  function unitHTML() { const u = unit(V.u); if (!u) return homeHTML();
    const body = { p: particlesHTML, f: flashHTML, m: matchHTML, g: gapsHTML, r: readHTML, s: speakHTML, w: writeHTML }[V.step](u);
    return `<div class="pv"><div class="pv-top"><button type="button" class="pv-btn g sm" data-pv="home">← Units · Unidades</button><span class="pv-ut">${u.ic} Unit ${u.n} · <b>${esc(u.t)}</b></span><span class="pv-pcb">${pct(u.n)}%</span></div>${stepNav()}<section class="pv-body">${body}</section></div>`; }

  function particlesHTML(u) {
    return `<h2>🔤 The 5 particles · Las 5 partículas</h2><div class="pv-fn"><b>Function · Función:</b> ${esc(u.fn)}<br><em>${esc(u.fnes)}</em></div>
    <div class="pv-pgrid">${u.p.map(p => `<article class="pv-pcard"><div class="pv-pbig"><span>${p[3]}</span><b>${esc(p[0].toUpperCase())}</b><button type="button" class="pv-say" data-pv="say" data-v="${esc(p[0])}" aria-label="Listen to ${esc(p[0])}">🔊</button></div><p><b>${esc(p[1])}</b><br><em>${esc(p[2])}</em></p>
      <p class="pv-arrow">${esc(p[0])} → </p><div class="pv-chips">${p[4].map(v => `<button type="button" data-pv="say" data-v="${esc(v[0])}">${esc(v[0])}</button>`).join("")}</div></article>`).join("")}</div>
    <p class="pv-tip">💡 Tip: when you see a new phrasal verb with one of these particles, ask yourself: does it have this meaning? · Cuando veas un phrasal verb nuevo con estas partículas, pregúntate si tiene este significado.</p>
    <div class="pv-row">${isDone(u.n, "p") ? "" : `<button type="button" class="pv-btn" data-pv="pdone">✓ I understand · Entendido</button>`}${nextBtn()}</div>`; }

  function flashHTML(u) { const L = verbs(u); if (!V.fcOrder) V.fcOrder = L.map((_, i) => i); const i = Math.max(0, Math.min(L.length - 1, V.fc)), v = L[V.fcOrder[i]];
    const seen = (up(u.n).fs = up(u.n).fs || []); if (!seen.includes(V.fcOrder[i])) { seen.push(V.fcOrder[i]); save(); if (seen.length >= L.length && !isDone(u.n, "f")) markDone("f", 1, "Flashcards: all 20 seen"); }
    return `<h2>🃏 Flashcards <small>${i + 1} / ${L.length}</small></h2><p class="pv-sub">Tap the card to see the meaning. · Toca la tarjeta para ver el significado. (${seen.length}/${L.length} seen · vistas)</p>
    <div class="pv-fcw"><button type="button" class="pv-fc${V.flip ? " flip" : ""}" data-pv="flip" aria-label="Flip card"><div class="pv-fcf"><span class="pv-tag">${v.ic} ${esc(v.part)}</span><b>${esc(v.pv)}</b><small>Tap to flip · Toca para voltear</small></div>
      <div class="pv-fcb"><span class="pv-tag">${esc(v.pv)}</span><p class="pv-mean">${esc(v.en)}</p><p class="pv-es">🇲🇽 ${esc(v.es)}</p><p class="pv-ex">“${hiPV(v.ex, [v])}”</p></div></button></div>
    <div class="pv-row c"><button type="button" class="pv-btn g" data-pv="fc" data-v="-1" ${i === 0 ? "disabled" : ""}>← Back</button><button type="button" class="pv-btn g" data-pv="say" data-v="${esc(v.pv)}">🔊 Word</button><button type="button" class="pv-btn g" data-pv="say" data-v="${esc(v.ex)}">🔊 Sentence</button><button type="button" class="pv-btn g" data-pv="fcshuf">🔀 Shuffle</button><button type="button" class="pv-btn" data-pv="fc" data-v="1" ${i === L.length - 1 ? "disabled" : ""}>Next →</button></div>
    <div class="pv-dots">${L.map((_, k) => `<i class="${seen.includes(V.fcOrder[k]) ? "s" : ""}${k === i ? " c" : ""}"></i>`).join("")}</div>
    ${isDone(u.n, "f") ? `<div class="pv-row">${nextBtn()}</div>` : ""}`; }

  function matchInit(u) { const L = shuf(verbs(u)); V.m = { rounds: [0, 1, 2, 3].map(r => L.slice(r * 5, r * 5 + 5)), r: 0, sel: null, ok: {}, miss: {}, first: 0, wrong: null }; }
  function matchHTML(u) { if (!V.m) matchInit(u); const M = V.m;
    if (M.r >= 4) { const sc = M.first; return `<h2>🔗 Matching · Relacionar</h2><div class="pv-res"><div class="pv-big">${sc}/20</div><p>${sc >= 16 ? "Excellent! · ¡Excelente!" : sc >= 12 ? "Good job! · ¡Bien hecho!" : "Keep practising · Sigue practicando"}<br><small>Correct on the first try · Correctas al primer intento</small></p><div class="pv-row"><button type="button" class="pv-btn g" data-pv="mreset">🔁 Again · Otra vez</button>${nextBtn()}</div></div>`; }
    const R = M.rounds[M.r]; if (!M.right || M.right.r !== M.r) M.right = { r: M.r, list: shuf(R) };
    return `<h2>🔗 Matching <small>Round · Ronda ${M.r + 1}/4</small></h2><p class="pv-sub">Tap a phrasal verb, then tap its meaning. · Toca un phrasal verb y luego su significado.</p>
    <div class="pv-match"><div>${R.map(v => `<button type="button" class="pv-mi${M.ok[v.pv] ? " ok" : ""}${M.sel === v.pv ? " sel" : ""}${M.wrong === v.pv ? " no" : ""}" data-pv="msel" data-v="${esc(v.pv)}" ${M.ok[v.pv] ? "disabled" : ""}>${esc(v.pv)}</button>`).join("")}</div>
      <div>${M.right.list.map(v => `<button type="button" class="pv-mi m${M.ok[v.pv] ? " ok" : ""}" data-pv="mpick" data-v="${esc(v.pv)}" ${M.ok[v.pv] ? "disabled" : ""}>${esc(v.en)}<small>${esc(v.es)}</small></button>`).join("")}</div></div>
    <p class="pv-sub">✓ ${Object.keys(M.ok).length}/20 · ⭐ first try · primer intento: ${M.first}</p>`; }

  const gBase = u => { const L = verbs(u); return u.g.map(g => { const a = g[1].split("|")[0].replace(/ \/ /g, " "), w = norm(a).split(" "); const hit = L.find(v => pvRx(v.pv).test(a)) || L.find(v => v.pv.split(" ").slice(1).every(x => w.includes(x)) && forms(v.pv.split(" ")[0]).includes(w[0])); return hit ? hit.pv : a; }); };
  function gapsHTML(u) { const bank = shuf([...new Set(gBase(u))]); let score = 0;
    const rows = u.g.map((g, i) => { const parts = g[0].split("___"), alts = g[1].split("|").map(a => a.split(" / ").map(norm)); const mine = (V.gAns[i] || []).map(norm); const ok = alts.some(a => a.length === parts.length - 1 && a.every((x, k) => x === mine[k])); if (ok) score++;
      const cls = V.gChecked ? (ok ? " r" : " w") : "";
      return `<div class="pv-q${cls}"><span class="pv-n">${i + 1}</span> ${parts.map((t, k) => esc(t) + (k < parts.length - 1 ? `<input class="pv-in" data-pvg="${i}" data-k="${k}" value="${esc((V.gAns[i] || [])[k] || "")}" autocomplete="off" autocapitalize="none" spellcheck="false" aria-label="Gap ${i + 1}${parts.length > 2 ? " part " + (k + 1) : ""}" size="${Math.max(6, (alts[0][k] || "").length + 2)}">` : "")).join("")}
        ${V.gChecked && !ok ? `<div class="pv-fb">✗ ${esc(g[1].split("|")[0].replace(/ \/ /g, " … "))}</div>` : V.gChecked ? `<div class="pv-fb ok">✓</div>` : ""}</div>`; }).join("");
    return `<h2>✏️ Fill the gaps · Completa</h2><p class="pv-sub">Write the phrasal verb in the correct form (past, -ing, -s…). Some have two parts: the object goes in the middle. · Escribe el phrasal verb en la forma correcta. Algunos tienen dos espacios.</p>
    <div class="pv-bank">${bank.map(b => `<span>${esc(b)}</span>`).join("")}</div>${rows}
    <div class="pv-row">${V.gChecked ? `<div class="pv-res sm"><div class="pv-big">${score}/10</div></div><button type="button" class="pv-btn g" data-pv="greset">🔁 Try again · Intentar de nuevo</button>${nextBtn()}` : `<button type="button" class="pv-btn" data-pv="gcheck">Check · Revisar</button>`}</div>`; }

  function readHTML(u) { const L = verbs(u); let sc = 0; const R = u.r;
    const qs = R.q.map((q, i) => { const a = V.rAns[i]; const ok = a != null && a === q[1]; if (ok) sc++; return `<div class="pv-q${V.rChecked ? (ok ? " r" : " w") : ""}"><span class="pv-n">${i + 1}</span> ${esc(q[0])}<div class="pv-tf">${[[true, "True · Verdadero"], [false, "False · Falso"]].map(([v, l]) => `<button type="button" data-pv="rans" data-i="${i}" data-v="${v}" aria-pressed="${a === v}">${l}</button>`).join("")}</div>${V.rChecked && !ok ? `<div class="pv-fb">✗ ${q[1] ? "True" : "False"}</div>` : ""}</div>`; }).join("");
    const n = found(R.x, L).length;
    return `<h2>📖 Reading · Lectura</h2><article class="pv-read"><h3>${esc(R.t)}</h3><p>${hiPV(R.x, L)}</p><div class="pv-row"><button type="button" class="pv-btn g sm" data-pv="say" data-v="${esc(R.x)}" data-r=".85">🔊 Listen · Escuchar</button><button type="button" class="pv-btn g sm" data-pv="stop">⏹ Stop</button><span class="pv-sub">${n} phrasal verbs from this unit · de esta unidad</span></div></article>
    <h3>True or false? · ¿Verdadero o falso?</h3>${qs}
    <div class="pv-row">${V.rChecked ? `<div class="pv-res sm"><div class="pv-big">${sc}/${R.q.length}</div></div><button type="button" class="pv-btn g" data-pv="rreset">🔁 Again</button>${nextBtn()}` : `<button type="button" class="pv-btn" data-pv="rcheck">Check · Revisar</button>`}</div>`; }

  /* speaking */
  const toks = t => norm(t).split(" ").filter(Boolean);
  function lcs(a, b) { const d = Array(a.length + 1).fill(0).map(() => Array(b.length + 1).fill(0)); for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = a[i - 1] === b[j - 1] ? d[i - 1][j - 1] + 1 : Math.max(d[i - 1][j], d[i][j - 1]);
    const hit = Array(a.length).fill(false); let i = a.length, j = b.length; while (i && j) { if (a[i - 1] === b[j - 1]) { hit[i - 1] = true; i--; j--; } else if (d[i - 1][j] >= d[i][j - 1]) i--; else j--; } return hit; }
  function scoreSay(target, alts) { const T = toks(target); let best = { pct: -1 }; (alts.length ? alts : [""]).forEach(a => { const h = lcs(T, toks(a)), p = Math.round(100 * h.filter(Boolean).length / Math.max(1, T.length)); if (p > best.pct) best = { pct: p, hit: h, heard: a }; }); return best; }
  const sList = u => { const L = verbs(u); const p = up(u.n); if (!p.sl) { p.sl = shuf(L.map((_, i) => i)).slice(0, 6); save(); } return p.sl.map(i => L[i]); };
  function speakHTML(u) { const L = sList(u), p = up(u.n), best = p.sb || {};
    const good = L.filter(v => (best[v.pv] || 0) >= 70).length;
    const rows = L.map((v, i) => { const r = V.sRes[v.pv]; const T = v.ex.split(/\s+/);
      const words = r ? T.map((w, k) => `<span class="${r.hit[toks(T.slice(0, k + 1).join(" ")).length - 1] ? "y" : "n"}">${esc(w)}</span>`).join(" ") : esc(v.ex);
      return `<div class="pv-q pv-sp"><div class="pv-spt"><span class="pv-n">${i + 1}</span> <b>${esc(v.pv)}</b> ${best[v.pv] ? `<span class="pv-score ${best[v.pv] >= 70 ? "ok" : ""}">⭐ ${best[v.pv]}%</span>` : ""}</div><p class="pv-sen">${words}</p>
        ${r ? `<p class="pv-sub">You said · Dijiste: “${esc(r.heard || "…")}” — <b>${r.pct}%</b> ${r.pct >= 70 ? "✅" : "· Try again · Intenta otra vez"}</p>` : ""}
        <div class="pv-row"><button type="button" class="pv-btn g sm" data-pv="say" data-v="${esc(v.ex)}" data-r=".8">🔊 Listen</button>${REC ? `<button type="button" class="pv-btn sm${V.recId === "s" + i ? " rec" : ""}" data-pv="rec" data-v="${i}">${V.recId === "s" + i ? "⏺ Listening… · Escuchando…" : "🎤 Say it · Dilo"}</button>` : `<button type="button" class="pv-btn sm" data-pv="self" data-v="${esc(v.pv)}">✓ I said it · Lo dije</button>`}</div></div>`; }).join("");
    const free = u.s.map((q, i) => { const r = V.sFree[i]; const f = r ? found(r, verbs(u)) : [];
      return `<div class="pv-q"><b>🗣️ ${esc(q)}</b>${REC ? `<div class="pv-row"><button type="button" class="pv-btn sm${V.recId === "f" + i ? " rec" : ""}" data-pv="recf" data-v="${i}">${V.recId === "f" + i ? "⏺ Listening… (talk 20–30 s)" : "🎤 Answer · Responder"}</button></div>` : `<p class="pv-sub">Answer aloud. · Responde en voz alta.</p>`}
        ${r ? `<p class="pv-sen">“${hiPV(r, verbs(u))}”</p><p class="pv-sub">${f.length ? `✅ You used · Usaste: ${f.map(x => `<b>${esc(x.pv)}</b>`).join(", ")}` : "Try to use phrasal verbs from this unit. · Intenta usar phrasal verbs de esta unidad."}</p>` : ""}</div>`; }).join("");
    return `<h2>🎤 Speaking · Pronunciación</h2><p class="pv-sub">Listen, then say each sentence. Green words were understood. Get 70% or more in at least 5 sentences. · Escucha y repite. Las palabras verdes se entendieron. Logra 70% o más en al menos 5 frases.</p>
    ${REC ? "" : `<p class="pv-tip">🎙️ Voice recognition doesn't work in this browser. Use Chrome (Android/PC) or Safari (iPhone). You can still practise aloud. · El reconocimiento de voz no funciona en este navegador; usa Chrome o Safari.</p>`}
    ${rows}<p class="pv-sub"><b>${good}/6</b> sentences with 70%+ · frases con 70%+</p><h3>Talk about it · Habla del tema</h3>${free}
    <div class="pv-row"><button type="button" class="pv-btn g" data-pv="snew">🔀 New sentences · Otras frases</button>${isDone(u.n, "s") ? nextBtn() : ""}</div>`; }
  function listen(id, onText) { if (!REC) return; try { if (V.rec) { V.rec.abort(); } } catch (e) { }
    const r = new REC(); V.rec = r; V.recId = id; r.lang = "en-US"; r.interimResults = false; r.maxAlternatives = 5; r.continuous = id[0] === "f";
    let txt = []; r.onresult = e => { for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) txt.push([...e.results[i]].map(x => x.transcript)); };
    r.onerror = e => { V.recId = null; if (e.error === "not-allowed" || e.error === "service-not-allowed") alertMic(); draw(); };
    r.onend = () => { V.recId = null; V.rec = null; onText(txt); draw(); };
    try { r.start(); } catch (e) { V.recId = null; } draw();
    if (id[0] === "f") setTimeout(() => { try { r.stop(); } catch (e) { } }, 30000); }
  function alertMic() { const b = document.querySelector(".pv-body"); if (b) { const d = document.createElement("p"); d.className = "pv-tip"; d.textContent = "🎙️ Allow the microphone for this site (tap the 🔒 next to the address). · Permite el micrófono para este sitio."; b.prepend(d); } }

  function writeHTML(u) { const L = verbs(u), p = up(u.n), w = (p.wt != null ? p.wt : ""); const f = found(w, L), wc = (w.match(/[A-Za-zÀ-ÿ'’]+/g) || []).length; const ok = wc >= 60 && f.length >= 5;
    return `<h2>📝 Writing · Escritura</h2><div class="pv-fn"><b>Task · Tarea:</b> ${esc(u.w)}<br><small>60–150 words · palabras</small></div>
    <textarea class="pv-ta" id="pv-wt" rows="10" placeholder="Write here… · Escribe aquí…" spellcheck="true">${esc(w)}</textarea>
    <div class="pv-wstat"><span class="${wc >= 60 ? "ok" : ""}" id="pv-wc">✍️ ${wc} words · palabras</span><span class="${f.length >= 5 ? "ok" : ""}" id="pv-wf">🔤 ${f.length}/5 phrasal verbs</span></div>
    <div class="pv-chips pv-wl" id="pv-wl">${L.map(v => `<span class="${f.some(x => x.pv === v.pv) ? "on" : ""}" title="${esc(v.en)}">${esc(v.pv)}</span>`).join("")}</div>
    ${V.wMsg ? `<p class="pv-tip">${V.wMsg}</p>` : ""}
    <div class="pv-row"><button type="button" class="pv-btn" data-pv="wsend" id="pv-wsend" ${ok ? "" : "disabled"}>📤 Save and send to my teacher · Guardar y enviar</button>${isDone(u.n, "w") ? nextBtn() : ""}</div>
    ${isDone(u.n, "w") ? `<p class="pv-sub">✅ Sent · Enviado ${p.w && p.w.at ? new Date(p.w.at).toLocaleString() : ""}</p>` : ""}`; }
  function wLive() { const t = document.getElementById("pv-wt"); if (!t) return; const u = unit(V.u), L = verbs(u); up(V.u).wt = t.value; save(); const f = found(t.value, L), wc = (t.value.match(/[A-Za-zÀ-ÿ'’]+/g) || []).length;
    const a = document.getElementById("pv-wc"), b = document.getElementById("pv-wf"), c = document.getElementById("pv-wl"), s = document.getElementById("pv-wsend");
    if (a) { a.textContent = `✍️ ${wc} words · palabras`; a.className = wc >= 60 ? "ok" : ""; } if (b) { b.textContent = `🔤 ${f.length}/5 phrasal verbs`; b.className = f.length >= 5 ? "ok" : ""; }
    if (c) [...c.children].forEach((el, i) => el.className = f.some(x => x.pv === L[i].pv) ? "on" : ""); if (s) s.disabled = !(wc >= 60 && f.length >= 5); }

  /* ---------- draw + events ---------- */
  function draw() { const el = document.getElementById("v-phrasal"); if (!el || typeof curView !== "function" || curView() !== "phrasal") return;
    const a = document.activeElement, keep = a && a.dataset && a.dataset.pvg != null ? [a.dataset.pvg, a.dataset.k, a.selectionStart] : a && a.id === "pv-wt" ? ["w", 0, a.selectionStart] : null;
    el.innerHTML = V.u ? unitHTML() : homeHTML();
    if (keep) { const t = keep[0] === "w" ? document.getElementById("pv-wt") : el.querySelector(`[data-pvg="${keep[0]}"][data-k="${keep[1]}"]`); if (t) { t.focus(); try { t.setSelectionRange(keep[2], keep[2]); } catch (e) { } } } }
  document.addEventListener("input", e => { const t = e.target; if (!t.closest || !t.closest("#v-phrasal")) return; if (t.dataset.pvg != null) { const i = +t.dataset.pvg; (V.gAns[i] = V.gAns[i] || [])[+t.dataset.k] = t.value; } if (t.id === "pv-wt") wLive(); });
  document.addEventListener("keydown", e => { if (!e.target.closest || !e.target.closest("#v-phrasal")) return; if (V.step === "f" && V.u && !/INPUT|TEXTAREA/.test(e.target.tagName)) { if (e.key === "ArrowRight") { V.fc++; V.flip = false; draw(); } else if (e.key === "ArrowLeft") { V.fc = Math.max(0, V.fc - 1); V.flip = false; draw(); } } if (e.key === "Enter" && e.target.dataset.pvg != null) { const n = e.target.closest(".pv-body").querySelectorAll(".pv-in"), i = [...n].indexOf(e.target); if (n[i + 1]) n[i + 1].focus(); e.preventDefault(); } });
  document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-pv]"); if (!b || !b.closest("#v-phrasal")) return; const a = b.dataset.pv, v = b.dataset.v, u = V.u && unit(V.u);
    if (a === "home") { V.u = null; draw(); scrollTop(); }
    else if (a === "open") openUnit(+v);
    else if (a === "step") setStep(v);
    else if (a === "say") say(v, +b.dataset.r || .9);
    else if (a === "stop") { try { speechSynthesis.cancel(); } catch (x) { } }
    else if (a === "pdone") { markDone("p", 1, "Particles studied"); draw(); }
    else if (a === "flip") { V.flip = !V.flip; b.classList.toggle("flip", V.flip); }
    else if (a === "fc") { V.fc = Math.max(0, Math.min(19, V.fc + +v)); V.flip = false; draw(); }
    else if (a === "fcshuf") { V.fcOrder = shuf(verbs(u).map((_, i) => i)); V.fc = 0; V.flip = false; draw(); }
    else if (a === "msel") { V.m.sel = v; V.m.wrong = null; draw(); }
    else if (a === "mpick") { const M = V.m; if (!M.sel) { M.wrong = null; draw(); return; } if (M.sel === v) { M.ok[v] = 1; if (!M.miss[v]) M.first++; M.sel = null; if (M.rounds[M.r].every(x => M.ok[x.pv])) { M.r++; if (M.r >= 4) { const p = up(V.u); p.mb = Math.max(p.mb || 0, M.first); markDone("m", { done: 1, best: p.mb }, `Matching: ${M.first}/20`); } } } else { M.miss[M.sel] = 1; M.wrong = M.sel; } draw(); }
    else if (a === "mreset") { V.m = null; draw(); }
    else if (a === "gcheck") { V.gChecked = true; draw(); const sc = document.querySelectorAll(".pv-q.r").length; const p = up(V.u); p.gb = Math.max(p.gb || 0, sc); markDone("g", { done: 1, best: p.gb }, `Fill the gaps: ${sc}/10`); draw(); }
    else if (a === "greset") { V.gChecked = false; V.gAns = {}; draw(); }
    else if (a === "rans") { if (V.rChecked) return; V.rAns[+b.dataset.i] = v === "true"; draw(); }
    else if (a === "rcheck") { V.rChecked = true; const sc = u.r.q.filter((q, i) => V.rAns[i] === q[1]).length; const p = up(V.u); p.rb = Math.max(p.rb || 0, sc); markDone("r", { done: 1, best: p.rb }, `Reading: ${sc}/${u.r.q.length}`); draw(); }
    else if (a === "rreset") { V.rChecked = false; V.rAns = {}; draw(); }
    else if (a === "rec") { const vv = sList(u)[+v]; if (V.recId) { try { V.rec.stop(); } catch (x) { } return; } listen("s" + v, txt => { const alts = txt.flat(); if (!alts.length) return; const r = scoreSay(vv.ex, alts); V.sRes[vv.pv] = r; spBest(u, vv.pv, r.pct); }); }
    else if (a === "self") spBest(u, v, 70), draw();
    else if (a === "recf") { if (V.recId) { try { V.rec.stop(); } catch (x) { } return; } const i = +v; listen("f" + i, txt => { const t = txt.map(x => x[0]).join(" ").trim(); if (t) V.sFree[i] = t; }); }
    else if (a === "snew") { delete up(V.u).sl; save(); V.sRes = {}; draw(); }
    else if (a === "wsend") { const p = up(V.u), t = p.wt || ""; const f = found(t, verbs(u)); p.w = { done: 1, at: Date.now(), n: f.length }; save(); log("📝", `Phrasal verbs · Unit ${V.u} · Writing (${f.length} phrasal verbs): ${t.slice(0, 600)}`); V.wMsg = "✅ Saved and sent to your teacher. · Guardado y enviado a tu maestro."; draw(); }
  });
  function spBest(u, pv, pc) { const p = up(u.n); p.sb = p.sb || {}; p.sb[pv] = Math.max(p.sb[pv] || 0, pc); save(); const good = sList(u).filter(v => (p.sb[v.pv] || 0) >= 70).length; if (good >= 5 && !isDone(u.n, "s")) markDone("s", { done: 1 }, `Speaking: ${good}/6 sentences 70%+`); }

  /* ---------- styles + register the section ---------- */
  const css = document.createElement("style"); css.textContent = `
.pv{display:flex;flex-direction:column;gap:16px}.pv h1{margin:4px 0 8px}.pv h2{margin:0 0 8px;font-size:1.3rem}.pv h2 small{font-size:.9rem;color:var(--muted,#5d6779);font-weight:600}.pv h3{margin:16px 0 8px}
.pv-hero{background:#1f4e9c;color:#fff;border-radius:20px;padding:24px}.pv-hero .pv-sub{color:#dfe8ff}.pv-kick{margin:0;font-size:12px;letter-spacing:.12em;text-transform:uppercase;font-weight:700;opacity:.85}
.pv-bar{height:10px;border-radius:99px;background:#ffffff33;overflow:hidden;margin-top:12px}.pv-bar i{display:block;height:100%;background:#ffd54a;border-radius:99px;transition:width .5s cubic-bezier(.22,1,.36,1)}
.pv-sub{color:var(--muted,#5d6779);font-size:.92rem;margin:4px 0}
.pv-units{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px}
.pv-unit{display:flex;flex-direction:column;align-items:flex-start;gap:4px;text-align:left;padding:16px;border-radius:16px;border:1px solid var(--line,#e3e7ee);background:var(--surface,#fff);color:inherit;font:inherit;cursor:pointer;transition:transform .3s cubic-bezier(.22,1,.36,1),box-shadow .3s}
.pv-unit:hover{transform:translateY(-2px);box-shadow:0 10px 24px #1f4e9c1f}.pv-unit:focus-visible{outline:3px solid #1f4e9c;outline-offset:2px}.pv-unit.done{border-color:#9bd8b0;background:#f6fdf8}
.pv-uic{font-size:28px}.pv-un{font-size:12px;font-weight:700;color:#1f4e9c;text-transform:uppercase;letter-spacing:.08em}.pv-unit small{color:var(--muted,#5d6779)}
.pv-parts{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px}.pv-parts i{font-style:normal;font-size:12px;font-weight:700;background:#eef2ff;color:#1f4e9c;border-radius:99px;padding:2px 8px}
.pv-mini{width:100%;height:6px;border-radius:99px;background:#eef2f9;overflow:hidden;margin-top:8px}.pv-mini i{display:block;height:100%;background:#1f4e9c}.pv-pc{font-size:13px;font-weight:700;color:#1f4e9c}
.pv-top{display:flex;align-items:center;gap:12px;flex-wrap:wrap}.pv-ut{flex:1;min-width:160px}.pv-pcb{font-weight:800;color:#1f4e9c}
.pv-steps{display:flex;gap:6px;overflow-x:auto;padding-bottom:4px;scrollbar-width:thin}.pv-steps button{flex:0 0 auto;display:flex;flex-direction:column;align-items:center;gap:2px;border:1.5px solid var(--line,#e3e7ee);background:var(--surface,#fff);color:inherit;font:inherit;font-size:13px;font-weight:700;border-radius:12px;padding:8px 10px;cursor:pointer;min-width:84px}
.pv-steps button small{font-weight:500;color:var(--muted,#5d6779);font-size:11px}.pv-steps button span{display:grid;place-items:center;width:22px;height:22px;border-radius:50%;background:#eef2ff;color:#1f4e9c;font-size:12px}
.pv-steps button.ok span{background:#1f9d55;color:#fff}.pv-steps button[aria-current=step]{border-color:#1f4e9c;background:#1f4e9c;color:#fff}.pv-steps button[aria-current=step] small{color:#dfe8ff}
.pv-body{background:var(--surface,#fff);border:1px solid var(--line,#e3e7ee);border-radius:16px;padding:16px}
.pv-fn{background:#eef4ff;border-left:4px solid #1f4e9c;border-radius:0 12px 12px 0;padding:12px;margin-bottom:12px}.pv-fn em{color:var(--muted,#5d6779)}
.pv-pgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:12px}.pv-pcard{border:1px solid var(--line,#e3e7ee);border-radius:14px;padding:12px}.pv-pcard p{margin:8px 0}.pv-pcard em{color:var(--muted,#5d6779)}
.pv-pbig{display:flex;align-items:center;gap:8px}.pv-pbig span{font-size:26px}.pv-pbig b{font-size:26px;color:#1f4e9c;letter-spacing:.02em}.pv-say{margin-left:auto;border:0;background:#eef2ff;border-radius:10px;padding:6px 8px;cursor:pointer}
.pv-arrow{font-size:12px;color:var(--muted,#5d6779);margin:0}.pv-chips{display:flex;flex-wrap:wrap;gap:6px}.pv-chips button,.pv-chips span{border:1.5px solid #c9d3ff;background:#f3f6ff;border-radius:99px;padding:5px 10px;font:inherit;font-size:14px;cursor:pointer;color:inherit}
.pv-tip{background:#fff8e1;border-radius:12px;padding:10px 12px}.pv-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:12px}.pv-row.c{justify-content:center}
.pv-btn{border:0;background:#1f4e9c;color:#fff;border-radius:12px;padding:10px 16px;font:inherit;font-weight:700;cursor:pointer;min-height:44px;transition:transform .2s cubic-bezier(.22,1,.36,1)}.pv-btn:active{transform:scale(.98)}.pv-btn:disabled{opacity:.45;cursor:not-allowed}.pv-btn.g{background:#eef2ff;color:#1f4e9c}.pv-btn.sm{padding:6px 12px;min-height:36px;font-size:.9rem}.pv-btn.rec{background:#e21b3c;animation:pvPulse 1s infinite}
@keyframes pvPulse{50%{box-shadow:0 0 0 8px #e21b3c33}}
.pv-fcw{perspective:1200px;display:flex;justify-content:center}.pv-fc{position:relative;width:min(100%,460px);height:270px;border:0;background:none;padding:0;cursor:pointer;transform-style:preserve-3d;transition:transform .6s cubic-bezier(.22,1,.36,1);font:inherit;color:inherit}.pv-fc.flip{transform:rotateY(180deg)}
.pv-fcf,.pv-fcb{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;border-radius:20px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:20px;text-align:center;box-shadow:0 12px 30px #0f172a1a}
.pv-fcf{background:#1f4e9c;color:#fff}.pv-fcf b{font-size:2.3rem}.pv-fcf small{opacity:.8}.pv-fcb{background:#fff;border:2px solid #1f4e9c;transform:rotateY(180deg)}
.pv-tag{font-size:13px;font-weight:700;background:#ffffff26;border-radius:99px;padding:3px 10px}.pv-fcb .pv-tag{background:#eef2ff;color:#1f4e9c}.pv-mean{font-size:1.2rem;font-weight:700;margin:0}.pv-es{margin:0;color:#5d6779}.pv-ex{margin:0;font-style:normal}
.pv-hl{color:#1f4e9c;background:#ffe9a8;border-radius:4px;padding:0 2px}
.pv-dots{display:flex;flex-wrap:wrap;gap:4px;justify-content:center;margin-top:10px}.pv-dots i{width:10px;height:10px;border-radius:50%;background:#dfe4ee}.pv-dots i.s{background:#9db6e8}.pv-dots i.c{background:#1f4e9c;transform:scale(1.3)}
.pv-match{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.4fr);gap:10px}.pv-match>div{display:flex;flex-direction:column;gap:8px}.pv-mi{border:2px solid var(--line,#e3e7ee);background:var(--surface,#fff);border-radius:12px;padding:10px;font:inherit;font-weight:700;cursor:pointer;text-align:left;color:inherit;min-height:48px}
.pv-mi.m{font-weight:600}.pv-mi small{display:block;font-weight:400;color:var(--muted,#5d6779);font-size:.82rem}.pv-mi.sel{border-color:#1f4e9c;background:#eef2ff}.pv-mi.ok{border-color:#1f9d55;background:#ecfaf1;opacity:.75}.pv-mi.no{animation:pvShake .35s}
@keyframes pvShake{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}
.pv-q{border:1px solid var(--line,#e3e7ee);border-radius:12px;padding:12px;margin:0 0 10px;line-height:2.1}.pv-q.r{border-color:#1f9d55;background:#f6fdf8}.pv-q.w{border-color:#d64545;background:#fff8f8}
.pv-n{display:inline-grid;place-items:center;width:26px;height:26px;border-radius:50%;background:#eef2ff;color:#1f4e9c;font-size:.85rem;font-weight:700;margin-right:4px;line-height:1}
.pv-in{font:inherit;padding:4px 8px;border:1.5px solid #9fb0ff;border-radius:8px;margin:0 4px;max-width:100%}.pv-in:focus{outline:2px solid #1f4e9c}
.pv-fb{font-size:.92rem;color:#d64545;line-height:1.4}.pv-fb.ok{color:#1f9d55}
.pv-bank{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px;padding:10px;border-radius:12px;background:#f6f8fc}.pv-bank span{background:#fff;border:1.5px dashed #9fb0ff;border-radius:99px;padding:4px 10px;font-weight:600}
.pv-read{background:#fbfcff;border:1px solid var(--line,#e3e7ee);border-radius:14px;padding:16px;line-height:1.75}.pv-read h3{margin-top:0}
.pv-tf{display:flex;gap:8px;flex-wrap:wrap;line-height:1.3}.pv-tf button{border:1.5px solid var(--line,#e3e7ee);background:#fff;border-radius:10px;padding:8px 12px;font:inherit;cursor:pointer}.pv-tf button[aria-pressed=true]{border-color:#1f4e9c;background:#eef2ff;font-weight:700}
.pv-res{display:flex;gap:14px;align-items:center;flex-wrap:wrap;border:2px solid #1f4e9c;border-radius:14px;padding:14px}.pv-res.sm{padding:6px 14px;border-width:1.5px}.pv-big{font-size:2.2rem;font-weight:800;color:#1f4e9c}.pv-res.sm .pv-big{font-size:1.4rem}
.pv-sp{line-height:1.5}.pv-spt{display:flex;align-items:center;gap:6px}.pv-sen{font-size:1.1rem;margin:6px 0}.pv-sen .y{color:#1f9d55;font-weight:700}.pv-sen .n{color:#d64545;text-decoration:underline dotted}.pv-score{margin-left:auto;font-size:.85rem;font-weight:700;background:#fff4d6;border-radius:99px;padding:2px 8px}.pv-score.ok{background:#e3f7ea;color:#1f9d55}
.pv-ta{width:100%;box-sizing:border-box;font:inherit;line-height:1.6;padding:12px;border:1.5px solid var(--line,#cfd6e4);border-radius:12px;resize:vertical}.pv-ta:focus{outline:2px solid #1f4e9c}
.pv-wstat{display:flex;gap:16px;flex-wrap:wrap;margin:8px 0;font-weight:700;color:#b35c00}.pv-wstat .ok{color:#1f9d55}.pv-wl span{cursor:default;font-size:13px}.pv-wl span.on{background:#1f9d55;border-color:#1f9d55;color:#fff}
@media (max-width:560px){.pv-hero{padding:18px}.pv-fc{height:250px}.pv-fcf b{font-size:1.9rem}.pv-match{grid-template-columns:1fr 1.3fr;gap:6px}.pv-mi{padding:8px;font-size:.92rem}.pv-body{padding:12px}}
@media (prefers-reduced-motion:reduce){.pv-fc,.pv-unit,.pv-bar i{transition:none}.pv-btn.rec,.pv-mi.no{animation:none}}`; document.head.appendChild(css);

  if (typeof VIEWS !== "undefined" && !VIEWS.some(x => x[0] === "phrasal")) {
    const i = VIEWS.findIndex(x => x[0] === "grammar"); VIEWS.splice(i < 0 ? VIEWS.length : i + 1, 0, ["phrasal", "Phrasal Verbs", '<path d="M4 7h7M4 12h10M4 17h6"/><path d="M15 6l5 5-5 5"/>']);
    const lib = document.getElementById("v-library"); if (lib && !document.getElementById("v-phrasal")) { const sec = document.createElement("section"); sec.className = "view"; sec.id = "v-phrasal"; sec.setAttribute("aria-label", "Phrasal Verbs course"); lib.parentNode.appendChild(sec); }
    const tabs = document.getElementById("tabs"); if (tabs) tabs.style.gridTemplateColumns = "repeat(" + VIEWS.length + ",1fr)";
    if (typeof render === "function") { const base = render; render = function () { base.apply(this, arguments); if (curView() === "phrasal") draw(); }; try { render(); } catch (e) { } }
  }
  window.PVC = { draw, open: openUnit, state: () => V, progress: () => P, found, verbs, scoreSay };
})();
