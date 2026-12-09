/* Teacher Dario · Grammar course A1–C2. Engine: view, lessons, 12-tense conjugation, 10 practice sets per topic, saving, tasks. */
(function () {
  const LV = ["A1", "A2", "B1", "B2", "C1", "C2"];
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const hasS = () => typeof S !== "undefined" && S;
  const doSave = () => { try { if (window.save) window.save(); else if (typeof save === "function") save(); } catch (e) { } };
  const norm = s => String(s || "").toLowerCase().replace(/[’‘`]/g, "'").replace(/\s+/g, " ").replace(/\s*([?.!,])\s*/g, "$1").replace(/[.!]+$/, "").trim();
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = (a, n) => shuffle(a).slice(0, n);
  const say = t => { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = "en-US"; u.rate = .9; const v = speechSynthesis.getVoices().find(x => /^en(-|_)US/i.test(x.lang)); if (v) u.voice = v; speechSynthesis.speak(u); } catch (e) { } };
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const TOP = window.GR_TOPICS = window.GR_TOPICS || [];

  /* ================= conjugation engine ================= */
  const PR = ["I", "you", "he", "she", "it", "we", "they"];
  const PR_ES = { I: "yo", you: "tú / usted / ustedes", he: "él", she: "ella", it: "eso (cosa/animal)", we: "nosotros", they: "ellos / ellas" };
  const third = p => p === "he" || p === "she" || p === "it";
  const VB = {}; // base: [past, participle, object]
  "work,worked,worked,in an office|play,played,played,soccer|study,studied,studied,English|watch,watched,watched,TV|live,lived,lived,in Mexico|cook,cooked,cooked,dinner|go,went,gone,to school|eat,ate,eaten,tacos|have,had,had,breakfast|make,made,made,a cake|write,wrote,written,an email|read,read,read,a book|see,saw,seen,a movie|take,took,taken,the bus|drink,drank,drunk,water|swim,swam,swum,in the pool|run,ran,run,in the park|do,did,done,homework|get,got,got,up early|buy,bought,bought,bread|come,came,come,home late|sleep,slept,slept,eight hours|speak,spoke,spoken,English|drive,drove,driven,to work|visit,visited,visited,my grandparents|clean,cleaned,cleaned,the house|dance,danced,danced,salsa|wash,washed,washed,the dishes|listen,listened,listened,to music|walk,walked,walked,to school|teach,taught,taught,math|learn,learned,learned,French|fix,fixed,fixed,the car|wait,waited,waited,for the bus|travel,traveled,traveled,by train|stop,stopped,stopped,at the store"
    .split("|").forEach(x => { const [b, p, pp, o] = x.split(","); VB[b] = [p, pp, o]; });
  const VERBS = Object.keys(VB);
  function s3(v) { if (v === "have") return "has"; if (/(s|sh|ch|x|z|o)$/.test(v)) return v + "es"; if (/[^aeiou]y$/.test(v)) return v.slice(0, -1) + "ies"; return v + "s"; }
  function ing(v) { if (v === "be") return "being"; if (/ie$/.test(v)) return v.slice(0, -2) + "ying"; if (/[^e]e$/.test(v) && v !== "see") return v.slice(0, -1) + "ing"; if (/^(swim|run|stop|get|put|sit|cut|shop|plan|begin)$/.test(v)) return v + v.slice(-1) + "ing"; return v + "ing"; }
  const BE = { I: "am", you: "are", he: "is", she: "is", it: "is", we: "are", they: "are" };
  const BEN = { I: "'m not", you: "aren't", he: "isn't", she: "isn't", it: "isn't", we: "aren't", they: "aren't" };
  const WAS = p => (p === "you" || p === "we" || p === "they") ? "were" : "was";
  const HAVE = p => third(p) ? "has" : "have";
  /* each tense: pos, neg (short form), negFull, q, short yes/no */
  const TENSES = {
    ps: { n: "Present simple", es: "Presente simple", f: v => ({ pos: p => third(p) ? s3(v) : v, neg: p => (third(p) ? "doesn't " : "don't ") + v, negF: p => (third(p) ? "does not " : "do not ") + v, q: p => [third(p) ? "Does" : "Do", p, v], sh: p => [third(p) ? "does" : "do", third(p) ? "doesn't" : "don't"] }), struct: ["+ subject + verb (+ -s/-es with he/she/it)", "− subject + don't/doesn't + verb", "? Do/Does + subject + verb?"] },
    pc: { n: "Present continuous", es: "Presente continuo", f: v => ({ pos: p => BE[p] + " " + ing(v), neg: p => (p === "I" ? "'m not" : BEN[p]) + " " + ing(v), negF: p => BE[p] + " not " + ing(v), q: p => [cap(BE[p]), p, ing(v)], sh: p => [BE[p], p === "I" ? "'m not" : BEN[p]] }), struct: ["+ subject + am/is/are + verb-ing", "− subject + am not/isn't/aren't + verb-ing", "? Am/Is/Are + subject + verb-ing?"] },
    pp: { n: "Present perfect", es: "Presente perfecto", f: v => ({ pos: p => HAVE(p) + " " + VB[v][1], neg: p => HAVE(p) + "n't " + VB[v][1], negF: p => HAVE(p) + " not " + VB[v][1], q: p => [cap(HAVE(p)), p, VB[v][1]], sh: p => [HAVE(p), HAVE(p) + "n't"] }), struct: ["+ subject + have/has + past participle", "− subject + haven't/hasn't + past participle", "? Have/Has + subject + past participle?"] },
    ppc: { n: "Present perfect continuous", es: "Presente perfecto continuo", f: v => ({ pos: p => HAVE(p) + " been " + ing(v), neg: p => HAVE(p) + "n't been " + ing(v), negF: p => HAVE(p) + " not been " + ing(v), q: p => [cap(HAVE(p)), p, "been " + ing(v)], sh: p => [HAVE(p), HAVE(p) + "n't"] }), struct: ["+ subject + have/has been + verb-ing", "− subject + haven't/hasn't been + verb-ing", "? Have/Has + subject + been + verb-ing?"] },
    pas: { n: "Past simple", es: "Pasado simple", f: v => ({ pos: p => VB[v][0], neg: p => "didn't " + v, negF: p => "did not " + v, q: p => ["Did", p, v], sh: p => ["did", "didn't"] }), struct: ["+ subject + verb-ed / irregular past", "− subject + didn't + verb", "? Did + subject + verb?"] },
    pac: { n: "Past continuous", es: "Pasado continuo", f: v => ({ pos: p => WAS(p) + " " + ing(v), neg: p => WAS(p) + "n't " + ing(v), negF: p => WAS(p) + " not " + ing(v), q: p => [cap(WAS(p)), p, ing(v)], sh: p => [WAS(p), WAS(p) + "n't"] }), struct: ["+ subject + was/were + verb-ing", "− subject + wasn't/weren't + verb-ing", "? Was/Were + subject + verb-ing?"] },
    pap: { n: "Past perfect", es: "Pasado perfecto", f: v => ({ pos: p => "had " + VB[v][1], neg: p => "hadn't " + VB[v][1], negF: p => "had not " + VB[v][1], q: p => ["Had", p, VB[v][1]], sh: p => ["had", "hadn't"] }), struct: ["+ subject + had + past participle", "− subject + hadn't + past participle", "? Had + subject + past participle?"] },
    papc: { n: "Past perfect continuous", es: "Pasado perfecto continuo", f: v => ({ pos: p => "had been " + ing(v), neg: p => "hadn't been " + ing(v), negF: p => "had not been " + ing(v), q: p => ["Had", p, "been " + ing(v)], sh: p => ["had", "hadn't"] }), struct: ["+ subject + had been + verb-ing", "− subject + hadn't been + verb-ing", "? Had + subject + been + verb-ing?"] },
    fs: { n: "Future simple (will)", es: "Futuro simple (will)", f: v => ({ pos: p => "will " + v, neg: p => "won't " + v, negF: p => "will not " + v, q: p => ["Will", p, v], sh: p => ["will", "won't"] }), struct: ["+ subject + will + verb", "− subject + won't + verb", "? Will + subject + verb?"] },
    gt: { n: "Future with going to", es: "Futuro con going to", f: v => ({ pos: p => BE[p] + " going to " + v, neg: p => (p === "I" ? "'m not" : BEN[p]) + " going to " + v, negF: p => BE[p] + " not going to " + v, q: p => [cap(BE[p]), p, "going to " + v], sh: p => [BE[p], p === "I" ? "'m not" : BEN[p]] }), struct: ["+ subject + am/is/are going to + verb", "− subject + am not/isn't/aren't going to + verb", "? Am/Is/Are + subject + going to + verb?"] },
    fc: { n: "Future continuous", es: "Futuro continuo", f: v => ({ pos: p => "will be " + ing(v), neg: p => "won't be " + ing(v), negF: p => "will not be " + ing(v), q: p => ["Will", p, "be " + ing(v)], sh: p => ["will", "won't"] }), struct: ["+ subject + will be + verb-ing", "− subject + won't be + verb-ing", "? Will + subject + be + verb-ing?"] },
    fp: { n: "Future perfect", es: "Futuro perfecto", f: v => ({ pos: p => "will have " + VB[v][1], neg: p => "won't have " + VB[v][1], negF: p => "will not have " + VB[v][1], q: p => ["Will", p, "have " + VB[v][1]], sh: p => ["will", "won't"] }), struct: ["+ subject + will have + past participle", "− subject + won't have + past participle", "? Will + subject + have + past participle?"] },
    fpc: { n: "Future perfect continuous", es: "Futuro perfecto continuo", f: v => ({ pos: p => "will have been " + ing(v), neg: p => "won't have been " + ing(v), negF: p => "will not have been " + ing(v), q: p => ["Will", p, "have been " + ing(v)], sh: p => ["will", "won't"] }), struct: ["+ subject + will have been + verb-ing", "− subject + won't have been + verb-ing", "? Will + subject + have been + verb-ing?"] }
  };
  const subj = p => p === "I" ? "I" : p;
  const contr = (p, phrase) => { // also accept contractions like I'm, he's, I've, I'll
    const alts = [subj(p) + " " + phrase];
    if (/^am /.test(phrase)) alts.push("I'm " + phrase.slice(3)); if (/^is /.test(phrase)) alts.push(p + "'s " + phrase.slice(3)); if (/^are /.test(phrase)) alts.push(p + "'re " + phrase.slice(4));
    if (/^have /.test(phrase)) alts.push(p + "'ve " + phrase.slice(5)); if (/^has /.test(phrase)) alts.push(p + "'s " + phrase.slice(4)); if (/^will /.test(phrase)) alts.push(p + "'ll " + phrase.slice(5)); if (/^had /.test(phrase)) alts.push(p + "'d " + phrase.slice(4));
    if (/^'m not/.test(phrase)) { alts.length = 0; alts.push("I'm not" + phrase.slice(6), "I am not" + phrase.slice(6)); }
    return alts;
  };
  function conj(t, v, p, form) { const F = TENSES[t].f(v); if (form === "pos") return subj(p) + " " + F.pos(p); if (form === "neg") return subj(p) + (F.neg(p).startsWith("'") ? "" : " ") + F.neg(p); const q = F.q(p); return q[0] + " " + (q[1] === "I" ? "I" : q[1]) + " " + q[2]; }
  function conjAlts(t, v, p, form) { const F = TENSES[t].f(v); if (form === "pos") return contr(p, F.pos(p)); if (form === "neg") { const a = [conj(t, v, p, "neg")]; a.push(...contr(p, F.negF(p))); if (F.neg(p).startsWith("'")) a.push("I am not " + F.neg(p).replace(/^'m not /, "")); return a; } return [conj(t, v, p, "q")]; }

  /* ================= practice generators ================= */
  const SETS = [
    ["Choose the answer", "Elige la respuesta"], ["Write the answer", "Escribe la respuesta"], ["Positive, negative, question", "Afirmativa, negativa, pregunta"], ["All the pronouns", "Todos los pronombres"], ["Word order", "Orden de palabras"],
    ["Right or wrong?", "¿Correcto o incorrecto?"], ["Listen and choose", "Escucha y elige"], ["Find and fix the mistake", "Encuentra y corrige el error"], ["Mixed practice", "Práctica mixta"], ["Final test", "Examen final"]];
  const fix = x => x.replace(/ ('m|'s|'re|'ve|'ll|'d)\b/g, "$1");
  const fill = (it, w) => fix(it.s.replace("___", w));
  const full = it => fill(it, it.a[0]);
  const clean = x => x.replace(/\s*\([^)]*\)/g, "").replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]\uFE0F?/gu, "").replace(/\s+([.?!,])/g, "$1").replace(/\s+/g, " ").trim();
  const bankOf = T => (T.bank || []).map(b => ({ s: b[0], a: Array.isArray(b[1]) ? b[1] : [b[1]], d: b[2] || [], x: b[3] || "" }));
  function qMC(it) { const o = shuffle([it.a[0], ...it.d.slice(0, 3)]); return { k: "mc", q: it.s, o, a: o.indexOf(it.a[0]), x: it.x }; }
  function qType(it) { return { k: "type", q: it.s, a: it.a, x: it.x, hint: shuffle([it.a[0], ...it.d.slice(0, 2)]) }; }
  function qTF(it) { const right = Math.random() < .5 || !it.d.length; const w = right ? it.a[0] : it.d[0]; return { k: "mc", q: "“" + fill(it, w) + "”", o: ["✅ Correct · Correcto", "❌ Wrong · Incorrecto"], a: right ? 0 : 1, x: (right ? "" : "Correct: " + full(it) + ". ") + it.x }; }
  function qListen(it) { const ok = clean(full(it)); const opts = shuffle([ok, ...it.d.slice(0, 2).map(d => clean(fill(it, d)))].filter((x, i, a) => a.indexOf(x) === i)); return { k: "mc", listen: ok, q: "🔊 Listen and choose the sentence you hear. · Escucha y elige.", o: opts, a: opts.indexOf(ok), x: it.x }; }
  function qFix(it) { if (!it.d.length) return qMC(it); const wrong = fix(it.s.replace("___", "[" + it.d[0] + "]")); const o = shuffle([it.a[0], ...it.d.slice(1, 3), it.d[0]].filter((x, i, a) => a.indexOf(x) === i)).slice(0, 4); if (!o.includes(it.a[0])) o[0] = it.a[0]; return { k: "mc", q: "Fix the word in [brackets]: " + wrong, o, a: o.indexOf(it.a[0]), x: "Correct: " + full(it) + ". " + it.x }; }
  function qSent(it) { const opts = shuffle([full(it), ...it.d.slice(0, 2).map(d => fill(it, d))]); return { k: "mc", q: "Choose the correct sentence. · Elige la oración correcta.", o: opts, a: opts.indexOf(full(it)), x: it.x }; }
  function qBuild(it) { const f = clean(full(it)); const words = f.split(" "); let tiles = words; if (words.length > 9) { tiles = []; const n = Math.ceil(words.length / 8); for (let i = 0; i < words.length; i += n) tiles.push(words.slice(i, i + n).join(" ")); } return { k: "build", tiles, a: [f], x: it.x }; }
  function qDrop(it) { return { k: "drop", q: it.s, o: shuffle([it.a[0], ...it.d.slice(0, 3)]), a: it.a, x: it.x }; }
  const FORMN = { pos: "positive (+)", neg: "negative (−)", q: "question (?)" };
  function qTense(t, kind) {
    const v = pick(VERBS, 1)[0], p = pick(PR.filter(x => x !== "it"), 1)[0], form = pick(["pos", "neg", "q"], 1)[0], o = VB[v][2];
    const ans = conjAlts(t, v, p, form).map(a => a + " " + o + (form === "q" ? "?" : "."));
    if (kind === "form") return { k: "type", q: `${TENSES[t].n}, ${FORMN[form]}: (${p} / ${v} / ${o})`, a: ans, x: TENSES[t].struct[form === "pos" ? 0 : form === "neg" ? 1 : 2], wide: 1 };
    const others = Object.keys(TENSES).filter(x => x !== t && x !== "gt"); const wrongT = pick(others, 2);
    const right = conj(t, v, p, form) + " " + o + (form === "q" ? "?" : ".");
    const opts = shuffle([right, ...wrongT.map(w => conj(w, v, p, form) + " " + o + (form === "q" ? "?" : "."))]);
    return { k: "mc", q: `Choose the ${TENSES[t].n.toLowerCase()} (${FORMN[form]}): ${p} / ${v}`, o: opts, a: opts.indexOf(right), x: TENSES[t].struct[form === "pos" ? 0 : form === "neg" ? 1 : 2] };
  }
  function qPron(t) { const v = pick(VERBS, 1)[0], p = pick(PR.filter(x => x !== "it"), 1)[0], form = pick(["pos", "neg", "q"], 1)[0];
    const sent = conjAlts(t, v, p, form); const lab = { pos: "➕", neg: "➖", q: "❓" }[form];
    const verbOnly = sent.map(x => x.replace(new RegExp("^" + (p === "I" ? "I" : p) + "('| )?", "i"), m => m.endsWith("'") ? "'" : "")).filter(x => x !== sent[0]);
    const ans = form === "q" ? sent.map(x => x + "?").concat(sent) : sent.concat(verbOnly);
    return { k: "type", q: `${lab} ${TENSES[t].n}: ${p} + ${v} → ${form === "q" ? "write the question · escribe la pregunta" : "write the verb · escribe el verbo"}`, a: ans, x: "→ " + sent[0] + (form === "q" ? "?" : "") + " · " + TENSES[t].struct[form === "pos" ? 0 : form === "neg" ? 1 : 2] };
  }
  function makeSet(T, n) {
    const B = bankOf(T), tn = T.tense; const N = n === 10 ? 15 : 10;
    const take = k => { const pool = shuffle(B); const out = []; while (out.length < k && pool.length) out.push(pool.shift()); while (out.length < k && B.length) out.push(B[Math.floor(Math.random() * B.length)]); return out; };
    const mix = (k, fns) => take(k).map((it, i) => fns[i % fns.length](it));
    switch (n) {
      case 1: return take(N).map(qMC);
      case 2: return take(N).map(qType);
      case 3: return tn ? Array.from({ length: N }, () => qTense(tn, "form")) : take(N).map(qDrop);
      case 4: return tn ? Array.from({ length: N }, () => qPron(tn)) : take(N).map(qSent);
      case 5: return take(Math.min(8, N)).map(qBuild);
      case 6: return take(N).map(qTF);
      case 7: return take(N).map(qListen);
      case 8: return take(N).map(qFix);
      case 9: { const a = mix(N, [qMC, qType, qTF, qFix, qSent]); if (tn) { a[3] = qTense(tn, "mc"); a[7] = qTense(tn, "form"); } return shuffle(a); }
      default: { const a = mix(N, [qMC, qType, qFix, qSent, qTF, qBuild]); if (tn) { a[2] = qTense(tn, "form"); a[6] = qPron(tn); a[10] = qTense(tn, "mc"); } return shuffle(a); }
    }
  }

  /* ================= lesson rendering ================= */
  const BI = (en, es) => `<div class="gr-bi"><div>${en}</div><div class="es gr-es">🇲🇽 ${es}</div></div>`;
  const TB = (head, rows, es) => `<div class="gr-tw"><table class="gr-t"><thead><tr>${head.map(h => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td${es && es.includes(i) ? ' class="es"' : ""}>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  const SAY = t => `<button type="button" class="gr-say" data-say="${esc(String(t).replace(/<[^>]+>/g, ""))}" aria-label="Listen">🔊</button>`;
  function tenseTables(t, verb) {
    const T = TENSES[t], v = verb || "work";
    const row = form => PR.map(p => { const s = conj(t, v, p, form) + (form === "q" ? "?" : "."); return [`<b>${p}</b> <small class="es">${PR_ES[p]}</small>`, s.replace(/^(\w+)/, m => form === "q" ? `<b>${m}</b>` : m), SAY(s)]; });
    const sh = PR.map(p => { const [y, n] = T.f(v).sh(p); const q = conj(t, v, p, "q"); return [q + "?", "Yes, " + (p === "I" ? "I" : p) + " " + y + ".", "No, " + (p === "I" ? "I" : p) + (n.startsWith("'") ? "" : " ") + n + "."]; });
    return `<div class="gr-forms"><div class="gr-form"><h4>➕ Positive · Afirmativa <small>${esc(T.struct[0].slice(2))}</small></h4>${TB(["Pronoun", "Sentence", ""], row("pos"))}</div>
      <div class="gr-form"><h4>➖ Negative · Negativa <small>${esc(T.struct[1].slice(2))}</small></h4>${TB(["Pronoun", "Sentence", ""], row("neg"))}</div>
      <div class="gr-form"><h4>❓ Question · Pregunta <small>${esc(T.struct[2].slice(2))}</small></h4>${TB(["Pronoun", "Question", ""], row("q"))}</div>
      <div class="gr-form"><h4>💬 Short answers · Respuestas cortas</h4>${TB(["Question", "Yes", "No"], sh)}</div></div>`;
  }
  function customForms(F) {
    const blk = (k, h) => F[k] ? `<div class="gr-form"><h4>${h}${F.st && F.st[k] ? ` <small>${esc(F.st[k])}</small>` : ""}</h4>${TB(["Pronoun", F.col || "Form", "Example", ""], F[k].map(r => [`<b>${r[0]}</b>${PR_ES[r[0]] ? ` <small class="es">${PR_ES[r[0]]}</small>` : ""}`, r[1], r[2], SAY(r[2])]))}</div>` : "";
    return `<div class="gr-forms">${blk("pos", "➕ Positive · Afirmativa")}${blk("neg", "➖ Negative · Negativa")}${blk("q", "❓ Question · Pregunta")}${F.sh ? `<div class="gr-form"><h4>💬 Short answers · Respuestas cortas</h4>${TB(["Question", "Yes", "No"], F.sh)}</div>` : ""}</div>`;
  }
  function lessonHtml(T) {
    const c = T.concept || ["", ""];
    let h = `<div class="gr-card"><div class="gr-lvtag" style="background:var(--${T.lv.toLowerCase()},#2f5bea)${T.lv === "A1" ? ";color:#062e15" : ""}">${T.lv}</div><h1>${T.em || "📐"} ${esc(T.t)}</h1><p class="gr-sub es">${esc(T.es)}</p>${BI(c[0], c[1])}${T.tense ? `<p class="gr-sub">Tense · Tiempo: <b>${esc(TENSES[T.tense].n)}</b> · <span class="es">${esc(TENSES[T.tense].es)}</span></p>` : ""}</div>`;
    if (T.use) h += `<div class="gr-card"><h2>🎯 When do we use it? · ¿Cuándo se usa?</h2>${T.use.map(u => BI("• " + u[0], u[1])).join("")}</div>`;
    if (T.tense || T.forms || T.struct) h += `<div class="gr-card"><h2>🧱 Structure · Estructura</h2>${T.struct ? T.struct.map(s => `<div class="gr-formula">${s}</div>`).join("") : T.tense ? TENSES[T.tense].struct.map(s => `<div class="gr-formula">${esc(s)}</div>`).join("") : ""}${T.tense ? tenseTables(T.tense, T.verb) : ""}${T.forms ? customForms(T.forms) : ""}</div>`;
    if (T.rules) h += `<div class="gr-card"><h2>📏 Rules · Reglas</h2>${T.rules.map(r => BI(r[0], r[1])).join("")}${T.table ? TB(T.table[0], T.table.slice(1)) : ""}</div>`;
    if (T.time) h += `<div class="gr-card"><h2>⏰ Time words · Palabras clave</h2><div class="gr-chips">${T.time.map(w => `<span>${esc(w)}</span>`).join("")}</div></div>`;
    if (T.ex) h += `<div class="gr-card"><h2>💡 Examples · Ejemplos</h2><ul class="gr-ex">${T.ex.map(x => `<li><span>${x[0]}</span><em class="es">${x[1] || ""}</em>${SAY(x[0])}</li>`).join("")}</ul></div>`;
    if (T.mist) h += `<div class="gr-card"><h2>⚠️ Common mistakes · Errores comunes</h2>${TB(["❌ Wrong", "✅ Right", "Why · Por qué"], T.mist.map(m => [`<s>${esc(m[0])}</s>`, `<b>${esc(m[1])}</b>`, esc(m[2] || "")]), [2])}</div>`;
    if (T.tip) h += `<div class="gr-tip">💡 <b>${T.tip[0]}</b><br><span class="es">${T.tip[1]}</span></div>`;
    h += `<div class="gr-card"><h2>✏️ 10 practice sets · 10 prácticas</h2><p class="gr-sub">New questions every time you try. · Preguntas nuevas cada vez. Tap any word to translate it. · Toca cualquier palabra para traducirla.</p><div class="gr-sets">${SETS.map((s, i) => { const r = rec(T.id)[i + 1]; return `<button type="button" class="gr-set ${r ? "done" : ""}" data-gr="tab" data-v="${i + 1}"><b>${i + 1}. ${s[0]}</b><small class="es">${s[1]}</small><span>${r ? `✅ best ${r.best}%` : "Start · Empezar →"}</span></button>`; }).join("")}</div></div>`;
    return h;
  }

  /* ================= state ================= */
  const st = () => { if (!hasS()) return null; S.gram = S.gram || {}; return S.gram; };
  const rec = id => { const g = st(); return (g && g[id] && g[id].r) || {}; };
  const cls = p => p >= 80 ? "good" : p >= 60 ? "ok" : "low";
  const topic = id => TOP.find(t => t.id === id);
  function setAct(l) { window.TD_ACT = l ? { v: "grammar", l } : null; try { window.TRACK && TRACK.bump(); } catch (e) { } }

  /* ================= overlay (lesson + practice) ================= */
  let T = null, tab = 0, preview = false, root = null, CUR = null;
  function open(id, n, opt) {
    T = topic(id); if (!T) return; preview = !!(opt && opt.preview) || !!window.TD_TEACHER; tab = +(n || 0);
    root = document.getElementById("gr"); if (!root) { root = document.createElement("div"); root.id = "gr"; root.setAttribute("role", "dialog"); document.body.appendChild(root); root.addEventListener("click", onClick); }
    document.body.style.overflow = "hidden"; draw();
  }
  function close() { if (root) root.remove(); root = null; document.body.style.overflow = ""; if (window.__prevPop) { window.__prevPop = false; const pp = document.getElementById("pop"); if (pp) pp.hidden = false; } setAct(null); if (curView() === "grammar") drawView(); }
  const curView = () => (location.hash.slice(1) || "");
  function draw() {
    const R = rec(T.id);
    root.innerHTML = `<div class="gr-in"><div class="gr-top"><button class="gr-btn g" type="button" data-gr="close">← Grammar</button><b>${T.em || "📐"} ${esc(T.t)}</b><span class="gr-lvtag">${T.lv}</span></div>
      <div class="gr-tabs"><button type="button" data-gr="tab" data-v="0" aria-pressed="${tab === 0}">📖 Lesson</button>${SETS.map((s, i) => `<button type="button" data-gr="tab" data-v="${i + 1}" aria-pressed="${tab === i + 1}" class="${R[i + 1] ? "ok" : ""}">${R[i + 1] ? "✅" : ""}${i + 1}</button>`).join("")}</div>
      <div id="gr-body">${tab === 0 ? lessonHtml(T) + (preview ? '<p class="gr-sub">👀 Teacher preview: answers are not saved.</p>' : "") : setHtml()}</div></div>`;
    root.scrollTop = 0; setAct("Grammar " + T.lv + " · " + T.t + (tab ? " · Practice " + tab : ""));
    if (tab) wire();
  }
  function setHtml() {
    const n = tab, qs = makeSet(T, n); CUR = { n, qs, picked: qs.map(() => []) };
    const head = `<div class="gr-card"><h2>${n}. ${SETS[n - 1][0]} <small class="es gr-sub">· ${SETS[n - 1][1]}</small></h2><p class="gr-sub">${esc(T.t)} · ${T.lv}. ${qs.length} questions. Tap any word to translate it. · Toca una palabra para traducirla.</p></div>`;
    const body = qs.map((q, i) => {
      const num = `<span class="gr-n">${i + 1}</span>`;
      const qt = q.q ? esc(q.q).replace(/___/g, "<u>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</u>").replace(/\[([^\]]+)\]/g, '<mark>$1</mark>') : "";
      if (q.k === "mc") return `<div class="gr-q" data-i="${i}"><div class="gr-qt">${num}${qt}${q.listen ? ` <button type="button" class="gr-btn sm" data-say="${esc(q.listen)}">🔊 Play</button>` : ""}</div><div class="gr-op">${q.o.map((o, j) => `<label><input type="radio" name="q${i}" value="${j}">${esc(o)}</label>`).join("")}</div><div class="gr-fb" hidden></div></div>`;
      if (q.k === "type") return `<div class="gr-q" data-i="${i}"><div class="gr-qt">${num}${qt}</div>${q.hint ? `<div class="gr-hint">Choose from · Elige de: ${q.hint.map(h => `<span>${esc(h)}</span>`).join(" ")}</div>` : ""}<input class="gr-inp ${q.wide ? "wide" : ""}" name="q${i}" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="Type your answer · Escribe"><div class="gr-fb" hidden></div></div>`;
      if (q.k === "drop") return `<div class="gr-q" data-i="${i}"><div class="gr-qt">${num}${esc(q.q).replace("___", `<select name="q${i}"><option value="">…</option>${q.o.map(o => `<option>${esc(o)}</option>`).join("")}</select>`)}</div><div class="gr-fb" hidden></div></div>`;
      return `<div class="gr-q" data-i="${i}"><div class="gr-qt">${num}Put the words in order · Ordena las palabras</div><div class="gr-line" data-line="${i}"></div><div class="gr-chipsb" data-chips="${i}"></div><div class="gr-fb" hidden></div></div>`;
    }).join("");
    return head + `<div id="gr-qs">${body}</div><button class="gr-btn big" type="button" data-gr="check" id="gr-go">Check my answers · Revisar</button><div id="gr-res"></div>`;
  }
  function wire() {
    if (!CUR) return; CUR.order = CUR.order || CUR.qs.map(q => q.k === "build" ? shuffle(q.tiles.map((_, i) => i)) : null);
    CUR.qs.forEach((q, i) => { if (q.k !== "build") return; const line = root.querySelector(`[data-line="${i}"]`), ch = root.querySelector(`[data-chips="${i}"]`); if (!line) return;
      line.innerHTML = CUR.picked[i].map((k, p) => `<button type="button" data-gr="un" data-i="${i}" data-p="${p}">${esc(q.tiles[k])}</button>`).join("");
      ch.innerHTML = CUR.order[i].filter(k => !CUR.picked[i].includes(k)).map(k => `<button type="button" data-gr="pick" data-i="${i}" data-k="${k}">${esc(q.tiles[k])}</button>`).join(""); });
  }
  function check() {
    const box = root.querySelector("#gr-qs"); let score = 0, empty = 0; const res = [];
    CUR.qs.forEach((q, i) => { const el = box.querySelector(`[data-i="${i}"]`); let given = "", ok = false, right = "";
      if (q.k === "mc") { const r = el.querySelector("input:checked"); given = r ? q.o[+r.value] : ""; ok = !!r && +r.value === q.a; right = q.o[q.a]; }
      else if (q.k === "type") { given = el.querySelector("input").value; ok = q.a.map(norm).includes(norm(given)); right = q.a[0]; }
      else if (q.k === "drop") { given = el.querySelector("select").value; ok = q.a.map(norm).includes(norm(given)); right = q.a[0]; }
      else { given = CUR.picked[i].map(k => q.tiles[k]).join(" "); ok = q.a.map(norm).includes(norm(given)); right = q.a[0]; }
      if (!String(given).trim()) empty++; res.push({ ok, given, right }); });
    if (empty && !confirm(empty + " unanswered. Check anyway? · Faltan " + empty + ". ¿Revisar?")) return;
    const wrong = [];
    CUR.qs.forEach((q, i) => { const el = box.querySelector(`[data-i="${i}"]`), r = res[i]; el.classList.add(r.ok ? "r" : "w"); el.querySelectorAll("input,select,button").forEach(x => x.disabled = true);
      const fb = el.querySelector(".gr-fb"); fb.hidden = false; fb.innerHTML = (r.ok ? "✅ Correct! · ¡Correcto! " : "❌ Answer · Respuesta: <b>" + esc(r.right) + "</b>" + (/[.?!]$/.test(r.right) ? " " : ". ")) + esc(q.x || "");
      if (r.ok) score++; else wrong.push({ q: q.q || r.right, g: r.given, a: r.right }); });
    const total = CUR.qs.length, pct = Math.round(100 * score / total), n = CUR.n; let left = 10;
    if (!preview && st()) { const g = st(); g[T.id] = g[T.id] || { r: {} }; const prev = g[T.id].r[n];
      g[T.id].r[n] = { score, total, pct, best: Math.max(pct, prev ? prev.best : 0), tries: (prev ? prev.tries : 0) + 1, at: Date.now(), wrong: wrong.slice(0, 15) };
      left = 10 - Object.keys(g[T.id].r).length; if (!left && !g[T.id].doneAt) g[T.id].doneAt = Date.now();
      S.taskDone = S.taskDone || {}; (window.TD_TASKS || []).filter(t => t.k === "gram" && !S.taskDone[t.id]).forEach(t => { const [id, sn] = String(t.v).split("|"); if (id !== T.id) return; if (sn ? g[T.id].r[+sn] : !left) S.taskDone[t.id] = Date.now(); });
      doSave();
      try { window.TRACK && TRACK.done && TRACK.done("📐", "Grammar " + T.lv + " · " + T.t + " · Practice " + n + ": " + score + "/" + total + " (" + pct + "%)"); } catch (e) { }
      try { window.CHARMS && CHARMS.check && CHARMS.check(); } catch (e) { } }
    root.querySelector("#gr-go").remove();
    root.querySelector("#gr-res").innerHTML = `<div class="gr-res"><div class="gr-big ${cls(pct)}">${score}/${total}</div><div><b>${pct}% · ${(score / total * 10).toFixed(1)}/10</b><br><span class="gr-sub">${preview ? "Preview · not saved" : "✓ Saved · Guardado." + (left ? ` ${left} practice${left > 1 ? "s" : ""} left · Faltan ${left}.` : " 🎉 All 10 practices done! · ¡Terminaste las 10!")}</span></div>
      <div class="gr-ra"><button class="gr-btn" type="button" data-gr="tab" data-v="${n}">↻ New questions · Otra vez</button>${n < 10 ? `<button class="gr-btn g" type="button" data-gr="tab" data-v="${n + 1}">Next · Siguiente →</button>` : `<button class="gr-btn g" type="button" data-gr="tab" data-v="0">📖 Lesson</button>`}</div></div>`;
    root.querySelector("#gr-res").scrollIntoView({ behavior: "smooth", block: "center" });
  }
  function onClick(e) {
    const sb = e.target.closest("[data-say]"); if (sb) { say(sb.dataset.say); return; }
    const b = e.target.closest("[data-gr]"); if (!b) return; const a = b.dataset.gr;
    if (a === "close") close(); if (a === "tab") { tab = +b.dataset.v; CUR = null; draw(); } if (a === "check") check();
    if (a === "pick") { CUR.picked[+b.dataset.i].push(+b.dataset.k); wire(); } if (a === "un") { CUR.picked[+b.dataset.i].splice(+b.dataset.p, 1); wire(); }
  }

  /* ================= the Grammar view ================= */
  let VLV = "", VQ = "";
  function myLv() { const c = window.TD_CODES || []; const l = c.find(x => LV.includes(x)); return l || "A1"; }
  const GACC = {};
  document.addEventListener("click", e => { const sm = e.target.closest && e.target.closest(".gr-acc>summary"); if (!sm) return; const d = sm.parentElement; setTimeout(() => { GACC[d.dataset.gacc] = d.open; }, 0); });
  function drawView() {
    const sec = document.getElementById("v-grammar"); if (!sec) return; if (!VLV) VLV = myLv();
    const g = st() || {}; const q = VQ.toLowerCase();
    const list = TOP.filter(t => q ? (t.t + " " + t.es + " " + t.lv).toLowerCase().includes(q) : t.lv === VLV);
    const card = t => { const r = (g[t.id] || {}).r || {}; const n = Object.keys(r).length; const avg = n ? Math.round(Object.values(r).reduce((a, x) => a + x.best, 0) / n) : 0;
      return `<button type="button" class="gr-tc ${n === 10 ? "all" : ""}" data-gv="open" data-id="${t.id}"><span class="gr-em">${t.em || "📐"}</span><span class="gr-tt"><b>${esc(t.t)}</b><small class="es">${esc(t.es)}</small></span><span class="gr-pr">${n ? `${n}/10 · <b class="${cls(avg)}">${avg}%</b>` : '<span class="gr-sub">new</span>'}</span><i style="width:${n * 10}%"></i></button>`; };
    const cnt = l => TOP.filter(t => t.lv === l).length;
    sec.innerHTML = `<div class="gr-view"><div class="gr-head"><div><h1>📐 Grammar · Gramática</h1><p class="gr-sub gr-desc">Every grammar topic from A1 to C2: explanation in English and Spanish, all the forms, and 10 practice sets. Tap any word to translate it. · Toda la gramática de A1 a C2 con explicación en inglés y español y 10 prácticas.</p></div><input id="gr-q" type="search" placeholder="🔍 Search a topic · Busca un tema" value="${esc(VQ)}"></div>
      <div class="gr-lvs">${LV.map(l => `<button type="button" data-gv="lv" data-v="${l}" style="--lc:var(--${l.toLowerCase()})" aria-pressed="${!q && VLV === l}">${l}<small>${cnt(l) ? cnt(l) + " topics" : "soon"}</small></button>`).join("")}</div>
      ${list.length ? (q ? `<div class="gr-grid">${list.map(card).join("")}</div>` : (() => { const done = t => Object.keys(((g[t.id] || {}).r) || {}).length >= 10; const bs = []; for (let i = 0; i < list.length; i += 6) bs.push(list.slice(i, i + 6)); const first = bs.findIndex(b => b.some(t => !done(t)));
        return bs.map((b, i) => { const k = VLV + i, d = b.filter(done).length, op = GACC[k] != null ? GACC[k] : i === (first < 0 ? 0 : first); return `<details class="acc gr-acc" data-gacc="${k}" ${op ? "open" : ""}><summary>📚 Topics ${i * 6 + 1}–${i * 6 + b.length} · Temas <span class="sub">${b.map(t => t.em || "📐").join(" ")}</span><span class="sub">${d}/${b.length} ✓</span></summary><div class="acc-b"><div class="gr-grid">${b.map(card).join("")}</div></div></details>`; }).join(""); })()) : `<div class="gr-card"><p>${q ? "No topics found. · No hay temas." : `Level ${VLV} topics are coming soon. · Los temas de ${VLV} llegan pronto.`}</p></div>`}</div>`;
    const inp = sec.querySelector("#gr-q"); inp.oninput = () => { VQ = inp.value; drawView(); const i2 = document.getElementById("gr-q"); i2.focus(); i2.setSelectionRange(i2.value.length, i2.value.length); };
  }
  document.addEventListener("click", e => { const b = e.target.closest("[data-gv]"); if (!b) return; if (b.dataset.gv === "lv") { VLV = b.dataset.v; VQ = ""; drawView(); } if (b.dataset.gv === "open") open(b.dataset.id); });

  /* ================= teacher helpers ================= */
  function taskItems() { const o = []; LV.forEach(l => TOP.filter(t => t.lv === l).forEach(t => { o.push([t.id, l + " · " + t.t + " — whole topic (lesson + 10 practices)"]); SETS.forEach((s, i) => o.push([t.id + "|" + (i + 1), l + " · " + t.t + " — Practice " + (i + 1) + ": " + s[0]])); })); return o; }
  function summary(stt) { const G = (stt && stt.gram) || {}; const ids = Object.keys(G).filter(id => topic(id)); if (!ids.length) return "";
    return `<h3 style="margin-top:14px">📐 Grammar · ${ids.length} topic${ids.length > 1 ? "s" : ""} started</h3><div class="tl">${ids.map(id => { const t = topic(id), r = G[id].r || {}; const n = Object.keys(r).length, avg = n ? Math.round(Object.values(r).reduce((a, x) => a + x.best, 0) / n) : 0;
      return `<div><span>${t.lv}</span><span>${esc(t.t)}<br><small>${SETS.map((s, i) => r[i + 1] ? `P${i + 1}: ${r[i + 1].best}%` : "").filter(Boolean).join(" · ")}</small></span><span>${n}/10 · avg ${avg}%${G[id].doneAt ? " ✅" : ""}</span></div>`; }).join("")}</div>`; }

  /* ================= styles + register ================= */
  const css = document.createElement("style"); css.textContent = `
.gr-view h1{margin:0 0 4px}.gr-head{display:flex;gap:14px;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;margin-bottom:12px}.gr-head input{font:inherit;padding:10px 12px;border:1.5px solid var(--line,#e3e7ee);border-radius:10px;min-width:240px}
.gr-sub{color:var(--muted,#5d6779);margin:0}.gr-lvs{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 14px}.gr-lvs button{border:1.5px solid var(--line,#e3e7ee);background:var(--surface,#fff);border-radius:12px;padding:8px 16px;font:inherit;font-weight:800;font-size:1.05rem;cursor:pointer;display:flex;flex-direction:column;align-items:center;min-width:76px}.gr-lvs small{font-weight:500;font-size:.72rem;color:var(--muted,#5d6779)}.gr-lvs button{border-top:5px solid var(--lc,#2f5bea)}.gr-lvs button[aria-pressed=true]{background:var(--lc,#2f5bea);color:#fff;border-color:var(--lc,#2f5bea)}.gr-lvs button[data-v=A1][aria-pressed=true]{color:#062e15}.gr-lvs button[data-v=A1][aria-pressed=true] small{color:#0b4a22}.gr-lvs button[aria-pressed=true] small{color:#dfe6ff}
.gr-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:10px}.gr-tc{position:relative;overflow:hidden;display:grid;grid-template-columns:2.4rem 1fr auto;gap:10px;align-items:center;text-align:left;border:1px solid var(--line,#e3e7ee);background:var(--surface,#fff);border-radius:14px;padding:12px;font:inherit;color:inherit;cursor:pointer}.gr-tc:hover{border-color:#2f5bea}.gr-tc.all{border-color:#1f9d55}
.gr-tc i{position:absolute;left:0;bottom:0;height:4px;background:#2f5bea}.gr-em{font-size:1.7rem}.gr-tt{display:flex;flex-direction:column}.gr-tt small{color:var(--muted,#5d6779)}.gr-pr{font-size:.82rem;white-space:nowrap}
#gr{position:fixed;inset:0;z-index:55;background:var(--bg,#f5f7fb);overflow:auto;-webkit-overflow-scrolling:touch}#gr .gr-in{max-width:900px;margin:0 auto;padding:0 14px 90px}
#gr .gr-top{position:sticky;top:0;z-index:3;background:var(--bg,#f5f7fb);display:flex;gap:10px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line,#e3e7ee)}#gr .gr-top b{flex:1;font-size:1rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.gr-lvtag{display:inline-block;background:#2f5bea;color:#fff;font-weight:800;border-radius:8px;padding:2px 9px;font-size:.85rem}
#gr .gr-tabs{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0 12px;position:sticky;top:52px;z-index:2;background:var(--bg,#f5f7fb);padding-bottom:6px}#gr .gr-tabs button{border:1px solid var(--line,#e3e7ee);background:var(--surface,#fff);border-radius:999px;padding:7px 12px;font:inherit;font-weight:700;cursor:pointer;min-width:42px}#gr .gr-tabs button[aria-pressed=true]{background:#2f5bea;color:#fff;border-color:#2f5bea}#gr .gr-tabs button.ok{border-color:#9bd8b0}
#gr h1{font-size:1.6rem;margin:8px 0 2px}#gr h2{font-size:1.2rem;margin:0 0 8px}#gr h4{margin:10px 0 4px}#gr h4 small{font-weight:500;color:var(--muted,#5d6779)}
.gr-card{background:var(--surface,#fff);border:1px solid var(--line,#e3e7ee);border-radius:14px;padding:16px;margin:0 0 12px}
.gr-bi{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:6px 0}.gr-es{color:#5a4a00;background:#fff8dd;border-radius:10px;padding:7px 10px;font-size:.95rem}@media(max-width:640px){.gr-bi{grid-template-columns:1fr}}
.gr-formula{font-family:ui-monospace,Menlo,monospace;background:#eef2ff;border-radius:8px;padding:7px 10px;margin:5px 0;font-size:.95rem}
.gr-forms{display:grid;grid-template-columns:repeat(auto-fit,minmax(380px,1fr));gap:10px}@media(max-width:820px){.gr-forms{grid-template-columns:1fr}}
.gr-tw{overflow-x:auto}.gr-t{border-collapse:collapse;width:100%;font-size:.93rem;margin:4px 0}.gr-t th,.gr-t td{border:1px solid var(--line,#e3e7ee);padding:6px 8px;text-align:left;vertical-align:top}.gr-t th{background:#eef2ff;font-size:.82rem}.gr-t small{color:var(--muted,#5d6779)}
.gr-say{border:0;background:#eef2ff;border-radius:8px;cursor:pointer;padding:2px 7px}.gr-ex{list-style:none;padding:0;margin:0}.gr-ex li{display:flex;flex-wrap:wrap;gap:4px 10px;align-items:center;padding:7px 0;border-bottom:1px dashed var(--line,#e3e7ee)}.gr-ex em{color:var(--muted,#5d6779);font-size:.9rem}.gr-ex .gr-say{margin-left:auto}
.gr-chips{display:flex;flex-wrap:wrap;gap:6px}.gr-chips span{background:#eef2ff;border-radius:999px;padding:4px 10px}
.gr-tip{background:#eaf7ff;border-left:4px solid #2f8fea;border-radius:0 10px 10px 0;padding:10px 12px;margin:0 0 12px}
.gr-sets{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:8px}.gr-set{display:flex;flex-direction:column;gap:2px;text-align:left;border:1px solid var(--line,#e3e7ee);background:var(--surface,#fff);border-radius:12px;padding:10px;font:inherit;cursor:pointer;color:inherit}.gr-set small{color:var(--muted,#5d6779)}.gr-set span{margin-top:4px;color:#2f5bea;font-weight:700;font-size:.85rem}.gr-set.done{border-color:#9bd8b0;background:#f6fdf8}
.gr-q{border:1px solid var(--line,#e3e7ee);border-radius:12px;padding:12px;margin:0 0 10px;background:var(--surface,#fff)}.gr-q.r{border-color:#1f9d55;background:#f6fdf8}.gr-q.w{border-color:#d64545;background:#fff8f8}
.gr-qt{font-weight:600;margin-bottom:8px}.gr-qt mark{background:#ffe08a;border-radius:4px;padding:0 3px}.gr-n{display:inline-grid;place-items:center;width:26px;height:26px;border-radius:50%;background:#eef2ff;color:#2f5bea;font-size:.85rem;margin-right:6px}
.gr-op{display:flex;flex-wrap:wrap;gap:8px}.gr-op label{border:1.5px solid var(--line,#e3e7ee);border-radius:10px;padding:8px 12px;cursor:pointer}.gr-op input{position:absolute;opacity:0;width:1px}.gr-op label:has(input:checked){border-color:#2f5bea;background:#eef2ff;font-weight:700}
.gr-hint{font-size:.85rem;color:var(--muted,#5d6779);margin-bottom:6px}.gr-hint span{background:#f1f3f8;border-radius:6px;padding:1px 6px}
.gr-inp{font:inherit;padding:9px 11px;border:1.5px solid var(--line,#e3e7ee);border-radius:10px;width:100%;max-width:360px}.gr-inp.wide{max-width:none}.gr-q select{font:inherit;padding:4px 6px;border-radius:8px;border:1.5px solid #9fb0ff}
.gr-line{min-height:42px;border:1.5px dashed #9fb0ff;border-radius:10px;padding:5px;display:flex;flex-wrap:wrap;gap:6px;background:#fff}.gr-line button{border:0;background:#2f5bea;color:#fff;border-radius:9px;padding:6px 10px;font:inherit;cursor:pointer}.gr-chipsb{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}.gr-chipsb button{border:1.5px solid #c9d3ff;background:#f3f6ff;border-radius:9px;padding:6px 10px;font:inherit;cursor:pointer}
.gr-fb{margin-top:8px;font-size:.93rem}.gr-btn{border:0;background:#2f5bea;color:#fff;border-radius:10px;padding:10px 16px;font:inherit;font-weight:700;cursor:pointer}.gr-btn.g{background:#eef2ff;color:#2f5bea}.gr-btn.sm{padding:4px 10px;font-size:.85rem}.gr-btn.big{width:100%;font-size:1.05rem;padding:13px}
.gr-res{display:flex;gap:16px;align-items:center;flex-wrap:wrap;border:2px solid #2f5bea;border-radius:14px;padding:14px;background:#fff;margin-top:10px}.gr-big{font-size:2.3rem;font-weight:800}.gr-ra{margin-left:auto;display:flex;gap:8px;flex-wrap:wrap}
.good{color:#1f9d55}.ok{color:#c98a00}.low{color:#d64545}`; document.head.appendChild(css);
  if (typeof VIEWS !== "undefined" && !VIEWS.some(x => x[0] === "grammar")) {
    const i = VIEWS.findIndex(x => x[0] === "book"); VIEWS.splice(i < 0 ? 1 : i + 1, 0, ["grammar", "Grammar", '<path d="M4 20h16M6 16l6-12 6 12M8.5 11h7"/>']);
    const lib = document.getElementById("v-library"); if (lib && !document.getElementById("v-grammar")) { const sec = document.createElement("section"); sec.className = "view"; sec.id = "v-grammar"; sec.setAttribute("aria-label", "Grammar"); lib.parentNode.appendChild(sec); }
    const tabs = document.getElementById("tabs"); if (tabs) tabs.style.gridTemplateColumns = "repeat(" + VIEWS.length + ",1fr)";
    if (typeof render === "function") { const base = render; render = function () { base.apply(this, arguments); if (curView() === "grammar") drawView(); }; try { render(); } catch (e) { } }
  }
  window.GRAM = { open, close, drawView, taskItems, summary, topics: TOP, TENSES, conj, sets: SETS, makeSet, levels: LV };
})();
