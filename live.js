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
  const shareText = pin => `🎮 ¡Juego en vivo de Smart Results! · Live game\nPIN: ${pin}\nToca para entrar · Tap to join: ${joinURL(pin)}`;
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
    if (window.LANGCENTER && window.LC_DATA) { const LCm = LANGCENTER.L, U = LC_DATA.units, T0 = LANGCENTER.TOPICS || {}, NL = ["ja", "ko", "zh", "hi"];
      Object.keys(LCm).forEach(tg => Object.keys(U).sort((x, y) => { const p = s => s.split("-"); const [a1, b1] = p(x), [a2, b2] = p(y); return a1 === a2 ? b1 - b2 : a1 < a2 ? -1 : 1; }).forEach(uid => { const lv = uid.split("-")[0], n = +uid.split("-")[1], tp = (T0[lv] || [])[n - 1] || {};
        out.push({ id: `lc:${tg}:${uid}`, src: `🌍 ${LCm[tg].f} ${LCm[tg].n}${LCm[tg].e !== LCm[tg].n ? " · " + LCm[tg].e : ""}`, name: `${uid} ${tp.es || ""}${tp.en && tp.en !== tp.es ? " · " + tp.en : ""}`,
          words: () => U[uid].words.filter(x => x[tg]).map(x => { const v = x[tg], sc = Array.isArray(v) ? v[0] : v, ro = Array.isArray(v) ? v[1] : "", g = tg === "es" ? x.en : Array.isArray(x.es) ? x.es[0] : x.es;
            return { w: NL.includes(tg) ? ro : sc, es: g, m: NL.includes(tg) ? sc : "", e: "", l: 1 }; }) }); })); }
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
  const TYPES = [["mix", "🔀 Mixed"], ["pic", "🖼️ Picture → word"], ["es", "🇲🇽 Spanish → English"], ["def", "📖 Meaning → word"], ["gap", "✏️ Complete the sentence"], ["ana", "🔤 Anagram"], ["miss", "🪢 Hangman · Missing letters"], ["ord", "🧩 Sentence builder"], ["wg", "🧩 Word games mix"]];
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
    const sentOk = x => { const n = String(x.e || "").trim().split(/\s+/).length; return !!x.e && n >= 4 && n <= 13; };
    const playable = ["ana", "miss"].includes(cfg.type) ? pool.filter(x => /^[a-z]{3,}$/i.test(x.w)) : cfg.type === "ord" ? pool.filter(sentOk) : cfg.type === "wg" ? pool.filter(x => /^[a-z]{3,}$/i.test(x.w) || sentOk(x)) : pool;
    const picks = shuf(playable.length >= 4 ? playable : pool).slice(0, Math.min(cfg.n, pool.length));
    return picks.map((x, i) => {
      let type = cfg.type === "mix" ? ["pic", "es", "def", "gap"][i % 4] : cfg.type === "wg" ? ["ana", "miss", "ord"][i % 3] : cfg.type;
      const nw = String(x.e || "").trim().split(/\s+/).length;
      if (type === "ord" && !(x.e && nw >= 4 && nw <= 13)) type = "ana";
      if ((type === "ana" || type === "miss") && !/^[a-z]{3,}$/i.test(x.w)) type = "es";
      if (type === "ord") { const r = orders(x.e); if (r.wrong.length >= 2) { const o = shuf([r.right, ...r.wrong]); const tk = shuf(r.t); return { t: "ord", q: `Put the words in order · Ordena las palabras:\n${tk.join("  /  ")}`, k: "", o, a: o.indexOf(r.right), es: x.es, tk, w: r.right, cl: x.xs || "" }; } type = "ana"; }
      if (type === "ana" || type === "miss") {
        const sim = shuf(pool.filter(y => y.w !== x.w && /^[a-z]+$/i.test(y.w))).sort((a, b) => Math.abs(a.w.length - x.w.length) - Math.abs(b.w.length - x.w.length)).slice(0, 3).map(y => y.w);
        const o = shuf([x.w, ...sim]);
        const sc = scr(x.w.toLowerCase()), pat = hide(x.w.toLowerCase()).replace(/ /g, "");
        const q = type === "ana" ? `Unscramble the word · Ordena las letras:\n${sc.toUpperCase().split("").join(" ")}${x.es ? `\n(🇲🇽 ${x.es})` : ""}` : `Complete the word · Completa la palabra:\n${pat.toUpperCase().split("").join(" ")}${x.es ? `\n(🇲🇽 ${x.es})` : ""}`;
        return { t: type, q, k: "", o, a: o.indexOf(x.w), es: x.es, w: x.w.toLowerCase(), sc, pat };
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
  const cfg = () => { if (!S.liveCfg) S.liveCfg = { src: [], lv: window.TD_LEVEL || "A1", type: "mix", n: 10, secs: 20, allow: [], mode: "classic" }; const C = S.liveCfg; if (!C.mode) C.mode = "classic"; if (!C.style) C.style = "phone"; if (!C.game) C.game = "mix"; if (!Array.isArray(C.games) || !C.games.length) C.games = ["ws", "ana", "hang", "bog", "sent", "mem"]; if (!C.wkind) C.wkind = "level"; if (!Array.isArray(C.wcourse)) C.wcourse = []; if (!C.wsrc) C.wsrc = "both"; if (!C.dur) C.dur = 5; return C; };
  const store = () => { try { save(); } catch (e) { } };
  /* ---------- ⚽ Zombie Goal teams: students pick Red or Blue, the teacher can move them; goals of every member add to the team ---------- */
  (function () { const st = document.createElement("style"); st.textContent = `.lv-tsb{display:flex;align-items:center;justify-content:center;gap:10px;margin:6px 0;font-size:16px}.lv-tsb>div{display:flex;align-items:center;gap:8px;padding:6px 14px;border-radius:12px;color:#fff;min-width:120px;transition:transform .5s cubic-bezier(.22,1,.36,1)}.lv-tsb .r{background:#e21b3c;justify-content:flex-start}.lv-tsb .b{background:#1368ce;justify-content:flex-end}.lv-tsb em{font-style:normal;font-weight:800;font-size:22px}.lv-tsb .lead{transform:scale(1.06);box-shadow:0 8px 20px #0003}.lv-tsb.big{font-size:20px;margin:12px 0}.lv-tsb.big>div{min-width:180px;padding:12px 20px}.lv-tsb.big em{font-size:40px}.lv-tsb>i{font-style:normal;font-size:24px}
.lv-teams{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:8px 0}.lv-tcol{border-radius:14px;padding:10px;border:2px solid}.lv-tcol.r{border-color:#e21b3c;background:#e21b3c10}.lv-tcol.b{border-color:#1368ce;background:#1368ce10}.lv-tcol h3{margin:0 0 8px;font-size:16px}.lv-tcol .lv-names{display:flex;flex-wrap:wrap;gap:6px}
.lv-tpick{display:flex;gap:10px;justify-content:center;margin:8px 0}.lv-tbtn{flex:1;max-width:200px;min-height:56px;border-radius:14px;border:3px solid transparent;color:#fff;font:700 18px inherit;cursor:pointer;transition:transform .3s cubic-bezier(.22,1,.36,1)}.lv-tbtn.r{background:#e21b3c}.lv-tbtn.b{background:#1368ce}.lv-tbtn[aria-pressed=true]{border-color:#ffd54a;transform:scale(1.05)}.lv-tbtn:active{transform:scale(.98)}
.lv-stad{width:100%;display:block;border-radius:14px;margin:6px 0 12px;box-shadow:0 10px 30px #0002}.lv-twin{text-align:center;font-size:24px;font-weight:800;padding:14px;border-radius:16px;margin:10px 0;background:#d89e0022;display:flex;flex-direction:column;gap:4px}.lv-twin.r{background:#e21b3c;color:#fff}.lv-twin.b{background:#1368ce;color:#fff}.lv-twin small{font-size:16px;opacity:.9}.lv-hpd{margin-top:12px}.lv-hpd>summary{cursor:pointer;font-weight:700}`; document.head.appendChild(st); })();
  const TM = { r: ["#e21b3c", "🔴", "Red · Rojo"], b: ["#1368ce", "🔵", "Blue · Azul"] };
  const myUid = () => F() && F().auth.currentUser ? F().auth.currentUser.uid : "";
  const teamOf = p => (L.game && L.game.tm && L.game.tm[p.id]) || p.team || "";
  const tsum = t => L.players.filter(p => teamOf(p) === t).reduce((a, p) => a + (p.hits || 0), 0);
  const isTeams = () => !!(L.game && L.game.teams);
  const hplay = () => !!(L.host && L.hplayPin && L.hplayPin === L.pin);
  function balanceTm(all) { const g = L.game, tm = Object.assign({}, g.tm || {}); const cnt = { r: 0, b: 0 }; const ps = L.players.slice().sort((a, b) => (a.joined || 0) - (b.joined || 0));
    if (all) { shuf(ps).forEach((p, i) => { tm[p.id] = i % 2 ? "b" : "r"; }); return tm; }
    ps.forEach(p => { const t = tm[p.id] || p.team; if (t) cnt[t]++; }); ps.forEach(p => { if (!(tm[p.id] || p.team)) { const t = cnt.r <= cnt.b ? "r" : "b"; tm[p.id] = t; cnt[t]++; } }); return tm; }
  function teamWin() { const r = tsum("r"), b = tsum("b"); return `<div class="lv-twin ${r === b ? "" : r > b ? "r" : "b"}">${r === b ? "🤝 It's a draw! · ¡Empate!" : `🏆 ${TM[r > b ? "r" : "b"][1]} ${TM[r > b ? "r" : "b"][2]} wins! · ¡Gana!`}<small>🔴 ${r} – ${b} 🔵</small></div>`; }
  function teamBoard(big) { if (!isTeams()) return ""; const r = tsum("r"), b = tsum("b"), lead = r === b ? "" : r > b ? "r" : "b";
    return `<div class="lv-tsb${big ? " big" : ""}"><div class="r${lead === "r" ? " lead" : ""}"><span>🔴</span><b>Red</b><em>${r}</em></div><i>⚽</i><div class="b${lead === "b" ? " lead" : ""}"><em>${b}</em><b>Blue</b><span>🔵</span></div></div>`; }
  function teamCols(host) { const col = t => { const ps = L.players.filter(p => teamOf(p) === t); return `<div class="lv-tcol ${t}"><h3>${TM[t][1]} ${TM[t][2]} <small>${ps.length}</small></h3><div class="lv-names">${ps.map(p => host ? `<button type="button" class="chip sm" data-lv="mv" data-v="${esc(p.id)}" title="Move to the other team · Cambiar de equipo">${esc(p.name)} ⇄</button>` : `<span>${esc(p.name)}</span>`).join("") || '<span class="sub">—</span>'}</div></div>`; };
    const none = L.players.filter(p => !teamOf(p)); return `<div class="lv-teams">${col("r")}${col("b")}</div>${none.length ? `<p class="sub">No team yet · Sin equipo: ${none.map(p => host ? `<button type="button" class="chip sm" data-lv="mv" data-v="${esc(p.id)}">${esc(p.name)} →</button>` : esc(p.name)).join(" ")}</p>` : ""}`; }
  let STAD = false, STADF = null;
  function stadium() { if (STAD) return; STAD = true; const pos = {};
    STADF = () => { const cv = document.getElementById("lv-stad"); if (cv && L.host && L.game && L.game.state === "race") { const W = cv.clientWidth || 600, H = Math.round(W * .62), d = Math.min(2, devicePixelRatio || 1); if (cv.width !== Math.round(W * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); cv.style.height = H + "px"; }
        const x = cv.getContext("2d"); x.setTransform(d, 0, 0, d, 0, 0); for (let i = 0; i < 12; i++) { x.fillStyle = i % 2 ? "#2f8a3e" : "#34953f"; x.fillRect(i * W / 12, 0, W / 12, H); }
        x.strokeStyle = "rgba(255,255,255,.75)"; x.lineWidth = 3; x.strokeRect(6, 6, W - 12, H - 12); x.beginPath(); x.moveTo(W / 2, 6); x.lineTo(W / 2, H - 6); x.stroke(); x.beginPath(); x.arc(W / 2, H / 2, H * .14, 0, 7); x.stroke(); x.strokeRect(6, H * .3, W * .1, H * .4); x.strokeRect(W - 6 - W * .1, H * .3, W * .1, H * .4);
        x.fillStyle = "#fff"; x.fillRect(0, H * .4, 8, H * .2); x.fillRect(W - 8, H * .4, 8, H * .2);
        const t = now(); L.players.forEach((p, i) => { const c = p.cx; if (!c || c.g !== "zs" || t - c.t > 10000) return; const tm = teamOf(p), side = tm === "b" ? -1 : 1;
          // the zombie field is vertical (goal at the top); on the stadium Red attacks to the right and Blue to the left
          const fx = 1 - c.y / 650, fy = c.x / 500, tx = side > 0 ? 20 + fx * (W - 40) : W - 20 - fx * (W - 40), ty = 16 + fy * (H - 32);
          const bfx = 1 - (c.by || c.y) / 650, bfy = (c.bx || c.x) / 500, tbx = side > 0 ? 20 + bfx * (W - 40) : W - 20 - bfx * (W - 40), tby = 16 + bfy * (H - 32);
          const q = pos[p.id] || (pos[p.id] = { x: tx, y: ty, bx: tbx, by: tby }); q.x += (tx - q.x) * .05; q.y += (ty - q.y) * .05; q.bx += (tbx - q.bx) * .05; q.by += (tby - q.by) * .05;
          x.fillStyle = "#fff"; x.beginPath(); x.arc(q.bx, q.by, 5, 0, 7); x.fill(); x.strokeStyle = "#111"; x.lineWidth = 1; x.stroke();
          const col = TM[tm] ? TM[tm][0] : ["#8e44ad", "#d35400", "#16a085", "#2c3e50"][i % 4]; x.fillStyle = col; x.fillRect(q.x - 7, q.y + 2, 14, 12); x.fillStyle = "#f1c27d"; x.beginPath(); x.arc(q.x, q.y - 8, 11, 0, 7); x.fill(); x.strokeStyle = col; x.lineWidth = 3; x.stroke();
          x.font = "700 12px system-ui"; x.textAlign = "center"; x.fillStyle = "#fff"; x.strokeStyle = "#0009"; x.lineWidth = 3; const nm = String(p.name || "").split(" ")[0]; x.strokeText(nm, q.x, q.y - 24); x.fillText(nm, q.x, q.y - 24); }); } };
    const f = () => { STADF(); requestAnimationFrame(f); }; requestAnimationFrame(f); }
  async function hostPlay() { const fb = F(); if (!fb || !L.pin) return; const uid = myUid(), ref = fb.doc(fb.db, "live", L.pin, "players", uid);
    try { const old = await fb.getDoc(ref); if (!old.exists()) { const ch = CH[Math.floor(Math.random() * 12)]; const cnt = { r: 0, b: 0 }; L.players.forEach(p => { const t = teamOf(p); if (t) cnt[t]++; });
        await fb.setDoc(ref, { name: String(window.TD_ME || "Teacher"), score: 0, ans: {}, joined: now(), gold: 0, fx: [], ev: [], ch, chs: [ch], team: cnt.r <= cnt.b ? "r" : "b" }); }
      const d = await fb.getDoc(ref); L.me = d.exists() ? d.data() : { name: String(window.TD_ME || "Teacher"), score: 0 }; L.hplayPin = L.pin; L.qRecv = L.game && L.game.qAt || now(); draw(); } catch (e) { L.err = "Could not join as a player. · No se pudo entrar como jugador."; draw(); } }
  function stop() { L.uns.forEach(u => { try { u(); } catch (e) { } }); L.uns = []; clearInterval(L.tick); L.tick = null; }
  let roster = null;
  async function loadRoster() { if (roster || !F()) return; try { const fb = F(); const qs = await fb.getDocs(fb.collection(fb.db, "roster")); roster = []; qs.forEach(d => { const v = d.data(); if (v.name && v.role !== "teacher") roster.push(v.name); }); roster.sort(); draw(); } catch (e) { roster = []; } }

  /* ---------- host ---------- */
  const RG = [["ws", "🔎", "Word search · Sopa de letras"], ["ana", "🔀", "Anagram · Anagrama"], ["hang", "🪢", "Hangman · Ahorcado"], ["bog", "🎲", "Letter Grid · Cuadrícula de letras"], ["sent", "🧩", "Sentence builder · Oraciones"], ["mem", "🃏", "Memory · Memorama"], ["tet", "🧱", "Word Blocks · Bloques"], ["mun", "🐝", "Word Muncher · Come-palabras"], ["cross", "🐔", "Word Crossing · Cruza la calle"], ["run", "🏃", "Word Runner · Corre y aprende"], ["inv", "👾", "Verb Defenders · Defensores de verbos"], ["pinv", "🛸", "Phrasal Verb Defenders · Defensores de phrasal verbs"], ["kart", "🏎️", "Verb Kart · Carrera de verbos"], ["pkart", "🏁", "Phrasal Kart · Carrera de phrasal verbs"], ["cmd", "🪖", "Word Commando · Comando de palabras"], ["myth", "⚔️", "Myth Warrior · Guerrero mítico"], ["nin", "🥷", "Word Blade · Espada de palabras"], ["snp", "🎯", "Word Sniper · Francotirador"], ["zip", "⚡", "Turbo Zip · Súper velocidad"], ["mz", "🌀", "Word Maze 3D · Laberinto 3D"], ["typ", "⌨️", "Word Typer · Escribe y dispara"], ["zs", "⚽", "Zombie Goal · Gol zombi"], ["cdy", "🍬", "Sweet Words · Palabras dulces"]];
  const rgName = id => { const r = RG.find(x => x[0] === id); return r ? r[1] + " " + r[2] : id; };
  const rgList = gs => gs.length === 1 ? rgName(gs[0]) : gs.map(x => (RG.find(r => r[0] === x) || [])[1] || "").join(" ") + ` ${gs.length} games · juegos`;
  const RLV = LV.concat(["PET", "FCE"]);
  const wordSources = () => sources().filter(x => x.words && !/^(voc|vb):/.test(x.id));
  function courseWords(ids) { const seen = new Set(), out = []; wordSources().filter(x => ids.includes(x.id)).forEach(x => { try { x.words(6).forEach(w => { const k = String(w.w || "").toLowerCase(); if (k && !seen.has(k)) { seen.add(k); out.push({ w: w.w, es: w.es || "", e: w.e || "", t: "", th: String(x.name || "").trim() }); } }); } catch (e) { } }); return out; }
  async function createRace() {
    const fb = F(), c = cfg();
    if (!c.games.length) { L.err = "Choose at least one game. · Elige al menos un juego."; draw(); return; }
    let wl = [], lvTxt = c.lv, title = rgList(c.games);
    if (c.wkind === "course") { if (!c.wcourse.length) { L.err = "Choose at least one course or theme. · Elige al menos un curso o tema."; draw(); return; }
      wl = courseWords(c.wcourse).slice(0, 600); if (wl.length < 6) { L.err = "Not enough words in that course. Choose more themes. · No hay suficientes palabras."; draw(); return; }
      const nm = wordSources().filter(x => c.wcourse.includes(x.id)).map(x => x.name); lvTxt = nm.slice(0, 2).join(", ") + (nm.length > 2 ? "…" : ""); }
    L.busy = true; draw();
    const pin = String(100000 + Math.floor(Math.random() * 900000));
    try {
      await fb.setDoc(fb.doc(fb.db, "live", pin), { host: fb.auth.currentUser.uid, kind: "race", game: c.games[0], games: c.games, wl: JSON.stringify(wl), wsrc: c.wsrc, dur: c.dur, state: "lobby", qi: -1, qAt: 0, secs: 0, lv: c.wkind === "course" ? "B1" : c.lv, lvTxt, title, mode: c.mode || "classic", allow: c.allow || [], qs: "[]", tx: "[]", teams: !!(c.zteams && c.games.includes("zs")), tm: {}, created: now() });
      L.pin = pin; L.host = true; L.err = ""; watchHost();
    } catch (e) { L.err = "Could not create the game. · No se pudo crear el juego. " + (e.code || ""); }
    L.busy = false; draw();
  }
  async function create() {
    const fb = F(), c = cfg(); if (c.style === "phone") return createRace(); const qs = buildQuestions(c);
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
  /* several live games can run at the same time: each hosted game is a session with its own listeners */
  const SESS = {}; let HT = null, RESUMED = false;
  const saveHosted = () => { try { S.liveHosted = Object.keys(SESS); save(); } catch (e) { } };
  function focusS(pin) { const s = SESS[pin]; if (!s) return; L.pin = pin; L.host = true; L.game = s.game; L.players = s.players; L.err = ""; draw(); }
  function watchHost(quiet) {
    const fb = F(); const pin = L.pin; if (!pin) return; if (SESS[pin]) { if (!quiet) focusS(pin); return; }
    const s = SESS[pin] = { pin, game: null, players: [], uns: [], setting: false };
    const isCur = () => L.host && L.pin === pin;
    s.uns.push(fb.onSnapshot(fb.doc(fb.db, "live", pin), d => { s.game = d.exists() ? Object.assign(d.data(), { Q: JSON.parse(d.data().qs || "[]"), TXT: JSON.parse(d.data().tx || "[]") }) : null; if (isCur()) { L.game = s.game; draw(); } else sessRefresh(); }));
    s.uns.push(fb.onSnapshot(fb.collection(fb.db, "live", pin, "players"), qs => { s.players = []; qs.forEach(d => s.players.push(Object.assign({ id: d.id }, d.data()))); if (isCur()) L.players = s.players; hostAutoS(s); if (isCur()) draw(); else sessRefresh(); }));
    saveHosted();
    if (!HT) HT = setInterval(() => { Object.values(SESS).forEach(hostAutoS); if (!L.host || !L.game) return; const rt = document.getElementById("lv-rtime"); if (rt && L.game.state === "race") rt.textContent = clockS(L.game.qAt + L.game.dur * 60000 - now()); const t = document.getElementById("lv-time"); if (t && L.game.state === "q") t.textContent = Math.max(0, Math.ceil((L.game.qAt + L.game.secs * 1000 - now()) / 1000)); const b = document.querySelector(".lv-tbar i"); if (b && L.game.state === "q") b.style.width = Math.max(0, 100 - (now() - L.game.qAt) / (L.game.secs * 10)) + "%"; }, 250);
  }
  async function resumeHosted() {
    if (RESUMED || !window.TD_TEACHER || !F() || !F().auth.currentUser) return; RESUMED = true; const fb = F(), uid = fb.auth.currentUser.uid, keep = L.pin, kh = L.host;
    for (const pin of (S.liveHosted || [])) { try { const d = await fb.getDoc(fb.doc(fb.db, "live", pin)); if (d.exists() && d.data().host === uid) { const o = L.pin, oh = L.host; L.pin = pin; watchHost(true); L.pin = o; L.host = oh; } } catch (e) { } }
    saveHosted(); if (!keep && !kh) draw(); else sessRefresh();
  }
  const stLabel = g => !g ? "…" : g.state === "lobby" ? "⏳ Lobby" : g.state === "race" ? "🏁 Playing · Jugando" : g.state === "q" ? `❓ Question ${g.qi + 1}/${(g.Q || []).length}` : g.state === "reveal" ? `✅ Answer ${g.qi + 1}/${(g.Q || []).length} · tap Next` : g.state === "end" ? "🏆 Finished · Terminado" : g.state;
  function sessBar() {
    const ks = Object.keys(SESS); if (!window.TD_TEACHER || !ks.length) return "";
    return `<div class="lv-sess" id="lv-sess"><span class="lv-sess-h">🎮 Your live games · Tus juegos en vivo (${ks.length})</span>${ks.map(pin => { const s = SESS[pin], g = s.game || {}; const on = L.host && L.pin === pin;
      return `<button type="button" class="lv-schip${on ? " on" : ""}" data-lv="sess" data-v="${pin}"><b>PIN ${pin}</b><span>${esc((g.title || "").slice(0, 40))}${g.lvTxt || g.lv ? " · " + esc(g.lvTxt || g.lv) : ""}</span><small>${stLabel(s.game)} · 👥 ${s.players.length}</small></button>`; }).join("")}<button type="button" class="lv-schip add${!L.pin ? " on" : ""}" data-lv="newg"><b>＋ New game</b><span>Nuevo juego al mismo tiempo</span></button></div>`;
  }
  function sessRefresh() { const e = document.getElementById("lv-sess"); if (e) e.outerHTML = sessBar(); else if (window.TD_TEACHER && !(L.pin && !L.host)) draw(); }
  const answered = qi => L.players.filter(p => p.ans && p.ans[qi] != null).length;
  const clockS = ms => { const v = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(v / 60) + ":" + String(v % 60).padStart(2, "0"); };
  function hostAutoS(s) { const g = s && s.game; if (!g) return; if (g.state === "race" && now() > g.qAt + g.dur * 60000 + 500) { setStateS(s, { state: "end" }); return; } if (g.state !== "q") return; const ans = s.players.filter(p => p.ans && p.ans[g.qi] != null).length; if (now() > g.qAt + g.secs * 1000 + 600 || (s.players.length && ans >= s.players.length)) setStateS(s, { state: "reveal" }); }
  function hostAuto() { if (L.host && SESS[L.pin]) hostAutoS(SESS[L.pin]); }
  async function setStateS(s, o) { if (s.setting) return; s.setting = true; const fb = F(); try { await fb.setDoc(fb.doc(fb.db, "live", s.pin), o, { merge: true }); } catch (e) { } s.setting = false; }
  function setState(o) { return setStateS(SESS[L.pin] || (SESS[L.pin] = { pin: L.pin, game: L.game, players: L.players, uns: [], setting: false }), o); }
  async function closeGame() { const fb = F(); const pin = L.pin; if (L.hplayPin === pin) { L.hplayPin = null; L.me = null; try { GAMES.stopLive(); } catch (e) { } } const s = SESS[pin], pl = (s ? s.players : L.players).slice(); if (s) { s.uns.forEach(u => { try { u(); } catch (e) { } }); delete SESS[pin]; } saveHosted(); Object.assign(L, { pin: null, host: false, game: null, players: [] }); draw(); try { for (const p of pl) await fb.deleteDoc(fb.doc(fb.db, "live", pin, "players", p.id)); await fb.deleteDoc(fb.doc(fb.db, "live", pin)); } catch (e) { } }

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
      L.uns.push(fb.onSnapshot(fb.doc(fb.db, "live", pin), d => { const pv = L.game; L.game = d.exists() ? Object.assign(d.data(), { Q: JSON.parse(d.data().qs || "[]"), TXT: JSON.parse(d.data().tx || "[]") }) : null; if (L.game && (!pv || pv.qi !== L.game.qi || pv.state !== L.game.state) && (L.game.state === "q" || L.game.state === "race")) L.qRecv = now(); if (L.game && L.game.Q[L.game.qi]) loadFor(L.game.Q[L.game.qi].k); draw(); }));
      L.uns.push(fb.onSnapshot(ref, d => { L.me = d.exists() ? d.data() : null; draw(); }));
      L.uns.push(fb.onSnapshot(fb.collection(fb.db, "live", pin, "players"), qs => { L.players = []; qs.forEach(d => L.players.push(Object.assign({ id: d.id }, d.data()))); draw(); }));
      L.tick = setInterval(() => { const rt = document.getElementById("lv-rtime"); if (rt && L.game && L.game.state === "race") rt.textContent = clockS(L.qRecv + L.game.dur * 60000 - now()); const t = document.getElementById("lv-time"); if (t && L.game && L.game.state === "q") t.textContent = Math.max(0, Math.ceil((L.qRecv + L.game.secs * 1000 - now()) / 1000)); }, 300);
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
  function leave() { stop(); try { window.GAMES && GAMES.stopLive(); } catch (e) { } Object.assign(L, { pin: null, game: null, me: null, players: [] }); draw(); }

  /* ---------- views ---------- */
  const isGold = () => !!(L.game && L.game.mode === "gold");
  const meP = () => { const uid = F() && F().auth.currentUser ? F().auth.currentUser.uid : ""; const p = L.players.find(x => x.id === uid) || {}; return Object.assign({ id: uid }, p, L.me || {}); };
  function eff(p) { if (!isGold()) return p.score || 0; let v = (p.gold || 0) + (p.fx || []).reduce((t, f) => t + (f.a || 0), 0); L.players.forEach(o => { if (o.id !== p.id) (o.fx || []).forEach(f => { if (f.t === p.id) v -= f.a || 0; }); }); return Math.max(0, Math.round(v)); }
  const sc = p => eff(p);
  const unit = () => isGold() ? "🪙" : "pts";
  const rank = () => L.players.slice().sort((a, b) => sc(b) - sc(a));
  const board = (n, meName) => `<ol class="lv-board">${rank().slice(0, n).map((p, i) => `<li class="${p.name === meName ? "me" : ""}"><span>${i + 1}</span>${isGold() && p.ch ? `<i class="lv-ch">${p.ch}</i>` : ""}<b>${esc(p.name)}</b><em>${sc(p)} ${unit()}</em></li>`).join("")}</ol>`;

  /* ---------- word games played for real (tiles / letters / word order), not as 4 options ---------- */
  const INTER = q => q && q.w && (q.t === "ana" || q.t === "miss" || q.t === "ord");
  let PZ = null; const LIVES = 3;
  function pz(q) { const k = L.pin + ":" + L.game.qi; if (!PZ || PZ.k !== k) PZ = { k, pick: [], guess: [], miss: 0, msg: "" }; return PZ; }
  function pzHead(q) { const ins = q.t === "ana" ? "🔤 Unscramble the word · Ordena las letras" : q.t === "miss" ? "🪢 Guess the missing letters · Adivina las letras" : "🧩 Put the words in order · Ordena las palabras"; return `<h2 class="lv-q">${ins}</h2>${q.es ? `<p class="lv-clue">🇲🇽 <b>${esc(q.t === "ord" && q.cl ? q.cl : q.es)}</b></p>` : q.cl ? `<p class="lv-clue">🇲🇽 <b>${esc(q.cl)}</b></p>` : ""}`; }
  function pzHTML(q) {
    const z = pz(q), msg = z.msg ? `<p class="lv-pzmsg">${z.msg}</p>` : "";
    if (q.t === "ana") { const t = q.sc.split("");
      return pzHead(q) + `<div class="lv-slots">${q.w.split("").map((_, i) => `<span>${z.pick[i] != null ? esc(t[z.pick[i]].toUpperCase()) : ""}</span>`).join("")}</div><div class="lv-tiles">${t.map((ch, i) => `<button type="button" data-lv="pz" data-v="${i}" ${z.pick.includes(i) ? "disabled" : ""}>${esc(ch.toUpperCase())}</button>`).join("")}</div><div class="row lv-pzrow"><button type="button" class="btn" data-lv="pzback">⌫ Delete · Borrar</button></div>${msg}`; }
    if (q.t === "miss") { const shown = (c, i) => q.pat[i] !== "_" || z.guess.includes(c);
      return pzHead(q) + `<p class="lv-lives">${"❤️".repeat(LIVES - z.miss)}${"🤍".repeat(z.miss)}</p><div class="lv-slots">${q.w.split("").map((c, i) => `<span class="${q.pat[i] === "_" ? "h" : ""}">${shown(c, i) ? c.toUpperCase() : ""}</span>`).join("")}</div><div class="lv-keys">${"QWERTYUIOPASDFGHJKLZXCVBNM".split("").map(ch => { const c = ch.toLowerCase(), u = z.guess.includes(c); return `<button type="button" data-lv="pzk" data-v="${c}" ${u ? "disabled" : ""} class="${u ? (q.w.includes(c) ? "y" : "n") : ""}">${ch}</button>`; }).join("")}</div>${msg}`; }
    return pzHead(q) + `<div class="lv-line">${z.pick.map((k, j) => `<button type="button" data-lv="pzb" data-v="${j}">${esc(q.tk[k])}</button>`).join("") || '<span class="sub">Tap the words in order · Toca las palabras en orden</span>'}</div><div class="lv-chips2">${q.tk.map((w, i) => `<button type="button" data-lv="pz" data-v="${i}" ${z.pick.includes(i) ? "disabled" : ""}>${esc(w)}</button>`).join("")}</div><div class="row lv-pzrow"><button type="button" class="btn primary" data-lv="pzok" ${z.pick.length === q.tk.length ? "" : "disabled"}>✔ Check · Revisar</button></div>${msg}`;
  }
  const wrongIdx = q => (q.a + 1) % q.o.length;
  function pzTap(v) {
    const g = L.game, q = g && g.Q[g.qi]; if (!INTER(q) || (L.me && L.me.ans && L.me.ans[g.qi])) return; const z = pz(q);
    if (q.t === "ana") { if (z.pick.includes(v)) return; z.pick.push(v); z.msg = ""; if (z.pick.length === q.w.length) { const got = z.pick.map(i => q.sc[i]).join(""); if (got === q.w) { answer(q.a); return; } z.msg = "❌ Try again · Intenta otra vez"; z.pick = []; } }
    else if (q.t === "ord") { if (!z.pick.includes(v)) { z.pick.push(v); z.msg = ""; } }
    draw();
  }
  function pzKey(c) {
    const g = L.game, q = g && g.Q[g.qi]; if (!INTER(q) || q.t !== "miss" || (L.me && L.me.ans && L.me.ans[g.qi])) return; const z = pz(q);
    if (z.guess.includes(c)) return; z.guess.push(c); z.msg = "";
    if (!q.w.split("").some((x, i) => q.pat[i] === "_" && x === c)) z.miss++;
    if (q.w.split("").every((x, i) => q.pat[i] !== "_" || z.guess.includes(x))) { answer(q.a); return; }
    if (z.miss >= LIVES) { z.msg = `The word was · Era: <b>${esc(q.w)}</b>`; answer(wrongIdx(q)); return; }
    draw();
  }
  function pzCheck() { const g = L.game, q = g && g.Q[g.qi]; if (!INTER(q) || q.t !== "ord") return; const z = pz(q); const got = z.pick.map(k => q.tk[k]).join(" "); if (got === q.w) { answer(q.a); return; } z.msg = "❌ Not quite — tap a word in the line to move it back. · Casi, toca una palabra para regresarla."; draw(); }

  /* ---------- 🪙 Gold Quest (Blooket style): a correct answer opens 3 chests ---------- */
  const CH = ["🐶", "🐱", "🐰", "🐸", "🐵", "🐼", "🐨", "🐯", "🦁", "🐮", "🐷", "🐔", "🦄", "🐉", "🦖", "🦉", "🦊", "🐙", "🦈", "🐲", "👑", "🤖", "👻", "🧙"];
  const CHEST = {}; let RC = null;
  const curC = () => L.game && L.game.state === "race" ? RC : L.game ? CHEST[L.game.qi] : null;
  const OUT = [[10, "g", 10], [12, "g", 20], [10, "g", 30], [8, "g", 40], [6, "g", 50], [4, "g", 75], [6, "x2"], [3, "x3"], [8, "l", .25], [4, "l", .5], [12, "steal"], [5, "swap"], [8, "none"], [6, "char"]];
  function roll() { const tot = OUT.reduce((t, o) => t + o[0], 0); let r = Math.random() * tot; for (const o of OUT) { r -= o[0]; if (r <= 0) return o.slice(1); } return ["none"]; }
  const outTxt = o => o[0] === "g" ? `+${o[1]} 🪙` : o[0] === "x2" ? "×2 Double · Doble" : o[0] === "x3" ? "×3 Triple" : o[0] === "l" ? `−${o[1] * 100}% 💸` : o[0] === "steal" ? "🦊 Steal 25% · Robar" : o[0] === "swap" ? "🔄 Swap · Intercambiar" : o[0] === "char" ? "🐉 New character · Personaje" : "😶 Nothing · Nada";
  const outIc = o => o[0] === "g" ? "🪙" : o[0] === "x2" || o[0] === "x3" ? "✨" : o[0] === "l" ? "💸" : o[0] === "steal" ? "🦊" : o[0] === "swap" ? "🔄" : o[0] === "char" ? "🐉" : "😶";
  async function pickChest(i) {
    const g = L.game, c = g && curC(); if (!c || c.pick != null) return;
    c.pick = i; const o = c.opts[i];
    if ((o[0] === "steal" || o[0] === "swap") && !L.players.some(p => p.id !== meP().id && sc(p) > 0)) c.opts[i] = o[0] === "steal" ? ["g", 25] : ["g", 15];
    if (o[0] === "steal" || o[0] === "swap") { if (c.opts[i][0] === o[0]) { draw(); return; } }
    await applyChest();
  }
  async function applyChest(targetId) {
    const g = L.game, c = curC(), o = c.opts[c.pick], me = meP(), fb = F();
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
    const ans = Object.assign({}, me.ans || {}); if (g.state !== "race" && ans[g.qi]) ans[g.qi] = Object.assign({}, ans[g.qi], { c: o[0] });
    L.me = Object.assign({}, L.me, { gold, fx, ev, ch, chs, ans }); c.done = true; draw();
    if (g.state === "race") setTimeout(() => { if (RC === c) { RC = null; try { GAMES.pause(false); } catch (e) { } draw(); } }, 1800);
    try { await fb.setDoc(fb.doc(fb.db, "live", L.pin, "players", fb.auth.currentUser.uid), { gold, fx, ev, ch, chs, ans }, { merge: true }); } catch (e) { }
  }
  function chestHTML() {
    const g = L.game, c = curC(); if (!c) return "";
    if (c.pick == null) return `<div class="card lv-gq"><h2>✅ Correct! Choose a chest · ¡Elige un cofre!</h2><div class="lv-chests">${[0, 1, 2].map(i => `<button type="button" class="lv-chest" data-lv="chest" data-v="${i}">🎁</button>`).join("")}</div></div>`;
    const o = c.opts[c.pick];
    if ((o[0] === "steal" || o[0] === "swap") && !c.done) { const me = meP(); const others = L.players.filter(p => p.id !== me.id).sort((a, b) => sc(b) - sc(a));
      return `<div class="card lv-gq"><h2>${o[0] === "steal" ? "🦊 Steal 25% from… · Roba a…" : "🔄 Swap gold with… · Intercambia con…"}</h2><div class="lv-targets">${others.map(p => `<button type="button" class="lv-tg" data-lv="target" data-v="${esc(p.id)}"><i>${p.ch || "🙂"}</i><b>${esc(p.name)}</b><em>${sc(p)} 🪙</em></button>`).join("")}</div></div>`; }
    return `<div class="card lv-gq"><div class="lv-chests open">${c.opts.map((x, i) => `<div class="lv-chest ${i === c.pick ? "me" : "off"}"><span>${outIc(x)}</span><small>${esc(outTxt(x))}</small></div>`).join("")}</div>
      <h2>${o[0] === "steal" ? `🦊 You stole ${c.amt} 🪙 from ${esc(c.target || "")}!` : o[0] === "swap" ? `🔄 You swapped with ${esc(c.target || "")}!` : o[0] === "char" ? `New character · Nuevo personaje: <span class="lv-bigch">${c.newCh || ""}</span>` : esc(outTxt(o))}</h2><p class="sub">${g.state === "race" ? "Keep playing! · ¡Sigue jugando!" : "Wait for the next question · Espera la siguiente pregunta"}</p></div>`;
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
  const OPENG = new Set(), OPENP = new Set();
  document.addEventListener("toggle", ev => { const d = ev.target; if (d && d.classList && d.classList.contains("lv-pr")) { if (d.open) OPENP.add(d.dataset.p); else OPENP.delete(d.dataset.p); } }, true);
  document.addEventListener("toggle", ev => { const d = ev.target; if (d && d.classList && d.classList.contains("lv-src")) { if (d.open) OPENG.add(d.dataset.g); else OPENG.delete(d.dataset.g); } }, true);
  function setupHTML() {
    const c = cfg(), S = sources(); loadRoster();
    const groups = {}; S.forEach(s => (groups[s.src] = groups[s.src] || []).push(s));
    const count = buildCount(c);
    const style = `<div class="card"><h2>Play style · Forma de jugar</h2><div class="lv-modes">
        <button type="button" class="lv-mode" data-lv="style" data-v="phone" aria-pressed="${c.style === "phone"}"><span>🧩</span><b>Word games on each phone</b><small>Word search, anagram, hangman, Letter Grid, sentence builder, memory — played normally, like the Games section. · Juegos normales en cada celular.</small></button>
        <button type="button" class="lv-mode" data-lv="style" data-v="quiz" aria-pressed="${c.style !== "phone"}"><span>❓</span><b>Quiz on the big screen</b><small>Questions with 4 answers on the board (FCE parts, phrasal verbs, word formation, themes). · Preguntas con 4 opciones.</small></button></div></div>`;
    const modeC = `<div class="card"><h2>Points · Puntos</h2><div class="lv-modes">
        <button type="button" class="lv-mode" data-lv="mode" data-v="classic" aria-pressed="${c.mode !== "gold"}"><span>🏁</span><b>Classic · Clásico</b><small>${c.style === "phone" ? "+100 points for every word." : "Fast correct answers earn more points."}</small></button>
        <button type="button" class="lv-mode" data-lv="mode" data-v="gold" aria-pressed="${c.mode === "gold"}"><span>🪙</span><b>Gold Quest</b><small>After every correct word: 3 chests — win gold, ×2, ×3, lose gold, steal 🦊, swap 🔄, new characters 🐉 or nothing! (like Blooket)</small></button></div></div>`;
    const players = `<div class="card"><h2>Players · Jugadores</h2><p class="sub">Leave all unselected to let any of your students join. · Si no eliges, entra cualquier alumno.</p>
        <div class="lv-chips">${roster == null ? "Loading…" : roster.length ? roster.map(n => `<button type="button" class="chip sm" data-lv="allow" data-v="${esc(n)}" aria-pressed="${(c.allow || []).includes(n)}">${esc(n)}</button>`).join("") : '<span class="sub">No students yet.</span>'}</div></div>`;
    if (c.style === "phone") {
      const n = c.wkind === "course" ? courseWords(c.wcourse).length : window.GAMES ? GAMES.bank(c.lv, c.wsrc).length : 0;
      const wsg = {}; wordSources().forEach(x => (wsg[x.src] = wsg[x.src] || []).push(x));
      const words = c.wkind === "course"
        ? `${Object.keys(wsg).map(gn => `<details class="lv-src" data-g="${esc(gn)}" ${OPENG.has(gn) || wsg[gn].some(x => c.wcourse.includes(x.id)) ? "open" : ""}><summary>${esc(gn)} <span class="sub">(${wsg[gn].filter(x => c.wcourse.includes(x.id)).length}/${wsg[gn].length})</span></summary><div class="lv-chips">${wsg[gn].map(x => `<button type="button" class="chip sm" data-lv="wc" data-v="${x.id}" aria-pressed="${c.wcourse.includes(x.id)}">${esc(x.name)}</button>`).join("")}</div></details>`).join("")}`
        : `<div class="seg">${RLV.map(l => `<button type="button" class="chip" data-lv="lv" data-v="${l}" aria-pressed="${c.lv === l}"><span class="lvl ${l}">${l}</span></button>`).join("")}</div>
        <div class="row lv-row"><span>Words · Palabras</span>${[["both", "🧠+🔤 Words & verbs"], ["vocab", "🧠 Vocabulary"], ["verbs", "🔤 Verbs"]].map(x => `<button type="button" class="chip sm" data-lv="wsrc" data-v="${x[0]}" aria-pressed="${c.wsrc === x[0]}">${x[1]}</button>`).join("")}</div>`;
      return style + modeC + `<div class="card"><h2>1 · Games · Juegos</h2><p class="sub">Choose one or more. With several, each round is a different game. · Elige uno o varios.</p><div class="lv-games">${RG.map(r => `<button type="button" class="lv-gm" data-lv="rg" data-v="${r[0]}" aria-pressed="${c.games.includes(r[0])}"><span>${r[1]}</span>${esc(r[2])}${c.games.includes(r[0]) ? " ✓" : ""}</button>`).join("")}</div>
        <div class="row lv-row"><button type="button" class="chip sm" data-lv="rgall">✓ All · Todos</button></div></div>
      <div class="card"><h2>2 · Level or course · Nivel o curso</h2><div class="seg" style="margin-bottom:10px"><button type="button" class="chip" data-lv="wkind" data-v="level" aria-pressed="${c.wkind !== "course"}">📶 By level · Por nivel</button><button type="button" class="chip" data-lv="wkind" data-v="course" aria-pressed="${c.wkind === "course"}">📚 By course or theme · Por curso o tema</button></div>
        ${words}<p class="sub"><b>${n}</b> words · palabras${c.wkind === "course" ? "" : ` · ${c.lv}`}</p></div>
      <div class="card"><h2>3 · Time · Tiempo</h2><div class="row lv-row"><span>Minutes · Minutos</span>${[3, 5, 8, 10, 15].map(m => `<button type="button" class="chip sm" data-lv="dur" data-v="${m}" aria-pressed="${c.dur === m}">${m}</button>`).join("")}</div></div>
      ${c.games.includes("zs") ? `<div class="card"><h2>⚽ Zombie Goal · Teams · Equipos</h2><p class="sub">Students choose a team (🔴 Red or 🔵 Blue) and every goal counts for their team. You can move players and play too. · Los alumnos eligen equipo y cada gol cuenta para su equipo. Tú puedes cambiarlos y jugar también.</p><div class="seg"><button type="button" class="chip" data-lv="zteams" data-v="1" aria-pressed="${!!c.zteams}">🔴 vs 🔵 Teams · Equipos</button><button type="button" class="chip" data-lv="zteams" data-v="" aria-pressed="${!c.zteams}">👤 Everyone for themselves · Individual</button></div></div>` : ""}
      ${players}${L.err ? `<p class="lv-err">${esc(L.err)}</p>` : ""}<button type="button" class="btn primary lv-big" data-lv="create" ${L.busy ? "disabled" : ""}>🎮 Create game · Crear juego</button>`; }
    return style + `<div class="card"><h2>Game mode · Modo de juego</h2><div class="lv-modes">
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
    const head = `<div class="row lv-top"><span class="lv-pin">PIN <b>${L.pin}</b></span><span class="sub">${esc(g.title)} · ${esc(g.lvTxt || g.lv)}</span><button type="button" class="btn ghost" data-lv="close">✕ End game</button></div>`;
    if (g.state === "lobby") { needQR(); const url = joinURL(L.pin); return head + `<div class="lv-lobby"><h2>How to join · Cómo entrar</h2><div class="lv-ways">
      <div class="lv-way"><b>1 · PIN</b><span class="sub">App → 🎮 Live → type the PIN · escribe el PIN</span><div class="lv-bigpin">${L.pin}</div></div>
      <div class="lv-way"><b>2 · QR</b><span class="sub">Scan with the phone camera · Escanea con la cámara</span><div class="lv-qr">${qrReady ? qrSVG(url) : "…"}</div></div>
      <div class="lv-way"><b>3 · Link · Enlace</b><span class="sub">Send it on WhatsApp · Envíalo por WhatsApp</span><code class="lv-url">${esc(url)}</code><div class="lv-share"><button type="button" class="btn" data-lv="copy">📋 Copy · Copiar</button><a class="btn" href="https://wa.me/?text=${encodeURIComponent(shareText(L.pin))}" target="_blank" rel="noopener">🟢 WhatsApp</a>${navigator.share ? '<button type="button" class="btn" data-lv="share">📤 Share · Compartir</button>' : ""}</div></div></div>
      <p><b>${L.players.length}</b> players · jugadores</p>${isTeams() ? `${teamCols(true)}<div class="row lv-row"><button type="button" class="chip sm" data-lv="bal">🔀 Mix teams · Revolver equipos</button><span class="sub">Tap a name to move it · Toca un nombre para cambiarlo de equipo</span></div>` : `<div class="lv-names">${L.players.map(p => `<span>${isGold() && p.ch ? p.ch + " " : ""}${esc(p.name)}</span>`).join("") || '<span class="sub">Waiting for players… · Esperando…</span>'}</div>`}
      ${g.kind === "race" ? (hplay() ? `<p class="sub">✅ You are playing too · Tú también juegas${isTeams() && L.me ? ` (${TM[teamOf(Object.assign({ id: myUid() }, L.me))] ? TM[teamOf(Object.assign({ id: myUid() }, L.me))][2] : ""})` : ""}</p>` : `<button type="button" class="btn" data-lv="hplay">🎮 Play too · Jugar también</button>`) : ""}
      <button type="button" class="btn primary lv-big" data-lv="start" ${L.players.length ? "" : "disabled"}>▶ Start · Empezar (${g.kind === "race" ? g.dur + " min" : g.Q.length + " questions"})</button></div>`; }
    if (g.state === "race") return raceHostHTML(head);
    const q = g.Q[g.qi];
    if (g.state === "q") return head + `<div class="lv-qhead"><span>${g.qi + 1}/${g.Q.length}</span><span class="lv-timer" id="lv-time">${g.secs}</span><span>${answered(g.qi)}/${L.players.length} answered</span></div><div class="lv-tbar"><i></i></div>${isGold() ? feedHTML() : ""}${qBlock(q, true)}${INTER(q) ? `<p class="lv-solved">Students are solving it on their phones… · Los alumnos lo resuelven en su celular · ✅ ${L.players.filter(p => p.ans && p.ans[g.qi] && p.ans[g.qi].o === q.a).length} solved</p>` : `<div class="lv-opts host">${q.o.map((o, i) => `<div class="lv-opt" style="background:${COLS[i]}"><span>${SH[i]}</span>${esc(o)}</div>`).join("")}</div>`}`;
    if (g.state === "reveal") { const cnt = [0, 0, 0, 0]; L.players.forEach(p => { const a = p.ans && p.ans[g.qi]; if (a) cnt[a.o]++; }); const mx = Math.max(1, ...cnt);
      return head + `<div class="lv-qhead"><span>${g.qi + 1}/${g.Q.length}</span></div>${qBlock(q, true)}${INTER(q) ? `<div class="lv-answer">✅ ${esc(q.w)}<small>${L.players.filter(p => p.ans && p.ans[g.qi] && p.ans[g.qi].o === q.a).length} solved · resolvieron &nbsp; ❌ ${L.players.filter(p => !(p.ans && p.ans[g.qi] && p.ans[g.qi].o === q.a)).length}</small></div>` : ""}<div class="lv-bars" ${INTER(q) ? 'style="display:none"' : ""}>${q.o.map((o, i) => `<div class="${i === q.a ? "ok" : "no"}"><i style="height:${Math.round(cnt[i] / mx * 100)}%;background:${COLS[i]}"></i><b>${cnt[i]}</b><span>${SH[i]} ${esc(o)}${i === q.a ? " ✓" : ""}</span></div>`).join("")}</div>
        ${isGold() ? feedHTML() : ""}<h3>🏆 Top 5</h3>${board(5)}<button type="button" class="btn primary lv-big" data-lv="next">${g.qi + 1 < g.Q.length ? "Next question · Siguiente ▶" : "🏁 Final results · Resultados"}</button>`; }
    if (g.state === "end") { const r = rank();
      return head + (isTeams() ? teamWin() : "") + `<div class="lv-podium">${[1, 0, 2].map(i => r[i] ? `<div class="p${i + 1}">${isGold() && r[i].ch ? `<i class="lv-bigch">${r[i].ch}</i>` : ""}<b>${esc(r[i].name)}</b><em>${sc(r[i])} ${unit()}</em><span>${i + 1}</span></div>` : "<div></div>").join("")}</div>${board(50)}${g.kind === "race" ? progHTML() : ""}
        <div class="row"><button type="button" class="btn primary" data-lv="again">🔁 New game · Nuevo juego</button><button type="button" class="btn ghost" data-lv="close">✕ Close · Cerrar</button></div>`; }
    return head;
  }
  function playHTML() {
    const g = L.game, me = String(window.TD_ME || "");
    if (!g) return `<div class="card lv-wait"><p>The game was closed by the teacher. · El maestro cerró el juego.</p><button type="button" class="btn" data-lv="leave">OK</button></div>`;
    const top = `<div class="row lv-top"><span class="lv-pin">PIN <b>${L.pin}</b></span><span>${isGold() && L.me && L.me.ch ? `<i class="lv-ch">${L.me.ch}</i> ` : ""}<b>${esc(me)}</b> · ${L.me ? sc(meP()) : 0} ${unit()}</span></div>`;
    if (g.state === "lobby") return top + `<div class="card lv-wait"><div class="lv-spin">🎮</div><h2>You're in! · ¡Ya entraste!</h2><p>Wait for the teacher to start. · Espera a que el maestro empiece.</p>${g.kind === "race" ? `<p><b>${esc(rgList(g.games || [g.game]))} · ${esc(g.lvTxt || g.lv)}</b></p>` : ""}<p class="sub">${L.players.length} players · jugadores</p>
      ${isTeams() ? (() => { const mt = teamOf(meP()); return `<h3>⚽ Choose your team · Elige tu equipo</h3><div class="lv-tpick">${["r", "b"].map(t => `<button type="button" class="lv-tbtn ${t}" data-lv="team" data-v="${t}" aria-pressed="${mt === t}">${TM[t][1]} ${TM[t][2]}${mt === t ? " ✓" : ""}</button>`).join("")}</div>${g.tm && g.tm[myUid()] ? `<p class="sub">Your teacher put you in this team · Tu maestro te puso en este equipo</p>` : ""}${teamCols(false)}`; })() : ""}</div>`;
    const q = g.Q[g.qi], a = L.me && L.me.ans && L.me.ans[g.qi];
    if (g.state === "q") return top + `<div class="lv-qhead"><span>${g.qi + 1}/${g.Q.length}</span><span class="lv-timer" id="lv-time">${g.secs}</span></div>${INTER(q) && !a ? "" : qBlock(q)}${a && isGold() ? (a.o === q.a ? chestHTML() : `<div class="card lv-res no"><h2>❌ Not this time · Esta vez no</h2><p>No chest this time. Answer: <b>${esc(q.o[q.a])}</b></p></div>`) : a ? `<div class="card lv-wait"><h2>${INTER(q) ? (a.o === q.a ? "✅ Solved! · ¡Resuelto!" : "❌ Not this time · Esta vez no") : "Answer sent ✔ · Respuesta enviada"}</h2><p>Wait for the others… · Espera a los demás…</p></div>` : INTER(q) ? `<div class="card lv-pz">${pzHTML(q)}</div>` : `<div class="lv-opts">${q.o.map((o, i) => `<button type="button" class="lv-opt" style="background:${COLS[i]}" data-lv="ans" data-v="${i}"><span>${SH[i]}</span>${esc(o)}</button>`).join("")}</div>`}`;
    if (g.state === "reveal") { const ok = a && a.o === q.a; const pos = rank().findIndex(p => p.name === me) + 1;
      if (isGold() && ok && CHEST[g.qi]) return top + chestHTML() + `<p class="sub" style="text-align:center">You are <b>#${pos || "–"}</b> of ${L.players.length}</p>${board(5, me)}`;
      if (isGold()) return top + `<div class="card lv-res ${ok ? "ok" : "no"}"><h2>${a ? ok ? "✅ Correct!" : "❌ Not this time · Esta vez no" : "⏰ Time's up · Se acabó el tiempo"}</h2><p>Answer · Respuesta: <b>${esc(q.o[q.a])}</b>${q.es ? ` (${esc(q.es)})` : ""}</p><p>You are <b>#${pos || "–"}</b> of ${L.players.length}</p></div>${board(5, me)}`;
      return top + `<div class="card lv-res ${ok ? "ok" : "no"}"><h2>${a ? ok ? "✅ Correct! · ¡Correcto!" : "❌ Not this time · Esta vez no" : "⏰ Time's up · Se acabó el tiempo"}</h2>${a ? `<p>+${a.p} points</p>` : ""}<p>Answer · Respuesta: <b>${esc(q.o[q.a])}</b>${q.es ? ` (${esc(q.es)})` : ""}</p><p>You are <b>#${pos || "–"}</b> of ${L.players.length}</p></div>`; }
    if (g.state === "end") { const pos = rank().findIndex(p => p.name === me) + 1;
      return top + (isTeams() ? teamWin() : "") + `<div class="card lv-res ok"><h2>${pos === 1 ? "🥇" : pos === 2 ? "🥈" : pos === 3 ? "🥉" : "🎉"} You finished #${pos} · Quedaste en el lugar ${pos}</h2><p>${L.me ? sc(meP()) : 0} ${isGold() ? "🪙 gold" : "points"}</p>${isGold() && L.me && L.me.chs ? `<p>Your characters · Tus personajes: <span class="lv-bigch">${L.me.chs.join(" ")}</span></p>` : ""}</div>${board(10, me)}<button type="button" class="btn" data-lv="leave">Exit · Salir</button>`; }
    return top;
  }
  function joinHTML() {
    return `<div class="card lv-join"><h2>Join a live game · Entrar a un juego</h2><p class="sub">Type the PIN your teacher shows. · Escribe el PIN que muestra tu maestro.</p>
      <input id="lv-pin" class="lv-pinin" inputmode="numeric" maxlength="6" placeholder="123456" autocomplete="off" value="${esc(L.prefill || "")}"><button type="button" class="btn primary lv-big" data-lv="join" ${L.busy ? "disabled" : ""}>Enter · Entrar</button>${L.err ? `<p class="lv-err">${esc(L.err)}</p>` : ""}</div>`;
  }
  function html() {
    let h = `<div class="head"><div><h1>🎮 Live games</h1><p class="sub">Juegos en vivo · ${window.TD_TEACHER ? "Host a game for your class · Organiza un juego" : "Play with your class · Juega con tu clase"}</p></div></div>`;
    if (!F()) return h + `<div class="card"><p>Live games need a student login, so they work in the <b>Smart Results app</b> and on <a href="https://teacherdario.github.io/student-lesson-dashboard/" target="_blank" rel="noopener">teacherdario.github.io/student-lesson-dashboard</a>.</p><p class="sub">Los juegos en vivo funcionan en la app y en el sitio con tu usuario.</p></div>`;
    if (window.TD_TEACHER) { setTimeout(resumeHosted, 0); h += sessBar(); }
    if (L.pin) return h + (L.host ? hostHTML() : playHTML());
    if (window.TD_TEACHER) return h + `<div class="row" style="margin-bottom:10px"><span class="sub">Or join as a player: · O entra como jugador:</span></div>${setupHTML()}<details class="card" style="margin-top:12px"><summary>Join with a PIN · Entrar con PIN</summary>${joinHTML()}</details>`;
    return h + joinHTML();
  }
  /* ---------- 🧩 Word games on every phone (normal style, like the Games section) ---------- */
  let wq = Promise.resolve();
  function wsave(o) { const fb = F(); wq = wq.then(() => fb.setDoc(fb.doc(fb.db, "live", L.pin, "players", fb.auth.currentUser.uid), o, { merge: true })).catch(() => { }); }
  function onHit(ok, w, kind) {
    const g = L.game; if (!g || g.state !== "race" || !L.me) return; const nm = String(window.TD_ME || "");
    const ev = (L.me.ev || []).slice(-8), hits = (L.me.hits || 0) + (ok ? 1 : 0);
    if (ok && w) { const found = (L.me.found || []).concat([w]).slice(-300); L.me = Object.assign({}, L.me, { found }); wsave(L.me.now ? { found, now: L.me.now } : { found }); }
    if (!ok) { const missed = (L.me.missed || []).concat(w ? [w] : []).slice(-100); L.me = Object.assign({}, L.me, { missed }); wsave({ missed }); L.me = Object.assign({}, L.me, { miss: (L.me.miss || 0) + 1 }); wsave({ miss: L.me.miss }); return; }
    if (g.mode !== "gold") { const pts = kind === "bonus" ? 30 : 100; ev.push({ at: now(), t: `${nm} ✅ ${w} (+${pts})` }); L.me = Object.assign({}, L.me, { score: (L.me.score || 0) + pts, hits, ev }); wsave({ score: L.me.score, hits, ev }); draw(); return; }
    if (kind === "bonus" || RC) { const gold = (L.me.gold || 0) + 5; L.me = Object.assign({}, L.me, { gold, hits }); wsave({ gold, hits }); draw(); return; }
    L.me = Object.assign({}, L.me, { hits }); wsave({ hits });
    RC = { opts: [roll(), roll(), roll()], pick: null, target: null }; try { GAMES.pause(true); } catch (e) { } draw();
  }
  function raceTop() { const g = L.game, me = String(window.TD_ME || ""), pos = rank().findIndex(p => p.name === me) + 1;
    return (isTeams() ? teamBoard(false) : "") + `<div class="row lv-top"><span class="lv-pin">PIN <b>${L.pin}</b></span><span class="lv-rclock">⏱ <b id="lv-rtime">${clockS((L.host ? g.qAt : L.qRecv) + g.dur * 60000 - now())}</b></span><span>${isGold() && L.me && L.me.ch ? `<i class="lv-ch">${L.me.ch}</i> ` : ""}<b>${esc(me)}</b> · ${L.me ? sc(meP()) : 0} ${unit()} · #${pos || "–"}</span></div>`; }
  function miniRank() {
    const r = rank(), me = String(window.TD_ME || ""); if (r.length < 2) return ""; const mx = Math.max(1, sc(r[0])); const pos = r.findIndex(p => p.name === me);
    const show = r.slice(0, 5); if (pos >= 5) show.push(r[pos]);
    return `<details class="lv-mini" ${MINI ? "open" : ""}><summary>🏆 Ranking · Posiciones — you are #${pos + 1 || "–"} of ${r.length}</summary>${show.map(p => { const i = r.indexOf(p); return `<div class="lv-mr${p.name === me ? " me" : ""}"><span>${["🥇", "🥈", "🥉"][i] || "#" + (i + 1)}</span><b>${esc(p.name)}</b><i style="width:${Math.max(4, Math.round(sc(p) / mx * 100))}%"></i><em>${sc(p)}</em></div>`; }).join("")}</details>`;
  }
  let MINI = !(window.matchMedia && matchMedia("(pointer:coarse)").matches); document.addEventListener("toggle", e => { if (e.target && e.target.classList && e.target.classList.contains("lv-mini")) MINI = e.target.open; }, true);
  function pushPeers() { if (!window.GAMES || !GAMES.peers || (L.host && !hplay())) return; const uid = myUid(); GAMES.peers(L.players.filter(p => p.id !== uid).map(p => ({ id: p.id, name: p.name, ch: isGold() && p.ch ? p.ch + " " : "", cx: p.cx, tm: isTeams() ? teamOf(p) : "" })));
    if (GAMES.zteam) GAMES.zteam(isTeams() ? { on: true, r: tsum("r"), b: tsum("b"), mine: teamOf(meP()) } : null);
    const n = L.players.length, done = L.players.reduce((a, p) => a + (p.found || []).length, 0); GAMES.team({ done, goal: Math.max(20, n * 12), n }); }
  function raceDraw(s) {
    const g = L.game; let box = document.getElementById("lv-race");
    if (!box) { s.innerHTML = `<div id="lv-race"><div id="lv-rtop"></div><div id="lv-rgame"></div><div id="lv-rchest"></div></div>`; box = document.getElementById("lv-race"); }
    const el = document.getElementById("lv-rgame"), st = window.GAMES && GAMES.state();
    if (window.GAMES && (!st.live || st.live.el !== el)) { let wl = null; try { wl = JSON.parse(g.wl || "[]"); } catch (e) { } GAMES.startLive({ el, games: g.games || [g.game], words: wl, lv: g.lv, src: g.wsrc, label: g.lvTxt || g.lv, on: onHit, pos: o => { if (L.pin && (!L.host || hplay())) wsave({ cx: o }); }, onRound: (gn, th) => { const now2 = `${gn} · ${th}`; L.me = Object.assign({}, L.me || {}, { now: now2 }); wsave({ now: now2 }); } }); }
    document.getElementById("lv-rtop").innerHTML = raceTop() + miniRank(); pushPeers();
    const c = document.getElementById("lv-rchest"); c.innerHTML = RC ? `<div class="lv-rmodal"><div>${chestHTML()}</div></div>` : "";
  }
  function hostPlayDraw(s) { let box = document.getElementById("lv-hp");
    if (!box) { s.innerHTML = `<div id="lv-hp"><div id="lv-race"><div id="lv-rtop"></div><div id="lv-rgame"></div><div id="lv-rchest"></div></div><div id="lv-hpinfo"></div></div>`; }
    const st = document.getElementById("lv-race"), a = document.activeElement; raceDraw(st);
    document.getElementById("lv-hpinfo").innerHTML = `<details class="card lv-hpd" ${HPD ? "open" : ""}><summary>📺 Teacher view: pitch, teams and leaderboard · Vista del maestro</summary>${html()}</details>`; if (STADF) STADF(); }
  let HPD = true; document.addEventListener("toggle", e => { if (e.target && e.target.classList && e.target.classList.contains("lv-hpd")) HPD = e.target.open; }, true);
  function progHTML() {
    const rows = rank(); if (!rows.length) return "";
    return `<h3>📋 Progress of each student · Avance de cada alumno</h3><div class="lv-prog">${rows.map(p => { const f = p.found || [], m = p.missed || [];
      return `<details class="lv-pr" data-p="${esc(p.id)}" ${OPENP.has(p.id) ? "open" : ""}><summary><span class="lv-prn">${isGold() && p.ch ? p.ch + " " : ""}<b>${esc(p.name)}</b></span><span class="lv-prc">✅ <b>${f.length}</b> words</span><span class="lv-prc">❌ ${p.miss || 0}</span><span class="lv-prnow">${esc(p.now || "")}</span></summary>
        <div class="lv-prw">${f.length ? f.map(w => `<span class="ok">${esc(w)}</span>`).join("") : '<span class="sub">No words yet · Aún no hay palabras</span>'}${m.length ? m.map(w => `<span class="no">${esc(w)}</span>`).join("") : ""}</div></details>`; }).join("")}</div>`;
  }
  function missionHTML() { const n = L.players.length; if (!n) return ""; const done = L.players.reduce((a, p) => a + (p.found || []).length, 0), goal = Math.max(20, n * 12), k = Math.min(100, Math.round(done / goal * 100));
    return `<div class="lv-mission"><b>🤝 Class mission · Misión de la clase: ${done}/${goal}</b><div class="lv-mbar"><i style="width:${k}%"></i></div><small>Every right answer from any student counts · Cada respuesta correcta de cualquier alumno cuenta</small></div>`; }
  function raceHostHTML(head) { const g = L.game;
    return head + `<div class="lv-rhost"><div class="lv-rbig"><span>${esc(rgList(g.games || [g.game]))} · ${esc(g.lvTxt || g.lv)}</span><b id="lv-rtime">${clockS(g.qAt + g.dur * 60000 - now())}</b><small>Students are playing on their phones · Los alumnos juegan en su celular · ${g.mode === "gold" ? "🪙 Gold Quest: a chest after every word" : "🏁 +100 per word"}</small></div>
      ${isTeams() ? teamBoard(true) : ""}${(g.games || [g.game]).includes("zs") ? (stadium(), `<h3>🏟️ Live pitch · Cancha en vivo</h3><canvas id="lv-stad" class="lv-stad" aria-label="Live view of every student's Zombie Goal player"></canvas>`) : ""}
      ${hplay() ? "" : `<button type="button" class="btn" data-lv="hplay">🎮 Play too · Jugar también</button>`}${isTeams() ? `<h3>👥 Teams · Equipos</h3>${teamCols(true)}` : ""}
      ${missionHTML()}${feedHTML()}<h3>🏆 Leaderboard · Posiciones</h3>${board(15)}${progHTML()}<button type="button" class="btn primary lv-big" data-lv="next">🏁 Finish now · Terminar</button></div>`; }
  function draw() {
    const s = document.getElementById("v-live"); if (!s) return;
    if (L.pin && !L.host && L.game && L.game.state === "race") { raceDraw(s); return; }
    if (hplay() && L.game && L.game.state === "race") { hostPlayDraw(s); return; }
    try { if (window.GAMES && GAMES.state().live) GAMES.stopLive(); } catch (e) { } RC = null;
    const a = document.activeElement, keep = a && a.id === "lv-pin" ? a.value : null;
    s.innerHTML = html(); if (STADF) STADF();
    if (keep != null) { const i = document.getElementById("lv-pin"); if (i) { i.value = keep; i.focus(); } }
  }
  window.LIVE = { draw, build: c => ({ qs: buildQuestions(c), tx: TX }), sources };

  document.addEventListener("click", ev => {
    const b = ev.target.closest && ev.target.closest("[data-lv]"); if (!b) return; const a = b.dataset.lv, c = cfg();
    if (a === "src") { const i = c.src.indexOf(b.dataset.v); if (i < 0) c.src.push(b.dataset.v); else c.src.splice(i, 1); store(); draw(); }
    else if (a === "lv") { c.lv = b.dataset.v; store(); draw(); }
    else if (a === "type") { c.type = b.dataset.v; store(); draw(); }
    else if (a === "mode") { c.mode = b.dataset.v; store(); draw(); }
    else if (a === "style") { c.style = b.dataset.v; store(); draw(); }
    else if (a === "rg") { const v = b.dataset.v, i = c.games.indexOf(v); if (i < 0) c.games.push(v); else if (c.games.length > 1) c.games.splice(i, 1); store(); draw(); }
    else if (a === "rgall") { c.games = RG.map(r => r[0]); store(); draw(); }
    else if (a === "wkind") { c.wkind = b.dataset.v; L.err = ""; store(); draw(); }
    else if (a === "wc") { const v = b.dataset.v, i = c.wcourse.indexOf(v); if (i < 0) c.wcourse.push(v); else c.wcourse.splice(i, 1); store(); draw(); }
    else if (a === "wsrc") { c.wsrc = b.dataset.v; store(); draw(); }
    else if (a === "dur") { c.dur = +b.dataset.v; store(); draw(); }
    else if (a === "zteams") { c.zteams = !!b.dataset.v; store(); draw(); }
    else if (a === "team") { if (!L.pin || L.host) return; L.me = Object.assign({}, L.me || {}, { team: b.dataset.v }); wsave({ team: b.dataset.v }); if (L.game && L.game.tm && L.game.tm[myUid()]) { /* the teacher's choice wins */ } draw(); }
    else if (a === "mv") { if (!L.host || !L.game) return; const p = L.players.find(x => x.id === b.dataset.v); if (!p) return; const cur = teamOf(p), nx = cur === "r" ? "b" : "r"; const tm = Object.assign({}, L.game.tm || {}, { [p.id]: nx }); L.game.tm = tm; setState({ tm }); draw(); }
    else if (a === "bal") { if (!L.host || !L.game) return; const tm = balanceTm(true); L.game.tm = tm; setState({ tm }); draw(); }
    else if (a === "hplay") hostPlay();
    else if (a === "chest") pickChest(+b.dataset.v);
    else if (a === "pz") pzTap(+b.dataset.v);
    else if (a === "pzk") pzKey(b.dataset.v);
    else if (a === "pzok") pzCheck();
    else if (a === "pzback") { if (PZ && PZ.pick.length) { PZ.pick.pop(); draw(); } }
    else if (a === "pzb") { if (PZ) { PZ.pick.splice(+b.dataset.v, 1); PZ.msg = ""; draw(); } }
    else if (a === "target") { const g = L.game, ch = g && curC(); if (ch && !ch.done) applyChest(b.dataset.v); }
    else if (a === "n" || a === "secs") { c[a] = +b.dataset.v; store(); draw(); }
    else if (a === "allow") { c.allow = c.allow || []; const i = c.allow.indexOf(b.dataset.v); if (i < 0) c.allow.push(b.dataset.v); else c.allow.splice(i, 1); store(); draw(); }
    else if (a === "create") create();
    else if (a === "start" || a === "next") { try { speechSynthesis.cancel(); } catch (e) { } const g = L.game; if (!g) return; if (g.kind === "race") { setState(g.state === "lobby" ? Object.assign({ state: "race", qAt: now() }, g.teams ? { tm: balanceTm(false) } : {}) : { state: "end" }); return; } if (g.qi + 1 >= g.Q.length) setState({ state: "end" }); else { const nq = g.Q[g.qi + 1]; if (nq.k) loadFor(nq.k); setState({ state: "q", qi: g.qi + 1, qAt: now() }); } }
    else if (a === "close") { if (L.host) closeGame(); }
    else if (a === "sess") { focusS(b.dataset.v); window.scrollTo(0, 0); }
    else if (a === "newg") { Object.assign(L, { pin: null, host: false, game: null, players: [], err: "" }); draw(); window.scrollTo(0, 0); }
    else if (a === "again") { closeGame(); }
    else if (a === "copy") { const u = joinURL(L.pin); (navigator.clipboard ? navigator.clipboard.writeText(shareText(L.pin)) : Promise.reject()).then(() => { b.textContent = "✓ Copied · Copiado"; }).catch(() => { prompt("Copy this link:", u); }); }
    else if (a === "share") { navigator.share({ title: "Smart Results · Live game", text: shareText(L.pin) }).catch(() => { }); }
    else if (a === "join") { const i = document.getElementById("lv-pin"); join(i && i.value); }
    else if (a === "ans") answer(+b.dataset.v);
    else if (a === "leave") leave();
    else if (a === "play") { const tx = (L.game && L.game.TXT) || []; playAudio(tx[+b.dataset.v]); }
    else if (a === "stopau") { try { speechSynthesis.cancel(); } catch (e) { } }
  });
  document.addEventListener("keydown", ev => { if (ev.key === "Enter" && ev.target && ev.target.id === "lv-pin") join(ev.target.value);
    const g = L.game; if (!g || L.host || g.state !== "q" || curView() !== "live" || ev.ctrlKey || ev.metaKey || ev.altKey) return; const t = ev.target; if (t && /INPUT|TEXTAREA|SELECT/.test(t.tagName)) return;
    const q = g.Q[g.qi]; if (!INTER(q)) return; const k = ev.key.toLowerCase();
    if (q.t === "miss" && /^[a-z]$/.test(k)) pzKey(k);
    else if (q.t === "ana" && /^[a-z]$/.test(k)) { const z = pz(q); const i = q.sc.split("").findIndex((c, j) => c === k && !z.pick.includes(j)); if (i >= 0) pzTap(i); }
    else if (q.t === "ana" && ev.key === "Backspace" && PZ) { PZ.pick.pop(); draw(); } });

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
.lv-mini{background:var(--surface,#fff);border:1px solid var(--line,#dfe5ee);border-radius:12px;padding:6px 10px;margin:6px 0}.lv-mini summary{font-weight:800;cursor:pointer}.lv-mr{display:grid;grid-template-columns:34px minmax(60px,110px) 1fr 52px;align-items:center;gap:6px;margin:3px 0;font-size:.92rem}.lv-mr b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.lv-mr i{display:block;height:12px;border-radius:6px;background:#7048e8}.lv-mr.me{background:#fff4d6;border-radius:8px}.lv-mr.me i{background:#f5a524}.lv-mr em{font-style:normal;text-align:right;font-weight:800}
.lv-sess{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px;align-items:stretch}.lv-sess-h{width:100%;font-weight:800}.lv-schip{display:grid;gap:2px;text-align:left;font:inherit;color:inherit;background:var(--surface,#fff);border:2px solid var(--line,#dfe5ee);border-radius:12px;padding:8px 12px;cursor:pointer;min-width:150px}.lv-schip.on{border-color:#7048e8;background:#f1ecff}.lv-schip span{font-size:.85rem}.lv-schip small{color:#5d6779}.lv-schip.add{border-style:dashed;color:#7048e8}
.lv-mission{margin:10px 0;padding:10px 14px;border-radius:12px;background:#eefaf2;border:1px solid #bfe8cd}.lv-mbar{height:14px;border-radius:7px;background:#d5e6da;overflow:hidden;margin:6px 0}.lv-mbar i{display:block;height:100%;background:#2e9b5f}
.lv-podium{display:grid;grid-template-columns:1fr 1fr 1fr;align-items:end;gap:10px;height:260px;margin:10px 0}.lv-podium>div{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;border-radius:14px 14px 0 0;color:#fff;padding:8px;text-align:center}
.lv-podium .p1{height:100%;background:#d89e00}.lv-podium .p2{height:75%;background:#8a8f98}.lv-podium .p3{height:55%;background:#b0642a}.lv-podium span{font:900 2rem system-ui}.lv-podium em{font-style:normal}
.lv-wait,.lv-join{text-align:center}.lv-spin{font-size:3rem;animation:lvb 1s infinite alternate}@keyframes lvb{to{transform:translateY(-8px)}}
.lv-pinin{width:100%;max-width:320px;font:900 2.2rem system-ui;letter-spacing:.2em;text-align:center;padding:10px;border:2px solid var(--line);border-radius:14px;background:var(--surface,var(--bg));color:inherit;margin:10px auto;display:block}
.lv-res.ok{border-color:#26890c}.lv-res.no{border-color:#e21b3c}.lv-res{text-align:center;border-width:2px}
.lv-ctx{border:1px solid var(--line);border-radius:12px;background:var(--surface,var(--bg));margin:8px 0;padding:6px 12px}.lv-ctx summary{cursor:pointer;font-weight:800}.lv-ctx div{max-height:34vh;overflow:auto;line-height:1.55;font-size:.95rem;margin-top:6px}
.lv-au{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;margin:8px 0}
.lv-pz{text-align:center}.lv-clue{font-size:1.15rem;margin:4px 0 10px}.lv-slots{display:flex;flex-wrap:wrap;gap:5px;justify-content:center;margin:10px 0}.lv-slots span{width:clamp(30px,9vw,46px);height:clamp(40px,11vw,54px);display:grid;place-items:center;border-bottom:4px solid var(--ink,#13285f);background:var(--sunken,#f1f3f7);border-radius:6px 6px 0 0;font:900 clamp(1.2rem,5vw,1.7rem) system-ui}.lv-slots span.h{background:#fff3c4}
.lv-tiles{display:flex;flex-wrap:wrap;gap:7px;justify-content:center}.lv-tiles button{width:clamp(42px,12vw,56px);height:clamp(42px,12vw,56px);border:0;border-radius:12px;background:#ffd84d;color:#13285f;font:900 1.5rem system-ui;cursor:pointer;box-shadow:0 3px 0 #d6aa00}.lv-tiles button:disabled{opacity:.2;box-shadow:none}
.lv-keys{display:flex;flex-wrap:wrap;gap:5px;justify-content:center;max-width:560px;margin:0 auto}.lv-keys button{width:clamp(28px,8.4vw,42px);height:44px;border:1.5px solid var(--line);background:var(--surface,#fff);color:inherit;border-radius:8px;font:800 1rem system-ui;cursor:pointer}.lv-keys button.y{background:#c9f1d6;border-color:#3dc46b}.lv-keys button.n{background:#ffd6d6;border-color:#f04a4a;opacity:.6}.lv-lives{font-size:1.4rem;margin:4px 0}
.lv-line{min-height:52px;border:2px dashed #9fb0ff;border-radius:12px;padding:6px;display:flex;flex-wrap:wrap;gap:6px;justify-content:center;align-items:center;margin:8px 0}.lv-line button{border:0;background:#2f5bea;color:#fff;border-radius:9px;padding:8px 12px;font:700 1rem system-ui;cursor:pointer}
.lv-chips2{display:flex;flex-wrap:wrap;gap:7px;justify-content:center}.lv-chips2 button{border:1.5px solid #c9d3ff;background:#f3f6ff;color:#13285f;border-radius:9px;padding:9px 13px;font:700 1rem system-ui;cursor:pointer}.lv-chips2 button:disabled{opacity:.2}
.lv-pzrow{justify-content:center;margin-top:10px}.lv-pzmsg{font-weight:800;margin-top:8px}.lv-solved{text-align:center;font-weight:800;font-size:1.2rem}.lv-answer{text-align:center;font:900 clamp(1.6rem,5vw,2.8rem) system-ui;color:#26890c;margin:10px 0}.lv-answer small{display:block;font-size:1rem;color:var(--muted);font-weight:700}
.lv-games{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:8px}.lv-gm{display:flex;align-items:center;gap:8px;border:2px solid var(--line);background:var(--surface,var(--bg));color:inherit;border-radius:12px;padding:10px;font:700 .95rem system-ui;cursor:pointer;text-align:left}.lv-gm span{font-size:1.5rem}.lv-gm[aria-pressed=true]{border-color:#7048e8;background:#7048e81a}
.lv-rclock{font-weight:800}.lv-rmodal{position:fixed;inset:0;background:#0008;z-index:60;display:grid;place-items:center;padding:14px}.lv-rmodal>div{width:min(520px,100%)}.lv-rmodal .lv-gq{background:var(--surface,#fff);margin:0}
.lv-rbig{display:flex;flex-direction:column;align-items:center;gap:4px;margin:10px 0}.lv-rbig span{font-weight:800;font-size:1.2rem}.lv-rbig b{font:900 clamp(3rem,10vw,6rem)/1 system-ui;color:#7048e8}.lv-rbig small{color:var(--muted);text-align:center}
.lv-prog{display:grid;gap:6px;margin:6px 0 10px}.lv-pr{border:1px solid var(--line);border-radius:12px;background:var(--surface,var(--bg));padding:6px 12px}.lv-pr summary{display:flex;flex-wrap:wrap;gap:6px 16px;align-items:center;cursor:pointer}.lv-prn{min-width:130px}.lv-prc{font-weight:700}.lv-prnow{color:var(--muted);font-size:.85rem}
.lv-prw{display:flex;flex-wrap:wrap;gap:5px;margin:8px 0 4px}.lv-prw span{border-radius:999px;padding:3px 10px;font-weight:700;font-size:.85rem}.lv-prw .ok{background:#c9f1d6;color:#0b4a22}.lv-prw .no{background:#ffd6d6;color:#7a1010;text-decoration:line-through}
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
