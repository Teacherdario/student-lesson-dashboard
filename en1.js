/* Teacher Dario · 🎓 English 1 course (Inglés 1). 3 units × 3 lessons, following the English 1 programme.
   Every lesson: 📘 Learn (explanations EN + ES) → 🔤 Vocabulary (cards + quiz) → ✏️ Grammar practice → 📖 Reading →
   🎧 Listening → 🎤 Speaking → 📝 Writing. Every unit: ✅ Unit test + 🪞 Self-assessment.
   Data: en1-u1.js, en1-u2.js, en1-u3.js (window.EN1_UNITS). Progress: S.en1 (synced to the teacher). Teacher code: EN1. */
(function () {
  if (typeof VIEWS === "undefined") return;
  const U = () => (window.EN1_UNITS || []).slice().sort((a, b) => a.n - b.n);
  const esc = t => String(t == null ? "" : t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const norm = s => String(s || "").toLowerCase().replace(/[’`]/g, "'").replace(/[^a-z0-9' ]+/g, " ").replace(/\s+/g, " ").trim();
  const store = () => { try { save(); } catch (e) { } };
  const ST = () => { if (typeof S === "undefined") return {}; if (!S.en1) S.en1 = {}; const s = S.en1; s.d = s.d || {}; s.wr = s.wr || {}; s.sa = s.sa || {}; s.t = s.t || {}; s.es = s.es == null ? 1 : s.es; return s; };
  const D = id => { const s = ST(); return s.d[id] || (s.d[id] = {}); };
  const lessons = () => U().flatMap(u => u.lessons.map(l => Object.assign({ u }, l)));
  const lessonById = id => lessons().find(l => l.id === id);
  const log = (ic, t) => { try { window.TRACK && TRACK.done && TRACK.done(ic, t); } catch (e) { } };
  const STEPS = [["k", "📘", "Learn", "Aprende"], ["v", "🔤", "Vocabulary", "Vocabulario"], ["g", "✏️", "Grammar", "Gramática"], ["r", "📖", "Reading", "Lectura"], ["l", "🎧", "Listening", "Listening"], ["s", "🎤", "Speaking", "Speaking"], ["w", "📝", "Writing", "Writing"]];
  const PASS = { k: 1, v: 70, g: 70, r: 60, l: 60, s: 4, w: 1 };
  const isDone = (id, k) => { const x = (ST().d[id] || {})[k]; return x != null && x >= PASS[k]; };
  const pct = id => Math.round(100 * STEPS.filter(s => isDone(id, s[0])).length / STEPS.length);
  const ES = () => !!ST().es;

  /* ---------- voice ---------- */
  let VO = [];
  const pickV = () => { try { const vs = speechSynthesis.getVoices().filter(v => /^en[-_](US|GB|CA|AU)/i.test(v.lang)); VO = vs.sort((a, b) => (/google|natural|samantha|daniel|aria|jenny|guy/i.test(b.name) ? 1 : 0) - (/google|natural|samantha|daniel|aria|jenny|guy/i.test(a.name) ? 1 : 0)); } catch (e) { } };
  try { pickV(); speechSynthesis.addEventListener("voiceschanged", pickV); } catch (e) { }
  function utter(t, who, rate) { const u = new SpeechSynthesisUtterance(String(t)); u.lang = "en-US"; const v = VO[who === "B" ? Math.min(1, VO.length - 1) : 0]; if (v) u.voice = v; if (who === "B" && VO.length < 2) u.pitch = 1.35; u.rate = rate || .92; return u; }
  function say(t, rate) { try { speechSynthesis.cancel(); speechSynthesis.speak(utter(t, "A", rate)); } catch (e) { } }
  function sayLines(lines, rate, onEnd) { try { speechSynthesis.cancel(); lines.forEach((ln, i) => { const u = utter(ln[1], ln[0], rate); if (i === lines.length - 1 && onEnd) u.onend = onEnd; speechSynthesis.speak(u); }); } catch (e) { } }
  const REC = window.SpeechRecognition || window.webkitSpeechRecognition;
  function listenOnce(cb, onEnd) { if (!REC) { cb(null, "no"); return null; } const r = new REC(); r.lang = "en-US"; r.interimResults = false; r.maxAlternatives = 3;
    r.onresult = e => { const alts = [...e.results[0]].map(a => a.transcript); cb(alts); }; r.onerror = e => cb(null, e.error); r.onend = () => onEnd && onEnd(); try { r.start(); } catch (e) { cb(null, "busy"); } return r; }
  function scoreSay(target, alts) { const t = norm(target).replace(/\.\.\.|…/g, "").split(" ").filter(w => w && w !== "…"); let best = 0, said = "";
    (alts || []).forEach(a => { const s = norm(a).split(" "); const hit = t.filter(w => s.includes(w)).length; const sc = t.length ? Math.round(100 * hit / t.length) : 0; if (sc >= best) { best = sc; said = a; } }); return { sc: best, said }; }

  /* ---------- state of the screen ---------- */
  let V = { home: true, id: "", tab: "k", unit: 0, mode: "" };
  let QZ = null;   // running quiz (vocab / grammar / unit test)

  function el() { return document.getElementById("v-eng1"); }
  function draw() { const box = el(); if (!box) return; const s = ST(); if (s.cur && V.home && !V._init) { V._init = 1; }
    box.innerHTML = `<div class="e1">${V.unit ? unitPage() : V.id ? lessonPage() : homePage()}</div>`; }
  function go(patch) { Object.assign(V, patch); QZ = null; try { speechSynthesis.cancel(); } catch (e) { } draw(); const b = el(); if (b) b.scrollIntoView({ block: "start" }); }

  /* ---------- home ---------- */
  function homePage() {
    const all = lessons(), done = all.filter(l => pct(l.id) === 100).length;
    return `<div class="e1-hero"><div><p class="e1-k">🎓 Course · Curso</p><h2>English 1 · Inglés 1</h2>
      <p>3 units · 9 lessons · grammar, vocabulary, reading, listening, speaking and writing — with explanations in English and Spanish.</p>
      <p class="e1-es">3 unidades · 9 lecciones · gramática, vocabulario, lectura, listening, speaking y writing — con explicaciones en inglés y español.</p></div>
      <div class="e1-ring" style="--p:${Math.round(100 * done / Math.max(1, all.length))}"><b>${done}/${all.length}</b><span>lessons</span></div></div>
      ${isT() ? teacherPanel() : ""}
      <div class="e1-bar-row"><label class="e1-sw"><input type="checkbox" data-e1="es" ${ES() ? "checked" : ""}> 🇪🇸 Show Spanish · Mostrar español</label></div>
      ${U().map(u => `<section class="e1-unit" style="--c:${u.c}"><div class="e1-uh"><span class="e1-uem">${u.em}</span><div><p class="e1-k">Unit ${u.n} · Unidad ${u.n}</p><h3>${esc(u.en)} <small>· ${esc(u.es)}</small></h3>
        <p class="e1-sub">${esc(u.goal[0])}</p>${ES() ? `<p class="e1-es">${esc(u.goal[1])}</p>` : ""}</div></div>
        <div class="e1-lgrid">${u.lessons.map(l => { const p = pct(l.id); return `<button type="button" class="e1-lcard" data-e1="open" data-id="${l.id}"><span class="e1-lem">${l.em}</span><span><b>Lesson ${l.id}</b><br>${esc(l.en)}<br><small>${esc(l.es)}</small></span>
          <span class="e1-mini"><i style="width:${p}%"></i></span><span class="e1-steps">${STEPS.map(s => `<em class="${isDone(l.id, s[0]) ? "ok" : ""}" title="${s[2]}">${s[1]}</em>`).join("")}</span></button>`; }).join("")}</div>
        <div class="e1-urow"><button type="button" class="e1-btn" data-e1="unit" data-n="${u.n}">✅ Unit ${u.n} test · Examen${ST().t[u.n] != null ? ` <span class="e1-badge">${ST().t[u.n]}%</span>` : ""}</button>
        <button type="button" class="e1-btn ghost" data-e1="self" data-n="${u.n}">🪞 Self-assessment · Autoevaluación</button></div></section>`).join("")}`;
  }

  /* ---------- lesson ---------- */
  function lessonPage() {
    const l = lessonById(V.id); if (!l) { V.id = ""; return homePage(); }
    const tab = V.tab || "k";
    return `<div class="e1-top" style="--c:${l.u.c}"><button type="button" class="e1-back" data-e1="home">← English 1</button>
      <div><p class="e1-k">Unit ${l.u.n} · ${esc(l.u.en)}</p><h2>${l.em} Lesson ${l.id}: ${esc(l.en)} <small>· ${esc(l.es)}</small></h2></div>
      <label class="e1-sw"><input type="checkbox" data-e1="es" ${ES() ? "checked" : ""}> 🇪🇸 ES</label></div>
      <nav class="e1-tabs" role="tablist">${STEPS.map(s => `<button type="button" role="tab" aria-selected="${tab === s[0]}" class="${tab === s[0] ? "on" : ""} ${isDone(l.id, s[0]) ? "ok" : ""}" data-e1="tab" data-t="${s[0]}"><span>${s[1]}</span>${s[2]}${isDone(l.id, s[0]) ? " ✓" : ""}</button>`).join("")}</nav>
      <div class="e1-body">${({ k: learnTab, v: vocabTab, g: gramTab, r: readTab, l: listenTab, s: speakTab, w: writeTab })[tab](l)}</div>
      ${QZ ? "" : navNext(l, tab)}`;
  }
  function navNext(l, tab) {
    const i = STEPS.findIndex(s => s[0] === tab), nx = STEPS[i + 1];
    const all = lessons(), li = all.findIndex(x => x.id === l.id), nl = all[li + 1];
    return `<div class="e1-next">${nx ? `<button type="button" class="e1-btn" data-e1="tab" data-t="${nx[0]}">Next · Siguiente: ${nx[1]} ${nx[2]} →</button>` : nl ? `<button type="button" class="e1-btn" data-e1="open" data-id="${nl.id}">Next lesson · Siguiente lección: ${esc(nl.en)} →</button>` : `<button type="button" class="e1-btn" data-e1="home">🎉 Back to the course · Volver al curso</button>`}</div>`;
  }
  const es = (t) => ES() && t ? `<p class="e1-es">${esc(t)}</p>` : "";

  function learnTab(l) {
    if (!isDone(l.id, "k")) { D(l.id).k = 1; store(); }
    return `<p class="e1-intro">Read each explanation, listen to the examples 🔊 and then practise. · Lee cada explicación, escucha los ejemplos y luego practica.</p>
      <h3 class="e1-h">📌 Topics · Temas</h3>
      ${l.topics.map((t, i) => `<details class="e1-topic" ${i === 0 ? "open" : ""}><summary><b>${i + 1}. ${esc(t[0])}</b> <small>· ${esc(t[1])}</small></summary>
        <p>${esc(t[2])}</p>${es(t[3])}<ul class="e1-eg">${t[4].map(x => `<li><button type="button" class="e1-say" data-say="${esc(x.split(" = ")[0].split(" — ")[0])}" aria-label="Listen">🔊</button> ${esc(x)}</li>`).join("")}</ul></details>`).join("")}
      <h3 class="e1-h">🧩 Grammar · Gramática</h3>
      ${l.grammar.map(g => `<div class="e1-gcard"><h4>${esc(g.t)} <small>· ${esc(g.es)}</small></h4><p>${esc(g.en)}</p>${es(g.ex)}
        <div class="e1-tblw"><table class="e1-tbl">${g.tbl.map((r, ri) => `<tr>${r.map(c => ri === 0 && g.tbl[0][0] === "" ? `<th>${esc(c)}</th>` : `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</table></div>
        ${g.eg.length ? `<ul class="e1-eg">${g.eg.map(x => `<li><button type="button" class="e1-say" data-say="${esc(x.split(" = ")[0])}" aria-label="Listen">🔊</button> ${esc(x)}</li>`).join("")}</ul>` : ""}</div>`).join("")}
      <p class="e1-done">✓ Learn complete · Teoría vista</p>`;
  }

  /* ---------- vocabulary ---------- */
  const words = l => l.vocab.flatMap(g => g[2].map(w => ({ en: w[0], es: w[1], em: w[2], g: g[0] })));
  function vocabTab(l) {
    if (QZ && QZ.kind === "v") return quizView(l);
    const best = (ST().d[l.id] || {}).v;
    return `<p class="e1-intro">Tap a card to hear it. Then take the quiz (70% to pass). · Toca una tarjeta para escucharla. Luego haz el quiz (70% para aprobar).</p>
      <div class="e1-qrow"><button type="button" class="e1-btn" data-e1="vquiz">🎯 Vocabulary quiz · Quiz (12)</button>${best != null ? `<span class="e1-badge ${best >= 70 ? "ok" : ""}">Best · Mejor: ${best}%</span>` : ""}</div>
      ${l.vocab.map(g => `<h3 class="e1-h">${esc(g[0])} <small>· ${esc(g[1])}</small></h3><div class="e1-words">${g[2].map(w => `<button type="button" class="e1-word" data-say="${esc(w[0].split(" / ")[0].split(" – ")[0])}"><span class="e1-wem">${esc(w[2])}</span><b>${esc(w[0])}</b>${ES() ? `<small>${esc(w[1])}</small>` : ""}</button>`).join("")}</div>`).join("")}`;
  }
  function vocabQuiz(l) {
    const W = words(l), pick = shuf(W).slice(0, 12);
    return pick.map((w, i) => { const others = shuf(W.filter(x => x.en !== w.en)).slice(0, 3);
      const kind = i % 3; // 0: picture + Spanish → English, 1: listen → English, 2: English → Spanish
      if (kind === 2) { const opts = shuf([w, ...others]); return { t: "c", p: `What does “${w.en}” mean? · ¿Qué significa?`, o: opts.map(x => x.es), a: opts.indexOf(w), say: w.en.split(" / ")[0] }; }
      const opts = shuf([w, ...others]);
      return kind === 1 ? { t: "c", p: "🔊 Listen and choose · Escucha y elige", o: opts.map(x => x.en), a: opts.indexOf(w), auto: w.en.split(" / ")[0].split(" – ")[0] }
        : { t: "c", p: `${w.em}  ${w.es}`, o: opts.map(x => x.en), a: opts.indexOf(w) }; });
  }

  /* ---------- grammar practice ---------- */
  function gramTab(l) {
    if (QZ && QZ.kind === "g") return quizView(l);
    const best = (ST().d[l.id] || {}).g;
    return `<p class="e1-intro">${l.gq.length} exercises: choose, complete and put the words in order. Each answer shows a tip in Spanish. You need 70%. · ${l.gq.length} ejercicios: elegir, completar y ordenar palabras. Cada respuesta muestra un consejo en español. Necesitas 70%.</p>
      <div class="e1-qrow"><button type="button" class="e1-btn" data-e1="gquiz">✏️ Start grammar practice · Empezar</button>${best != null ? `<span class="e1-badge ${best >= 70 ? "ok" : ""}">Best · Mejor: ${best}%</span>` : ""}</div>
      <div class="e1-gsum">${l.grammar.map(g => `<div class="e1-chip">🧩 ${esc(g.t)}</div>`).join("")}</div>
      <p class="e1-sub">Tip: review 📘 Learn first. · Consejo: repasa primero 📘 Aprende.</p>`;
  }
  const gItems = gq => gq.map(q => q[0] === "c" ? { t: "c", p: q[1], o: q[2], a: q[3], tip: q[4] } : q[0] === "g" ? { t: "g", p: q[1], a: q[2].split("|"), tip: q[3] } : { t: "o", p: q[1], a: q[2], tip: q[3], words: shuf(q[1].split(" / ").map(x => x.trim())) });

  /* ---------- generic quiz engine ---------- */
  function startQuiz(kind, items, onDone) { QZ = { kind, items, i: 0, ok: 0, ans: null, built: [], onDone }; draw(); autoSay(); }
  function autoSay() { const q = QZ && QZ.items[QZ.i]; if (q && q.auto) setTimeout(() => say(q.auto, .85), 250); }
  function quizView(l) {
    const q = QZ.items[QZ.i]; if (!q) return resultView();
    const n = QZ.items.length, answered = QZ.ans != null;
    let body = "";
    if (q.t === "c") body = `<div class="e1-opts">${q.o.map((o, i) => `<button type="button" class="e1-opt ${answered ? (i === q.a ? "ok" : i === QZ.ans ? "no" : "") : ""}" data-e1="ans" data-i="${i}" ${answered ? "disabled" : ""}>${esc(o)}</button>`).join("")}</div>`;
    else if (q.t === "g") body = `<form class="e1-gap" data-e1="gapf"><input type="text" id="e1-gap" autocomplete="off" autocapitalize="off" spellcheck="false" ${answered ? "disabled" : ""} value="${answered ? esc(QZ.typed || "") : ""}" placeholder="Type the answer · Escribe la respuesta" aria-label="Answer"><button type="submit" class="e1-btn" ${answered ? "disabled" : ""}>Check · Revisar</button></form>`;
    else body = `<div class="e1-built" aria-live="polite">${QZ.built.map((w, i) => `<button type="button" class="e1-chip on" data-e1="unpick" data-i="${i}" ${answered ? "disabled" : ""}>${esc(w)}</button>`).join("") || `<span class="e1-sub">Tap the words in order · Toca las palabras en orden</span>`}</div>
      <div class="e1-pool">${q.words.map((w, i) => QZ.used && QZ.used.includes(i) ? "" : `<button type="button" class="e1-chip" data-e1="pick" data-i="${i}" ${answered ? "disabled" : ""}>${esc(w)}</button>`).join("")}</div>
      ${answered ? "" : `<button type="button" class="e1-btn" data-e1="ocheck" ${QZ.built.length ? "" : "disabled"}>Check · Revisar</button>`}`;
    const right = answered && QZ.right;
    const correct = q.t === "c" ? q.o[q.a] : q.t === "g" ? q.a[0] : q.a;
    return `<div class="e1-quiz"><div class="e1-qhead"><span>${QZ.kind === "v" ? "🔤 Vocabulary" : QZ.kind === "g" ? "✏️ Grammar" : "✅ Unit test"} · ${QZ.i + 1}/${n}</span><span class="e1-mini wide"><i style="width:${Math.round(100 * QZ.i / n)}%"></i></span><span>⭐ ${QZ.ok}</span></div>
      <p class="e1-qp">${q.t === "o" ? "Put the words in order · Ordena las palabras" : esc(q.p).replace(/___/g, "<span class=\"e1-blank\">____</span>")}${q.auto || q.say ? ` <button type="button" class="e1-say" data-say="${esc(q.auto || q.say)}" aria-label="Listen">🔊</button>` : ""}</p>
      ${body}
      ${answered ? `<div class="e1-fb ${right ? "ok" : "no"}" role="status"><b>${right ? "✓ Correct! · ¡Correcto!" : "✗ Not quite · Casi"}</b>${right ? "" : `<br>Answer · Respuesta: <b>${esc(correct)}</b>`}${q.tip ? `<br><span>💡 ${esc(q.tip)}</span>` : ""}</div>
        <button type="button" class="e1-btn" data-e1="nextq">${QZ.i + 1 < n ? "Next · Siguiente →" : "See results · Ver resultado"}</button>` : ""}
      <button type="button" class="e1-link" data-e1="quit">✕ Exit · Salir</button></div>`;
  }
  function resultView() {
    const n = QZ.items.length, sc = Math.round(100 * QZ.ok / n);
    if (QZ.onDone) QZ.onDone(sc); QZ.onDone = null;
    return `<div class="e1-res"><div class="e1-big">${sc}%</div><div><b>${QZ.ok}/${n} correct · correctas</b><p>${sc >= 90 ? "Excellent! · ¡Excelente!" : sc >= 70 ? "Good job! You passed. · ¡Buen trabajo! Aprobaste." : "Keep practising and try again. · Sigue practicando e inténtalo otra vez."}</p>
      <button type="button" class="e1-btn" data-e1="again">↻ Try again · Otra vez</button> <button type="button" class="e1-btn ghost" data-e1="quit">Done · Listo</button></div></div>`;
  }
  function answer(right, extra) { QZ.ans = extra == null ? 0 : extra; QZ.right = right; if (right) QZ.ok++; draw(); }
  const gapOk = (typed, alts) => alts.some(a => norm(a) === norm(typed));

  /* ---------- reading ---------- */
  function readTab(l) {
    const R = l.read, sv = (ST().d[l.id] || {}).r, A = V.rans || {};
    const checked = V.rchk === l.id;
    return `<p class="e1-intro">Read (or listen) and answer. Tap “ES” under a paragraph to see it in Spanish. · Lee (o escucha) y responde. Toca “ES” debajo de un párrafo para verlo en español.</p>
      <article class="e1-read"><h3>📖 ${esc(R.t)} <small>· ${esc(R.es)}</small> <button type="button" class="e1-say" data-say="${esc(R.text.join(" "))}" aria-label="Listen to the text">🔊</button></h3>
      ${R.text.map((p, i) => `<p>${esc(p)}</p><details class="e1-tr"><summary>ES</summary><p>${esc(R.tr[i])}</p></details>`).join("")}</article>
      ${questions(R.q, "r", A, checked)}
      ${checked ? `<div class="e1-res sm"><div class="e1-big">${sv}%</div><div>${sv >= 60 ? "✓ Reading complete · Lectura aprobada" : "Read again and try once more · Vuelve a leer e inténtalo"}</div></div>` : ""}
      <button type="button" class="e1-btn" data-e1="${checked ? "rreset" : "rcheck"}">${checked ? "↻ Try again · Otra vez" : "Check answers · Revisar"}</button>`;
  }
  function questions(Q, k, A, checked) {
    return `<ol class="e1-qs">${Q.map((q, i) => { const opts = q[0] === "tf" ? ["True · Verdadero", "False · Falso"] : q[2]; const right = q[0] === "tf" ? (q[2] ? 0 : 1) : q[3];
      return `<li><p>${esc(q[1])}</p><div class="e1-tf">${opts.map((o, j) => `<button type="button" aria-pressed="${A[i] === j}" class="${checked ? (j === right ? "ok" : A[i] === j ? "no" : "") : ""}" data-e1="qa" data-k="${k}" data-q="${i}" data-j="${j}" ${checked ? "disabled" : ""}>${esc(o)}</button>`).join("")}</div></li>`; }).join("")}</ol>`;
  }
  function scoreQs(Q, A) { let ok = 0; Q.forEach((q, i) => { const right = q[0] === "tf" ? (q[2] ? 0 : 1) : q[3]; if (A[i] === right) ok++; }); return Math.round(100 * ok / Q.length); }

  /* ---------- listening ---------- */
  function listenTab(l) {
    const L = l.listen, A = V.lans || {}, checked = V.lchk === l.id, sv = (ST().d[l.id] || {}).l;
    return `<p class="e1-intro">Listen to the conversation (two voices). Answer the questions. The script appears after you check. · Escucha la conversación (dos voces). Responde. El texto aparece después de revisar.</p>
      <div class="e1-player"><h3>🎧 ${esc(L.t)} <small>· ${esc(L.es)}</small></h3>
        <button type="button" class="e1-btn" data-e1="play" data-r=".92">▶ Play · Reproducir</button> <button type="button" class="e1-btn ghost" data-e1="play" data-r=".7">🐢 Slow · Lento</button> <button type="button" class="e1-btn ghost" data-e1="stop">■ Stop</button></div>
      ${questions(L.q, "l", A, checked)}
      ${checked ? `<div class="e1-res sm"><div class="e1-big">${sv}%</div><div>${sv >= 60 ? "✓ Listening complete · Listening aprobado" : "Listen again and try once more · Escucha otra vez"}</div></div>
        <details class="e1-tr" open><summary>📄 Script · Texto</summary>${L.lines.map(x => `<p><b>${x[0]}:</b> ${esc(x[1])} <button type="button" class="e1-say" data-say="${esc(x[1])}" aria-label="Listen">🔊</button></p>`).join("")}</details>` : ""}
      <button type="button" class="e1-btn" data-e1="${checked ? "lreset" : "lcheck"}">${checked ? "↻ Try again · Otra vez" : "Check answers · Revisar"}</button>`;
  }

  /* ---------- speaking ---------- */
  function speakTab(l) {
    const d = D(l.id), said = d.sp || {}, okN = Object.values(said).filter(x => x >= 70).length;
    return `<p class="e1-intro">Listen 🔊, then press 🎤 and say the sentence. 70% or more = ✓. Say at least 4 well. · Escucha, luego presiona 🎤 y di la frase. 70% o más = ✓. Di bien al menos 4.</p>
      ${REC ? "" : `<p class="e1-warn">Your browser can't listen to the microphone. Use Chrome or Edge, or practise aloud and ask your teacher. · Tu navegador no puede usar el micrófono. Usa Chrome o Edge.</p>`}
      <div class="e1-badge ${okN >= 4 ? "ok" : ""}">🎤 ${okN}/${l.speak.length} ✓</div>
      <ul class="e1-sp">${l.speak.map((t, i) => `<li><span class="e1-spt">${esc(t)}</span><button type="button" class="e1-say" data-say="${esc(t.replace(/…/g, ""))}" aria-label="Listen">🔊</button>
        <button type="button" class="e1-mic" data-e1="mic" data-i="${i}" ${REC ? "" : "disabled"} aria-label="Speak">🎤</button><span class="e1-score ${said[i] >= 70 ? "ok" : ""}" id="e1-sc-${i}">${said[i] != null ? said[i] + "%" : ""}</span></li>`).join("")}</ul>
      <div class="e1-gcard"><h4>🗣️ Free speaking · Habla libre</h4><p>${esc(l.sprompt[0])}</p>${es(l.sprompt[1])}
        <button type="button" class="e1-mic big" data-e1="free" ${REC ? "" : "disabled"}>🎤 Record · Grabar</button><p class="e1-free" id="e1-free">${d.fr ? `“${esc(d.fr)}” · ${d.fr.split(/\s+/).length} words` : ""}</p></div>`;
  }

  /* ---------- writing ---------- */
  // A target word counts in any letter case; "'s" counts inside a word (Ana's); "there is" also counts as "there's".
  function hasWord(t, w) { const q = w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/'/g, "['’]");
    if (/^'/.test(w)) return new RegExp(q, "i").test(t);
    const alt = /^there is$/i.test(w) ? "there(?: is|['’]s)" : q;
    return new RegExp("(^|[^a-z])" + alt + "([^a-z]|$)", "i").test(t); }
  function writeTab(l) {
    const W = l.write, txt = ST().wr[l.id] || "", n = txt.trim() ? txt.trim().split(/\s+/).length : 0;
    const has = W.words.map(w => [w, hasWord(txt, w)]);
    return `<p class="e1-intro">${esc(W.en)}</p>${es(W.es)}
      <div class="e1-wstat"><span class="${n >= W.min ? "ok" : ""}">✍️ ${n}/${W.min} words · palabras</span><span>Use · Usa: ${has.map(h => `<em class="${h[1] ? "on" : ""}">${esc(h[0])}</em>`).join(" ")}</span></div>
      <textarea class="e1-ta" id="e1-ta" rows="9" aria-label="Your text" placeholder="Write here in English… · Escribe aquí en inglés…">${esc(txt)}</textarea>
      <div class="e1-qrow"><button type="button" class="e1-btn" data-e1="wsave">💾 Save · Guardar</button><span class="e1-sub" id="e1-wmsg">${isDone(l.id, "w") ? "✓ Saved and complete · Guardado y completo" : ""}</span></div>
      <details class="e1-tr"><summary>👀 See a model · Ver un ejemplo</summary><pre class="e1-model">${esc(W.model)}</pre></details>
      <p class="e1-sub">Your teacher can read your text in the dashboard. · Tu maestro puede leer tu texto en el panel.</p>`;
  }

  /* ---------- unit page: test + self-assessment ---------- */
  function unitPage() {
    const u = U().find(x => x.n === V.unit); if (!u) { V.unit = 0; return homePage(); }
    const back = `<div class="e1-top" style="--c:${u.c}"><button type="button" class="e1-back" data-e1="home">← English 1</button><div><p class="e1-k">Unit ${u.n}</p><h2>${u.em} ${esc(u.en)} <small>· ${esc(u.es)}</small></h2></div></div>`;
    if (V.mode === "self") { const sa = ST().sa[u.n] || {};
      return back + `<div class="e1-body"><h3 class="e1-h">🪞 Self-assessment · Autoevaluación</h3><p class="e1-intro">How well can you do this? · ¿Qué tan bien puedes hacerlo?</p>
        <ul class="e1-can">${u.can.map((c, i) => `<li><div><b>${esc(c[0])}</b>${es(c[1])}</div><div class="e1-tf">${[["😟", "Not yet · Aún no"], ["🙂", "With help · Con ayuda"], ["😃", "Yes! · ¡Sí!"]].map((o, j) => `<button type="button" aria-pressed="${sa[i] === j}" data-e1="sa" data-i="${i}" data-j="${j}" title="${o[1]}">${o[0]}<small>${o[1]}</small></button>`).join("")}</div></li>`).join("")}</ul>
        <p class="e1-sub">Saved automatically · Se guarda solo. Your teacher sees it. · Tu maestro lo ve.</p></div>`; }
    if (QZ && QZ.kind === "t") return back + `<div class="e1-body">${quizView(null)}</div>`;
    const best = ST().t[u.n];
    return back + `<div class="e1-body"><h3 class="e1-h">✅ Unit ${u.n} test · Examen de la unidad</h3>
      <p class="e1-intro">20 questions: vocabulary and grammar from the three lessons. You need 70%. · 20 preguntas de vocabulario y gramática de las tres lecciones. Necesitas 70%.</p>
      <div class="e1-qrow"><button type="button" class="e1-btn" data-e1="tstart" data-n="${u.n}">Start · Empezar</button>${best != null ? `<span class="e1-badge ${best >= 70 ? "ok" : ""}">Best · Mejor: ${best}%</span>` : ""}</div></div>`;
  }
  function unitTest(u) {
    const g = shuf(u.lessons.flatMap(l => gItems(l.gq))).slice(0, 12);
    const W = u.lessons.flatMap(words), v = shuf(W).slice(0, 8).map((w, i) => { const opts = shuf([w, ...shuf(W.filter(x => x.en !== w.en)).slice(0, 3)]);
      return i % 2 ? { t: "c", p: `${w.em}  ${w.es}`, o: opts.map(x => x.en), a: opts.indexOf(w) } : { t: "c", p: `“${w.en}” = ?`, o: opts.map(x => x.es), a: opts.indexOf(w) }; });
    return shuf(g.concat(v));
  }


  /* ---------- teacher: assign the course and follow every student ---------- */
  const isT = () => !!window.TD_TEACHER;
  let T = { rows: null, busy: false, err: "", open: "", msg: "" };
  const codesOf = r => String(r.level || "").split(",").map(x => x.trim()).filter(Boolean);
  async function loadT() {
    const F = window.TD_FB; if (!F || T.busy) return; T.busy = true; T.err = "";
    try {
      const [ros, sts] = await Promise.all([F.getDocs(F.collection(F.db, "roster")), F.getDocs(F.collection(F.db, "students"))]);
      const st = {}; sts.forEach(d => { const v = d.data() || {}; let x = {}; try { x = JSON.parse(v.state || "{}"); } catch (e) { } st[d.id] = { s: x, up: v.updated || 0 }; });
      const rows = []; ros.forEach(d => { const v = d.data() || {}; if (v.b1hub || v.role === "teacher") return; rows.push({ id: d.id, name: v.name || d.id, level: v.level || "", s: (st[d.id] || {}).s || {}, up: (st[d.id] || {}).up || 0 }); });
      T.rows = rows.sort((a, b) => a.name.localeCompare(b.name));
    } catch (e) { T.err = "Could not load the students · No se pudieron cargar los alumnos"; }
    T.busy = false; if (!V.id && !V.unit) draw();
  }
  const stepsOf = (x, id) => { const d = ((x || {}).d || {})[id] || {}; return STEPS.filter(s => d[s[0]] != null && d[s[0]] >= PASS[s[0]]).length; };
  function teacherPanel() {
    if (!T.rows && !T.busy && !T.err) setTimeout(loadT, 0);
    const all = lessons(), head = `<div class="e1-tp-h"><div><p class="e1-k">👩‍🏫 Teacher · Maestro</p><h3>My students in English 1 · Mis alumnos en Inglés 1</h3>
      <p class="e1-sub">Tap <b>Assign</b> to give the course to a student. Their progress updates when they study. · Toca <b>Asignar</b> para darle el curso a un alumno. Su avance se actualiza cuando estudia.</p></div>
      <button type="button" class="e1-btn ghost" data-e1="trel">↻ Refresh · Actualizar</button></div>`;
    if (T.err) return `<section class="e1-tp">${head}<p class="e1-warn">${esc(T.err)}</p></section>`;
    if (!T.rows) return `<section class="e1-tp">${head}<div class="e1-skel"></div><div class="e1-skel"></div><div class="e1-skel"></div></section>`;
    if (!T.rows.length) return `<section class="e1-tp">${head}<p class="e1-sub">You don't have students yet. Add them in Administration → Class. · Aún no tienes alumnos. Agrégalos en Administración.</p></section>`;
    const on = r => { const c = codesOf(r); return !c.length || c.includes("EN1"); };
    const nOn = T.rows.filter(r => codesOf(r).includes("EN1")).length, nAll = T.rows.filter(r => !codesOf(r).length).length;
    return `<section class="e1-tp">${head}
      <div class="e1-qrow"><span class="e1-badge ok">🎓 ${nOn} assigned · asignados</span>${nAll ? `<span class="e1-badge">${nAll} see everything · ven todo</span>` : ""}
        <button type="button" class="e1-btn" data-e1="tall">➕ Assign to everyone · Asignar a todos</button></div>
      ${T.msg ? `<p class="e1-sub" role="status">${esc(T.msg)}</p>` : ""}
      <div class="e1-tblw"><table class="e1-tbl e1-tt"><thead><tr><th>Student · Alumno</th><th>Course · Curso</th>${all.map(l => `<th title="${esc(l.en)}">${l.id}</th>`).join("")}<th>Tests</th><th></th></tr></thead><tbody>
      ${T.rows.map(r => { const x = r.s.en1 || {}, c = codesOf(r), has = c.includes("EN1"), every = !c.length, done = all.filter(l => stepsOf(x, l.id) === STEPS.length).length;
        return `<tr><td><b>${esc(r.name)}</b><br><small>${done}/${all.length} lessons${r.up ? " · " + new Date(r.up).toLocaleDateString() : ""}</small></td>
          <td>${every ? `<span class="e1-chip-s ok" title="No courses ticked: this student sees everything · Sin cursos marcados: ve todo">✓ all · todo</span>` : has ? `<button type="button" class="e1-tg on" data-e1="tset" data-id="${esc(r.id)}" data-v="0" aria-pressed="true">✓ Assigned</button>` : `<button type="button" class="e1-tg" data-e1="tset" data-id="${esc(r.id)}" data-v="1" aria-pressed="false">Assign · Asignar</button>`}</td>
          ${all.map(l => { const n = stepsOf(x, l.id); return `<td class="e1-cell s${n === 7 ? "f" : n ? "p" : "0"}" title="${esc(l.en)}: ${n}/7">${n ? n + "/7" : "–"}</td>`; }).join("")}
          <td>${[1, 2, 3].map(n => (x.t || {})[n] != null ? `U${n} ${x.t[n]}%` : "").filter(Boolean).join("<br>") || "–"}</td>
          <td><button type="button" class="e1-link" data-e1="topen" data-id="${esc(r.id)}">${T.open === r.id ? "Hide · Ocultar" : "Details · Detalles"}</button></td></tr>
          ${T.open === r.id ? `<tr><td colspan="${all.length + 4}">${detail(r)}</td></tr>` : ""}`; }).join("")}</tbody></table></div>
      <p class="e1-sub">Each cell = steps done in that lesson (Learn, Vocabulary, Grammar, Reading, Listening, Speaking, Writing). · Cada celda = pasos completados en esa lección.</p></section>`;
  }
  function detail(r) {
    const x = r.s.en1 || {}, d = x.d || {}, all = lessons();
    const started = all.filter(l => d[l.id] && Object.keys(d[l.id]).length);
    const rowsH = started.map(l => { const z = d[l.id]; return `<li><b>${l.id} ${esc(l.en)}</b>: ${STEPS.map(s => `${s[1]} ${z[s[0]] == null ? "–" : s[0] === "k" || s[0] === "w" ? (z[s[0]] >= 1 ? "✓" : "…") : s[0] === "s" ? z.s + "/" + l.speak.length : z[s[0]] + "%"}`).join(" · ")}</li>`; }).join("");
    const sa = Object.keys(x.sa || {}).map(n => { const u = U().find(q => q.n === +n); const v = x.sa[n]; return u ? `<li>Unit ${n}: ${u.can.map((c, i) => v[i] == null ? "" : ["😟", "🙂", "😃"][v[i]] + " " + esc(c[0])).filter(Boolean).join(" · ")}</li>` : ""; }).join("");
    const ws = all.filter(l => (x.wr || {})[l.id] && x.wr[l.id].trim()).map(l => `<details><summary>✍️ ${l.id} ${esc(l.en)} · ${x.wr[l.id].trim().split(/\s+/).length} words</summary><pre class="e1-model">${esc(x.wr[l.id])}</pre></details>`).join("");
    return `<div class="e1-det">${started.length ? `<ul>${rowsH}</ul>` : `<p class="e1-sub">No activity yet · Aún no hay actividad.</p>`}${sa ? `<h4>🪞 Self-assessment · Autoevaluación</h4><ul>${sa}</ul>` : ""}${ws ? `<h4>📝 Writing</h4>${ws}` : ""}</div>`;
  }
  async function setAssign(ids, on) {
    const F = window.TD_FB; if (!F) return; let n = 0, skip = [];
    for (const id of ids) { const r = T.rows.find(x => x.id === id); if (!r) continue; let c = codesOf(r);
      if (on) { if (!c.length || c.includes("EN1")) continue; c.push("EN1"); }
      else { c = c.filter(x => x !== "EN1"); if (!c.length) { skip.push(r.name); continue; } }
      try { await F.setDoc(F.doc(F.db, "roster", id), { level: c.join(",") }, { merge: true }); r.level = c.join(","); n++; } catch (e) { T.msg = "Could not save · No se pudo guardar"; }
    }
    T.msg = (on ? "✅ Assigned to " : "Removed from ") + n + (n === 1 ? " student" : " students") + (skip.length ? ` · ${skip.join(", ")}: English 1 is their only course. To remove it, tick another course for them in Administration (with no courses they would see everything). · Es su único curso; márcale otro en Administración.` : "");
    draw();
  }

  /* ---------- events ---------- */
  function setScore(id, k, sc) { const d = D(id); if (d[k] == null || sc > d[k]) d[k] = sc; store(); if (sc >= PASS[k]) { const l = lessonById(id); log("🎓", `English 1 · ${id} ${l ? l.en : ""} · ${k}`); } }
  document.addEventListener("click", e => {
    const box = el(); if (!box || !box.contains(e.target)) return;
    const sy = e.target.closest("[data-say]"); if (sy && !sy.matches("[data-e1]")) { say(sy.dataset.say); return; }
    const b = e.target.closest("[data-e1]"); if (!b) return;
    const a = b.dataset.e1, l = V.id ? lessonById(V.id) : null;
    if (a === "es") return;  // handled by change
    if (a === "home") return go({ id: "", unit: 0, mode: "" });
    if (a === "open") { ST().cur = b.dataset.id; store(); return go({ id: b.dataset.id, tab: "k", unit: 0, rans: {}, lans: {}, rchk: "", lchk: "" }); }
    if (a === "tab") return go({ tab: b.dataset.t, rans: {}, lans: {}, rchk: "", lchk: "" });
    if (a === "unit") return go({ unit: +b.dataset.n, id: "", mode: "" });
    if (a === "self") return go({ unit: +b.dataset.n, id: "", mode: "self" });
    if (a === "vquiz") { startQuiz("v", vocabQuiz(l), sc => setScore(l.id, "v", sc)); return; }
    if (a === "gquiz") { startQuiz("g", shuf(gItems(l.gq)), sc => setScore(l.id, "g", sc)); return; }
    if (a === "tstart") { const u = U().find(x => x.n === +b.dataset.n); startQuiz("t", unitTest(u), sc => { const s = ST(); if (s.t[u.n] == null || sc > s.t[u.n]) s.t[u.n] = sc; store(); if (sc >= 70) log("✅", "English 1 · Unit " + u.n + " test " + sc + "%"); }); return; }
    if (a === "ans" && QZ) { const i = +b.dataset.i, q = QZ.items[QZ.i]; return answer(i === q.a, i); }
    if (a === "pick" && QZ) { const q = QZ.items[QZ.i], i = +b.dataset.i; QZ.used = QZ.used || []; QZ.used.push(i); QZ.built.push(q.words[i]); return draw(); }
    if (a === "unpick" && QZ) { const i = +b.dataset.i; QZ.built.splice(i, 1); QZ.used.splice(i, 1); return draw(); }
    if (a === "ocheck" && QZ) { const q = QZ.items[QZ.i]; return answer(norm(QZ.built.join(" ")) === norm(q.a), 0); }
    if (a === "nextq" && QZ) { QZ.i++; QZ.ans = null; QZ.built = []; QZ.used = []; QZ.typed = ""; draw(); autoSay(); const f = document.getElementById("e1-gap"); if (f) f.focus(); return; }
    if (a === "again" && QZ) { const k = QZ.kind; QZ = null; if (k === "v") b.dataset.e1 = "vquiz"; if (k === "v") return startQuiz("v", vocabQuiz(l), sc => setScore(l.id, "v", sc)); if (k === "g") return startQuiz("g", shuf(gItems(l.gq)), sc => setScore(l.id, "g", sc)); const u = U().find(x => x.n === V.unit); return startQuiz("t", unitTest(u), sc => { const s = ST(); if (s.t[u.n] == null || sc > s.t[u.n]) s.t[u.n] = sc; store(); }); }
    if (a === "quit") { QZ = null; return draw(); }
    if (a === "qa") { const k = b.dataset.k, key = k === "r" ? "rans" : "lans"; V[key] = Object.assign({}, V[key] || {}, { [b.dataset.q]: +b.dataset.j }); return draw(); }
    if (a === "rcheck" || a === "lcheck") { const k = a[0], Q = k === "r" ? l.read.q : l.listen.q, A = V[k === "r" ? "rans" : "lans"] || {};
      if (Object.keys(A).length < Q.length) { alertLine(b, "Answer all the questions first · Responde todas primero"); return; }
      setScore(l.id, k, scoreQs(Q, A)); V[k + "chk"] = l.id; return draw(); }
    if (a === "rreset") return go({ rans: {}, rchk: "" });
    if (a === "lreset") return go({ lans: {}, lchk: "" });
    if (a === "play") { sayLines(l.listen.lines, +b.dataset.r); return; }
    if (a === "stop") { try { speechSynthesis.cancel(); } catch (x) { } return; }
    if (a === "mic") { const i = +b.dataset.i, t = l.speak[i], sc = document.getElementById("e1-sc-" + i); b.classList.add("rec"); sc.textContent = "…";
      listenOnce((alts, err) => { b.classList.remove("rec"); if (!alts) { sc.textContent = err === "no-speech" ? "🔇" : "⚠️"; return; } const r = scoreSay(t, alts); sc.textContent = r.sc + "%"; sc.title = "“" + r.said + "”"; sc.classList.toggle("ok", r.sc >= 70);
        const d = D(l.id); d.sp = d.sp || {}; if (d.sp[i] == null || r.sc > d.sp[i]) d.sp[i] = r.sc; const okN = Object.values(d.sp).filter(x => x >= 70).length; if (d.s == null || okN > d.s) setScore(l.id, "s", okN); else store(); }, () => b.classList.remove("rec")); return; }
    if (a === "free") { const out = document.getElementById("e1-free"); b.classList.add("rec"); out.textContent = "🎙️ Listening… · Escuchando…";
      listenOnce((alts, err) => { b.classList.remove("rec"); if (!alts) { out.textContent = "⚠️ " + (err || ""); return; } const t = alts[0]; out.textContent = `“${t}” · ${t.split(/\s+/).length} words`; D(l.id).fr = t.slice(0, 400); store(); }, () => b.classList.remove("rec")); return; }
    if (a === "wsave") { const t = document.getElementById("e1-ta").value.slice(0, 4000); ST().wr[l.id] = t; const W = l.write, n = t.trim() ? t.trim().split(/\s+/).length : 0;
      const ok = n >= W.min && W.words.every(w => hasWord(t, w));
      if (ok) setScore(l.id, "w", 1); else { const d = D(l.id); if (d.w == null) d.w = 0; store(); }
      draw(); const m = document.getElementById("e1-wmsg"); if (m) m.textContent = ok ? "✓ Saved and complete · Guardado y completo" : `Saved. To complete it: ${W.min}+ words and all the target words. · Guardado. Para completarlo: ${W.min}+ palabras y todas las palabras clave.`; return; }
    if (a === "trel") { T.rows = null; T.msg = ""; draw(); return loadT(); }
    if (a === "topen") { T.open = T.open === b.dataset.id ? "" : b.dataset.id; return draw(); }
    if (a === "tset") { b.disabled = true; return setAssign([b.dataset.id], b.dataset.v === "1"); }
    if (a === "tall") { if (!b.dataset.sure) { b.dataset.sure = "1"; b.textContent = "Tap again to confirm · Toca otra vez para confirmar"; return; } b.disabled = true; return setAssign(T.rows.map(r => r.id), true); }
    if (a === "sa") { const s = ST(), n = V.unit; s.sa[n] = Object.assign({}, s.sa[n] || {}, { [b.dataset.i]: +b.dataset.j }); store(); return draw(); }
  });
  document.addEventListener("change", e => { const box = el(); if (!box || !box.contains(e.target)) return; if (e.target.matches('[data-e1="es"]')) { ST().es = e.target.checked ? 1 : 0; store(); draw(); } });
  document.addEventListener("submit", e => { const box = el(); if (!box || !box.contains(e.target) || !e.target.matches('[data-e1="gapf"]')) return; e.preventDefault(); if (!QZ) return;
    const v = document.getElementById("e1-gap").value; if (!v.trim()) return; const q = QZ.items[QZ.i]; QZ.typed = v; answer(gapOk(v, q.a), 0); });
  document.addEventListener("input", e => { if (e.target.id !== "e1-ta") return; const l = lessonById(V.id); if (!l) return; const t = e.target.value, n = t.trim() ? t.trim().split(/\s+/).length : 0;
    const s = el().querySelector(".e1-wstat span"); if (s) { s.textContent = `✍️ ${n}/${l.write.min} words · palabras`; s.classList.toggle("ok", n >= l.write.min); } });
  function alertLine(b, t) { let p = b.parentNode.querySelector(".e1-warn.tmp"); if (!p) { p = document.createElement("p"); p.className = "e1-warn tmp"; p.setAttribute("role", "alert"); b.parentNode.insertBefore(p, b); } p.textContent = t; }

  /* ---------- teacher summary ---------- */
  function summary(st) {
    const x = st && st.en1; if (!x || !x.d) return ""; const all = lessons(); if (!all.length) return "";
    const pc = id => { const d = x.d[id] || {}; return STEPS.filter(s => d[s[0]] != null && d[s[0]] >= PASS[s[0]]).length; };
    const on = all.filter(l => x.d[l.id] && Object.keys(x.d[l.id]).length); if (!on.length && !Object.keys(x.t || {}).length) return "";
    const done = all.filter(l => pc(l.id) === STEPS.length).length;
    const tests = Object.keys(x.t || {}).map(n => "Unit " + n + " test " + x.t[n] + "%");
    const self = Object.keys(x.sa || {}).map(n => { const v = Object.values(x.sa[n]); return "U" + n + " self " + v.filter(z => z === 2).length + "😃/" + v.length; });
    const ws = all.filter(l => (x.wr || {})[l.id] && x.wr[l.id].trim());
    return `<p class="sub" style="margin-top:6px"><b>🎓 English 1:</b> ${done}/${all.length} lessons complete · ${on.map(l => { const d = x.d[l.id] || {}; return l.id + " " + pc(l.id) + "/7" + (d.v != null ? " voc " + d.v + "%" : "") + (d.g != null ? " gram " + d.g + "%" : ""); }).join(", ")}${tests.length ? " · " + tests.join(", ") : ""}${self.length ? " · " + self.join(", ") : ""}</p>${ws.map(l => `<details><summary>✍️ English 1 · ${l.id} ${esc(l.en)} · ${x.wr[l.id].trim().split(/\s+/).length} words</summary><pre style="white-space:pre-wrap">${esc(x.wr[l.id])}</pre></details>`).join("")}`;
  }

  /* ---------- styles ---------- */
  const css = document.createElement("style"); css.textContent = `
.e1{--c:#3b5bdb;max-width:980px;margin:0 auto;display:grid;gap:16px;line-height:1.5}
.e1 h2,.e1 h3,.e1 h4{margin:0;line-height:1.25}.e1 small{font-weight:500;color:var(--muted,#5b6475)}
.e1-hero{display:flex;gap:16px;align-items:center;justify-content:space-between;background:#eef2ff;border-radius:20px;padding:24px;flex-wrap:wrap}.e1-hero h2{font-size:1.8rem;margin:4px 0 8px}.e1-hero p{margin:0 0 4px;max-width:60ch}
.e1-k{margin:0;font-size:.78rem;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--c)}
.e1-es{margin:2px 0 0;color:#5b6475;font-size:.93rem}.e1-sub{margin:4px 0 0;font-size:.92rem}
.e1-ring{width:96px;height:96px;border-radius:50%;display:grid;place-items:center;align-content:center;background:conic-gradient(#3b5bdb calc(var(--p)*1%),#d9e0f5 0);position:relative;flex:none}.e1-ring::before{content:"";position:absolute;inset:9px;border-radius:50%;background:#eef2ff}.e1-ring b,.e1-ring span{position:relative;font-size:1.2rem}.e1-ring span{font-size:.72rem}
.e1-bar-row{display:flex;justify-content:flex-end}.e1-sw{display:inline-flex;gap:8px;align-items:center;font-size:.9rem;font-weight:600;cursor:pointer}.e1-sw input{width:18px;height:18px}
.e1-unit{border:1.5px solid var(--line,#dfe4ee);border-radius:20px;padding:16px;display:grid;gap:12px;border-top:6px solid var(--c)}
.e1-uh{display:flex;gap:12px;align-items:flex-start}.e1-uem{font-size:2.2rem;line-height:1}
.e1-lgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px}
.e1-lcard{display:grid;grid-template-columns:auto 1fr;gap:4px 10px;align-items:center;text-align:left;border:1.5px solid var(--line,#dfe4ee);background:#fff;border-radius:16px;padding:12px;cursor:pointer;font:inherit;color:inherit;transition:transform .3s cubic-bezier(.22,1,.36,1),box-shadow .3s}
.e1-lcard:hover{transform:translateY(-2px);box-shadow:0 8px 24px #1f2a4415}.e1-lcard:focus-visible,.e1 button:focus-visible{outline:3px solid #7aa2ff;outline-offset:2px}
.e1-lem{font-size:1.8rem;grid-row:span 1}.e1-mini{grid-column:1/-1;height:6px;border-radius:99px;background:#e6eaf3;overflow:hidden;display:block}.e1-mini i{display:block;height:100%;background:var(--c,#3b5bdb);border-radius:99px}.e1-mini.wide{flex:1;grid-column:auto}
.e1-steps{grid-column:1/-1;display:flex;gap:4px;font-size:.85rem}.e1-steps em{font-style:normal;opacity:.3}.e1-steps em.ok{opacity:1}
.e1-urow,.e1-qrow{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.e1-btn{border:0;background:var(--c,#3b5bdb);color:#fff;border-radius:12px;padding:10px 16px;font:inherit;font-weight:700;cursor:pointer;transition:transform .2s cubic-bezier(.22,1,.36,1),opacity .2s}.e1-btn:active{transform:scale(.98)}.e1-btn:disabled{opacity:.45;cursor:default}
.e1-btn.ghost{background:#eef2ff;color:#1f2a44}.e1-link{border:0;background:none;color:#5b6475;font:inherit;cursor:pointer;text-decoration:underline;justify-self:start}
.e1-badge{display:inline-block;background:#fff4d6;border-radius:99px;padding:4px 12px;font-weight:700;font-size:.85rem;color:#7a4b00}.e1-badge.ok{background:#e3f7ea;color:#1b7a3d}
.e1-top{display:flex;gap:12px;align-items:center;flex-wrap:wrap;border-bottom:4px solid var(--c);padding-bottom:12px}.e1-top>div{flex:1;min-width:200px}.e1-top h2{font-size:1.4rem}
.e1-back{border:1.5px solid var(--line,#dfe4ee);background:#fff;border-radius:12px;padding:8px 12px;font:inherit;font-weight:700;cursor:pointer}
.e1-tabs{display:flex;gap:6px;overflow-x:auto;padding-bottom:4px;scrollbar-width:thin}.e1-tabs button{flex:none;border:1.5px solid var(--line,#dfe4ee);background:#fff;border-radius:12px;padding:8px 12px;font:inherit;font-size:.9rem;font-weight:600;cursor:pointer;display:flex;gap:6px;align-items:center;color:inherit}
.e1-tabs button.on{background:#1f2a44;color:#fff;border-color:#1f2a44}.e1-tabs button.ok:not(.on){border-color:#2b8a3e;color:#1b7a3d}
.e1-body{display:grid;gap:12px}.e1-intro{margin:0;font-weight:500}.e1-h{font-size:1.1rem;margin-top:8px}
.e1-topic{border:1.5px solid var(--line,#dfe4ee);border-radius:14px;padding:12px 16px;background:#fff}.e1-topic summary{cursor:pointer}.e1-topic p{margin:8px 0 0}
.e1-eg{margin:8px 0 0;padding-left:0;list-style:none;display:grid;gap:4px}.e1-eg li{display:flex;gap:8px;align-items:flex-start}
.e1-say{border:0;background:#eef2ff;border-radius:8px;min-width:32px;height:32px;cursor:pointer;font-size:.95rem;flex:none}
.e1-gcard{border:1.5px solid var(--line,#dfe4ee);border-left:6px solid var(--c,#3b5bdb);border-radius:14px;padding:12px 16px;background:#fbfcff;display:grid;gap:6px}.e1-gcard p{margin:0}
.e1-tblw{overflow-x:auto}.e1-tbl{border-collapse:collapse;font-size:.93rem;min-width:100%}.e1-tbl td,.e1-tbl th{border:1px solid #dfe4ee;padding:6px 10px;text-align:left;vertical-align:top}.e1-tbl th{background:#eef2ff}.e1-tbl td:first-child{font-weight:700}
.e1-done{color:#1b7a3d;font-weight:700;margin:0}
.e1-words{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}
.e1-word{display:grid;justify-items:center;gap:2px;border:1.5px solid var(--line,#dfe4ee);background:#fff;border-radius:14px;padding:12px 8px;cursor:pointer;font:inherit;color:inherit;text-align:center;transition:transform .2s cubic-bezier(.22,1,.36,1)}.e1-word:active{transform:scale(.98)}.e1-wem{font-size:1.8rem;line-height:1.2}.e1-word small{font-size:.82rem}
.e1-quiz{border:2px solid var(--c,#3b5bdb);border-radius:20px;padding:16px;display:grid;gap:12px;background:#fff}
.e1-qhead{display:flex;gap:12px;align-items:center;font-weight:700;font-size:.9rem}.e1-qp{font-size:1.25rem;font-weight:700;margin:0;display:flex;gap:8px;align-items:center;flex-wrap:wrap}.e1-blank{color:var(--c,#3b5bdb);letter-spacing:.1em}
.e1-opts{display:grid;gap:8px;grid-template-columns:repeat(auto-fit,minmax(180px,1fr))}.e1-opt{border:1.5px solid var(--line,#cfd6e4);background:#fff;border-radius:12px;padding:12px;font:inherit;font-weight:600;cursor:pointer;text-align:left;color:inherit}
.e1-opt.ok,.e1-tf button.ok{background:#e3f7ea;border-color:#2b8a3e;color:#1b5e2f}.e1-opt.no,.e1-tf button.no{background:#fde8e8;border-color:#c92a2a;color:#8a1c1c}
.e1-gap{display:flex;gap:8px;flex-wrap:wrap}.e1-gap input{flex:1;min-width:180px;font:inherit;font-size:1.1rem;padding:10px 12px;border:1.5px solid var(--line,#cfd6e4);border-radius:12px}
.e1-built{min-height:48px;border:2px dashed #cfd6e4;border-radius:12px;padding:8px;display:flex;flex-wrap:wrap;gap:6px;align-items:center}.e1-pool,.e1-gsum{display:flex;flex-wrap:wrap;gap:6px}
.e1-chip{border:1.5px solid var(--line,#cfd6e4);background:#fff;border-radius:99px;padding:6px 12px;font:inherit;font-weight:600;cursor:pointer;color:inherit}.e1-chip.on{background:#1f2a44;color:#fff;border-color:#1f2a44}div.e1-chip{cursor:default}
.e1-fb{border-radius:12px;padding:12px}.e1-fb.ok{background:#e3f7ea}.e1-fb.no{background:#fde8e8}.e1-fb span{font-size:.93rem}
.e1-res{display:flex;gap:16px;align-items:center;flex-wrap:wrap;border:2px solid var(--c,#3b5bdb);border-radius:16px;padding:16px}.e1-res p{margin:4px 0 8px}.e1-res.sm{padding:8px 16px}.e1-big{font-size:2.4rem;font-weight:800;color:var(--c,#3b5bdb)}.e1-res.sm .e1-big{font-size:1.6rem}
.e1-read{border:1.5px solid var(--line,#dfe4ee);border-radius:16px;padding:16px;background:#fff}.e1-read h3{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:8px}.e1-read p{margin:8px 0 0;font-size:1.05rem}
.e1-tr summary{cursor:pointer;font-size:.85rem;font-weight:700;color:var(--c,#3b5bdb);width:max-content}.e1-tr p{color:#5b6475;font-size:.95rem}
.e1-qs{display:grid;gap:12px;padding-left:20px;margin:0}.e1-qs p{margin:0 0 6px;font-weight:600}
.e1-tf{display:flex;flex-wrap:wrap;gap:6px}.e1-tf button{border:1.5px solid var(--line,#cfd6e4);background:#fff;border-radius:10px;padding:8px 12px;font:inherit;cursor:pointer;color:inherit;display:grid;justify-items:center}.e1-tf button[aria-pressed=true]{border-color:#1f2a44;background:#eef2ff;font-weight:700}.e1-tf small{font-size:.72rem}
.e1-player{border-radius:16px;padding:16px;background:#1f2a44;color:#fff;display:flex;gap:8px;flex-wrap:wrap;align-items:center}.e1-player h3{width:100%;color:#fff}.e1-player small{color:#c8d1e6}
.e1-sp{list-style:none;padding:0;margin:0;display:grid;gap:8px}.e1-sp li{display:flex;gap:8px;align-items:center;border:1.5px solid var(--line,#dfe4ee);border-radius:12px;padding:8px 12px;background:#fff}.e1-spt{flex:1;font-weight:600}
.e1-mic{border:0;background:#c92a2a;color:#fff;border-radius:50%;width:40px;height:40px;cursor:pointer;font-size:1rem;flex:none}.e1-mic.big{width:auto;border-radius:12px;padding:10px 16px;font-weight:700;font:inherit;justify-self:start}.e1-mic.rec{animation:e1p 1s infinite}.e1-mic:disabled{background:#9aa3b5}
@keyframes e1p{50%{box-shadow:0 0 0 8px #c92a2a33}}
.e1-score{min-width:44px;text-align:right;font-weight:800;color:#b35c00}.e1-score.ok{color:#1b7a3d}.e1-free{margin:0;font-style:italic}
.e1-warn{background:#fff4d6;border-radius:12px;padding:8px 12px;margin:0}
.e1-wstat{display:flex;gap:16px;flex-wrap:wrap;font-weight:700;color:#b35c00;align-items:center}.e1-wstat .ok{color:#1b7a3d}.e1-wstat em{font-style:normal;border:1.5px solid #cfd6e4;border-radius:99px;padding:2px 8px;margin:2px;display:inline-block;color:#5b6475;font-weight:600}.e1-wstat em.on{background:#2b8a3e;border-color:#2b8a3e;color:#fff}
.e1-ta{width:100%;box-sizing:border-box;font:inherit;line-height:1.6;padding:12px;border:1.5px solid var(--line,#cfd6e4);border-radius:12px;resize:vertical}
.e1-model{white-space:pre-wrap;font:inherit;background:#f4f6fb;border-radius:12px;padding:12px;margin:8px 0 0}
.e1-can{list-style:none;padding:0;margin:0;display:grid;gap:8px}.e1-can li{display:flex;gap:12px;justify-content:space-between;align-items:center;flex-wrap:wrap;border:1.5px solid var(--line,#dfe4ee);border-radius:12px;padding:12px;background:#fff}
.e1-next{display:flex;justify-content:flex-end}
.e1-tp{border:2px solid #1f2a44;border-radius:20px;padding:16px;display:grid;gap:12px;background:#fff}.e1-tp-h{display:flex;gap:12px;justify-content:space-between;align-items:flex-start;flex-wrap:wrap}.e1-tp-h h3{font-size:1.15rem}
.e1-tt{font-size:.85rem}.e1-tt th,.e1-tt td{text-align:center;white-space:nowrap}.e1-tt td:first-child,.e1-tt th:first-child{text-align:left;white-space:normal;min-width:120px}
.e1-cell.s0{color:#9aa3b5}.e1-cell.sp{background:#fff4d6;font-weight:700}.e1-cell.sf{background:#e3f7ea;color:#1b7a3d;font-weight:800}
.e1-tg{border:1.5px solid #3b5bdb;background:#fff;color:#3b5bdb;border-radius:99px;padding:4px 12px;font:inherit;font-weight:700;cursor:pointer}.e1-tg.on{background:#2b8a3e;border-color:#2b8a3e;color:#fff}.e1-tg:disabled{opacity:.5}
.e1-chip-s{display:inline-block;border-radius:99px;padding:4px 10px;background:#eef2ff;font-weight:700}.e1-chip-s.ok{background:#e3f7ea;color:#1b7a3d}
.e1-det{text-align:left;white-space:normal;display:grid;gap:6px;position:sticky;left:8px;max-width:min(900px,calc(100vw - 72px))}.e1-det ul{margin:0;padding-left:18px;display:grid;gap:4px}.e1-det h4{margin:4px 0 0}
.e1-skel{height:32px;border-radius:8px;background:linear-gradient(90deg,#eef1f7,#f7f9fc,#eef1f7);background-size:200% 100%;animation:e1s 1.2s infinite}@keyframes e1s{to{background-position:-200% 0}}
@media (max-width:560px){.e1-hero{padding:16px}.e1-hero h2{font-size:1.4rem}.e1-ring{width:76px;height:76px}.e1-qp{font-size:1.1rem}.e1-words{grid-template-columns:repeat(auto-fill,minmax(120px,1fr))}.e1-top h2{font-size:1.15rem}.e1-next .e1-btn{width:100%}}
@media (prefers-reduced-motion:reduce){.e1-lcard,.e1-btn,.e1-word{transition:none}.e1-mic.rec{animation:none}}`;
  document.head.appendChild(css);

  /* ---------- register the view (Learn · Aprende) ---------- */
  if (!VIEWS.some(x => x[0] === "eng1")) {
    const i = VIEWS.findIndex(x => x[0] === "course"); VIEWS.splice(i < 0 ? 0 : i + 1, 0, ["eng1", "English 1", '<path d="M4 19V6a2 2 0 012-2h12v15H6a2 2 0 00-2 2z"/><path d="M8 8h6M8 12h4"/>']);
    const lib = document.getElementById("v-library"); if (lib && !document.getElementById("v-eng1")) { const sec = document.createElement("section"); sec.className = "view"; sec.id = "v-eng1"; sec.setAttribute("aria-label", "English 1 course"); lib.parentNode.appendChild(sec); }
    const tabs = document.getElementById("tabs"); if (tabs) tabs.style.gridTemplateColumns = "repeat(" + VIEWS.length + ",1fr)";
    if (typeof render === "function") { const base = render; render = function () { base.apply(this, arguments); if (curView() === "eng1") draw(); }; try { render(); } catch (e) { } }
  }
  window.EN1 = { draw, summary, lessons, open: id => go({ id, tab: "k", unit: 0 }), state: () => V, quiz: () => QZ };
})();
