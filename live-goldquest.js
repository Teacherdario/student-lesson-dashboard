/* Teacher Dario · Live games (Kahoot-style). The teacher hosts on a big screen or phone, students join with a PIN.
   Uses Firebase through window.TD_FB (set by the login block on the GitHub site). Data: live/{pin} + live/{pin}/players/{uid}. */
(function () {
  if (typeof VIEWS === "undefined") return;
  const LV = ["A1", "A2", "B1", "B2", "C1", "C2"];
  const COLS = ["#e21b3c", "#1368ce", "#d89e00", "#26890c"], SH = ["▲", "◆", "●", "■"];
  const esc = t => String(t == null ? "" : t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const F = () => window.TD_FB;
  const BASE = (() => { try { const c = document.currentScript && document.currentScript.src; return c ? c.replace(/[^/]*$/, "") : ""; } catch (e) { return ""; } })();
  const loaded = {};
  function loadFor(key) {
    let file = null, m;
    const wc = window.WORK && WORK.byKey(key);
    if (wc && (m = /^\D+(\d+)-/.exec(key)) && wc.list[+m[1]]) file = wc.cfg.files + "-s" + wc.list[+m[1]].st + ".js";
    else if ((m = /^th(\d+)-/.exec(key)) && window.THEMES && THEMES.list[+m[1]]) file = "thimg-" + THEMES.list[+m[1]].id + ".js";
    else if ((m = /^(A1|A2|B1|B2|C1|C2)-/.exec(key))) file = "picimg-" + m[1].toLowerCase() + ".js";
    if (!file || loaded[file]) return; loaded[file] = 1;
    const s = document.createElement("script"); s.src = BASE + file; s.onload = () => draw(); document.head.appendChild(s);
  }
  /* ---------- join by PIN, QR code or link ---------- */
  const SITE = "https://teacherdario.github.io/student-lesson-dashboard/";
  const siteURL = () => /github\.io$/.test(location.hostname) ? location.origin + location.pathname : SITE;
  const joinURL = pin => siteURL() + "?pin=" + pin + "#live";
  let qrReady = !!window.qrcode, qrAsked = false;
  function needQR() { if (qrReady || qrAsked) return; qrAsked = true; const s = document.createElement("script"); s.src = BASE + "qr.js"; s.onload = () => { qrReady = true; draw(); }; document.head.appendChild(s); }
  function qrSVG(text) { try { const q = qrcode(0, "M"); q.addData(text); q.make(); return q.createSvgTag({ cellSize: 6, margin: 2, scalable: true, alt: "QR code to join the game" }); } catch (e) { return ""; } }
  const shareText = pin => `🎮 ¡Juego en vivo de Teacher Dario! · Live game\nPIN: ${pin}\nToca para entrar · Tap to join: ${joinURL(pin)}`;
  // A student who opened a join link: remember the PIN until they are signed in, then join by themselves.
  let pending = "";
  try { const p = new URLSearchParams(location.search).get("pin"); if (p && /^\d{6}$/.test(p)) { pending = p; sessionStorage.setItem("td-join", p); const u = new URL(location.href); u.searchParams.delete("pin"); u.hash = "live"; history.replaceState(null, "", u.pathname + u.search + u.hash); } else pending = sessionStorage.getItem("td-join") || ""; } catch (e) { }
  function autoJoin() {
    if (!pending || L.pin || L.busy) return;
    const fb = F(); if (!fb || !fb.auth || !fb.auth.currentUser || !window.TD_ME) return;
    const p = pending; pending = ""; try { sessionStorage.removeItem("td-join"); } catch (e) { }
    if (location.hash !== "#live") location.hash = "live";
    if (window.TD_TEACHER) { L.prefill = p; draw(); return; }
    join(p);
  }
  setInterval(autoJoin, 1000);
  const imgOf = k => k ? ((window.TH_IMG || {})[k] || (window.PIC_IMG || {})[k] || ((window.WORK && WORK.byKey(k)) ? WORK.byKey(k).img(k) : "") || "") : "";
  const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const now = () => Date.now();

  /* ---------- sources ---------- */
  function sources() {
    const out = [];
    (window.THEMES && THEMES.list || []).forEach(t => out.push({ id: "th:" + t.id, src: "Places", name: `${t.em} ${t.en}`, words: lv => t.w.filter(x => x.l <= lv).map(x => ({ w: x.w, es: x.es, m: x.m, e: x.e, k: x.key, l: x.l })) }));
    const P = window.PICDICT && PICDICT.data || {};
    LV.forEach((L, li) => (P[L] || []).forEach(t => out.push({ id: `pd:${L}:${t.ti}`, src: `Picture dictionary ${L}`, name: `${t.em} ${t.en} (${L})`, words: () => t.items.map(x => ({ w: x.w, es: x.es, m: x.m, e: x.e, k: x.key, l: li + 1 })) })));
    (window.WORK ? WORK.courses : []).forEach(c => c.list.forEach(u => out.push({ id: (c.cid === "farm" ? "fm:" : c.cfg.px + ":") + u.id, src: c.cfg.en, name: `${u.em} ${u.ui + 1}. ${u.en}`, words: () => u.w.map(x => ({ w: x.w, es: x.es, m: x.m, e: x.e, k: x.key, l: 1 })) })));
    const lvs = [];
    LV.forEach((L, li) => lvs.push({ id: "voc:" + L, src: QG_VOC, name: "Vocabulary " + L, words: () => { const r = []; try { (window.VOCAB ? VOCAB.units(L) : []).forEach(u => (u.words || []).forEach(x => r.push({ w: x.w, es: x.es, m: "", e: x.e || "", l: li + 1 }))); } catch (e) { } return r; } }));
    LV.forEach((L, li) => lvs.push({ id: "vb:" + L, src: QG_VB, name: "Verbs " + L, words: () => { const r = []; try { (window.VERBS ? VERBS.units(L) : []).forEach(u => (u || []).forEach(v => r.push({ w: v.b, es: v.es, m: "", e: v.s || "", l: li + 1 }))); } catch (e) { } return r; } }));
    return lvs.concat(qSources(), out);
  }
  const QG_VOC = "🧠 Vocabulary by level · Vocabulario por nivel", QG_VB = "🔤 Verbs by level · Verbos por nivel";
  /* ---------- ready-made question sources: B2 First parts, phrasal verbs, word formation ---------- */
  const QG_FCE = "🎓 B2 First (FCE) · exam parts", QG_PV = "🔗 Phrasal verbs", QG_WF = "🧬 Word formation";
  const LET = x => "ABCDEFGH".indexOf(String(x).trim().toUpperCase());
  const firstNum = x => { const m = /\[(\d+)\]/.exec(x || ""); return m ? +m[1] : 1; };
  function around(text, n) {
    const t = String(text).replace(/\n+/g, " "); const i = t.indexOf("[" + n + "]"); if (i < 0) return "";
    let a = i; while (a > 0 && !/[.!?]/.test(t[a - 1])) a--; let b = i; while (b < t.length && !/[.!?]/.test(t[b])) b++;
    return t.slice(a, b + 1).trim().replace("[" + n + "]", "_____").replace(/\[\d+\]/g, "…");
  }
  const uniq = a => a.filter((x, i) => x && a.findIndex(y => String(y).toLowerCase() === String(x).toLowerCase()) === i);
  const mc = (q, right, wrong, extra) => { const o = shuf(uniq([right, ...shuf(uniq(wrong).filter(w => String(w).toLowerCase() !== String(right).toLowerCase())).slice(0, 3)])); return Object.assign({ t: "x", q, k: "", o, a: o.indexOf(right) }, extra || {}); };
  function wfVariants(ans, root) {
    const a = String(ans).toLowerCase(), r = String(root || "").toLowerCase();
    const ADJ = w => /(ful|ous|ive|al|able|ible|ic|less|ary|ing|ed|ent|ant)$/.test(w) || /[^tcr]y$/.test(w), NEG = /^(un|in|im|ir|il|dis)/;
    const ly = w => w.endsWith("y") ? w.slice(0, -1) + "ily" : w.endsWith("ic") ? w + "ally" : w.endsWith("le") ? w.slice(0, -1) + "y" : w + "ly";
    const c = [r];
    if (/ily$/.test(a)) c.push(a.replace(/ily$/, "y")); else if (/ly$/.test(a)) c.push(a.slice(0, -2));
    if (ADJ(a) && !/(ly|ing|ed)$/.test(a)) c.push(ly(a));
    if (NEG.test(a) && ADJ(a)) c.push(a.replace(NEG, "")); else if (ADJ(a) && !/(ly|ing|ed|y)$/.test(a)) c.push("un" + a);
    if (/ent$/.test(a)) c.push(a.replace(/ent$/, "ence")); if (/ence$/.test(a)) c.push(a.replace(/ence$/, "ent")); if (/ant$/.test(a)) c.push(a.replace(/ant$/, "ance"));
    if (/(ful|ous|ive|al|able|ible|ic|less|ing)$/.test(r) || /[^tcr]y$/.test(r)) c.push(ly(r));
    if (/s$/.test(a) && !/ss$/.test(a)) c.push(a.replace(/s$/, ""));
    if (!ADJ(r) && !/(ion|ment|ness|ity|ence|ance|er|or|ism)$/.test(r) && r.length > 3 && !/(e|ng)$/.test(r)) c.push(r + "ing");
    let out = uniq(c).filter(x => x.length > 2 && x !== a);
    if (out.length < 3) { const base = r.replace(/e$/, ""); [r.endsWith("e") ? r + "d" : r + "ed", base + "ing", /s$/.test(a) ? a.replace(/s$/, "") : a + "s", r + "s", /ly$/.test(a) ? a.replace(/ly$/, "") : a + "ly"].forEach(x => { if (out.length < 4 && x.length > 2 && x !== a && !out.includes(x)) out.push(x); }); }
    return out;
  }
  const mcOrd = (q, right, list, extra) => { const o = shuf(uniq([right, ...uniq(list).filter(w => String(w).toLowerCase() !== String(right).toLowerCase()).slice(0, 3)])); return Object.assign({ t: "x", q, k: "", o, a: o.indexOf(right) }, extra || {}); };
  const mcPref = (q, right, primary, secondary, extra) => { const P = shuf(uniq(primary).filter(w => String(w).toLowerCase() !== String(right).toLowerCase())); const S2 = uniq(secondary).filter(w => String(w).toLowerCase() !== String(right).toLowerCase() && !P.some(p => p.toLowerCase() === String(w).toLowerCase())); return mcOrd(q, right, P.concat(S2), extra); };
  const famRoot = r => { const v = r[1] && /en$/.test(r[1]) && r[4] && !/en$/.test(r[4]) ? r[4] : r[1]; return [v, r[2], r[4], r[5]].find(x => x && x.toLowerCase() !== String(r[8]).toLowerCase()) || r[2]; };
  const T = () => (window.FCE && FCE.tests) || [];
  const fceParts = [
    ["uoe1", "Use of English 1 · Multiple-choice cloze", () => T().flatMap(t => { const p = t.r1; if (!p) return []; const n0 = firstNum(p.x); return p.o.map((o, i) => { const q = around(p.x, n0 + i); return q ? Object.assign({ t: "x", q, k: "", o: o.slice(), a: LET(p.a[i]) }) : null; }).filter(Boolean); })],
    ["uoe2", "Use of English 2 · Open cloze", () => T().flatMap(t => { const p = t.r2; if (!p) return []; const n0 = firstNum(p.x), all = p.a.map(a => a[0]); return p.a.map((a, i) => { const q = around(p.x, n0 + i); return q ? mc(q, a[0], all.concat(["the", "it", "of", "which", "so", "as"]), {}) : null; }).filter(Boolean); })],
    ["uoe3", "Use of English 3 · Word formation", () => T().flatMap(t => { const p = t.r3; if (!p) return []; const n0 = firstNum(p.x); return p.a.map((a, i) => { const q = around(p.x, n0 + i); return q ? mcOrd(q + "  (" + p.w[i] + ")", a[0], wfVariants(a[0], p.w[i]), {}) : null; }).filter(Boolean); })],
    ["uoe4", "Use of English 4 · Key word transformations", () => T().flatMap(t => (t.r4 || []).map(r => { const right = r[3][0] + " " + r[4][0]; return mc(`${r[0]}\n→ ${r[2].replace("____", "_____")}  (${r[1]})`, right, [r[4][0] + " " + r[3][0], r[4][0], r[3][0], (r[3][1] || r[3][0]) + " " + r[4][0].split(" ").reverse().join(" ")], {}); }))],
    ["r5", "Reading 5 · Multiple choice", () => T().flatMap(t => { const p = t.r5; if (!p) return []; const x = p.t + "\n\n" + p.x.join("\n\n"); return p.q.map(q => ({ t: "x", q: q[0], k: "", o: q[1].slice(), a: LET(q[2]), x })); })],
    ["r6", "Reading 6 · Gapped text", () => T().flatMap(t => { const p = t.r6; if (!p) return []; const n0 = firstNum(p.x.join(" ")); return p.a.split("").map((L2, i) => { const n = n0 + i; const para = p.x.find(x => x.includes("[" + n + "]")) || ""; return mc(`Which sentence fits gap (${n})?`, p.o[LET(L2)], p.o, { x: para.replace("[" + n + "]", "(" + n + ") ________").replace(/\[\d+\]/g, "…") }); }); })],
    ["r7", "Reading 7 · Multiple matching", () => T().flatMap(t => { const p = t.r7; if (!p) return []; const nm = p.s.map(s => s[0].split(" · ")[0]); const x = p.s.map(s => s[0] + "\n" + s[1]).join("\n\n"); return p.q.map(q => mc("Which person… " + q[0], nm[LET(q[1])], nm, { x })); })],
    ["l1", "Listening 1 · Short extracts", () => T().flatMap(t => (t.l1 || []).map(q => ({ t: "x", q: q[0], k: "", o: q[2].slice(), a: LET(q[3]), au: q[1] })))],
    ["l2", "Listening 2 · Sentence completion", () => T().flatMap(t => { const p = t.l2; if (!p) return []; const all = p.q.map(q => q[1][0]); return p.q.map(q => mc(q[0], q[1][0], all, { au: p.s })); })],
    ["l3", "Listening 3 · Multiple matching", () => T().flatMap(t => { const p = t.l3; if (!p) return []; return p.a.split("").map((L2, i) => mc(`Speaker ${i + 1}: ${p.w}`, p.o[LET(L2)], p.o, { au: p.s[i] })); })],
    ["l4", "Listening 4 · Interview", () => T().flatMap(t => { const p = t.l4; if (!p) return []; return p.q.map(q => ({ t: "x", q: q[0], k: "", o: q[1].slice(), a: LET(q[2]), au: p.s })); })]
  ];
  function pvQs(l) {
    try { if (window.TOOLS && TOOLS.moreReady) TOOLS.moreReady(); } catch (e) { }
    const list = (window.TOOLS && TOOLS.LEX && TOOLS.LEX.pvList && TOOLS.LEX.pvList[l]) || []; const names = list.map(r => r[0]);
    const PARTS = ["up", "down", "out", "off", "on", "in", "over", "away", "back", "through", "across", "about"];
    return list.map((r, i) => { const k = i % 4, plain = String(r[3]).replace(/\*\*/g, "");
      if (k === 0) return mc(`How do you say “${r[2]}” in English?`, r[0], names, { es: r[2] });
      if (k === 1) return mc(`Which phrasal verb means: “${r[1]}”?`, r[0], names, { es: r[2] });
      if (k === 2 && /\*\*/.test(r[3])) return mc(String(r[3]).replace(/\*\*(.+?)\*\*/g, "_____"), r[0], names, { es: r[2] });
      const p = r[0].split(" "); return mc(`${p[0]} _____ ${p.slice(2).join(" ")}  =  ${r[1]}`, p[1], PARTS, { es: plain }); });
  }
  function wfQs(l) {
    const F = ((window.TOOLS && TOOLS.LEX && TOOLS.LEX.FAM) || {})[l] || [];
    const a = F.map(r => mcPref(`${r[7]}  (${String(famRoot(r)).toUpperCase()})`, r[8], [r[1], r[2], r[3], r[4], r[5], r[6]], wfVariants(r[8], famRoot(r)), { es: r[0] }));
    const b = ((window.DICT_DATA || {}).wb || []).filter(r => r[0] === l).map(r => mcOrd(`${String(r[1]).replace(/_{3,}/g, "_____")}  (${r[2]})`, r[3], wfVariants(r[3], r[2]), {}));
    return a.concat(b).filter(q => q.o.length >= 2);
  }
  function qSources() {
    const out = [];
    if (T().length) fceParts.forEach(p => out.push({ id: "fce:" + p[0], src: QG_FCE, name: p[1], qs: p[2] }));
    LV.forEach(l => out.push({ id: "pv:" + l, src: QG_PV, name: "Phrasal verbs " + l, qs: () => pvQs(l) }));
    LV.forEach(l => out.push({ id: "wf:" + l, src: QG_WF, name: "Word formation " + l, qs: () => wfQs(l) }));
    return out;
  }
  const TYPES = [["mix", "🔀 Mixed"], ["pic", "🖼️ Picture → word"], ["es", "🇲🇽 Spanish → English"], ["def", "📖 Meaning → word"], ["gap", "✏️ Complete the sentence"], ["ana", "🔤 Anagram"], ["miss", "🎯 Missing letters"], ["ord", "🧩 Sentence builder"], ["wg", "🧩 Word games mix"]];
  const scr = w => { let s = w; for (let k = 0; k < 15 && s === w; k++) s = shuf(w.split("")).join(""); return s; };
  function hide(w) { const ch = w.split(""), idx = shuf(ch.map((c, i) => i).filter(i => /[a-z]/i.test(ch[i]))).slice(0, Math.max(1, Math.round(ch.length * .45))); return ch.map((c, i) => idx.includes(i) ? "_" : c).join(" "); }
  function orders(e) {
    const t = e.trim().split(/\s+/), right = t.join(" "), set = new Set([right]), out = [];
    for (let k = 0; k < 40 && out.length < 3; k++) { const c = t.slice(); const i = Math.floor(Math.random() * (c.length - 1)); let j = Math.floor(Math.random() * c.length); if (j === i) j = i + 1; [c[i], c[j]] = [c[j], c[i]]; if (k > 20) { const a = Math.floor(Math.random() * c.length), b = Math.floor(Math.random() * c.length);[c[a], c[b]] = [c[b], c[a]]; } const s = c.join(" "); if (!set.has(s)) { set.add(s); out.push(s); } }
    return { t, right, wrong: out };
  }
  let TX = [];
  function buildQuestions(cfg) {
    const S = sources().filter(s => cfg.src.includes(s.id)); const lv = LV.indexOf(cfg.lv) + 1;
    let ready = []; S.filter(s => s.qs).forEach(s => { try { ready.push(...s.qs().filter(q => q && q.o && q.o.length >= 2 && q.a >= 0 && q.a < q.o.length)); } catch (e) { } });
    const wq = buildWordQs(cfg, S.filter(s => s.words), lv);
    const all = shuf(wq.concat(shuf(ready).slice(0, cfg.n))).slice(0, cfg.n);
    TX = []; const idx = v => { const k = JSON.stringify(v); let i = TX.findIndex(x => JSON.stringify(x) === k); if (i < 0) { TX.push(v); i = TX.length - 1; } return i; };
    return all.map(q => { const o = Object.assign({}, q); if (o.x) { o.xi = idx(o.x); delete o.x; } if (o.au) { o.ai = idx(o.au); delete o.au; } return o; });
  }
  function buildWordQs(cfg, S, lv) {
    let pool = []; S.forEach(s => pool.push(...s.words(lv))); const seen = new Set(); pool = pool.filter(x => !seen.has(x.w.toLowerCase()) && seen.add(x.w.toLowerCase()));
    if (pool.length < 4) return [];
    const picks = shuf(pool).slice(0, Math.min(cfg.n, pool.length));
    return picks.map((x, i) => {
      let type = cfg.type === "mix" ? ["pic", "es", "def", "gap"][i % 4] : cfg.type === "wg" ? ["ana", "miss", "ord"][i % 3] : cfg.type;
      const nw = String(x.e || "").trim().split(/\s+/).length;
      if (type === "ord" && !(x.e && nw >= 4 && nw <= 13)) type = "ana";
      if ((type === "ana" || type === "miss") && !/^[a-z]{3,}$/i.test(x.w)) type = "es";
      if (type === "ord") { const r = orders(x.e); if (r.wrong.length >= 2) { const o = shuf([r.right, ...r.wrong]); return { t: "ord", q: `Put the words in order · Ordena las palabras:\n${shuf(r.t).join("  /  ")}`, k: "", o, a: o.indexOf(r.right), es: x.es }; } type = "ana"; }
      if (type === "ana" || type === "miss") {
        const sim = shuf(pool.filter(y => y.w !== x.w && /^[a-z]+$/i.test(y.w))).sort((a, b) => Math.abs(a.w.length - x.w.length) - Math.abs(b.w.length - x.w.length)).slice(0, 3).map(y => y.w);
        const o = shuf([x.w, ...sim]);
        const q = type === "ana" ? `Unscramble the word · Ordena las letras:\n${scr(x.w.toLowerCase()).toUpperCase().split("").join(" ")}${x.es ? `\n(🇲🇽 ${x.es})` : ""}` : `Complete the word · Completa la palabra:\n${hide(x.w.toLowerCase()).toUpperCase()}${x.es ? `\n(🇲🇽 ${x.es})` : ""}`;
        return { t: type, q, k: "", o, a: o.indexOf(x.w), es: x.es };
      }
      if (type === "pic" && !x.k) type = "es";
      if (type === "def" && !x.m) type = "es";
      const re = new RegExp("\\b" + x.w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\w*", "i");
      if (type === "gap" && !re.test(x.e)) type = x.m ? "def" : "es";
      const opts = shuf([x.w, ...shuf(pool.filter(y => y.w !== x.w)).slice(0, 3).map(y => y.w)]);
      const q = type === "pic" ? "What is this? · ¿Qué es?" : type === "es" ? `How do you say “${x.es}” in English?` : type === "def" ? `Which word means: “${x.m}”?` : x.e.replace(re, "_____");
      return { t: type, q, k: type === "pic" || type === "gap" ? x.k : "", o: opts, a: opts.indexOf(x.w), es: x.es };
    });
  }

  /* ---------- state ---------- */
  const L = { pin: null, host: false, game: null, players: [], me: null, uns: [], qRecv: 0, tick: null, err: "", busy: false };
  const cfg = () => { if (!S.liveCfg) S.liveCfg = { src: [], lv: window.TD_LEVEL || "A1", type: "mix", n: 10, secs: 20, allow: [], mode: "classic" }; if (!S.liveCfg.mode) S.liveCfg.mode = "classic"; return S.liveCfg; };
  const store = () => { try { save(); } catch (e) { } };
  function stop() { L.uns.forEach(u => { try { u(); } catch (e) { } }); L.uns = []; clearInterval(L.tick); L.tick = null; }
  let roster = null;
  async function loadRoster() { if (roster || !F()) return; try { const fb = F(); const qs = await fb.getDocs(fb.collection(fb.db, "roster")); roster = []; qs.forEach(d => { const v = d.data(); if (v.name && v.role !== "teacher") roster.push(v.name); }); roster.sort(); draw(); } catch (e) { roster = []; } }

  /* ---------- host ---------- */
  async function create() {
    const fb = F(), c = cfg(); const qs = buildQuestions(c);
    if (!qs.length) { L.err = "Choose at least one theme with 4+ words at this level, or an exam / phrasal verb / word formation set. · Elige al menos un tema."; draw(); return; }
    L.busy = true; draw();
    const pin = String(100000 + Math.floor(Math.random() * 900000));
    const title = sources().filter(s => c.src.includes(s.id)).map(s => s.name).slice(0, 3).join(", ") + (c.src.length > 3 ? "…" : "");
    try {
      await fb.setDoc(fb.doc(fb.db, "live", pin), { host: fb.auth.currentUser.uid, state: "lobby", qi: -1, qAt: 0, secs: c.secs, lv: c.lv, title, mode: c.mode || "classic", allow: c.allow || [], qs: JSON.stringify(qs), tx: JSON.stringify(TX), created: now() });
      L.pin = pin; L.host = true; L.err = ""; watchHost();
    } catch (e) { L.err = "Could not create the game. Check the database rules. · No se pudo crear el juego. " + (e.code || ""); }
    L.busy = false; draw();
  }
  function watchHost() {
    const fb = F(); stop();
    L.uns.push(fb.onSnapshot(fb.doc(fb.db, "live", L.pin), d => { L.game = d.exists() ? Object.assign(d.data(), { Q: JSON.parse(d.data().qs || "[]"), TXT: JSON.parse(d.data().tx || "[]") }) : null; draw(); }));
    L.uns.push(fb.onSnapshot(fb.collection(fb.db, "live", L.pin, "players"), qs => { L.players = []; qs.forEach(d => L.players.push(Object.assign({ id: d.id }, d.data()))); hostAuto(); draw(); }));
    L.tick = setInterval(() => { hostAuto(); const t = document.getElementById("lv-time"); if (t && L.game && L.game.state === "q") t.textContent = Math.max(0, Math.ceil((L.game.qAt + L.game.secs * 1000 - now()) / 1000)); const b = document.querySelector(".lv-tbar i"); if (b && L.game && L.game.state === "q") b.style.width = Math.max(0, 100 - (now() - L.game.qAt) / (L.game.secs * 10)) + "%"; }, 250);
  }
  const answered = qi => L.players.filter(p => p.ans && p.ans[qi] != null).length;
  function hostAuto() { const g = L.game; if (!L.host || !g || g.state !== "q") return; if (now() > g.qAt + g.secs * 1000 + 600 || (L.players.length && answered(g.qi) >= L.players.length)) setState({ state: "reveal" }); }
  let setting = false;
  async function setState(o) { if (setting) return; setting = true; const fb = F(); try { await fb.setDoc(fb.doc(fb.db, "live", L.pin), o, { merge: true }); } catch (e) { } setting = false; }
  async function closeGame() { const fb = F(); const pin = L.pin; stop(); try { for (const p of L.players) await fb.deleteDoc(fb.doc(fb.db, "live", pin, "players", p.id)); await fb.deleteDoc(fb.doc(fb.db, "live", pin)); } catch (e) { } Object.assign(L, { pin: null, host: false, game: null, players: [] }); draw(); }

  /* ---------- player ---------- */
  async function join(pin) {
    const fb = F(); pin = String(pin || "").replace(/\D/g, ""); if (pin.length !== 6) { L.err = "The PIN has 6 numbers. · El PIN tiene 6 números."; draw(); return; }
    L.busy = true; draw();
    try {
      const g = await fb.getDoc(fb.doc(fb.db, "live", pin));
      if (!g.exists()) throw { msg: "No game with that PIN. · No hay juego con ese PIN." };
      const v = g.data(); if (v.state === "end") throw { msg: "That game has finished. · Ese juego ya terminó." };
      const me = String(window.TD_ME || "player"); if (v.allow && v.allow.length && !v.allow.includes(me)) throw { msg: "This game is for other students. · Este juego es para otros alumnos." };
      const uid = fb.auth.currentUser.uid; const ref = fb.doc(fb.db, "live", pin, "players", uid);
      const old = await fb.getDoc(ref); if (!old.exists()) { const ch = CH[Math.floor(Math.random() * 12)]; await fb.setDoc(ref, { name: me, score: 0, ans: {}, joined: now(), gold: 0, fx: [], ev: [], ch, chs: [ch] }); }
      L.pin = pin; L.host = false; L.err = ""; stop();
      L.uns.push(fb.onSnapshot(fb.doc(fb.db, "live", pin), d => { const pv = L.game; L.game = d.exists() ? Object.assign(d.data(), { Q: JSON.parse(d.data().qs || "[]"), TXT: JSON.parse(d.data().tx || "[]") }) : null; if (L.game && (!pv || pv.qi !== L.game.qi || pv.state !== L.game.state) && L.game.state === "q") L.qRecv = now(); if (L.game && L.game.Q[L.game.qi]) loadFor(L.game.Q[L.game.qi].k); draw(); }));
      L.uns.push(fb.onSnapshot(ref, d => { L.me = d.exists() ? d.data() : null; draw(); }));
      L.uns.push(fb.onSnapshot(fb.collection(fb.db, "live", pin, "players"), qs => { L.players = []; qs.forEach(d => L.players.push(Object.assign({ id: d.id }, d.data()))); draw(); }));
      L.tick = setInterval(() => { const t = document.getElementById("lv-time"); if (t && L.game && L.game.state === "q") t.textContent = Math.max(0, Math.ceil((L.qRecv + L.game.secs * 1000 - now()) / 1000)); }, 300);
    } catch (e) { L.err = e.msg || ("Could not join. · No se pudo entrar. " + (e.code || "")); }
    L.busy = false; draw();
  }
  async function answer(o) {
    const g = L.game, fb = F(); if (!g || g.state !== "q" || !L.me || (L.me.ans && L.me.ans[g.qi] != null)) return;
    const q = g.Q[g.qi]; const t = now() - L.qRecv, ok = o === q.a; const gq = g.mode === "gold"; const pts = gq ? 0 : ok ? Math.max(500, Math.round(1000 - 500 * t / (g.secs * 1000))) : 0;
    if (gq && ok) CHEST[g.qi] = { opts: [roll(), roll(), roll()], pick: null, target: null };
    const ans = Object.assign({}, L.me.ans || {}); ans[g.qi] = { o, p: pts };
    L.me = Object.assign({}, L.me, { ans, score: (L.me.score || 0) + pts }); draw();
    try { await fb.setDoc(fb.doc(fb.db, "live", L.pin, "players", fb.auth.currentUser.uid), { ans, score: L.me.score }, { merge: true }); } catch (e) { }
  }
  function leave() { stop(); Object.assign(L, { pin: null, game: null, me: null, players: [] }); draw(); }

  /* ---------- views ---------- */
  const isGold = () => !!(L.game && L.game.mode === "gold");
  const meP = () => { const uid = F() && F().auth.currentUser ? F().auth.currentUser.uid : ""; const p = L.players.find(x => x.id === uid) || {}; return Object.assign({ id: uid }, p, L.me || {}); };
  function eff(p) { if (!isGold()) return p.score || 0; let v = (p.gold || 0) + (p.fx || []).reduce((t, f) => t + (f.a || 0), 0); L.players.forEach(o => { if (o.id !== p.id) (o.fx || []).forEach(f => { if (f.t === p.id) v -= f.a || 0; }); }); return Math.max(0, Math.round(v)); }
  const sc = p => eff(p);
  const unit = () => isGold() ? "🪙" : "pts";
  const rank = () => L.players.slice().sort((a, b) => sc(b) - sc(a));
  const board = (n, meName) => `<ol class="lv-board">${rank().slice(0, n).map((p, i) => `<li class="${p.name === meName ? "me" : ""}"><span>${i + 1}</span>${isGold() && p.ch ? `<i class="lv-ch">${p.ch}</i>` : ""}<b>${esc(p.name)}</b><em>${sc(p)} ${unit()}</em></li>`).join("")}</ol>`;

  /* ---------- 🪙 Gold Quest (Blooket style): a correct answer opens 3 chests ---------- */
  const CH = ["🐶", "🐱", "🐰", "🐸", "🐵", "🐼", "🐨", "🐯", "🦁", "🐮", "🐷", "🐔", "🦄", "🐉", "🦖", "🦉", "🦊", "🐙", "🦈", "🐲", "👑", "🤖", "👻", "🧙"];
  const CHEST = {};
  const OUT = [[10, "g", 10], [12, "g", 20], [10, "g", 30], [8, "g", 40], [6, "g", 50], [4, "g", 75], [6, "x2"], [3, "x3"], [8, "l", .25], [4, "l", .5], [12, "steal"], [5, "swap"], [8, "none"], [6, "char"]];
  function roll() { const tot = OUT.reduce((t, o) => t + o[0], 0); let r = Math.random() * tot; for (const o of OUT) { r -= o[0]; if (r <= 0) return o.slice(1); } return ["none"]; }
  const outTxt = o => o[0] === "g" ? `+${o[1]} 🪙` : o[0] === "x2" ? "×2 Double · Doble" : o[0] === "x3" ? "×3 Triple" : o[0] === "l" ? `−${o[1] * 100}% 💸` : o[0] === "steal" ? "🦊 Steal 25% · Robar" : o[0] === "swap" ? "🔄 Swap · Intercambiar" : o[0] === "char" ? "🐉 New character · Personaje" : "😶 Nothing · Nada";
  const outIc = o => o[0] === "g" ? "🪙" : o[0] === "x2" || o[0] === "x3" ? "✨" : o[0] === "l" ? "💸" : o[0] === "steal" ? "🦊" : o[0] === "swap" ? "🔄" : o[0] === "char" ? "🐉" : "😶";
  async function pickChest(i) {
    const g = L.game, c = g && CHEST[g.qi]; if (!c || c.pick != null) return;
    c.pick = i; const o = c.opts[i];
    if ((o[0] === "steal" || o[0] === "swap") && !L.players.some(p => p.id !== meP().id && sc(p) > 0)) c.opts[i] = o[0] === "steal" ? ["g", 25] : ["g", 15];
    if (o[0] === "steal" || o[0] === "swap") { if (c.opts[i][0] === o[0]) { draw(); return; } }
    await applyChest();
  }
  async function applyChest(targetId) {
    const g = L.game, c = CHEST[g.qi], o = c.opts[c.pick], me = meP(), fb = F();
    const my = sc(me); let gold = me.gold || 0, fx = (me.fx || []).slice(), ev = (me.ev || []).slice(-8), ch = me.ch, chs = (me.chs || []).slice(); let txt = "";
    const nm = String(window.TD_ME || me.name || "");
    if (o[0] === "g") { gold += o[1]; txt = `${nm} found +${o[1]} 🪙`; }
    else if (o[0] === "x2") { gold += my; txt = `${nm} doubled their gold ✨ ×2`; }
    else if (o[0] === "x3") { gold += 2 * my; txt = `${nm} tripled their gold ✨ ×3`; }
    else if (o[0] === "l") { gold -= Math.round(my * o[1]); txt = `${nm} lost ${o[1] * 100}% 💸`; }
    else if (o[0] === "char") { const free = CH.filter(x => !chs.includes(x)); const n = free[Math.floor(Math.random() * free.length)] || "🐉"; ch = n; chs.push(n); gold += 15; c.newCh = n; txt = `${nm} unlocked a new character ${n} (+15 🪙)`; }
    else if (o[0] === "steal" || o[0] === "swap") {
      const t = L.players.find(p => p.id === targetId); if (!t) return; const tv = sc(t);
      const a = o[0] === "steal" ? Math.max(1, Math.round(tv * .25)) : tv - my;
      fx.push({ t: t.id, a, k: o[0], q: g.qi }); c.target = t.name; c.amt = a;
      txt = o[0] === "steal" ? `${nm} 🦊 stole ${a} 🪙 from ${t.name}` : `${nm} 🔄 swapped gold with ${t.name}`;
    } else txt = `${nm} opened an empty chest 😶`;
    ev.push({ at: now(), t: txt });
    const ans = Object.assign({}, me.ans || {}); if (ans[g.qi]) ans[g.qi] = Object.assign({}, ans[g.qi], { c: o[0] });
    L.me = Object.assign({}, L.me, { gold, fx, ev, ch, chs, ans }); c.done = true; draw();
    try { await fb.setDoc(fb.doc(fb.db, "live", L.pin, "players", fb.auth.currentUser.uid), { gold, fx, ev, ch, chs, ans }, { merge: true }); } catch (e) { }
  }
  function chestHTML() {
    const g = L.game, c = CHEST[g.qi]; if (!c) return "";
    if (c.pick == null) return `<div class="card lv-gq"><h2>✅ Correct! Choose a chest · ¡Elige un cofre!</h2><div class="lv-chests">${[0, 1, 2].map(i => `<button type="button" class="lv-chest" data-lv="chest" data-v="${i}">🎁</button>`).join("")}</div></div>`;
    const o = c.opts[c.pick];
    if ((o[0] === "steal" || o[0] === "swap") && !c.done) { const me = meP(); const others = L.players.filter(p => p.id !== me.id).sort((a, b) => sc(b) - sc(a));
      return `<div class="card lv-gq"><h2>${o[0] === "steal" ? "🦊 Steal 25% from… · Roba a…" : "🔄 Swap gold with… · Intercambia con…"}</h2><div class="lv-targets">${others.map(p => `<button type="button" class="lv-tg" data-lv="target" data-v="${esc(p.id)}"><i>${p.ch || "🙂"}</i><b>${esc(p.name)}</b><em>${sc(p)} 🪙</em></button>`).join("")}</div></div>`; }
    return `<div class="card lv-gq"><div class="lv-chests open">${c.opts.map((x, i) => `<div class="lv-chest ${i === c.pick ? "me" : "off"}"><span>${outIc(x)}</span><small>${esc(outTxt(x))}</small></div>`).join("")}</div>
      <h2>${o[0] === "steal" ? `🦊 You stole ${c.amt} 🪙 from ${esc(c.target || "")}!` : o[0] === "swap" ? `🔄 You swapped with ${esc(c.target || "")}!` : o[0] === "char" ? `New character · Nuevo personaje: <span class="lv-bigch">${c.newCh || ""}</span>` : esc(outTxt(o))}</h2><p class="sub">Wait for the next question · Espera la siguiente pregunta</p></div>`;
  }
  function feedHTML() { const ev = []; L.players.forEach(p => (p.ev || []).forEach(e => ev.push(e))); ev.sort((a, b) => b.at - a.at); return ev.length ? `<div class="lv-feed">${ev.slice(0, 6).map(e => `<div>${esc(e.t)}</div>`).join("")}</div>` : ""; }
  function qBlock(q, big) {
    if (q.k) loadFor(q.k); const im = imgOf(q.k); const tx = (L.game && L.game.TXT) || [];
    const ctx = q.xi != null && tx[q.xi] ? `<details class="lv-ctx" open><summary>📖 Text · Texto</summary><div>${esc(tx[q.xi]).replace(/\n/g, "<br>")}</div></details>` : "";
    const au = q.ai != null && tx[q.ai] ? `<div class="lv-au"><button type="button" class="btn" data-lv="play" data-v="${q.ai}">🔊 Play the audio · Escuchar</button><button type="button" class="btn ghost" data-lv="stopau">⏹</button><span class="sub">${big ? "Play it for the class, twice. · Ponlo dos veces." : "Listen to the teacher's screen or tap to play. · Escucha o toca para reproducir."}</span></div>` : "";
    return `${q.t === "pic" ? `<div class="lv-img">${im ? `<img src="${im}" alt="">` : '<span>🖼️</span>'}</div>` : ""}${au}${ctx}<h2 class="lv-q${big ? " big" : ""}">${esc(q.q).replace(/\n/g, "<br>")}</h2>`;
  }
  function playAudio(lines) {
    try {
      const sy = window.speechSynthesis; if (!sy) return; sy.cancel();
      const vs = sy.getVoices().filter(v => /^en/i.test(v.lang)); const pick = (sp, i) => vs.length ? vs[(sp === "F" ? 1 : 0) % vs.length] || vs[0] : null;
      const arr = Array.isArray(lines) ? lines : [["M", String(lines)]];
      (Array.isArray(arr[0]) && Array.isArray(arr[0][0]) ? arr.flat() : arr).forEach((ln, i) => { const sp = Array.isArray(ln) ? ln[0] : "M", t = Array.isArray(ln) ? ln[1] : String(ln); const u = new SpeechSynthesisUtterance(t); u.lang = "en-GB"; u.rate = 0.95; u.pitch = sp === "F" ? 1.15 : 0.9; const v = pick(sp, i); if (v) u.voice = v; sy.speak(u); });
    } catch (e) { }
  }
  const OPENG = new Set();
  document.addEventListener("toggle", ev => { const d = ev.target; if (d && d.classList && d.classList.contains("lv-src")) { if (d.open) OPENG.add(d.dataset.g); else OPENG.delete(d.dataset.g); } }, true);
  function setupHTML() {
    const c = cfg(), S = sources(); loadRoster();
    const groups = {}; S.forEach(s => (groups[s.src] = groups[s.src] || []).push(s));
    const count = buildCount(c);
    return `<div class="card"><h2>Game mode · Modo de juego</h2><div class="lv-modes">
        <button type="button" class="lv-mode" data-lv="mode" data-v="classic" aria-pressed="${c.mode !== "gold"}"><span>🏁</span><b>Classic · Clásico</b><small>Fast correct answers earn more points (like Kahoot).</small></button>
        <button type="button" class="lv-mode" data-lv="mode" data-v="gold" aria-pressed="${c.mode === "gold"}"><span>🪙</span><b>Gold Quest</b><small>Every correct answer opens 3 chests: win gold, ×2, ×3, lose gold, steal 🦊, swap 🔄, new characters 🐉 or nothing! (like Blooket)</small></button></div></div>
      <div class="card"><h2>1 · Themes · Temas</h2><p class="sub">New: 🧠 Vocabulary and 🔤 Verbs by level are at the top. · Nuevo: vocabulario y verbos por nivel.</p><p class="sub">Pick one or more. · Elige uno o varios.</p>
      ${Object.keys(groups).map(g => `<details class="lv-src" data-g="${esc(g)}" ${OPENG.has(g) || groups[g].some(s => c.src.includes(s.id)) || (g === QG_VOC && !OPENG.size) ? "open" : ""}><summary>${esc(g)} <span class="sub">(${groups[g].filter(s => c.src.includes(s.id)).length}/${groups[g].length})</span></summary><div class="lv-chips">${groups[g].map(s => `<button type="button" class="chip" data-lv="src" data-v="${s.id}" aria-pressed="${c.src.includes(s.id)}">${esc(s.name)}</button>`).join("")}</div></details>`).join("")}</div>
      <div class="card"><h2>2 · Level · Nivel</h2><div class="seg">${LV.map(l => `<button type="button" class="chip" data-lv="lv" data-v="${l}" aria-pressed="${c.lv === l}"><span class="lvl ${l}">${l}</span></button>`).join("")}</div><p class="sub">${count} available · disponibles. The level applies to word themes only.</p></div>
      <div class="card"><h2>3 · Game · Juego</h2><p class="sub">The game type is for word themes. B2 First, phrasal verb and word formation questions keep their own format. For B2 First Reading and Listening, choose 60–90 seconds. · El tipo de juego aplica a los temas de palabras. Para Reading y Listening elige 60–90 segundos.</p><div class="seg">${TYPES.map(([k, l]) => `<button type="button" class="chip" data-lv="type" data-v="${k}" aria-pressed="${c.type === k}">${l}</button>`).join("")}</div>
        <div class="row lv-row"><span>Questions · Preguntas</span>${[5, 10, 15, 20].map(n => `<button type="button" class="chip sm" data-lv="n" data-v="${n}" aria-pressed="${c.n === n}">${n}</button>`).join("")}</div>
        <div class="row lv-row"><span>Seconds · Segundos</span>${[10, 20, 30, 45, 60, 90].map(n => `<button type="button" class="chip sm" data-lv="secs" data-v="${n}" aria-pressed="${c.secs === n}">${n}</button>`).join("")}</div></div>
      <div class="card"><h2>4 · Players · Jugadores</h2><p class="sub">Leave all unselected to let any of your students join. · Si no eliges, entra cualquier alumno.</p>
        <div class="lv-chips">${roster == null ? "Loading…" : roster.length ? roster.map(n => `<button type="button" class="chip sm" data-lv="allow" data-v="${esc(n)}" aria-pressed="${(c.allow || []).includes(n)}">${esc(n)}</button>`).join("") : '<span class="sub">No students yet.</span>'}</div></div>
      ${L.err ? `<p class="lv-err">${esc(L.err)}</p>` : ""}
      <button type="button" class="btn primary lv-big" data-lv="create" ${L.busy || !c.src.length ? "disabled" : ""}>🎮 Create game · Crear juego</button>`;
  }
  function buildCount(c) { const lv = LV.indexOf(c.lv) + 1; const s = new Set(); let q = 0; sources().filter(x => c.src.includes(x.id)).forEach(x => { if (x.words) x.words(lv).forEach(w => s.add(w.w.toLowerCase())); else { try { q += x.qs().length; } catch (e) { } } }); return s.size + " words" + (q ? ` + ${q} exam / phrasal verb / word formation questions` : ""); }
  function hostHTML() {
    const g = L.game; if (!g) return `<p>Loading… · Cargando…</p>`;
    const head = `<div class="row lv-top"><span class="lv-pin">PIN <b>${L.pin}</b></span><span class="sub">${esc(g.title)} · ${g.lv}</span><button type="button" class="btn ghost" data-lv="close">✕ End game</button></div>`;
    if (g.state === "lobby") { needQR(); const url = joinURL(L.pin); return head + `<div class="lv-lobby"><h2>How to join · Cómo entrar</h2><div class="lv-ways">
      <div class="lv-way"><b>1 · PIN</b><span class="sub">App → 🎮 Live → type the PIN · escribe el PIN</span><div class="lv-bigpin">${L.pin}</div></div>
      <div class="lv-way"><b>2 · QR</b><span class="sub">Scan with the phone camera · Escanea con la cámara</span><div class="lv-qr">${qrReady ? qrSVG(url) : "…"}</div></div>
      <div class="lv-way"><b>3 · Link · Enlace</b><span class="sub">Send it on WhatsApp · Envíalo por WhatsApp</span><code class="lv-url">${esc(url)}</code><div class="lv-share"><button type="button" class="btn" data-lv="copy">📋 Copy · Copiar</button><a class="btn" href="https://wa.me/?text=${encodeURIComponent(shareText(L.pin))}" target="_blank" rel="noopener">🟢 WhatsApp</a>${navigator.share ? '<button type="button" class="btn" data-lv="share">📤 Share · Compartir</button>' : ""}</div></div></div>
      <p><b>${L.players.length}</b> players · jugadores</p><div class="lv-names">${L.players.map(p => `<span>${isGold() && p.ch ? p.ch + " " : ""}${esc(p.name)}</span>`).join("") || '<span class="sub">Waiting for players… · Esperando…</span>'}</div>
      <button type="button" class="btn primary lv-big" data-lv="start" ${L.players.length ? "" : "disabled"}>▶ Start · Empezar (${g.Q.length} questions)</button></div>`; }
    const q = g.Q[g.qi];
    if (g.state === "q") return head + `<div class="lv-qhead"><span>${g.qi + 1}/${g.Q.length}</span><span class="lv-timer" id="lv-time">${g.secs}</span><span>${answered(g.qi)}/${L.players.length} answered</span></div><div class="lv-tbar"><i></i></div>${isGold() ? feedHTML() : ""}${qBlock(q, true)}<div class="lv-opts host">${q.o.map((o, i) => `<div class="lv-opt" style="background:${COLS[i]}"><span>${SH[i]}</span>${esc(o)}</div>`).join("")}</div>`;
    if (g.state === "reveal") { const cnt = [0, 0, 0, 0]; L.players.forEach(p => { const a = p.ans && p.ans[g.qi]; if (a) cnt[a.o]++; }); const mx = Math.max(1, ...cnt);
      return head + `<div class="lv-qhead"><span>${g.qi + 1}/${g.Q.length}</span></div>${qBlock(q, true)}<div class="lv-bars">${q.o.map((o, i) => `<div class="${i === q.a ? "ok" : "no"}"><i style="height:${Math.round(cnt[i] / mx * 100)}%;background:${COLS[i]}"></i><b>${cnt[i]}</b><span>${SH[i]} ${esc(o)}${i === q.a ? " ✓" : ""}</span></div>`).join("")}</div>
        ${isGold() ? feedHTML() : ""}<h3>🏆 Top 5</h3>${board(5)}<button type="button" class="btn primary lv-big" data-lv="next">${g.qi + 1 < g.Q.length ? "Next question · Siguiente ▶" : "🏁 Final results · Resultados"}</button>`; }
    if (g.state === "end") { const r = rank();
      return head + `<div class="lv-podium">${[1, 0, 2].map(i => r[i] ? `<div class="p${i + 1}">${isGold() && r[i].ch ? `<i class="lv-bigch">${r[i].ch}</i>` : ""}<b>${esc(r[i].name)}</b><em>${sc(r[i])} ${unit()}</em><span>${i + 1}</span></div>` : "<div></div>").join("")}</div>${board(50)}
        <div class="row"><button type="button" class="btn primary" data-lv="again">🔁 New game · Nuevo juego</button><button type="button" class="btn ghost" data-lv="close">✕ Close · Cerrar</button></div>`; }
    return head;
  }
  function playHTML() {
    const g = L.game, me = String(window.TD_ME || "");
    if (!g) return `<div class="card lv-wait"><p>The game was closed by the teacher. · El maestro cerró el juego.</p><button type="button" class="btn" data-lv="leave">OK</button></div>`;
    const top = `<div class="row lv-top"><span class="lv-pin">PIN <b>${L.pin}</b></span><span>${isGold() && L.me && L.me.ch ? `<i class="lv-ch">${L.me.ch}</i> ` : ""}<b>${esc(me)}</b> · ${L.me ? sc(meP()) : 0} ${unit()}</span></div>`;
    if (g.state === "lobby") return top + `<div class="card lv-wait"><div class="lv-spin">🎮</div><h2>You're in! · ¡Ya entraste!</h2><p>Wait for the teacher to start. · Espera a que el maestro empiece.</p><p class="sub">${L.players.length} players · jugadores</p></div>`;
    const q = g.Q[g.qi], a = L.me && L.me.ans && L.me.ans[g.qi];
    if (g.state === "q") return top + `<div class="lv-qhead"><span>${g.qi + 1}/${g.Q.length}</span><span class="lv-timer" id="lv-time">${g.secs}</span></div>${qBlock(q)}${a && isGold() ? (a.o === q.a ? chestHTML() : `<div class="card lv-res no"><h2>❌ Not this time · Esta vez no</h2><p>No chest this time. Answer: <b>${esc(q.o[q.a])}</b></p></div>`) : a ? `<div class="card lv-wait"><h2>Answer sent ✔ · Respuesta enviada</h2><p>Wait for the others… · Espera a los demás…</p></div>` : `<div class="lv-opts">${q.o.map((o, i) => `<button type="button" class="lv-opt" style="background:${COLS[i]}" data-lv="ans" data-v="${i}"><span>${SH[i]}</span>${esc(o)}</button>`).join("")}</div>`}`;
    if (g.state === "reveal") { const ok = a && a.o === q.a; const pos = rank().findIndex(p => p.name === me) + 1;
      if (isGold() && ok && CHEST[g.qi]) return top + chestHTML() + `<p class="sub" style="text-align:center">You are <b>#${pos || "–"}</b> of ${L.players.length}</p>${board(5, me)}`;
      if (isGold()) return top + `<div class="card lv-res ${ok ? "ok" : "no"}"><h2>${a ? ok ? "✅ Correct!" : "❌ Not this time · Esta vez no" : "⏰ Time's up · Se acabó el tiempo"}</h2><p>Answer · Respuesta: <b>${esc(q.o[q.a])}</b>${q.es ? ` (${esc(q.es)})` : ""}</p><p>You are <b>#${pos || "–"}</b> of ${L.players.length}</p></div>${board(5, me)}`;
      return top + `<div class="card lv-res ${ok ? "ok" : "no"}"><h2>${a ? ok ? "✅ Correct! · ¡Correcto!" : "❌ Not this time · Esta vez no" : "⏰ Time's up · Se acabó el tiempo"}</h2>${a ? `<p>+${a.p} points</p>` : ""}<p>Answer · Respuesta: <b>${esc(q.o[q.a])}</b>${q.es ? ` (${esc(q.es)})` : ""}</p><p>You are <b>#${pos || "–"}</b> of ${L.players.length}</p></div>`; }
    if (g.state === "end") { const pos = rank().findIndex(p => p.name === me) + 1;
      return top + `<div class="card lv-res ok"><h2>${pos === 1 ? "🥇" : pos === 2 ? "🥈" : pos === 3 ? "🥉" : "🎉"} You finished #${pos} · Quedaste en el lugar ${pos}</h2><p>${L.me ? sc(meP()) : 0} ${isGold() ? "🪙 gold" : "points"}</p>${isGold() && L.me && L.me.chs ? `<p>Your characters · Tus personajes: <span class="lv-bigch">${L.me.chs.join(" ")}</span></p>` : ""}</div>${board(10, me)}<button type="button" class="btn" data-lv="leave">Exit · Salir</button>`; }
    return top;
  }
  function joinHTML() {
    return `<div class="card lv-join"><h2>Join a live game · Entrar a un juego</h2><p class="sub">Type the PIN your teacher shows. · Escribe el PIN que muestra tu maestro.</p>
      <input id="lv-pin" class="lv-pinin" inputmode="numeric" maxlength="6" placeholder="123456" autocomplete="off" value="${esc(L.prefill || "")}"><button type="button" class="btn primary lv-big" data-lv="join" ${L.busy ? "disabled" : ""}>Enter · Entrar</button>${L.err ? `<p class="lv-err">${esc(L.err)}</p>` : ""}</div>`;
  }
  function html() {
    let h = `<div class="head"><div><h1>🎮 Live games</h1><p class="sub">Juegos en vivo · ${window.TD_TEACHER ? "Host a game for your class · Organiza un juego" : "Play with your class · Juega con tu clase"}</p></div></div>`;
    if (!F()) return h + `<div class="card"><p>Live games need a student login, so they work in the <b>Teacher Dario app</b> and on <a href="https://teacherdario.github.io/student-lesson-dashboard/" target="_blank" rel="noopener">teacherdario.github.io/student-lesson-dashboard</a>.</p><p class="sub">Los juegos en vivo funcionan en la app y en el sitio con tu usuario.</p></div>`;
    if (L.pin) return h + (L.host ? hostHTML() : playHTML());
    if (window.TD_TEACHER) return h + `<div class="row" style="margin-bottom:10px"><span class="sub">Or join as a player: · O entra como jugador:</span></div>${setupHTML()}<details class="card" style="margin-top:12px"><summary>Join with a PIN · Entrar con PIN</summary>${joinHTML()}</details>`;
    return h + joinHTML();
  }
  function draw() {
    const s = document.getElementById("v-live"); if (!s) return;
    const a = document.activeElement, keep = a && a.id === "lv-pin" ? a.value : null;
    s.innerHTML = html();
    if (keep != null) { const i = document.getElementById("lv-pin"); if (i) { i.value = keep; i.focus(); } }
  }
  window.LIVE = { draw, build: c => ({ qs: buildQuestions(c), tx: TX }), sources };

  document.addEventListener("click", ev => {
    const b = ev.target.closest && ev.target.closest("[data-lv]"); if (!b) return; const a = b.dataset.lv, c = cfg();
    if (a === "src") { const i = c.src.indexOf(b.dataset.v); if (i < 0) c.src.push(b.dataset.v); else c.src.splice(i, 1); store(); draw(); }
    else if (a === "lv") { c.lv = b.dataset.v; store(); draw(); }
    else if (a === "type") { c.type = b.dataset.v; store(); draw(); }
    else if (a === "mode") { c.mode = b.dataset.v; store(); draw(); }
    else if (a === "chest") pickChest(+b.dataset.v);
    else if (a === "target") { const g = L.game, ch = g && CHEST[g.qi]; if (ch && !ch.done) applyChest(b.dataset.v); }
    else if (a === "n" || a === "secs") { c[a] = +b.dataset.v; store(); draw(); }
    else if (a === "allow") { c.allow = c.allow || []; const i = c.allow.indexOf(b.dataset.v); if (i < 0) c.allow.push(b.dataset.v); else c.allow.splice(i, 1); store(); draw(); }
    else if (a === "create") create();
    else if (a === "start" || a === "next") { try { speechSynthesis.cancel(); } catch (e) { } const g = L.game; if (!g) return; if (g.qi + 1 >= g.Q.length) setState({ state: "end" }); else { const nq = g.Q[g.qi + 1]; if (nq.k) loadFor(nq.k); setState({ state: "q", qi: g.qi + 1, qAt: now() }); } }
    else if (a === "close") { if (L.host) closeGame(); }
    else if (a === "again") { closeGame(); }
    else if (a === "copy") { const u = joinURL(L.pin); (navigator.clipboard ? navigator.clipboard.writeText(shareText(L.pin)) : Promise.reject()).then(() => { b.textContent = "✓ Copied · Copiado"; }).catch(() => { prompt("Copy this link:", u); }); }
    else if (a === "share") { navigator.share({ title: "Teacher Dario · Live game", text: shareText(L.pin) }).catch(() => { }); }
    else if (a === "join") { const i = document.getElementById("lv-pin"); join(i && i.value); }
    else if (a === "ans") answer(+b.dataset.v);
    else if (a === "leave") leave();
    else if (a === "play") { const tx = (L.game && L.game.TXT) || []; playAudio(tx[+b.dataset.v]); }
    else if (a === "stopau") { try { speechSynthesis.cancel(); } catch (e) { } }
  });
  document.addEventListener("keydown", ev => { if (ev.key === "Enter" && ev.target && ev.target.id === "lv-pin") join(ev.target.value); });

  const css = document.createElement("style");
  css.textContent = `
.lv-src{margin:6px 0}.lv-src summary{cursor:pointer;font-weight:800;padding:4px 0}.lv-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
.lv-row{gap:6px;align-items:center;margin-top:10px;flex-wrap:wrap}.lv-row>span{min-width:150px;font-weight:700}
.lv-big{width:100%;min-height:56px;font-size:1.15rem;margin-top:12px}.lv-err{color:#e5484d;font-weight:700}
.lv-top{justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:10px}.lv-pin{background:var(--ink);color:var(--bg);border-radius:10px;padding:4px 12px}.lv-pin b{letter-spacing:.12em}
.lv-lobby{text-align:center}.lv-ways{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;margin:10px 0 14px}.lv-way{border:1px solid var(--line);border-radius:14px;background:var(--surface);padding:12px;display:flex;flex-direction:column;gap:6px;align-items:center;justify-content:flex-start}.lv-way>b{font-size:1.1rem}.lv-way .lv-bigpin{font-size:clamp(2.2rem,4.6vw,3.6rem);letter-spacing:.08em;margin:auto 0}
.lv-qr{width:min(220px,70vw);background:#fff;border-radius:10px;padding:4px}.lv-qr svg{width:100%;height:auto;display:block}.lv-url{font-size:.8rem;word-break:break-all;background:var(--sunken);padding:6px 8px;border-radius:8px}.lv-share{display:flex;gap:6px;flex-wrap:wrap;justify-content:center}.lv-share .btn{min-height:38px;text-decoration:none}.lv-bigpin{font:900 clamp(3rem,12vw,7rem)/1 system-ui;letter-spacing:.12em;margin:10px 0;color:#1f4e9c}
.lv-names{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:10px 0}.lv-names span{background:var(--line);border-radius:20px;padding:6px 14px;font-weight:800;animation:lvpop .3s}
@keyframes lvpop{from{transform:scale(.6);opacity:0}to{transform:none;opacity:1}}
.lv-qhead{display:flex;justify-content:space-between;align-items:center;font-weight:800;margin:6px 0}.lv-timer{display:grid;place-items:center;width:56px;height:56px;border-radius:28px;background:#7048e8;color:#fff;font-size:1.4rem}
.lv-tbar{height:8px;background:var(--line);border-radius:4px;overflow:hidden}.lv-tbar i{display:block;height:100%;width:100%;background:#7048e8;transition:width .25s linear}
.lv-img{width:min(520px,100%,calc(34vh*4/3));margin:10px auto;aspect-ratio:4/3;border-radius:16px;overflow:hidden;background:var(--line);display:grid;place-items:center;font-size:4rem}.lv-img img{width:100%;height:100%;object-fit:cover}
.lv-q{text-align:center;font-size:clamp(1.2rem,3.5vw,1.8rem);margin:12px 0}.lv-q.big{font-size:clamp(1.4rem,4vw,2.4rem)}
.lv-opts{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}
.lv-opt{display:flex;align-items:center;gap:10px;min-height:76px;border:0;border-radius:14px;color:#fff;font:800 clamp(1rem,3vw,1.35rem) system-ui;padding:10px 14px;text-align:left;cursor:pointer;box-shadow:0 4px 0 #0003}
.lv-opt span{font-size:1.4rem}.lv-opts.host .lv-opt{cursor:default;min-height:90px}
.lv-bars{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;align-items:end;height:220px;margin:10px 0}.lv-bars>div{display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%;gap:4px}.lv-bars i{width:70%;min-height:4px;border-radius:8px 8px 0 0}.lv-bars .no{opacity:.45}.lv-bars span{font-size:.85rem;text-align:center;font-weight:700}
.lv-board{list-style:none;padding:0;margin:8px 0;display:grid;gap:6px}.lv-board li{display:flex;gap:10px;align-items:center;background:var(--surface,var(--bg));border:1px solid var(--line);border-radius:12px;padding:8px 12px}.lv-board li.me{border-color:#1c7ed6;background:#1c7ed61a}.lv-board span{width:28px;font-weight:900}.lv-board b{flex:1}.lv-board em{font-style:normal;font-weight:900}
.lv-podium{display:grid;grid-template-columns:1fr 1fr 1fr;align-items:end;gap:10px;height:260px;margin:10px 0}.lv-podium>div{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;border-radius:14px 14px 0 0;color:#fff;padding:8px;text-align:center}
.lv-podium .p1{height:100%;background:#d89e00}.lv-podium .p2{height:75%;background:#8a8f98}.lv-podium .p3{height:55%;background:#b0642a}.lv-podium span{font:900 2rem system-ui}.lv-podium em{font-style:normal}
.lv-wait,.lv-join{text-align:center}.lv-spin{font-size:3rem;animation:lvb 1s infinite alternate}@keyframes lvb{to{transform:translateY(-8px)}}
.lv-pinin{width:100%;max-width:320px;font:900 2.2rem system-ui;letter-spacing:.2em;text-align:center;padding:10px;border:2px solid var(--line);border-radius:14px;background:var(--surface,var(--bg));color:inherit;margin:10px auto;display:block}
.lv-res.ok{border-color:#26890c}.lv-res.no{border-color:#e21b3c}.lv-res{text-align:center;border-width:2px}
.lv-ctx{border:1px solid var(--line);border-radius:12px;background:var(--surface,var(--bg));margin:8px 0;padding:6px 12px}.lv-ctx summary{cursor:pointer;font-weight:800}.lv-ctx div{max-height:34vh;overflow:auto;line-height:1.55;font-size:.95rem;margin-top:6px}
.lv-au{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;margin:8px 0}
.lv-modes{display:grid;grid-template-columns:1fr 1fr;gap:10px}.lv-mode{display:flex;flex-direction:column;align-items:flex-start;gap:4px;text-align:left;border:2px solid var(--line);background:var(--surface,var(--bg));color:inherit;border-radius:14px;padding:12px;font:inherit;cursor:pointer}.lv-mode span{font-size:2rem}.lv-mode b{font-size:1.1rem}.lv-mode small{color:var(--muted)}.lv-mode[aria-pressed=true]{border-color:#7048e8;background:#7048e81a}
.lv-gq{text-align:center;border:2px solid #d89e00}.lv-chests{display:flex;gap:12px;justify-content:center;margin:12px 0}.lv-chests button.lv-chest{width:min(28vw,130px);aspect-ratio:1;border:0;border-radius:18px;background:linear-gradient(#ffcf33,#d89e00);font-size:clamp(2.6rem,9vw,4rem);cursor:pointer;box-shadow:0 6px 0 #a06f00;animation:lvb .8s infinite alternate}
.lv-chests.open .lv-chest{width:min(28vw,140px);aspect-ratio:1;border-radius:18px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;background:var(--line);padding:6px}.lv-chests.open .lv-chest span{font-size:2.4rem}.lv-chests.open .lv-chest small{font-weight:800;font-size:.8rem}.lv-chests.open .me{background:#ffe27a;outline:3px solid #d89e00}.lv-chests.open .off{opacity:.5}
.lv-targets{display:grid;gap:8px;margin-top:10px}.lv-tg{display:flex;align-items:center;gap:10px;border:2px solid var(--line);border-radius:12px;background:var(--surface,var(--bg));color:inherit;padding:10px 12px;font:inherit;cursor:pointer}.lv-tg i{font-style:normal;font-size:1.6rem}.lv-tg b{flex:1;text-align:left}.lv-tg em{font-style:normal;font-weight:900}
.lv-ch{font-style:normal;font-size:1.3rem}.lv-bigch{font-size:2.2rem;font-style:normal}.lv-feed{display:grid;gap:4px;margin:8px 0;padding:8px 12px;border-radius:12px;background:#fff8dd;border:1px solid #f5c518;font-weight:700;font-size:.95rem;color:#5a4a00}
@media(max-width:600px){.lv-modes{grid-template-columns:1fr}.lv-opts{grid-template-columns:1fr}.lv-bars{height:170px}}`;
  document.head.appendChild(css);

  if (!VIEWS.some(v => v[0] === "live")) {
    VIEWS.push(["live", "Live", '<path d="M6 11h4M8 9v4M15 12h.01M18 10h.01"/><path d="M17.3 5H6.7a4 4 0 00-4 3.6l-.7 6.9A2.6 2.6 0 004.6 18c.9 0 1.7-.4 2.2-1.1L8.5 15h7l1.7 1.9c.5.7 1.3 1.1 2.2 1.1a2.6 2.6 0 002.6-2.5l-.7-6.9A4 4 0 0017.3 5z"/>']);
    const lib = document.getElementById("v-library");
    if (lib && !document.getElementById("v-live")) { const sec = document.createElement("section"); sec.className = "view"; sec.id = "v-live"; sec.setAttribute("aria-label", "Live games"); lib.parentNode.appendChild(sec); }
    const tabs = document.getElementById("tabs"); if (tabs) tabs.style.gridTemplateColumns = "repeat(" + VIEWS.length + ",1fr)";
    if (typeof render === "function") { const base = render; render = function () { base.apply(this, arguments); if (curView() === "live") draw(); }; try { render(); } catch (e) { } }
  }
})();
