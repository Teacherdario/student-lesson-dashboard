/* Teacher Dario · Word games: Word search, Anagram, Hangman, Boggle, Sentence builder, Memory.
   Students play with the vocabulary and verbs of their own level(s); teachers can choose any level. */
(function () {
  const LV = ["A1", "A2", "B1", "B2", "C1", "C2"];
  const esc = t => String(t == null ? "" : t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const shuf = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const say = t => { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = "en-US"; u.rate = .9; speechSynthesis.speak(u); } catch (e) { } };
  const curView = () => (location.hash.slice(1) || "");
  const store = () => { if (typeof S === "undefined" || !S) return {}; if (!S.games) S.games = {}; return S.games; };
  const persist = () => { try { if (typeof save === "function") save(); } catch (e) { } };
  const setAct = l => { window.TD_ACT = l ? { v: "games", l } : null; try { window.TRACK && TRACK.bump && TRACK.bump(); } catch (e) { } };

  /* ---------- who can play which level ---------- */
  const isTeacher = () => !!window.TD_TEACHER;
  function myLevels() {
    if (isTeacher()) return LV;
    const c = (window.TD_CODES || []).map(x => x === "A0" ? "A1" : x === "PET" ? "B1" : x === "FCE" ? "B2" : x).filter(x => LV.includes(x));
    const u = [...new Set(c)];
    return u.length ? LV.filter(l => u.includes(l)) : [LV.includes(window.TD_LEVEL) ? window.TD_LEVEL : "A1"];
  }

  /* ---------- word bank: vocabulary + verbs of the level ---------- */
  const SRC = [["both", "🧠+🔤 Words & verbs"], ["vocab", "🧠 Vocabulary"], ["verbs", "🔤 Verbs"]];
  function bank(lv, src) {
    const out = [], seen = new Set();
    if (src !== "verbs") { try { (window.VOCAB ? VOCAB.units(lv) : []).forEach(u => (u.words || []).forEach(w => out.push({ w: w.w, es: w.es, e: w.e, xs: w.xs, t: w.t }))); } catch (e) { } }
    if (src !== "vocab") { try { (window.VERBS ? VERBS.units(lv) : []).forEach(u => (u || []).forEach(v => out.push({ w: v.b, es: v.es, e: v.s, xs: v.xs, t: "verb", pa: v.pa, pp: v.pp }))); } catch (e) { } }
    return out.filter(x => x.w && !seen.has(x.w.toLowerCase()) && seen.add(x.w.toLowerCase()));
  }
  const POS = { noun: "Nouns · Sustantivos", verb: "Verbs · Verbos", adj: "Adjectives · Adjetivos", adjective: "Adjectives · Adjetivos", adv: "Adverbs · Adverbios", adverb: "Adverbs · Adverbios", phrase: "Phrases · Frases", prep: "Prepositions · Preposiciones" };
  const posName = g => POS[String(g || "").toLowerCase()] || (g ? String(g)[0].toUpperCase() + String(g).slice(1) : "Words · Palabras");
  function themes(lv, src) {
    const out = [];
    if (src !== "verbs") { try { (window.VOCAB ? VOCAB.units(lv) : []).forEach((u, i) => { const ws = (u.words || []).filter(w => w.w).map(w => ({ w: w.w, es: w.es, e: w.e, xs: w.xs, t: w.t })); if (ws.length) out.push({ id: "v" + i, name: `Unit ${u.k || i + 1} · ${posName(u.g)}`, words: ws }); }); } catch (e) { } }
    if (src !== "vocab") { try { (window.VERBS ? VERBS.units(lv) : []).forEach((a, i) => { const ws = (a || []).filter(v => v.b).map(v => ({ w: v.b, es: v.es, e: v.s, xs: v.xs, t: "verb", pa: v.pa, pp: v.pp })); if (ws.length) out.push({ id: "b" + i, name: `Verbs · Set ${i + 1} · Verbos ${i + 1}`, words: ws }); }); } catch (e) { } }
    return out;
  }
  const NEED = { ws: 6, ana: 5, hang: 5, bog: 4, sent: 4, mem: 6 };
  function okFor(id, b) {
    const sg = n => single(b, 3, n).length;
    return id === "ws" ? sg(12) >= NEED.ws : id === "ana" || id === "hang" ? sg(12) >= NEED.ana : id === "bog" ? sg(8) >= NEED.bog : id === "sent" ? b.filter(x => x.e && x.e.split(/\s+/).length >= 4 && x.e.split(/\s+/).length <= 13).length >= NEED.sent : id === "mem" ? b.filter(x => x.es && x.w.length <= 16 && x.es.length <= 22).length >= NEED.mem : false;
  }
  function liveThemes() { const m = new Map(); (G.live.words || []).forEach(w => { const k = w.th || G.live.label || "Words"; if (!m.has(k)) m.set(k, []); m.get(k).push(w); }); return [...m].map(([k, v]) => ({ id: k, name: k, words: v })); }
  function grow(T, i, id) { let words = T[i].words.slice(), names = [T[i].name], j = i + 1; while (!okFor(id, words) && names.length < T.length) { const t = T[j % T.length]; words = words.concat(t.words); names.push(t.name); j++; } return { name: names.length > 2 ? `${names[0]} + ${names.length - 1} more · más` : names.join(" + "), words }; }
  function pickTheme(id) {
    const T = G.live && G.live.words ? liveThemes() : themes(G.lv, G.src); if (!T.length) return null;
    if (G.thSel && !G.live) { const i = T.findIndex(x => x.id === G.thSel); if (i >= 0) return grow(T, i, id); }
    const ok = T.filter(t => okFor(id, t.words)); if (ok.length) { const t = ok[Math.floor(Math.random() * ok.length)]; return { name: t.name, words: t.words }; }
    return grow(T, Math.floor(Math.random() * T.length), id);
  }
  const lvLabel = () => (G.live && G.live.words ? "" : G.lv + " · ") + (G.cur ? G.cur.name : "");
  const LVX = { PET: 2, FCE: 3, A0: 0 };
  const lvi = () => { const i = LV.indexOf(G.lv); return i >= 0 ? i : (LVX[G.lv] != null ? LVX[G.lv] : 2); };
  const gb = () => G.cur ? G.cur.words : G.live && G.live.words ? G.live.words : bank(G.lv, G.src);
  const single = (b, min, max) => b.filter(x => /^[a-z]+$/i.test(x.w) && x.w.length >= (min || 3) && x.w.length <= (max || 12));
  let DICT = null;
  function known() {
    if (DICT) return DICT; DICT = new Set();
    LV.forEach(l => bank(l, "both").forEach(x => { [x.w, x.pa, x.pp].forEach(w => w && /^[a-z]+$/i.test(w) && DICT.add(w.toLowerCase())); if (x.t === "noun" && /^[a-z]+$/i.test(x.w)) DICT.add(x.w.toLowerCase() + "s"); }));
    ((window.DICT_DATA || {}).entries || []).forEach(r => r[0] && /^[a-z]+$/i.test(r[0]) && DICT.add(r[0].toLowerCase()));
    "a an the and or but to in on at of for with from by up out off is am are was were be been do does did go goes went get got see saw say said have has had can will not no yes it its he she we they you me him her us them my your his our their this that these those here there what who how why when where yes new old big small good bad hot cold day year time man men woman women boy girl dog cat car bus run ran sun sea eat ate tea cup pen box red top hat bed leg arm eye ear toe".split(" ").forEach(w => DICT.add(w));
    return DICT;
  }

  const GAMES = [
    ["ws", "🔎", "Word search", "Sopa de letras", "Find the hidden words in the grid."],
    ["ana", "🔀", "Anagram", "Anagrama", "Put the letters in order to make the word."],
    ["hang", "🪢", "Hangman", "Ahorcado", "Guess the word letter by letter before you lose."],
    ["bog", "🎲", "Boggle", "Boggle", "Join touching letters to find words. Beat the clock!"],
    ["sent", "🧩", "Sentence builder", "Construye oraciones", "Put the words in the right order."],
    ["mem", "🃏", "Memory", "Memorama", "Match each English word with its Spanish meaning."]
  ];
  const gName = id => (GAMES.find(g => g[0] === id) || [])[2] || id;

  /* ---------- state ---------- */
  const G = { lv: null, src: "both", game: null, st: null, timer: null };
  const root = () => G.live ? G.live.el : document.getElementById("v-games");
  const hit = (ok, w, kind) => { if (ok && G.st && w) (G.st.got = G.st.got || []).push(w); try { if (G.live && G.live.on) G.live.on(ok, w, kind || ""); } catch (e) { } };
  function stopTimer() { if (G.timer) clearInterval(G.timer); G.timer = null; }
  function finish(score, detail) {
    if (G.live) { stopTimer(); G.st.done = { score, detail, live: true }; const k = G.st; setTimeout(() => { if (G.live && G.st === k) liveRound(); }, 1600); return; }
    stopTimer(); const k = G.game, lv = G.lv, s = store(); const r = s[k] || (s[k] = {}); const rl = r[lv] || (r[lv] = { best: 0, plays: 0 });
    rl.plays++; const isBest = score > rl.best; if (isBest) rl.best = score; rl.at = Date.now(); persist();
    const th = G.cur ? G.cur.name : "", got = (G.st && G.st.got) || [];
    rl.log = (rl.log || []).concat([{ at: Date.now(), th, score, words: got.slice(0, 40) }]).slice(-20); persist();
    try { window.TRACK && TRACK.done && TRACK.done("🧩", `${gName(k)} ${lv}${th ? " · " + th : ""}: ${score} pts${detail ? " · " + detail : ""}${got.length ? " · ✅ " + got.join(", ") : ""}`); } catch (e) { }
    G.st.done = { score, detail, best: rl.best, isBest };
  }

  /* ================= WORD SEARCH ================= */
  function wsNew() {
    const li = lvi(), size = li < 2 ? 10 : li < 4 ? 12 : 13, n = li < 2 ? 7 : li < 4 ? 9 : 10;
    const dirs = [[0, 1], [1, 0]].concat(li >= 2 ? [[1, 1], [-1, 1]] : []).concat(li >= 4 ? [[0, -1], [-1, 0], [-1, -1], [1, -1]] : []);
    const words = shuf(single(gb(), 3, size)).slice(0, n * 3);
    const grid = Array(size * size).fill(""), placed = [];
    for (const x of words.sort((a, b) => b.w.length - a.w.length)) {
      if (placed.length >= n) break; const w = x.w.toUpperCase();
      for (let t = 0; t < 150; t++) {
        const [dr, dc] = dirs[Math.floor(Math.random() * dirs.length)], r0 = Math.floor(Math.random() * size), c0 = Math.floor(Math.random() * size);
        const cells = []; let ok = true;
        for (let i = 0; i < w.length; i++) { const r = r0 + dr * i, c = c0 + dc * i; if (r < 0 || c < 0 || r >= size || c >= size) { ok = false; break; } const k = r * size + c; if (grid[k] && grid[k] !== w[i]) { ok = false; break; } cells.push(k); }
        if (!ok) continue; cells.forEach((k, i) => grid[k] = w[i]); placed.push({ x, w, cells, found: false }); break;
      }
    }
    const AB = "AAABCDEEEEFGHIIIJKLMNNOOOPQRRSSTTTUUVWXYZ";
    for (let i = 0; i < grid.length; i++) if (!grid[i]) grid[i] = AB[Math.floor(Math.random() * AB.length)];
    G.st = { size, grid, placed, sel: null, foundCells: new Set(), t0: Date.now(), sec: 0 };
    G.timer = setInterval(() => { G.st.sec = Math.floor((Date.now() - G.st.t0) / 1000); const e = document.getElementById("gm-clock"); if (e) e.textContent = clock(G.st.sec); }, 1000);
  }
  const clock = s => Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  function wsHTML() {
    const s = G.st, left = s.placed.filter(p => !p.found).length;
    return `<div class="gm-top"><b>🔎 Word search · ${esc(lvLabel())}</b><span>⏱ <b id="gm-clock">${clock(s.sec)}</b></span><span>${s.placed.length - left}/${s.placed.length} found</span></div>
    <p class="gm-help"><b>Slide</b> your finger or mouse across a word (or tap the first and last letter). · <b>Desliza</b> el dedo o el mouse sobre la palabra.</p>
    <div class="gm-ws" style="--n:${s.size}">${s.grid.map((L, i) => `<button type="button" data-g="ws" data-i="${i}" class="${s.foundCells.has(i) ? "f" : ""}${s.sel === i ? " s" : ""}">${L}</button>`).join("")}</div>
    <div class="gm-words">${s.placed.map(p => `<span class="${p.found ? "f" : ""}">${esc(p.x.w)} <small>${esc(p.x.es || "")}</small></span>`).join("")}</div>`;
  }
  function wsTap(i) {
    const s = G.st; if (s.done) return;
    if (s.sel == null) { s.sel = i; return; }
    const a = s.sel; s.sel = null; if (a === i) return; wsCheck(a, i);
  }
  function wsLine(a, i) { const s = G.st, n = s.size, r1 = Math.floor(a / n), c1 = a % n, r2 = Math.floor(i / n), c2 = i % n; if (!(r1 === r2 || c1 === c2 || Math.abs(r2 - r1) === Math.abs(c2 - c1))) return null; const dr = Math.sign(r2 - r1), dc = Math.sign(c2 - c1), len = Math.max(Math.abs(r2 - r1), Math.abs(c2 - c1)) + 1, out = []; for (let k = 0; k < len; k++) out.push((r1 + dr * k) * n + (c1 + dc * k)); return out; }
  function wsCheck(a, i) {
    const s = G.st; if (!s || s.done) return;
    const n = s.size, r1 = Math.floor(a / n), c1 = a % n, r2 = Math.floor(i / n), c2 = i % n, dr = Math.sign(r2 - r1), dc = Math.sign(c2 - c1);
    const len = Math.max(Math.abs(r2 - r1), Math.abs(c2 - c1)) + 1;
    if (!(r1 === r2 || c1 === c2 || Math.abs(r2 - r1) === Math.abs(c2 - c1))) { flash("Straight lines only · Solo en línea recta"); return; }
    const cells = []; for (let k = 0; k < len; k++) cells.push((r1 + dr * k) * n + (c1 + dc * k));
    const str = cells.map(k => s.grid[k]).join(""), rev = str.split("").reverse().join("");
    const p = s.placed.find(p => !p.found && (p.w === str || p.w === rev));
    if (p) { p.found = true; cells.forEach(k => s.foundCells.add(k)); say(p.x.w); hit(true, p.x.w); if (s.placed.every(p => p.found)) { const sc = Math.max(10, s.placed.length * 20 - Math.floor(s.sec / 5)); finish(sc, `${s.placed.length} words in ${clock(s.sec)}`); } }
    else flash("Not a word from the list · No está en la lista");
  }

  /* ================= ANAGRAM ================= */
  function roundsOf(n, min, max) { return shuf(single(gb(), min, max)).slice(0, n); }
  function scramble(w) { let s = w; for (let k = 0; k < 12 && s === w; k++) s = shuf(w.split("")).join(""); return s; }
  function anaNew() { const words = roundsOf(10, 3, 10); G.st = { words, i: 0, score: 0, ok: 0, pick: [], tiles: null, hint: false, msg: "" }; anaRound(); }
  function anaRound() { const s = G.st, w = s.words[s.i].w.toLowerCase(); s.tiles = scramble(w).split("").map((ch, k) => ({ ch, k, used: false })); s.pick = []; s.hint = false; }
  function anaHTML() {
    const s = G.st, x = s.words[s.i];
    return `<div class="gm-top"><b>🔀 Anagram · ${esc(lvLabel())}</b><span>Word ${s.i + 1}/${s.words.length}</span><span>⭐ ${s.score}</span></div>
    <p class="gm-clue">🇲🇽 <b>${esc(x.es || "")}</b> ${x.t ? `<small>(${esc(x.t)})</small>` : ""}${s.hint ? ` · first letter: <b>${esc(x.w[0].toUpperCase())}</b>` : ""}</p>
    <div class="gm-ans">${x.w.split("").map((_, k) => `<span>${s.pick[k] != null ? esc(s.tiles[s.pick[k]].ch.toUpperCase()) : ""}</span>`).join("")}</div>
    <div class="gm-tiles">${s.tiles.map((t, k) => `<button type="button" data-g="ana" data-i="${k}" ${t.used ? "disabled" : ""}>${esc(t.ch.toUpperCase())}</button>`).join("")}</div>
    <div class="gm-row"><button type="button" class="gm-btn g" data-g="ana-back">⌫ Delete</button><button type="button" class="gm-btn g" data-g="ana-hint">💡 Hint</button><button type="button" class="gm-btn g" data-g="ana-skip">⏭ Skip</button><button type="button" class="gm-btn g" data-g="say" data-w="${esc(x.w)}">🔊</button></div>
    ${s.msg ? `<p class="gm-msg">${s.msg}</p>` : ""}`;
  }
  function anaNext(gotIt) {
    const s = G.st, x = s.words[s.i];
    s.msg = gotIt ? `✅ <b>${esc(x.w)}</b>` : `The word was <b>${esc(x.w)}</b> · La palabra era <b>${esc(x.w)}</b>`;
    s.i++; if (s.i >= s.words.length) { finish(s.score, `${s.ok}/${s.words.length} words`); return; } anaRound();
  }
  function anaTap(k) {
    const s = G.st, x = s.words[s.i]; if (s.tiles[k].used) return; s.tiles[k].used = true; s.pick.push(k); s.msg = "";
    if (s.pick.length === x.w.length) {
      const got = s.pick.map(i => s.tiles[i].ch).join("");
      if (got === x.w.toLowerCase()) { s.score += s.hint ? 5 : 10; s.ok++; say(x.w); hit(true, x.w); anaNext(true); }
      else { s.msg = "❌ Try again · Intenta otra vez"; s.tiles.forEach(t => t.used = false); s.pick = []; }
    }
  }

  /* ================= HANGMAN ================= */
  function hangNew() { const words = roundsOf(8, 4, 12); G.st = { words, i: 0, score: 0, ok: 0, guess: new Set(), miss: 0, msg: "" }; }
  const MAXMISS = 6;
  function hangSVG(m) {
    const p = ['<circle cx="70" cy="38" r="10"/>', '<line x1="70" y1="48" x2="70" y2="80"/>', '<line x1="70" y1="56" x2="56" y2="70"/>', '<line x1="70" y1="56" x2="84" y2="70"/>', '<line x1="70" y1="80" x2="58" y2="100"/>', '<line x1="70" y1="80" x2="82" y2="100"/>'];
    return `<svg viewBox="0 0 120 120" class="gm-hang"><g stroke="#24324f" stroke-width="4" fill="none" stroke-linecap="round"><line x1="10" y1="112" x2="110" y2="112"/><line x1="30" y1="112" x2="30" y2="10"/><line x1="30" y1="10" x2="70" y2="10"/><line x1="70" y1="10" x2="70" y2="28"/>${p.slice(0, m).join("")}</g></svg>`;
  }
  function hangHTML() {
    const s = G.st, x = s.words[s.i], w = x.w.toLowerCase();
    return `<div class="gm-top"><b>🪢 Hangman · ${esc(lvLabel())}</b><span>Word ${s.i + 1}/${s.words.length}</span><span>⭐ ${s.score}</span></div>
    <div class="gm-hrow">${hangSVG(s.miss)}<div><p class="gm-clue">🇲🇽 <b>${esc(x.es || "")}</b> ${x.t ? `<small>(${esc(x.t)})</small>` : ""}</p><p>❤️ ${MAXMISS - s.miss} lives · vidas</p></div></div>
    <div class="gm-ans">${w.split("").map(ch => `<span>${s.guess.has(ch) ? ch.toUpperCase() : ""}</span>`).join("")}</div>
    <div class="gm-keys">${"QWERTYUIOPASDFGHJKLZXCVBNM".split("").map(ch => `<button type="button" data-g="hang" data-c="${ch.toLowerCase()}" ${s.guess.has(ch.toLowerCase()) ? "disabled" : ""} class="${s.guess.has(ch.toLowerCase()) ? (w.includes(ch.toLowerCase()) ? "y" : "n") : ""}">${ch}</button>`).join("")}</div>
    ${s.msg ? `<p class="gm-msg">${s.msg}</p>` : ""}`;
  }
  function hangKey(ch) {
    const s = G.st, x = s.words[s.i], w = x.w.toLowerCase(); if (s.guess.has(ch)) return; s.guess.add(ch); s.msg = "";
    if (!w.includes(ch)) s.miss++;
    const won = w.split("").every(c => s.guess.has(c)), lost = s.miss >= MAXMISS;
    if (won || lost) {
      if (won) { s.score += 5 + (MAXMISS - s.miss) * 2; s.ok++; say(x.w); hit(true, x.w); s.msg = `✅ <b>${esc(x.w)}</b>!`; } else { hit(false, x.w); } if (!won) s.msg = `The word was <b>${esc(x.w)}</b> · La palabra era <b>${esc(x.w)}</b>`;
      s.i++; s.guess = new Set(); s.miss = 0;
      if (s.i >= s.words.length) finish(s.score, `${s.ok}/${s.words.length} words`);
    }
  }

  /* ================= BOGGLE ================= */
  function bogNew() {
    const li = lvi(), n = li < 3 ? 4 : 5, secs = 180;
    const grid = Array(n * n).fill(""), hidden = [];
    const nb = k => { const r = Math.floor(k / n), c = k % n, o = []; for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { if (!dr && !dc) continue; const rr = r + dr, cc = c + dc; if (rr >= 0 && cc >= 0 && rr < n && cc < n) o.push(rr * n + cc); } return o; };
    const cand = shuf(single(gb(), 3, n === 4 ? 6 : 8));
    for (const x of cand) {
      if (hidden.length >= (n === 4 ? 4 : 6)) break; const w = x.w.toUpperCase();
      const walk = (k, i, path) => { if (grid[k] && grid[k] !== w[i]) return null; if (path.includes(k)) return null; const p = path.concat(k); if (i === w.length - 1) return p; for (const m of shuf(nb(k))) { const r = walk(m, i + 1, p); if (r) return r; } return null; };
      let path = null; for (const st of shuf([...Array(n * n).keys()])) { path = walk(st, 0, []); if (path) break; }
      if (path) { path.forEach((k, i) => grid[k] = w[i]); hidden.push({ x, w, found: false }); }
    }
    const AB = "AAEEEIIOOUSSTTRRNNLLDCMPBGHY";
    for (let i = 0; i < grid.length; i++) if (!grid[i]) grid[i] = AB[Math.floor(Math.random() * AB.length)];
    G.st = { n, grid, nb, hidden, path: [], found: [], score: 0, left: secs, msg: "" };
    G.timer = setInterval(() => { const s = G.st; if (!s || s.done) return; s.left--; const e = document.getElementById("gm-clock"); if (e) e.textContent = clock(Math.max(0, s.left)); if (s.left <= 0) { finish(s.score, `${s.found.length} words · ${s.hidden.filter(h => h.found).length}/${s.hidden.length} hidden words`); draw(); } }, 1000);
  }
  function bogHTML() {
    const s = G.st, cur = s.path.map(k => s.grid[k]).join("");
    return `<div class="gm-top"><b>🎲 Boggle · ${esc(lvLabel())}</b><span>⏱ <b id="gm-clock">${clock(Math.max(0, s.left))}</b></span><span>⭐ ${s.score}</span></div>
    <p class="gm-help"><b>Slide</b> across touching letters (also diagonal) to make a word — or tap them and press <b>Check</b>. There are <b>${s.hidden.length} words of your level</b> hidden (+10 each); other real words +${"3"}. · Toca letras vecinas.</p>
    <div class="gm-bog" style="--n:${s.n}">${s.grid.map((L, i) => `<button type="button" data-g="bog" data-i="${i}" class="${s.path.includes(i) ? "s" : ""}">${L === "Q" ? "Qu" : L}</button>`).join("")}</div>
    <div class="gm-cur">${esc(cur) || "&nbsp;"}</div>
    <div class="gm-row"><button type="button" class="gm-btn" data-g="bog-ok">✔ Check</button><button type="button" class="gm-btn g" data-g="bog-clear">✖ Clear</button></div>
    ${s.msg ? `<p class="gm-msg">${s.msg}</p>` : ""}
    <div class="gm-words">${s.hidden.map(h => `<span class="${h.found ? "f" : ""}">${h.found ? esc(h.x.w) : "★ " + "_ ".repeat(h.w.length).trim()} <small>${esc(h.x.es || "")}</small></span>`).join("")}${s.found.filter(f => !s.hidden.some(h => h.w === f.toUpperCase())).map(f => `<span class="f b">${esc(f)}</span>`).join("")}</div>`;
  }
  function bogTap(i) {
    const s = G.st; if (s.done) return; s.msg = "";
    const last = s.path[s.path.length - 1];
    if (s.path.includes(i)) { if (i === last) s.path.pop(); return; }
    if (last != null && !s.nb(last).includes(i)) { s.path = [i]; return; }
    s.path.push(i);
  }
  function bogCheck() {
    const s = G.st, w = s.path.map(k => s.grid[k] === "Q" ? "QU" : s.grid[k]).join("").toLowerCase(); s.path = [];
    if (w.length < 3) { s.msg = "Words need 3 letters or more · Mínimo 3 letras"; return; }
    if (s.found.includes(w)) { s.msg = "Already found · Ya la encontraste"; return; }
    const h = s.hidden.find(h => h.w.toLowerCase() === w);
    if (h) { h.found = true; s.found.push(w); s.score += 10; say(w); hit(true, w); s.msg = `🌟 <b>${esc(w)}</b> +10 (${esc(h.x.es || "")})`; }
    else if (known().has(w)) { s.found.push(w); s.score += 3; say(w); hit(true, w, "bonus"); s.msg = `✅ <b>${esc(w)}</b> +3`; }
    else { s.msg = `❌ “${esc(w)}” is not in our word list · No está en la lista`; return; }
    if (s.hidden.every(h => h.found)) { s.score += Math.max(0, s.left); finish(s.score, `${s.found.length} words · all hidden words found`); }
  }

  /* ================= SENTENCE BUILDER ================= */
  function sentNew() {
    const pool = gb().filter(x => x.e && x.e.split(/\s+/).length >= 4 && x.e.split(/\s+/).length <= 13);
    const items = shuf(pool).slice(0, 8);
    G.st = { items, i: 0, score: 0, ok: 0, pick: [], tiles: [], msg: "", tries: 0 }; sentRound();
  }
  const toks = s => String(s).trim().split(/\s+/);
  function sentRound() { const s = G.st, x = s.items[s.i]; let t = toks(x.e).map((w, k) => ({ w, k, used: false })); for (let n = 0; n < 8; n++) { t = shuf(t); if (t.some((y, i) => y.k !== i)) break; } s.tiles = t; s.pick = []; s.tries = 0; }
  function sentHTML() {
    const s = G.st, x = s.items[s.i];
    return `<div class="gm-top"><b>🧩 Sentence builder · ${esc(lvLabel())}</b><span>Sentence ${s.i + 1}/${s.items.length}</span><span>⭐ ${s.score}</span></div>
    ${x.xs ? `<p class="gm-clue">🇲🇽 ${esc(x.xs)}</p>` : `<p class="gm-clue">Key word: <b>${esc(x.w)}</b></p>`}
    <div class="gm-line">${s.pick.map((k, j) => `<button type="button" data-g="sent-back" data-j="${j}">${esc(s.tiles[k].w)}</button>`).join("") || '<span class="gm-ph">Tap the words below · Toca las palabras</span>'}</div>
    <div class="gm-chips">${s.tiles.map((t, k) => `<button type="button" data-g="sent" data-i="${k}" ${t.used ? "disabled" : ""}>${esc(t.w)}</button>`).join("")}</div>
    <div class="gm-row"><button type="button" class="gm-btn" data-g="sent-ok" ${s.pick.length === s.tiles.length ? "" : "disabled"}>✔ Check</button><button type="button" class="gm-btn g" data-g="sent-skip">⏭ Skip</button></div>
    ${s.msg ? `<p class="gm-msg">${s.msg}</p>` : ""}`;
  }
  function sentCheck() {
    const s = G.st, x = s.items[s.i], got = s.pick.map(k => s.tiles[k].w).join(" ");
    if (got === toks(x.e).join(" ")) { s.score += s.tries ? 5 : 10; s.ok++; say(x.e); hit(true, x.w); s.msg = `✅ ${esc(x.e)}`; sentNext(); }
    else { s.tries++; s.msg = "❌ Not quite. Tap a word in the line to move it back. · Casi. Toca una palabra para regresarla."; }
  }
  function sentNext() { const s = G.st; s.i++; if (s.i >= s.items.length) { finish(s.score, `${s.ok}/${s.items.length} sentences`); return; } sentRound(); }

  /* ================= MEMORY ================= */
  function memNew() {
    const li = lvi(), pairs = li < 2 ? 6 : 8;
    const ws = shuf(gb().filter(x => x.es && x.w.length <= 16 && x.es.length <= 22)).slice(0, pairs);
    const cards = shuf(ws.flatMap((x, k) => [{ k, txt: x.w, en: true }, { k, txt: x.es, en: false }]));
    G.st = { ws, cards, open: [], matched: new Set(), moves: 0, t0: Date.now(), lock: false };
  }
  function memHTML() {
    const s = G.st;
    return `<div class="gm-top"><b>🃏 Memory · ${esc(lvLabel())}</b><span>Moves: ${s.moves}</span><span>${s.matched.size}/${s.ws.length} pairs</span></div>
    <p class="gm-help">Find the English word and its Spanish meaning. · Encuentra la palabra y su significado.</p>
    <div class="gm-mem">${s.cards.map((c, i) => { const up = s.open.includes(i) || s.matched.has(c.k); return `<button type="button" data-g="mem" data-i="${i}" class="${up ? "up" : ""}${s.matched.has(c.k) ? " m" : ""}${c.en ? " en" : " es"}">${up ? esc(c.txt) : "?"}</button>`; }).join("")}</div>`;
  }
  function memTap(i) {
    const s = G.st, c = s.cards[i]; if (s.lock || s.open.includes(i) || s.matched.has(c.k)) return;
    s.open.push(i); if (c.en) say(c.txt);
    if (s.open.length === 2) {
      s.moves++; const [a, b] = s.open.map(j => s.cards[j]);
      if (a.k === b.k) { s.matched.add(a.k); s.open = []; hit(true, s.ws[a.k].w); if (s.matched.size === s.ws.length) { const sc = Math.max(10, s.ws.length * 15 - (s.moves - s.ws.length) * 2); finish(sc, `${s.moves} moves`); } }
      else { s.lock = true; setTimeout(() => { s.open = []; s.lock = false; draw(); }, 900); }
    }
  }

  /* ---------- render ---------- */
  let flashMsg = "", flashT = null;
  function flash(m) { flashMsg = m; clearTimeout(flashT); flashT = setTimeout(() => { flashMsg = ""; draw(); }, 1600); }
  const NEW = { ws: wsNew, ana: anaNew, hang: hangNew, bog: bogNew, sent: sentNew, mem: memNew };
  const HTML = { ws: wsHTML, ana: anaHTML, hang: hangHTML, bog: bogHTML, sent: sentHTML, mem: memHTML };
  function menuHTML() {
    const levels = myLevels(); if (!G.lv || !levels.includes(G.lv)) G.lv = levels[0];
    const s = store(), n = bank(G.lv, G.src).length;
    return `<div class="gm-head"><h1>🧩 Word games · Juegos de palabras</h1>
      <p class="sub">${isTeacher() ? "Teacher mode: choose any level. To play with the whole class, use 🎮 Live (Anagram, Missing letters and Sentence builder are there too)." : "Play with the words and verbs of your level. · Juega con el vocabulario y los verbos de tu nivel."}</p></div>
      <div class="gm-bar"><span class="gm-lab">Level · Nivel</span>${levels.map(l => `<button type="button" class="gm-lv" data-g="lv" data-v="${l}" style="--lc:var(--${l.toLowerCase()})" aria-pressed="${G.lv === l}">${l}</button>`).join("")}</div>
      <div class="gm-bar"><span class="gm-lab">Words · Palabras</span>${SRC.map(x => `<button type="button" class="gm-src" data-g="src" data-v="${x[0]}" aria-pressed="${G.src === x[0]}">${x[1]}</button>`).join("")}<small>${n} words · palabras</small></div>
      <div class="gm-bar"><span class="gm-lab">Unit · Unidad</span><select class="gm-sel" data-g="th"><option value="">🎲 Random unit · Unidad al azar</option>${themes(G.lv, G.src).map(t => `<option value="${t.id}" ${G.thSel === t.id ? "selected" : ""}>${esc(t.name)} (${t.words.length})</option>`).join("")}</select></div>
      <div class="gm-grid">${GAMES.map(g => { const r = (s[g[0]] || {})[G.lv]; return `<button type="button" class="gm-card" data-g="play" data-v="${g[0]}"><span class="gm-em">${g[1]}</span><b>${g[2]}</b><i>${g[3]}</i><small>${g[4]}</small>${r ? `<em>🏆 Best ${r.best} · ${r.plays}×</em>` : `<em>New</em>`}</button>`; }).join("")}</div>
      ${isTeacher() ? `<div class="gm-tip">🎮 <b>Class mode:</b> open <a href="#live">Live</a>, choose <b>Vocabulary</b> or <b>Verbs</b> + a level, and the game type <b>🔤 Anagram</b>, <b>🎯 Missing letters</b> or <b>🧩 Sentence builder</b>. Your signed-in students join with the PIN.</div>` : ""}`;
  }
  function playHTML() {
    const s = G.st;
    if (s && s.done && s.done.live) return `<div class="gm-end"><div class="gm-big">🎉</div><p><b>Round complete! · ¡Ronda terminada!</b></p><p>New round… · Nueva ronda…</p></div>`;
    if (s && s.done) { const d = s.done; return `<div class="gm-top"><b>${gName(G.game)} · ${esc(lvLabel())}</b></div><div class="gm-end"><div class="gm-big">${d.score} pts</div><p>${esc(d.detail || "")}</p><p>${d.isBest ? "🏆 New best score! · ¡Nuevo récord!" : `Best · Récord: ${d.best}`}</p><div class="gm-row"><button type="button" class="gm-btn" data-g="again">🔁 Play again</button><button type="button" class="gm-btn g" data-g="menu">🧩 All games</button></div></div>`; }
    return HTML[G.game]() + (flashMsg ? `<p class="gm-msg">${esc(flashMsg)}</p>` : "");
  }
  function draw() {
    const r = root(); if (!r) return;
    if (G.live) { if (G.game && G.st) r.innerHTML = `<div class="gm gm-live">${playHTML()}</div>`; return; }
    if (!G.game) { r.innerHTML = `<div class="gm">${menuHTML()}</div>`; return; }
    r.innerHTML = `<div class="gm"><button type="button" class="gm-back" data-g="menu">← Games · Juegos</button>${playHTML()}</div>`;
  }
  /* ---------- Live games: each student plays on the phone; live.js gets a call for every word ---------- */
  function viable(id) {
    const b = gb(), sg = n => single(b, 3, n).length;
    return id === "ws" ? sg(12) >= 4 : id === "ana" || id === "hang" ? sg(12) >= 4 : id === "bog" ? sg(8) >= 3 : id === "sent" ? b.filter(x => x.e && x.e.split(/\s+/).length >= 4 && x.e.split(/\s+/).length <= 13).length >= 3 : id === "mem" ? b.filter(x => x.es && x.w.length <= 16 && x.es.length <= 22).length >= 4 : false;
  }
  function liveRound() {
    if (!G.live) return; stopTimer(); flashMsg = "";
    G.cur = null; const all = (G.live.games || []).filter(viable), pool = all.length > 1 ? all.filter(x => x !== G.game) : all;
    if (!pool.length) { root().innerHTML = `<div class="gm-end"><p>Not enough words for these games. · No hay suficientes palabras para estos juegos.</p></div>`; G.game = null; G.st = null; return; }
    const id = pool[Math.floor(Math.random() * pool.length)];
    G.game = id; G.st = null; G.cur = pickTheme(id); NEW[id](); draw();
    try { G.live.onRound && G.live.onRound(gName(id), G.cur ? G.cur.name : ""); } catch (e) { }
  }
  function startLive(o) {
    stopLive(); let gs = o.games || [o.game]; if (gs.includes("mix")) gs = GAMES.map(g => g[0]);
    G.live = { el: o.el, on: o.on, onRound: o.onRound, label: o.label || "", games: gs.filter(x => NEW[x]), words: o.words && o.words.length ? o.words : null }; G.lv = o.lv || "A1"; G.src = o.src || "both"; G.paused = false;
    liveRound(); setAct(`Live · Word games ${G.lv}`);
  }
  function stopLive() { if (!G.live) return; stopTimer(); G.live = null; G.cur = null; G.game = null; G.st = null; G.paused = false; }
  function start(id) {
    stopTimer(); G.game = id; G.st = null;
    const b = bank(G.lv, G.src); if (single(b, 3, 12).length < 6) { G.game = null; alert("Not enough words for this level yet. Choose another level or word list."); return; }
    G.cur = pickTheme(id); NEW[id](); setAct(`${gName(id)} ${G.lv}${G.cur ? " · " + G.cur.name : ""}`); draw();
  }
  document.addEventListener("click", ev => {
    const b = ev.target.closest("[data-g]"); if (!b) return; const r = root(); if (!r || !r.contains(b)) return; if (G.paused) return; const a = b.dataset.g, v = b.dataset.v;
    if (a === "lv") { G.lv = v; G.thSel = null; }
    else if (a === "src") { G.src = v; G.thSel = null; }
    else if (a === "th") return;
    else if (a === "play") { start(v); return; }
    else if (a === "again") { start(G.game); return; }
    else if (a === "menu") { stopTimer(); G.game = null; G.st = null; setAct(null); }
    else if (a === "say") { say(b.dataset.w); return; }
    else if ((a === "ws" || a === "bog") && Date.now() - (G.noClick || 0) < 250) return;
    else if (a === "ws") wsTap(+b.dataset.i);
    else if (a === "ana") anaTap(+b.dataset.i);
    else if (a === "ana-back") { const s = G.st, k = s.pick.pop(); if (k != null) s.tiles[k].used = false; }
    else if (a === "ana-hint") G.st.hint = true;
    else if (a === "ana-skip") { hit(false, G.st.words[G.st.i].w); anaNext(false); }
    else if (a === "hang") hangKey(b.dataset.c);
    else if (a === "bog") bogTap(+b.dataset.i);
    else if (a === "bog-ok") bogCheck();
    else if (a === "bog-clear") G.st.path = [];
    else if (a === "sent") { const s = G.st, k = +b.dataset.i; if (!s.tiles[k].used) { s.tiles[k].used = true; s.pick.push(k); s.msg = ""; } }
    else if (a === "sent-back") { const s = G.st, j = +b.dataset.j, k = s.pick[j]; s.pick.splice(j, 1); s.tiles[k].used = false; }
    else if (a === "sent-ok") sentCheck();
    else if (a === "sent-skip") { hit(false, G.st.items[G.st.i].w); G.st.msg = `The sentence was · La oración era: <b>${esc(G.st.items[G.st.i].e)}</b>`; sentNext(); }
    else if (a === "mem") memTap(+b.dataset.i);
    draw();
  });
  /* ---------- drag / swipe to select (finger or mouse) for Word search and Boggle ---------- */
  let DR = null;
  const mark = set => { const r = root(); if (!r) return; r.querySelectorAll(`[data-g="${DR ? DR.kind : "ws"}"]`).forEach(x => x.classList.toggle("s", set.has(+x.dataset.i))); };
  document.addEventListener("pointerdown", ev => {
    const b = ev.target.closest && ev.target.closest('[data-g="ws"],[data-g="bog"]'); if (!b) return; const r = root();
    if (!r || !r.contains(b) || G.paused || !G.st || G.st.done) return;
    const i = +b.dataset.i; DR = { kind: b.dataset.g, start: i, cur: i, moved: false, path: [i] };
    try { b.releasePointerCapture && b.releasePointerCapture(ev.pointerId); } catch (e) { }
  });
  document.addEventListener("pointermove", ev => {
    if (!DR) return; const el = document.elementFromPoint(ev.clientX, ev.clientY), b = el && el.closest && el.closest(`[data-g="${DR.kind}"]`);
    if (!b || !root() || !root().contains(b)) return; const i = +b.dataset.i; if (i === DR.cur) return;
    DR.cur = i; DR.moved = true; ev.preventDefault();
    if (DR.kind === "ws") { const line = wsLine(DR.start, i); if (line) mark(new Set(line)); }
    else { const p = DR.path; if (p.length > 1 && p[p.length - 2] === i) p.pop(); else if (!p.includes(i) && G.st.nb(p[p.length - 1]).includes(i)) p.push(i); mark(new Set(p)); const c = root().querySelector(".gm-cur"); if (c) c.textContent = p.map(k => G.st.grid[k] === "Q" ? "QU" : G.st.grid[k]).join(""); }
  }, { passive: false });
  function dragEnd() {
    if (!DR) return; const d = DR; DR = null; if (!d.moved || !G.st) return; G.noClick = Date.now();
    if (d.kind === "ws") { G.st.sel = null; const line = wsLine(d.start, d.cur); if (line) wsCheck(d.start, d.cur); else flash("Straight lines only · Solo en línea recta"); }
    else { G.st.path = d.path.slice(); if (d.path.length >= 3) bogCheck(); }
    draw();
  }
  document.addEventListener("pointerup", dragEnd);
  document.addEventListener("pointercancel", () => { DR = null; draw(); });
  document.addEventListener("change", ev => { const t = ev.target; if (t && t.dataset && t.dataset.g === "th" && root() && root().contains(t)) { G.thSel = t.value || null; draw(); } });
  document.addEventListener("keydown", ev => {
    if ((G.live ? curView() !== "live" : curView() !== "games") || G.paused || !G.st || G.st.done || ev.ctrlKey || ev.metaKey || ev.altKey) return;
    const t = ev.target; if (t && /INPUT|TEXTAREA|SELECT/.test(t.tagName)) return;
    const k = ev.key.toLowerCase();
    if (G.game === "hang" && /^[a-z]$/.test(k)) { hangKey(k); draw(); }
    else if (G.game === "ana" && /^[a-z]$/.test(k)) { const s = G.st, i = s.tiles.findIndex(x => !x.used && x.ch === k); if (i >= 0) { anaTap(i); draw(); } }
    else if (G.game === "ana" && ev.key === "Backspace") { const s = G.st, i = s.pick.pop(); if (i != null) s.tiles[i].used = false; draw(); ev.preventDefault(); }
  });
  window.addEventListener("hashchange", () => { if (G.live) return; if (curView() !== "games") { stopTimer(); if (G.game) setAct(null); } else draw(); });

  /* ---------- styles ---------- */
  const css = document.createElement("style");
  css.textContent = `
.gm{max-width:980px}.gm h1{font-size:1.7rem;margin:2px 0 4px}.gm .sub{color:var(--muted,#5d6779);margin:0}
.gm-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:12px 0 0}.gm-bar small{color:var(--muted,#5d6779)}.gm-lab{font-weight:700;font-size:.8rem;text-transform:uppercase;letter-spacing:.06em;color:var(--muted,#5d6779);min-width:110px}
.gm-lv,.gm-src{border:1.5px solid var(--line,#e3e7ee);background:var(--surface,#fff);border-radius:999px;padding:7px 15px;font:inherit;font-weight:700;cursor:pointer}
.gm-lv{border-top:4px solid var(--lc,#2f5bea)}.gm-lv[aria-pressed=true]{background:var(--lc,#2f5bea);color:#fff;border-color:var(--lc,#2f5bea)}.gm-src[aria-pressed=true]{background:#13285f;color:#fff;border-color:#13285f}
.gm-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:12px;margin-top:16px}
.gm-card{display:flex;flex-direction:column;align-items:flex-start;gap:3px;text-align:left;border:1.5px solid var(--line,#e3e7ee);background:var(--surface,#fff);border-radius:16px;padding:16px;font:inherit;color:inherit;cursor:pointer;transition:transform .1s}
.gm-card:hover{transform:translateY(-2px);border-color:#9fb0ff}.gm-em{font-size:2rem}.gm-card b{font-size:1.15rem}.gm-card i{color:var(--muted,#5d6779)}.gm-card small{color:var(--muted,#5d6779)}.gm-card em{margin-top:6px;font-style:normal;font-size:.85rem;font-weight:700;color:#1e9e4b}
.gm-tip{margin-top:16px;background:#eaf7ff;border-left:4px solid #2f8fea;border-radius:0 10px 10px 0;padding:10px 12px}
.gm-back{border:0;background:none;color:#2f5bea;font:inherit;font-weight:700;cursor:pointer;padding:4px 0;margin-bottom:6px}
.gm-top{display:flex;flex-wrap:wrap;gap:8px 18px;align-items:center;font-size:1.05rem;margin-bottom:8px}.gm-top b:first-child{font-size:1.25rem}
.gm-help{color:var(--muted,#5d6779);margin:0 0 10px}.gm-clue{font-size:1.15rem;margin:6px 0 12px}
.gm-ws,.gm-bog{display:grid;grid-template-columns:repeat(var(--n),1fr);gap:3px;max-width:min(560px,100%);user-select:none;touch-action:manipulation}
.gm-ws,.gm-bog{touch-action:none}.gm-sel{border:1.5px solid var(--line,#e3e7ee);border-radius:10px;padding:8px 10px;font:inherit;font-weight:600;background:var(--surface,#fff);color:inherit;max-width:100%}
.gm-ws button,.gm-bog button{aspect-ratio:1;border:1px solid var(--line,#e3e7ee);background:#fff;border-radius:6px;font:inherit;font-weight:800;font-size:clamp(.8rem,2.6vw,1.15rem);cursor:pointer;padding:0;color:#13285f}
.gm-bog{max-width:min(380px,100%);gap:6px}.gm-bog button{font-size:clamp(1.2rem,5vw,1.8rem);border-radius:10px;border-width:2px}
.gm-ws button.f{background:#c9f1d6;border-color:#3dc46b}.gm-ws button.s,.gm-bog button.s{background:#2f5bea;color:#fff;border-color:#2f5bea}
.gm-words{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}.gm-words span{background:#eef2ff;border-radius:999px;padding:5px 12px;font-weight:700}.gm-words span small{font-weight:500;color:var(--muted,#5d6779)}.gm-words span.f{background:#c9f1d6;text-decoration:line-through}.gm-words span.b{text-decoration:none;background:#fff3c4}
.gm-ans{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 14px}.gm-ans span{width:42px;height:50px;border-bottom:4px solid #13285f;display:grid;place-items:center;font-size:1.6rem;font-weight:800;background:#f5f7fb;border-radius:6px 6px 0 0}
.gm-tiles,.gm-keys,.gm-chips{display:flex;flex-wrap:wrap;gap:7px}
.gm-tiles button{width:52px;height:52px;border:0;border-radius:12px;background:#ffd84d;color:#13285f;font:inherit;font-weight:800;font-size:1.5rem;cursor:pointer;box-shadow:0 3px 0 #d6aa00}.gm-tiles button:disabled{opacity:.25;box-shadow:none}
.gm-keys{max-width:560px}.gm-keys button{width:42px;height:46px;border:1.5px solid var(--line,#e3e7ee);background:#fff;border-radius:9px;font:inherit;font-weight:800;cursor:pointer}.gm-keys button.y{background:#c9f1d6;border-color:#3dc46b}.gm-keys button.n{background:#ffd6d6;border-color:#f04a4a;opacity:.6}
.gm-hrow{display:flex;gap:16px;align-items:center;flex-wrap:wrap}.gm-hang{width:120px;height:120px}
.gm-row{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
.gm-btn{border:0;background:#2f5bea;color:#fff;border-radius:10px;padding:10px 16px;font:inherit;font-weight:700;cursor:pointer}.gm-btn.g{background:#eef2ff;color:#2f5bea}.gm-btn:disabled{opacity:.45;cursor:default}
.gm-msg{margin-top:10px;font-size:1.05rem}
.gm-cur{min-height:44px;font-size:1.6rem;font-weight:800;letter-spacing:.12em;margin:10px 0 0;color:#13285f}
.gm-line{min-height:52px;border:2px dashed #9fb0ff;border-radius:12px;padding:6px;display:flex;flex-wrap:wrap;gap:6px;background:#fff;margin-bottom:10px;align-items:center}.gm-line button{border:0;background:#2f5bea;color:#fff;border-radius:9px;padding:8px 12px;font:inherit;font-weight:700;cursor:pointer}.gm-ph{color:var(--muted,#5d6779)}
.gm-chips button{border:1.5px solid #c9d3ff;background:#f3f6ff;border-radius:9px;padding:8px 12px;font:inherit;font-weight:700;cursor:pointer}.gm-chips button:disabled{opacity:.25}
.gm-mem{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;max-width:620px}.gm-mem button{min-height:82px;border:0;border-radius:12px;background:#13285f;color:#fff;font:inherit;font-weight:800;font-size:1.05rem;cursor:pointer;padding:6px}
.gm-mem button.up.en{background:#eef2ff;color:#13285f;border:2px solid #5b7cf2}.gm-mem button.up.es{background:#fff8dd;color:#5a4a00;border:2px solid #f5c518}.gm-mem button.m{background:#c9f1d6 !important;border-color:#3dc46b !important;color:#0b4a22 !important}
.gm-live .gm-top b:first-child{font-size:1.1rem}.gm-live{max-width:640px;margin:0 auto}
.gm-end{border:2px solid #2f5bea;border-radius:16px;padding:22px;background:#fff;text-align:center;max-width:520px}.gm-big{font-size:3rem;font-weight:800;color:#13285f}
@media(max-width:560px){.gm-mem{grid-template-columns:repeat(3,1fr)}.gm-ans span{width:32px;height:42px;font-size:1.3rem}.gm-keys button{width:30px;height:42px}.gm-tiles button{width:44px;height:44px}}`;
  document.head.appendChild(css);

  /* ---------- register the view ---------- */
  if (typeof VIEWS !== "undefined" && !VIEWS.some(x => x[0] === "games")) {
    const i = VIEWS.findIndex(x => x[0] === "live"); VIEWS.splice(i < 0 ? VIEWS.length : i + 1, 0, ["games", "Games", '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><path d="M14 17.5h7M17.5 14v7"/>']);
    const lib = document.getElementById("v-library"); if (lib && !document.getElementById("v-games")) { const sec = document.createElement("section"); sec.className = "view"; sec.id = "v-games"; sec.setAttribute("aria-label", "Word games"); lib.parentNode.appendChild(sec); }
    const tabs = document.getElementById("tabs"); if (tabs) tabs.style.gridTemplateColumns = "repeat(" + VIEWS.length + ",1fr)";
    if (typeof render === "function") { const base = render; render = function () { base.apply(this, arguments); if (curView() === "games") draw(); }; try { render(); } catch (e) { } }
  }
  window.GAMES = { draw, bank, myLevels, start, list: GAMES, state: () => G, startLive, stopLive, pause: b => { G.paused = !!b; }, redraw: () => draw() };
})();
