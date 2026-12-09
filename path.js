/* Teacher Dario · Reader "Step by step" lesson path (A1–C2 reading lessons; PET/FCE are not touched).
   Turns each reading into a guided unit like a coursebook page: warm-up → key words → predict → read & listen →
   order the story → reading detail → words in context → grammar → listening → speaking → writing.
   Only one activity is shown at a time; finished steps stay as a short summary you can reopen. */
(function () {
  if (typeof LESSONS === "undefined") return;
  const LVI = { A1: 0, A2: 1, B1: 2, B2: 3, C1: 4, C2: 5 };
  const E = t => (typeof esc === "function" ? esc(t) : String(t == null ? "" : t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])));
  const rnd = seed => { let h = 2166136261; for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 100000) / 100000; }; };
  const shufS = (a, r) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const st = id => { S.path = S.path || {}; return S.path[id] || (S.path[id] = { i: 0, done: {}, a: {}, seed: 1 }); };
  const persist = () => { try { save(); } catch (e) { } };
  const lvi = l => LVI[l.level] != null ? LVI[l.level] : 2;
  const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const sayTxt = (t, rate) => { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = "en-US"; u.rate = rate || .9; speechSynthesis.speak(u); } catch (e) { } };
  const SPK = typeof canSpeak !== "undefined" ? canSpeak : ("speechSynthesis" in window);

  /* ---------- build the activities of one lesson (cached per lesson + seed) ---------- */
  const CACHE = {};
  function build(l) {
    const P = st(l.id), key = l.id + ":" + P.seed; if (CACHE[key]) return CACHE[key];
    const r = rnd(key), k = lvi(l), keys = Object.keys(l.g);
    // key words: match word ↔ meaning
    const mw = shufS(keys, r).slice(0, Math.min(keys.length, 4 + Math.min(2, k)));
    // predict: what is the text about?
    // predict: which of these sentences will be in the text? (2 real + 2 from other texts of the same level)
    const same = LESSONS.filter(x => x.id !== l.id && x.level === l.level && x.topic !== l.topic), pool2 = same.length >= 2 ? same : LESSONS.filter(x => x.id !== l.id);
    const real = shufS(l.s.slice(1), r).slice(0, 2), fake = shufS(pool2, r).slice(0, 2).map(x => x.s[1 + Math.floor(r() * (x.s.length - 1))]);
    const pred = shufS(real.concat(fake).map(t => ({ t, ok: real.includes(t) })), r);
    // order the text: consecutive chunk of sentences
    const n = Math.min(l.s.length, 3 + Math.min(3, k)), start = Math.floor(r() * (l.s.length - n + 1));
    const ord = l.s.slice(start, start + n);
    // reading detail: complete sentences from the text with a key word
    const det = [];
    shufS(l.s.map((t, i) => i), r).forEach(i => {
      if (det.length >= 3 + Math.min(2, Math.floor(k / 2))) return; const t = l.s[i];
      const w = keys.find(w => new RegExp("\\b" + escRe(w) + "\\b", "i").test(t) && !det.some(d => d.w === w)); if (!w) return;
      const o = shufS([w, ...shufS(keys.filter(x => x !== w), r).slice(0, 2)], r);
      det.push({ q: t.replace(new RegExp("\\b" + escRe(w) + "\\b", "i"), "_____"), o, a: o.indexOf(w), w });
    });
    // words in context (lesson vq) and grammar (lesson gq)
    const voc = (l.vq || []).map(x => { const o = shufS([x[1], ...shufS(keys.filter(w => w !== x[1]), r).slice(0, 2 + (k >= 3 ? 1 : 0))], r); return { q: x[0], o, a: o.indexOf(x[1]) }; });
    const gn = Math.min((l.gq || []).length, 8 + k);
    const gram = shufS(l.gq || [], r).slice(0, gn).map(x => ({ q: x.q, o: x.o, a: x.a }));
    // listening: A-levels choose the sentence you hear; B/C type the missing word
    const ls = [];
    shufS(l.s.map((t, i) => i), r).slice(0, 3 + Math.min(2, Math.floor(k / 2))).forEach(i => {
      const t = l.s[i];
      if (k < 2) { const o = shufS([t, ...shufS(l.s.filter(x => x !== t), r).slice(0, 2)], r); ls.push({ kind: "pick", t, o, a: o.indexOf(t) }); }
      else { const ws = t.split(/\s+/).map(w => w.replace(/[^A-Za-z'-]/g, "")).filter(w => w.length >= (k >= 4 ? 6 : 4)); const w = ws.length ? ws[Math.floor(r() * ws.length)] : (t.split(/\s+/)[0] || "").replace(/[^A-Za-z'-]/g, "");
        ls.push({ kind: "type", t, w, q: t.replace(new RegExp("\\b" + escRe(w) + "\\b"), "_____") }); }
    });
    const steps = [
      { id: "warm", ic: "💬", t: "Warm-up", ts: "Calentamiento" },
      { id: "words", ic: "🧠", t: "Key words", ts: "Palabras clave", n: mw.length },
      { id: "predict", ic: "🔮", t: "Predict", ts: "Predice" },
      { id: "read", ic: "📖", t: "Read and listen", ts: "Lee y escucha" },
      { id: "order", ic: "🔢", t: "Put the text in order", ts: "Ordena el texto", n: ord.length },
      { id: "detail", ic: "🔍", t: "Reading for detail", ts: "Comprensión", n: det.length },
      { id: "vocab", ic: "🧩", t: "Words in context", ts: "Palabras en contexto", n: voc.length },
      { id: "grammar", ic: "📐", t: "Grammar: " + l.gr.t, ts: "Gramática", n: gram.length },
      { id: "listen", ic: "🎧", t: "Listening", ts: "Comprensión auditiva", n: ls.length },
      { id: "speak", ic: "🎤", t: "Speaking", ts: "Expresión oral" },
      { id: "write", ic: "✍️", t: "Writing", ts: "Escritura" }
    ].filter(s => s.n == null || s.n > 0);
    return (CACHE[key] = { steps, mw, pred, ord, det, voc, gram, ls });
  }

  /* ---------- one activity body ---------- */
  function quiz(l, sid, items, intro) {
    const P = st(l.id), A = P.a[sid] || (P.a[sid] = { i: 0, ok: 0, tried: {} }); const it = items[A.i]; if (!it) return "";
    const pick = A.pick != null ? A.pick : null;
    return `<p class="pa-intro">${intro}</p><div class="pa-qnav">${items.map((_, i) => `<i class="${i < A.i ? "d" : i === A.i ? "c" : ""}"></i>`).join("")}</div>
      <div class="pa-q"><p class="pa-qn">${A.i + 1} / ${items.length}</p><h3 lang="en">${E(it.q)}</h3>
      <div class="pa-opts">${it.o.map((o, i) => `<button type="button" class="opt ${pick === i ? (i === it.a ? "ok" : "no") : ""}" data-pa="q" data-s="${sid}" data-v="${i}" ${pick === it.a ? "disabled" : ""} lang="en">${E(o)}</button>`).join("")}</div>
      ${pick == null ? "" : pick === it.a ? `<p class="fb ok">✓ Correct · ¡Correcto!</p><div class="row"><button class="btn primary" data-pa="qnext" data-s="${sid}">${A.i + 1 < items.length ? "Next · Siguiente →" : "Finish · Terminar ✓"}</button></div>` : `<p class="fb no">✗ Try again · Inténtalo otra vez</p>`}</div>`;
  }
  function body(l, s, B) {
    const P = st(l.id), k = lvi(l), lo = k < 2, hi = k >= 4;
    if (s.id === "warm") { const ph = typeof PHOTOS !== "undefined" && PHOTOS[l.id];
      return `${ph ? `<figure class="pa-ph"><img src="${ph.src}" alt="Photo for the reading" width="600" height="400"><figcaption>Photo by ${E(ph.by)} on Unsplash</figcaption></figure>` : ""}
      <p class="pa-intro">💬 Talk with a partner or think about your answers. · Habla con un compañero o piensa tus respuestas.</p>
      <ol class="wq">${ph ? `<li>${lo ? "Look at the photo. What can you see?" : hi ? "What does the photo suggest about the theme of the text?" : "Describe the photo in two or three sentences."}</li>` : ""}<li>${E(l.w || "What do you know about this topic?")}</li>
      <li>${lo ? `The title is “${E(l.title)}”. What is the text about?` : hi ? `Note two things you would expect a text called “${E(l.title)}” to say.` : `The title is “${E(l.title)}”. What do you expect to read?`}</li></ol>
      <div class="row"><button class="btn primary" data-pa="done" data-s="warm">I'm ready · Estoy listo →</button></div>`; }
    if (s.id === "words") { const A = P.a.words || (P.a.words = { m: [], sel: null, miss: 0 }); const ms = shufS(B.mw, rnd(l.id + "m" + P.seed));
      return `<p class="pa-intro">Tap a word, then tap its meaning. · Toca una palabra y luego su significado.</p>
      <div class="pa-match"><div>${B.mw.map(w => `<button type="button" class="pa-w ${A.m.includes(w) ? "ok" : A.sel === w ? "sel" : ""}" data-pa="mw" data-v="${E(w)}" ${A.m.includes(w) ? "disabled" : ""} lang="en">${E(w)}${SPK ? " 🔊" : ""}</button>`).join("")}</div>
      <div>${ms.map(w => `<button type="button" class="pa-m ${A.m.includes(w) ? "ok" : ""}" data-pa="mm" data-v="${E(w)}" ${A.m.includes(w) ? "disabled" : ""}>${E(l.g[w])}</button>`).join("")}</div></div>
      ${A.msg ? `<p class="fb ${A.msg[0] === "✓" ? "ok" : "no"}">${A.msg}</p>` : ""}${A.m.length === B.mw.length ? `<div class="row"><button class="btn primary" data-pa="done" data-s="words" data-sc="${Math.max(0, B.mw.length - A.miss)}/${B.mw.length}">Continue · Continuar →</button></div>` : ""}`; }
    if (s.id === "predict") { const A = P.a.predict || (P.a.predict = { v: [] }); A.v = A.v || [];
      return `<p class="pa-intro">🔮 The text is called “${E(l.title)}”. Two of these sentences are in it. Which two? Guess before you read! · Dos de estas oraciones están en el texto. ¿Cuáles? Adivina antes de leer.</p>
      <div class="pa-opts col">${B.pred.map((o, i) => `<button type="button" class="opt ${A.v.includes(i) ? "sel" : ""}" data-pa="pred" data-v="${i}" lang="en">${A.v.includes(i) ? "☑ " : "☐ "}${E(o.t)}</button>`).join("")}</div>
      ${A.v.length === 2 ? `<div class="row"><button class="btn primary" data-pa="done" data-s="predict">Now read and check · Ahora lee y comprueba →</button></div>` : `<p class="sub">Choose 2 · Elige 2 (${A.v.length}/2)</p>`}`; }
    if (s.id === "read") { const A = P.a.predict || {}, got = (A.v || []).filter(i => B.pred[i] && B.pred[i].ok).length;
      return `<p class="pa-intro">📖 Read and listen. Tap a sentence to hear it, tap a dotted word for its meaning. · Lee y escucha.</p>
      <div class="card player">${SPK ? `<div class="ctl"><button class="icon" data-act="pprev" aria-label="Previous sentence">${ICON.prev}</button><button class="icon big" id="pp" data-act="pp" aria-label="Play audio">${ICON.play}</button><button class="icon" data-act="pnext" aria-label="Next sentence">${ICON.next}</button>
        <label class="sub" for="rate">Speed</label><select id="rate"><option value="0.7">Slow</option><option value="1" selected>Normal</option><option value="1.2">Fast</option></select><span class="count" id="pcount"></span></div><div class="bar"><i id="pbar"></i></div>` : ""}</div>
      <div class="card"><div class="text" lang="en">${l.s.map((t, i) => `<span class="s" data-act="sent" data-i="${i}">${sentenceHtml(l, t)}</span>`).join(" ")}</div></div><div id="gloss">${typeof glossHtml === "function" ? glossHtml(l) : ""}</div>
      ${A.chk ? `<div class="note">${got === 2 ? "🎯 2/2 — great prediction! · ¡Excelente predicción!" : `🔎 ${got}/2 — the sentences in the text were:`}<ul lang="en">${B.pred.filter(o => o.ok).map(o => `<li>${E(o.t)}</li>`).join("")}</ul></div>` : ""}
      <div class="row">${!A.chk && (A.v || []).length ? `<button class="btn" data-pa="chkpred">🔮 Check my prediction · Revisar mi predicción</button>` : ""}<button class="btn primary" data-pa="done" data-s="read">I've read it · Ya lo leí →</button></div>`; }
    if (s.id === "order") { const A = P.a.order || (P.a.order = { got: [], miss: 0 }); const sh = shufS(B.ord.map((t, i) => i), rnd(l.id + "o" + P.seed));
      return `<p class="pa-intro">🔢 Without looking, tap these parts of the text in the right order. · Sin ver el texto, tócalas en el orden correcto.</p>
      <ol class="pa-got">${A.got.map(i => `<li lang="en">${E(B.ord[i])}</li>`).join("")}</ol>
      <div class="pa-opts col">${sh.filter(i => !A.got.includes(i)).map(i => `<button type="button" class="opt" data-pa="ord" data-v="${i}" lang="en">${E(B.ord[i])}</button>`).join("")}</div>
      ${A.msg ? `<p class="fb no">${A.msg}</p>` : ""}${A.got.length === B.ord.length ? `<p class="fb ok">✓ Perfect order! · ¡Orden perfecto!</p><div class="row"><button class="btn primary" data-pa="done" data-s="order" data-sc="${Math.max(0, B.ord.length - A.miss)}/${B.ord.length}">Continue · Continuar →</button></div>` : ""}`; }
    if (s.id === "detail") return quiz(l, "detail", B.det, "🔍 Complete each sentence from the text. · Completa cada oración del texto.");
    if (s.id === "vocab") return quiz(l, "vocab", B.voc, "🧩 Choose the word that completes the sentence. · Elige la palabra que completa la oración.");
    if (s.id === "grammar") { const A = P.a.grammar || (P.a.grammar = { i: 0, ok: 0, tried: {} });
      const lesson = `<div class="pa-gram"><p><b>When to use it · Cuándo se usa:</b> ${E(l.gr.r)}</p><ul class="form">${l.gr.f.split(" · ").map(x => `<li>${E(x)}</li>`).join("")}</ul>
        <p><b>Examples from the text · Ejemplos:</b></p><ul class="ex" lang="en">${l.gr.ex.map(x => `<li>${E(x)}</li>`).join("")}</ul><div class="watch"><b>⚠️ Watch out:</b> ${E(l.gr.tip)}</div>${window.GX_HTML ? GX_HTML(l) : ""}</div>`;
      if (!A.started) return lesson + `<div class="row"><button class="btn primary" data-pa="gstart">Practise · Practicar (${B.gram.length}) →</button></div>`;
      return `<details class="pa-mini"><summary>📐 See the rule again · Ver la regla</summary>${lesson}</details>` + quiz(l, "grammar", B.gram, "📐 Choose the correct answer. · Elige la respuesta correcta."); }
    if (s.id === "listen") { const A = P.a.listen || (P.a.listen = { i: 0, ok: 0 }); const it = B.ls[A.i];
      if (!SPK) return `<p class="pa-intro">This browser has no voice for listening. · Este navegador no tiene voz.</p><div class="row"><button class="btn primary" data-pa="done" data-s="listen">Skip · Omitir →</button></div>`;
      if (!it) return "";
      const nav = `<div class="pa-qnav">${B.ls.map((_, i) => `<i class="${i < A.i ? "d" : i === A.i ? "c" : ""}"></i>`).join("")}</div>`;
      const btns = `<div class="row"><button class="btn primary" data-pa="hear">🔊 Listen · Escucha</button><button class="btn" data-pa="hearslow">🐢 Slowly · Lento</button></div>`;
      const after = A.res == null ? "" : A.res ? `<p class="fb ok">✓ Correct · ¡Correcto!</p><p class="sub" lang="en">${E(it.t)}</p><div class="row"><button class="btn primary" data-pa="lnext">${A.i + 1 < B.ls.length ? "Next · Siguiente →" : "Finish · Terminar ✓"}</button></div>` : `<p class="fb no">✗ Listen again and try once more. · Escucha otra vez.</p>`;
      if (it.kind === "pick") return `<p class="pa-intro">🎧 Listen and choose the sentence you hear. · Escucha y elige la oración que oyes.</p>${nav}${btns}
        <div class="pa-opts col">${it.o.map((o, i) => `<button type="button" class="opt ${A.pick === i ? (i === it.a ? "ok" : "no") : ""}" data-pa="lpick" data-v="${i}" ${A.res ? "disabled" : ""} lang="en">${E(o)}</button>`).join("")}</div>${after}`;
      return `<p class="pa-intro">🎧 Listen and write the missing word. · Escucha y escribe la palabra que falta.</p>${nav}${btns}<h3 class="pa-gap" lang="en">${E(it.q)}</h3>
        <div class="row"><input class="pa-in" id="pa-in" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="type the word…" ${A.res ? "disabled" : ""} value="${E(A.typed || "")}"><button class="btn" data-pa="lcheck" ${A.res ? "disabled" : ""}>Check · Revisar</button>${A.tries >= 2 && !A.res ? `<button class="btn ghost" data-pa="lshow">Show · Ver respuesta</button>` : ""}</div>${after}`; }
    if (s.id === "speak") { const qs = [l.w, lo ? `Tell a partner about the text in 3 sentences.` : hi ? `Summarise the main argument of the text in your own words and give your opinion.` : `Retell the text to a partner in your own words.`, l.prompt].filter(Boolean);
      return `<p class="pa-intro">🎤 Answer out loud. Work with a partner or record yourself on your phone. · Responde en voz alta.</p><ol class="wq">${qs.map(q => `<li>${E(q)}</li>`).join("")}</ol>
      <p class="sub">${lo ? "Useful words · Palabras útiles: " : "Try to use · Intenta usar: "}${Object.keys(l.g).slice(0, 6).map(w => `<span class="wchip" lang="en">${E(w)}</span>`).join(" ")}</p>
      <div class="row"><button class="btn primary" data-pa="done" data-s="speak">I did it · ¡Listo! →</button></div>`; }
    if (s.id === "write") return `<p class="pa-intro">✍️ Last step: write about the topic (${l.min}–${l.max} words). Your teacher can read and check it. · Último paso: escribe sobre el tema.</p><blockquote class="pa-prompt">${E(l.prompt)}</blockquote>
      <div class="row"><button class="btn primary" data-act="write" data-id="${l.id}">Open the writing task · Abrir la escritura →</button><button class="btn" data-pa="done" data-s="write">Mark as done · Marcar como hecho</button></div>`;
    return "";
  }

  function html(l) {
    const B = build(l), P = st(l.id); const steps = B.steps; if (P.i >= steps.length) P.i = steps.length;
    const doneN = steps.filter(s => P.done[s.id]).length, pct = Math.round(100 * doneN / steps.length);
    const finished = doneN === steps.length;
    return `<div class="pa">
      <div class="pa-top"><div class="pa-bar"><i style="width:${pct}%"></i></div><span>${doneN} / ${steps.length} steps · pasos</span></div>
      <div class="pa-steps">${steps.map((s, i) => { const d = P.done[s.id], cur = i === P.i && !finished, open = P.open === s.id && !cur;
        if (cur || open) return `<section class="card pa-cur" id="pa-cur"><div class="pa-h"><span class="pa-ic">${s.ic}</span><div><small>Step ${i + 1} · Paso ${i + 1}</small><h2>${E(s.t)}</h2><span class="sub">${s.ts}</span></div>${open ? `<button class="btn ghost sm" data-pa="close">✕</button>` : ""}</div>${body(l, s, B)}</section>`;
        if (d) return `<button type="button" class="pa-done" data-pa="open" data-s="${s.id}"><span>${s.ic}</span><b>${E(s.t)}</b><em>${typeof d === "string" ? "✓ " + d : "✓"}</em></button>`;
        if (i === P.i + 1 && !finished) return `<div class="pa-next"><span>🔒</span>Next · Siguiente: <b>${E(s.t)}</b></div>`;
        return ""; }).join("")}
      ${steps.length - P.i > 2 && !finished ? `<p class="pa-more">🔒 ${steps.length - P.i - 2} more steps after this · pasos más</p>` : ""}
      ${finished ? `<section class="card pa-fin"><div class="pa-big">🏆</div><h2>Lesson complete! · ¡Lección terminada!</h2><p>${steps.map(s => `${s.ic} ${typeof P.done[s.id] === "string" ? P.done[s.id] : "✓"}`).join(" · ")}</p>
        <div class="row"><button class="btn primary" data-pa="nextlesson">Next lesson · Siguiente lección →</button><button class="btn" data-pa="restart">↺ Do it again (new questions) · Repetir</button></div></section>` : ""}</div></div>`;
  }
  const badge = l => { const B = build(l), P = st(l.id); return B.steps.filter(s => P.done[s.id]).length + "/" + B.steps.length; };

  /* ---------- actions ---------- */
  function rerender(scroll) { try { renderReader(); } catch (e) { try { render(); } catch (x) { } } if (scroll) { const c = document.getElementById("pa-cur"); if (c) c.scrollIntoView({ behavior: "smooth", block: "start" }); } }
  function complete(l, sid, sc) {
    const P = st(l.id), B = build(l); P.done[sid] = sc || true; P.open = null;
    const idx = B.steps.findIndex(s => s.id === sid); if (idx === P.i) { P.i++; while (P.i < B.steps.length && P.done[B.steps[P.i].id]) P.i++; }
    try { if (sid === "read") setStep(l.id, "read", 1); if (sid === "listen") setStep(l.id, "listen", 1); if (sid === "write") setStep(l.id, "write", 1);
      if (["detail", "vocab", "grammar"].every(x => P.done[x] || !B.steps.some(s => s.id === x))) setStep(l.id, "practice", 1);
      prog(l.id).open = 1; } catch (e) { }
    try { if (window.TRACK && TRACK.done) TRACK.done("📖", `${l.level} · ${l.title}: ${B.steps.find(s => s.id === sid).t}${typeof sc === "string" ? " " + sc : ""}`); } catch (e) { }
    try { window.dispatchEvent(new CustomEvent("td-xp", { detail: { n: 10, src: "path" } })); if (B.steps.every(x => P.done[x.id])) window.dispatchEvent(new CustomEvent("td-xp", { detail: { n: 30, src: "lesson" } })); } catch (e) { }
    persist(); try { stopSpeak(); } catch (e) { } rerender(true);
  }
  document.addEventListener("click", ev => {
    const b = ev.target.closest("[data-pa]"); if (!b || !b.closest("#v-reader")) return;
    const l = byId(S.cur); if (!l) return; const P = st(l.id), B = build(l), a = b.dataset.pa, v = b.dataset.v;
    if (a === "done") return complete(l, b.dataset.s, b.dataset.sc);
    if (a === "open") { P.open = b.dataset.s; persist(); return rerender(true); }
    if (a === "close") { P.open = null; persist(); return rerender(); }
    if (a === "restart") { P.seed = (P.seed || 1) + 1; P.i = 0; P.done = {}; P.a = {}; P.open = null; persist(); return rerender(true); }
    if (a === "nextlesson") { const i = LESSONS.findIndex(x => x.id === l.id), n = LESSONS[i + 1]; if (n && typeof openLesson === "function") openLesson(n.id); return; }
    if (a === "mw") { const A = P.a.words; A.sel = v; A.msg = ""; if (SPK) sayTxt(v); return rerender(); }
    if (a === "mm") { const A = P.a.words; if (!A.sel) { A.msg = "✗ First tap a word · Primero toca una palabra"; return rerender(); }
      if (A.sel === v) { A.m.push(v); A.msg = "✓ " + v + " = " + l.g[v]; A.sel = null; } else { A.miss++; A.msg = "✗ Not that one · Esa no"; } persist(); return rerender(); }
    if (a === "pred") { const A = P.a.predict || (P.a.predict = { v: [] }); A.v = A.v || []; const i = A.v.indexOf(+v); if (i >= 0) A.v.splice(i, 1); else { if (A.v.length >= 2) A.v.shift(); A.v.push(+v); } persist(); return rerender(); }
    if (a === "chkpred") { const A = P.a.predict = P.a.predict || { v: [] }; A.chk = 1; const got = (A.v || []).filter(i => B.pred[i] && B.pred[i].ok).length; P.done.predict = got + "/2"; persist(); return rerender(); }
    if (a === "ord") { const A = P.a.order, need = A.got.length; if (+v === need) { A.got.push(+v); A.msg = ""; } else { A.miss++; A.msg = "✗ Not yet — which part comes next? · ¿Cuál sigue?"; } persist(); return rerender(); }
    if (a === "q") { const sid = b.dataset.s, A = P.a[sid], items = B[sid === "detail" ? "det" : sid === "vocab" ? "voc" : "gram"], it = items[A.i];
      if (A.pick === it.a) return; A.pick = +v; if (!A.tried[A.i]) { A.tried[A.i] = 1; if (+v === it.a) A.ok++; else try { window.dispatchEvent(new CustomEvent("td-miss", { detail: { q: it.q, o: it.o, a: it.a, src: l.level + " · " + l.title } })); } catch (e) { } } persist(); return rerender(); }
    if (a === "qnext") { const sid = b.dataset.s, A = P.a[sid], items = B[sid === "detail" ? "det" : sid === "vocab" ? "voc" : "gram"]; A.pick = null;
      if (A.i + 1 >= items.length) return complete(l, sid, `${A.ok}/${items.length}`); A.i++; persist(); return rerender(); }
    if (a === "gstart") { P.a.grammar = P.a.grammar || { i: 0, ok: 0, tried: {} }; P.a.grammar.started = 1; persist(); return rerender(); }
    if (a === "hear" || a === "hearslow") { const A = P.a.listen || (P.a.listen = { i: 0, ok: 0 }), it = B.ls[A.i]; if (it) sayTxt(it.t, a === "hearslow" ? .65 : .95); A.heard = 1; return; }
    if (a === "lpick") { const A = P.a.listen, it = B.ls[A.i]; A.pick = +v; const ok = +v === it.a; if (A.first !== A.i) { A.first = A.i; if (ok) A.ok++; } A.res = ok; persist(); return rerender(); }
    if (a === "lcheck" || a === "lshow") { const A = P.a.listen, it = B.ls[A.i], inp = document.getElementById("pa-in"); const val = (inp ? inp.value : "").trim().toLowerCase().replace(/[^a-z'-]/g, "");
      A.typed = inp ? inp.value : ""; A.tries = (A.tries || 0) + 1;
      if (a === "lshow") { A.res = true; A.typed = it.w; } else { const ok = val === it.w.toLowerCase(); if (A.first !== A.i) { A.first = A.i; if (ok) A.ok++; } A.res = ok ? true : false; }
      persist(); return rerender(); }
    if (a === "lnext") { const A = P.a.listen; A.pick = null; A.res = null; A.typed = ""; A.tries = 0; if (A.i + 1 >= B.ls.length) return complete(l, "listen", `${A.ok}/${B.ls.length}`); A.i++; persist(); return rerender(); }
  });
  document.addEventListener("keydown", ev => { if (ev.key === "Enter" && ev.target && ev.target.id === "pa-in") { ev.preventDefault(); const b = document.querySelector('#v-reader [data-pa="lcheck"]'); if (b) b.click(); } });

  const css = document.createElement("style");
  css.textContent = `
.pa-top{display:flex;align-items:center;gap:12px;margin:4px 0 12px}.pa-top span{font-weight:700;color:var(--muted);white-space:nowrap}.pa-bar{flex:1;height:10px;border-radius:99px;background:var(--line,#e3e7ee);overflow:hidden}.pa-bar i{display:block;height:100%;background:linear-gradient(90deg,#3DC46B,#2F4FD6);border-radius:99px;transition:width .4s}
.pa-steps{display:grid;gap:8px}.pa-done{display:flex;align-items:center;gap:10px;width:100%;text-align:left;border:1px solid var(--line);background:var(--surface,#fff);border-radius:12px;padding:9px 14px;font:inherit;color:inherit;cursor:pointer}.pa-done span{font-size:1.2rem}.pa-done b{flex:1}.pa-done em{font-style:normal;font-weight:800;color:#1e9e4b}
.pa-next{border:2px dashed var(--line);border-radius:12px;padding:10px 14px;color:var(--muted)}.pa-next span{margin-right:6px}.pa-more{color:var(--muted);text-align:center;margin:2px 0}
.pa-cur{border:2px solid #2F4FD6;animation:paIn .35s ease}@keyframes paIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.pa-h{display:flex;align-items:center;gap:12px;margin-bottom:8px}.pa-h>div{flex:1}.pa-h small{color:var(--muted);font-weight:700;text-transform:uppercase;letter-spacing:.05em}.pa-h h2{margin:0}.pa-ic{font-size:2rem;width:52px;height:52px;display:grid;place-items:center;background:#eef2ff;border-radius:14px}
.pa-intro{font-weight:600;margin:4px 0 10px}.pa-ph img{width:100%;max-width:520px;height:auto;border-radius:12px}.pa-ph figcaption{font-size:.75rem;color:var(--muted)}
.pa-match{display:grid;grid-template-columns:1fr 1.6fr;gap:10px}.pa-match>div{display:grid;gap:6px;align-content:start}.pa-w,.pa-m{border:1.5px solid var(--line);background:var(--surface,#fff);color:inherit;border-radius:10px;padding:9px 10px;font:inherit;text-align:left;cursor:pointer}.pa-w{font-weight:800}
.pa-w.sel{border-color:#2F4FD6;background:#eef2ff}.pa-w.ok,.pa-m.ok{border-color:#3DC46B;background:#e8f8ee;opacity:.75}
.pa-opts{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}.pa-opts.col{flex-direction:column}.pa-opts .opt{text-align:left}.opt.sel{border-color:#2F4FD6;background:#eef2ff}
.pa-qnav{display:flex;gap:5px;margin:4px 0 10px}.pa-qnav i{flex:1;height:6px;border-radius:9px;background:var(--line,#e3e7ee)}.pa-qnav i.d{background:#3DC46B}.pa-qnav i.c{background:#2F4FD6}
.pa-qn{color:var(--muted);font-weight:700;margin:0}.pa-q h3{font-size:1.2rem;margin:4px 0 8px}.pa-got{margin:0 0 10px;padding-left:22px}.pa-got li{background:#e8f8ee;border-radius:8px;padding:6px 10px;margin:4px 0}
.pa-gram .watch{background:#fff8dd;border-left:4px solid #F5C518;padding:8px 10px;border-radius:0 8px 8px 0;margin-top:8px}.pa-mini summary{cursor:pointer;font-weight:700;margin-bottom:8px}
.pa-gap{font-size:1.2rem}.pa-in{border:2px solid var(--line);border-radius:10px;padding:10px 12px;font:inherit;font-size:1.1rem;min-width:180px}.pa-prompt{border-left:4px solid #2F4FD6;margin:8px 0;padding:8px 12px;background:#eef2ff;border-radius:0 10px 10px 0}
.pa-fin{text-align:center;border:2px solid #3DC46B}.pa-big{font-size:3rem}`;
  document.head.appendChild(css);
  window.PATH = { html, badge, build };
})();
