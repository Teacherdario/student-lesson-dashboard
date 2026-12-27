/* Teacher Dario · 🏖️ A1 Story course "The Yellow Suitcase".
   12 units, each with 9 short lessons (words, story, grammar, sounds, talk, writing, challenge), spaced review of
   words and mistakes, 12 collectable letters, a final A1 test and a practice certificate.
   Content: a1-u1..3.js · drawings: a1-art.js, a1-icons.js · photos: a1img/ · tap-to-translate words: a1-gloss.js.
   Progress lives in S.a1 (a new key), so nothing a student already has is read, changed or removed.
   A1.mount(element, {get, save}) draws the course. At the end of the file it registers itself as a view of the site. */
window.A1 = (() => {
  const U = window.A1U, ART = window.A1ART, GL = window.A1GLOSS || {}, IMG = window.A1_IMG_BASE || "a1img/";
  const KINDS = [["w1", "Words 1", "Vocabulario 1", "words"], ["ep", "Story", "Historia", "story"], ["g0", "Grammar 1", "Gramática 1", "gram"], ["w2", "Words 2", "Vocabulario 2", "words"], ["g1", "Grammar 2", "Gramática 2", "gram"], ["snd", "Sound lab", "Pronunciación", "sound"], ["talk", "Conversation", "Conversación", "talk"], ["wr", "Writing", "Escritura", "write"], ["test", "Challenge", "Reto de la unidad", "star"]];
  const TABS = [["home", "Course", "Curso"], ["words", "Vocabulary", "Vocabulario"], ["review", "Review", "Repaso"], ["letters", "Letters", "Cartas"], ["me", "My progress", "Mi avance"]];
  const GAP = [0, 1, 3, 7, 16, 35];                      // days until a word comes back, by box
  const PASS = .7;
  const esc = t => String(t == null ? "" : t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const md = t => esc(t).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\*(.+?)\*/g, "<i>$1</i>");
  const shuf = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const take = (a, n) => shuf(a).slice(0, n);
  const dayNo = d => { const x = d || new Date(); return Math.floor((x.getTime() - x.getTimezoneOffset() * 6e4) / 864e5); };
  const norm = s => String(s || "").toLowerCase().replace(/[’‘`´]/g, "'").replace(/[.,!?;:"“”()…]/g, " ").replace(/-/g, " ").replace(/\b(i)'m\b/g, "$1 am").replace(/\b(you|we|they)'re\b/g, "$1 are").replace(/\b(he|she|it|that|there|what|where|who)'s\b/g, "$1 is").replace(/\b(i|you|we|they)'ve\b/g, "$1 have").replace(/\b(i|you|he|she|we|they)'d\b/g, "$1 would").replace(/\bcan't\b|\bcannot\b/g, "can not").replace(/n't\b/g, " not").replace(/\s+/g, " ").trim();
  const ic = n => `<svg class="a1-ic" viewBox="0 0 24 24" aria-hidden="true">${{ words: '<rect x="3" y="5" width="13" height="15" rx="2"/><path d="M8 5V3h12v14h-4"/>', story: '<path d="M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14"/>', gram: '<path d="M4 7h10M4 12h7M4 17h5M14 17l3 3 5-7"/>', sound: '<path d="M4 9v6h4l5 4V5L8 9zM16.500 8.500a5 5 0 0 1 0 7M19 6a9 9 0 0 1 0 12"/>', talk: '<path d="M4 4h16v11H10l-5 4v-4H4z"/>', write: '<path d="M4 20l1-5L16 4l4 4L9 19z"/>', star: '<path d="M12 3l2.700 5.700 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3 1.200-6.200L3 9.500l6.300-.8z"/>', x: '<path d="M5 5l14 14M19 5L5 19"/>', mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>', lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', ok: '<path d="M4 13l5 5L20 6"/>', slow: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', back: '<path d="M15 5l-7 7 7 7"/>' }[n]}</svg>`;

  let root = null, box = null, P = null, talkStop = null, V = { tab: "home", u: 0, q: "", wu: -1, letter: -1 }, noAudio = false;
  let store = { get: () => ({}), save: () => { } };
  function D() { const d = store.get(); d.L = d.L || {}; d.W = d.W || {}; d.M = d.M || {}; d.days = d.days || {}; d.T = d.T || {}; if (d.open == null) d.open = 0; if (d.es == null) d.es = 1; d.goal = d.goal || 2; return d; }
  const save = () => { try { store.save(); } catch (e) { } };
  const teacher = () => !!(window.TD_TEACHER || D().teach);
  const es = t => D().es && t ? `<span class="a1-es" lang="es">${esc(t)}</span>` : "";
  const two = (en, sp) => D().es ? md(sp) : md(en);

  /* ---------- voices ---------- */
  const SPK = "speechSynthesis" in window;
  const FEM = /martha|serena|kate|sonia|libby|female|samantha|susan|hazel|fiona|moira|karen|zira|maisie/i, MAL = /daniel|arthur|male|ryan|george|oliver|thomas|alex|fred|david|mark|james/i;
  function voice(sex) {
    const all = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang)); if (!all.length) return null;
    const gb = all.filter(v => /GB/i.test(v.lang)), isM = v => MAL.test(v.name) && !/female/i.test(v.name), pick = l => l.find(v => sex === "m" ? isM(v) : FEM.test(v.name));
    return pick(gb) || pick(all) || gb[0] || all[0];
  }
  function say(t, who, rate, end) {
    if (!SPK) { if (end) setTimeout(end, 900); return; }
    try {
      speechSynthesis.cancel(); const p = ART.PEOPLE[who] || ART.PEOPLE.N, v = voice(p.sex), u = new SpeechSynthesisUtterance(String(t).replace(/[…]/g, ","));
      u.lang = v ? v.lang : "en-GB"; if (v) u.voice = v; const matched = v && (p.sex === "m" ? MAL : FEM).test(v.name); u.pitch = p.sex === "m" && !matched ? p.pitch * .8 : p.pitch; u.rate = rate || (D().slow ? .75 : .92);
      if (end) { u.onend = end; u.onerror = end; } speechSynthesis.speak(u);
    } catch (e) { if (end) end(); }
  }
  const hush = () => { try { speechSynthesis.cancel(); } catch (e) { } };

  /* ---------- listening to the student ---------- */
  const REC = window.SpeechRecognition || window.webkitSpeechRecognition;
  let recOff = !REC || !!window.A1_NO_MIC;
  function listen(done) {
    const r = new REC(); let got = null, over = false; const fin = (t, err) => { if (over) return; over = true; talkStop = null; done(t, err); };
    r.lang = "en-US"; r.maxAlternatives = 4; r.onresult = e => { got = Array.from(e.results[0], a => a.transcript); }; r.onerror = e => fin(null, e.error); r.onend = () => fin(got);
    talkStop = () => { try { r.stop(); } catch (e) { } }; try { r.start(); } catch (e) { fin(null, "start"); }
  }
  const like = (want, got) => { const a = norm(want).split(" "), b = norm(got).split(" "); return a.filter(w => { const i = b.indexOf(w); if (i < 0) return false; b.splice(i, 1); return true; }).length / a.length; };

  /* ---------- tap a word to translate it ---------- */
  const DICT = {}; U.forEach(u => u.w.forEach(w => DICT[w[0].toLowerCase()] = w[1])); Object.assign(DICT, GL);
  function mean(w) { const k = w.toLowerCase().replace(/’/g, "'"); const t = [k, k.replace(/'s$|s'$/, ""), k.replace(/s$/, ""), k.replace(/es$/, ""), k.replace(/ies$/, "y"), k.replace(/ing$/, ""), k.replace(/ing$/, "e"), k.replace(/(.)\1ing$/, "$1"), k.replace(/ed$/, ""), k.replace(/d$/, "")]; const f = t.find(x => DICT[x]); return f && DICT[f]; }
  const tap = t => esc(t).replace(/&#39;/g, "’").replace(/[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ’]*/g, (m, i, s) => s[i - 1] === "&" && s[i + m.length] === ";" ? m : `<span data-a="gl" data-v="${m}">${m}</span>`);
  function tip(el) {
    const w = el.dataset.v, m = mean(w); root.ownerDocument.querySelectorAll(".a1-tip").forEach(x => x.remove()); say(w.replace("’", "'"));
    const t = document.createElement("div"); t.className = "a1-tip a1"; t.innerHTML = `<b></b> <span lang="es"></span>`; t.children[0].textContent = w; t.children[1].textContent = m || "—"; document.body.appendChild(t);
    const r = el.getBoundingClientRect(), b = t.getBoundingClientRect(); t.style.left = Math.max(8, Math.min(innerWidth - b.width - 8, r.left + r.width / 2 - b.width / 2)) + "px"; t.style.top = (r.top > 60 ? r.top - b.height - 6 : r.bottom + 6) + "px"; clearTimeout(tip.t); tip.t = setTimeout(() => t.remove(), 2600);
  }

  /* ---------- progress ---------- */
  const key = (u, k) => (u + 1) + k, stars = (u, k) => D().L[key(u, k)] || 0;
  const unitOpen = u => teacher() || u <= D().open;
  const nextIn = u => KINDS.findIndex(k => !stars(u, k[0]));
  const lessonOpen = (u, i) => { if (!unitOpen(u)) return false; if (teacher() || stars(u, KINDS[i][0]) || u < D().open) return true; const n = nextIn(u); return n < 0 || i <= n || KINDS[i][0] === "test"; };
  const doneIn = u => KINDS.filter(k => stars(u, k[0])).length;
  const passed = u => stars(u, "test") > 0;
  const dueList = () => { const t = dayNo(), d = D(), o = []; for (const k in d.W) if (d.W[k][1] <= t) o.push(["W", k, d.W[k][1]]); for (const k in d.M) if (d.M[k][1] <= t) o.push(["M", k, d.M[k][1]]); return o.sort((a, b) => a[2] - b[2]); };
  function streak() { const d = D().days; let t = dayNo(), n = 0, rest = 1; if (!d[t]) t--; while (d[t] || (rest-- > 0 && d[t - 1])) { if (d[t]) n++; t--; } return n; }   // one rest day is forgiven
  function grade(id, ok, kind) {                         // move a word or a mistake between the review boxes
    const d = D(), b = kind === "W" ? d.W : d.M, x = b[id]; if (kind === "M" && !x && ok) return;
    const n = ok ? Math.min(5, (x ? x[0] : 0) + 1) : 0; if (kind === "M" && n >= 3) { delete b[id]; return; } b[id] = [n, dayNo() + GAP[n]];
  }
  function current() { for (let u = 0; u < 12; u++) { const n = nextIn(u); if (n >= 0 && u >= D().open) return [u, n]; } for (let u = 0; u < 12; u++) { const n = nextIn(u); if (n >= 0) return [u, n]; } return null; }

  /* ---------- building lessons: a lesson is a list of plain steps ---------- */
  const mix = (o, a) => { const r = shuf(o.map((x, i) => [x, i])); return { o: r.map(x => x[0]), a: r.findIndex(x => x[1] === a) }; };
  const full = (q, w) => /___/.test(q) ? q.replace(/^\((near|far)\)\s*/, "").replace("___", w === "—" ? "" : w).replace(/\s*\([^)]*\)\s*$/, "").replace(/\s+/g, " ").replace(/^[a-z]/, c => c.toUpperCase()) : "";
  const gapStep = (x, id) => ({ k: "pick", q: x[0], ...mix(x[1], x[2]), full: full(x[0], x[1][x[2]]), m: id });
  const wid = (u, i) => (u + 1) + "." + i;
  const others = (u, i, n, ok) => { const pool = []; for (let v = 0; v <= Math.max(u, 1); v++) U[v].w.forEach((w, j) => { if ((v !== u || j !== i) && w[1] !== U[u].w[i][1] && w[0] !== U[u].w[i][0] && ok(w)) pool.push(w); }); const here = pool.filter(w => U[u].w.includes(w)); return here.length >= n ? take(here, n) : take(pool, n); };
  const wStep = {
    hearPic: (u, i) => { const w = U[u].w[i], o = [w, ...others(u, i, 3, x => !x[2] || x[2] !== w[2])]; return { k: "pick", t: ["Listen. Tap the picture.", "Escucha. Toca la imagen."], say: w[0], pics: 1, ...mix(o.map(x => [x[0], x[2]]), 0), w: wid(u, i), es: w[1], shown: w[0] }; },
    picWord: (u, i) => { const w = U[u].w[i], o = [w, ...others(u, i, 3, () => true)]; return { k: "pick", t: ["What is it?", "¿Qué es?"], pic: [w[0], w[2]], hint: w[1], ...mix(o.map(x => x[0]), 0), w: wid(u, i), full: w[0] }; },
    esWord: (u, i) => { const w = U[u].w[i], o = [w, ...others(u, i, 3, () => true)]; return { k: "pick", t: ["Choose the word.", "Elige la palabra."], q: w[1], sp: 1, ...mix(o.map(x => x[0]), 0), w: wid(u, i), full: w[0] }; },
    type: (u, i) => { const w = U[u].w[i], re = new RegExp("\\b" + w[0].replace(/[^\w ]/g, "") + "\\b", "i"), hit = re.test(w[3]); return { k: "type", t: ["Write the word.", "Escribe la palabra."], q: hit ? w[3].replace(re, "___") : "___", es: hit ? w[4] : w[1], hint: w[1], ans: [w[0]], say: w[0], w: wid(u, i) }; }
  };
  const buildStep = (s, id, audio) => { const [t, e] = s.split("|"), w = t.replace(/[.?!]$/, "").split(" "); const extra = take(["is", "the", "are", "do", "to", "a", "not", "in"].filter(x => !w.some(y => y.toLowerCase() === x)), w.length > 6 ? 1 : 2); return { k: "build", t: audio ? ["Listen and build the sentence.", "Escucha y arma la oración."] : ["Build the sentence.", "Arma la oración."], es: e, ans: t, tiles: shuf([...w, ...extra]).map(x => /^(I|I'm|I'd|I've|Kenji|Grace|Tom|Tom's|Rose|Kenji's|Brighton|Saturday|Sundays|Friday|July|Mr|Mrs)$/.test(x) ? x : x[0].toLowerCase() + x.slice(1)), audio: audio ? 1 : 0, m: id }; };
  const trapStep = (x, id) => ({ k: "pick", t: ["Which one is correct?", "¿Cuál es correcta?"], ...mix([x[1], x[0]], 0), why: [x[3], x[2]], full: x[1], m: id });
  const byId = id => { const m = /^(\d+)(g(\d)([pbx])(\d)|c(\d))$/.exec(id); if (!m) return null; const u = U[m[1] - 1]; if (!u) return null; if (m[6]) return gapStep(u.c[m[6]], id); const g = u.g[m[3]]; return m[4] === "p" ? gapStep(g.p[m[5]], id) : m[4] === "x" ? trapStep(g.x[m[5]], id) : buildStep(g.b[m[5]], id); };
  const pairsOf = (u, ids) => ({ k: "match", t: ["Match the pairs.", "Une las parejas."], p: ids.map(i => [U[u].w[i][0], U[u].w[i][1]]), r: shuf(ids.map((_, i) => i)) });

  function lesson(u, k) {
    const X = U[u], n = u + 1, out = [];
    if (k === "w1" || k === "w2") {
      const b = k === "w1" ? 0 : 7, A = [0, 1, 2, 3].map(i => b + i), B = [4, 5, 6].map(i => b + i), all = [...A, ...B];
      const quiz = l => shuf(l).forEach((i, j) => out.push(wStep[j % 2 ? "picWord" : "hearPic"](u, i)));
      A.forEach(i => out.push({ k: "card", u, i })); quiz(A); B.forEach(i => out.push({ k: "card", u, i })); quiz(B);
      out.push(pairsOf(u, take(all, 5))); take(all, 2).forEach(i => out.push(wStep.esWord(u, i))); take(all.filter(i => X.w[i][0].length < 13), 3).forEach(i => out.push(wStep.type(u, i)));
    }
    if (k === "ep") {
      out.push({ k: "ep", u }); X.ep.q.forEach(q => out.push({ k: "pick", t: ["What happens in the story?", "¿Qué pasa en la historia?"], q: q[0], ...mix(q[1], q[2]) }));
      take(X.ep.L.filter(l => l[1].length > 12 && l[1].length < 62), 2).forEach(l => out.push({ k: "pick", t: ["Listen. What do you hear?", "Escucha. ¿Qué oyes?"], say: l[1], who: l[0], ...mix([l[1], ...take(X.ep.L.filter(x => x !== l), 2).map(x => x[1])], 0), es: l[2] }));
    }
    if (k === "g0" || k === "g1") {
      const g = +k[1], G = X.g[g], id = n + "g" + g; out.push({ k: "gram", u, g });
      const p = G.p.map((x, i) => gapStep(x, id + "p" + i)), b = G.b.map((x, i) => buildStep(x, id + "b" + i)), t = G.x.map((x, i) => trapStep(x, id + "x" + i));
      out.push(p[0], p[1], t[0], p[2], b[0], p[3], p[4], b[1], t[1], p[5], p[6], b[2], p[7], b[3]);
    }
    if (k === "snd") {
      const s = X.s; out.push({ k: "snd", u });
      if (s.k === "pairs") shuf([...s.pairs, ...take(s.pairs, 3)]).forEach(pr => { const a = Math.random() < .5 ? 0 : 1; out.push({ k: "pick", t: ["Listen. Which one do you hear?", "Escucha. ¿Cuál oyes?"], say: pr[a], ear: 1, o: pr, a, both: pr }); });
      else shuf(s.sort).forEach(x => out.push({ k: "pick", t: s.ask || ["Listen. What is the last sound?", "Escucha. ¿Cuál es el sonido final?"], say: x[0], q: x[0], ear: 1, o: s.cats, a: x[1] }));
      s.say.forEach(t => out.push({ k: "speak", x: t }));
    }
    if (k === "talk") { X.talk.t.forEach((t, i) => out.push({ k: "pick", talk: [u, i], t: ["Choose your answer.", "Elige tu respuesta."], ...mix([t[2], t[4], t[5]], 0) })); take(X.talk.t.filter(t => t[2].split(" ").length < 10), 3).forEach(t => out.push({ k: "speak", x: t[2], es: t[3] })); }
    if (k === "wr") out.push({ k: "write", u });
    if (k === "test") {
      take([...Array(14).keys()], 4).forEach((i, j) => out.push(wStep[j < 2 ? "hearPic" : "esWord"](u, i))); X.c.forEach((x, i) => out.push(gapStep(x, n + "c" + i)));
      take(X.g.flatMap((g, i) => g.b.map((b, j) => [b, n + "g" + i + "b" + j])), 3).forEach((b, i) => out.push(buildStep(b[0], b[1], i < 1)));
      if (u) for (let j = 0; j < 2; j++) { const v = Math.floor(Math.random() * u), i = Math.floor(Math.random() * 5); out.push(gapStep(U[v].c[i], (v + 1) + "c" + i)); }
      return out.map(s => ({ ...s, once: 1 }));
    }
    return out;
  }
  function exam() { const o = []; U.forEach((X, u) => { take([0, 1, 2, 3, 4], 2).forEach(i => o.push(gapStep(X.c[i], (u + 1) + "c" + i))); if (u % 2) o.push(buildStep(X.g[1].b[Math.floor(Math.random() * 4)], null, 1)); else o.push(wStep.hearPic(u, Math.floor(Math.random() * 14))); }); return o.map(s => ({ ...s, once: 1 })); }
  function reviewSteps() { const o = []; dueList().slice(0, 14).forEach(([k, id], j) => { if (k === "M") { const s = byId(id); if (s) o.push(s); else delete D().M[id]; return; } const [a, b] = id.split(".").map(Number); if (U[a - 1] && U[a - 1].w[b]) o.push(wStep[["hearPic", "type", "picWord", "esWord"][j % 4]](a - 1, b)); }); return o; }

  /* ---------- the player ---------- */
  function start(u, k, steps, title) { hush(); P = { u, k, q: steps || lesson(u, k), i: 0, ok: 0, n: 0, title: title || "" }; P.total = P.q.length; if (noAudio) P.q = P.q.filter(s => !s.ear); if (!P.q.length) { P = null; return toast("Turn the sound on for this lesson.", "Activa el audio para esta lección."); } open(); step(); }
  function open() { if (!box) { box = document.createElement("div"); box.className = "a1 a1-play"; box.setAttribute("data-nowp", ""); box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-label", "Lesson"); box.addEventListener("click", click); box.addEventListener("input", input); box.addEventListener("submit", e => { e.preventDefault(); check(); }); document.body.appendChild(box); } box.hidden = false; document.documentElement.classList.add("a1-lock"); }
  function close() { hush(); if (talkStop) talkStop(); P = null; if (box) { box.hidden = true; box.innerHTML = ""; } document.documentElement.classList.remove("a1-lock"); draw(); }
  const cur = () => P.q[P.i];
  const picHtml = (w, img) => img ? `<img src="${IMG}${esc(img)}.jpg" alt="" width="400" height="300">` : A1ART.icon(w) || `<span class="a1-tile">${esc(w)}</span>`;
  const ear = (t, who) => `<div class="a1-ear"><button class="a1-big" data-a="say" data-v="${esc(t)}" data-w="${who || ""}" aria-label="Listen again">${ic("sound")}</button><button class="a1-sm" data-a="slow" data-v="${esc(t)}" data-w="${who || ""}">${ic("slow")} Slow</button></div>`;
  const quest = q => q.split("___").map(esc).join('<span class="a1-gap"></span>');

  function step() {
    const s = cur(); s.res = null; let h = "", foot = "", auto = null; const head = s.t ? `<h2 class="a1-ask">${esc(s.t[0])}${es(s.t[1])}</h2>` : "";
    if (s.k === "card") { const w = U[s.u].w[s.i]; h = `<div class="a1-card"><div class="a1-photo">${picHtml(w[0], w[2])}</div><h2>${esc(w[0])}</h2><p class="a1-tr" lang="es">${esc(w[1])}</p>${ear(w[0])}<p class="a1-exm"><span data-a="say" data-v="${esc(w[3])}" role="button" tabindex="0">${esc(w[3])}</span>${es(w[4])}</p></div>`; foot = "next"; auto = w[0]; }
    if (s.k === "pick") {
      if (s.talk) { const [u, i] = s.talk, T = U[u].talk; h = `<p class="a1-sit">${two(T.en, T.es)}</p><div class="a1-chat">${T.t.slice(0, i + 1).map((t, j) => bub(T.who, t[0], t[1]) + (j < i ? bub("me", t[2], t[3]) : "")).join("")}</div>`; auto = T.t[i][0]; s.who = T.who; }
      else { if (s.pic) h += `<div class="a1-photo sm">${picHtml(...s.pic)}</div>${s.pic[1] ? "" : es(s.hint)}`; if (s.say) { h += noAudio ? `<p class="a1-q">${s.pics ? esc(s.shown) : "“" + esc(s.say) + "”"}</p>` : ear(s.say, s.who); auto = s.say; } if (s.q) h += `<p class="a1-q"${s.sp ? ' lang="es"' : ""}>${quest(s.q)}</p>`; }
      h += `<div class="a1-opts ${s.pics ? "pics" : ""} ${s.o.length === 2 && s.ear ? "two" : ""}">${s.o.map((o, i) => `<button data-a="opt" data-v="${i}">${s.pics ? picHtml(o[0], o[1]) + `<span class="a1-lab">${esc(o[0])}</span>` : esc(o)}</button>`).join("")}</div>`; h = (s.talk ? "" : head) + h; if (s.talk) h = h.replace('<div class="a1-opts', head + '<div class="a1-opts');
    }
    if (s.k === "type") { h = `${head}<p class="a1-q">${quest(s.q)}</p>${s.es ? `<p class="a1-tr" lang="es">${esc(s.es)}</p>` : ""}<form><input id="a1-in" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" aria-label="Your answer" placeholder="${esc(s.ans[0][0])}…"></form>`; foot = "check"; }
    if (s.k === "build") { s.sel = []; h = `${head}${s.audio && !noAudio ? ear(s.ans) : `<p class="a1-tr big" lang="es">${esc(s.es)}</p>`}<div class="a1-line" id="a1-line" aria-live="polite"></div><div class="a1-tiles" id="a1-tiles"></div>`; foot = "check"; if (s.audio) auto = s.ans; }
    if (s.k === "match") { s.sel = null; s.left = s.p.length; h = `${head}<div class="a1-match"><div>${s.p.map((p, i) => `<button data-a="mt" data-s="0" data-v="${i}">${esc(p[0])}</button>`).join("")}</div><div>${s.r.map(i => `<button data-a="mt" data-s="1" data-v="${i}" lang="es">${esc(s.p[i][1])}</button>`).join("")}</div></div>`; }
    if (s.k === "gram") { const g = U[s.u].g[s.g]; h = `<div class="a1-gram"><h2>${esc(g.t)}${es(g.es)}</h2><p>${two(g.e, g.s)}</p><div class="a1-tb">${g.tb.map(r => `<div style="grid-template-columns:repeat(${r.length},minmax(0,1fr))">${r.map(c => `<span>${esc(c)}</span>`).join("")}</div>`).join("")}</div><h3>Examples${es("Ejemplos")}</h3><ul>${g.ex.map(x => `<li><button class="a1-mini" data-a="say" data-v="${esc(x[0])}" aria-label="Listen">${ic("sound")}</button><span><b>${esc(x[0])}</b>${es(x[1])}</span></li>`).join("")}</ul><h3>Be careful${es("Cuidado con esto")}</h3>${g.x.map(x => `<p class="a1-trap"><s>${esc(x[0])}</s><b>${esc(x[1])}</b><small>${two(x[3], x[2])}</small></p>`).join("")}</div>`; foot = "next"; }
    if (s.k === "snd") { const x = U[s.u].s; h = `<div class="a1-gram"><h2>${esc(x.t)}</h2><p>${two(x.en, x.es)}</p><h3>Tap and listen${es("Toca y escucha")}</h3><div class="a1-snd">${(x.pairs || []).map(p => `<div>${p.map(w => `<button data-a="say" data-v="${esc(w)}">${ic("sound")} ${esc(w)}</button>`).join("")}</div>`).join("")}${(x.sort || []).length ? x.cats.map((c, i) => `<div><b>${esc(c)}</b>${x.sort.filter(w => w[1] === i).map(w => `<button data-a="say" data-v="${esc(w[0])}">${esc(w[0])}</button>`).join("")}</div>`).join("") : ""}</div></div>`; foot = "next"; }
    if (s.k === "ep") { s.l = s.l || 0; const e = U[s.u].ep; h = `<div class="a1-ep"><div class="a1-sc">${ART.scene(U[s.u].scene)}</div><p class="a1-kick">Episode ${s.u + 1}</p><h2>${esc(e.t)}</h2><p class="a1-intro">${tap(e.intro[0])}${es(e.intro[1])}</p><div class="a1-chat" id="a1-chat"></div></div>`; foot = "ep"; }
    if (s.k === "speak") { h = `<h2 class="a1-ask">Say it aloud.${es("Dilo en voz alta.")}</h2><p class="a1-q say">${esc(s.x)}</p>${es(s.es)}${ear(s.x)}${recOff ? `<p class="a1-note">Listen, then say it at the same time as the voice. Repeat until it feels easy.${es("Escucha y dilo al mismo tiempo que la voz. Repite hasta que te salga fácil.")}</p>` : `<button class="a1-mic" data-a="mic">${ic("mic")}<span>Tap and speak</span></button><p class="a1-note" id="a1-heard" aria-live="polite"></p>`}`; foot = recOff ? "said" : "skip"; auto = s.x; }
    if (s.k === "write") { const w = U[s.u].wr; h = `<h2 class="a1-ask">${esc(w.en)}${es(w.es)}</h2><textarea id="a1-ta" rows="7" maxlength="1200" placeholder="Write here…" lang="en">${esc(D().T[s.u + 1] || "")}</textarea><ul class="a1-chk" id="a1-chk"></ul><details><summary>See an example${es("Ver un ejemplo")}</summary><p>${tap(w.m)}</p></details>`; foot = "write"; }
    const prog = Math.round(100 * P.i / P.q.length);
    box.innerHTML = `<div class="a1-top"><button class="a1-x" data-a="quit" aria-label="Close lesson">${ic("x")}</button><div class="a1-pb" role="progressbar" aria-valuenow="${prog}" aria-valuemin="0" aria-valuemax="100"><i style="width:${prog}%"></i></div>${s.say || s.audio || s.ear ? `<button class="a1-mute" data-a="mute">${noAudio ? "Sound on" : "Can’t listen now"}</button>` : ""}</div><div class="a1-main"><div class="a1-in">${h}</div></div><div class="a1-foot" id="a1-foot">${footHtml(foot)}</div>`;
    box.querySelector(".a1-main").scrollTop = 0;
    if (s.k === "build") tiles(); if (s.k === "ep") lines(s.l || 1); if (s.k === "write") wcheck();
    if (s.k === "type") { const i = box.querySelector("#a1-in"); if (matchMedia("(hover:hover)").matches) i.focus(); } else { const f = box.querySelector(".a1-foot .a1-btn") || box.querySelector(".a1-x"); f && f.focus({ preventScroll: true }); }
    if (s.talk) { const m = box.querySelector(".a1-main"); m.scrollTop = m.scrollHeight; }
    if (auto && !noAudio) setTimeout(() => P && cur() === s && say(auto, s.who), 220);
  }
  const footHtml = f => ({ next: `<button class="a1-btn" data-a="next">Continue</button>`, check: `<button class="a1-btn" data-a="check" disabled>Check</button>`, ep: `<button class="a1-btn" data-a="line">Next line</button><button class="a1-lnk" data-a="all">Show all</button>`, said: `<button class="a1-btn" data-a="next">I said it</button>`, skip: `<button class="a1-lnk" data-a="next">I can’t speak now</button>`, write: `<button class="a1-btn" data-a="wdone">I’m finished</button>` }[f] || "");
  const bub = (who, en, sp) => who === "N" ? `<p class="a1-nar">${tap(en)}${es(sp)}</p>` : `<div class="a1-b ${who === "me" ? "me" : ""}">${who === "me" ? "" : `<span class="a1-av">${ART.face(who)}</span>`}<div><small>${who === "me" ? "You" : esc(ART.PEOPLE[who].n)}</small><p>${tap(en)}</p>${es(sp)}</div><button class="a1-mini" data-a="say" data-v="${esc(en)}" data-w="${who === "me" ? "V" : who}" aria-label="Listen">${ic("sound")}</button></div>`;
  function lines(n) { const s = cur(), L = U[s.u].ep.L, c = box.querySelector("#a1-chat"); const from = c.childElementCount; L.slice(from, n).forEach(l => c.insertAdjacentHTML("beforeend", bub(...l))); s.l = Math.min(n, L.length); if (from || n > 1) { const last = c.lastElementChild; last && last.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" }); if (n - from === 1 && !noAudio) say(L[n - 1][1], L[n - 1][0]); } else if (!noAudio) setTimeout(() => P && cur() === s && say(L[0][1], L[0][0]), 300); if (s.l >= L.length) box.querySelector("#a1-foot").innerHTML = footHtml("next"); }
  function tiles() { const s = cur(), L = box.querySelector("#a1-line"), T = box.querySelector("#a1-tiles"); L.innerHTML = s.sel.map((t, j) => `<button data-a="un" data-v="${j}">${esc(s.tiles[t])}</button>`).join(""); T.innerHTML = s.tiles.map((t, i) => `<button data-a="ti" data-v="${i}" ${s.sel.includes(i) ? "disabled" : ""}>${esc(t)}</button>`).join(""); const b = box.querySelector('[data-a="check"]'); if (b) b.disabled = !s.sel.length; }
  function wcheck() { const s = cur(), w = U[s.u].wr, t = box.querySelector("#a1-ta").value, n = t.split(/[.!?]+(?:\s|$)|\n/).filter(x => x.trim().split(/\s+/).length > 1).length; const item = (ok, en) => `<li class="${ok ? "on" : ""}">${ic("ok")}${en}</li>`; s.good = n >= w.n; box.querySelector("#a1-chk").innerHTML = item(n >= w.n, `${n} of ${w.n} sentences`) + w.use.map(x => item(x.split("|").some(y => y === "ing" ? /\w+ing\b/i.test(t) : y === "'s" ? /['’]s\b/.test(t) : new RegExp("\\b" + y.replace(/'/g, "['’]") + "\\b", "i").test(t)), `Use “${x === "ing" ? "-ing" : x.split("|").join("” or “")}”`)).join(""); }

  function answer(ok, right) {
    const s = cur(); if (s.res != null) return; s.res = ok; if (!s.again) { P.n++; if (ok) P.ok++; }
    if (s.w) grade(s.w, ok, "W"); if (s.m) grade(s.m, ok, "M"); save();
    if (!ok && !s.once) P.q.push({ ...JSON.parse(JSON.stringify(s)), res: null, sel: null, again: 1 });
    const good = ["Correct!", "Well done!", "That’s right!", "Great!"][Math.floor(Math.random() * 4)], show = right || s.full;
    const f = box.querySelector("#a1-foot"); f.className = "a1-foot " + (ok ? "ok" : "no"); f.innerHTML = `<div class="a1-fb" role="status"><b>${ok ? good : "Not yet"}</b>${show ? `<p>${esc(show)} <button class="a1-mini" data-a="say" data-v="${esc(show)}" aria-label="Listen">${ic("sound")}</button></p>` : ""}${s.es && s.k !== "type" ? es(s.es) : ""}${s.why ? `<p>${esc(D().es ? s.why[1] : s.why[0])}</p>` : ""}${s.both ? `<p>${s.both.map(x => `<button class="a1-sm" data-a="say" data-v="${esc(x)}">${ic("sound")} ${esc(x)}</button>`).join(" ")}</p>` : ""}</div><button class="a1-btn" data-a="next">Continue</button>`; f.querySelector(".a1-btn").focus({ preventScroll: true });
    if (show && !noAudio && !s.say) say(show, s.talk ? "V" : "");
    const m = box.querySelector(".a1-main"); if (s.talk) m.scrollTop = m.scrollHeight;
  }
  function check() {
    const s = cur(); if (s.res != null) return;
    if (s.k === "type") { const i = box.querySelector("#a1-in"); if (!i.value.trim()) return; const ok = s.ans.some(a => norm(a) === norm(i.value)); i.disabled = true; i.className = ok ? "ok" : "no"; answer(ok, s.q.trim() === "___" ? s.ans[0] : s.q.replace("___", s.ans[0]).replace(/^[a-z]/, c => c.toUpperCase())); }
    if (s.k === "build") { const ok = norm(s.sel.map(t => s.tiles[t]).join(" ")) === norm(s.ans); box.querySelector("#a1-line").classList.add(ok ? "ok" : "no"); box.querySelectorAll("#a1-line button,#a1-tiles button").forEach(b => b.disabled = true); answer(ok, s.ans); }
  }
  function next() { hush(); if (talkStop) talkStop(); P.i++; box.querySelector("#a1-foot").className = "a1-foot"; if (P.i >= P.q.length) finish(); else step(); }

  function finish() {
    const d = D(), pct = P.n ? P.ok / P.n : 1, { u, k } = P; let title = "Lesson complete!", body = "", st = pct >= .95 ? 3 : pct >= .8 ? 2 : 1, fail = false, btn = "", hook = "";
    if (k === "test" && pct < PASS || k === "exam" && pct < PASS) { fail = true; st = 0; }
    if (k === "w1" || k === "w2") for (let i = 0; i < 7; i++) { const id = wid(u, i + (k === "w1" ? 0 : 7)); if (!d.W[id]) d.W[id] = [1, dayNo() + 1]; }
    const first = KINDS.some(x => x[0] === k) && !stars(u, k);
    if (KINDS.some(x => x[0] === k) && !fail) d.L[key(u, k)] = Math.max(stars(u, k), st);
    if (k === "test" && !fail) d.open = Math.max(d.open, Math.min(11, u + 1));
    if (k === "exam") { d.exam = Math.max(d.exam || 0, Math.round(pct * 100)); if (!fail && !d.exday) d.exday = Date.now(); }
    if (!fail) { const t = dayNo(); d.days[t] = (d.days[t] || 0) + 1; Object.keys(d.days).forEach(x => { if (x < t - 90) delete d.days[x]; }); }
    save();
    try { window.dispatchEvent(new CustomEvent("td-xp", { detail: { n: fail ? 5 : first ? 20 : 10, src: "a1" } })); } catch (e) { }
    const lab = (KINDS.find(x => x[0] === k) || [0, k === "exam" ? "Final A1 test" : k === "rev" ? "Review" : "Vocabulary study"])[1]; try { window.TRACK && TRACK.done && !fail && TRACK.done("🏖️", `A1 Story · ${u != null ? "Unit " + (u + 1) + " · " : ""}${lab} · ${Math.round(pct * 100)}%`); } catch (e) { }
    if (fail) { title = "Almost there!"; body = `<p>You need ${Math.round(PASS * 100)}% to pass, and you got ${Math.round(pct * 100)}%. Your mistakes are in Review now.${es("Necesitas " + Math.round(PASS * 100) + "%. Tus errores ya están en Repaso.")}</p>`; btn = `<button class="a1-btn" data-a="redo">Try again</button>`; }
    else if (k === "ep") { const h = U[u].ep.hook; hook = `<div class="a1-hook"><p>${tap(h[0])}</p>${es(h[1])}</div>`; title = "End of episode " + (u + 1); }
    else if (k === "test") { title = "You passed Unit " + (u + 1) + "!"; hook = `<button class="a1-env" data-a="letter" data-v="${u}"><span>You have a new letter</span><b>Letter ${u + 1} of 12</b><small>Tap to open · Toca para abrirla</small></button>`; }
    else if (k === "exam") { title = "You finished A1!"; btn = `<button class="a1-btn" data-a="cert">See my certificate</button>`; }
    const i = KINDS.findIndex(x => x[0] === k); if (!btn && i >= 0) { const [nu, ni] = i < 8 ? [u, i + 1] : [Math.min(u + 1, 11), 0]; if (!(u === 11 && i === 8)) btn = `<button class="a1-btn" data-a="go" data-v="${nu},${ni}">Next: ${esc(ni === 1 ? U[nu].ep.t : KINDS[ni][1])}</button>`; }
    const today = d.days[dayNo()] || 0;
    box.innerHTML = `<div class="a1-top"><button class="a1-x" data-a="quit" aria-label="Close">${ic("x")}</button></div><div class="a1-main"><div class="a1-in a1-fin"><div class="a1-st3">${[1, 2, 3].map(x => `<svg viewBox="-20 -20 40 40" class="${x <= st ? "on" : ""}" aria-hidden="true">${ART.star(0, 0, 18, "currentColor")}</svg>`).join("")}</div><h2 tabindex="-1">${title}</h2>${P.n ? `<p>${P.ok} of ${P.n} right the first time</p>` : ""}${body}${hook}${fail ? "" : `<p class="a1-goal">${today >= d.goal ? `Today’s goal is done: ${today} ${today === 1 ? "lesson" : "lessons"}.` : `${today} of ${d.goal} lessons today.`} ${streak() > 1 ? streak() + " days in a row." : ""}</p>`}</div></div><div class="a1-foot">${btn}<button class="a1-lnk" data-a="quit">Back to the course</button></div>`;
    box.querySelector("h2").focus({ preventScroll: true });
    P.done = 1;
  }

  /* ---------- pages ---------- */
  function draw() {
    if (!root) return; const d = D(), due = dueList().length;
    root.innerHTML = `${ART.defs}<nav class="a1-tabs" aria-label="A1 course">${TABS.map(t => `<button data-a="tab" data-v="${t[0]}" ${V.tab === t[0] ? 'aria-current="page"' : ""}>${t[1]}${t[0] === "review" && due ? `<i>${due}</i>` : ""}</button>`).join("")}</nav><div class="a1-pg">${{ home, words, review, letters, me }[V.tab]()}</div>`;
    const n = root.querySelector(".a1-tabs [aria-current]"); n.parentNode.scrollLeft = n.offsetLeft - n.parentNode.offsetLeft - 60;
    const h = root.querySelector(".a1-huts [aria-pressed=true]"); if (h) h.parentNode.scrollLeft = h.offsetLeft - h.parentNode.clientWidth / 2 + h.clientWidth / 2;
  }
  function week() { const d = D().days, t = dayNo(), wd = (new Date().getDay() + 6) % 7; return `<div class="a1-wk" aria-label="This week">${"MTWTFSS".split("").map((x, i) => { const n = t - wd + i; return `<span class="${d[n] ? "on" : ""} ${n === t ? "now" : ""}">${x}</span>`; }).join("")}</div>`; }
  function home() {
    const d = D(), c = current(), u = V.u, X = U[u], open = unitOpen(u), all = U.reduce((a, _, i) => a + doneIn(i), 0), n = streak();
    const go = c ? `<button class="a1-btn sun" data-a="go" data-v="${c}">${all ? "Continue" : "Start the story"}: ${esc(KINDS[c[1]][0] === "ep" ? U[c[0]].ep.t : KINDS[c[1]][1])}</button>` : `<button class="a1-btn sun" data-a="exam">Take the final A1 test</button>`;
    return `<header class="a1-hero">${ART.front}<div class="a1-hd"><h1>The Yellow Suitcase</h1><p>An A1 English course with a mystery inside.${es("Un curso de inglés A1 con un misterio adentro.")}</p>${go}</div>
      <div class="a1-huts" role="group" aria-label="Units">${U.map((x, i) => `<button data-a="unit" data-v="${i}" aria-pressed="${i === u}" aria-label="Unit ${i + 1}: ${esc(x.t)}${unitOpen(i) ? "" : ", locked"}">${ART.hut(x.hut, i + 1, passed(i) ? "done" : unitOpen(i) ? "open" : "lock")}</button>`).join("")}</div></header>
      <div class="a1-day"><div><b>${d.days[dayNo()] || 0} of ${d.goal}</b> lessons today${es("lecciones hoy")}</div>${week()}<div><b>${n}</b> ${n === 1 ? "day" : "days"} in a row${es("días seguidos")}</div></div>
      <section class="a1-unit" style="--c:${X.hut}"><div class="a1-uh"><div class="a1-sc">${ART.scene(X.scene)}</div><div><p class="a1-kick">Unit ${u + 1} of 12</p><h2>${esc(X.t)}</h2><p class="a1-uz" lang="es">${esc(X.es)}</p><ul class="a1-can">${X.can.map(x => `<li class="${passed(u) ? "on" : ""}">${ic("ok")}<span>${esc(x[0])}${es(x[1])}</span></li>`).join("")}</ul></div></div>
      ${open ? "" : `<div class="a1-lockd"><p>Finish the units before this one, or take the challenge to jump here.${es("Termina las unidades anteriores, o pasa el reto para saltar hasta aquí.")}</p><button class="a1-btn" data-a="jump" data-v="${u}">Jump to Unit ${u + 1}</button></div>`}
      <div class="a1-cols"><ol class="a1-les">${KINDS.map((k, i) => { const s = stars(u, k[0]), o = lessonOpen(u, i), now = c && c[0] === u && c[1] === i; return `<li><button data-a="go" data-v="${u},${i}" ${o ? "" : "disabled"} class="${s ? "done" : ""} ${now ? "now" : ""}"><span class="a1-li">${ic(o ? k[3] : "lock")}</span><span><b>${esc(k[0] === "ep" ? X.ep.t : k[0][0] === "g" ? X.g[k[0][1]].t : k[0] === "snd" ? X.s.t : k[1])}</b><small>${/^(w[12]|talk|wr|test)$/.test(k[0]) ? (d.es ? k[2] : "") : k[1] + (d.es ? " · " + k[2] : "")}</small></span><span class="a1-s3" aria-label="${s} stars">${[1, 2, 3].map(x => `<i class="${x <= s ? "on" : ""}"></i>`).join("")}</span></button></li>`; }).join("")}</ol>
      <div class="a1-voc"><h3>Vocabulary study${es("Estudia el vocabulario")}</h3><div class="a1-strip">${X.w.map((w, i) => `<button data-a="flip" data-v="${wid(u, i)}"><span class="a1-photo">${picHtml(w[0], w[2])}</span><b>${esc(w[0])}</b><small lang="es">${esc(w[1])}</small></button>`).join("")}</div><button class="a1-btn line" data-a="study" data-v="${u}">Study these 14 words</button></div></div>
      ${teacher() ? `<div class="a1-cls"><h3>In class${es("Para el maestro")}</h3><p>${esc(X.cls)}</p></div>` : ""}</section>
      <p class="a1-cr">Course by Teacher Dario. ${window.A1CREDITS ? `<details><summary>Photo credits (Unsplash)</summary>${Object.entries(window.A1CREDITS).map(([n, p]) => /^https:\/\/unsplash\.com\//.test(p) ? `<a href="${esc(p)}" target="_blank" rel="noopener">${esc(n)}</a>` : esc(n)).join(", ")}</details>` : ""}</p>`;
  }
  function words() { return `<h1 class="a1-h1">Vocabulary study${es("Estudia el vocabulario")}</h1><p>Tap a picture to hear the word and see an example.${es("Toca una imagen para oír la palabra y ver un ejemplo.")}</p><input id="a1-q" type="search" placeholder="Search in English or Spanish" value="${esc(V.q)}" aria-label="Search words"><div class="a1-chips" role="group" aria-label="Unit"><button data-a="wu" data-v="-1" aria-pressed="${V.wu < 0}">All</button>${U.map((x, i) => `<button data-a="wu" data-v="${i}" aria-pressed="${V.wu === i}">${i + 1}. ${esc(x.t)}</button>`).join("")}</div>${V.wu >= 0 ? `<button class="a1-btn" data-a="study" data-v="${V.wu}">Study these 14 words</button>` : ""}<div class="a1-grid" id="a1-grid">${grid()}</div>`; }
  const plain = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  function grid() { const q = plain(V.q.trim()), W = D().W; const h = U.map((X, u) => V.wu >= 0 && V.wu !== u ? "" : X.w.map((w, i) => q && !plain(w[0] + " " + w[1]).includes(q) ? "" : `<button data-a="flip" data-v="${wid(u, i)}"><span class="a1-photo">${picHtml(w[0], w[2]).replace("<img ", '<img loading="lazy" ')}</span><b>${esc(w[0])}</b><small lang="es">${esc(w[1])}</small>${(W[wid(u, i)] || [0])[0] >= 4 ? '<i class="a1-kn">Known</i>' : ""}</button>`).join("")).join(""); return h || `<p>No words match “${esc(V.q)}”.</p>`; }
  function review() { const n = dueList().length, d = D(), k = Object.keys(d.W).length; return `<h1 class="a1-h1">Review${es("Repaso")}</h1><div class="a1-rev"><b>${n}</b><div><p>${n ? `${n === 1 ? "thing is" : "things are"} ready to review today.` : k ? "Nothing to review right now. Come back tomorrow." : "Your words will wait for you here after your first lesson."}${es(n ? "cosas listas para repasar hoy: palabras y errores que vuelven justo antes de que los olvides." : k ? "Nada que repasar por ahora. Vuelve mañana." : "Aquí te esperan tus palabras después de la primera lección.")}</p>${n ? `<button class="a1-btn" data-a="rev">Start review</button>` : ""}</div></div>${k ? `<h2>Your words${es("Tus palabras")}</h2><div class="a1-bars">${[["New", 0, 1], ["Learning", 2, 3], ["Known", 4, 5]].map(([t, a, b]) => { const c = Object.values(d.W).filter(x => x[0] >= a && x[0] <= b).length; return `<div><span>${t}</span><i><u style="width:${100 * c / 168}%"></u></i><b>${c}</b></div>`; }).join("")}</div>` : ""}`; }
  function letters() {
    if (V.letter >= 0) { const l = U[V.letter].letter; return `<button class="a1-lnk" data-a="lback">${ic("back")} All letters</button><article class="a1-letter"><p class="a1-date">${esc(l.d)}</p>${l.x.map(p => `<p>${tap(p)}</p>`).join("")}<button class="a1-btn line" data-a="lsay">${ic("sound")} Listen to Tom</button></article><div class="a1-lq"><h3>${esc(l.q[0])}</h3><div class="a1-opts">${l.q[1].map((o, i) => `<button data-a="lans" data-v="${i}">${esc(o)}</button>`).join("")}</div></div>`; }
    const n = U.filter((_, i) => passed(i)).length; return `<h1 class="a1-h1">Tom’s letters${es("Las cartas de Tom")}</h1><p>Pass a unit challenge to open the next letter. You have ${n} of 12.${es("Pasa el reto de cada unidad para abrir la siguiente carta.")}</p><div class="a1-lets">${U.map((X, i) => `<button data-a="letter" data-v="${i}" ${passed(i) || teacher() ? "" : "disabled"}><svg viewBox="0 0 120 80" aria-hidden="true"><rect width="120" height="80" rx="4" fill="#fff3d6"/><path d="M0 4L60 48 120 4" fill="none" stroke="#c9a86a" stroke-width="3"/>${passed(i) || teacher() ? `<circle cx="60" cy="44" r="13" fill="#d6322e"/>${ART.star(60, 44, 8)}` : `<circle cx="60" cy="44" r="13" fill="#9aa7ad"/>`}</svg><b>Letter ${i + 1}</b><small>${passed(i) || teacher() ? esc(X.letter.d) : "Unit " + (i + 1)}</small></button>`).join("")}</div>`;
  }
  function me() {
    const d = D(), done = U.reduce((a, _, i) => a + doneIn(i), 0), st = Object.values(d.L).reduce((a, b) => a + b, 0), ex = U.every((_, i) => passed(i)) || teacher();
    return `<h1 class="a1-h1">My progress${es("Mi avance")}</h1><div class="a1-stats"><div><b>${done}</b>of 108 lessons</div><div><b>${Object.keys(d.W).length}</b>of 168 words</div><div><b>${st}</b>of 324 stars</div></div>
      <div class="a1-exam"><div><h2>Final A1 test${es("Examen final A1")}</h2><p>${d.exam ? `Best result: ${d.exam}%.` : "36 questions from all the units. You need 70%."} ${ex ? "" : "It opens when you pass all 12 challenges."}</p></div>${ex ? `<button class="a1-btn" data-a="exam">Start the test</button>` : ""}${d.exam >= 70 ? `<button class="a1-btn line" data-a="cert">My certificate</button>` : ""}</div>
      ${V.cert && d.exam >= 70 ? `<div class="a1-cert"><p>Teacher Dario · English</p><h2>${esc(d.name || window.TD_ME || "Your name")}</h2><p>finished the A1 Story course with ${d.exam}%</p><p>${new Date(d.exday || Date.now()).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</p><small>This is a course certificate. It is not an official Cambridge or CEFR exam.</small></div><label class="a1-f">Name on the certificate<input id="a1-name" value="${esc(d.name || window.TD_ME || "")}" maxlength="60"></label>` : ""}
      <h2>What I can do${es("Lo que ya puedo hacer")}</h2><div class="a1-cans">${U.map((X, i) => `<div><h3>${i + 1}. ${esc(X.t)}</h3><ul class="a1-can">${X.can.map(c => `<li class="${passed(i) ? "on" : ""}">${ic("ok")}<span>${esc(c[0])}</span></li>`).join("")}</ul></div>`).join("")}</div>
      <h2>Settings${es("Ajustes")}</h2><div class="a1-set"><label><input type="checkbox" id="a1-es" ${d.es ? "checked" : ""}> Show Spanish help${es("Mostrar ayuda en español")}</label><label><input type="checkbox" id="a1-slow" ${d.slow ? "checked" : ""}> Slower voices${es("Voces más lentas")}</label><label>Lessons a day <select id="a1-goal">${[1, 2, 3, 5].map(x => `<option ${x === d.goal ? "selected" : ""}>${x}</option>`).join("")}</select></label>${window.TD_CODES ? "" : `<label><input type="checkbox" id="a1-teach" ${d.teach ? "checked" : ""}> Teacher view: open every lesson${es("Vista de maestro: abrir todas las lecciones")}</label>`}</div>`;
  }

  /* ---------- events ---------- */
  function toast(a, b) { const t = document.createElement("div"); t.className = "a1 a1-toast"; t.setAttribute("role", "status"); t.innerHTML = esc(a) + es(b); document.body.appendChild(t); setTimeout(() => t.remove(), 2800); }
  function top() { const r = root.getBoundingClientRect().top; if (r < 0) window.scrollTo(0, window.scrollY + r - 60); }
  function click(e) {
    const b = e.target.closest("[data-a]"); if (!b || b.disabled) return; const a = b.dataset.a, v = b.dataset.v;
    if (a === "gl") return tip(b);
    if (a === "say") return say(v, b.dataset.w); if (a === "slow") return say(v, b.dataset.w, .55);
    if (a === "tab") { V.tab = v; V.letter = -1; V.cert = 0; hush(); draw(); return top(); }
    if (a === "unit") { V.u = +v; const x = root.querySelector(".a1-huts").scrollLeft; draw(); root.querySelector(".a1-huts").scrollLeft = x; return; }
    if (a === "go") { const [u, i] = v.split(",").map(Number); V.u = u; if (!lessonOpen(u, i)) return close(); return start(u, KINDS[i][0]); }
    if (a === "jump") return start(+v - 1, "test");
    if (a === "study") { const u = +v, s = []; [0, 7].forEach(o => { for (let i = 0; i < 7; i++) s.push({ k: "card", u, i: i + o }); s.push(pairsOf(u, take([0, 1, 2, 3, 4, 5, 6].map(i => i + o), 5))); }); take([...Array(14).keys()], 6).forEach((i, j) => s.push(wStep[["hearPic", "picWord", "type"][j % 3]](u, i))); return start(u, "study", s); }
    if (a === "flip") { const [n, i] = v.split(".").map(Number); return start(n - 1, "look", [{ k: "card", u: n - 1, i }]); }
    if (a === "exam") return start(null, "exam", exam()); if (a === "rev") { const s = reviewSteps(); return s.length ? start(null, "rev", s) : draw(); }
    if (a === "wu") { V.wu = +v; return draw(); }
    if (a === "letter") { if (P) { P = null; close(); } V.tab = "letters"; V.letter = +v; draw(); return top(); }
    if (a === "lback") { V.letter = -1; hush(); return draw(); } if (a === "lsay") return say(U[V.letter].letter.x.join(" "), "T", .85);
    if (a === "lans") { const ok = +v === U[V.letter].letter.q[2]; b.parentNode.querySelectorAll("button").forEach(x => x.classList.remove("no")); b.classList.add(ok ? "ok" : "no"); if (ok) b.parentNode.querySelectorAll("button").forEach(x => x.disabled = true); return; }
    if (a === "cert") { if (P) { P = null; box.hidden = true; document.documentElement.classList.remove("a1-lock"); } V.tab = "me"; V.cert = 1; draw(); const c = root.querySelector(".a1-cert"); return c && c.scrollIntoView({ block: "center" }); }
    if (!P) return; if (a === "quit") return close(); if (a === "redo") return start(P.u, P.k, P.k === "exam" ? exam() : null); if (P.done) return; const s = cur();
    if (a === "next") { if (P.k === "look") return close(); return next(); }
    if (a === "check") return check();
    if (a === "opt" && s.res == null) { const i = +v; box.querySelectorAll(".a1-opts button").forEach((x, j) => { x.disabled = true; if (j === s.a) x.classList.add("ok"); else if (j === i) x.classList.add("no"); }); box.querySelector(".a1-opts").classList.add("shown"); const g = box.querySelector(".a1-q .a1-gap"); if (g) { g.textContent = s.o[s.a]; g.classList.add("on"); } return answer(i === s.a, s.full || (s.talk || s.ear || s.pics ? s.shown || (s.talk ? s.o[s.a] : "") : typeof s.o[s.a] === "string" ? s.o[s.a] : "")); }
    if (a === "ti" && s.res == null) { s.sel.push(+v); say(s.tiles[+v]); return tiles(); } if (a === "un" && s.res == null) { s.sel.splice(+v, 1); return tiles(); }
    if (a === "mt") { if (!s.sel) { s.sel = b; b.classList.add("sel"); if (b.dataset.s === "0") say(b.textContent); return; } if (s.sel === b) { b.classList.remove("sel"); s.sel = null; return; } if (s.sel.dataset.s === b.dataset.s) { s.sel.classList.remove("sel"); s.sel = b; b.classList.add("sel"); return; } const o = s.sel; s.sel = null; o.classList.remove("sel"); if (o.dataset.v === v) { [o, b].forEach(x => { x.classList.add("ok"); x.disabled = true; }); say(s.p[+v][0]); if (!--s.left) { s.miss = s.miss || 0; P.n++; if (s.miss < 2) P.ok++; box.querySelector("#a1-foot").innerHTML = footHtml("next"); } } else { s.miss = (s.miss || 0) + 1; [o, b].forEach(x => { x.classList.add("no"); setTimeout(() => x.classList.remove("no"), 450); }); } return; }
    if (a === "line") return lines(s.l + 1); if (a === "all") { hush(); return lines(U[s.u].ep.L.length); }
    if (a === "mute") { noAudio = !noAudio; hush(); if (noAudio && s.ear) { P.q = P.q.filter((x, i) => i < P.i || !x.ear); if (P.i >= P.q.length) return finish(); } return s.res == null ? step() : next(); }
    if (a === "mic") { if (talkStop) return talkStop(); hush(); b.classList.add("on"); b.querySelector("span").textContent = "Listening…"; const hd = box.querySelector("#a1-heard"); hd.textContent = ""; return listen((alts, err) => { if (!P || cur() !== s) return; b.classList.remove("on"); b.querySelector("span").textContent = "Try again"; if (err === "not-allowed" || err === "service-not-allowed" || err === "audio-capture") { recOff = true; return step(); } if (!alts) { hd.innerHTML = "I didn’t hear you. Try again, closer to the phone." + es("No te oí. Intenta otra vez, más cerca del teléfono."); return; } const best = alts.slice().sort((x, y) => like(s.x, y) - like(s.x, x))[0], sc = like(s.x, best); if (sc >= .7) { b.remove(); s.es = null; return answer(true, ""); } hd.innerHTML = `I heard: “${esc(best)}”` + es("Escucha otra vez e inténtalo."); }); }
    if (a === "wdone") { if (!s.good) return toast(`Write at least ${U[s.u].wr.n} sentences.`, `Escribe por lo menos ${U[s.u].wr.n} oraciones.`); return next(); }
  }
  let wt = 0;
  function input(e) {
    const t = e.target, d = D(); if (t.id === "a1-in") { const b = box.querySelector('[data-a="check"]'); if (b) b.disabled = !t.value.trim(); }
    if (t.id === "a1-ta") { d.T[cur().u + 1] = t.value; wcheck(); clearTimeout(wt); wt = setTimeout(save, 600); }
    if (t.id === "a1-q") { V.q = t.value; root.querySelector("#a1-grid").innerHTML = grid(); }
    if (t.id === "a1-name") { d.name = t.value; save(); root.querySelector(".a1-cert h2").textContent = t.value || "Your name"; }
    if (t.type === "checkbox" && /^a1-(es|slow|teach)$/.test(t.id)) { d[t.id.slice(3)] = t.checked ? 1 : 0; save(); draw(); } if (t.id === "a1-goal") { d.goal = +t.value; save(); }
  }
  document.addEventListener("keydown", e => { if (!box || box.hidden || !P) return; if (e.key === "Escape") return close(); if (/^[1-4]$/.test(e.key) && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { const o = box.querySelectorAll(".a1-opts button")[e.key - 1]; if (o && !o.disabled) o.click(); } if (e.key === "Tab") { const f = [...box.querySelectorAll("button:not(:disabled),input,textarea,summary")]; if (!f.length) return; const i = f.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } } });
  function mount(el, st) { store = st; if (root !== el) { root = el; el.classList.add("a1"); el.addEventListener("click", click); el.addEventListener("input", input); const c = current(); V.u = c ? c[0] : 0; } draw(); }
  return { mount, draw, lesson, exam, state: () => ({ V, P }), start, close };
})();

/* ---------- register the view in the site (after My course) ---------- */
(() => {
  if (typeof VIEWS === "undefined" || typeof S === "undefined" || VIEWS.some(x => x[0] === "a1")) return;
  const at = VIEWS.findIndex(x => x[0] === "course"); VIEWS.splice(at + 1, 0, ["a1", "A1 Story", '<path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7v13M16 7v13"/>']);
  const lib = document.getElementById("v-library"); if (lib && !document.getElementById("v-a1")) { const sec = document.createElement("section"); sec.className = "view"; sec.id = "v-a1"; sec.setAttribute("data-nowp", ""); sec.setAttribute("aria-label", "A1 Story"); lib.parentNode.insertBefore(sec, lib); }
  const tabs = document.getElementById("tabs"); if (tabs) tabs.style.gridTemplateColumns = "repeat(" + VIEWS.length + ",1fr)";
  const show = () => { const el = document.getElementById("v-a1"); if (el && location.hash.slice(1) === "a1") A1.mount(el, { get: () => S.a1 || (S.a1 = {}), save: () => save() }); };
  if (typeof render === "function") { const base = render; render = function () { base.apply(this, arguments); show(); }; }
  window.addEventListener("hashchange", show); show();
})();
