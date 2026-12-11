/* Teacher Dario · Teacher tools for every course: Grammar (A1–C2), Job English courses, Level 0, Vocabulary, Verbs,
   Speaking, Special lessons — plus "Extra practice" for General English and B1 Preliminary / B2 First.
   Each course registers in TOOLS.MORE: { name, group, types, units(), gen(type, ids) → [html, title] }. Teachers only. */
window.TOOLS = window.TOOLS || {};
(function () {
  const LV = ["A1", "A2", "B1", "B2", "C1", "C2"];
  const e = t => String(t == null ? "" : t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const L = i => "abcdefghijklmnopqrstuvwxyz"[i];
  const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const pick = (a, n) => shuffle(a).slice(0, n);
  const school = () => (window.S && S.tools && S.tools.school) || "Smart Results · English";
  const keyOn = () => !(window.S && S.tools && S.tools.key === false);
  const BR = '<div class="pd-break"></div>';
  const head = (title, sub) => `<header class="pd-head"><div><div class="pd-school">${e(school())}</div><h1>${e(title)}</h1><div class="pd-sub">${e(sub || "")}</div></div><div class="pd-lines"><span>Name · Nombre: ____________________________</span><span>Date · Fecha: ______________</span><span>Score · Calificación: _______</span></div></header>`;
  const headT = (title, sub) => `<header class="pd-head"><div><div class="pd-school">${e(school())}</div><h1>${e(title)}</h1><div class="pd-sub">${e(sub || "")}</div></div></header>`;
  const sec = (n, title, inst, body, pts) => `<section class="pd-sec"><h2><span>${e(n)}</span> ${e(title)}${pts ? `<em>${pts} pts</em>` : ""}</h2>${inst ? `<p class="pd-inst">${e(inst)}</p>` : ""}${body}</section>`;
  const keyBlock = items => keyOn() && items.length ? `<section class="pd-key"><h2>Answer key · Respuestas</h2>${items.filter(x => x[1]).map(x => `<p><b>${e(x[0])}</b> ${e(x[1])}</p>`).join("")}</section>` : "";
  const lines = n => `<div class="pd-write">${Array.from({ length: n }, () => "<div></div>").join("")}</div>`;
  const tbl = (h, rows) => `<table class="pd-tbl"><thead><tr>${h.map(x => `<th>${x}</th>`).join("")}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
  const bank = ws => `<div class="pd-bank">${shuffle(ws).map(w => `<span>${e(w)}</span>`).join("")}</div>`;
  const total = n => `<p class="pd-total">Total: ____ / ${n}</p>`;
  const reEsc = s => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const strip = s => String(s || "").replace(/<[^>]+>/g, "");
  /* match two columns: items [[left, right]] → {html, key} */
  function match(items) { const r = shuffle(items.map(x => x[1])); return { html: `<div class="pd-match"><ol>${items.map(x => `<li><b>${e(x[0])}</b> ____</li>`).join("")}</ol><ol type="a">${r.map(x => `<li>${e(x)}</li>`).join("")}</ol></div>`, key: items.map((x, i) => `${i + 1}-${L(r.indexOf(x[1]))}`).join(" · ") }; }
  /* blank a word (or its common forms) in a sentence */
  function blank(s, w) {
    if (!s || !w) return null; const base = String(w).trim(); const forms = [base];
    if (!/\s/.test(base)) { forms.push(base + "s", base + "es", base + "ed", base + "d", base + "ing", base.replace(/e$/, "") + "ing", base.replace(/y$/, "ies"), base.replace(/y$/, "ied"), base + base.slice(-1) + "ing", base + base.slice(-1) + "ed"); }
    for (const f of forms.sort((a, b) => b.length - a.length)) { const m = new RegExp("\\b" + reEsc(f) + "\\b", "i").exec(s); if (m) return [s.slice(0, m.index) + "_______________" + s.slice(m.index + m[0].length), m[0]]; }
    return null;
  }
  const scramble = w => { if (w.length < 3) return w; let s = w; for (let k = 0; k < 6 && s === w; k++) s = shuffle(w.split("")).join(""); return s; };
  const wordsOrder = s => { const ws = String(s).replace(/[.?!]$/, "").split(/\s+/); return shuffle(ws).join(" / ") + (/[?]$/.test(s) ? " (?)" : ""); };
  /* generic question printer: {k:"mc"|"type"|"drop"|"build", q, o, a, tiles} */
  function qList(qs, start) {
    const n0 = start || 1;
    const html = `<ol class="pd-q" start="${n0}">${qs.map(q => {
      if (q.k === "mc") return `<li>${e(q.q).replace(/___/g, "_______")}<div class="pd-opts">${q.o.map((o, i) => `<span>${L(i)}) ${e(o)}</span>`).join("")}</div></li>`;
      if (q.k === "drop") return `<li>${e(q.q).replace(/___/g, "_______")} <span class="pd-small">(${q.o.map(e).join(" / ")})</span></li>`;
      if (q.k === "build") return `<li>${(q.tiles ? shuffle(q.tiles) : []).map(e).join(" / ")}<br>___________________________________________</li>`;
      return `<li>${/___/.test(q.q) ? e(q.q).replace(/___/g, "_______________") : e(q.q) + "<br>___________________________________________"}</li>`;
    }).join("")}</ol>`;
    const key = qs.map((q, i) => `${n0 + i}-${q.k === "mc" ? L(q.a) : (q.a || [])[0]}`).join(" · ");
    return { html, key };
  }
  const reg = TOOLS.MORE = {};
  const GROUPS = TOOLS.MORE_GROUPS = [];
  const add = (key, h) => { reg[key] = h; let g = GROUPS.find(x => x[0] === h.group); if (!g) GROUPS.push(g = [h.group, []]); g[1].push(key); };
  const ALL6 = ["ws", "lp", "ue", "le", "xp", "bk"];
  const many = (list, fn) => list.map(fn).join(BR);
  const lpRows = rows => tbl(["Min", "Stage", "Activity", "Interaction"], rows.map(r => [e(r[0]), `<b>${e(r[1])}</b>`, r[2], e(r[3])]));

  /* =================================================================== GRAMMAR (A1–C2) */
  const PR = ["I", "you", "he", "she", "it", "we", "they"];
  const G = () => window.GRAM || null;
  const gTopics = lv => (G() ? G().topics.filter(t => t.lv === lv) : []);
  const gById = id => G() && G().topics.find(t => t.id === id);
  function gramBox(T, full) {
    const Gr = G(), TN = T.tense && Gr.TENSES[T.tense];
    let h = `<section class="pd-sec pd-gbox"><h2><span>✎</span> ${e(T.t)} · <i>${e(T.es)}</i></h2><p>${(T.concept || [])[0] || ""}</p><p class="pd-es">${(T.concept || [])[1] || ""}</p>`;
    const st = T.struct || (TN ? TN.struct : null); if (st) h += `<p>${st.map(s => `<b>${e(strip(s))}</b>`).join("<br>")}</p>`;
    if (TN) { const v = T.verb || "work"; h += tbl(["Pronoun", "➕ Positive", "➖ Negative", "❓ Question"], PR.map(p => [`<b>${p}</b>`, e(Gr.conj(T.tense, v, p, "pos") + "."), e(Gr.conj(T.tense, v, p, "neg") + "."), e(Gr.conj(T.tense, v, p, "q") + "?")])); }
    else if (T.forms) { const F = T.forms; h += tbl(["Pronoun", "➕", "➖", "❓"], PR.map((p, i) => [`<b>${p}</b>`, e(((F.pos || [])[i] || [])[2] || ""), e(((F.neg || [])[i] || [])[2] || ""), e(((F.q || [])[i] || [])[2] || "")])); }
    if (T.table) h += tbl(T.table[0], T.table.slice(1));
    if (T.rules) h += `<ul>${T.rules.slice(0, full ? 99 : 4).map(r => `<li>${r[0]}${full ? ` <span class="pd-es">(${r[1]})</span>` : ""}</li>`).join("")}</ul>`;
    if (T.time) h += `<p><b>Time words:</b> ${T.time.map(e).join(" · ")}</p>`;
    if (full && T.use) h += `<p><b>Use · Uso:</b></p><ul>${T.use.map(u => `<li>${u[0]} <span class="pd-es">(${u[1]})</span></li>`).join("")}</ul>`;
    if (T.ex) h += `<p><b>Examples:</b></p><ul>${T.ex.map(x => `<li>${x[0]} <span class="pd-es">${x[1] || ""}</span></li>`).join("")}</ul>`;
    if (T.mist) h += `<p><b>⚠ Common mistakes:</b> ${T.mist.map(m => `<s>${e(m[0])}</s> → <b>${e(m[1])}</b>`).join(" · ")}</p>`;
    if (T.tip) h += `<p>💡 ${T.tip[0]} <span class="pd-es">${T.tip[1]}</span></p>`;
    return h + "</section>";
  }
  const gSet = (T, n, k) => { try { return G().makeSet(T, n).slice(0, k); } catch (x) { return []; } };
  function gWorksheet(T) {
    let h = head(`Grammar ${T.lv} · ${T.t}`, `Worksheet · Hoja de trabajo · ${T.es}`) + gramBox(T, false), K = [], n = 1;
    let r = qList(gSet(T, 1, 6), n); h += sec("A", "Choose the correct answer", "Elige la respuesta correcta.", r.html, 6); K.push(["A:", r.key]); n += 6;
    r = qList(gSet(T, 2, 6), n); h += sec("B", "Complete the sentences", "Completa las oraciones.", r.html, 6); K.push(["B:", r.key]); n += 6;
    if (T.mist && T.mist.length) { h += sec("C", "Correct the mistakes", "Corrige los errores.", `<ol class="pd-q" start="${n}">${T.mist.map(m => `<li><s>${e(m[0])}</s><br>___________________________________________</li>`).join("")}</ol>`, T.mist.length); K.push(["C:", T.mist.map((m, i) => `${n + i}-${m[1]}`).join(" · ")]); n += T.mist.length; }
    r = qList(gSet(T, 5, 4), n); h += sec("D", "Put the words in order", "Ordena las palabras.", r.html, 4); K.push(["D:", r.key]);
    h += sec("E", "Your turn · Tu turno", `Write 5 sentences about you using: ${T.t}. · Escribe 5 oraciones sobre ti.`, lines(6));
    return h + keyBlock(K);
  }
  function gExtra(T) {
    let h = head(`Grammar ${T.lv} · ${T.t}`, `Extra practice · Práctica adicional · new questions every time · preguntas nuevas cada vez`), K = [], n = 1;
    const parts = [[1, 8, "Choose the correct answer", "Elige la respuesta correcta."], [2, 8, "Write the answer", "Escribe la respuesta."], [3, 6, T.tense ? "Positive, negative and questions" : "Choose the word", T.tense ? "Afirmativa, negativa y pregunta." : "Elige la palabra."], [4, 6, T.tense ? "All the pronouns" : "Choose the correct sentence", T.tense ? "Con todos los pronombres." : "Elige la oración correcta."], [8, 6, "Find and fix the mistake", "Encuentra y corrige el error."], [6, 6, "Right or wrong?", "¿Correcto o incorrecto?"], [5, 5, "Put the words in order", "Ordena las palabras."]];
    parts.forEach((p, i) => { const r = qList(gSet(T, p[0], p[1]), n); h += sec(L(i).toUpperCase(), p[2], p[3], r.html, p[1]); K.push([L(i).toUpperCase() + ":", r.key]); n += p[1]; });
    return h + total(n - 1) + keyBlock(K);
  }
  function gPlan(T) {
    const ex = (T.ex || []).map(x => strip(x[0]));
    return headT(`Lesson plan · Grammar ${T.lv} · ${T.t}`, `${T.es} · 60 minutes · Plan de clase`) +
      sec("1", "Aims · Objetivos", "", `<ul><li>Understand when we use: ${e(T.t)}.</li><li>Form positive, negative and question sentences correctly.</li><li>Use it to talk about real life in speaking and writing.</li></ul>`) +
      gramBox(T, true) +
      sec("2", "Procedure · Procedimiento", "", lpRows([
        ["0–5", "Warm-up", `Write on the board: <i>${e(ex[0] || "")}</i>. Ask: What does it mean? When do we say it?`, "Whole class"],
        ["5–20", "Presentation", `Elicit the rule from the examples. Board the structure${T.tense ? " and the + / − / ? table" : ""}. Concept questions in English and Spanish.`, "Teacher ↔ class"],
        ["20–35", "Controlled practice", "Worksheet parts A–D (or the dashboard practice sets 1–5). Check in pairs.", "Individual → pairs"],
        ["35–45", "Mistake clinic", `Board the common mistakes: ${(T.mist || []).map(m => e(m[0])).join(" · ")}. Students correct them.`, "Pairs"],
        ["45–55", "Freer practice", `Speaking: students ask and answer real questions using the structure${T.time ? " and the time words: " + T.time.slice(0, 4).map(e).join(", ") : ""}.`, "Pairs / groups"],
        ["55–60", "Homework", "Assign the topic in the dashboard (📋 Task → 📐 Grammar) and the worksheet part E.", "Individual"]]));
  }
  function gExam(list, title, sub, nMC, nW, nF, nO) {
    const mc = shuffle(list.flatMap(T => gSet(T, 1, 6))).slice(0, nMC), wr = shuffle(list.flatMap(T => gSet(T, 2, 4))).slice(0, nW), fx = shuffle(list.flatMap(T => gSet(T, 8, 3))).slice(0, nF), od = shuffle(list.flatMap(T => gSet(T, 5, 2))).slice(0, nO);
    let h = head(title, sub), K = [], n = 1, r;
    r = qList(mc, n); h += sec("1", "Choose the correct answer", "Elige la respuesta correcta.", r.html, mc.length); K.push(["1:", r.key]); n += mc.length;
    r = qList(wr, n); h += sec("2", "Complete the sentences", "Completa las oraciones.", r.html, wr.length); K.push(["2:", r.key]); n += wr.length;
    r = qList(fx, n); h += sec("3", "Find and fix the mistake", "Encuentra y corrige el error.", r.html, fx.length); K.push(["3:", r.key]); n += fx.length;
    r = qList(od, n); h += sec("4", "Put the words in order", "Ordena las palabras.", r.html, od.length); K.push(["4:", r.key]); n += od.length;
    h += sec("5", "Writing", "Write 6–8 sentences about your life using the grammar of this exam. · Escribe 6–8 oraciones.", lines(9), 10);
    return h + total(n - 1 + 10) + keyBlock(K.concat([["5 (10):", "grammar 5 · vocabulary 2 · content 3"]]));
  }
  LV.forEach(lv => add("GR:" + lv, {
    name: "Grammar " + lv, short: lv, group: "📐 Grammar course · Curso de gramática", types: ALL6,
    units: () => gTopics(lv).map(T => ({ id: "GR|" + T.id, title: `${T.em || "📐"} ${T.t}`, gr: { t: T.es } })),
    desc: { ws: "Grammar box + 5 exercises per topic, with answer key.", lp: "60-minute lesson plan per topic, with the full grammar explanation.", ue: "One exam mixing the selected topics.", le: `Level exam with every ${lv} topic.`, xp: "45 new questions per topic (7 practice types). New questions every time you create it.", bk: "The full bilingual lesson of each topic, ready to print." },
    gen(type, ids) {
      const list = ids.map(id => gById(id.split("|")[1])).filter(Boolean), all = gTopics(lv);
      if (type === "ws") return [many(list, gWorksheet), `Grammar ${lv} worksheet`];
      if (type === "xp") return [many(list, gExtra), `Grammar ${lv} extra practice`];
      if (type === "lp") return [many(list, gPlan), `Grammar ${lv} lesson plan`];
      if (type === "bk") return [many(list, T => headT(`Grammar ${T.lv} · ${T.t}`, T.es) + gramBox(T, true)), `Grammar ${lv} book`];
      if (type === "ue") return [gExam(list, `Grammar exam · ${lv}`, list.map(T => T.t).join(" · "), Math.min(20, list.length * 6), Math.min(10, list.length * 4), Math.min(6, list.length * 3), Math.min(4, list.length * 2)), `Grammar ${lv} exam`];
      return [gExam(all, `Grammar level exam · ${lv}`, "All topics · Todos los temas", 30, 15, 10, 5), `Grammar ${lv} level exam`];
    }
  }));

  /* =================================================================== JOB ENGLISH COURSES */
  const W = () => (window.WORK ? WORK.courses : []);
  function wkWorksheet(c, u, i) {
    let h = head(`${c.cfg.en} · Unit ${i + 1} · ${u.en}`, `${u.lv} · Worksheet · ${u.es}`), K = [];
    const ws = pick(u.w, 10); let m = match(ws.map(w => [w.w, w.es])); h += sec("A", "Words: match English and Spanish", "Une cada palabra con su traducción.", m.html, 10); K.push(["A:", m.key]);
    const gq = pick(u.w.map(w => { const b = blank(w.e, w.w); return b ? [b[0], b[1], w.w] : null; }).filter(Boolean), 8);
    h += sec("B", "Complete the sentences", "Completa con las palabras del recuadro.", bank(gq.map(x => x[1])) + `<ol class="pd-q">${gq.map(x => `<li>${e(x[0])}</li>`).join("")}</ol>`, gq.length); K.push(["B:", gq.map((x, j) => `${j + 1}-${x[1]}`).join(" · ")]);
    m = match(pick(u.x, 6).map(x => [x.en, x.es])); h += sec("C", "Useful expressions", "Une cada expresión con su significado.", m.html, 6); K.push(["C:", m.key]);
    const ex = (u.gr.ex || []).slice(0, 4);
    h += `<section class="pd-sec pd-gbox"><h2><span>✎</span> Grammar · ${e(u.gr.t)}</h2><p class="pd-es">${e(u.gr.es || "")}</p><ul>${ex.map(x => `<li>${e(x[0])} <span class="pd-es">${e(x[1])}</span></li>`).join("")}</ul></section>`;
    const od = pick(u.gr.ex || [], 4); h += sec("D", "Put the words in order", "Ordena las palabras.", `<ol class="pd-q">${od.map(x => `<li>${e(wordsOrder(x[0]))}<br>___________________________________________</li>`).join("")}</ol>`, od.length); K.push(["D:", od.map((x, j) => `${j + 1}-${x[0]}`).join(" · ")]);
    if (u.r) { h += sec("E", "Reading", "Lee y escribe T (true) o F (false).", `<div class="pd-read">${e(u.r.t)}</div><ol class="pd-q">${(u.r.tf || []).map(x => `<li>${e(x[0])} ____</li>`).join("")}</ol>`, (u.r.tf || []).length); K.push(["E:", (u.r.tf || []).map((x, j) => `${j + 1}-${x[1] ? "T" : "F"}`).join(" · ")]); }
    if (u.wr) h += sec("F", "Writing", u.wr.es || "", `<p><b>${e(u.wr.t)}</b></p>${u.wr.bank ? bank(u.wr.bank) : ""}${lines(7)}`);
    return h + keyBlock(K.concat(u.wr && u.wr.model ? [["F (model):", u.wr.model]] : []));
  }
  function wkExtra(c, u, i) {
    let h = head(`${c.cfg.en} · Unit ${i + 1} · ${u.en}`, `${u.lv} · Extra practice · Práctica adicional`), K = [];
    const a = pick(u.w.filter(w => !/\s/.test(w.w)), 10); h += sec("A", "Write the English word", "Escribe la palabra en inglés. Te damos la primera letra.", `<ol class="pd-q">${a.map(w => `<li>${e(w.es)} → <b>${e(w.w[0])}</b>${" _".repeat(Math.max(1, w.w.length - 1))}</li>`).join("")}</ol>`, a.length); K.push(["A:", a.map((w, j) => `${j + 1}-${w.w}`).join(" · ")]);
    const b = pick(u.w.filter(w => !/\s/.test(w.w) && w.w.length > 3), 8); h += sec("B", "Unscramble the words", "Ordena las letras.", `<ol class="pd-q">${b.map(w => `<li><b>${e(scramble(w.w.toLowerCase()))}</b> (${e(w.es)}) → ______________</li>`).join("")}</ol>`, b.length); K.push(["B:", b.map((w, j) => `${j + 1}-${w.w}`).join(" · ")]);
    let m = match(pick(u.w.filter(w => w.fig), 8).map(w => [w.w, w.fig])); h += sec("C", "Pronunciation: match the word and how it sounds", "Une la palabra con su pronunciación figurada.", m.html, 8); K.push(["C:", m.key]);
    const d = (u.d || []).map(x => { const ws = u.w.filter(w => blank(x[1], w.w)); const w = ws[0]; const bl = w ? blank(x[1], w.w) : null; return [x[0], bl ? bl[0] : x[1], bl ? bl[1] : ""]; });
    if (d.length) { const words = d.filter(x => x[2]).map(x => x[2]); h += sec("D", "Complete the dialogue", "Completa el diálogo con las palabras del recuadro. Luego léelo en voz alta con un compañero.", (words.length ? bank(words) : "") + `<div class="pd-read">${d.map(x => `<b>${e(x[0])}:</b> ${e(x[1])}`).join("<br>")}</div>`, words.length); K.push(["D:", words.join(" · ")]); }
    const t = pick(u.x, 6); h += sec("E", "Translate into English", "Traduce al inglés.", `<ol class="pd-q">${t.map(x => `<li>${e(x.es)}<br>___________________________________________</li>`).join("")}</ol>`, t.length); K.push(["E:", t.map((x, j) => `${j + 1}-${x.en}`).join(" · ")]);
    if (u.task && u.task.steps) { const st = u.task.steps.map((s, j) => [j, s]); const sh = shuffle(st); h += sec("F", `Task card: ${u.task.t}`, "Put the steps in the correct order (1–" + st.length + "). · Ordena los pasos.", `<ol class="pd-q" type="a">${sh.map(x => `<li>${e(x[1][0])} ____</li>`).join("")}</ol>`, st.length); K.push(["F:", sh.map((x, j) => `${L(j)}-${x[0] + 1}`).join(" · ")]); }
    h += sec("G", "Your turn · Tu turno", `Write 4 sentences about your job. Use: ${u.gr.t}`, lines(5));
    return h + keyBlock(K);
  }
  function wkPlan(c, u, i) {
    const ws = u.w.map(w => w.w);
    return headT(`Lesson plan · ${c.cfg.en} · Unit ${i + 1} · ${u.en}`, `${u.lv} · ${u.es} · 60 minutes`) +
      sec("1", "Objectives · Objetivos", "", `<ul><li>${e((u.can || [])[0] || "")} <span class="pd-es">(${e((u.can || [])[1] || "")})</span></li></ul>`) +
      sec("2", "Target language · Lenguaje meta", "", `<p><b>Words (${ws.length}):</b> ${e(ws.join(", "))}</p><p><b>Expressions:</b> ${e(u.x.map(x => x.en).join(" · "))}</p><p><b>Grammar:</b> ${e(u.gr.t)} — <span class="pd-es">${e(u.gr.es || "")}</span></p>`) +
      sec("3", "Procedure · Procedimiento", "", lpRows([
        ["0–5", "Warm-up", `Show a photo of the workplace (${e(u.scene || u.en)}). Ask: What can you see? What do you do here?`, "Whole class"],
        ["5–15", "Words", `Pre-teach ${e(ws.slice(0, 10).join(", "))}… Model pronunciation (Spanish-style figurada in the dashboard), drill chorally.`, "Teacher ↔ class"],
        ["15–22", "Expressions", `Practise: ${e(u.x.slice(0, 4).map(x => x.en).join(" · "))}.`, "Pairs"],
        ["22–32", "Grammar", `${e(u.gr.t)}. Examples: ${e((u.gr.ex || []).slice(0, 2).map(x => x[0]).join(" "))} Students make their own examples about their job.`, "Teacher → pairs"],
        ["32–40", "Reading", `Read the text and answer True / False (worksheet E).`, "Individual"],
        ["40–50", "Role-play", `Dialogue: ${e((u.d || []).slice(0, 2).map(x => x[1]).join(" / "))}… Students practise, then change names and details.`, "Pairs"],
        ["50–55", "Task card", u.task ? `${e(u.task.t)}: ${e(u.task.steps.map(s => s[0]).join(" → "))}` : "", "Pairs"],
        ["55–60", "Homework", `Writing: ${e(u.wr ? u.wr.t : "")} Complete the unit in the dashboard.`, "Individual"]]));
  }
  function wkBook(c, u, i) {
    return headT(`${c.cfg.en} · Unit ${i + 1} · ${u.em} ${u.en}`, `${u.lv} · ${u.es}`) +
      sec("🎯", "Can do · Puedo", "", `<p>${e((u.can || [])[0] || "")} <span class="pd-es">${e((u.can || [])[1] || "")}</span></p>`) +
      sec("🖼️", "Words · Palabras", "", tbl(["Word", "Sounds like", "Español", "Example"], u.w.map(w => [`<b>${e(w.w)}</b>`, e(w.fig || ""), e(w.es), `${e(w.e || "")}<br><span class="pd-es">${e(w.xe || "")}</span>`]))) +
      sec("💬", "Expressions · Expresiones", "", tbl(["English", "Español"], u.x.map(x => [e(x.en), e(x.es)]))) +
      `<section class="pd-sec pd-gbox"><h2><span>✎</span> Grammar · ${e(u.gr.t)}</h2><p class="pd-es">${e(u.gr.es || "")}</p><ul>${(u.gr.ex || []).map(x => `<li>${e(x[0])} <span class="pd-es">${e(x[1])}</span></li>`).join("")}</ul></section>` +
      (u.r ? sec("📖", "Reading · Lectura", "", `<div class="pd-read">${e(u.r.t)}</div><p class="pd-es">${e(u.r.es || "")}</p>`) : "") +
      (u.d ? sec("🎤", "Dialogue · Diálogo", "", `<div class="pd-read">${u.d.map(x => `<b>${e(x[0])}:</b> ${e(x[1])} <span class="pd-es">${e(x[2] || "")}</span>`).join("<br>")}</div>`) : "") +
      (u.task ? sec("🛠️", `Task card · ${u.task.t}`, u.task.es || "", `<ol class="pd-q">${u.task.steps.map(s => `<li>${e(s[0])} <span class="pd-es">${e(s[1])}</span></li>`).join("")}</ol>`) : "") +
      (u.wr ? sec("✍️", "Writing · Escritura", u.wr.es || "", `<p><b>${e(u.wr.t)}</b></p>${lines(6)}`) : "");
  }
  function wkExam(c, units, title, sub, nV, nG, nT, nO) {
    const words = units.flatMap(u => u.w), pool = words.filter(w => !/\s/.test(w.w));
    const v = pick(words, nV).map(w => { const o = shuffle([w.w, ...pick(words.filter(x => x.w !== w.w), 2).map(x => x.w)]); return { k: "mc", q: `What is “${w.es}” in English?`, o, a: o.indexOf(w.w) }; });
    const gq = pick(words.map(w => { const b = blank(w.e, w.w); return b ? [b[0], b[1]] : null; }).filter(Boolean), nG);
    const tr = pick(units.flatMap(u => u.x), nT), od = pick(units.flatMap(u => u.gr.ex || []), nO), R = pick(units.filter(u => u.r), 1)[0];
    let h = head(title, sub), K = [], n = 1, r = qList(v, n);
    h += sec("1", "Vocabulary", "Elige la palabra correcta.", r.html, v.length); K.push(["1:", r.key]); n += v.length;
    h += sec("2", "Complete the sentences", "Completa con las palabras del recuadro.", bank(gq.map(x => x[1])) + `<ol class="pd-q" start="${n}">${gq.map(x => `<li>${e(x[0])}</li>`).join("")}</ol>`, gq.length); K.push(["2:", gq.map((x, j) => `${n + j}-${x[1]}`).join(" · ")]); n += gq.length;
    h += sec("3", "Translate into English", "Traduce al inglés.", `<ol class="pd-q" start="${n}">${tr.map(x => `<li>${e(x.es)}<br>_________________________________________</li>`).join("")}</ol>`, tr.length); K.push(["3:", tr.map((x, j) => `${n + j}-${x.en}`).join(" · ")]); n += tr.length;
    h += sec("4", "Grammar: put the words in order", "Ordena las palabras.", `<ol class="pd-q" start="${n}">${od.map(x => `<li>${e(wordsOrder(x[0]))}<br>_________________________________________</li>`).join("")}</ol>`, od.length); K.push(["4:", od.map((x, j) => `${n + j}-${x[0]}`).join(" · ")]); n += od.length;
    let tf = [];
    if (R) { tf = R.r.tf || []; h += sec("5", "Reading", "Escribe T (true) o F (false).", `<div class="pd-read">${e(R.r.t)}</div><ol class="pd-q" start="${n}">${tf.map(x => `<li>${e(x[0])} ____</li>`).join("")}</ol>`, tf.length); K.push(["5:", tf.map((x, j) => `${n + j}-${x[1] ? "T" : "F"}`).join(" · ")]); n += tf.length; }
    const WR = pick(units.filter(u => u.wr), 1)[0];
    h += sec("6", "Writing", WR ? WR.wr.es || "" : "", `<p><b>${e(WR ? WR.wr.t : "Write about your job.")}</b></p>${lines(8)}`, 10);
    return h + total(n - 1 + 10) + keyBlock(K);
  }
  function addWork() {
    W().forEach(c => {
      const key = "WK:" + c.cid; if (reg[key] || !c.list.length) return;
      const U = () => c.list.map((u, i) => ({ id: key + "|" + u.id, title: `${u.em} ${i + 1}. ${u.en}`, gr: { t: `${u.lv} · ${u.gr.t}` } }));
      const get = ids => ids.map(id => { const i = c.list.findIndex(u => key + "|" + u.id === id); return i < 0 ? null : [c.list[i], i]; }).filter(Boolean);
      add(key, {
        name: `${c.cfg.em} ${c.cfg.en}`, short: `${c.cfg.em} ${c.cfg.nav || c.cfg.en}`, group: "💼 Job English · Inglés para el trabajo", types: ALL6, units: U,
        desc: { ws: "Words, sentences, expressions, grammar, reading and writing per unit.", lp: "60-minute lesson plan per unit (words → expressions → grammar → reading → role-play → task card).", ue: "One exam mixing the selected units.", le: "Course exam with all 24 units.", xp: "Spelling, unscramble, pronunciation, dialogue, translation and task-card practice per unit.", bk: "Printable unit pages: words with pronunciation, expressions, grammar, reading, dialogue and task card." },
        gen(type, ids) {
          const L2 = get(ids), nm = c.cfg.en;
          if (type === "ws") return [many(L2, x => wkWorksheet(c, x[0], x[1])), nm + " worksheet"];
          if (type === "xp") return [many(L2, x => wkExtra(c, x[0], x[1])), nm + " extra practice"];
          if (type === "lp") return [many(L2, x => wkPlan(c, x[0], x[1])), nm + " lesson plan"];
          if (type === "bk") return [many(L2, x => wkBook(c, x[0], x[1])), nm + " units"];
          if (type === "ue") return [wkExam(c, L2.map(x => x[0]), `${nm} · Unit exam`, L2.map(x => `Unit ${x[1] + 1}`).join(" · "), 12, 8, 5, 4), nm + " exam"];
          return [wkExam(c, c.list, `${nm} · Course exam`, "All units · Todas las unidades", 20, 12, 8, 5), nm + " course exam"];
        }
      });
    });
  }

  /* =================================================================== LEVEL 0 (STARTER) */
  const SU = () => (window.STARTER && STARTER.units) || [];
  const sWords = u => (u.groups || []).flatMap(g => g.w);
  function stWorksheet(u, i, extra) {
    const ws = sWords(u); let h = head(`Level 0 · Unit ${i + 1} · ${u.t}`, `${u.es} · ${extra ? "Extra practice · Práctica adicional" : "Worksheet · Hoja de trabajo"}`), K = [];
    if (!extra) {
      let m = match(pick(ws, 10).map(w => [w[0], w[2]])); h += sec("A", "Match English and Spanish", "Une el inglés con el español.", m.html, 10); K.push(["A:", m.key]);
      const b = pick(ws, 10); h += sec("B", "Write the word in English", "Escribe la palabra en inglés.", `<ol class="pd-q">${b.map(w => `<li>${e(w[4] || "")} ${e(w[2])} → ______________</li>`).join("")}</ol>`, 10); K.push(["B:", b.map((w, j) => `${j + 1}-${w[0]}`).join(" · ")]);
      const s = pick(u.sent || [], 4); h += sec("C", "Read and translate", "Lee y traduce al español.", `<ol class="pd-q">${s.map(x => `<li>${e(x[0])}<br>_________________________________________</li>`).join("")}</ol>`, 4); K.push(["C:", s.map((x, j) => `${j + 1}-${x[1]}`).join(" · ")]);
      h += sec("D", "Say it! · ¡Dilo!", "Lee en voz alta con la pronunciación. Luego cópialo.", `<ol class="pd-q">${(u.sent || []).slice(0, 4).map(x => `<li><b>${e(x[0])}</b> <span class="pd-es">(${e(x[2] || "")})</span><br>_________________________________________</li>`).join("")}</ol>`);
    } else {
      const a = pick(ws.filter(w => !/\s/.test(w[0]) && w[0].length > 2), 8); h += sec("A", "Unscramble the words", "Ordena las letras.", `<ol class="pd-q">${a.map(w => `<li>${e(w[4] || "")} <b>${e(scramble(w[0]))}</b> (${e(w[2])}) → ____________</li>`).join("")}</ol>`, a.length); K.push(["A:", a.map((w, j) => `${j + 1}-${w[0]}`).join(" · ")]);
      let m = match(pick(ws.filter(w => w[1]), 8).map(w => [w[0], w[1]])); h += sec("B", "Match the word and the pronunciation", "Une la palabra con cómo suena.", m.html, 8); K.push(["B:", m.key]);
      const c = pick(ws, 8); h += sec("C", "First letter", "Completa la palabra.", `<ol class="pd-q">${c.map(w => `<li>${e(w[2])} → <b>${e(w[0][0])}</b>${" _".repeat(Math.max(1, w[0].length - 1))}</li>`).join("")}</ol>`, 8); K.push(["C:", c.map((w, j) => `${j + 1}-${w[0]}`).join(" · ")]);
      const s = pick(u.sent || [], 4); h += sec("D", "Put the words in order", "Ordena las palabras.", `<ol class="pd-q">${s.map(x => `<li>${e(wordsOrder(x[0]))}<br>_________________________________________</li>`).join("")}</ol>`, s.length); K.push(["D:", s.map((x, j) => `${j + 1}-${x[0]}`).join(" · ")]);
      const t = pick(u.sent || [], 3); h += sec("E", "Translate into English", "Traduce al inglés.", `<ol class="pd-q">${t.map(x => `<li>${e(x[1])}<br>_________________________________________</li>`).join("")}</ol>`, t.length); K.push(["E:", t.map((x, j) => `${j + 1}-${x[0]}`).join(" · ")]);
    }
    return h + keyBlock(K);
  }
  function stPlan(u, i) {
    const ws = sWords(u).map(w => w[0]);
    return headT(`Lesson plan · Level 0 · Unit ${i + 1} · ${u.t}`, `${u.es} · 60 minutes`) +
      sec("1", "Objectives · Objetivos", "", `<p>${e((u.goal || [])[1] || "")} <span class="pd-es">${e((u.goal || [])[0] || "")}</span></p>`) +
      sec("2", "Words · Palabras", "", `<p>${e(ws.join(", "))}</p>`) +
      sec("3", "Procedure · Procedimiento", "", lpRows([
        ["0–5", "Warm-up", "Greet every student. Show the unit picture and ask: ¿Qué palabras en inglés conoces?", "Whole class"],
        ["5–20", "Words", `Present the words in groups (${(u.groups || []).map(g => e(g.h[0])).join(", ")}). Students repeat 3 times with the figurada pronunciation.`, "Teacher ↔ class"],
        ["20–30", "Pronunciation tips", (u.tips || []).map(t => e(t[1])).join(" "), "Whole class"],
        ["30–45", "Practice", "Worksheet A–C. Then memory game: teacher says Spanish, students say English.", "Pairs"],
        ["45–55", "Sentences", `Model: ${(u.sent || []).slice(0, 3).map(x => e(x[0])).join(" · ")}. Students practise in pairs.`, "Pairs"],
        ["55–60", "Homework", "Do the unit in the dashboard (Level 0) and the extra practice sheet.", "Individual"]]));
  }
  function stBook(u, i) {
    return headT(`Level 0 · Unit ${i + 1} · ${u.ic || ""} ${u.t}`, u.es) + sec("🎯", "Goal · Objetivo", "", `<p>${e((u.goal || [])[0] || "")} <span class="pd-es">${e((u.goal || [])[1] || "")}</span></p>`) +
      (u.groups || []).map(g => sec("🖼️", `${g.h[0]} · ${g.h[1]}`, "", tbl(["", "English", "Sounds like", "Español"], g.w.map(w => [e(w[4] || ""), `<b>${e(w[0])}</b>`, e(w[1]), e(w[2])])))).join("") +
      sec("💡", "Tips · Consejos", "", `<ul>${(u.tips || []).map(t => `<li>${e(strip(t[0]).replace(/\*\*/g, "").replace(/\*/g, ""))}</li>`).join("")}</ul>`) +
      sec("💬", "Sentences · Oraciones", "", tbl(["English", "Español", "Sounds like"], (u.sent || []).map(x => [`<b>${e(x[0])}</b>`, e(x[1]), e(x[2] || "")])));
  }
  function stExam(units, title, sub, nV, nW, nS) {
    const words = units.flatMap(sWords); const v = pick(words, nV).map(w => { const o = shuffle([w[0], ...pick(words.filter(x => x[0] !== w[0]), 2).map(x => x[0])]); return { k: "mc", q: `${w[4] || ""} “${w[2]}” in English is…`, o, a: o.indexOf(w[0]) }; });
    const wr = pick(words, nW), s = pick(units.flatMap(u => u.sent || []), nS);
    let h = head(title, sub), K = [], n = 1, r = qList(v, n);
    h += sec("1", "Choose the English word", "Elige la palabra en inglés.", r.html, v.length); K.push(["1:", r.key]); n += v.length;
    h += sec("2", "Write the word in English", "Escribe la palabra en inglés.", `<ol class="pd-q" start="${n}">${wr.map(w => `<li>${e(w[2])} → ______________</li>`).join("")}</ol>`, wr.length); K.push(["2:", wr.map((w, j) => `${n + j}-${w[0]}`).join(" · ")]); n += wr.length;
    h += sec("3", "Translate into English", "Traduce al inglés.", `<ol class="pd-q" start="${n}">${s.map(x => `<li>${e(x[1])}<br>_________________________________________</li>`).join("")}</ol>`, s.length); K.push(["3:", s.map((x, j) => `${n + j}-${x[0]}`).join(" · ")]); n += s.length;
    h += sec("4", "Speaking (teacher)", "", `<ol class="pd-q"><li>Hello! What's your name?</li><li>How are you?</li><li>How old are you?</li><li>Where are you from?</li><li>What's this? (show 5 objects from the units)</li></ol>`, 10);
    return h + total(n - 1 + 10) + keyBlock(K);
  }
  add("START", {
    name: "Level 0 · Starter", short: "🌱 Level 0", group: "🌱 Beginners and special lessons · Principiantes y lecciones especiales", types: ALL6,
    units: () => SU().map((u, i) => ({ id: "START|" + u.id, title: `${u.ic || ""} ${i + 1}. ${u.t}`, gr: { t: u.es } })),
    desc: { ws: "Match, write and translate per unit — for absolute beginners.", lp: "60-minute plan per unit.", ue: "Exam mixing the selected units (with speaking questions).", le: "Level 0 final exam.", xp: "Unscramble, pronunciation, first letter, word order and translation.", bk: "Printable unit pages with pictures (emoji), pronunciation and Spanish." },
    gen(type, ids) {
      const L2 = ids.map(id => { const i = SU().findIndex(u => "START|" + u.id === id); return i < 0 ? null : [SU()[i], i]; }).filter(Boolean);
      if (type === "ws" || type === "xp") return [many(L2, x => stWorksheet(x[0], x[1], type === "xp")), "Level 0 " + (type === "xp" ? "extra practice" : "worksheet")];
      if (type === "lp") return [many(L2, x => stPlan(x[0], x[1])), "Level 0 lesson plan"];
      if (type === "bk") return [many(L2, x => stBook(x[0], x[1])), "Level 0 units"];
      if (type === "ue") return [stExam(L2.map(x => x[0]), "Level 0 · Unit exam", L2.map(x => x[0].t).join(" · "), 12, 8, 4), "Level 0 exam"];
      return [stExam(SU(), "Level 0 · Final exam", "All units · Todas las unidades", 20, 12, 6), "Level 0 final exam"];
    }
  });

  /* =================================================================== VOCABULARY (A1–C2, PET, FCE) */
  const GN = { noun: "Things & people", verb: "Actions", adjective: "Describing", adverb: "How & when", phrase: "Phrases", other: "More words" };
  const vUnits = lv => { try { return window.VOCAB ? VOCAB.units(lv) : []; } catch (x) { return []; } };
  const wbLv = lv => lv === "PET" ? "B1" : lv === "FCE" ? "B2" : lv;
  function vSheet(lv, U, i, extra) {
    const ws = U.words; let h = head(`Vocabulary ${lv} · ${GN[U.g] || U.g} ${U.k}/${U.n}`, extra ? "Extra practice · Práctica adicional" : "Worksheet · Hoja de trabajo"), K = [];
    if (!extra) {
      let m = match(pick(ws, Math.min(8, ws.length)).map(w => [w.w, w.es])); h += sec("A", "Match English and Spanish", "Une cada palabra con su traducción.", m.html, 8); K.push(["A:", m.key]);
      const g = ws.map(w => { const b = blank(w.e, w.w); return b ? [b[0], b[1]] : null; }).filter(Boolean); h += sec("B", "Complete the sentences", "Completa con las palabras del recuadro.", bank(g.map(x => x[1])) + `<ol class="pd-q">${g.map(x => `<li>${e(x[0])}</li>`).join("")}</ol>`, g.length); K.push(["B:", g.map((x, j) => `${j + 1}-${x[1]}`).join(" · ")]);
      h += sec("C", "Write sentences", "Escribe una oración con cada palabra.", `<ol class="pd-q">${pick(ws, 4).map(w => `<li><b>${e(w.w)}</b><br>_________________________________________</li>`).join("")}</ol>`);
    } else {
      const a = pick(ws, 8); h += sec("A", "Write the English word", "Escribe la palabra en inglés.", `<ol class="pd-q">${a.map(w => `<li>${e(w.es)} → <b>${e(w.w[0])}</b>____________</li>`).join("")}</ol>`, a.length); K.push(["A:", a.map((w, j) => `${j + 1}-${w.w}`).join(" · ")]);
      const t = pick(ws.filter(w => w.xs), 4); h += sec("B", "Translate into English", "Traduce al inglés.", `<ol class="pd-q">${t.map(w => `<li>${e(w.xs)}<br>_________________________________________</li>`).join("")}</ol>`, t.length); K.push(["B:", t.map((w, j) => `${j + 1}-${w.e}`).join(" · ")]);
      const wf = pick(((window.DICT_DATA || {}).wb || []).filter(r => r[0] === wbLv(lv)), 8); if (wf.length) { h += sec("C", "Word formation", "Usa la palabra en MAYÚSCULAS para formar la palabra correcta.", `<ol class="pd-q">${wf.map(r => `<li>${e(r[1]).replace(/_{3,}/g, "_______________")} <b>(${e(r[2])})</b></li>`).join("")}</ol>`, wf.length); K.push(["C:", wf.map((r, j) => `${j + 1}-${r[3]}`).join(" · ")]); }
      const s = pick(ws.filter(w => !/\s/.test(w.w) && w.w.length > 3), 6); h += sec("D", "Unscramble", "Ordena las letras.", `<ol class="pd-q">${s.map(w => `<li><b>${e(scramble(w.w))}</b> (${e(w.es)}) → ____________</li>`).join("")}</ol>`, s.length); K.push(["D:", s.map((w, j) => `${j + 1}-${w.w}`).join(" · ")]);
    }
    return h + keyBlock(K);
  }
  function vExam(lv, words, title, sub, nV, nG, nF) {
    const v = pick(words, nV).map(w => { const o = shuffle([w.w, ...pick(words.filter(x => x.w !== w.w && x.t === w.t), 2).map(x => x.w)]); return { k: "mc", q: `“${w.es}” =`, o, a: o.indexOf(w.w) }; });
    const g = pick(words.map(w => { const b = blank(w.e, w.w); return b ? [b[0], b[1]] : null; }).filter(Boolean), nG);
    const wf = pick(((window.DICT_DATA || {}).wb || []).filter(r => r[0] === wbLv(lv)), nF);
    let h = head(title, sub), K = [], n = 1, r = qList(v, n);
    h += sec("1", "Choose the English word", "Elige la palabra correcta.", r.html, v.length); K.push(["1:", r.key]); n += v.length;
    h += sec("2", "Complete the sentences", "Completa con las palabras del recuadro.", bank(g.map(x => x[1])) + `<ol class="pd-q" start="${n}">${g.map(x => `<li>${e(x[0])}</li>`).join("")}</ol>`, g.length); K.push(["2:", g.map((x, j) => `${n + j}-${x[1]}`).join(" · ")]); n += g.length;
    if (wf.length) { h += sec("3", "Word formation", "Forma la palabra correcta.", `<ol class="pd-q" start="${n}">${wf.map(r => `<li>${e(r[1]).replace(/_{3,}/g, "_______________")} <b>(${e(r[2])})</b></li>`).join("")}</ol>`, wf.length); K.push(["3:", wf.map((r, j) => `${n + j}-${r[3]}`).join(" · ")]); n += wf.length; }
    return h + total(n - 1) + keyBlock(K);
  }
  ["A1", "A2", "B1", "B2", "C1", "C2", "PET", "FCE"].forEach(lv => add("VOC:" + lv, {
    name: "Vocabulary " + lv, short: lv, group: "🧠 Vocabulary course · Curso de vocabulario", types: ["ws", "lp", "ue", "le", "xp", "bk"],
    units: () => vUnits(lv).map((U, i) => ({ id: `VOC:${lv}|${i}`, title: `${GN[U.g] || U.g} ${U.k}/${U.n}`, gr: { t: U.words.slice(0, 4).map(w => w.w).join(", ") + "…" } })),
    desc: { ws: "Match, complete and write per unit (8 words).", lp: "Vocabulary lesson plan per unit.", ue: "Exam with the selected units.", le: `Level exam with every ${lv} word.`, xp: "Spelling, translation, word formation and unscramble per unit.", bk: "Word lists with IPA, Spanish and examples." },
    gen(type, ids) {
      const all = vUnits(lv), L2 = ids.map(id => { const i = +id.split("|")[1]; return all[i] ? [all[i], i] : null; }).filter(Boolean);
      if (type === "ws" || type === "xp") return [many(L2, x => vSheet(lv, x[0], x[1], type === "xp")), `Vocabulary ${lv} ${type === "xp" ? "extra practice" : "worksheet"}`];
      if (type === "bk") return [many(L2, x => headT(`Vocabulary ${lv} · ${GN[x[0].g] || x[0].g} ${x[0].k}/${x[0].n}`, "Word list · Lista de palabras") + tbl(["Word", "Type", "IPA", "Español", "Example"], x[0].words.map(w => [`<b>${e(w.w)}</b>`, e(w.t), e(w.p || ""), e(w.es), `${e(w.e || "")}<br><span class="pd-es">${e(w.xs || "")}</span>`]))), `Vocabulary ${lv} lists`];
      if (type === "lp") return [many(L2, x => headT(`Lesson plan · Vocabulary ${lv} · ${GN[x[0].g] || x[0].g} ${x[0].k}`, "45 minutes") + sec("1", "Words", "", `<p>${e(x[0].words.map(w => w.w).join(", "))}</p>`) + sec("2", "Procedure · Procedimiento", "", lpRows([["0–5", "Warm-up", "Write 3 words on the board. Students guess the topic.", "Whole class"], ["5–15", "Presentation", "Meaning, pronunciation (IPA), Spanish, example sentence for each word.", "Teacher ↔ class"], ["15–30", "Practice", "Worksheet A–B.", "Pairs"], ["30–40", "Personalise", "Students write and share one true sentence with each word.", "Pairs"], ["40–45", "Homework", "Extra practice sheet + Vocabulary unit in the dashboard.", "Individual"]]))), `Vocabulary ${lv} lesson plan`];
      if (type === "ue") return [vExam(lv, L2.flatMap(x => x[0].words), `Vocabulary exam · ${lv}`, `${L2.length} units`, 15, 10, 5), `Vocabulary ${lv} exam`];
      return [vExam(lv, all.flatMap(U => U.words), `Vocabulary level exam · ${lv}`, "All units · Todas las unidades", 25, 15, 10), `Vocabulary ${lv} level exam`];
    }
  }));

  /* =================================================================== VERBS (A1–C2, PET, FCE) */
  const vbUnits = lv => { try { return window.VERBS ? VERBS.units(lv) : []; } catch (x) { return []; } };
  function vbBlank(v) { const s3 = /(s|sh|ch|x|o)$/.test(v.b) ? v.b + "es" : /[^aeiou]y$/.test(v.b) ? v.b.slice(0, -1) + "ies" : v.b + "s"; for (const f of [v.pa, v.pp, s3, v.b.replace(/e$/, "") + "ing", v.b]) { const m = new RegExp("\\b" + reEsc(f) + "\\b", "i").exec(v.s || ""); if (m) return [v.s.slice(0, m.index) + "_______________ (" + v.b + ")" + v.s.slice(m.index + m[0].length), m[0]]; } return null; }
  function vbSheet(lv, U, i, extra) {
    let h = head(`Verbs ${lv} · Set ${i + 1}`, `${U.slice(0, 5).map(v => v.b).join(", ")}… · ${extra ? "Extra practice · Práctica adicional" : "Worksheet · Hoja de trabajo"}`), K = [];
    if (!extra) {
      const t = pick(U, 10); h += sec("A", "Complete the verb table", "Completa la tabla.", tbl(["Base", "Past simple", "Past participle", "Español"], t.map((v, j) => j % 2 ? [`<b>${e(v.b)}</b>`, "", "", ""] : [`<b>${e(v.b)}</b>`, "", "", e(v.es)])), 10); K.push(["A:", t.map(v => `${v.b}-${v.pa}-${v.pp} (${v.es})`).join(" · ")]);
      const s = U.map(vbBlank).filter(Boolean).slice(0, 8); h += sec("B", "Complete the sentences with the correct form", "Escribe la forma correcta del verbo.", `<ol class="pd-q">${s.map(x => `<li>${e(x[0])}</li>`).join("")}</ol>`, s.length); K.push(["B:", s.map((x, j) => `${j + 1}-${x[1]}`).join(" · ")]);
      let m = match(pick(U, 8).map(v => [v.b, v.es])); h += sec("C", "Match the verb and the meaning", "Une el verbo con su significado.", m.html, 8); K.push(["C:", m.key]);
    } else {
      const a = pick(U, 10); h += sec("A", "Regular or irregular?", "Escribe R (regular) o I (irregular) y el pasado.", `<ol class="pd-q">${a.map(v => `<li><b>${e(v.b)}</b> → R / I · past: ______________</li>`).join("")}</ol>`, 10); K.push(["A:", a.map((v, j) => `${j + 1}-${v.irr ? "I" : "R"} ${v.pa}`).join(" · ")]);
      const b = pick(U, 6); h += sec("B", "Write the English verb", "Escribe el verbo en inglés.", `<ol class="pd-q">${b.map(v => `<li>${e(v.es)} → ______________ · ${e(v.esp || "")} → ______________</li>`).join("")}</ol>`, 12); K.push(["B:", b.map((v, j) => `${j + 1}-${v.b} / ${v.pa}`).join(" · ")]);
      const c = pick(U.filter(v => v.xs), 5); h += sec("C", "Translate into English", "Traduce al inglés.", `<ol class="pd-q">${c.map(v => `<li>${e(v.xs)}<br>_________________________________________</li>`).join("")}</ol>`, c.length); K.push(["C:", c.map((v, j) => `${j + 1}-${v.s}`).join(" · ")]);
      h += sec("D", "Your turn · Tu turno", "Write 5 sentences about yesterday using 5 verbs from this set. · Escribe 5 oraciones sobre ayer.", lines(6));
    }
    return h + keyBlock(K);
  }
  function vbExam(lv, verbs, title, sub, nF, nS, nT) {
    const f = pick(verbs, nF).map(v => { const w = [v.b, v.pp === v.pa ? v.b + "ed" : v.pp, v.b + "ed"].filter(x => x !== v.pa); const o = shuffle([v.pa, ...[...new Set(w)].slice(0, 2)]); return { k: "mc", q: `Past simple of “${v.b}”:`, o, a: o.indexOf(v.pa) }; });
    const s = pick(verbs.map(vbBlank).filter(Boolean), nS), t = pick(verbs, nT);
    let h = head(title, sub), K = [], n = 1, r = qList(f, n);
    h += sec("1", "Past forms", "Elige el pasado correcto.", r.html, f.length); K.push(["1:", r.key]); n += f.length;
    h += sec("2", "Complete the sentences", "Escribe la forma correcta del verbo.", `<ol class="pd-q" start="${n}">${s.map(x => `<li>${e(x[0])}</li>`).join("")}</ol>`, s.length); K.push(["2:", s.map((x, j) => `${n + j}-${x[1]}`).join(" · ")]); n += s.length;
    h += sec("3", "Meaning", "Escribe el verbo en inglés.", `<ol class="pd-q" start="${n}">${t.map(v => `<li>${e(v.es)} → ______________</li>`).join("")}</ol>`, t.length); K.push(["3:", t.map((v, j) => `${n + j}-${v.b}`).join(" · ")]); n += t.length;
    return h + total(n - 1) + keyBlock(K);
  }
  ["A1", "A2", "B1", "B2", "C1", "C2", "PET", "FCE"].forEach(lv => add("VERB:" + lv, {
    name: "Verbs " + lv, short: lv, group: "🔤 Verbs course · Curso de verbos", types: ["ws", "lp", "ue", "le", "xp", "bk"],
    units: () => vbUnits(lv).map((U, i) => ({ id: `VERB:${lv}|${i}`, title: `Set ${i + 1}`, gr: { t: U.slice(0, 5).map(v => v.b).join(", ") + "…" } })),
    desc: { ws: "Verb table, sentences and meanings per set.", lp: "Verbs lesson plan per set.", ue: "Exam with the selected sets.", le: `Level exam with every ${lv} verb.`, xp: "Regular/irregular, Spanish → English, translation and writing per set.", bk: "Verb tables: base, past, participle, Spanish, pronunciation and example." },
    gen(type, ids) {
      const all = vbUnits(lv), L2 = ids.map(id => { const i = +id.split("|")[1]; return all[i] ? [all[i], i] : null; }).filter(Boolean);
      if (type === "ws" || type === "xp") return [many(L2, x => vbSheet(lv, x[0], x[1], type === "xp")), `Verbs ${lv} ${type === "xp" ? "extra practice" : "worksheet"}`];
      if (type === "bk") return [many(L2, x => headT(`Verbs ${lv} · Set ${x[1] + 1}`, "Verb table · Tabla de verbos") + tbl(["Base", "Past", "Participle", "Español", "Sounds like", "Example"], x[0].map(v => [`<b>${e(v.b)}</b>${v.irr ? " ⚠" : ""}`, e(v.pa), e(v.pp), e(v.es), e(v.fb || ""), `${e(v.s || "")}<br><span class="pd-es">${e(v.xs || "")}</span>`]))), `Verbs ${lv} tables`];
      if (type === "lp") return [many(L2, x => headT(`Lesson plan · Verbs ${lv} · Set ${x[1] + 1}`, "45 minutes") + sec("1", "Verbs", "", `<p>${e(x[0].map(v => `${v.b} (${v.pa}, ${v.pp})`).join(" · "))}</p>`) + sec("2", "Procedure · Procedimiento", "", lpRows([["0–5", "Warm-up", "Mime 3 verbs; students guess.", "Whole class"], ["5–15", "Presentation", "Base, past and participle; pronunciation of -ed (/t/, /d/, /ɪd/); irregular verbs ⚠.", "Teacher ↔ class"], ["15–30", "Practice", "Worksheet A–C.", "Pairs"], ["30–40", "Speaking", "What did you do yesterday? Students use 5 verbs from the set.", "Pairs"], ["40–45", "Homework", "Extra practice sheet + the set in the dashboard (Verbs).", "Individual"]]))), `Verbs ${lv} lesson plan`];
      if (type === "ue") return [vbExam(lv, L2.flatMap(x => x[0]), `Verbs exam · ${lv}`, L2.map(x => "Set " + (x[1] + 1)).join(" · "), 12, 8, 8), `Verbs ${lv} exam`];
      return [vbExam(lv, all.flat(), `Verbs level exam · ${lv}`, "All sets · Todos los grupos", 20, 12, 10), `Verbs ${lv} level exam`];
    }
  }));

  /* =================================================================== SPEAKING COURSE (A1–C2) */
  const SC = () => window.SPEAK_COURSE || { q: {}, phrases: {}, min: {} };
  const allLessons = () => { try { return window.ALL_LESSONS || LESSONS; } catch (x) { return []; } };
  const spUnits = lv => allLessons().filter(l => l.level === lv && SC().q[l.id]);
  const RUBRIC = () => tbl(["Criteria · Criterio", "0", "1", "2", "3", "4", "5"], ["Fluency · Fluidez", "Grammar · Gramática", "Vocabulary · Vocabulario", "Pronunciation · Pronunciación", "Interaction · Interacción"].map(c => [`<b>${c}</b>`, "", "", "", "", "", ""])) + `<p class="pd-total">Total: ____ / 25</p>`;
  function spCard(lv, l, extra) {
    const q = SC().q[l.id] || [], ph = SC().phrases[lv] || [], words = Object.keys(l.g || {});
    let h = head(`Speaking ${lv} · ${l.title}`, `${l.topic} · ${extra ? "Conversation cards · Tarjetas de conversación" : "Speaking worksheet · Hoja de expresión oral"}`);
    if (!extra) {
      h += sec("A", "Prepare · Prepárate", "Read the questions and write notes (not full sentences). · Lee y toma notas.", q.map((x, i) => `<p><b>${i + 1}. ${e(x[0])}</b> <span class="pd-es">${e(x[1])}</span></p>${lines(3)}`).join(""));
      h += sec("B", "Useful phrases · Frases útiles", "", tbl(["English", "Español"], ph.map(p => [`<b>${e(p[0])}</b>`, e(p[1])])));
      if (words.length) h += sec("C", "Words to use · Palabras para usar", "", bank(words));
      h += sec("D", "Speak! · ¡Habla!", `Answer each question for at least ${SC().min[lv] || 10} seconds. Your partner ticks the checklist. · Contesta al menos ${SC().min[lv] || 10} segundos.`, tbl(["Checklist", "Q1", "Q2", "Q3"], [["I answered with full sentences", "", "", ""], ["I gave a reason or an example", "", "", ""], ["I used a useful phrase", "", "", ""], ["I used a new word", "", "", ""]]));
    } else {
      const fu = ["Why? · ¿Por qué?", "Can you give an example?", "How did you feel?", "What about your family / friends?", "Has it changed? How?", "What would you do differently?"];
      h += sec("A", "Conversation cards", "Cut out the cards. Take turns: ask the question and one follow-up. · Recorta las tarjetas.", `<div class="pd-match" style="grid-template-columns:1fr 1fr">${q.concat(q).slice(0, 6).map((x, i) => `<div class="pd-read"><b>${e(x[0])}</b><br><span class="pd-es">${e(x[1])}</span><br><i>Follow-up: ${e(fu[i % fu.length])}</i></div>`).join("")}</div>`);
      h += sec("B", "Role-play", "", `<div class="pd-match" style="grid-template-columns:1fr 1fr"><div class="pd-read"><b>Student A</b><br>Interview your partner about “${e(l.topic)}”. Ask the 3 questions and 2 follow-ups. Take notes.</div><div class="pd-read"><b>Student B</b><br>Answer with details. Use 2 useful phrases: ${ph.slice(0, 3).map(p => e(p[0])).join(" · ")}</div></div>`);
      h += sec("C", "Report back · Reporta", "Tell the class 3 things your partner said. · Cuenta 3 cosas que dijo tu compañero.", `<p class="pd-small">${lv === "A1" ? "He / She likes… · He / She has…" : "He / She said that… · He / She told me that…"}</p>${lines(4)}`);
      h += sec("D", "Self-check · Autoevaluación", "", RUBRIC());
    }
    return h;
  }
  LV.forEach(lv => add("SPK:" + lv, {
    name: "Speaking " + lv, short: lv, group: "🎤 Speaking course · Curso de expresión oral", types: ["ws", "lp", "ue", "le", "xp"],
    units: () => spUnits(lv).map(l => ({ id: `SPK:${lv}|${l.id}`, title: l.title, gr: { t: l.topic } })),
    desc: { ws: "Speaking worksheet per unit: prepare, useful phrases, words and a peer checklist.", lp: "Speaking lesson plan per unit.", ue: "Oral exam card for the selected units, with a 25-point rubric.", le: `Oral level exam (${lv}) with a 25-point rubric.`, xp: "Conversation cards, role-play, report back and self-check." },
    gen(type, ids) {
      const all = spUnits(lv), L2 = ids.map(id => all.find(l => `SPK:${lv}|${l.id}` === id)).filter(Boolean);
      if (type === "ws" || type === "xp") return [many(L2, l => spCard(lv, l, type === "xp")), `Speaking ${lv} ${type === "xp" ? "cards" : "worksheet"}`];
      if (type === "lp") return [many(L2, l => { const q = SC().q[l.id] || []; return headT(`Lesson plan · Speaking ${lv} · ${l.title}`, `${l.topic} · 45 minutes`) + sec("1", "Procedure · Procedimiento", "", lpRows([["0–5", "Warm-up", `Ask the class: ${e((q[0] || [""])[0])}`, "Whole class"], ["5–15", "Useful phrases", (SC().phrases[lv] || []).map(p => e(p[0])).join(" · "), "Teacher ↔ class"], ["15–20", "Prepare", "Students write notes for the 3 questions (worksheet A).", "Individual"], ["20–35", "Speak", q.map(x => e(x[0])).join(" · ") + " Rotate partners every 4 minutes.", "Pairs"], ["35–42", "Feedback", "Board good phrases and 3 errors to correct.", "Whole class"], ["42–45", "Homework", "Record your answers in the dashboard (Speaking).", "Individual"]])); }), `Speaking ${lv} lesson plan`];
      const src = type === "ue" ? L2 : pick(all, 6), qs = src.flatMap(l => (SC().q[l.id] || []).slice(0, type === "ue" ? 3 : 2));
      return [head(type === "ue" ? `Oral exam · ${lv}` : `Oral level exam · ${lv}`, "Examiner's card · Tarjeta del examinador") + sec("1", "Questions", "Ask 4–6 questions. Ask a follow-up (Why? Can you give an example?) after each answer.", `<ol class="pd-q">${qs.map(x => `<li>${e(x[0])}</li>`).join("")}</ol>`) + sec("2", "Rubric · Rúbrica", "0 = not yet · 5 = excellent", RUBRIC()) + sec("3", "Notes · Notas", "", lines(5)), `Speaking ${lv} exam`];
    }
  }));

  /* =================================================================== SPECIAL LESSONS */
  const MD = () => (window.MINI && MINI.data) || [];
  function miQs(set) {
    return (set.q || []).map(q => set.kind === "mc" ? { k: "mc", q: strip(q[0]), o: q[1], a: q[2] } : set.kind === "build" ? { k: "build", tiles: q[0], a: q[1] } : { k: "type", q: strip(q[0]), a: q[1] });
  }
  add("MINI", {
    name: "Special lessons", short: "⭐ Special lessons", group: "🌱 Beginners and special lessons · Principiantes y lecciones especiales", types: ["ws", "lp", "ue", "xp", "bk"],
    units: () => MD().map(m => ({ id: "MINI|" + m.id, title: `${m.em || "⭐"} ${m.title}`, gr: { t: `${m.level} · ${m.es}` } })),
    desc: { ws: "The full bilingual lesson with all the rules.", bk: "The full bilingual lesson with all the rules.", lp: "60-minute lesson plan.", ue: "Test mixing questions from the 5 practice sets.", xp: "The 5 practice sets on paper, with answer key." },
    gen(type, ids) {
      const L2 = ids.map(id => MD().find(m => "MINI|" + m.id === id)).filter(Boolean);
      const lesson = m => headT(`${m.level} · ${m.title}`, m.es) + `<p>${m.intro ? m.intro[0] : ""}</p><p class="pd-es">${m.intro ? m.intro[1] : ""}</p>` + m.sections.map(s => `<section class="pd-sec pd-mini"><h2>${e(s.h)} · <i>${e(s.hes || "")}</i></h2>${s.body}</section>`).join("");
      if (type === "ws" || type === "bk") return [many(L2, lesson), "Special lesson"];
      if (type === "lp") return [many(L2, m => headT(`Lesson plan · ${m.title}`, `${m.level} · 60 minutes`) + sec("1", "Procedure · Procedimiento", "", lpRows([["0–10", "Warm-up", e(m.intro ? strip(m.intro[0]) : ""), "Whole class"], ...m.sections.slice(0, 6).map((s, i) => [`${10 + i * 6}–${16 + i * 6}`, s.h, "Present with the board and examples; students repeat and make their own examples.", "Teacher ↔ class"]), ["46–55", "Practice", "Practice sets 1–2 on paper (Extra practice).", "Pairs"], ["55–60", "Homework", "Assign the lesson in the dashboard (📋 Task → ⭐ Special lesson).", "Individual"]]))), "Special lesson plan"];
      if (type === "xp") return [many(L2, m => { let h = head(`${m.title}`, "Practice sets · Prácticas"), K = []; (m.sets || []).forEach(s => { const r = qList(miQs(s)); h += sec(String(s.n), `${s.t} · ${s.es}`, s.ins ? s.ins[0] + " · " + s.ins[1] : "", r.html, (s.q || []).length); K.push([s.n + ":", r.key]); if (s.write) h += sec("✍", "Writing", strip(s.write[0] || "") + " · " + strip(s.write[1] || ""), lines(6)); }); return h + keyBlock(K); }), "Special lesson practice"];
      return [many(L2, m => { const qs = shuffle((m.sets || []).filter(s => s.kind !== "build").flatMap(miQs)).slice(0, 20); const r = qList(qs); return head(`Test · ${m.title}`, m.es) + sec("1", "Questions", "Contesta todas las preguntas.", r.html, qs.length) + total(qs.length) + keyBlock([["1:", r.key]]); }), "Special lesson test"];
    }
  });

  /* =================================================================== EXTRA PRACTICE for General English (A1–C2) */
  TOOLS.xpGeneral = function (l) {
    let h = head(`${l.level} · ${l.title}`, `Extra practice · Práctica adicional · ${(l.gr && l.gr.t) || ""}`), K = [];
    const g = Object.entries(l.g || {}); const A = pick(g, 8);
    h += sec("A", "Which word is it?", "Escribe la palabra que corresponde a cada definición.", `<ol class="pd-q">${A.map(x => `<li>${e(x[1])} → <b>${e(x[0][0])}</b>____________</li>`).join("")}</ol>`, A.length); K.push(["A:", A.map((x, i) => `${i + 1}-${x[0]}`).join(" · ")]);
    const B = shuffle(l.vq || []); h += sec("B", "Complete the sentences (no word box)", "Completa sin recuadro de palabras.", `<ol class="pd-q">${B.map(v => `<li>${e(v[0]).replace(/___/g, "_______________")}</li>`).join("")}</ol>`, B.length); K.push(["B:", B.map((v, i) => `${i + 1}-${v[1]}`).join(" · ")]);
    const C = shuffle(l.gq || []); let r = qList(C.map(q => ({ k: "mc", q: q.q, o: q.o, a: q.a }))); h += sec("C", "Grammar: all the questions", "Elige la respuesta correcta.", r.html, C.length); K.push(["C:", r.key]);
    const D = pick((l.s || []).filter(s => s.split(" ").length >= 4 && s.split(" ").length <= 14), 5); h += sec("D", "Put the words in order", "Ordena las palabras (oraciones del texto).", `<ol class="pd-q">${D.map(s => `<li>${e(wordsOrder(s))}<br>___________________________________________</li>`).join("")}</ol>`, D.length); K.push(["D:", D.map((s, i) => `${i + 1}-${s}`).join(" · ")]);
    h += sec("E", "Speaking and writing", "", `<ol class="pd-q"><li>${e(l.w || "What is the text about?")}</li><li>Tell a partner about “${e(l.topic || l.title)}” in your life (1 minute).</li><li>${e(l.prompt || "")}</li></ol>${lines(8)}`);
    return h + keyBlock(K);
  };
  /* =================================================================== EXTRA PRACTICE for B1 Preliminary / B2 First */
  TOOLS.xpExam = function (lv, list) {
    const X = (window.BOOK && BOOK.examExtra) || {}, NAME = lv === "PET" ? "B1 Preliminary (PET)" : "B2 First (FCE)";
    return list.map(t => {
      let h = head(`${NAME} · Extra practice · Test ${t.n}`, `${t.theme} · Phrasal verbs, expressions and ${lv === "FCE" ? "key word transformations" : "linking words"}`), K = [];
      const pv = pick((lv === "PET" ? X.PET_PV : X.FCE_PV2) || [], 10);
      h += sec("A", "Phrasal verbs", "Complete each sentence with a phrasal verb from the box in the correct form.", bank(pv.map(p => p[0])) + `<ol class="pd-q">${pv.map(p => `<li>${e(p[3]).replace(/\*\*(.+?)\*\*/g, "_______________")}</li>`).join("")}</ol>`, pv.length); K.push(["A:", pv.map((p, i) => `${i + 1}-${(/\*\*(.+?)\*\*/.exec(p[3]) || [, p[0]])[1]}`).join(" · ")]);
      const ex = pick((lv === "PET" ? X.PET_EX : X.FCE_COL) || [], 10); let m = match(ex.map(c => [c[0], c[1]])); h += sec("B", lv === "PET" ? "Expressions" : "Collocations", "Match the expressions (1–10) with the meanings (a–j).", m.html, 10); K.push(["B:", m.key]);
      const tr = pick(pv.concat(ex).filter(p => p[4]), 4); h += sec("C", "Translate into English", "Traduce al inglés usando la expresión.", `<ol class="pd-q">${tr.map(p => `<li>${e(p[4])} <span class="pd-small">(${e(p[0])})</span><br>_________________________________________</li>`).join("")}</ol>`, tr.length); K.push(["C:", tr.map((p, i) => `${i + 1}-${p[3].replace(/\*\*/g, "")}`).join(" · ")]);
      if (lv === "FCE" && X.FCE_KWT && X.FCE_KWT.length) { const k = pick(X.FCE_KWT, 6).map(r => { const p = String(r[1]).split("→"); const word = (/\*\*(.+?)\*\*/.exec(p[0]) || [, ""])[1]; const ans = (/\*\*(.+?)\*\*/.exec(p[1] || "") || [, ""])[1]; return [p[0].replace(/\*\*(.+?)\*\*/, "").trim(), word, (p[1] || "").replace(/\*\*(.+?)\*\*/, "_______________________").trim(), ans]; }); h += sec("D", "Key word transformations", "Use the word given. Do not change it. Use 2–5 words.", `<ol class="pd-q">${k.map(r => `<li>${e(r[0])}<br><b>${e(r[1])}</b><br>${e(r[2])}</li>`).join("")}</ol>`, 12); K.push(["D:", k.map((r, i) => `${i + 1}-${r[3]}`).join(" · ")]); }
      else if (X.PET_LK) { h += sec("D", "Linking words", "Write one sentence about the topic of this test with each group. · Escribe una oración con cada grupo.", tbl(["Function", "Linking words", "Your sentence"], X.PET_LK.map(r => [`<b>${e(r[0])}</b><br><span class="pd-es">${e(r[1])}</span>`, (r[2] || []).map(x => e(x[0])).join("<br>"), ""]))); }
      h += sec("E", "Speaking Part 4 practice", "Discuss with a partner for 4 minutes.", `<ol class="pd-q">${(t.s4 || []).map(q => `<li>${e(q)}</li>`).join("")}</ol>`);
      return h + keyBlock(K);
    }).join(BR);
  };

  TOOLS.H = { e, L, shuffle, pick, head, headT, sec, keyBlock, lines, tbl, bank, total, match, blank, scramble, wordsOrder, qList, add, lpRows, many, strip, BR, LV };
  TOOLS.moreReady = () => { addWork(); if (TOOLS.lexReady) TOOLS.lexReady(); return reg; };
  const css = document.createElement("style");
  css.textContent = `.tl-grp{margin:8px 0 2px;font-weight:700;font-size:.9rem}.tl-grp:first-child{margin-top:0}.pd-mini table{width:100%;border-collapse:collapse;font:13px Arial,sans-serif}.pd-mini td,.pd-mini th{border:1px solid #bbb;padding:5px 7px;text-align:left}.pd-mini button{display:none}`;
  document.head.appendChild(css);
})();
