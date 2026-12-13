/* Teacher Dario · Word games: Word search, Anagram, Hangman, Letter Grid, Sentence builder, Memory.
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
  const NEED = { ws: 6, ana: 5, hang: 5, bog: 4, sent: 4, mem: 6, tet: 4, mun: 4, cross: 0, run: 0, inv: 0, pinv: 0, kart: 0, pkart: 0, cmd: 0, myth: 0, nin: 0, snp: 0, zip: 0, mz: 0, typ: 0, zs: 0, cdy: 0 };
  function okFor(id, b) {
    const sg = n => single(b, 3, n).length;
    return id === "ws" ? sg(12) >= NEED.ws : id === "ana" || id === "hang" ? sg(12) >= NEED.ana : id === "bog" ? sg(8) >= NEED.bog : id === "sent" ? b.filter(x => x.e && x.e.split(/\s+/).length >= 4 && x.e.split(/\s+/).length <= 13).length >= NEED.sent : id === "mem" ? b.filter(x => x.es && x.w.length <= 16 && x.es.length <= 22).length >= NEED.mem : id === "tet" || id === "mun" ? b.filter(x => x.w && x.es && x.w.length <= 18).length >= 4 : id === "inv" || id === "kart" ? b.filter(x => x.t === "verb" && x.es).length >= 6 : id === "cmd" || id === "myth" || id === "nin" || id === "snp" || id === "zip" || id === "mz" || id === "typ" || id === "zs" || id === "cdy" ? b.filter(x => x.es).length >= 6 : id === "cross" || id === "run" || id === "pinv" || id === "pkart";
  }
  function liveThemes() { const m = new Map(); (G.live.words || []).forEach(w => { const k = w.th || G.live.label || "Words"; if (!m.has(k)) m.set(k, []); m.get(k).push(w); }); return [...m].map(([k, v]) => ({ id: k, name: k, words: v })); }
  function grow(T, i, id) { let words = T[i].words.slice(), names = [T[i].name], j = i + 1; while (!okFor(id, words) && names.length < T.length) { const t = T[j % T.length]; words = words.concat(t.words); names.push(t.name); j++; } return { name: names.length > 2 ? `${names[0]} + ${names.length - 1} more · más` : names.join(" + "), words }; }
  function pickTheme(id) {
    const T = G.live && G.live.words ? liveThemes() : G.cw ? [{ id: "cw", name: G.cw.label, words: G.cw.list }] : themes(G.lv, G.src); if (!T.length) return null;
    if (G.thSel && !G.live) { const i = T.findIndex(x => x.id === G.thSel); if (i >= 0) return grow(T, i, id); }
    const ok = T.filter(t => okFor(id, t.words)); if (ok.length) { const t = ok[Math.floor(Math.random() * ok.length)]; return { name: t.name, words: t.words }; }
    return grow(T, Math.floor(Math.random() * T.length), id);
  }
  const lvLabel = () => (G.live && G.live.words ? "" : G.lv + " · ") + (G.cur ? G.cur.name : "");
  const LVX = { PET: 2, FCE: 3, A0: 0 };
  const lvi = () => { const i = LV.indexOf(G.lv); return i >= 0 ? i : (LVX[G.lv] != null ? LVX[G.lv] : 2); };
  const gb = () => G.cur ? G.cur.words : G.live && G.live.words ? G.live.words : G.cw ? G.cw.list : bank(G.lv, G.src);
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
    ["bog", "🎲", "Letter Grid", "Cuadrícula de letras", "Join touching letters to find words. Beat the clock!"],
    ["sent", "🧩", "Sentence builder", "Construye oraciones", "Put the words in the right order."],
    ["mem", "🃏", "Memory", "Memorama", "Match each English word with its Spanish meaning."],
    ["tet", "🧱", "Word Blocks", "Bloques de palabras", "Stack the falling word-blocks. Every line you clear opens a word challenge!"],
    ["mun", "🐝", "Word Muncher", "Come-palabras", "Eat the right English word in the maze — and escape the 👾!"],
    ["inv", "👾", "Verb Defenders", "Defensores de verbos", "The verb appears in Spanish — shoot the English verb before it lands. Dodge the bombs!"],
    ["cmd", "🪖", "Word Commando", "Comando de palabras", "Run, jump and shoot! Hit the stick-man enemy carrying the right English word. Bosses, power-ups and 2-player mode!"],
    ["myth", "⚔️", "Myth Warrior", "Guerrero mítico", "Sword-and-shield battle! Strike the warrior with the right English word, fill your Fury, defeat the Cyclops. 1–2 players."],
    ["nin", "🥷", "Word Blade", "Espada de palabras", "Swipe to slice the scroll with the right English word. Avoid wrong scrolls and bombs, build combos!"],
    ["snp", "🎯", "Word Sniper", "Francotirador", "Look through the scope and hit the bandit holding the right English word. Hold your breath, mind the wind!"],
    ["zip", "⚡", "Turbo Zip", "Súper velocidad", "Run super fast with Zip! Dash through the box with the right English word for a boost. Collect stars, jump on bots."],
    ["mz", "🌀", "Word Maze 3D", "Laberinto 3D", "Tilt the 3D board and roll the ball onto the pad with the right English word. Watch out for holes!"],
    ["cdy", "🍬", "Sweet Words", "Palabras dulces", "Drag through the candies to spell the English word for each Spanish clue. Candies pop, fall and combo!"],
    ["zs", "⚽", "Zombie Goal", "Gol zombi", "Big-head soccer: survive the zombies, or pick your national team and play a FIFA-style friendly or cup (5 v 5, teammates play by themselves, penalties). Score with the right English word!"],
    ["typ", "⌨️", "Word Typer", "Escribe y dispara", "Words fall with their English and Spanish translation. Type them fast to shoot them down. Phone keyboard included!"],
    ["kart", "🏎️", "Verb Kart", "Carrera de verbos", "Kart race! Drive through the gate with the English verb for a turbo. Beat 5 rivals in 3 laps!"],
    ["pkart", "🏁", "Phrasal Kart", "Carrera de phrasal verbs", "Kart race with phrasal verbs: the right gate gives you a turbo, the wrong one makes you spin!"],
    ["pinv", "🛸", "Phrasal Verb Defenders", "Defensores de phrasal verbs", "The meaning appears in Spanish — shoot the right phrasal verb. Similar ones try to trick you!"],
    ["run", "🏃", "Word Runner", "Corre y aprende", "Run, jump and switch lanes — go through the sign with the right word. Faster and faster!"],
    ["cross", "🐔", "Word Crossing", "Cruza la calle", "Help the chicken cross the road: grab the simple past of the verb or the English word for the Spanish one. Watch out for cars!"]
  ];
  const gName = id => (GAMES.find(g => g[0] === id) || [])[2] || id;

  /* ---------- state ---------- */
  const G = { lv: null, src: "both", game: null, st: null, timer: null };
  const root = () => G.live ? G.live.el : document.getElementById("v-games");
  const hit = (ok, w, kind) => { if (ok && G.st && w) (G.st.got = G.st.got || []).push(w); try { window.dispatchEvent(new CustomEvent(ok ? "td-xp" : "td-miss", { detail: ok ? { n: kind === "bonus" ? 1 : 3, src: "game" } : { w: String(w || "").includes(" = ") ? String(w).split(" = ")[1] : String(w || "").split(" → ")[0], src: "game" } })); } catch (e) { } try { if (G.live && G.live.on) G.live.on(ok, w, kind || ""); } catch (e) { } };
  function stopTimer() { if (G.timer) clearInterval(G.timer); G.timer = null; if (G.arc) { G.arc.stop(); G.arc = null; } }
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

  /* ================= LETTER GRID ================= */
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
    return `<div class="gm-top"><b>🎲 Letter Grid · ${esc(lvLabel())}</b><span>⏱ <b id="gm-clock">${clock(Math.max(0, s.left))}</b></span><span>⭐ ${s.score}</span></div>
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

  /* ================= ARCADE: 🧱 Word Blocks (falling blocks) + 🐝 Word Muncher (maze) ================= */
  const pickR = a => a[Math.floor(Math.random() * a.length)];
  const arcPool = () => gb().filter(x => x.w && x.es && x.w.length <= 18);
  function arcQ(pool, avoid) {
    const p = pool.filter(x => x.w !== avoid); const x = pickR(p.length ? p : pool); if (!x) return null;
    if (x.t === "verb" && x.pa && x.pp && Math.random() < .4) {
      const f = Math.random() < .5 ? "pa" : "pp", right = x[f];
      const wrong = [...new Set([x.w + (x.w.endsWith("e") ? "d" : "ed"), x.w, f === "pa" ? x.pp : x.pa, x.w + "ing", x.w + "s"])].filter(v => v && v !== right && !(f === "pa" ? [x.pa] : [x.pp]).includes(v));
      const o = shuf([right, ...shuf(wrong).slice(0, 3)]);
      return { w: x.w, ans: right, clue: f === "pa" ? `Past of “${x.w}” · Pasado de “${x.w}”` : `Past participle of “${x.w}” · Participio de “${x.w}”`, o, a: o.indexOf(right) };
    }
    const d = shuf(pool.filter(y => y.w.toLowerCase() !== x.w.toLowerCase())).map(y => y.w).filter((v, i, a) => a.indexOf(v) === i).slice(0, 3);
    const o = shuf([x.w, ...d]); return { w: x.w, ans: x.w, clue: `🇲🇽 ${x.es}`, o, a: o.indexOf(x.w) };
  }
  const arcOn = () => !G.paused && !document.hidden && (G.live ? curView() === "live" : curView() === "games");
  function arcLoop(step, ms) { let last = performance.now(), acc = 0, alive = true;
    const f = t => { if (!alive) return; const dt = Math.min(200, t - last); last = t; if (arcOn() && G.st && !G.st.done && !G.st.quiz) { acc += dt; while (acc >= ms()) { acc -= ms(); step(); if (!alive || !G.st || G.st.done) break; } } render(); requestAnimationFrame(f); };
    const render = () => { const c = root() && root().querySelector("#gm-cv"); if (c && G.st && G.st.paint) G.st.paint(c); };
    requestAnimationFrame(f); return { stop() { alive = false; } };
  }
  const ARC = ["tet", "mun", "cross", "run", "inv", "pinv", "kart", "pkart", "cmd", "myth", "nin", "snp", "zip", "mz", "typ", "zs", "cdy"];
  const PHONE = () => matchMedia("(pointer:coarse)").matches && Math.min(innerWidth, innerHeight) < 820;
  const FULL = () => document.body.classList.contains("gm-full");
  /* canvas size that always fits the screen (phone: everything visible without scrolling) */
  function arcDims(maxW, ratio, minH) { const r = root(), wrap = r && r.querySelector(".gm-cvw"); let W = Math.min(maxW, (r ? r.clientWidth : 360) - 8), H = Math.round(W * ratio);
    if (FULL() && wrap) { const top = wrap.getBoundingClientRect().top, pad = r.querySelector(".gm-pad"), ph = pad && getComputedStyle(pad).position !== "fixed" ? pad.offsetHeight + 14 : 0, avail = Math.floor(innerHeight - Math.max(0, top) - ph - 8);
      if (H > avail) { H = Math.max(minH * .75, avail); if (H / ratio < W && ratio > 1) W = Math.min(W, Math.round(H / ratio * 1.15)); if (ratio < 1 && W > H * 2.2) W = Math.round(H * 2.2); } else H = Math.min(avail, Math.round(W * ratio * (ratio < 1 ? 1.5 : 1.45))); }
    else H = Math.max(minH, Math.min(H, innerHeight - (innerWidth < 700 ? 330 : 270)));
    return [Math.round(W), Math.round(H)]; }
  /* crisp canvas on phones (devicePixelRatio) — drawing code keeps using CSS pixels */
  function fitCv(cv, W, H) { const d = Math.min(2, window.devicePixelRatio || 1); if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); cv.style.width = W + "px"; cv.style.height = H + "px"; } const x = cv.getContext("2d"); x.setTransform(d, 0, 0, d, 0, 0); return x; }
  const setTxt = (id, v) => { const e = root() && root().querySelector("#" + id); if (e) e.innerHTML = v; };
  function arcSize(cols, rows, maxW) { const r = root(), w = Math.min(maxW, (r ? r.clientWidth : 360) - 8, 520); let hAv = window.innerHeight - (window.innerWidth < 700 ? 400 : 300); if (FULL() && r) { const wr = r.querySelector(".gm-cvw"), pad = r.querySelector(".gm-pad"); hAv = innerHeight - (wr ? Math.max(0, wr.getBoundingClientRect().top) : 120) - (pad && getComputedStyle(pad).position !== "fixed" && pad.getBoundingClientRect().top > (wr ? wr.getBoundingClientRect().top : 0) ? pad.offsetHeight + 14 : 0) - 8; } const cell = Math.max(10, Math.floor(Math.min(w / cols, hAv / rows))); return cell; }
  const quizHTML = q => `<div class="gm-quiz"><div><p class="gm-qt">${G.game === "tet" ? "🧱 Line cleared! Word challenge · ¡Línea! Reto de palabra" : "❓"}</p><h3>${esc(q.clue)}</h3><div class="gm-qo">${q.o.map((o, i) => `<button type="button" data-g="aq" data-v="${i}">${esc(o)}</button>`).join("")}</div><p class="gm-help">✅ Right = ×2 points & slower · ❌ Wrong = a junk row appears · Correcto = puntos ×2</p></div></div>`;
  const pad = (kind) => `<div class="gm-pad">${kind === "tet" ? `<button type="button" data-g="ak" data-v="left">◀</button><button type="button" data-g="ak" data-v="rot">⟳</button><button type="button" data-g="ak" data-v="right">▶</button><button type="button" data-g="ak" data-v="down">▼</button><button type="button" data-g="ak" data-v="drop">⤓</button>` : `<span></span><button type="button" data-g="ak" data-v="up">▲</button><span></span><button type="button" data-g="ak" data-v="left">◀</button><button type="button" data-g="ak" data-v="down">▼</button><button type="button" data-g="ak" data-v="right">▶</button>`}</div>`;

  /* ---- 🧱 Word Blocks ---- */
  const TSH = [[[1, 1, 1, 1]], [[1, 1], [1, 1]], [[0, 1, 0], [1, 1, 1]], [[1, 0, 0], [1, 1, 1]], [[0, 0, 1], [1, 1, 1]], [[0, 1, 1], [1, 1, 0]], [[1, 1, 0], [0, 1, 1]]];
  const TCOL = ["#3DC46B", "#F5C518", "#7048e8", "#2F4FD6", "#F08A24", "#F04A4A", "#13a8c9"];
  const rotM = m => m[0].map((_, i) => m.map(r => r[i]).reverse());
  function tetPiece(pool) { const k = Math.floor(Math.random() * TSH.length), x = pickR(pool); return { m: TSH[k], c: TCOL[k], x: 3, y: 0, word: x }; }
  function tetNew() {
    const pool = arcPool(), cols = 10, rows = 18;
    G.st = { cols, rows, board: Array.from({ length: rows }, () => Array(cols).fill(null)), cur: tetPiece(pool), nxt: tetPiece(pool), pool, score: 0, lines: 0, right: 0, wrong: 0, lvl: 1, quiz: null, msg: "" };
    const s = G.st; s.cur.x = Math.floor((cols - s.cur.m[0].length) / 2); say(s.cur.word.w);
    s.paint = tetPaint; G.arc = arcLoop(tetStep, () => Math.max(110, 650 - (s.lvl - 1) * 55));
  }
  const tetFits = (s, m, x, y) => m.every((r, i) => r.every((v, j) => !v || (y + i >= 0 && y + i < s.rows && x + j >= 0 && x + j < s.cols && !s.board[y + i][x + j]) || (v && y + i < 0)));
  function tetStep() { const s = G.st; if (tetFits(s, s.cur.m, s.cur.x, s.cur.y + 1)) s.cur.y++; else tetLock(); }
  function tetLock() {
    const s = G.st, p = s.cur;
    p.m.forEach((r, i) => r.forEach((v, j) => { if (v && p.y + i >= 0) s.board[p.y + i][p.x + j] = p.c; }));
    let n = 0; for (let y = s.rows - 1; y >= 0; y--) if (s.board[y].every(Boolean)) { s.board.splice(y, 1); s.board.unshift(Array(s.cols).fill(null)); n++; y++; }
    s.score += 4;
    if (n) { s.lines += n; s.gain = [0, 100, 300, 500, 800][n] * s.lvl; s.lvl = 1 + Math.floor(s.lines / 6); s.quiz = arcQ(s.pool, p.word.w); if (!s.quiz) s.score += s.gain; else { draw(); } }
    s.cur = s.nxt; s.nxt = tetPiece(s.pool); s.cur.x = Math.floor((s.cols - s.cur.m[0].length) / 2); s.cur.y = 0;
    if (!tetFits(s, s.cur.m, s.cur.x, s.cur.y)) { const k = G.st; finish(s.score, `${s.lines} lines · ${s.right} words ✅`); draw(); return; }
    if (!s.quiz) say(s.cur.word.w); tetHud();
  }
  function tetHud() { const s = G.st; setTxt("gm-sc", s.score); setTxt("gm-ln", s.lines); setTxt("gm-lv", s.lvl); setTxt("gm-now", `<b>${esc(s.cur.word.w)}</b> = ${esc(s.cur.word.es || "")}`); setTxt("gm-nx", `${esc(s.nxt.word.w)}`); }
  function tetMove(a) {
    const s = G.st; if (!s || s.done || s.quiz || G.paused) return; const p = s.cur;
    if (a === "left" && tetFits(s, p.m, p.x - 1, p.y)) p.x--;
    else if (a === "right" && tetFits(s, p.m, p.x + 1, p.y)) p.x++;
    else if (a === "down") { if (tetFits(s, p.m, p.x, p.y + 1)) { p.y++; s.score += 1; } else tetLock(); }
    else if (a === "drop") { while (tetFits(s, p.m, p.x, p.y + 1)) { p.y++; s.score += 2; } tetLock(); }
    else if (a === "rot") { const m = rotM(p.m); for (const k of [0, -1, 1, -2, 2]) if (tetFits(s, m, p.x + k, p.y)) { p.m = m; p.x += k; break; } }
    tetHud();
  }
  function tetPaint(cv) {
    const s = G.st, cell = arcSize(s.cols, s.rows, 330), W = s.cols * cell, H = s.rows * cell;
    if (cv.width !== W) { cv.width = W; cv.height = H; } const x = cv.getContext("2d");
    x.fillStyle = "#101a3a"; x.fillRect(0, 0, W, H); x.strokeStyle = "#1c2a55"; x.lineWidth = 1;
    for (let i = 0; i <= s.cols; i++) { x.beginPath(); x.moveTo(i * cell, 0); x.lineTo(i * cell, H); x.stroke(); }
    for (let j = 0; j <= s.rows; j++) { x.beginPath(); x.moveTo(0, j * cell); x.lineTo(W, j * cell); x.stroke(); }
    const blk = (cx, cy, col, a) => { x.globalAlpha = a || 1; x.fillStyle = col; x.fillRect(cx * cell + 1, cy * cell + 1, cell - 2, cell - 2); x.fillStyle = "rgba(255,255,255,.25)"; x.fillRect(cx * cell + 2, cy * cell + 2, cell - 4, 4); x.globalAlpha = 1; };
    s.board.forEach((r, i) => r.forEach((c, j) => { if (c) blk(j, i, c); }));
    const p = s.cur; let gy = p.y; while (tetFits(s, p.m, p.x, gy + 1)) gy++;
    p.m.forEach((r, i) => r.forEach((v, j) => { if (v) blk(p.x + j, gy + i, p.c, .22); }));
    const word = p.word.w.toUpperCase().replace(/[^A-Z]/g, ""); let li = 0;
    p.m.forEach((r, i) => r.forEach((v, j) => { if (v && p.y + i >= 0) { blk(p.x + j, p.y + i, p.c); const ch = word[li++]; if (ch) { x.fillStyle = "#fff"; x.font = `900 ${Math.floor(cell * .6)}px system-ui`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(ch, (p.x + j + .5) * cell, (p.y + i + .55) * cell); } } }));
  }
  function tetHTML() { const s = G.st;
    return `<div class="gm-top"><b>🧱 Word Blocks · ${esc(lvLabel())}</b><span>⭐ <b id="gm-sc">${s.score}</b></span><span>Lines <b id="gm-ln">${s.lines}</b></span><span>Lv <b id="gm-lv">${s.lvl}</b></span></div>
    <div class="gm-arc"><div class="gm-cvw"><canvas id="gm-cv" data-g="cv"></canvas>${s.quiz ? quizHTML(s.quiz) : ""}</div>
    <div class="gm-side"><p class="gm-lab">Falling word · Palabra</p><p class="gm-now" id="gm-now"><b>${esc(s.cur.word.w)}</b> = ${esc(s.cur.word.es || "")}</p><p class="gm-lab">Next · Siguiente</p><p id="gm-nx">${esc(s.nxt.word.w)}</p>
    <p class="gm-help">⬅➡ move · ⬆ rotate · ⬇ down · Space drop. Phone: swipe ↔, tap = rotate, swipe ↓ = drop. Each line you clear opens a word challenge!</p></div></div>${pad("tet")}`; }

  /* ---- 🐝 Word Muncher ---- */
  const MAZE = ["###############", "#o....#.#....o#", "#.##.#...#.##.#", "#.#....#....#.#", "#...##.#.##...#", "##.#.......#.##", "#....#####....#", "#.##.#GGG#.##.#", "#....#...#....#", "##.#.......#.##", "#...##.#.##...#", "#.#....P....#.#", "#.##.#...#.##.#", "#o....#.#....o#", "###############"];
  const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  function munNew() {
    const pool = arcPool(); const grid = MAZE.map(r => r.split(""));
    let px = 7, py = 11; const ghosts = []; grid.forEach((r, y) => r.forEach((c, x) => { if (c === "P") { px = x; py = y; r[x] = " "; } if (c === "G") { ghosts.push({ x, y, hx: x, hy: y, d: "up", col: ["#F04A4A", "#7048e8", "#13a8c9"][ghosts.length % 3] }); r[x] = " "; } }));
    G.st = { grid, px, py, sx: px, sy: py, dir: null, want: null, ghosts, pool, score: 0, lives: 3, right: 0, lvl: 1, fright: 0, tick: 0, q: null, tokens: [], flashT: 0, flashC: "" };
    munNewQ(); G.st.paint = munPaint; G.arc = arcLoop(munStep, () => 150);
  }
  const walk = (s, x, y) => s.grid[y] && s.grid[y][x] && s.grid[y][x] !== "#";
  function munNewQ() {
    const s = G.st; s.q = arcQ(s.pool, s.q && s.q.w); if (!s.q) return; const free = [];
    s.grid.forEach((r, y) => r.forEach((c, x) => { if (c !== "#" && Math.abs(x - s.px) + Math.abs(y - s.py) > 4 && !(y === 7 && x >= 6 && x <= 8)) free.push([x, y]); }));
    s.tokens = shuf(free).slice(0, s.q.o.length).map(([x, y], i) => ({ x, y, i, txt: s.q.o[i] })); if (s.q.ans !== s.q.w) say(s.q.w);
    setTxt("gm-clue", `${esc(s.q.clue)} <small>→ eat the right word · cómete la correcta</small>`);
  }
  function munStep() {
    const s = G.st; s.tick++;
    if (s.want && walk(s, s.px + DIRS[s.want][0], s.py + DIRS[s.want][1])) s.dir = s.want;
    if (s.dir && walk(s, s.px + DIRS[s.dir][0], s.py + DIRS[s.dir][1])) { s.px += DIRS[s.dir][0]; s.py += DIRS[s.dir][1]; }
    const c = s.grid[s.py][s.px]; if (c === ".") { s.score += 1; s.grid[s.py][s.px] = " "; } else if (c === "o") { s.score += 10; s.grid[s.py][s.px] = " "; s.fright = 40; }
    munEat(); if (G.st !== s || s.done) return; munHitGhost(); if (G.st !== s || s.done || s.px === s.sx && s.py === s.sy && !s.dir) return;
    if (s.fright) s.fright--;
    const gEvery = s.fright ? 3 : Math.max(1, 3 - Math.floor((s.lvl - 1) / 2));
    if (s.tick % gEvery === 0 || (s.lvl >= 3 && !s.fright && s.tick % 2 === 0)) s.ghosts.forEach(g => munGhost(s, g));
    munHitGhost();
    if (!s.grid.some(r => r.includes(".") || r.includes("o"))) { s.lvl++; s.grid = MAZE.map(r => r.split("").map(ch => ch === "P" || ch === "G" ? " " : ch)); s.flashT = 12; s.flashC = "#3DC46B"; }
    setTxt("gm-sc", s.score); setTxt("gm-lives", "❤️".repeat(s.lives) || "💔"); setTxt("gm-lv", s.lvl);
  }
  function munGhost(s, g) {
    const opts = Object.keys(DIRS).filter(d => walk(s, g.x + DIRS[d][0], g.y + DIRS[d][1]));
    const back = { up: "down", down: "up", left: "right", right: "left" }[g.d]; let c = opts.filter(d => d !== back); if (!c.length) c = opts;
    const dist = d => Math.abs(g.x + DIRS[d][0] - s.px) + Math.abs(g.y + DIRS[d][1] - s.py);
    c.sort((a, b) => s.fright ? dist(b) - dist(a) : dist(a) - dist(b));
    g.d = Math.random() < (s.fright ? .7 : .55 + Math.min(.3, s.lvl * .05)) ? c[0] : pickR(c); g.x += DIRS[g.d][0]; g.y += DIRS[g.d][1];
  }
  function munHitGhost() {
    const s = G.st; for (const g of s.ghosts) if (g.x === s.px && g.y === s.py) {
      if (s.fright) { s.score += 50; g.x = g.hx; g.y = g.hy; s.flashT = 6; s.flashC = "#7048e8"; }
      else { munLose("👾 Caught! · ¡Te atraparon!"); return; } }
  }
  function munLose(m) {
    const s = G.st; s.lives--; s.flashT = 14; s.flashC = "#F04A4A"; flashMsg = m;
    if (s.lives <= 0) { finish(s.score, `${s.right} words ✅ · level ${s.lvl}`); draw(); return; }
    s.px = s.sx; s.py = s.sy; s.dir = null; s.want = null; s.ghosts.forEach(g => { g.x = g.hx; g.y = g.hy; });
  }
  function munEat() {
    const s = G.st, t = s.tokens.find(t => t.x === s.px && t.y === s.py); if (!t) return;
    if (t.i === s.q.a) { s.score += 100 * s.lvl; s.right++; say(s.q.ans); s.flashT = 8; s.flashC = "#3DC46B"; flashMsg = ""; hit(true, s.q.w); if (G.st === s && !s.done) munNewQ(); }
    else { s.tokens = s.tokens.filter(x => x !== t); hit(false, s.q.w); munLose(`❌ “${t.txt}” — not this one · no es esa`); }
  }
  function munPaint(cv) {
    const s = G.st, n = 15, cell = arcSize(n, n, 470), W = n * cell; if (cv.width !== W) { cv.width = W; cv.height = W; } const x = cv.getContext("2d");
    x.fillStyle = "#0c1330"; x.fillRect(0, 0, W, W);
    s.grid.forEach((r, yy) => r.forEach((c, xx) => { const X = xx * cell, Y = yy * cell;
      if (c === "#") { x.fillStyle = "#2F4FD6"; x.beginPath(); x.roundRect ? x.roundRect(X + 2, Y + 2, cell - 4, cell - 4, cell * .25) : x.rect(X + 2, Y + 2, cell - 4, cell - 4); x.fill(); }
      else if (c === ".") { x.fillStyle = "#ffd84d"; x.beginPath(); x.arc(X + cell / 2, Y + cell / 2, cell * .09, 0, 7); x.fill(); }
      else if (c === "o") { x.font = `${Math.floor(cell * .75)}px system-ui`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("⭐", X + cell / 2, Y + cell / 2 + 1); } }));
    const TC = ["#F04A4A", "#3DC46B", "#F5C518", "#13a8c9"];
    s.tokens.forEach(t => { const X = (t.x + .5) * cell, Y = (t.y + .5) * cell; x.fillStyle = TC[t.i % 4]; x.beginPath(); x.arc(X, Y, cell * .42, 0, 7); x.fill(); x.fillStyle = "#fff"; x.font = `900 ${Math.floor(cell * .5)}px system-ui`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(String(t.i + 1), X, Y + 1); });
    x.textAlign = "center"; x.textBaseline = "middle"; x.font = `${Math.floor(cell * .85)}px system-ui`;
    s.ghosts.forEach(g => { x.globalAlpha = s.fright && s.fright < 12 && s.tick % 2 ? .4 : 1; x.fillText(s.fright ? "😱" : "👾", (g.x + .5) * cell, (g.y + .55) * cell); x.globalAlpha = 1; });
    x.save(); x.translate((s.px + .5) * cell, (s.py + .55) * cell); if (s.dir === "left") x.scale(-1, 1); x.fillText("🐝", 0, 0); x.restore();
    if (s.flashT > 0) { s.flashT--; x.globalAlpha = .25; x.fillStyle = s.flashC; x.fillRect(0, 0, W, W); x.globalAlpha = 1; }
    const lg = root() && root().querySelector("#gm-tok"); if (lg && lg.dataset.k !== s.tokens.map(t => t.txt).join("|")) { lg.dataset.k = s.tokens.map(t => t.txt).join("|"); lg.innerHTML = s.tokens.map(t => `<span style="background:${TC[t.i % 4]}">${t.i + 1} · ${esc(t.txt)}</span>`).join(""); }
    const fm = root() && root().querySelector("#gm-fm"); if (fm && fm.textContent !== flashMsg) fm.textContent = flashMsg;
  }
  function munHTML() { const s = G.st;
    return `<div class="gm-top"><b>🐝 Word Muncher · ${esc(lvLabel())}</b><span>⭐ <b id="gm-sc">${s.score}</b></span><span id="gm-lives">${"❤️".repeat(s.lives)}</span><span>Lv <b id="gm-lv">${s.lvl}</b></span></div>
    <p class="gm-clue" id="gm-clue">${esc(s.q ? s.q.clue : "")} <small>→ eat the right word · cómete la correcta</small></p>
    <div class="gm-tok" id="gm-tok"></div><p class="gm-msg" id="gm-fm"></p>
    <div class="gm-arc mun"><div class="gm-cvw"><canvas id="gm-cv" data-g="cv"></canvas></div></div>${pad("mun")}
    <p class="gm-help">Arrows / WASD or swipe. Eat dots, avoid the 👾. ⭐ makes them 😱 — then you can catch them! · Flechas o desliza.</p>`; }

  /* ---- 🐔 Verb Crossing: cross the road and grab the simple past ---- */
  function crossPool() {
    const ok = x => x && x.w && x.pa && /^[a-z]+$/i.test(x.w) && /^[a-z]+(\/[a-z]+)?$/i.test(x.pa);
    let p = gb().filter(x => x.t === "verb" && ok(x)); if (p.length < 6) p = bank(G.lv, "verbs").filter(ok);
    if (p.length < 6) { p = []; ["A1", "A2", "B1"].forEach(l => bank(l, "verbs").filter(ok).forEach(x => p.push(x))); }
    return p;
  }
  function crossVocab() {
    const ok = x => x && x.w && x.es && x.t !== "verb" && /^[a-z][a-z' -]*[a-z]$/i.test(x.w) && x.w.length <= 14 && x.es.length <= 40;
    let p = gb().filter(ok); if (p.length < 6) p = bank(G.lv, "vocab").filter(ok); if (p.length < 6) p = bank("A2", "vocab").filter(ok); return p;
  }
  function crossKind(s) {
    const src = G.live && G.live.words ? (s.vocab.length >= 6 ? "vocab" : "verbs") : G.src;
    if (src === "verbs" || s.vocab.length < 6) return "past"; if (src === "vocab" || s.pool.length < 6) return "tr";
    return s.q && s.q.kind === "past" ? "tr" : s.q && s.q.kind === "tr" ? "past" : (Math.random() < .5 ? "past" : "tr");
  }
  function makeQ(s, n) {
    const kind = crossKind(s), prev = s.q && s.q.w; let right, opts, x;
    if (kind === "past") {
      x = pickR(s.pool.filter(v => v.w !== prev)) || pickR(s.pool); right = x.pa.split("/")[0];
      const bad = new Set([right, ...x.pa.split("/")]); const d = [];
      const add = v => { if (v && !bad.has(v)) { bad.add(v); d.push(v); } };
      const BOTH = ["hang", "light", "dream", "learn", "burn", "spell", "smell", "spill", "spoil", "dive", "wake", "speed", "fit", "quit", "shine", "leap", "lean", "kneel", "knit", "wet", "bet", "broadcast", "forecast", "plead", "prove", "sew", "show", "swell", "mow", "strive", "weave", "dwell"];
      if ((x.irr || right !== x.w + "ed") && !BOTH.includes(x.w)) add(x.w + (x.w.endsWith("e") ? "d" : "ed"));
      if (x.pp && x.pp.split("/")[0] !== right) add(x.pp.split("/")[0]);
      shuf(s.pool.filter(v => v.w !== x.w)).forEach(v => { if (d.length < 6) add(v.pa.split("/")[0]); });
      opts = shuf([right, ...shuf(d).slice(0, n - 1)]);
    } else {
      x = pickR(s.vocab.filter(v => v.w !== prev)) || pickR(s.vocab); right = x.w;
      const d = shuf(s.vocab.filter(v => v.w.toLowerCase() !== x.w.toLowerCase() && v.es !== x.es)).sort((a, b) => Math.abs(a.w.length - x.w.length) - Math.abs(b.w.length - x.w.length)).map(v => v.w).filter((v, i, a) => a.indexOf(v) === i).slice(0, 8);
      opts = shuf([right, ...shuf(d).slice(0, n - 1)]);
    }
    return { kind, w: x.w, es: x.es || "", ans: right, o: opts };
  }
  function crossQ(s) {
    s.q = makeQ(s, 5); const opts = s.q.o, right = s.q.ans, kind = s.q.kind, x = { w: s.q.w };
    const rows = shuf(s.lanes.filter(l => !l.safe).map(l => l.y)), rx = () => 1 + Math.floor(Math.random() * (s.cols - 2));
    s.tokens = [];
    opts.forEach((t, i) => { const y = rows[i % rows.length]; let xx = rx(), k = 0;
      while (k++ < 40 && ((y === s.cy && Math.abs(xx - s.cx) < 2) || s.tokens.some(o => o.y === y && Math.abs(o.x - xx) < 3))) xx = rx();
      s.tokens.push({ txt: t, ok: t === right, y, x: xx }); });
    if (kind === "past") say(x.w);
    setTxt("gm-clue", crossClue(s));
  }
  const crossClue = s => s.q.kind === "tr"
    ? `🇲🇽 Spanish · Español: <b class="gm-big2">${esc(s.q.es)}</b> → grab the <b>English word</b> · toma la palabra en <b>inglés</b>`
    : `Present · Presente: <b class="gm-big2">${esc(s.q.w)}</b> ${s.q.es ? `<small>(${esc(s.q.es)})</small>` : ""} → grab the <b>simple past</b> · toma el <b>pasado simple</b>`;
  const CARS = ["🚗", "🚕", "🚙", "🚌", "🚚", "🏎️", "🚓"];
  function crossLanes(lvl) {
    const L = []; const n = 7;
    for (let i = 0; i < n; i++) { const y = i + 1; if (i === 3) { L.push({ y, safe: true }); continue; }
      const dir = i % 2 ? 1 : -1, sp = (1.2 + Math.random() * 1.3 + (lvl - 1) * .35) * dir, len = Math.random() < .3 ? 2 : 1, gap = 3 + Math.floor(Math.random() * 3);
      const cars = []; for (let x = Math.random() * 3; x < 9 + gap; x += len + gap + Math.random() * 2) cars.push({ x, len, e: pickR(len === 2 ? ["🚌", "🚚"] : CARS) });
      L.push({ y, sp, cars }); }
    return L;
  }
  function crossNew() {
    const cols = 9, rows = 9; G.st = { cols, rows, cx: 4, cy: 8, lanes: crossLanes(1), pool: crossPool(), vocab: crossVocab(), score: 0, lives: 3, right: 0, lvl: 1, q: null, tokens: [], flashT: 0, flashC: "", hitT: 0, last: performance.now() };
    const s = G.st; crossQ(s); s.paint = crossPaint; G.arc = arcLoop(crossStep, () => 33);
  }
  function crossStep() {
    const s = G.st, dt = .033; if (s.hitT > 0) { s.hitT--; return; }
    s.lanes.forEach(l => { if (l.safe) return; l.cars.forEach(c => { c.x += l.sp * dt; const span = s.cols + 6; if (l.sp > 0 && c.x > s.cols + 1) c.x -= span; if (l.sp < 0 && c.x + c.len < -1) c.x += span; }); });
    const lane = s.lanes.find(l => l.y === s.cy && !l.safe);
    if (lane && lane.cars.some(c => s.cx + .8 > c.x + .1 && s.cx + .2 < c.x + c.len - .1)) crossHit("💥 Car! · ¡Te atropellaron!");
  }
  function crossHit(m) {
    const s = G.st; s.lives--; s.flashT = 14; s.flashC = "#F04A4A"; s.hitT = 18; flashMsg = m; setTxt("gm-fm", m);
    if (s.lives <= 0) { finish(s.score, `${s.right} correct ✅ · level ${s.lvl}`); draw(); return; }
    s.cx = 4; s.cy = 8; setTxt("gm-lives", "❤️".repeat(s.lives));
  }
  function crossMove(a) {
    const s = G.st; if (!s || s.done || G.paused || s.hitT > 0) return; const d = DIRS[a]; if (!d) return;
    s.cx = Math.max(0, Math.min(s.cols - 1, s.cx + d[0])); s.cy = Math.max(0, Math.min(s.rows - 1, s.cy + d[1])); if (d[1] < 0) s.score += 1;
    const t = s.tokens.find(t => t.x === s.cx && t.y === s.cy);
    if (t) { const tr = s.q.kind === "tr", lbl = tr ? `${s.q.es} = ${s.q.ans}` : `${s.q.w} → ${s.q.ans}`;
      if (t.ok) { s.score += 100 * s.lvl; s.right++; s.flashT = 8; s.flashC = "#3DC46B"; say(tr ? s.q.ans : `${s.q.w}, ${s.q.ans}`); flashMsg = `✅ ${lbl}`; setTxt("gm-fm", flashMsg); hit(true, lbl);
        if (G.st !== s || s.done) return; s.lanes.forEach(l => { if (!l.safe) l.sp = Math.sign(l.sp) * Math.min(7, Math.abs(l.sp) * 1.12 + .08); }); s.lvl = 1 + Math.floor(s.right / 3); setTxt("gm-lv", s.lvl); flashMsg += " · 🚗💨 Faster! · ¡Más rápido!"; setTxt("gm-fm", flashMsg); crossQ(s); }
      else { s.tokens = s.tokens.filter(x => x !== t); hit(false, lbl); crossHit(tr ? `❌ “${t.txt}” is not “${s.q.es}” · no es la traducción` : `❌ “${t.txt}” is not the past of “${s.q.w}” · no es el pasado`); } }
    if (s.cy === 0) { s.score += 20; s.cy = 8; s.cx = 4; flashMsg = "🐔 +20 Safe! · ¡A salvo!"; setTxt("gm-fm", flashMsg); }
    setTxt("gm-sc", s.score);
  }
  function crossPaint(cv) {
    const s = G.st, cell = arcSize(s.cols, s.rows, 480), W = s.cols * cell, H = s.rows * cell; if (cv.width !== W) { cv.width = W; cv.height = H; } const x = cv.getContext("2d");
    for (let r = 0; r < s.rows; r++) { const l = s.lanes.find(l => l.y === r); x.fillStyle = r === 0 || r === s.rows - 1 ? "#7bc96f" : l && l.safe ? "#c9b98f" : "#3a3f4b"; x.fillRect(0, r * cell, W, cell);
      if (l && !l.safe) { x.strokeStyle = "#f5f5f5aa"; x.setLineDash([cell * .4, cell * .3]); x.lineWidth = 2; x.beginPath(); x.moveTo(0, r * cell + 1); x.lineTo(W, r * cell + 1); x.stroke(); x.setLineDash([]); } }
    x.font = `${Math.floor(cell * .5)}px system-ui`; x.textAlign = "center"; x.textBaseline = "middle"; for (let c = 0; c < s.cols; c += 2) { x.fillText("🌼", (c + .5) * cell, .5 * cell); x.fillText("🌱", (c + .5) * cell, (s.rows - .5) * cell); }
    if (s.q) { const tx = s.q.kind === "tr" ? `🇲🇽 ${s.q.es} → English?` : `${s.q.w} → past?`; let fs = Math.floor(cell * .45); x.font = `900 ${fs}px system-ui`; while (x.measureText(tx).width > W - 24 && fs > 10) { fs--; x.font = `900 ${fs}px system-ui`; }
      const bw = Math.min(W - 8, x.measureText(tx).width + 28); x.fillStyle = "#13285fe6"; x.beginPath(); x.roundRect ? x.roundRect((W - bw) / 2, cell * .12, bw, cell * .76, cell * .38) : x.rect((W - bw) / 2, cell * .12, bw, cell * .76); x.fill(); x.fillStyle = "#fff"; x.fillText(tx, W / 2, cell * .52); }
    x.font = `${Math.floor(cell * .8)}px system-ui`;
    s.lanes.forEach(l => { if (l.safe) return; l.cars.forEach(c => { x.save(); x.translate((c.x + c.len / 2) * cell, (l.y + .55) * cell); if (l.sp > 0) x.scale(-1, 1); if (c.len === 2) x.scale(1.6, 1.1); x.fillText(c.e, 0, 0); x.restore(); }); });
    s.tokens.forEach(t => { const X = (t.x + .5) * cell, Y = (t.y + .5) * cell; x.font = `900 ${Math.max(11, Math.floor(cell * .36))}px system-ui`; const w = Math.max(cell * .9, x.measureText(t.txt).width + 14);
      x.fillStyle = "#ffd84d"; x.strokeStyle = "#a06f00"; x.lineWidth = 2; x.beginPath(); x.roundRect ? x.roundRect(X - w / 2, Y - cell * .3, w, cell * .6, cell * .3) : x.rect(X - w / 2, Y - cell * .3, w, cell * .6); x.fill(); x.stroke(); x.fillStyle = "#13285f"; x.fillText(t.txt, X, Y + 1); });
    x.font = `${Math.floor(cell * .85)}px system-ui`; x.globalAlpha = s.hitT % 4 > 1 ? .3 : 1; x.fillText(s.hitT ? "😵" : "🐔", (s.cx + .5) * cell, (s.cy + .55) * cell); x.globalAlpha = 1;
    if (s.flashT > 0) { s.flashT--; x.globalAlpha = .25; x.fillStyle = s.flashC; x.fillRect(0, 0, W, H); x.globalAlpha = 1; }
  }
  function crossHTML() { const s = G.st;
    return `<div class="gm-top"><b>🐔 Word Crossing · ${esc(lvLabel())}</b><span>⭐ <b id="gm-sc">${s.score}</b></span><span id="gm-lives">${"❤️".repeat(s.lives)}</span><span>Lv <b id="gm-lv">${s.lvl}</b></span></div>
    <p class="gm-clue" id="gm-clue">${crossClue(s)}</p><p class="gm-msg" id="gm-fm">${esc(flashMsg)}</p>
    <div class="gm-arc mun"><div class="gm-cvw"><canvas id="gm-cv" data-g="cv"></canvas></div></div>${pad("mun")}
    <p class="gm-help">Move one step at a time (arrows / WASD, swipe or buttons). Dodge the cars 🚗 and walk onto the yellow sign with the answer: the <b>simple past</b> of the verb, or the <b>English word</b> for the Spanish word. Wrong sign = lose a ❤️. · Esquiva los coches y toma la respuesta correcta.</p>`; }
  /* ---- 🛹 Word Runner: endless run, switch lanes, jump, go through the right word ---- */
  const PZ_ = .9;
  function runNew() {
    G.st = { lane: 1, lx: 1, tilt: 0, coins: 0, pops: [], jump: 0, objs: [], dist: 0, next: 10, v: 9, score: 0, lives: 3, right: 0, lvl: 1, q: null, gateOn: false, sinceGate: 0, inv: 0, flashT: 0, flashC: "", pool: crossPool(), vocab: crossVocab(), t: 0 };
    const s = G.st; s.q = makeQ(s, 3); s.paint = runPaint; G.arc = arcLoop(runStep, () => 33); if (s.q.kind === "past") say(s.q.w);
  }
  function runSpawn(s) {
    const z = 40;
    if (!s.gateOn && s.sinceGate >= 2) { s.gateOn = true; s.sinceGate = 0; s.objs.push({ k: "gate", z, words: s.q.o.slice() }); return; }
    s.sinceGate++;
    const lanes = shuf([0, 1, 2]), n = Math.random() < .45 ? 2 : 1;
    for (let i = 0; i < n; i++) { const r = Math.random(); s.objs.push({ k: r < .45 ? "bar" : r < .8 ? "train" : "coin", lane: lanes[i], z: z + (r >= .8 ? 0 : 0) }); }
    if (Math.random() < .6) { const l = lanes[2]; for (let c = 0; c < 4; c++) s.objs.push({ k: "coin", lane: l, z: z + c * 1.6 }); }
  }
  function runStep() {
    const s = G.st, dt = .033; s.t += dt; const dz = s.v * dt; s.dist += dz; s.score += 0; if (s.jump > 0) s.jump = Math.max(0, s.jump - dt); if (s.inv > 0) s.inv -= dt;
    if (s.dist >= s.next) { runSpawn(s); s.next = s.dist + Math.max(7, 13 - s.lvl * .8); }
    for (const o of s.objs) { const pz = o.z; o.z -= dz;
      if (pz > PZ_ && o.z <= PZ_ && !o.done) { o.done = true; runCross(s, o); if (G.st !== s || s.done) return; } }
    s.objs = s.objs.filter(o => o.z > -2);
    s.v = Math.min(30, s.v + dt * .06);
    const dl = s.lane - s.lx; s.lx += Math.sign(dl) * Math.min(Math.abs(dl), dt * 9); s.tilt *= .85; s.pops.forEach(p => p.life -= dt); s.pops = s.pops.filter(p => p.life > 0);
    if (Math.floor(s.t * 10) % 5 === 0) { setTxt("gm-sc", s.score); }
  }
  function runCross(s, o) {
    if (o.k === "coin") { if (o.lane === s.lane) { o.got = true; s.coins++; s.score += 10; s.pops.push({ t: "+10 🪙", life: .7, lane: s.lane }); setTxt("gm-sc", s.score); setTxt("gm-coins", s.coins); coinSnd(); } return; }
    if (o.k === "gate") { s.gateOn = false; const w = o.words[s.lane], tr = s.q.kind === "tr", lbl = tr ? `${s.q.es} = ${s.q.ans}` : `${s.q.w} → ${s.q.ans}`;
      if (w === s.q.ans) { s.right++; s.score += 100 * s.lvl; s.flashT = 8; s.flashC = "#3DC46B"; say(tr ? s.q.ans : `${s.q.w}, ${s.q.ans}`); flashMsg = `✅ ${lbl} · 💨 Faster! · ¡Más rápido!`; s.v = Math.min(30, s.v * 1.1 + .6); s.lvl = 1 + Math.floor(s.right / 3); hit(true, lbl); }
      else { hit(false, lbl); runHurt(s, `❌ ${lbl}`); }
      if (G.st !== s || s.done) return; s.q = makeQ(s, 3); if (s.q.kind === "past") say(s.q.w); setTxt("gm-fm", esc(flashMsg)); setTxt("gm-sc", s.score); setTxt("gm-lv", s.lvl); return; }
    if (o.lane !== s.lane || s.inv > 0) return;
    if (o.k === "bar" && s.jump > .1) return;
    runHurt(s, o.k === "train" ? "🚃 Crash! Change lanes · ¡Cambia de carril!" : "🚧 Jump! · ¡Salta!");
  }
  function runHurt(s, m) { s.lives--; s.inv = 1.4; s.flashT = 12; s.flashC = "#F04A4A"; flashMsg = m; setTxt("gm-fm", esc(m)); setTxt("gm-lives", "❤️".repeat(Math.max(0, s.lives)));
    if (s.lives <= 0) { finish(s.score, `${s.right} correct ✅ · ${Math.round(s.dist)} m`); draw(); } }
  function runMove(a) { const s = G.st; if (!s || s.done || G.paused) return;
    if (a === "left") { s.lane = Math.max(0, s.lane - 1); s.tilt = -1; } else if (a === "right") { s.lane = Math.min(2, s.lane + 1); s.tilt = 1; } else if ((a === "up" || a === "rot" || a === "drop") && s.jump <= 0) s.jump = .75; }
  let AC = null;
  function coinSnd() { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime; o.type = "square"; o.frequency.setValueAtTime(988, t); o.frequency.setValueAtTime(1319, t + .07); g.gain.setValueAtTime(.06, t); g.gain.exponentialRampToValueAtTime(.001, t + .22); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + .23); } catch (e) { } }
  /* Original mascot "Lexi": a kid with a blue cap, yellow hoodie and a green book-backpack, seen from behind while running */
  function drawRunner(x, cx, footY, h, t, air, tilt) {
    const u = h / 100, ph = t * 15, sw = Math.sin(ph), bob = air ? 0 : Math.abs(Math.cos(ph)) * 4 * u;
    x.save(); x.translate(cx, footY - bob); x.rotate((tilt || 0) * .18); x.lineCap = "round"; x.lineJoin = "round";
    const leg = (side, lift) => { const hx = side * 9 * u, hy = -48 * u; const kneeY = hy + (24 - lift * 10) * u, footY2 = air ? hy + 30 * u : -lift * 16 * u;
      x.strokeStyle = "#1b2a5c"; x.lineWidth = 11 * u; x.beginPath(); x.moveTo(hx, hy); x.lineTo(hx + side * 2 * u, kneeY); x.lineTo(hx, footY2 - 4 * u); x.stroke();
      x.fillStyle = "#fff"; x.strokeStyle = "#d6336c"; x.lineWidth = 2.5 * u; x.beginPath(); x.ellipse(hx, footY2 - 2 * u, 8 * u, 5 * u, 0, 0, 7); x.fill(); x.stroke(); };
    const L = air ? .8 : Math.max(0, sw), Rr = air ? .8 : Math.max(0, -sw);
    leg(-1, L); leg(1, Rr);
    const arm = (side, up) => { x.strokeStyle = "#F5C518"; x.lineWidth = 9 * u; const sx = side * 18 * u, sy = -84 * u, ex = side * (27 + (air ? 6 : 0)) * u, ey = air ? sy - 26 * u : sy + (22 - up * 18) * u;
      x.beginPath(); x.moveTo(sx, sy); x.lineTo(ex, (sy + ey) / 2); x.lineTo(ex - side * 3 * u, ey); x.stroke(); x.fillStyle = "#f1c27d"; x.beginPath(); x.arc(ex - side * 3 * u, ey, 4.5 * u, 0, 7); x.fill(); };
    x.fillStyle = "#F5C518"; x.strokeStyle = "#c99a00"; x.lineWidth = 2 * u; x.beginPath(); x.roundRect ? x.roundRect(-18 * u, -92 * u, 36 * u, 46 * u, 10 * u) : x.rect(-18 * u, -92 * u, 36 * u, 46 * u); x.fill(); x.stroke();
    arm(-1, air ? 1 : Math.max(0, -sw)); arm(1, air ? 1 : Math.max(0, sw));
    x.fillStyle = "#3DC46B"; x.strokeStyle = "#1e7a40"; x.beginPath(); x.roundRect ? x.roundRect(-14 * u, -88 * u, 28 * u, 30 * u, 7 * u) : x.rect(-14 * u, -88 * u, 28 * u, 30 * u); x.fill(); x.stroke();
    x.fillStyle = "#fff"; x.font = `900 ${Math.max(6, 11 * u)}px system-ui`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("ABC", 0, -73 * u);
    x.fillStyle = "#f1c27d"; x.beginPath(); x.arc(0, -104 * u, 14 * u, 0, 7); x.fill();
    x.fillStyle = "#5a3a22"; x.beginPath(); x.arc(0, -101 * u, 14 * u, .15 * Math.PI, .85 * Math.PI); x.fill();
    x.fillStyle = "#2F4FD6"; x.beginPath(); x.arc(0, -108 * u, 15 * u, Math.PI, 2 * Math.PI); x.fill(); x.fillRect(-15 * u, -109 * u, 30 * u, 4 * u);
    x.fillStyle = "#1e3aa8"; x.beginPath(); x.ellipse(0, -96 * u + 0, 9 * u, 3 * u, 0, 0, 7); x.fill();
    x.fillStyle = "#F04A4A"; x.beginPath(); x.arc(0, -123 * u, 3.5 * u, 0, 7); x.fill();
    x.restore();
  }
  function runPaint(cv) {
    const s = G.st, r = root(), [W, H] = arcDims(520, 1.15, 300);
    const x = fitCv(cv, W, H);
    const hy = H * .3, proj = z => 1 / (1 + z / 6), Y = z => hy + (H - hy) * proj(z), LX = (lane, z) => W / 2 + (lane - 1) * W * .3 * proj(z);
    const g = x.createLinearGradient(0, 0, 0, hy); g.addColorStop(0, "#6ec6ff"); g.addColorStop(1, "#d8f0ff"); x.fillStyle = g; x.fillRect(0, 0, W, hy);
    x.font = `${Math.floor(hy * .5)}px system-ui`; x.textAlign = "center"; x.textBaseline = "bottom"; ["🏙️", "🏢", "🏬", "🏙️", "🏢"].forEach((e, i) => x.fillText(e, W * (i + .5) / 5, hy + 2));
    x.fillStyle = "#7bc96f"; x.fillRect(0, hy, W, H - hy);
    x.fillStyle = "#4a4f5c"; x.beginPath(); x.moveTo(W / 2 - W * .05, hy); x.lineTo(W / 2 + W * .05, hy); x.lineTo(W * .98, H); x.lineTo(W * .02, H); x.fill();
    x.strokeStyle = "#c9ced8"; x.lineWidth = 2; [-.5, .5].forEach(o => { x.beginPath(); x.moveTo(W / 2 + o * W * .3 * proj(60), Y(60)); x.lineTo(W / 2 + o * W * .3, H); x.stroke(); });
    const off = (s.dist % 2) / 2; x.fillStyle = "#8a6d4b"; for (let k = 0; k < 30; k++) { const z = k * 2 - off * 2; if (z < 0) continue; const yy = Y(z), sc = proj(z); x.fillRect(W / 2 - W * .45 * sc, yy, W * .9 * sc, Math.max(1, 4 * sc)); }
    if (s.q) { const tx = s.q.kind === "tr" ? `🇲🇽 ${s.q.es} → English?` : `${s.q.w} → past?`; let fs = Math.floor(W * .055); x.font = `900 ${fs}px system-ui`; while (x.measureText(tx).width > W - 30 && fs > 10) { fs--; x.font = `900 ${fs}px system-ui`; }
      const bw = Math.min(W - 10, x.measureText(tx).width + 30); x.fillStyle = "#13285fe6"; x.beginPath(); x.roundRect ? x.roundRect((W - bw) / 2, 8, bw, fs * 1.8, fs * .9) : x.rect((W - bw) / 2, 8, bw, fs * 1.8); x.fill(); x.fillStyle = "#fff"; x.textBaseline = "middle"; x.fillText(tx, W / 2, 8 + fs * .9); }
    const objs = s.objs.filter(o => o.z > -1 && o.z < 42).sort((a, b) => b.z - a.z);
    let playerDrawn = false;
    const drawPlayer = () => { playerDrawn = true; const sc = proj(PZ_), px = W / 2 + (s.lx - 1) * W * .3 * sc, py = Y(PZ_), jt = s.jump > 0 ? 1 - s.jump / .75 : 0, jy = s.jump > 0 ? Math.sin(jt * Math.PI) * H * .17 : 0;
      x.fillStyle = "#0003"; x.beginPath(); x.ellipse(px, py - 3, W * .055 * (1 - jy / H), W * .014, 0, 0, 7); x.fill();
      x.globalAlpha = s.inv > 0 && Math.floor(s.inv * 10) % 2 ? .35 : 1; drawRunner(x, px, py - jy, W * .2 * sc, s.t, s.jump > 0, s.tilt); x.globalAlpha = 1;
      s.pops.forEach(p => { x.globalAlpha = Math.min(1, p.life * 2); x.fillStyle = "#F5C518"; x.strokeStyle = "#7a5200"; x.lineWidth = 3; x.font = `900 ${Math.floor(W * .05)}px system-ui`; x.textAlign = "center"; x.textBaseline = "middle"; const yy = py - W * .26 - (0.7 - p.life) * 70; x.strokeText(p.t, px, yy); x.fillText(p.t, px, yy); x.globalAlpha = 1; }); };
    for (const o of objs) {
      if (o.got) continue;
      if (!playerDrawn && o.z < PZ_) drawPlayer();
      const sc = proj(o.z), yy = Y(o.z); x.textAlign = "center"; x.textBaseline = "bottom";
      if (o.k === "gate") { for (let l = 0; l < 3; l++) { const cx = LX(l, o.z), w = W * .27 * sc, h = W * .09 * sc; x.fillStyle = "#555"; x.fillRect(cx - w / 2, yy - h * 2.2, 3 * sc + 1, h * 2.2); x.fillRect(cx + w / 2 - 3 * sc, yy - h * 2.2, 3 * sc + 1, h * 2.2);
          x.fillStyle = "#ffd84d"; x.strokeStyle = "#a06f00"; x.lineWidth = Math.max(1, 3 * sc); x.beginPath(); x.roundRect ? x.roundRect(cx - w / 2, yy - h * 2.6, w, h * 1.2, h * .3) : x.rect(cx - w / 2, yy - h * 2.6, w, h * 1.2); x.fill(); x.stroke();
          let fs = Math.max(6, Math.floor(h * .7)); x.font = `900 ${fs}px system-ui`; while (x.measureText(o.words[l]).width > w - 6 && fs > 6) { fs--; x.font = `900 ${fs}px system-ui`; } x.fillStyle = "#13285f"; x.textBaseline = "middle"; x.fillText(o.words[l], cx, yy - h * 2.0); } continue; }
      x.font = `${Math.floor(W * (o.k === "train" ? .22 : o.k === "bar" ? .13 : .08) * sc)}px system-ui`; x.fillText(o.k === "train" ? "🚃" : o.k === "bar" ? "🚧" : "🪙", LX(o.lane, o.z), yy + (o.k === "coin" ? -W * .03 * sc : 0));
    }
    if (!playerDrawn) drawPlayer();
    if (s.flashT > 0) { s.flashT--; x.globalAlpha = .25; x.fillStyle = s.flashC; x.fillRect(0, 0, W, H); x.globalAlpha = 1; }
    x.fillStyle = "#fff"; x.font = "800 13px system-ui"; x.textAlign = "right"; x.textBaseline = "bottom"; x.fillText(`${Math.round(s.dist)} m · ${Math.round(s.v * 3.6)} km/h`, W - 8, H - 6);
  }
  function runHTML() { const s = G.st;
    return `<div class="gm-top"><b>🏃 Word Runner · ${esc(lvLabel())}</b><span>⭐ <b id="gm-sc">${s.score}</b></span><span>🪙 <b id="gm-coins">${s.coins}</b></span><span id="gm-lives">${"❤️".repeat(s.lives)}</span><span>Lv <b id="gm-lv">${s.lvl}</b></span></div>
    <p class="gm-msg" id="gm-fm">${esc(flashMsg)}</p>
    <div class="gm-arc mun"><div class="gm-cvw"><canvas id="gm-cv" data-g="cv"></canvas></div></div><div class="gm-pad run"><button type="button" data-g="ak" data-v="left">◀</button><button type="button" data-g="ak" data-v="up">▲ Jump</button><button type="button" data-g="ak" data-v="right">▶</button></div>
    <p class="gm-help">Run through the yellow sign with the right answer (the <b>simple past</b> or the <b>English word</b>). ◀ ▶ change lanes, ▲ jump over 🚧, dodge the 🚃, collect 🪙 (+10). Every right answer makes you faster! · Pasa por el letrero correcto; cada acierto te hace más rápido.</p>`; }

  /* ---- 👾 Verb Defenders: the Spanish verb appears, shoot the English verb (present) among falling distractors ---- */
  function invPool() {
    const ok = x => x && x.w && x.es && /^[a-z]+( [a-z]+)?$/i.test(x.w) && x.w.length <= 14;
    let p = gb().filter(x => x.t === "verb" && ok(x)); if (p.length < 6) p = bank(G.lv, "verbs").filter(ok);
    if (p.length < 6) p = gb().filter(ok);
    if (p.length < 6) { p = []; ["A1", "A2", "B1"].forEach(l => bank(l, "verbs").filter(ok).forEach(x => p.push(x))); }
    const seen = new Set(); return p.filter(x => { const k = x.w.toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; });
  }
  const esOf = x => String(x.es || "").split(/[,;\/(]/)[0].trim();
  function pvPool() { const P = window.PHRASAL || {}; return (P[G.lv] || P.B1 || []).map(([w, es]) => ({ w, es })); }
  function invNew() {
    const pv = G.game === "pinv"; if (pv) G.cur = { name: "Phrasal verbs", words: [] };
    G.st = { kind: pv ? "pv" : "verb", x: .5, tx: .5, cool: 0, shots: [], bombs: [], words: [], parts: [], stars: Array.from({ length: 60 }, () => ({ x: Math.random(), y: Math.random(), z: .3 + Math.random() * .7 })), score: 0, lives: 3, right: 0, lvl: 1, sp: .055, t: 0, inv: 0, flashT: 0, flashC: "", q: null, pool: pv ? pvPool() : invPool(), pops: [], narrow: false };
    invWave(G.st); G.st.paint = invPaint; G.arc = arcLoop(invStep, () => 33);
  }
  function invWave(s) {
    const prev = s.q && s.q.w; const x = pickR(s.pool.filter(v => v.w !== prev)) || pickR(s.pool);
    const n = Math.min(s.narrow ? 5 : 7, 3 + Math.floor(s.right / 2));
    const pv = s.kind === "pv", hd = w => w.split(" ")[0], pt = w => w.split(" ").slice(1).join(" ");
    const sim = v => pv ? (hd(v.w) === hd(x.w) ? 3 : 0) + (pt(v.w) === pt(x.w) ? 2 : 0) + (v.w.split(" ").length === x.w.split(" ").length ? 1 : 0) : (v.w[0] === x.w[0] ? 2 : 0) + (Math.abs(v.w.length - x.w.length) <= 1 ? 1 : 0);
    const cand = shuf(s.pool.filter(v => v.w.toLowerCase() !== x.w.toLowerCase() && esOf(v) !== esOf(x)));
    const hardN = Math.min(n - 1, Math.floor(s.right / 3) + 1);
    const hard = cand.slice().sort((a, b) => sim(b) - sim(a)).slice(0, hardN), d = hard.concat(cand.filter(v => !hard.includes(v))).slice(0, n - 1).map(v => v.w);
    s.q = { w: x.w, es: pv ? x.es : esOf(x) }; const all = shuf([x.w, ...d]);
    const cols = all.length; s.words = all.map((w, i) => ({ w, ok: w === x.w, x: (i + .5) / cols * .84 + .08, y: -.05 - Math.random() * .25 - (i % 2) * .1, ph: Math.random() * 6, hw: .1, alive: true }));
  }
  function invStep() {
    const s = G.st, dt = .033; s.t += dt; if (s.cool > 0) s.cool -= dt; if (s.inv > 0) s.inv -= dt;
    s.x += (s.tx - s.x) * Math.min(1, dt * 12);
    s.stars.forEach(st => { st.y += dt * .05 * st.z * (1 + s.lvl * .15); if (st.y > 1) { st.y = 0; st.x = Math.random(); } });
    s.shots.forEach(b => b.y -= dt * 1.5); s.shots = s.shots.filter(b => b.y > -.05 && !b.used);
    s.bombs.forEach(b => b.y += dt * (.35 + s.lvl * .02)); s.bombs = s.bombs.filter(b => b.y < 1.05 && !b.used);
    s.parts.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; }); s.parts = s.parts.filter(p => p.life > 0);
    s.pops.forEach(p => p.life -= dt); s.pops = s.pops.filter(p => p.life > 0);
    for (const o of s.words) { if (!o.alive) continue; o.y += s.sp * dt * (1 + .25 * Math.sin(s.t + o.ph)); o.x += Math.sin(s.t * 1.6 + o.ph) * .0022;
      if (s.right >= 4 && o.y > 0 && o.y < .7 && Math.random() < .0012 * (1 + s.right / 3)) s.bombs.push({ x: o.x, y: o.y + .03 });
      for (const b of s.shots) { if (!b.used && Math.abs(b.x - o.x) < o.hw && b.y < o.y + .03 && b.y > o.y - .04) { b.used = true; invHit(s, o); if (G.st !== s || s.done) return; break; } }
      if (o.alive && o.y > .86) { o.alive = false; if (o.ok) { invHurt(s, `⬇️ Missed! · ¡Se escapó! ${s.q.es} = ${s.q.w}`); hit(false, `${s.q.es} = ${s.q.w}`); if (G.st !== s || s.done) return; invWave(s); return; } } }
    for (const b of s.bombs) if (!b.used && b.y > .88 && Math.abs(b.x - s.x) < .06 && s.inv <= 0) { b.used = true; invHurt(s, "💥 Hit by a bomb! · ¡Te dio una bomba!"); if (G.st !== s || s.done) return; }
    if (!s.words.some(o => o.alive)) invWave(s);
  }
  function boom(s, o, c) { for (let i = 0; i < 22; i++) { const a = Math.random() * 6.3, v = .15 + Math.random() * .35; s.parts.push({ x: o.x, y: o.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: .5 + Math.random() * .4, c }); } }
  function invHit(s, o) {
    o.alive = false; const lbl = `${s.q.es} = ${s.q.w}`;
    if (o.ok) { boom(s, o, "#ffd54a"); s.right++; s.score += 100 * s.lvl; s.flashT = 6; s.flashC = "#3DC46B"; s.pops.push({ t: `+${100 * s.lvl}`, x: o.x, y: o.y, life: .8 }); say(s.q.w); flashMsg = `✅ ${lbl} · 🚀 Faster! · ¡Más rápido!`; setTxt("gm-fm", esc(flashMsg)); hit(true, lbl);
      if (G.st !== s || s.done) return; s.sp = Math.min(.34, s.sp * 1.12 + .005); s.lvl = 1 + Math.floor(s.right / 3); setTxt("gm-sc", s.score); setTxt("gm-lv", s.lvl); s.words.forEach(w => { if (w.alive) { w.alive = false; boom(s, w, "#7fb3ff"); } }); s.bombs = []; invWave(s); }
    else { boom(s, o, "#ff6b6b"); hit(false, lbl); if (G.st !== s || s.done) return; invHurt(s, `❌ ${o.w} ≠ ${s.q.es} · ${lbl}`); }
  }
  function invHurt(s, m) { s.lives--; s.inv = 1.2; s.flashT = 12; s.flashC = "#F04A4A"; flashMsg = m; setTxt("gm-fm", esc(m)); setTxt("gm-lives", "❤️".repeat(Math.max(0, s.lives)));
    if (s.lives <= 0) { finish(s.score, `${s.right} correct ✅ · Level ${s.lvl}`); draw(); } }
  function invMove(a) { const s = G.st; if (!s || s.done || G.paused) return;
    if (a === "left") s.tx = Math.max(.05, s.tx - .07); else if (a === "right") s.tx = Math.min(.95, s.tx + .07); else if (a === "up" || a === "drop" || a === "rot" || a === "fire") invFire(s); }
  function invFire(s) { if (s.cool > 0 || s.done) return; s.cool = .22; s.shots.push({ x: s.x, y: .87 }); try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime; o.type = "square"; o.frequency.setValueAtTime(880, t); o.frequency.exponentialRampToValueAtTime(220, t + .12); g.gain.setValueAtTime(.04, t); g.gain.exponentialRampToValueAtTime(.001, t + .13); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + .14); } catch (e) { } }
  function invPaint(cv) {
    const s = G.st, r = root(), [W, H] = arcDims(520, 1.25, 320);
    const x = fitCv(cv, W, H);
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#070b24"); g.addColorStop(1, "#1a1046"); x.fillStyle = g; x.fillRect(0, 0, W, H);
    s.stars.forEach(st => { x.globalAlpha = st.z; x.fillStyle = "#fff"; x.fillRect(st.x * W, st.y * H, st.z * 2, st.z * 2); }); x.globalAlpha = 1;
    x.fillStyle = "#3DC46B55"; x.fillRect(0, H * .86, W, 2);
    for (const o of s.words) { if (!o.alive || o.y < -.1) continue; const cx = o.x * W, cy = o.y * H; s.narrow = W < 480; let fs = Math.max(10, Math.floor(W * (s.kind === "pv" ? .036 : .042))); x.font = `900 ${fs}px system-ui`; const tw = x.measureText(o.w).width, bw = tw + fs * 1.4, bh = fs * 1.7; o.hw = bw / 2 / W + .01;
      x.fillStyle = "#7d3cff"; x.strokeStyle = "#c9a8ff"; x.lineWidth = 2; x.beginPath(); x.roundRect ? x.roundRect(cx - bw / 2, cy - bh / 2, bw, bh, bh / 2) : x.rect(cx - bw / 2, cy - bh / 2, bw, bh); x.fill(); x.stroke();
      x.strokeStyle = "#c9a8ff"; x.lineWidth = 2; [-1, 1].forEach(sd => { x.beginPath(); x.moveTo(cx + sd * bw * .22, cy - bh / 2); x.lineTo(cx + sd * bw * .3, cy - bh * .95); x.stroke(); x.fillStyle = "#ffd54a"; x.beginPath(); x.arc(cx + sd * bw * .3, cy - bh * .95, 3, 0, 7); x.fill(); });
      const legs = Math.floor(s.t * 4 + o.ph) % 2; x.fillStyle = "#7d3cff"; [-.3, -.1, .1, .3].forEach((k, i) => x.fillRect(cx + k * bw - 2, cy + bh / 2 - 1, 4, (i + legs) % 2 ? 6 : 3));
      x.fillStyle = "#fff"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(o.w, cx, cy + 1); }
    x.fillStyle = "#ffd54a"; s.shots.forEach(b => x.fillRect(b.x * W - 2, b.y * H - 10, 4, 14));
    x.font = `${Math.floor(W * .045)}px system-ui`; x.textAlign = "center"; x.textBaseline = "middle"; s.bombs.forEach(b => x.fillText("💣", b.x * W, b.y * H));
    s.parts.forEach(p => { x.globalAlpha = Math.max(0, p.life * 1.5); x.fillStyle = p.c; x.fillRect(p.x * W - 2, p.y * H - 2, 4, 4); }); x.globalAlpha = 1;
    s.pops.forEach(p => { x.globalAlpha = Math.min(1, p.life * 2); x.fillStyle = "#ffd54a"; x.font = `900 ${Math.floor(W * .055)}px system-ui`; x.fillText(p.t, p.x * W, (p.y - (.8 - p.life) * .1) * H); }); x.globalAlpha = 1;
    const sx = s.x * W, sy = H * .93, sw = W * .07; x.globalAlpha = s.inv > 0 && Math.floor(s.inv * 10) % 2 ? .35 : 1;
    x.fillStyle = "#ff9d2e"; x.beginPath(); x.moveTo(sx - sw * .25, sy + sw * .45); x.lineTo(sx, sy + sw * (.75 + Math.random() * .3)); x.lineTo(sx + sw * .25, sy + sw * .45); x.fill();
    x.fillStyle = "#2F4FD6"; x.beginPath(); x.moveTo(sx - sw, sy + sw * .5); x.lineTo(sx - sw * .35, sy); x.lineTo(sx + sw * .35, sy); x.lineTo(sx + sw, sy + sw * .5); x.fill();
    x.fillStyle = "#e8eefc"; x.beginPath(); x.moveTo(sx, sy - sw * .9); x.lineTo(sx + sw * .38, sy + sw * .45); x.lineTo(sx - sw * .38, sy + sw * .45); x.fill();
    x.fillStyle = "#3DC46B"; x.beginPath(); x.arc(sx, sy - sw * .05, sw * .15, 0, 7); x.fill(); x.globalAlpha = 1;
    if (s.q) { const tx = s.kind === "pv" ? `🇲🇽 ${s.q.es} → phrasal verb?` : `🇲🇽 ${s.q.es} → English?`; let fs = Math.floor(W * .058); x.font = `900 ${fs}px system-ui`; while (x.measureText(tx).width > W - 30 && fs > 10) { fs--; x.font = `900 ${fs}px system-ui`; }
      const bw = Math.min(W - 10, x.measureText(tx).width + 30); x.fillStyle = "#13285fe6"; x.beginPath(); x.roundRect ? x.roundRect((W - bw) / 2, 6, bw, fs * 1.8, fs * .9) : x.rect((W - bw) / 2, 6, bw, fs * 1.8); x.fill(); x.fillStyle = "#fff"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(tx, W / 2, 6 + fs * .9); }
    if (s.flashT > 0) { s.flashT--; x.globalAlpha = .22; x.fillStyle = s.flashC; x.fillRect(0, 0, W, H); x.globalAlpha = 1; }
  }
  function invHTML() { const s = G.st;
    const pv = s.kind === "pv";
    return `<div class="gm-top"><b>👾 ${pv ? "Phrasal Verb Defenders" : "Verb Defenders"} · ${esc(lvLabel())}</b><span>⭐ <b id="gm-sc">${s.score}</b></span><span id="gm-lives">${"❤️".repeat(s.lives)}</span><span>Lv <b id="gm-lv">${s.lvl}</b></span></div>
    <p class="gm-msg" id="gm-fm">${esc(flashMsg)}</p>
    <div class="gm-arc mun"><div class="gm-cvw"><canvas id="gm-cv" data-g="cv" style="touch-action:none"></canvas></div></div><div class="gm-pad run"><button type="button" data-g="ak" data-v="left">◀</button><button type="button" data-g="ak" data-v="fire">🔥 Fire</button><button type="button" data-g="ak" data-v="right">▶</button></div>
    ${pv ? `<p class="gm-help">The meaning appears in Spanish at the top. Shoot the <b>phrasal verb</b> that means the same — careful, the wrong ones look very similar (look after / look for / look up…)! If the right one reaches the green line, you lose a ❤️. Every hit makes them faster and adds more invaders. ◀ ▶ / A D to move, Space / ▲ to fire · on the phone, touch or drag to move and shoot. · Dispara al phrasal verb que significa lo mismo que la frase en español.</p>` : `<p class="gm-help">The verb appears in Spanish at the top. Shoot the <b>English verb (present)</b> that means the same — don't shoot the wrong ones! If the right verb reaches the green line, you lose a ❤️. Every hit makes them faster. ◀ ▶ / A D to move, Space / ▲ to fire · on the phone, touch or drag on the screen to move and shoot. · Dispara al verbo en inglés que significa lo mismo que el verbo en español.</p>`}`; }
  /* ---- 🏎️ Verb Kart / Phrasal Kart: kart race — drive through the gate with the right English verb ---- */
  const KR = ["Nova", "Turbo", "Pixel", "Rocket", "Luna", "Blaze", "Comet"], KC = ["#F04A4A", "#3DC46B", "#F5A524", "#2F9BD6", "#C04AD6", "#FF7AB6", "#8B5E3C"];
  const LAP = 2400;
  function kartNew() {
    const pv = G.game === "pkart"; if (pv) G.cur = { name: "Phrasal verbs", words: [] };
    const laps = G.live ? 2 : 3;
    const rv = KR.slice(0, 5).map((n, i) => ({ n, c: KC[i], d: 6 + i * 9, x: [-1.3, 0, 1.3, -.6, .6][i], v: 0, sk: .93 + i * .025, stun: 0 }));
    G.st = { kind: pv ? "pv" : "verb", pos: 0, px: 0, v: 0, steer: 0, turbo: 0, spin: 0, coins: 0, laps, lap: 1, rv, gates: [], coinsOnTrack: [], nextGate: 200, score: 0, right: 0, streak: 0, zap: 0, t: 0, q: null, pool: pv ? pvPool() : invPool(), flashT: 0, flashC: "", pops: [], place: 6, fin: false, msgT: 0, item: null, roll: 0, rollItem: null, fly: [], cbump: 0, shield: 0, oils: [], boxes: [], kpops: [] };
    const s = G.st; s.q = kartQ(s); for (let d = 250; d < LAP * laps - 100; d += 380) [-3.3, -1.1, 1.1, 3.3].forEach(x => s.boxes.push({ d, x })); for (let d = 60; d < LAP * laps; d += 90) { const x = [-2.6, 0, 2.6][Math.floor(Math.random() * 3)]; for (let k = 0; k < 4; k++) s.coinsOnTrack.push({ d: d + k * 6, x }); }
    s.paint = kartPaint; G.arc = arcLoop(kartStep, () => 33);
  }
  function kartQ(s) {
    const prev = s.q && s.q.w; const x = pickR(s.pool.filter(v => v.w !== prev)) || pickR(s.pool); const pv = s.kind === "pv", hd = w => w.split(" ")[0], pt = w => w.split(" ").slice(1).join(" ");
    const sim = v => pv ? (hd(v.w) === hd(x.w) ? 3 : 0) + (pt(v.w) === pt(x.w) ? 2 : 0) : (v.w[0] === x.w[0] ? 2 : 0) + (Math.abs(v.w.length - x.w.length) <= 1 ? 1 : 0);
    const cand = shuf(s.pool.filter(v => v.w.toLowerCase() !== x.w.toLowerCase() && esOf(v) !== esOf(x)));
    const hard = s.right >= 4 ? cand.slice().sort((a, b) => sim(b) - sim(a)) : cand;
    const o = shuf([x.w, hard[0].w, hard[1].w]);
    return { w: x.w, es: pv ? x.es : esOf(x), o };
  }
  const kOff = d => 9 * Math.sin(d / 260) + 5 * Math.sin(d / 97 + 1.3) + 3 * Math.sin(d / 53);
  const kHill = d => 0;
  const KD = 15;
  const KI = { rocket: ["🚀", "Rocket boost · Turbo extra"], oil: ["🛢️", "Oil slick · Mancha de aceite (drop it behind you)"], bomb: ["💣", "Bomb · Bomba (hits the kart ahead)"], zap: ["⚡", "Lightning · Rayo (all karts ahead slow down)"], shield: ["🛡️", "Shield · Escudo (blocks one spin)"], coins: ["💰", "Coin bag · +3 coins"], star: ["⭐", "Super star · Estrella (turbo + shield)"] };
  function kPick(place) { const T = place <= 1 ? ["oil", "oil", "coins", "shield", "bomb"] : place <= 3 ? ["oil", "bomb", "rocket", "shield", "coins", "bomb"] : place <= 5 ? ["rocket", "bomb", "zap", "rocket", "shield", "star"] : ["rocket", "zap", "star", "star", "rocket", "zap"]; return T[Math.floor(Math.random() * T.length)]; }
  function boxSnd() { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const t = AC.currentTime; [523, 659, 784, 1046].forEach((f, i) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = "triangle"; o.frequency.value = f; g.gain.setValueAtTime(.05, t + i * .07); g.gain.exponentialRampToValueAtTime(.001, t + i * .07 + .12); o.connect(g); g.connect(AC.destination); o.start(t + i * .07); o.stop(t + i * .07 + .13); }); } catch (e) { } }
  function kartUse() { const s = G.st; if (!s || s.done || s.fin || !s.item) return; const it = s.item; s.item = null; setTxt("gm-item", "—");
    if (it === "rocket") { s.turbo = 3; s.kpops.push({ t: "🚀 Boost!", life: 1 }); }
    else if (it === "oil") { s.oils.push({ d: s.pos + KD - 8, x: s.px }); s.kpops.push({ t: "🛢️ Oil dropped!", life: 1 }); }
    else if (it === "bomb") { const tg = s.rv.filter(r => r.d > s.pos + KD && r.d < s.pos + 600).sort((a, b) => a.d - b.d)[0]; if (tg) { tg.stun = 2.5; s.kpops.push({ t: `💣 Hit ${tg.n}!`, life: 1.2 }); } else s.kpops.push({ t: "💣 No kart ahead", life: 1 }); }
    else if (it === "zap") { s.zap = 2; s.rv.forEach(r => { if (r.d > s.pos) r.stun = 2.2; }); s.kpops.push({ t: "⚡ ZAP!", life: 1.2 }); }
    else if (it === "shield") { s.shield = 10; s.kpops.push({ t: "🛡️ Shield on!", life: 1 }); }
    else if (it === "coins") { s.coins = Math.min(10, s.coins + 3); setTxt("gm-coins", s.coins); s.kpops.push({ t: "💰 +3 🪙", life: 1 }); }
    else if (it === "star") { s.turbo = 3.5; s.shield = 4; s.kpops.push({ t: "⭐ Super star!", life: 1.2 }); }
    flashMsg = `${KI[it][0]} ${KI[it][1]}`; setTxt("gm-fm", esc(flashMsg)); }
  function kartStep() {
    const s = G.st, dt = .033; if (s.fin) return; s.t += dt; if (s.turbo > 0) s.turbo -= dt; if (s.spin > 0) s.spin -= dt; if (s.zap > 0) s.zap -= dt; if (s.msgT > 0) s.msgT -= dt;
    const off = Math.abs(s.px) > 4.2, vmax = (62 + s.coins * 1.5) * (s.turbo > 0 ? 1.45 : 1) * (off ? .45 : 1) * (s.spin > 0 ? .25 : 1);
    s.v += (vmax - s.v) * Math.min(1, dt * (s.v < vmax ? 1.1 : 2.5));
    const steer = (KK.left ? -1 : 0) + (KK.right ? 1 : 0); s.steer += (steer - s.steer) * .3;
    const curve = (kOff(s.pos + 30) - kOff(s.pos)) / 30; s.px += s.steer * dt * 5.6 * Math.min(1, s.v / 40) - curve * s.v * dt * .55; s.px = Math.max(-5.2, Math.min(5.2, s.px));
    const p0 = s.pos; s.pos += s.v * dt; s.score += 0;
    /* gates */
    if (s.pos + 320 > s.nextGate && s.nextGate < LAP * s.laps - 80 && !s.gates.some(g => !g.done)) { s.gates.push({ d: s.nextGate, o: s.q.o.slice(), q: s.q }); s.nextGate += 500 - Math.min(80, s.right * 4); }
    const me = p0 + KD, me2 = s.pos + KD;
    for (const g of s.gates) if (!g.done && g.d > me && g.d <= me2) { g.done = true; const lane = s.px < -1.55 ? 0 : s.px > 1.55 ? 2 : 1, w = g.o[lane], q = g.q, lbl = `${q.es} = ${q.w}`;
      if (w === q.w) { s.right++; s.streak++; s.turbo = 3.8; s.score += 100; s.flashT = 6; s.flashC = "#3DC46B"; say(q.w); flashMsg = `✅ ${lbl} · 🚀 Turbo!`; hit(true, lbl); if (G.st !== s) return;
        if (s.streak % 3 === 0) { s.zap = 2.5; s.rv.forEach(r => { if (r.d > s.pos) r.stun = 2.5; }); flashMsg = `⚡ ZAP! 3 in a row — the karts ahead slow down! · ¡3 seguidas!`; } }
      else { s.streak = 0; if (s.shield > 0) { s.shield = 0; s.kpops.push({ t: "🛡️ Blocked!", life: 1 }); } else { s.spin = 1.8; s.coins = Math.max(0, s.coins - 2); setTxt("gm-coins", s.coins); } s.flashT = 10; s.flashC = "#F04A4A"; flashMsg = `🌀 ${w || "—"} ✗ · ${lbl}`; hit(false, lbl); if (G.st !== s) return; }
      s.msgT = 2.5; setTxt("gm-fm", esc(flashMsg)); setTxt("gm-sc", s.score); s.q = kartQ(s); }
    s.gates = s.gates.filter(g => g.d > s.pos - 20);
    for (const c of s.coinsOnTrack) if (!c.got && c.d > me && c.d <= me2 && Math.abs(c.x - s.px) < .85) { c.got = true; if (s.coins < 10) s.coins++; s.score += 10; coinSnd(); s.fly.push({ t: 0 }); s.cbump = .35; setTxt("gm-coins", s.coins); setTxt("gm-sc", s.score); }
    for (const bx of s.boxes) if (!bx.got && bx.d > me && bx.d <= me2 && Math.abs(bx.x - s.px) < .8) { bx.got = true; if (!s.item && s.roll <= 0) { s.roll = .9; s.rollItem = kPick(s.place); boxSnd(); } }
    for (const o of s.oils) for (const r of s.rv) if (!o.used && r.d < o.d && r.d + r.v * dt >= o.d && Math.abs(r.x - o.x) < .8) { o.used = true; r.stun = 1.6; s.kpops.push({ t: `🛢️ ${r.n} slipped!`, life: 1.2 }); }
    s.oils = s.oils.filter(o => !o.used && o.d > s.pos - 300);
    if (s.roll > 0) { s.roll -= dt; if (s.roll <= 0) { s.item = s.rollItem; flashMsg = `🎁 ${KI[s.item][0]} ${KI[s.item][1]} — tap 🎁 Use / Space`; s.msgT = 2.5; setTxt("gm-fm", esc(flashMsg)); setTxt("gm-item", KI[s.item][0]); } }
    s.fly.forEach(f => f.t += dt); s.fly = s.fly.filter(f => f.t < .55); if (s.cbump > 0) s.cbump -= dt; if (s.shield > 0) s.shield -= dt; s.kpops.forEach(p => p.life -= dt); s.kpops = s.kpops.filter(p => p.life > 0);
    /* rivals: rubber band around the player */
    for (const r of s.rv) { if (r.stun > 0) r.stun -= dt; const gap = r.d - s.pos, band = gap > 150 ? .88 : gap < -60 ? 1.28 : 1; const target = 63 * r.sk * band * (r.stun > 0 ? .35 : 1) * (1 + .03 * Math.sin(s.t * .7 + r.sk * 9)); r.v += (target - r.v) * dt; if (r.d < LAP * s.laps + 50) r.d += r.v * dt; r.x += (Math.sin(s.t * .5 + r.sk * 20) * 2.2 - r.x) * dt * .5;
      if (Math.abs(r.d - me2) < 2.5 && Math.abs(r.x - s.px) < .6 && s.spin <= 0 && s.shield <= 0) { s.px += s.px > r.x ? .4 : -.4; s.v *= .9; } }
    s.place = 1 + s.rv.filter(r => r.d > s.pos).length;
    const lap = Math.min(s.laps, 1 + Math.floor(s.pos / LAP)); if (lap !== s.lap) { s.lap = lap; flashMsg = lap === s.laps ? "🏁 Final lap! · ¡Última vuelta!" : `🔁 Lap ${lap} · Vuelta ${lap}`; s.msgT = 2.5; setTxt("gm-fm", esc(flashMsg)); setTxt("gm-lap", `${s.lap}/${s.laps}`); }
    if (Math.floor(s.t * 10) % 3 === 0) setTxt("gm-pl", ordinal(s.place));
    if (s.pos >= LAP * s.laps) { s.fin = true; const bonus = [600, 400, 300, 200, 100, 50][s.place - 1] || 0; s.score += bonus; flashMsg = `🏁 You finished ${ordinal(s.place)}! +${bonus}`; setTxt("gm-fm", esc(flashMsg)); finish(s.score, `${ordinal(s.place)} place · ${s.right} correct ✅ · 🪙 ${s.coins}`); draw(); }
  }
  const ordinal = n => n + (n === 1 ? "st" : n === 2 ? "nd" : n === 3 ? "rd" : "th");
  function drawKart(x, cx, cy, w, col, back, tilt, name) {
    const u = w / 100; x.save(); x.translate(cx, cy); x.rotate(tilt || 0);
    x.fillStyle = "#0004"; x.beginPath(); x.ellipse(0, 4 * u, 58 * u, 10 * u, 0, 0, 7); x.fill();
    x.fillStyle = "#222"; [[-46, -8], [46, -8]].forEach(([a, b]) => { x.fillRect((a - 11) * u, (b - 14) * u, 22 * u, 24 * u); });
    x.fillStyle = col; x.beginPath(); x.moveTo(-40 * u, -2 * u); x.lineTo(-34 * u, -30 * u); x.lineTo(34 * u, -30 * u); x.lineTo(40 * u, -2 * u); x.closePath(); x.fill();
    x.fillStyle = "#0003"; x.fillRect(-40 * u, -6 * u, 80 * u, 5 * u);
    x.fillStyle = "#333"; x.fillRect(-30 * u, -36 * u, 60 * u, 7 * u);
    x.fillStyle = "#f1c27d"; x.beginPath(); x.arc(0, -50 * u, 13 * u, 0, 7); x.fill();
    x.fillStyle = col; x.beginPath(); x.arc(0, -54 * u, 15 * u, Math.PI, 2 * Math.PI); x.fill(); x.fillRect(-15 * u, -55 * u, 30 * u, 6 * u);
    if (back) { x.fillStyle = "#ffffffcc"; x.fillRect(-12 * u, -52 * u, 24 * u, 4 * u); }
    x.fillStyle = "#222"; [[-50, 2], [50, 2]].forEach(([a, b]) => x.fillRect((a - 12) * u, (b - 16) * u, 24 * u, 20 * u));
    if (name) { x.font = `800 ${Math.max(9, 18 * u)}px system-ui`; x.textAlign = "center"; x.textBaseline = "bottom"; x.fillStyle = "#fff"; x.strokeStyle = "#0008"; x.lineWidth = 3; x.strokeText(name, 0, -70 * u); x.fillText(name, 0, -70 * u); }
    x.restore();
  }
  function kartPaint(cv) {
    const s = G.st, r = root(), [W, H] = arcDims(560, 1.05, 320);
    const x = fitCv(cv, W, H);
    const hy = Math.round(H * .38), F = W * .8, CH = 1.6, RW = 4.4, base = kOff(s.pos + KD), sh = Math.sin(s.t * 40) * (s.spin > 0 ? 6 : s.turbo > 0 ? 1.5 : 0);
    const ZS = 7, zz = d => Math.max(.1, (d - s.pos) / ZS), sx = (d, wx) => W / 2 + ((kOff(d) - base) + wx - s.px) * F / zz(d), sy = d => hy + CH * F / zz(d);
    const g = x.createLinearGradient(0, 0, 0, hy); g.addColorStop(0, "#5ab8ff"); g.addColorStop(1, "#cdeeff"); x.fillStyle = g; x.fillRect(0, 0, W, hy);
    const par = (kOff(s.pos + 400) - base) * 2; x.fillStyle = "#7aa7c7"; x.beginPath(); x.moveTo(0, hy); for (let i = 0; i <= 12; i++) x.lineTo(i * W / 12, hy - (18 + 22 * Math.abs(Math.sin(i * 1.7 + par * .01))) * W / 400); x.lineTo(W, hy); x.fill();
    x.fillStyle = "#fff"; x.font = `${Math.floor(W * .07)}px system-ui`; x.fillText("☁️", (W * .2 - par) % W, hy * .3); x.fillText("☁️", (W * .75 - par * .6) % W + W * .05, hy * .18);
    for (let y = H; y > hy; y -= 2) { const z = CH * F / (y - hy), d = s.pos + z * ZS, cx = W / 2 + ((kOff(d) - base) - s.px) * F / z + sh, rw = RW * F / z, band = Math.floor(d / 8) % 2;
      x.fillStyle = band ? "#5fbf4a" : "#55b041"; x.fillRect(0, y - 2, W, 2);
      x.fillStyle = band ? "#e63946" : "#fff"; x.fillRect(cx - rw * 1.12, y - 2, rw * 2.24, 2);
      x.fillStyle = band ? "#707780" : "#6a7079"; x.fillRect(cx - rw, y - 2, rw * 2, 2);
      if (band) { x.fillStyle = "#e9edf2"; x.fillRect(cx - rw * .35 - rw * .015, y - 2, rw * .03, 2); x.fillRect(cx + rw * .35 - rw * .015, y - 2, rw * .03, 2); }
      if (Math.floor(d / LAP) !== Math.floor((d + 3) / LAP) && d < LAP * s.laps + 5) { x.fillStyle = (Math.floor(y / 4) % 2) ? "#111" : "#fff"; x.fillRect(cx - rw, y - 2, rw * 2, 2); } }
    const items = [];
    s.coinsOnTrack.forEach(c => { if (!c.got && c.d > s.pos + 2 && c.d < s.pos + 160) items.push({ d: c.d, k: "coin", c }); });
    s.gates.forEach(gt => { if (gt.d > s.pos + 1.5 && gt.d < s.pos + 330) items.push({ d: gt.d, k: "gate", gt }); });
    s.rv.forEach(rv => { const dd = rv.d; if (dd > s.pos + 2 && dd < s.pos + 180) items.push({ d: dd, k: "kart", rv }); });
    s.boxes.forEach(b2 => { if (!b2.got && b2.d > s.pos && b2.d < s.pos + 200) items.push({ d: b2.d, k: "box", b2 }); });
    s.oils.forEach(o => { if (o.d > s.pos && o.d < s.pos + 200) items.push({ d: o.d, k: "oil", o }); });
    items.sort((a, b) => b.d - a.d); const near = s.pos + KD - 1; for (let i = items.length - 1; i >= 0; i--) if (items[i].d < near) items.splice(i, 1);
    for (const it of items) { const z = zz(it.d), scl = F / z, y = sy(it.d);
      if (it.k === "coin") { x.font = `${Math.max(5, .45 * scl)}px system-ui`; x.textAlign = "center"; x.textBaseline = "bottom"; x.fillText("🪙", sx(it.d, it.c.x), y); }
      else if (it.k === "box") { const bs = .72 * scl, cx = sx(it.d, it.b2.x), by = y - bs * 1.4 - Math.abs(Math.sin(s.t * 3 + it.b2.x)) * bs * .15; const gr = x.createLinearGradient(cx - bs / 2, by, cx + bs / 2, by + bs); gr.addColorStop(0, "#ff5fa2"); gr.addColorStop(.33, "#ffd54a"); gr.addColorStop(.66, "#4ad3ff"); gr.addColorStop(1, "#a06bff"); x.globalAlpha = .9; x.fillStyle = gr; x.fillRect(cx - bs / 2, by, bs, bs); x.globalAlpha = 1; x.strokeStyle = "#fff"; x.lineWidth = Math.max(1, bs * .06); x.strokeRect(cx - bs / 2, by, bs, bs); x.fillStyle = "#fff"; x.font = `900 ${Math.max(6, bs * .75)}px system-ui`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("?", cx, by + bs / 2 + 1); }
      else if (it.k === "oil") { x.fillStyle = "#111c"; x.beginPath(); x.ellipse(sx(it.d, it.o.x), y - .05 * scl, .5 * scl, .14 * scl, 0, 0, 7); x.fill(); }
      else if (it.k === "kart") drawKart(x, sx(it.d, it.rv.x), y, Math.max(6, .95 * scl), it.rv.c, true, 0, z < 10 ? it.rv.n : "");
      else { const lanes = [-3.1, 0, 3.1]; const w0 = 2.0 * scl, h0 = .55 * scl, top = y - 2.3 * scl; x.fillStyle = "#444"; x.fillRect(sx(it.d, -4.4) - 2, top, Math.max(2, .08 * scl), y - top); x.fillRect(sx(it.d, 4.4), top, Math.max(2, .08 * scl), y - top);
        x.fillStyle = "#13285f"; x.fillRect(sx(it.d, -4.4), top, sx(it.d, 4.4) - sx(it.d, -4.4), Math.max(2, .12 * scl));
        lanes.forEach((lx, i) => { const cx = sx(it.d, lx), bx = cx - w0 / 2, by = top + .16 * scl; x.fillStyle = "#ffd84d"; x.strokeStyle = "#a06f00"; x.lineWidth = Math.max(1, .05 * scl); x.beginPath(); x.roundRect ? x.roundRect(bx, by, w0, h0, h0 * .25) : x.rect(bx, by, w0, h0); x.fill(); x.stroke();
          let fs = Math.max(5, Math.floor(h0 * .55)); x.font = `900 ${fs}px system-ui`; const wd = it.gt.o[i]; while (x.measureText(wd).width > w0 - 6 && fs > 5) { fs--; x.font = `900 ${fs}px system-ui`; } x.fillStyle = "#13285f"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(wd, cx, by + h0 / 2); }); } }
    const kx = W / 2 + sh, ky = H - H * .04; drawKart(x, kx, ky, W * .3, "#2F4FD6", true, s.steer * .08 + (s.spin > 0 ? Math.sin(s.t * 25) * .5 : 0));
    if (s.shield > 0) { x.strokeStyle = "#7fd3ff"; x.globalAlpha = .6 + .3 * Math.sin(s.t * 10); x.lineWidth = 4; x.beginPath(); x.ellipse(kx, ky - W * .08, W * .2, W * .13, 0, 0, 7); x.stroke(); x.globalAlpha = 1; }
    { const bs = W * .14, bx = W - bs - 26, by = hy + W * .02; x.fillStyle = "#13285fcc"; x.fillRect(bx, by, bs, bs); x.strokeStyle = "#ffd54a"; x.lineWidth = 3; x.strokeRect(bx, by, bs, bs); x.font = `${Math.floor(bs * .62)}px system-ui`; x.textAlign = "center"; x.textBaseline = "middle"; const ems = Object.values(KI).map(v => v[0]);
      x.fillStyle = "#fff"; x.fillText(s.roll > 0 ? ems[Math.floor(s.t * 14) % ems.length] : s.item ? KI[s.item][0] : "", bx + bs / 2, by + bs / 2 + 2); x.font = `800 ${Math.floor(W * .026)}px system-ui`; x.fillText(s.item ? "USE ▲" : "ITEM", bx + bs / 2, by + bs + 10); }
    { const cx0 = 14, cy0 = hy + W * .14, bump = 1 + Math.max(0, s.cbump) * 1.2, fs = Math.floor(W * .06 * bump); x.font = `900 ${fs}px system-ui`; x.textAlign = "left"; x.textBaseline = "middle"; x.fillStyle = s.coins >= 10 ? "#ffd54a" : "#fff"; x.strokeStyle = "#0009"; x.lineWidth = 5; const ct = `🪙 ${s.coins}${s.coins >= 10 ? " MAX" : "/10"}`; x.strokeText(ct, cx0, cy0); x.fillText(ct, cx0, cy0);
      s.fly.forEach(f => { const k = Math.min(1, f.t / .55), e = 1 - (1 - k) * (1 - k), fx = W / 2 + (cx0 + fs * .5 - W / 2) * e, fy = H * .82 + (cy0 - H * .82) * e - Math.sin(k * Math.PI) * H * .12; x.font = `${Math.floor(W * (.08 - .03 * k))}px system-ui`; x.textAlign = "center"; x.fillText("🪙", fx, fy); }); }
    s.kpops.forEach((p, i) => { x.globalAlpha = Math.min(1, p.life * 2); x.font = `900 ${Math.floor(W * .05)}px system-ui`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = "#ffd54a"; x.strokeStyle = "#0009"; x.lineWidth = 4; const yy = H * .62 - i * W * .06 - (1 - p.life) * 30; x.strokeText(p.t, W / 2, yy); x.fillText(p.t, W / 2, yy); }); x.globalAlpha = 1;
    if (s.turbo > 0) { x.fillStyle = "#ff9d2e"; x.beginPath(); x.moveTo(kx - W * .06, ky - W * .01); x.lineTo(kx, ky + W * (.02 + Math.random() * .03)); x.lineTo(kx + W * .06, ky - W * .01); x.fill(); }
    if (s.q) { const tx = s.kind === "pv" ? `🇲🇽 ${s.q.es} → phrasal verb?` : `🇲🇽 ${s.q.es} → English?`; let fs = Math.floor(W * .052); x.font = `900 ${fs}px system-ui`; while (x.measureText(tx).width > W - 30 && fs > 10) { fs--; x.font = `900 ${fs}px system-ui`; }
      const bw = Math.min(W - 10, x.measureText(tx).width + 30); x.fillStyle = "#13285fe6"; x.beginPath(); x.roundRect ? x.roundRect((W - bw) / 2, 6, bw, fs * 1.8, fs * .9) : x.rect((W - bw) / 2, 6, bw, fs * 1.8); x.fill(); x.fillStyle = "#fff"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(tx, W / 2, 6 + fs * .9); }
    const ng = s.gates.find(gt => !gt.done && gt.d > s.pos); if (ng) { const fs2 = Math.floor(W * .036), y2 = 6 + Math.floor(W * .052) * 1.8 + 6, gap = Math.max(10, W * .04), cw = (W - 24 - gap * 2) / 3; x.font = `900 ${fs2}px system-ui`; x.textBaseline = "middle"; x.textAlign = "center";
      ng.o.forEach((wd, i) => { const bx = 12 + i * (cw + gap), on = (s.px < -1.55 ? 0 : s.px > 1.55 ? 2 : 1) === i; x.fillStyle = on ? "#ffd84d" : "#ffffffd9"; x.beginPath(); x.roundRect ? x.roundRect(bx, y2, cw, fs2 * 2, 8) : x.rect(bx, y2, cw, fs2 * 2); x.fill(); x.fillStyle = "#13285f"; let f3 = fs2; while (x.measureText(["◀ ", "▲ ", "▶ "][i] + wd).width > cw - 10 && f3 > 8) { f3--; x.font = `900 ${f3}px system-ui`; } x.fillText(["◀ ", "▲ ", "▶ "][i] + wd, bx + cw / 2, y2 + fs2); x.font = `900 ${fs2}px system-ui`; });
      const dist = Math.max(0, Math.round(ng.d - s.pos - KD)); x.font = `800 ${Math.floor(W * .03)}px system-ui`; x.fillStyle = "#fff"; x.strokeStyle = "#0009"; x.lineWidth = 3; x.strokeText(`gate in ${dist} m`, W / 2, y2 + fs2 * 2 + 10); x.fillText(`gate in ${dist} m`, W / 2, y2 + fs2 * 2 + 10); }
    x.font = `900 ${Math.floor(W * .1)}px system-ui`; x.textAlign = "left"; x.textBaseline = "top"; x.fillStyle = "#fff"; x.strokeStyle = "#0009"; x.lineWidth = 5; const pl = ordinal(s.place); x.strokeText(pl, 10, hy - W * .02); x.fillText(pl, 10, hy - W * .02);
    x.font = `800 ${Math.floor(W * .035)}px system-ui`; x.textAlign = "right"; x.lineWidth = 3; const sp = `${Math.round(s.v * 2.2)} km/h${s.turbo > 0 ? " 🚀" : ""}`; x.strokeText(sp, W - 10, H - 26); x.fillText(sp, W - 10, H - 26);
    const prog = Math.min(1, s.pos / (LAP * s.laps)); x.fillStyle = "#0006"; x.fillRect(W - 18, hy, 8, H * .4); x.fillStyle = "#ffd54a"; x.fillRect(W - 18, hy + H * .4 * (1 - prog), 8, H * .4 * prog);
    if (s.flashT > 0) { s.flashT--; x.globalAlpha = .22; x.fillStyle = s.flashC; x.fillRect(0, 0, W, H); x.globalAlpha = 1; }
    if (s.zap > 0) { x.globalAlpha = Math.min(.25, s.zap * .15); x.fillStyle = "#fff36b"; x.fillRect(0, 0, W, H); x.globalAlpha = 1; }
  }
  function kartHTML() { const s = G.st, pv = s.kind === "pv";
    return `<div class="gm-top"><b>🏎️ ${pv ? "Phrasal Kart" : "Verb Kart"} · ${esc(lvLabel())}</b><span>⭐ <b id="gm-sc">${s.score}</b></span><span>🏁 Lap <b id="gm-lap">${s.lap}/${s.laps}</b></span><span>🏆 <b id="gm-pl">${ordinal(s.place)}</b></span><span>🪙 <b id="gm-coins">${s.coins}</b></span><span>🎁 <b id="gm-item">${s.item ? KI[s.item][0] : "—"}</b></span></div>
    <p class="gm-msg" id="gm-fm">${esc(flashMsg)}</p>
    <div class="gm-arc mun"><div class="gm-cvw"><canvas id="gm-cv" data-g="cv" style="touch-action:none"></canvas></div></div><div class="gm-pad run"><button type="button" data-kk="left">◀ Left</button><button type="button" data-kk="use">🎁 Use</button><button type="button" data-kk="right">Right ▶</button></div>
    <p class="gm-help">Race 6 karts for ${s.laps} laps! The ${pv ? "meaning" : "verb"} appears in Spanish — steer through the yellow gate with the right ${pv ? "<b>phrasal verb</b>" : "<b>English verb</b>"} for a 🚀 turbo. Wrong gate = you spin 🌀. 3 right in a row = ⚡ ZAP: the karts ahead slow down. Collect 🪙 to go faster (max 10). Drive through the <b>? boxes</b> to get a random power: 🚀 boost, 🛢️ oil, 💣 bomb, ⚡ lightning, 🛡️ shield, 💰 coins or ⭐ star — use it with 🎁 Use / Space / ▲. The further behind you are, the better the power! Stay on the road! ◀ ▶ / A D, or hold the left / right side of the screen. · Pasa por la puerta con la respuesta correcta para ganar turbo.</p>`; }
  const KK = { left: false, right: false };
  const isKart = () => G.game === "kart" || G.game === "pkart";
  document.addEventListener("keydown", ev => { if (!isKart() || !G.st || G.st.done) return; const k = ev.key.toLowerCase(); if (k === "arrowleft" || k === "a") { KK.left = true; ev.preventDefault(); } if (k === "arrowright" || k === "d") { KK.right = true; ev.preventDefault(); } if (k === " " || k === "arrowup" || k === "w") { kartUse(); ev.preventDefault(); } });
  document.addEventListener("keyup", ev => { const k = ev.key.toLowerCase(); if (k === "arrowleft" || k === "a") KK.left = false; if (k === "arrowright" || k === "d") KK.right = false; });
  const kTouch = ev => { const c = ev.target; if (!c || !c.getBoundingClientRect) return; const r = c.getBoundingClientRect(); const left = ev.clientX - r.left < r.width / 2; KK.left = left; KK.right = !left; };
  let KP = null;
  document.addEventListener("pointerdown", ev => { if (!isKart()) return; const b = ev.target.closest && ev.target.closest("[data-kk]"); if (b) { if (b.dataset.kk === "use") { kartUse(); ev.preventDefault(); return; } KK[b.dataset.kk] = true; KP = ev.pointerId; ev.preventDefault(); return; } if (ev.target && ev.target.id === "gm-cv") { KP = ev.pointerId; kTouch(ev); ev.preventDefault(); } });
  document.addEventListener("pointermove", ev => { if (KP === ev.pointerId && ev.target && ev.target.id === "gm-cv") kTouch(ev); });
  const kUp = ev => { if (KP === ev.pointerId) { KP = null; KK.left = KK.right = false; } };
  document.addEventListener("pointerup", kUp); document.addEventListener("pointercancel", kUp);
  window.addEventListener("blur", () => { KK.left = KK.right = false; });
  /* ---- 🪖 Word Commando: original side-scrolling run-and-gun. Shoot the robot carrying the right English word. 1–2 players ---- */
  const CK = { p1: {}, p2: {} };
  function cmdPool() {
    const src = G.live && G.live.words ? "both" : G.src; let p = [];
    if (src !== "vocab") invPool().forEach(v => p.push({ w: v.w, es: esOf(v), t: "verb" }));
    if (src !== "verbs") crossVocab().forEach(v => p.push({ w: v.w, es: esOf(v), t: "word" }));
    const seen = new Set(); return p.filter(x => { const k = x.w.toLowerCase(); if (!x.es || seen.has(k)) return false; seen.add(k); return true; });
  }
  function cmdNew() {
    if (!G.live) G.cur = { name: G.src === "verbs" ? "Verbs · Verbos" : G.src === "vocab" ? "Vocabulary · Vocabulario" : "Verbs + vocabulary", words: [] };
    G.st = { mode: G.live ? 1 : 0, pl: [], bul: [], eb: [], bots: [], crates: [], parts: [], pops: [], cam: 0, t: 0, wave: 0, right: 0, q: null, pool: cmdPool(), boss: null, next: 1, shake: 0, missed: false, msgT: 0 };
    if (G.live) cmdStart(1);
    G.st.paint = cmdPaint; G.arc = arcLoop(cmdStep, () => 33);
  }
  function cmdStart(n) { const s = G.st; s.mode = n; s.pl = [{ id: 1, x: 60, y: 260, vy: 0, face: 1, cool: 0, inv: 2, lives: 3, score: 0, rapid: 0, spread: 0, run: 0, col: "#2F6FD6", kc: CK.p1 }];
    if (n === 2) s.pl.push({ id: 2, x: 100, y: 260, vy: 0, face: 1, cool: 0, inv: 2, lives: 3, score: 0, rapid: 0, spread: 0, run: 0, col: "#D63A3A", kc: CK.p2 });
    s.next = .8; draw(); }
  function cmdQ(s) { const prev = s.q && s.q.w; const x = pickR(s.pool.filter(v => v.w !== prev)) || pickR(s.pool); const same = s.pool.filter(v => v.t === x.t && v.w !== x.w && v.es !== x.es);
    const sim = v => (v.w[0] === x.w[0] ? 2 : 0) + (Math.abs(v.w.length - x.w.length) <= 2 ? 1 : 0); const d = (s.right >= 5 ? shuf(same).sort((a, b) => sim(b) - sim(a)) : shuf(same)).slice(0, 4).map(v => v.w);
    return { w: x.w, es: x.es, t: x.t, d }; }
  const LW = () => { const c = root() && root().querySelector("#gm-cv"); return c ? c.width / (c.height / 300) : 480; };
  function cmdWave(s) {
    s.wave++; s.missed = false; s.q = cmdQ(s); const lw = LW();
    if (s.wave % 6 === 0) { const o = shuf([s.q.w, ...s.q.d.slice(0, 2)]); s.boss = { x: s.cam + lw - 70, hp: 3, t: 0, fire: 2.5, flash: 0, panels: [238, 206, 176].map((y, i) => ({ y, w: o[i] })) }; flashMsg = "⚠️ BOSS! Shoot the right panel 3 times · ¡Jefe! Dispara al panel correcto 3 veces"; s.msgT = 3; setTxt("gm-fm", esc(flashMsg)); return; }
    const n = Math.min(5, 3 + Math.floor(s.wave / 4)), words = shuf([s.q.w, ...s.q.d.slice(0, n - 1)]), sp = 22 + Math.min(40, s.wave * 2.5);
    words.forEach((w, i) => { const fly = s.wave >= 2 && Math.random() < .3, back = s.wave >= 4 && i === words.length - 1 && Math.random() < .5;
      s.bots.push({ w, ok: w === s.q.w, x: back ? s.cam - 30 - i * 10 : s.cam + lw + 30 + i * 75, y: fly ? 196 : 260, fly, vx: back ? sp * .8 : -sp, ph: Math.random() * 6, shoot: 2 + Math.random() * 3, angry: 0, kb: 0 }); });
  }
  function cmdHurt(s, p, m) { if (p.inv > 0 || p.lives <= 0) return; p.lives--; p.inv = 2; s.shake = 10; flashMsg = m; setTxt("gm-fm", esc(m)); setTxt("gm-lives", s.pl.map(q => (s.mode === 2 ? `P${q.id} ` : "") + "❤️".repeat(Math.max(0, q.lives))).join(" · "));
    for (let i = 0; i < 12; i++) s.parts.push({ x: p.x, y: p.y - 20, vx: (Math.random() - .5) * 200, vy: -Math.random() * 200, life: .6, c: "#ff6b6b" });
    if (s.pl.every(q => q.lives <= 0)) { const tot = s.pl.reduce((a, q) => a + q.score, 0); finish(tot, `${s.right} correct ✅ · wave ${s.wave}${s.mode === 2 ? ` · P1 ${s.pl[0].score} · P2 ${s.pl[1].score}` : ""}`); draw(); } }
  function boomAt(s, x, y, c, n) { for (let i = 0; i < (n || 26); i++) { const a = Math.random() * 6.3, v = 60 + Math.random() * 220; s.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, life: .5 + Math.random() * .5, c: c || (Math.random() < .5 ? "#ffd54a" : "#ff8a3d") }); } s.shake = Math.max(s.shake, 6); try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const t = AC.currentTime, len = .3, b = AC.createBuffer(1, AC.sampleRate * len, AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2); const src = AC.createBufferSource(), g = AC.createGain(); src.buffer = b; g.gain.value = .12; src.connect(g); g.connect(AC.destination); src.start(t); } catch (e) { } }
  function cmdRight(s, p, x, y) { const lbl = `${s.q.es} = ${s.q.w}`; s.right++; const pts = 100 + s.wave * 10; p.score += pts; s.pops.push({ t: `+${pts}`, x, y, life: .9 }); say(s.q.w); flashMsg = `✅ ${lbl}`; s.msgT = 2; setTxt("gm-fm", esc(flashMsg)); hit(true, lbl); setTxt("gm-sc", s.pl.map(q => q.score).join(" / ")); }
  function cmdWrong(s, p, w) { const lbl = `${s.q.es} = ${s.q.w}`; p.score = Math.max(0, p.score - 25); flashMsg = `❌ ${w} ✗ · ${lbl}`; s.msgT = 2.5; setTxt("gm-fm", esc(flashMsg)); if (!s.missed) { s.missed = true; hit(false, lbl); } setTxt("gm-sc", s.pl.map(q => q.score).join(" / ")); }
  function cmdStep() {
    const s = G.st, dt = .033; if (!s.pl.length) return; s.t += dt; if (s.shake > 0) s.shake--; if (s.msgT > 0) s.msgT -= dt; const lw = LW();
    for (const p of s.pl) { if (p.lives <= 0) continue; const k = s.mode === 2 ? p.kc : Object.assign({}, CK.p1, { l: CK.p1.l || CK.p2.l, r: CK.p1.r || CK.p2.r, j: CK.p1.j || CK.p2.j, f: CK.p1.f || CK.p2.f });
      if (p.inv > 0) p.inv -= dt; if (p.cool > 0) p.cool -= dt; if (p.rapid > 0) p.rapid -= dt; if (p.spread > 0) p.spread -= dt;
      const mv = (k.r ? 1 : 0) - (k.l ? 1 : 0); if (mv) p.face = mv; p.x += mv * 150 * dt; p.run = mv ? p.run + dt : 0;
      const lock = s.boss ? s.boss.x - 60 : 1e9; p.x = Math.max(s.cam + 12, Math.min(Math.min(lock, s.cam + lw - 16), p.x));
      const onG = p.y >= 260; if (k.j && onG) p.vy = -340; p.vy += 900 * dt; p.y += p.vy * dt; if (p.y >= 260) { p.y = 260; p.vy = 0; }
      if (k.f && p.cool <= 0) { p.cool = p.rapid > 0 ? .09 : .22; const gy = p.y - 22, bx = p.x + p.face * 18; s.bul.push({ x: bx, y: gy, vx: p.face * 520, vy: 0, o: p, life: 1 }); if (p.spread > 0) { s.bul.push({ x: bx, y: gy, vx: p.face * 500, vy: -130, o: p, life: 1 }); s.bul.push({ x: bx, y: gy, vx: p.face * 500, vy: 130, o: p, life: 1 }); } p.flash = .06;
        try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime; o.type = "sawtooth"; o.frequency.setValueAtTime(420, t); o.frequency.exponentialRampToValueAtTime(90, t + .08); g.gain.setValueAtTime(.03, t); g.gain.exponentialRampToValueAtTime(.001, t + .09); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + .1); } catch (e) { } }
      if (p.flash > 0) p.flash -= dt; }
    if (G.live && G.live.pos && s.pl[0]) { s.posT = (s.posT || 0) - dt; if (s.posT <= 0) { s.posT = 1; const p = s.pl[0]; try { G.live.pos({ x: Math.round(p.x - s.cam), y: Math.round(p.y), f: p.face, r: p.run > 0 ? 1 : 0, l: p.lives, w: s.wave, s: p.score, t: Date.now() }); } catch (e) { } } }
    const alive = s.pl.filter(p => p.lives > 0); if (!alive.length) return; const lead = Math.max(...alive.map(p => p.x));
    if (!s.boss) s.cam = Math.max(s.cam, lead - lw * .45);
    /* bullets */
    s.bul.forEach(b => { b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt; }); s.bul = s.bul.filter(b => b.life > 0 && b.x > s.cam - 20 && b.x < s.cam + lw + 20 && !b.used);
    s.eb.forEach(b => { b.x += b.vx * dt; b.y += b.vy * dt; b.vy += (b.g || 0) * dt; b.life -= dt; }); s.eb = s.eb.filter(b => b.life > 0 && b.y < 300 && !b.used);
    /* bots */
    for (const r of s.bots) { if (r.dead) continue; const tgt = alive.reduce((a, p) => Math.abs(p.x - r.x) < Math.abs(a.x - r.x) ? p : a, alive[0]);
      if (r.kb > 0) { r.kb -= dt; r.x += (r.x > tgt.x ? 1 : -1) * 160 * dt; } else { const dir = tgt.x < r.x ? -1 : 1; r.x += dir * Math.abs(r.vx) * (r.angry > 0 ? 1.6 : 1) * dt; }
      if (r.fly) r.y = 196 + Math.sin(s.t * 3 + r.ph) * 10; if (r.angry > 0) r.angry -= dt;
      r.shoot -= dt * (r.angry > 0 ? 2.5 : 1); if (r.shoot <= 0 && r.x < s.cam + lw && r.x > s.cam) { r.shoot = 2.5 + Math.random() * 2.5 - Math.min(1.5, s.wave * .08); const dx = tgt.x - r.x; s.eb.push({ x: r.x, y: r.y - 26, vx: Math.sign(dx) * 150, vy: r.fly ? 60 : 0, life: 4 }); }
      for (const b of s.bul) { if (b.used) continue; if (Math.abs(b.x - r.x) < 18 && b.y > r.y - 44 && b.y < r.y) { b.used = true;
          if (r.ok) { s.bots.forEach(o => { if (!o.dead) { o.dead = true; boomAt(s, o.x, o.y - 20); } }); cmdRight(s, b.o, r.x, r.y - 50); if (Math.random() < .35) s.crates.push({ x: r.x, y: 0, vy: 0, k: pickR(["R", "S", "H"]) }); s.next = 1.2; break; }
          else { r.angry = 3; r.kb = .15; cmdWrong(s, b.o, r.w); } } }
      for (const p of alive) if (Math.abs(p.x - r.x) < 22 && p.y > r.y - 40 && p.y - 40 < r.y) { cmdHurt(s, p, `💥 Crash! · ¡Choque! (${s.q.es} = ${s.q.w})`); r.kb = .4; if (G.st !== s || s.done) return; }
      if (r.ok && (r.x < s.cam - 60 || r.x > s.cam + lw + 260)) { r.dead = true; s.bots.forEach(o => o.dead = true); flashMsg = `⏭️ ${s.q.es} = ${s.q.w}`; setTxt("gm-fm", esc(flashMsg)); if (!s.missed) { s.missed = true; hit(false, `${s.q.es} = ${s.q.w}`); } s.next = 1; } }
    s.bots = s.bots.filter(r => !r.dead);
    /* boss */
    const B = s.boss; if (B) { B.t += dt; B.fire -= dt; if (B.flash > 0) B.flash -= dt;
      if (B.fire <= 0) { B.fire = Math.max(1.2, 2.6 - s.wave * .05); for (let i = 0; i < 3; i++) s.eb.push({ x: B.x - 40, y: 150, vx: -120 - i * 60, vy: -160, g: 420, life: 5, big: 1 }); }
      for (const b of s.bul) { if (b.used || b.x < B.x - 52) continue; const pn = B.panels.find(pp => Math.abs(b.y - pp.y) < 14); if (!pn) { if (b.x > B.x - 30) b.used = true; continue; } b.used = true;
        if (pn.w === s.q.w) { B.hp--; B.flash = .3; boomAt(s, B.x - 40, pn.y, "#ffd54a", 18); cmdRight(s, b.o, B.x - 40, pn.y - 20);
          if (B.hp <= 0) { boomAt(s, B.x, 200, null, 80); s.boss = null; b.o.score += 1000; s.pops.push({ t: "+1000 BOSS!", x: B.x - 60, y: 150, life: 1.5 }); s.pl.forEach(p => { if (p.lives > 0) p.lives++; }); setTxt("gm-lives", s.pl.map(q => (s.mode === 2 ? `P${q.id} ` : "") + "❤️".repeat(Math.max(0, q.lives))).join(" · ")); s.next = 1.5; break; }
          s.q = cmdQ(s); const o = shuf([s.q.w, ...s.q.d.slice(0, 2)]); B.panels.forEach((pp, i) => pp.w = o[i]); break; }
        else { cmdWrong(s, b.o, pn.w); B.fire = Math.min(B.fire, .2); } } }
    /* enemy bullets hit players */
    for (const b of s.eb) for (const p of alive) if (!b.used && Math.abs(b.x - p.x) < (b.big ? 16 : 10) && b.y > p.y - 40 && b.y < p.y) { b.used = true; cmdHurt(s, p, b.big ? "💥 Missile! Jump to dodge · ¡Salta para esquivar!" : "💥 Hit! Jump over the bullets · ¡Salta las balas!"); if (G.st !== s || s.done) return; }
    s.eb.forEach(b => { if (b.big && b.y >= 262) { b.used = true; boomAt(s, b.x, 258, "#ff8a3d", 10); } });
    /* crates */
    s.crates.forEach(c => { if (c.y < 252) { c.vy += 600 * dt; c.y = Math.min(252, c.y + c.vy * dt); } for (const p of alive) if (!c.got && Math.abs(p.x - c.x) < 20 && p.y > c.y - 10) { c.got = true; if (c.k === "R") p.rapid = 10; else if (c.k === "S") p.spread = 10; else { p.lives = Math.min(5, p.lives + 1); setTxt("gm-lives", s.pl.map(q => (s.mode === 2 ? `P${q.id} ` : "") + "❤️".repeat(Math.max(0, q.lives))).join(" · ")); }
      s.pops.push({ t: c.k === "R" ? "⚡ RAPID FIRE" : c.k === "S" ? "✳️ SPREAD SHOT" : "❤️ +1 LIFE", x: c.x, y: c.y - 30, life: 1.2 }); } }); s.crates = s.crates.filter(c => !c.got && c.x > s.cam - 40);
    s.parts.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 500 * dt; p.life -= dt; }); s.parts = s.parts.filter(p => p.life > 0); s.pops.forEach(p => p.life -= dt); s.pops = s.pops.filter(p => p.life > 0);
    if (!s.bots.length && !s.boss) { s.next -= dt; if (s.next <= 0) { cmdWave(s); s.next = 1; setTxt("gm-lv", s.wave); } }
  }
  function stick(x, u, o) { /* generic stick figure: o = {col, ph, air, gun, head, hat, jet, angry, t} */
    const ph = o.ph || 0, lw = Math.max(2, 3 * u); x.lineCap = "round"; x.lineJoin = "round"; x.strokeStyle = o.col; x.lineWidth = lw;
    const hipY = -16 * u, neckY = -34 * u, headY = -41 * u;
    const leg = (s2) => { const k = o.air ? .7 : Math.sin(ph) * s2; x.beginPath(); x.moveTo(0, hipY); x.lineTo(k * 7 * u, -8 * u); x.lineTo(k * 10 * u + (o.air ? -3 * u * s2 : 0), 0); x.stroke(); };
    leg(1); leg(-1);
    x.beginPath(); x.moveTo(0, hipY); x.lineTo(0, neckY); x.stroke();
    x.beginPath(); x.moveTo(0, neckY + 3 * u); x.lineTo(-7 * u, neckY + 12 * u - Math.sin(ph) * 3 * u); x.stroke();
    if (o.gun) { x.beginPath(); x.moveTo(0, neckY + 3 * u); x.lineTo(9 * u, neckY + 10 * u); x.lineTo(14 * u, neckY + 10 * u); x.stroke(); x.fillStyle = "#333"; x.fillRect(8 * u, neckY + 7 * u, 16 * u, 4 * u); x.fillRect(11 * u, neckY + 10 * u, 3 * u, 4 * u); }
    else { x.beginPath(); x.moveTo(0, neckY + 3 * u); x.lineTo(8 * u, neckY - 6 * u); x.stroke(); }
    x.fillStyle = o.head || "#fff"; x.beginPath(); x.arc(0, headY, 7 * u, 0, 7); x.fill(); x.stroke();
    x.fillStyle = o.col; x.beginPath(); x.arc(3 * u, headY - 1 * u, 1.3 * u, 0, 7); x.fill();
    if (o.angry) { x.beginPath(); x.moveTo(0, headY - 4 * u); x.lineTo(5 * u, headY - 2.5 * u); x.stroke(); }
    if (o.hat) { x.fillStyle = o.hat; x.beginPath(); x.arc(0, headY - 1 * u, 8 * u, Math.PI, 2 * Math.PI); x.fill(); x.fillRect(-8 * u, headY - 2 * u, 17 * u, 2.5 * u); }
    if (o.band) { x.fillStyle = o.band; x.fillRect(-7 * u, headY - 3 * u, 14 * u, 2.5 * u); x.fillRect(-11 * u, headY - 3 * u + Math.sin((o.t || 0) * 10) * u, 5 * u, 2 * u); }
    if (o.jet) { x.fillStyle = "#666"; x.fillRect(-7 * u, neckY + 2 * u, 5 * u, 12 * u); x.fillStyle = Math.random() < .5 ? "#ff9d2e" : "#ffd54a"; x.beginPath(); x.moveTo(-7 * u, hipY + 2 * u); x.lineTo(-4.5 * u, hipY + 10 * u + Math.random() * 4 * u); x.lineTo(-2 * u, hipY + 2 * u); x.fill(); }
  }
  function drawSoldier(x, X, Y, s, p, t) { const u = s; x.save(); x.translate(X, Y); x.scale(p.face, 1); if (p.inv > 0 && Math.floor(p.inv * 12) % 2) x.globalAlpha = .4;
    stick(x, u, { col: "#1b1b1b", ph: p.run * 16, air: p.y < 260, gun: true, head: "#fff", hat: p.col, band: "#ff7a1a", t });
    if (p.flash > 0) { x.fillStyle = "#ffe066"; x.beginPath(); x.moveTo(24 * u, -26 * u); x.lineTo(33 * u, -22 * u); x.lineTo(24 * u, -18 * u); x.fill(); }
    x.restore(); x.globalAlpha = 1; }
  function drawBot(x, X, Y, u, r, t) { x.save(); x.translate(X, Y); x.scale(-1, 1); const red = r.angry > 0;
    stick(x, u, { col: red ? "#c0392b" : "#4a4f5c", ph: t * 10 + r.ph, air: r.fly, gun: true, head: red ? "#ffd9d4" : "#e9edf2", hat: red ? "#7b1f16" : "#2b3038", jet: r.fly, angry: red, t });
    x.restore();
    let fs = Math.max(9, 12 * u); x.font = `900 ${fs}px system-ui`; const tw = x.measureText(r.w).width + 10 * u, sy = Y - 60 * u; x.fillStyle = red ? "#ffd9d4" : "#fff"; x.strokeStyle = red ? "#c0392b" : "#13285f"; x.lineWidth = 2; x.beginPath(); x.roundRect ? x.roundRect(X - tw / 2, sy - 9 * u, tw, 18 * u, 5 * u) : x.rect(X - tw / 2, sy - 9 * u, tw, 18 * u); x.fill(); x.stroke(); x.fillStyle = "#13285f"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(r.w, X, sy + 1); }
  function cmdPaint(cv) {
    const s = G.st, r = root(), [W, H] = arcDims(900, .62, 220);
    const x = fitCv(cv, W, H), u = H / 300, lw = W / u, cam = s.cam, sh = s.shake > 0 ? (Math.random() - .5) * s.shake : 0, X = wx => (wx - cam) * u + sh;
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#ffb36b"); g.addColorStop(.55, "#ffe0a8"); g.addColorStop(1, "#f6d08a"); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.fillStyle = "#fff3"; x.beginPath(); x.arc(W * .8, H * .2, H * .09, 0, 7); x.fill();
    const layer = (f, col, hgt, seed) => { x.fillStyle = col; x.beginPath(); x.moveTo(0, H); for (let i = -1; i <= 14; i++) { const wx0 = i * 80 - ((cam * f) % 80), hh = hgt + 30 * Math.abs(Math.sin((i + Math.floor(cam * f / 80)) * seed)); x.lineTo(wx0 * u, (300 - 40 - hh) * u); x.lineTo((wx0 + 40) * u, (300 - 40 - hh - 10) * u); } x.lineTo(W, H); x.fill(); };
    layer(.15, "#d9a36a", 60, 1.7); layer(.35, "#b97f4b", 35, 2.3);
    for (let i = -1; i < 12; i++) { const wx0 = i * 120 - ((cam * .6) % 120); x.fillStyle = "#8a6a4a"; x.fillRect(wx0 * u, 150 * u, 50 * u, 110 * u); x.fillStyle = "#6e5236"; for (let k = 0; k < 4; k++) x.fillRect((wx0 + 8 + (k % 2) * 22) * u, (165 + Math.floor(k / 2) * 30) * u, 12 * u, 14 * u); }
    x.fillStyle = "#c79a5a"; x.fillRect(0, 260 * u, W, H - 260 * u); x.fillStyle = "#a9793f"; for (let i = 0; i < 40; i++) { const wx0 = i * 30 - (cam % 30); x.fillRect(wx0 * u, 262 * u, 14 * u, 3 * u); }
    s.crates.forEach(c => { const cx = X(c.x), cy = c.y * u; x.fillStyle = "#8b5a2b"; x.fillRect(cx - 10 * u, cy - 10 * u, 20 * u, 20 * u); x.strokeStyle = "#5c3a1a"; x.lineWidth = 2; x.strokeRect(cx - 10 * u, cy - 10 * u, 20 * u, 20 * u); x.fillStyle = "#ffd54a"; x.font = `900 ${12 * u}px system-ui`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(c.k === "H" ? "♥" : c.k, cx, cy + u); });
    const B = s.boss; if (B) { const bx = X(B.x); x.fillStyle = B.flash > 0 ? "#fff" : "#55606e"; x.fillRect(bx - 50 * u, 140 * u, 100 * u, 120 * u); x.fillStyle = "#3a414c"; x.fillRect(bx - 60 * u, 240 * u, 120 * u, 22 * u); for (let i = 0; i < 5; i++) { x.fillStyle = "#222"; x.beginPath(); x.arc(bx + (-48 + i * 24) * u, 262 * u, 9 * u, 0, 7); x.fill(); }
      x.fillStyle = "#2b3038"; x.fillRect(bx - 20 * u, 110 * u, 40 * u, 32 * u); x.fillStyle = "#ff4040"; x.fillRect(bx - 12 * u, 120 * u, 24 * u, 6 * u); x.fillStyle = "#3a414c"; x.fillRect(bx - 75 * u, 146 * u, 40 * u, 8 * u);
      B.panels.forEach(pp => { const tw = Math.max(54, pp.w.length * 8 + 14); x.fillStyle = "#ffd84d"; x.strokeStyle = "#a06f00"; x.lineWidth = 2; x.fillRect(bx - 50 * u - tw * u, (pp.y - 12) * u, tw * u, 24 * u); x.strokeRect(bx - 50 * u - tw * u, (pp.y - 12) * u, tw * u, 24 * u); x.fillStyle = "#13285f"; x.font = `900 ${11 * u}px system-ui`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(pp.w, bx - 50 * u - tw * u / 2, pp.y * u + u); });
      x.fillStyle = "#0008"; x.fillRect(bx - 50 * u, 128 * u, 100 * u, 7 * u); x.fillStyle = "#ff4040"; x.fillRect(bx - 50 * u, 128 * u, 100 * u * B.hp / 3, 7 * u); }
    s.bots.forEach(rb => drawBot(x, X(rb.x), rb.y * u, u, rb, s.t));
    if (G.live && G.peers && G.peers.length) { G.gh = G.gh || {}; const now2 = Date.now(), PC = ["#8e44ad", "#16a085", "#d35400", "#2c3e50", "#c0392b", "#27ae60", "#2980b9", "#f39c12"];
      G.peers.forEach((pr, i) => { const c = pr.cx; if (!c || now2 - c.t > 12000 || c.l <= 0) return; const gh = G.gh[pr.id] || (G.gh[pr.id] = { x: c.x, y: c.y }); gh.x += (Math.max(10, Math.min(lw - 10, c.x + 22 + (i % 4) * 16)) - gh.x) * .08; gh.y += (c.y - gh.y) * .2;
        const col = PC[i % PC.length]; x.globalAlpha = .75; drawSoldier(x, gh.x * u, gh.y * u, u * .9, { face: c.f || 1, run: c.r ? s.t : 0, y: gh.y, inv: 0, flash: 0, col }, s.t + i); x.globalAlpha = 1;
        x.font = `800 ${9 * u}px system-ui`; x.textAlign = "center"; x.textBaseline = "bottom"; x.fillStyle = col; x.strokeStyle = "#fff"; x.lineWidth = 3; const nm = `${pr.ch || ""}${pr.name}`.slice(0, 14); x.strokeText(nm, gh.x * u, (gh.y - 54) * u); x.fillText(nm, gh.x * u, (gh.y - 54) * u); }); }
    s.pl.forEach(p => { if (p.lives > 0) { drawSoldier(x, X(p.x), p.y * u, u, p, s.t); if (s.mode === 2) { x.fillStyle = p.col; x.font = `900 ${10 * u}px system-ui`; x.textAlign = "center"; x.fillText("P" + p.id, X(p.x), (p.y - 58) * u); } } });
    x.fillStyle = "#ffe066"; s.bul.forEach(b => x.fillRect(X(b.x) - 4 * u, b.y * u - 1.5 * u, 8 * u, 3 * u));
    s.eb.forEach(b => { x.fillStyle = b.big ? "#ff5a1f" : "#ff3b3b"; x.beginPath(); x.arc(X(b.x), b.y * u, (b.big ? 6 : 3.5) * u, 0, 7); x.fill(); });
    s.parts.forEach(p => { x.globalAlpha = Math.max(0, p.life * 1.6); x.fillStyle = p.c; x.fillRect(X(p.x) - 2 * u, p.y * u - 2 * u, 4 * u, 4 * u); }); x.globalAlpha = 1;
    s.pops.forEach(p => { x.globalAlpha = Math.min(1, p.life * 2); x.font = `900 ${14 * u}px system-ui`; x.textAlign = "center"; x.fillStyle = "#ffd54a"; x.strokeStyle = "#000a"; x.lineWidth = 3; const yy = (p.y - (1.2 - p.life) * 30) * u; x.strokeText(p.t, X(p.x), yy); x.fillText(p.t, X(p.x), yy); }); x.globalAlpha = 1;
    if (s.q) { const tx = `🇲🇽 ${s.q.es} → ${s.q.t === "verb" ? "English verb?" : "English?"}`; let fs = Math.floor(16 * u); x.font = `900 ${fs}px system-ui`; while (x.measureText(tx).width > W - 30 && fs > 10) { fs--; x.font = `900 ${fs}px system-ui`; }
      const bw = Math.min(W - 10, x.measureText(tx).width + 30); x.fillStyle = "#13285fe6"; x.beginPath(); x.roundRect ? x.roundRect((W - bw) / 2, 6, bw, fs * 1.8, fs * .9) : x.rect((W - bw) / 2, 6, bw, fs * 1.8); x.fill(); x.fillStyle = "#fff"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(tx, W / 2, 6 + fs * .9); }
    s.pl.forEach((p, i) => { const tags = [p.rapid > 0 ? "⚡" + Math.ceil(p.rapid) : "", p.spread > 0 ? "✳️" + Math.ceil(p.spread) : ""].filter(Boolean).join(" "); if (tags) { x.font = `800 ${11 * u}px system-ui`; x.textAlign = i ? "right" : "left"; x.fillStyle = "#13285f"; x.fillText((s.mode === 2 ? "P" + p.id + " " : "") + tags, i ? W - 8 : 8, H - 10); } });
    if (G.live && G.team && G.team.goal) { const tm = G.team, k = Math.min(1, tm.done / tm.goal), bw = Math.min(W * .6, 320 * u), bx = (W - bw) / 2, by = 6 + Math.floor(16 * u) * 1.8 + 6;
      x.fillStyle = "#13285fcc"; x.fillRect(bx, by, bw, 16 * u); x.fillStyle = k >= 1 ? "#ffd54a" : "#3DC46B"; x.fillRect(bx + 2, by + 2, (bw - 4) * k, 16 * u - 4); x.fillStyle = "#fff"; x.font = `800 ${10 * u}px system-ui`; x.textAlign = "center"; x.textBaseline = "middle";
      x.fillText(k >= 1 ? `🏆 Class mission complete! · ¡Misión cumplida! (${tm.done})` : `🤝 Class mission · Misión de la clase: ${tm.done}/${tm.goal} · 👥 ${tm.n}`, W / 2, by + 8 * u + 1); }
    if (!s.pl.length) { x.fillStyle = "#0009"; x.fillRect(0, 0, W, H); x.fillStyle = "#fff"; x.font = `900 ${22 * u}px system-ui`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("🪖 WORD COMMANDO", W / 2, H * .3); x.font = `700 ${11 * u}px system-ui`; x.fillText("Choose 1 or 2 players below · Elige 1 o 2 jugadores abajo", W / 2, H * .45); }
  }
  function cmdHTML() { const s = G.st; const touch = matchMedia("(pointer:coarse)").matches;
    const pick = !s.pl.length ? `<div class="gm-row" style="justify-content:center;margin:8px 0"><button type="button" class="gm-btn" data-cm="1">🪖 1 Player · 1 jugador</button>${touch ? "" : `<button type="button" class="gm-btn g" data-cm="2">👥 2 Players (same computer) · 2 jugadores</button>`}</div>` : "";
    return `<div class="gm-top"><b>🪖 Word Commando · ${esc(lvLabel())}</b><span>⭐ <b id="gm-sc">${s.pl.map(q => q.score).join(" / ") || 0}</b></span><span id="gm-lives">${s.pl.map(q => (s.mode === 2 ? `P${q.id} ` : "") + "❤️".repeat(Math.max(0, q.lives))).join(" · ")}</span><span>Wave <b id="gm-lv">${s.wave}</b></span></div>
    <p class="gm-msg" id="gm-fm">${esc(flashMsg)}</p>${pick}
    <div class="gm-arc"><div class="gm-cvw"><canvas id="gm-cv" data-g="cv" style="touch-action:none"></canvas></div></div>
    <div class="gm-pad run cmd"><button type="button" data-ck="l">◀</button><button type="button" data-ck="r">▶</button><button type="button" data-ck="j">⤒ Jump</button><button type="button" data-ck="f">🔫 Fire</button></div>
    <p class="gm-help">The word appears in Spanish at the top. <b>Shoot the enemy carrying the English word</b> — the whole wave goes down! Shooting a wrong enemy makes it angry 😡 (faster, shoots more). Jump over bullets and missiles, jump to reach the jetpack enemies. Every 6th wave a <b>BOSS</b>: hit the right panel 3 times (jump for the high panels). Crates: ⚡ rapid fire · ✳️ spread shot · ♥ +1 life.<br><b>1 player:</b> ◀ ▶ / A D move · ▲ / W jump · Space / F fire. <b>2 players:</b> P1 = A D W + F · P2 = ← → ↑ + L. · Dispara al enemigo que lleva la palabra correcta en inglés.</p>`; }
  const isCmd = () => G.game === "cmd" || G.game === "myth" || G.game === "zip" || G.game === "mz";
  const CKM = { s: ["p1", "dn"], arrowdown: ["p2", "dn"], e: ["p1", "x"], o: ["p2", "x"], a: ["p1", "l"], d: ["p1", "r"], w: ["p1", "j"], f: ["p1", "f"], " ": ["p1", "f"], arrowleft: ["p2", "l"], arrowright: ["p2", "r"], arrowup: ["p2", "j"], l: ["p2", "f"], enter: ["p2", "f"], k: ["p1", "j"], j: ["p1", "f"] };
  const ckSet = (ev, v) => { if (!isCmd() || !G.st || G.st.done) return; const t = ev.target; if (t && /INPUT|TEXTAREA|SELECT/.test(t.tagName)) return; const m = CKM[ev.key.toLowerCase()]; if (!m) return; CK[m[0]][m[1]] = v; ev.preventDefault(); };
  document.addEventListener("keydown", ev => ckSet(ev, true)); document.addEventListener("keyup", ev => ckSet(ev, false));
  document.addEventListener("pointerdown", ev => { if (!isCmd()) return; const b = ev.target.closest && ev.target.closest("[data-ck]"); if (b) { CK.p1[b.dataset.ck] = true; b.setPointerCapture && b.setPointerCapture(ev.pointerId); b.dataset.pid = ev.pointerId; ev.preventDefault(); } });
  const ckUp = ev => { document.querySelectorAll("[data-ck]").forEach(b => { if (b.dataset.pid == ev.pointerId) { CK.p1[b.dataset.ck] = false; b.dataset.pid = ""; } }); };
  document.addEventListener("pointerup", ckUp); document.addEventListener("pointercancel", ckUp);
  window.addEventListener("blur", () => { CK.p1 = {}; CK.p2 = {}; if (G.st && G.st.pl) G.st.pl.forEach((p, i) => p.kc = i ? CK.p2 : CK.p1); });
  document.addEventListener("click", ev => { const b = ev.target.closest && ev.target.closest("[data-cm]"); if (!b || !isCmd() || !G.st) return; cmdStart(+b.dataset.cm); });
  /* ---- ⚔️ Myth Warrior: original stick-figure hack-and-slash. Strike the enemy whose shield has the right English word ---- */
  function mythNew() {
    if (!G.live) G.cur = { name: G.src === "verbs" ? "Verbs · Verbos" : G.src === "vocab" ? "Vocabulary · Vocabulario" : "Verbs + vocabulary", words: [] };
    G.st = { myth: true, mode: G.live ? 1 : 0, pl: [], bul: [], eb: [], bots: [], crates: [], parts: [], pops: [], cam: 0, t: 0, wave: 0, right: 0, q: null, pool: cmdPool(), boss: null, next: 1, shake: 0, missed: false, msgT: 0, slashes: [] };
    if (G.live) cmdStart(1);
    G.st.paint = mythPaint; G.arc = arcLoop(mythStep, () => 33);
  }
  function mythWave(s) {
    s.wave++; s.missed = false; s.q = cmdQ(s); const lw = LW();
    if (s.wave % 5 === 0) { const o = shuf([s.q.w, ...s.q.d.slice(0, 2)]); s.boss = { x: s.cam + lw - 80, hp: 3, t: 0, fire: 2.2, flash: 0, stomp: 0, gems: [232, 200, 168].map((y, i) => ({ y, w: o[i] })) }; flashMsg = "⚠️ CYCLOPS! Strike the gem with the right word 3 times · ¡Golpea la gema correcta 3 veces!"; s.msgT = 3; setTxt("gm-fm", esc(flashMsg)); return; }
    const n = Math.min(5, 3 + Math.floor(s.wave / 3)), words = shuf([s.q.w, ...s.q.d.slice(0, n - 1)]), sp = 30 + Math.min(45, s.wave * 3);
    words.forEach((w, i) => { const harpy = s.wave >= 2 && Math.random() < .28, archer = !harpy && s.wave >= 3 && Math.random() < .25, left = s.wave >= 3 && i % 2 === 1;
      s.bots.push({ w, ok: w === s.q.w, x: left ? s.cam - 30 - i * 40 : s.cam + lw + 30 + i * 70, y: harpy ? 200 : 260, fly: harpy, archer, vx: sp, ph: Math.random() * 6, atk: 0, cd: 1 + Math.random() * 2, angry: 0, kb: 0, block: 0 }); });
  }
  function mythAttack(s, p) { if (p.cool > 0) return; p.combo = p.comboT > 0 ? (p.combo % 3) + 1 : 1; p.comboT = .6; p.cool = p.combo === 3 ? .42 : .22; p.swing = .2;
    const reach = (p.blaze > 0 ? 62 : 44) + (p.rage > 0 ? 18 : 0); s.slashes.push({ x: p.x + p.face * reach / 2, y: p.y - 24, w: reach, f: p.face, o: p, life: .12, done: false, big: p.combo === 3 });
    try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const t = AC.currentTime, len = .12, b = AC.createBuffer(1, AC.sampleRate * len, AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(i / d.length * Math.PI) * .6; const src = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); f.type = "bandpass"; f.frequency.value = 2200 + p.combo * 600; src.buffer = b; g.gain.value = .25; src.connect(f); f.connect(g); g.connect(AC.destination); src.start(t); } catch (e) { } }
  function clang() { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const t = AC.currentTime; [880, 1320].forEach(fq => { const o = AC.createOscillator(), g = AC.createGain(); o.type = "triangle"; o.frequency.value = fq; g.gain.setValueAtTime(.06, t); g.gain.exponentialRampToValueAtTime(.001, t + .25); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + .26); }); } catch (e) { } }
  function mythStep() {
    const s = G.st, dt = .033; if (!s.pl.length) return; s.t += dt; if (s.shake > 0) s.shake--; if (s.msgT > 0) s.msgT -= dt; const lw = LW();
    for (const p of s.pl) { if (p.lives <= 0) continue; const k = s.mode === 2 ? p.kc : Object.assign({}, CK.p1, { l: CK.p1.l || CK.p2.l, r: CK.p1.r || CK.p2.r, j: CK.p1.j || CK.p2.j, f: CK.p1.f || CK.p2.f, x: CK.p1.x || CK.p2.x });
      p.combo = p.combo || 0; p.rageM = p.rageM || 0; ["inv", "cool", "comboT", "swing", "blaze", "rage", "haste"].forEach(f => { if (p[f] > 0) p[f] -= dt; });
      const mv = (k.r ? 1 : 0) - (k.l ? 1 : 0); if (mv) p.face = mv; p.x += mv * (p.haste > 0 || p.rage > 0 ? 210 : 150) * dt; p.run = mv ? p.run + dt : 0;
      const lock = s.boss ? s.boss.x - 70 : 1e9; p.x = Math.max(s.cam + 12, Math.min(Math.min(lock, s.cam + lw - 16), p.x));
      if (k.j && p.y >= 260) p.vy = -360; p.vy += 950 * dt; p.y += p.vy * dt; if (p.y >= 260) { p.y = 260; p.vy = 0; }
      if (k.f) mythAttack(s, p);
      if (k.x && p.rageM >= 100) { p.rageM = 0; p.rage = 7; p.inv = 7; s.shake = 14; s.pops.push({ t: "⚡ HERO FURY!", x: p.x, y: p.y - 70, life: 1.5 }); for (let i = 0; i < 40; i++) s.parts.push({ x: p.x, y: p.y - 20, vx: (Math.random() - .5) * 400, vy: -Math.random() * 300, life: .8, c: "#7fd3ff" }); setTxt("gm-rage", "0%"); } }
    if (G.live && G.live.pos && s.pl[0]) { s.posT = (s.posT || 0) - dt; if (s.posT <= 0) { s.posT = 1; const p = s.pl[0]; try { G.live.pos({ x: Math.round(p.x - s.cam), y: Math.round(p.y), f: p.face, r: p.run > 0 ? 1 : 0, l: p.lives, w: s.wave, s: p.score, t: Date.now() }); } catch (e) { } } }
    const alive = s.pl.filter(p => p.lives > 0); if (!alive.length) return; const lead = Math.max(...alive.map(p => p.x));
    if (!s.boss) s.cam = Math.max(s.cam, lead - lw * .45);
    s.slashes.forEach(sl => sl.life -= dt); s.slashes = s.slashes.filter(sl => sl.life > 0);
    s.eb.forEach(b => { b.x += b.vx * dt; b.y += b.vy * dt; b.vy += (b.g || 0) * dt; b.life -= dt; }); s.eb = s.eb.filter(b => b.life > 0 && b.y < 300 && !b.used);
    const hitBy = (sl, x, y, w, h) => Math.abs(sl.x - x) < sl.w / 2 + w / 2 && Math.abs(sl.y - y) < 26 + h / 2;
    for (const r of s.bots) { if (r.dead) continue; const tgt = alive.reduce((a, p) => Math.abs(p.x - r.x) < Math.abs(a.x - r.x) ? p : a, alive[0]), dx = tgt.x - r.x, dist = Math.abs(dx);
      if (r.angry > 0) r.angry -= dt; if (r.block > 0) r.block -= dt; r.face = dx > 0 ? 1 : -1;
      if (r.kb > 0) { r.kb -= dt; r.x -= r.face * 180 * dt; }
      else if (r.archer) { if (dist > 170) r.x += r.face * r.vx * dt; else if (dist < 120) r.x -= r.face * r.vx * .6 * dt; r.cd -= dt * (r.angry > 0 ? 2 : 1); if (r.cd <= 0 && r.x > s.cam && r.x < s.cam + lw) { r.cd = 2.6 - Math.min(1.2, s.wave * .06); s.eb.push({ x: r.x + r.face * 10, y: r.y - 26, vx: r.face * 230, vy: -40, g: 60, life: 4, arrow: 1 }); } }
      else { if (r.atk > 0) { r.atk -= dt; if (r.atk <= 0) { if (dist < 40 && Math.abs(tgt.y - r.y) < 40) { mythHurt(s, tgt, `🗡️ Hit by ${r.w}! · ¡Te golpeó! (${s.q.es} = ${s.q.w})`); if (G.st !== s || s.done) return; } r.cd = 1.2 + Math.random(); } }
        else if (dist > 30) r.x += r.face * r.vx * (r.angry > 0 ? 1.6 : 1) * dt; else { r.cd -= dt * (r.angry > 0 ? 2 : 1); if (r.cd <= 0) r.atk = .45; } }
      if (r.fly) r.y = 200 + Math.sin(s.t * 3 + r.ph) * 14;
      for (const sl of s.slashes) { if (sl.done) continue; if (hitBy(sl, r.x, r.y - 22, 18, 44)) { sl.done = true; const p = sl.o;
          if (r.ok || p.rage > 0 && r.ok) { s.bots.forEach(o => { if (!o.dead) { o.dead = true; boomAt(s, o.x, o.y - 20, o === r ? "#ffd54a" : "#cfd6df", 20); } }); cmdRight(s, p, r.x, r.y - 60); p.rageM = Math.min(100, (p.rageM || 0) + 34); setTxt("gm-rage", Math.round(p.rageM) + "%"); if (Math.random() < .35) s.crates.push({ x: r.x, y: 0, vy: 0, k: pickR(["F", "S", "H"]) }); s.next = 1.2; break; }
          else { r.block = .3; r.kb = .12; r.angry = 3; clang(); s.parts.push({ x: r.x - r.face * 8, y: r.y - 24, vx: 0, vy: -60, life: .3, c: "#fff" }); cmdWrong(s, p, r.w); } } }
      for (const p of alive) if (r.fly && Math.abs(p.x - r.x) < 18 && Math.abs((p.y - 30) - r.y) < 20) { mythHurt(s, p, `🦅 Harpy! · ¡Arpía! (${s.q.es} = ${s.q.w})`); r.kb = .4; if (G.st !== s || s.done) return; }
      if (r.ok && (r.x < s.cam - 80 || r.x > s.cam + lw + 300)) { r.dead = true; s.bots.forEach(o => o.dead = true); s.next = 1; } }
    s.bots = s.bots.filter(r => !r.dead);
    const B = s.boss; if (B) { B.t += dt; B.fire -= dt; if (B.flash > 0) B.flash -= dt; if (B.stomp > 0) B.stomp -= dt;
      if (B.fire <= 0) { B.fire = Math.max(1.4, 2.6 - s.wave * .05); if (Math.random() < .5) s.eb.push({ x: B.x - 50, y: 120, vx: -150 - Math.random() * 80, vy: -200, g: 480, life: 5, big: 1 }); else { B.stomp = .5; s.shake = 12; s.eb.push({ x: B.x - 60, y: 255, vx: -260, vy: 0, life: 3, wave: 1 }); } }
      for (const sl of s.slashes) { if (sl.done) continue; const gm = B.gems.find(g2 => Math.abs(sl.y - g2.y) < 20 && Math.abs(sl.x - (B.x - 58)) < sl.w / 2 + 14); if (!gm) continue; sl.done = true;
        if (gm.w === s.q.w) { B.hp--; B.flash = .3; boomAt(s, B.x - 58, gm.y, "#ffd54a", 18); cmdRight(s, sl.o, B.x - 60, gm.y - 20); sl.o.rageM = Math.min(100, (sl.o.rageM || 0) + 34);
          if (B.hp <= 0) { boomAt(s, B.x, 190, null, 90); s.boss = null; sl.o.score += 1000; s.pops.push({ t: "+1000 CYCLOPS DOWN!", x: B.x - 60, y: 140, life: 1.6 }); s.pl.forEach(p => { if (p.lives > 0) p.lives++; }); setTxt("gm-lives", s.pl.map(q => (s.mode === 2 ? `P${q.id} ` : "") + "❤️".repeat(Math.max(0, q.lives))).join(" · ")); s.next = 1.5; break; }
          s.q = cmdQ(s); const o = shuf([s.q.w, ...s.q.d.slice(0, 2)]); B.gems.forEach((g2, i) => g2.w = o[i]); break; }
        else { clang(); cmdWrong(s, sl.o, gm.w); B.fire = Math.min(B.fire, .25); } } }
    for (const b of s.eb) for (const p of alive) { if (b.used) continue; if (b.wave ? (Math.abs(b.x - p.x) < 14 && p.y > 245) : (Math.abs(b.x - p.x) < (b.big ? 18 : 10) && b.y > p.y - 44 && b.y < p.y)) { b.used = true; mythHurt(s, p, b.big ? "🪨 Boulder! Jump away · ¡Salta!" : b.wave ? "💥 Shock wave! Jump! · ¡Salta la onda!" : "🏹 Arrow! Jump or strike first · ¡Flecha!"); if (G.st !== s || s.done) return; } }
    s.eb.forEach(b => { if (b.big && b.y >= 262) { b.used = true; boomAt(s, b.x, 258, "#a88", 10); } });
    s.crates.forEach(c => { if (c.y < 252) { c.vy += 600 * dt; c.y = Math.min(252, c.y + c.vy * dt); } for (const p of alive) if (!c.got && Math.abs(p.x - c.x) < 20 && p.y > c.y - 10) { c.got = true; if (c.k === "F") p.blaze = 10; else if (c.k === "S") p.haste = 10; else { p.lives = Math.min(5, p.lives + 1); setTxt("gm-lives", s.pl.map(q => (s.mode === 2 ? `P${q.id} ` : "") + "❤️".repeat(Math.max(0, q.lives))).join(" · ")); }
      s.pops.push({ t: c.k === "F" ? "🔥 FIRE BLADE" : c.k === "S" ? "🪽 WINGED SANDALS" : "❤️ +1 LIFE", x: c.x, y: c.y - 30, life: 1.2 }); } }); s.crates = s.crates.filter(c => !c.got && c.x > s.cam - 40);
    s.parts.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 500 * dt; p.life -= dt; }); s.parts = s.parts.filter(p => p.life > 0); s.pops.forEach(p => p.life -= dt); s.pops = s.pops.filter(p => p.life > 0);
    if (!s.bots.length && !s.boss) { s.next -= dt; if (s.next <= 0) { mythWave(s); s.next = 1; setTxt("gm-lv", s.wave); } }
  }
  function mythHurt(s, p, m) { if (p.rage > 0) return; cmdHurt(s, p, m); }
  function drawWarrior(x, X, Y, u, p, t, ghost) { x.save(); x.translate(X, Y); x.scale(p.face || 1, 1); if (!ghost && p.inv > 0 && p.rage <= 0 && Math.floor(p.inv * 12) % 2) x.globalAlpha = .4;
    const air = p.y < 260, ph = p.run > 0 ? p.run * 14 : 0, col = "#1b1b1b"; x.lineCap = "round"; x.lineJoin = "round"; x.strokeStyle = col; x.lineWidth = Math.max(2, 3 * u);
    if (p.rage > 0) { x.shadowColor = "#7fd3ff"; x.shadowBlur = 14; }
    const leg = s2 => { const k = air ? .7 : Math.sin(ph) * s2; x.beginPath(); x.moveTo(0, -16 * u); x.lineTo(k * 7 * u, -8 * u); x.lineTo(k * 10 * u, 0); x.stroke(); }; leg(1); leg(-1);
    x.beginPath(); x.moveTo(0, -16 * u); x.lineTo(0, -34 * u); x.stroke();
    x.fillStyle = p.col || "#8b1d1d"; x.beginPath(); x.moveTo(-1 * u, -33 * u); x.lineTo(-12 * u - Math.sin(t * 6) * 2 * u, -14 * u); x.lineTo(-3 * u, -16 * u); x.fill();
    x.fillStyle = "#b07a2a"; x.beginPath(); x.ellipse(-6 * u, -24 * u, 6 * u, 9 * u, 0, 0, 7); x.fill(); x.strokeStyle = "#6b4a14"; x.lineWidth = Math.max(1, 1.5 * u); x.stroke(); x.strokeStyle = col; x.lineWidth = Math.max(2, 3 * u);
    const sw = p.swing > 0 ? (1 - p.swing / .2) : 0, ang = p.swing > 0 ? -1.6 + sw * 2.6 : .4;
    x.save(); x.translate(0, -30 * u); x.rotate(ang); x.beginPath(); x.moveTo(0, 0); x.lineTo(11 * u, 0); x.stroke(); x.strokeStyle = p.blaze > 0 ? "#ff8a3d" : "#d9dee6"; x.lineWidth = Math.max(2, 3.2 * u); x.beginPath(); x.moveTo(12 * u, 0); x.lineTo((p.blaze > 0 ? 34 : 28) * u, 0); x.stroke(); x.strokeStyle = "#6b4a14"; x.beginPath(); x.moveTo(11 * u, -3 * u); x.lineTo(11 * u, 3 * u); x.stroke(); x.restore();
    x.fillStyle = "#fff"; x.beginPath(); x.arc(0, -41 * u, 7 * u, 0, 7); x.fill(); x.stroke();
    x.fillStyle = "#c9a227"; x.beginPath(); x.arc(0, -42 * u, 8 * u, Math.PI * 1.05, Math.PI * 1.95); x.fill(); x.fillRect(-8 * u, -43 * u, 3 * u, 8 * u);
    x.fillStyle = p.col || "#8b1d1d"; x.beginPath(); x.ellipse(-1 * u, -51 * u, 9 * u, 3.5 * u, -.2, 0, 7); x.fill();
    x.restore(); x.shadowBlur = 0; x.globalAlpha = 1; }
  function drawFoe(x, X, Y, u, r, t) { x.save(); x.translate(X, Y); x.scale(r.face || -1, 1); const red = r.angry > 0, bone = red ? "#ffb3a7" : "#e8e2d0", ln = red ? "#c0392b" : "#555"; x.lineCap = "round"; x.strokeStyle = ln; x.lineWidth = Math.max(2, 2.6 * u);
    if (r.fly) { const fl = Math.sin(t * 18 + r.ph) * 10 * u; x.fillStyle = red ? "#c0392b" : "#6d5a8a"; [-1, 1].forEach(sd => { x.beginPath(); x.moveTo(0, -26 * u); x.lineTo(sd * 22 * u, -34 * u - fl); x.lineTo(sd * 14 * u, -20 * u); x.fill(); }); x.fillStyle = bone; x.beginPath(); x.arc(0, -30 * u, 6 * u, 0, 7); x.fill(); x.stroke(); x.beginPath(); x.moveTo(0, -24 * u); x.lineTo(0, -12 * u); x.stroke(); x.beginPath(); x.moveTo(0, -12 * u); x.lineTo(-4 * u, -4 * u); x.moveTo(0, -12 * u); x.lineTo(4 * u, -4 * u); x.stroke(); }
    else { const ph = Math.sin(t * 9 + r.ph); [1, -1].forEach(sd => { x.beginPath(); x.moveTo(0, -16 * u); x.lineTo(sd * ph * 6 * u, -8 * u); x.lineTo(sd * ph * 9 * u, 0); x.stroke(); }); x.beginPath(); x.moveTo(0, -16 * u); x.lineTo(0, -34 * u); x.stroke();
      for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(-5 * u, (-30 + i * 4) * u); x.lineTo(5 * u, (-30 + i * 4) * u); x.stroke(); }
      if (r.archer) { x.strokeStyle = "#7a5230"; x.beginPath(); x.arc(8 * u, -28 * u, 10 * u, -1.2, 1.2); x.stroke(); x.strokeStyle = ln; }
      else { const a2 = r.atk > 0 ? -1.4 + (1 - r.atk / .45) * 2.4 : .5; x.save(); x.translate(0, -30 * u); x.rotate(a2); x.beginPath(); x.moveTo(0, 0); x.lineTo(8 * u, 0); x.stroke(); x.strokeStyle = "#9aa3ad"; x.beginPath(); x.moveTo(8 * u, 0); x.lineTo(22 * u, 0); x.stroke(); x.restore(); }
      x.fillStyle = bone; x.beginPath(); x.arc(0, -41 * u, 7 * u, 0, 7); x.fill(); x.stroke(); x.fillStyle = "#222"; x.fillRect(1 * u, -43 * u, 2.5 * u, 2.5 * u); x.fillRect(4 * u, -43 * u, 2 * u, 2.5 * u);
      x.fillStyle = r.block > 0 ? "#fff" : red ? "#a93226" : "#7d5a2a"; x.beginPath(); x.arc(-5 * u, -24 * u, 9 * u, 0, 7); x.fill(); x.strokeStyle = "#3d2a10"; x.lineWidth = 1.5; x.stroke(); }
    x.restore();
    let fs = Math.max(9, 12 * u); x.font = `900 ${fs}px system-ui`; const tw = x.measureText(r.w).width + 10 * u, sy = Y - (r.fly ? 52 : 62) * u; x.fillStyle = red ? "#ffd9d4" : "#fffaf0"; x.strokeStyle = red ? "#c0392b" : "#7d5a2a"; x.lineWidth = 2; x.beginPath(); x.roundRect ? x.roundRect(X - tw / 2, sy - 9 * u, tw, 18 * u, 5 * u) : x.rect(X - tw / 2, sy - 9 * u, tw, 18 * u); x.fill(); x.stroke(); x.fillStyle = "#3d2a10"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(r.w, X, sy + 1); }
  function mythPaint(cv) {
    const s = G.st, r = root(), [W, H] = arcDims(900, .62, 220); const x = fitCv(cv, W, H), u = H / 300, lw = W / u, cam = s.cam, sh = s.shake > 0 ? (Math.random() - .5) * s.shake : 0, X = wx => (wx - cam) * u + sh;
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#3a1c3f"); g.addColorStop(.5, "#c2512f"); g.addColorStop(1, "#f0a35a"); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.fillStyle = "#ffd9a0aa"; x.beginPath(); x.arc(W * .78, H * .3, H * .1, 0, 7); x.fill();
    const mt = (f, col, hgt, seed) => { x.fillStyle = col; x.beginPath(); x.moveTo(0, H); for (let i = -1; i <= 14; i++) { const wx0 = i * 90 - ((cam * f) % 90), hh = hgt + 40 * Math.abs(Math.sin((i + Math.floor(cam * f / 90)) * seed)); x.lineTo(wx0 * u, (300 - 40 - hh) * u); x.lineTo((wx0 + 45) * u, (300 - 40 - hh * .7) * u); } x.lineTo(W, H); x.fill(); };
    mt(.12, "#5a2a3a", 90, 1.3); mt(.3, "#7a3a2a", 50, 2.1);
    for (let i = -1; i < 10; i++) { const wx0 = i * 160 - ((cam * .6) % 160); x.fillStyle = "#d8c8a8"; x.fillRect(wx0 * u, 150 * u, 90 * u, 10 * u); x.beginPath(); x.moveTo((wx0 - 5) * u, 150 * u); x.lineTo((wx0 + 45) * u, 128 * u); x.lineTo((wx0 + 95) * u, 150 * u); x.fill(); for (let k = 0; k < 4; k++) { x.fillStyle = k % 2 ? "#c9b896" : "#d8c8a8"; x.fillRect((wx0 + 4 + k * 24) * u, 160 * u, 10 * u, 100 * u); } }
    x.fillStyle = "#6e5a48"; x.fillRect(0, 260 * u, W, H - 260 * u); x.fillStyle = "#5a4838"; for (let i = 0; i < 40; i++) { const wx0 = i * 28 - (cam % 28); x.fillRect(wx0 * u, 260 * u, 1.5 * u, 40 * u); }
    s.crates.forEach(c => { const cx = X(c.x), cy = c.y * u; x.fillStyle = "#c9a227"; x.beginPath(); x.moveTo(cx - 11 * u, cy + 10 * u); x.lineTo(cx - 8 * u, cy - 10 * u); x.lineTo(cx + 8 * u, cy - 10 * u); x.lineTo(cx + 11 * u, cy + 10 * u); x.fill(); x.font = `${12 * u}px system-ui`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(c.k === "F" ? "🔥" : c.k === "S" ? "🪽" : "❤️", cx, cy + u); });
    const B = s.boss; if (B) { const bx = X(B.x), st = B.stomp > 0 ? Math.sin(B.stomp * 30) * 4 : 0; x.save(); x.translate(bx, 260 * u + st); x.strokeStyle = B.flash > 0 ? "#fff" : "#3b2a20"; x.lineCap = "round"; x.lineWidth = 9 * u;
      x.beginPath(); x.moveTo(-18 * u, 0); x.lineTo(-12 * u, -60 * u); x.lineTo(12 * u, -60 * u); x.lineTo(18 * u, 0); x.stroke(); x.beginPath(); x.moveTo(0, -60 * u); x.lineTo(0, -140 * u); x.stroke(); x.beginPath(); x.moveTo(0, -125 * u); x.lineTo(-40 * u, -95 * u + Math.sin(B.t * 2) * 10 * u); x.moveTo(0, -125 * u); x.lineTo(30 * u, -100 * u); x.stroke();
      x.fillStyle = "#c9a47a"; x.beginPath(); x.arc(0, -162 * u, 24 * u, 0, 7); x.fill(); x.lineWidth = 3 * u; x.stroke(); x.fillStyle = "#fff"; x.beginPath(); x.arc(-4 * u, -166 * u, 9 * u, 0, 7); x.fill(); x.fillStyle = "#c0392b"; x.beginPath(); x.arc(-7 * u, -166 * u, 4 * u, 0, 7); x.fill(); x.restore();
      B.gems.forEach(gm => { const tw = Math.max(50, gm.w.length * 8 + 16), gx = bx - 58 * u; x.fillStyle = "#7fd3ff"; x.strokeStyle = "#1b5a8a"; x.lineWidth = 2; x.beginPath(); x.moveTo(gx - tw * u / 2, gm.y * u); x.lineTo(gx - tw * u / 2 + 8 * u, (gm.y - 12) * u); x.lineTo(gx + tw * u / 2 - 8 * u, (gm.y - 12) * u); x.lineTo(gx + tw * u / 2, gm.y * u); x.lineTo(gx + tw * u / 2 - 8 * u, (gm.y + 12) * u); x.lineTo(gx - tw * u / 2 + 8 * u, (gm.y + 12) * u); x.closePath(); x.fill(); x.stroke(); x.fillStyle = "#0b2a45"; x.font = `900 ${11 * u}px system-ui`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(gm.w, gx, gm.y * u + u); });
      x.fillStyle = "#0008"; x.fillRect(bx - 45 * u, 62 * u, 90 * u, 7 * u); x.fillStyle = "#ff4040"; x.fillRect(bx - 45 * u, 62 * u, 90 * u * B.hp / 3, 7 * u); }
    s.bots.forEach(rb => drawFoe(x, X(rb.x), rb.y * u, u, rb, s.t));
    if (G.live && G.peers && G.peers.length) { G.gh = G.gh || {}; const now2 = Date.now(), PC = ["#8e44ad", "#16a085", "#d35400", "#2c3e50", "#2980b9", "#27ae60", "#f39c12", "#c0392b"];
      G.peers.forEach((pr, i) => { const c = pr.cx; if (!c || now2 - c.t > 12000 || c.l <= 0) return; const gh = G.gh[pr.id] || (G.gh[pr.id] = { x: c.x, y: c.y }); gh.x += (Math.max(10, Math.min(lw - 10, c.x + 22 + (i % 4) * 16)) - gh.x) * .08; gh.y += (c.y - gh.y) * .2;
        x.globalAlpha = .75; drawWarrior(x, gh.x * u, gh.y * u, u * .9, { face: c.f || 1, run: c.r ? s.t : 0, y: gh.y, col: PC[i % PC.length] }, s.t + i, true); x.globalAlpha = 1;
        x.font = `800 ${9 * u}px system-ui`; x.textAlign = "center"; x.textBaseline = "bottom"; x.fillStyle = PC[i % PC.length]; x.strokeStyle = "#fff"; x.lineWidth = 3; const nm = `${pr.ch || ""}${pr.name}`.slice(0, 14); x.strokeText(nm, gh.x * u, (gh.y - 60) * u); x.fillText(nm, gh.x * u, (gh.y - 60) * u); }); }
    s.pl.forEach(p => { if (p.lives > 0) { drawWarrior(x, X(p.x), p.y * u, u, p, s.t); if (s.mode === 2) { x.fillStyle = p.col; x.font = `900 ${10 * u}px system-ui`; x.textAlign = "center"; x.fillText("P" + p.id, X(p.x), (p.y - 64) * u); } } });
    s.slashes.forEach(sl => { x.globalAlpha = Math.min(1, sl.life * 10); x.strokeStyle = sl.o.blaze > 0 ? "#ff8a3d" : sl.o.rage > 0 ? "#7fd3ff" : "#fff"; x.lineWidth = (sl.big ? 5 : 3) * u; x.beginPath(); x.arc(X(sl.x - sl.f * sl.w / 2), sl.y * u, sl.w * u * .9, sl.f > 0 ? -1.1 : Math.PI - 1.1 + 2.2 - 2.2, sl.f > 0 ? 1.1 : Math.PI + 1.1); x.stroke(); }); x.globalAlpha = 1;
    s.eb.forEach(b => { if (b.arrow) { x.strokeStyle = "#5a3a1a"; x.lineWidth = 2 * u; x.beginPath(); x.moveTo(X(b.x), b.y * u); x.lineTo(X(b.x - Math.sign(b.vx) * 12), b.y * u); x.stroke(); } else if (b.wave) { x.fillStyle = "#fff8"; x.beginPath(); x.ellipse(X(b.x), 258 * u, 12 * u, 6 * u, 0, 0, 7); x.fill(); } else { x.fillStyle = "#7a6a5a"; x.beginPath(); x.arc(X(b.x), b.y * u, 9 * u, 0, 7); x.fill(); } });
    s.parts.forEach(p => { x.globalAlpha = Math.max(0, p.life * 1.6); x.fillStyle = p.c; x.fillRect(X(p.x) - 2 * u, p.y * u - 2 * u, 4 * u, 4 * u); }); x.globalAlpha = 1;
    s.pops.forEach(p => { x.globalAlpha = Math.min(1, p.life * 2); x.font = `900 ${14 * u}px system-ui`; x.textAlign = "center"; x.fillStyle = "#ffd54a"; x.strokeStyle = "#000a"; x.lineWidth = 3; const yy = (p.y - (1.5 - p.life) * 30) * u; x.strokeText(p.t, X(p.x), yy); x.fillText(p.t, X(p.x), yy); }); x.globalAlpha = 1;
    if (s.q) { const tx = `🇲🇽 ${s.q.es} → ${s.q.t === "verb" ? "English verb?" : "English?"}`; let fs = Math.floor(16 * u); x.font = `900 ${fs}px system-ui`; while (x.measureText(tx).width > W - 30 && fs > 10) { fs--; x.font = `900 ${fs}px system-ui`; }
      const bw = Math.min(W - 10, x.measureText(tx).width + 30); x.fillStyle = "#2a1020e6"; x.beginPath(); x.roundRect ? x.roundRect((W - bw) / 2, 6, bw, fs * 1.8, fs * .9) : x.rect((W - bw) / 2, 6, bw, fs * 1.8); x.fill(); x.fillStyle = "#ffe9b0"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(tx, W / 2, 6 + fs * .9); }
    s.pl.forEach((p, i) => { const bw = 90 * u, bx = i ? W - bw - 10 : 10, by = H - 16 * u; x.fillStyle = "#0008"; x.fillRect(bx, by, bw, 8 * u); x.fillStyle = (p.rageM || 0) >= 100 ? (Math.floor(s.t * 6) % 2 ? "#7fd3ff" : "#fff") : "#4aa8ff"; x.fillRect(bx, by, bw * Math.min(1, (p.rageM || 0) / 100), 8 * u); x.font = `800 ${9 * u}px system-ui`; x.textAlign = i ? "right" : "left"; x.textBaseline = "bottom"; x.fillStyle = "#fff"; x.fillText((s.mode === 2 ? "P" + p.id + " " : "") + ((p.rageM || 0) >= 100 ? "⚡ FURY READY!" : "⚡ Fury"), i ? W - 10 : 10, by - 2); });
    if (G.live && G.team && G.team.goal) { const tm = G.team, k = Math.min(1, tm.done / tm.goal), bw = Math.min(W * .6, 320 * u), bx = (W - bw) / 2, by = 6 + Math.floor(16 * u) * 1.8 + 6; x.fillStyle = "#2a1020cc"; x.fillRect(bx, by, bw, 16 * u); x.fillStyle = k >= 1 ? "#ffd54a" : "#3DC46B"; x.fillRect(bx + 2, by + 2, (bw - 4) * k, 16 * u - 4); x.fillStyle = "#fff"; x.font = `800 ${10 * u}px system-ui`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(k >= 1 ? `🏆 Class mission complete! (${tm.done})` : `🤝 Class mission: ${tm.done}/${tm.goal} · 👥 ${tm.n}`, W / 2, by + 8 * u + 1); }
    if (!s.pl.length) { x.fillStyle = "#000a"; x.fillRect(0, 0, W, H); x.fillStyle = "#ffe9b0"; x.font = `900 ${22 * u}px system-ui`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("⚔️ MYTH WARRIOR", W / 2, H * .3); x.font = `700 ${11 * u}px system-ui`; x.fillText("Choose 1 or 2 players below · Elige 1 o 2 jugadores abajo", W / 2, H * .45); }
  }
  function mythHTML() { const s = G.st; const touch = matchMedia("(pointer:coarse)").matches;
    const pick = !s.pl.length ? `<div class="gm-row" style="justify-content:center;margin:8px 0"><button type="button" class="gm-btn" data-cm="1">⚔️ 1 Player · 1 jugador</button>${touch ? "" : `<button type="button" class="gm-btn g" data-cm="2">👥 2 Players (same computer) · 2 jugadores</button>`}</div>` : "";
    return `<div class="gm-top"><b>⚔️ Myth Warrior · ${esc(lvLabel())}</b><span>⭐ <b id="gm-sc">${s.pl.map(q => q.score).join(" / ") || 0}</b></span><span id="gm-lives">${s.pl.map(q => (s.mode === 2 ? `P${q.id} ` : "") + "❤️".repeat(Math.max(0, q.lives))).join(" · ")}</span><span>Wave <b id="gm-lv">${s.wave}</b></span><span>⚡ <b id="gm-rage">${s.pl[0] ? Math.round(s.pl[0].rageM || 0) : 0}%</b></span></div>
    <p class="gm-msg" id="gm-fm">${esc(flashMsg)}</p>${pick}
    <div class="gm-arc"><div class="gm-cvw"><canvas id="gm-cv" data-g="cv" style="touch-action:none"></canvas></div></div>
    <div class="gm-pad run cmd myth"><button type="button" data-ck="l">◀</button><button type="button" data-ck="r">▶</button><button type="button" data-ck="j">⤒ Jump</button><button type="button" data-ck="f">⚔️ Strike</button><button type="button" data-ck="x">⚡ Fury</button></div>
    <p class="gm-help">The word appears in Spanish at the top. <b>Strike the warrior whose shield has the right English word</b> — the whole wave falls! Hitting a wrong one: its shield blocks you 🛡️ and it gets angry 😡. Press Strike 3 times for a combo. Every right answer fills your <b>⚡ Fury</b> — at 100% press Fury: 7 seconds unstoppable, faster and with longer reach. Jump over arrows, boulders and shock waves; jump to reach the harpies 🦅. Every 5th wave a <b>CYCLOPS</b>: strike the gem with the right word 3 times. Treasures: 🔥 fire blade · 🪽 winged sandals · ❤️ +1 life.<br><b>1 player:</b> ◀ ▶ / A D move · W jump · F / Space strike · E fury. <b>2 players:</b> P1 = A D W + F + E · P2 = ← → ↑ + L + O. · Golpea al guerrero cuyo escudo tiene la palabra correcta en inglés.</p>`; }
  function teamBar(x, W, u, by) { if (!(G.live && G.team && G.team.goal)) return; const tm = G.team, k = Math.min(1, tm.done / tm.goal), bw = Math.min(W * .6, 320 * u), bx = (W - bw) / 2; x.fillStyle = "#13285fcc"; x.fillRect(bx, by, bw, 16 * u); x.fillStyle = k >= 1 ? "#ffd54a" : "#3DC46B"; x.fillRect(bx + 2, by + 2, (bw - 4) * k, 16 * u - 4); x.fillStyle = "#fff"; x.font = `800 ${10 * u}px system-ui`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(k >= 1 ? `🏆 Class mission complete! (${tm.done})` : `🤝 Class mission: ${tm.done}/${tm.goal} · 👥 ${tm.n}`, W / 2, by + 8 * u + 1); }
  function promptBar(x, W, u, s, bg, fg) { if (!s.q) return 0; const tx = `🇲🇽 ${s.q.es} → ${s.q.t === "verb" ? "English verb?" : "English?"}`; let fs = Math.floor(16 * u); x.font = `900 ${fs}px system-ui`; while (x.measureText(tx).width > W - 30 && fs > 10) { fs--; x.font = `900 ${fs}px system-ui`; }
    const bw = Math.min(W - 10, x.measureText(tx).width + 30); x.fillStyle = bg; x.beginPath(); x.roundRect ? x.roundRect((W - bw) / 2, 6, bw, fs * 1.8, fs * .9) : x.rect((W - bw) / 2, 6, bw, fs * 1.8); x.fill(); x.fillStyle = fg; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(tx, W / 2, 6 + fs * .9); return 6 + fs * 1.8; }
  const curName = () => { if (!G.live) G.cur = { name: G.src === "verbs" ? "Verbs · Verbos" : G.src === "vocab" ? "Vocabulary · Vocabulario" : "Verbs + vocabulary", words: [] }; };
  function arcLives(s) { setTxt("gm-lives", "❤️".repeat(Math.max(0, s.lives))); }
  function arcHurt(s, m, detail) { s.lives--; s.shake = 12; s.flashT = 10; flashMsg = m; setTxt("gm-fm", esc(m)); arcLives(s); if (s.lives <= 0) { finish(s.score, detail()); draw(); return true; } return false; }

  /* ---- 🥷 Word Blade: swipe to slice the scroll with the right English word ---- */
  function ninNew() { curName(); G.st = { items: [], trail: [], parts: [], halves: [], pops: [], lives: 3, score: 0, right: 0, combo: 0, wave: 0, t: 0, next: .8, q: null, pool: cmdPool(), shake: 0, flashT: 0, slashT: 0, missed: false };
    G.st.paint = ninPaint; G.arc = arcLoop(ninStep, () => 33); }
  function ninVolley(s) { s.wave++; s.missed = false; s.q = cmdQ(s); const n = Math.min(5, 3 + Math.floor(s.right / 4)), words = shuf([s.q.w, ...s.q.d.slice(0, n - 1)]), lw = LW(), g = 300 + Math.min(220, s.right * 12);
    words.forEach((w, i) => { const x0 = lw * (.15 + .7 * (i + .5) / words.length) + (Math.random() - .5) * 30, peak = 70 + Math.random() * 70, vy = -Math.sqrt(2 * g * (330 - peak)); s.items.push({ w, ok: w === s.q.w, x: x0, y: 330 + i * 8, vx: (lw / 2 - x0) * .12 + (Math.random() - .5) * 40, vy, g, rot: 0, vr: (Math.random() - .5) * 2, delay: i * .18 + Math.random() * .15, r: 30 }); });
    if (s.wave >= 2 && Math.random() < .5) { const x0 = lw * (.2 + Math.random() * .6); s.items.push({ bomb: true, w: "💣", x: x0, y: 330, vx: (Math.random() - .5) * 60, vy: -Math.sqrt(2 * g * (330 - 110)), g, rot: 0, vr: 3, delay: .3 + Math.random() * .4, r: 18 }); } }
  function ninStep() { const s = G.st, dt = .033; s.t += dt; if (s.shake > 0) s.shake--; if (s.slashT > 0) s.slashT -= dt; const det = () => `${s.right} correct ✅ · best combo ${s.best || 0}`;
    for (const it of s.items) { if (it.delay > 0) { it.delay -= dt; continue; } it.vy += it.g * dt; it.x += it.vx * dt; it.y += it.vy * dt; it.rot += it.vr * dt;
      if (it.y > 345 && it.vy > 0 && !it.gone) { it.gone = true; if (it.ok && !it.cut) { s.combo = 0; if (!s.missed) { s.missed = true; hit(false, `${s.q.es} = ${s.q.w}`); } if (arcHurt(s, `⬇️ Missed! · ¡Se cayó! ${s.q.es} = ${s.q.w}`, det)) return; } } }
    s.items = s.items.filter(it => !it.gone && !it.cut);
    s.halves.forEach(h => { h.vy += 600 * dt; h.x += h.vx * dt; h.y += h.vy * dt; h.rot += h.vr * dt; }); s.halves = s.halves.filter(h => h.y < 360);
    s.parts.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 400 * dt; p.life -= dt; }); s.parts = s.parts.filter(p => p.life > 0); s.pops.forEach(p => p.life -= dt); s.pops = s.pops.filter(p => p.life > 0);
    s.trail = s.trail.filter(p => s.t - p.t < .18);
    if (!s.items.length) { s.next -= dt; if (s.next <= 0) { ninVolley(s); s.next = .7; setTxt("gm-lv", s.wave); } } }
  function segHit(ax, ay, bx, by, cx, cy, r) { const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1, k = Math.max(0, Math.min(1, ((cx - ax) * dx + (cy - ay) * dy) / l2)), px = ax + k * dx - cx, py = ay + k * dy - cy; return px * px + py * py < r * r; }
  function ninCut(s, a, b) { const det = () => `${s.right} correct ✅ · best combo ${s.best || 0}`;
    for (const it of s.items) { if (it.cut || it.delay > 0 || it.y > 320) continue; if (!segHit(a.x, a.y, b.x, b.y, it.x, it.y, it.r)) continue; it.cut = true; s.slashT = .2;
      const ang = Math.atan2(b.y - a.y, b.x - a.x); [-1, 1].forEach(sd => s.halves.push({ w: it.w, side: sd, x: it.x, y: it.y, vx: it.vx + Math.cos(ang + sd * 1.57) * 90, vy: it.vy * .3 + Math.sin(ang + sd * 1.57) * 90 - 60, rot: it.rot, vr: sd * 4, ang, bomb: it.bomb, ok: it.ok }));
      for (let i = 0; i < 16; i++) s.parts.push({ x: it.x, y: it.y, vx: (Math.random() - .5) * 300, vy: (Math.random() - .7) * 300, life: .5, c: it.bomb ? "#ff8a3d" : it.ok ? "#ffd54a" : "#ff6b6b" });
      if (it.bomb) { boomAt(s, it.x, it.y, "#ff8a3d", 30); s.combo = 0; if (arcHurt(s, "💥 You cut a bomb! · ¡Cortaste una bomba!", det)) return; continue; }
      if (it.ok) { s.right++; s.combo++; s.best = Math.max(s.best || 0, s.combo); const pts = 100 * Math.min(5, s.combo); s.score += pts; s.pops.push({ t: s.combo > 1 ? `+${pts} ×${s.combo} COMBO` : `+${pts}`, x: it.x, y: it.y - 20, life: 1 }); say(s.q.w); flashMsg = `✅ ${s.q.es} = ${s.q.w}`; setTxt("gm-fm", esc(flashMsg)); setTxt("gm-sc", s.score); hit(true, `${s.q.es} = ${s.q.w}`); if (G.st !== s) return;
        s.items.forEach(o => { if (!o.cut && !o.bomb) { o.cut = true; s.parts.push({ x: o.x, y: o.y, vx: 0, vy: -40, life: .6, c: "#cfd6df" }); } }); s.next = .7; }
      else { s.combo = 0; if (!s.missed) { s.missed = true; hit(false, `${s.q.es} = ${s.q.w}`); } if (G.st !== s) return; if (arcHurt(s, `❌ ${it.w} ✗ · ${s.q.es} = ${s.q.w}`, det)) return; } } }
  function ninPaint(cv) { const s = G.st, [W, H] = arcDims(620, 1.0, 300); const x = fitCv(cv, W, H), u = H / 300, sh = s.shake > 0 ? (Math.random() - .5) * s.shake : 0; s.u = u;
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#0c1033"); g.addColorStop(1, "#3a2457"); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.fillStyle = "#f5e6b8"; x.beginPath(); x.arc(W * .78, H * .26, 34 * u, 0, 7); x.fill(); x.fillStyle = "#0c1033"; x.beginPath(); x.arc(W * .78 + 10 * u, H * .26 - 6 * u, 30 * u, 0, 7); x.fill();
    x.fillStyle = "#1c2a1c"; for (let i = 0; i < 9; i++) { const bx = (i * 61 + 20) * u % W; x.fillRect(bx, H * .35, 5 * u, H); for (let k = 0; k < 6; k++) x.fillRect(bx - 1, H * .35 + k * 40 * u, 7 * u, 2 * u); x.beginPath(); x.ellipse(bx + 10 * u, H * .35 + 20 * u + i * 7 * u, 12 * u, 3 * u, .5, 0, 7); x.fill(); }
    x.fillStyle = "#2b1b12"; x.fillRect(0, H - 22 * u, W, 22 * u);
    x.save(); x.translate(40 * u, H - 22 * u); x.strokeStyle = "#111"; x.lineCap = "round"; x.lineWidth = 3 * u; const sl = s.slashT > 0;
    x.beginPath(); x.moveTo(0, -16 * u); x.lineTo(-6 * u, -8 * u); x.lineTo(-9 * u, 0); x.moveTo(0, -16 * u); x.lineTo(7 * u, -8 * u); x.lineTo(10 * u, 0); x.moveTo(0, -16 * u); x.lineTo(0, -34 * u); x.stroke();
    x.beginPath(); x.moveTo(0, -31 * u); x.lineTo(sl ? 14 * u : 9 * u, sl ? -40 * u : -22 * u); x.stroke(); x.strokeStyle = "#e9edf2"; x.lineWidth = 2.5 * u; x.beginPath(); x.moveTo(sl ? 14 * u : 9 * u, sl ? -40 * u : -22 * u); x.lineTo(sl ? 34 * u : 24 * u, sl ? -52 * u : -40 * u); x.stroke();
    x.fillStyle = "#111"; x.beginPath(); x.arc(0, -41 * u, 7 * u, 0, 7); x.fill(); x.fillStyle = "#c0392b"; x.fillRect(-7 * u, -43 * u, 14 * u, 3 * u); x.fillRect(-12 * u, -43 * u + Math.sin(s.t * 9) * u, 6 * u, 2 * u); x.fillStyle = "#fff"; x.fillRect(1 * u, -42 * u, 4 * u, 1.5 * u); x.restore();
    const drawScroll = (it, half) => { x.save(); x.translate(it.x * u + sh, it.y * u); x.rotate(it.rot); if (it.bomb) { x.font = `${32 * u}px system-ui`; x.textAlign = "center"; x.textBaseline = "middle"; if (half) { x.beginPath(); x.rect(half < 0 ? -30 * u : 0, -30 * u, 30 * u, 60 * u); x.clip(); } x.fillText("💣", 0, 0); x.restore(); return; }
      let fs = Math.max(10, 14 * u); x.font = `900 ${fs}px system-ui`; const tw = x.measureText(it.w).width + 22 * u, th = 26 * u; it.r = Math.max(24, tw / u / 2 + 4);
      if (half) { x.rotate(it.ang - it.rot); x.beginPath(); x.rect(-80 * u, half < 0 ? -80 * u : 0, 160 * u, 80 * u); x.clip(); x.rotate(it.rot - it.ang); }
      x.fillStyle = "#f3e3b5"; x.strokeStyle = "#8a6a2a"; x.lineWidth = 2; x.beginPath(); x.roundRect ? x.roundRect(-tw / 2, -th / 2, tw, th, 4 * u) : x.rect(-tw / 2, -th / 2, tw, th); x.fill(); x.stroke(); x.fillStyle = "#7a1d1d"; x.fillRect(-tw / 2 - 4 * u, -th / 2 - 2 * u, 5 * u, th + 4 * u); x.fillRect(tw / 2 - 1 * u, -th / 2 - 2 * u, 5 * u, th + 4 * u);
      x.fillStyle = "#2b1b12"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(it.w, 0, 1); x.restore(); };
    s.items.forEach(it => { if (it.delay <= 0) drawScroll(it); }); s.halves.forEach(h => drawScroll(h, h.side));
    s.parts.forEach(p => { x.globalAlpha = Math.max(0, p.life * 2); x.fillStyle = p.c; x.fillRect(p.x * u - 2, p.y * u - 2, 4, 4); }); x.globalAlpha = 1;
    if (s.trail.length > 1) { x.strokeStyle = "#ffffffdd"; x.lineCap = "round"; for (let i = 1; i < s.trail.length; i++) { x.lineWidth = Math.max(1, i / s.trail.length * 7 * u); x.beginPath(); x.moveTo(s.trail[i - 1].x * u, s.trail[i - 1].y * u); x.lineTo(s.trail[i].x * u, s.trail[i].y * u); x.stroke(); } }
    s.pops.forEach(p => { x.globalAlpha = Math.min(1, p.life * 2); x.font = `900 ${15 * u}px system-ui`; x.textAlign = "center"; x.fillStyle = "#ffd54a"; x.strokeStyle = "#000a"; x.lineWidth = 3; const yy = (p.y - (1 - p.life) * 30) * u; x.strokeText(p.t, p.x * u, yy); x.fillText(p.t, p.x * u, yy); }); x.globalAlpha = 1;
    const pb = promptBar(x, W, u, s, "#0c1033e6", "#ffe9b0"); teamBar(x, W, u, pb + 6);
    if (s.flashT > 0) { s.flashT--; x.globalAlpha = .25; x.fillStyle = "#F04A4A"; x.fillRect(0, 0, W, H); x.globalAlpha = 1; } }
  function ninHTML() { const s = G.st; return `<div class="gm-top"><b>🥷 Word Blade · ${esc(lvLabel())}</b><span>⭐ <b id="gm-sc">${s.score}</b></span><span id="gm-lives">${"❤️".repeat(s.lives)}</span><span>Round <b id="gm-lv">${s.wave}</b></span></div>
    <p class="gm-msg" id="gm-fm">${esc(flashMsg)}</p><div class="gm-arc mun"><div class="gm-cvw"><canvas id="gm-cv" data-g="cv" style="touch-action:none"></canvas></div></div>
    <p class="gm-help">Scrolls fly into the air. <b>Swipe across the scroll with the English word</b> for the Spanish word at the top — slice it before it falls! Don't cut the wrong scrolls or the 💣 bombs. Cut several rounds in a row for a <b>COMBO</b> (up to ×5). Mouse: hold the button and drag · Phone: swipe with your finger. · Desliza para cortar el pergamino con la palabra correcta.</p>`; }
  let NSW = null;
  const ninPt = ev => { const c = document.getElementById("gm-cv"), s = G.st; if (!c || !s || !s.u) return null; const r = c.getBoundingClientRect(); return { x: (ev.clientX - r.left) / s.u, y: (ev.clientY - r.top) / s.u, t: s.t }; };
  document.addEventListener("pointerdown", ev => { if (G.game !== "nin" || !G.st || G.st.done || !ev.target || ev.target.id !== "gm-cv") return; NSW = ev.pointerId; const p = ninPt(ev); if (p) G.st.trail = [p]; ev.preventDefault(); });
  document.addEventListener("pointermove", ev => { if (NSW !== ev.pointerId || G.game !== "nin" || !G.st || G.st.done) return; const p = ninPt(ev); if (!p) return; const tr = G.st.trail, a = tr[tr.length - 1]; tr.push(p); if (a) ninCut(G.st, a, p); ev.preventDefault(); }, { passive: false });
  document.addEventListener("pointerup", ev => { if (NSW === ev.pointerId) NSW = null; });

  /* ---- 🎯 Word Sniper: aim through the scope and hit the bandit holding the right English word ---- */
  function snpNew() { curName(); G.st = { tg: [], parts: [], pops: [], lives: 3, score: 0, right: 0, wave: 0, t: 0, next: .8, q: null, pool: cmdPool(), ax: 200, ay: 150, sway: 0, breath: 0, bcd: 0, wind: 0, timer: 0, shake: 0, flashT: 0, recoil: 0, missed: false, win: [] };
    const s = G.st; for (let b = 0; b < 3; b++) for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) s.win.push({ x: 40 + b * 130 + c * 34, y: 70 + r * 52 }); s.paint = snpPaint; G.arc = arcLoop(snpStep, () => 33); }
  function snpRound(s) { s.wave++; s.missed = false; s.q = cmdQ(s); const n = Math.min(5, 3 + Math.floor(s.right / 3)), words = shuf([s.q.w, ...s.q.d.slice(0, n - 1)]), wins = shuf(s.win.slice()).slice(0, words.length);
    s.tg = words.map((w, i) => ({ w, ok: w === s.q.w, wx: wins[i].x, wy: wins[i].y, up: 0, st: "rise", mv: s.right >= 6 && Math.random() < .4 ? (Math.random() < .5 ? -1 : 1) : 0, base: wins[i].x }));
    s.timer = Math.max(5, 11 - s.right * .3); s.wind = s.right >= 4 ? (Math.random() - .5) * Math.min(1, s.right / 12) * 2 : 0; setTxt("gm-lv", s.wave); }
  function snpStep() { const s = G.st, dt = .033; s.t += dt; if (s.shake > 0) s.shake--; if (s.recoil > 0) s.recoil -= dt; if (s.breath > 0) s.breath -= dt; if (s.bcd > 0) s.bcd -= dt;
    const amp = (s.breath > 0 ? 1.2 : 6 + Math.min(6, s.right * .4)); s.sx = Math.sin(s.t * 1.3) * amp + Math.sin(s.t * 2.9) * amp * .4; s.sy = Math.cos(s.t * 1.7) * amp * .8;
    for (const tg of s.tg) { if (tg.st === "rise") { tg.up = Math.min(1, tg.up + dt * 3); if (tg.up >= 1) tg.st = "on"; } else if (tg.st === "down") { tg.up -= dt * 3; }
      if (tg.mv && tg.st === "on") { tg.wx += tg.mv * 20 * dt; if (Math.abs(tg.wx - tg.base) > 20) tg.mv *= -1; } if (tg.st === "fall") { tg.fy = (tg.fy || 0) + dt * 220; tg.rot = (tg.rot || 0) + dt * 5; } }
    s.tg = s.tg.filter(tg => !(tg.st === "down" && tg.up <= 0) && !(tg.st === "fall" && tg.fy > 120));
    s.parts.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 300 * dt; p.life -= dt; }); s.parts = s.parts.filter(p => p.life > 0); s.pops.forEach(p => p.life -= dt); s.pops = s.pops.filter(p => p.life > 0);
    if (s.q && s.tg.some(t => t.st === "on" || t.st === "rise") && s.tg.some(t => t.ok && t.st !== "fall")) { s.timer -= dt; setTxt("gm-time", Math.max(0, Math.ceil(s.timer)) + "s");
      if (s.timer <= 0) { s.tg.forEach(t => t.st = "down"); if (!s.missed) { s.missed = true; hit(false, `${s.q.es} = ${s.q.w}`); } if (G.st !== s) return; if (arcHurt(s, `⏰ Time's up! · ¡Se acabó el tiempo! ${s.q.es} = ${s.q.w}`, () => `${s.right} correct ✅ · round ${s.wave}`)) return; s.next = 1.2; s.q = null; } }
    if (!s.tg.length || !s.q && !s.tg.some(t => t.st !== "down")) { s.next -= dt; if (s.next <= 0) { snpRound(s); s.next = 1; } } }
  function snpFire() { const s = G.st; if (!s || s.done || s.recoil > 0) return; s.recoil = .45; s.shake = 6;
    try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const t = AC.currentTime, len = .25, b = AC.createBuffer(1, AC.sampleRate * len, AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3); const src = AC.createBufferSource(), g = AC.createGain(); src.buffer = b; g.gain.value = .2; src.connect(g); g.connect(AC.destination); src.start(t); } catch (e) { }
    const hx = s.ax + s.sx + s.wind * 14, hy = s.ay + s.sy; s.parts.push({ x: hx, y: hy, vx: 0, vy: 0, life: .4, c: "#fff", ring: 1 });
    for (const tg of s.tg) { if (tg.st !== "on" && tg.st !== "rise") continue; const top = tg.wy + 34 - 40 * tg.up; if (Math.abs(hx - tg.wx) < 12 && hy > top - 22 && hy < tg.wy + 34) {
        if (tg.ok) { tg.st = "fall"; s.right++; const pts = 100 + Math.max(0, Math.round(s.timer * 10)); s.score += pts; s.pops.push({ t: `🎯 +${pts}`, x: tg.wx, y: top - 20, life: 1 }); say(s.q.w); flashMsg = `✅ ${s.q.es} = ${s.q.w}`; setTxt("gm-fm", esc(flashMsg)); setTxt("gm-sc", s.score); hit(true, `${s.q.es} = ${s.q.w}`); if (G.st !== s) return; s.tg.forEach(o => { if (o !== tg) o.st = "down"; }); s.q = null; s.next = 1; }
        else { tg.st = "down"; if (!s.missed) { s.missed = true; hit(false, `${s.q.es} = ${s.q.w}`); } if (G.st !== s) return; arcHurt(s, `❌ ${tg.w} ✗ · ${s.q.es} = ${s.q.w}`, () => `${s.right} correct ✅ · round ${s.wave}`); }
        return; } } s.pops.push({ t: "miss", x: hx, y: hy - 10, life: .6 }); }
  function snpScene(x, u, s, lw) { const g = x.createLinearGradient(0, 0, 0, 300 * u); g.addColorStop(0, "#f7a76c"); g.addColorStop(.6, "#f6d49a"); g.addColorStop(1, "#c9b58e"); x.fillStyle = g; x.fillRect(0, 0, lw * u, 300 * u);
    for (let b = 0; b < 3; b++) { const bx = 26 + b * 130; x.fillStyle = ["#8d6e63", "#7b8794", "#a1887f"][b]; x.fillRect(bx * u, 40 * u, 110 * u, 260 * u); x.fillStyle = "#0002"; x.fillRect(bx * u, 40 * u, 110 * u, 6 * u); }
    s.win.forEach(w => { x.fillStyle = "#2b2f3a"; x.fillRect((w.x - 13) * u, (w.y - 6) * u, 26 * u, 40 * u); });
    s.tg.forEach(tg => { x.save(); x.beginPath(); x.rect((tg.base - 34) * u, (tg.wy - 60) * u, 68 * u, 94 * u); if (tg.st !== "fall") x.clip(); const top = tg.wy + 34 - 40 * tg.up + (tg.fy || 0); x.translate(tg.wx * u, top * u); x.rotate(tg.rot || 0);
      x.strokeStyle = "#111"; x.lineWidth = 2.5 * u; x.lineCap = "round"; x.beginPath(); x.moveTo(0, 8 * u); x.lineTo(0, 30 * u); x.moveTo(0, 14 * u); x.lineTo(-9 * u, 2 * u); x.moveTo(0, 14 * u); x.lineTo(9 * u, 2 * u); x.stroke();
      x.fillStyle = "#fff"; x.beginPath(); x.arc(0, 0, 7 * u, 0, 7); x.fill(); x.stroke(); x.fillStyle = "#333"; x.fillRect(-7 * u, -3 * u, 14 * u, 3.5 * u); x.fillStyle = "#fff"; x.fillRect(-4 * u, -2.5 * u, 2 * u, 2 * u); x.fillRect(2 * u, -2.5 * u, 2 * u, 2 * u); x.fillStyle = "#222"; x.beginPath(); x.ellipse(0, -6 * u, 9 * u, 3 * u, 0, 0, 7); x.fill();
      x.restore(); if (tg.st !== "fall" && tg.up > .5) { let fs = Math.max(9, 11 * u); x.font = `900 ${fs}px system-ui`; const tw = x.measureText(tg.w).width + 8 * u, sy = (tg.wy + 34 - 40 * tg.up - 18) * u; x.fillStyle = "#fffaf0"; x.strokeStyle = "#13285f"; x.lineWidth = 1.5; x.fillRect(tg.wx * u - tw / 2, sy - 7 * u, tw, 14 * u); x.strokeRect(tg.wx * u - tw / 2, sy - 7 * u, tw, 14 * u); x.fillStyle = "#13285f"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(tg.w, tg.wx * u, sy + .5); } });
    s.parts.forEach(p => { x.globalAlpha = Math.max(0, p.life * 2); if (p.ring) { x.strokeStyle = "#fff"; x.lineWidth = 2; x.beginPath(); x.arc(p.x * u, p.y * u, (1 - p.life / .4) * 14 * u + 2, 0, 7); x.stroke(); } x.globalAlpha = 1; }); }
  function snpPaint(cv) { const s = G.st, [W, H] = arcDims(760, .72, 260); const x = fitCv(cv, W, H), lw0 = 420, u = Math.min(W / lw0, H / 300), ox = (W - lw0 * u) / 2, lw = lw0; s.u = u; s.ox = ox;
    x.fillStyle = "#111"; x.fillRect(0, 0, W, H); x.save(); x.translate(ox, 0); snpScene(x, u, s, lw); x.restore(); x.fillStyle = "#0007"; x.fillRect(0, 0, W, H);
    const Z = 2.4, hx = s.ax + s.sx, hy = s.ay + s.sy + (s.recoil > 0 ? -s.recoil * 30 : 0), R = Math.min(W, H) * .3, cx = ox + hx * u, cy = hy * u;
    x.save(); x.beginPath(); x.arc(cx, cy, R, 0, 7); x.clip(); x.translate(cx, cy); x.scale(Z, Z); x.translate(-cx, -cy); x.translate(ox, 0); snpScene(x, u, s, lw); x.restore();
    x.strokeStyle = "#111"; x.lineWidth = 6; x.beginPath(); x.arc(cx, cy, R, 0, 7); x.stroke(); x.strokeStyle = "#e33"; x.lineWidth = 1.5; x.beginPath(); x.moveTo(cx - R, cy); x.lineTo(cx - 6, cy); x.moveTo(cx + 6, cy); x.lineTo(cx + R, cy); x.moveTo(cx, cy - R); x.lineTo(cx, cy - 6); x.moveTo(cx, cy + 6); x.lineTo(cx, cy + R); x.stroke(); x.beginPath(); x.arc(cx, cy, 3, 0, 7); x.stroke();
    if (s.wind) { x.fillStyle = "#fff"; x.font = `800 ${11 * u}px system-ui`; x.textAlign = "left"; x.textBaseline = "bottom"; x.fillText(`🌬️ Wind ${s.wind > 0 ? "→" : "←"} ${Math.abs(s.wind).toFixed(1)} · aim ${s.wind > 0 ? "left" : "right"}`, 10, H - 8); }
    x.fillStyle = s.breath > 0 ? "#7fd3ff" : s.bcd > 0 ? "#888" : "#fff"; x.font = `800 ${11 * u}px system-ui`; x.textAlign = "right"; x.textBaseline = "bottom"; x.fillText(s.breath > 0 ? "🫁 Steady…" : s.bcd > 0 ? "🫁 recovering" : "🫁 Hold breath ready", W - 10, H - 8);
    s.pops.forEach(p => { x.globalAlpha = Math.min(1, p.life * 2); x.font = `900 ${15 * u}px system-ui`; x.textAlign = "center"; x.fillStyle = "#ffd54a"; x.strokeStyle = "#000a"; x.lineWidth = 3; x.strokeText(p.t, ox + p.x * u, (p.y - (1 - p.life) * 20) * u); x.fillText(p.t, ox + p.x * u, (p.y - (1 - p.life) * 20) * u); }); x.globalAlpha = 1;
    const pb = promptBar(x, W, u, s, "#13285fe6", "#fff"); teamBar(x, W, u, pb + 6);
    if (s.flashT > 0) { s.flashT--; x.globalAlpha = .25; x.fillStyle = "#F04A4A"; x.fillRect(0, 0, W, H); x.globalAlpha = 1; } }
  function snpBreath() { const s = G.st; if (!s || s.bcd > 0 || s.done) return; s.breath = 2.2; s.bcd = 5; }
  function snpHTML() { const s = G.st; return `<div class="gm-top"><b>🎯 Word Sniper · ${esc(lvLabel())}</b><span>⭐ <b id="gm-sc">${s.score}</b></span><span id="gm-lives">${"❤️".repeat(s.lives)}</span><span>⏱ <b id="gm-time">–</b></span><span>Round <b id="gm-lv">${s.wave}</b></span></div>
    <p class="gm-msg" id="gm-fm">${esc(flashMsg)}</p><div class="gm-arc mun"><div class="gm-cvw"><canvas id="gm-cv" data-g="cv" style="touch-action:none"></canvas></div></div>
    <div class="gm-pad run snp"><button type="button" data-sn="breath">🫁 Hold breath</button><button type="button" data-sn="fire">🎯 Fire</button></div>
    <p class="gm-help">Bandits pop up in the windows holding words. <b>Aim with the scope and hit the one with the English word</b> for the Spanish word at the top — before the time runs out! The scope moves a little: use 🫁 <b>Hold breath</b> to keep it steady. Later rounds have moving targets and 🌬️ wind (aim a little against it). Faster hits = more points. Mouse: move to aim, click to fire, Shift = hold breath · Phone: drag on the screen to aim, then tap 🎯 Fire. · Apunta y dispara al bandido con la palabra correcta en inglés.</p>`; }
  let SNP = null;
  document.addEventListener("pointermove", ev => { if (G.game !== "snp" || !G.st || G.st.done || !ev.target || ev.target.id !== "gm-cv") return; const s = G.st, c = ev.target.getBoundingClientRect();
    if (ev.pointerType === "mouse") { s.ax = Math.max(0, Math.min(420, (ev.clientX - c.left - (s.ox || 0)) / s.u)); s.ay = Math.max(0, Math.min(300, (ev.clientY - c.top) / s.u)); }
    else if (SNP && SNP.id === ev.pointerId) { s.ax = Math.max(0, Math.min(420, SNP.ax + (ev.clientX - SNP.x) / s.u * .7)); s.ay = Math.max(0, Math.min(300, SNP.ay + (ev.clientY - SNP.y) / s.u * .7)); ev.preventDefault(); } }, { passive: false });
  document.addEventListener("pointerdown", ev => { if (G.game !== "snp" || !G.st || G.st.done) return; const b = ev.target.closest && ev.target.closest("[data-sn]"); if (b) { if (b.dataset.sn === "fire") snpFire(); else snpBreath(); ev.preventDefault(); return; }
    if (ev.target && ev.target.id === "gm-cv") { if (ev.pointerType === "mouse") { snpFire(); } else { SNP = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, ax: G.st.ax, ay: G.st.ay }; } ev.preventDefault(); } });
  document.addEventListener("pointerup", ev => { if (SNP && SNP.id === ev.pointerId) SNP = null; });
  document.addEventListener("keydown", ev => { if (G.game !== "snp" || !G.st || G.st.done) return; const k = ev.key.toLowerCase(); if (k === " " || k === "f" || k === "enter") { snpFire(); ev.preventDefault(); } else if (k === "shift" || k === "b") snpBreath(); else if (k.startsWith("arrow") || "wasd".includes(k)) { const s = G.st, d = 8; if (k === "arrowleft" || k === "a") s.ax -= d; if (k === "arrowright" || k === "d") s.ax += d; if (k === "arrowup" || k === "w") s.ay -= d; if (k === "arrowdown" || k === "s") s.ay += d; ev.preventDefault(); } });
  /* ---- ⚡ Turbo Zip: original high-speed platformer. Dash through the word box with the right English word ---- */
  const zH = x => 250 - 22 * Math.sin(x / 260) - 14 * Math.sin(x / 117 + 1) - 8 * Math.sin(x / 61);
  function zipNew() { curName(); G.st = { x: 40, y: zH(40), vx: 0, vy: 0, air: false, jumps: 0, stars: 0, lives: 3, score: 0, right: 0, wave: 0, t: 0, cam: 0, q: null, pool: cmdPool(), gates: [], foes: [], items: [], parts: [], pops: [], loose: [], inv: 0, shake: 0, flashT: 0, nextGate: 500, nextFoe: 350, nextStar: 160, boost: 0, msgT: 0, hold: { l: false, r: false } };
    G.st.paint = zipPaint; G.arc = arcLoop(zipStep, () => 33); }
  function zipStep() { const s = G.st, dt = .033, k = Object.assign({}, CK.p1, { l: CK.p1.l || CK.p2.l, r: CK.p1.r || CK.p2.r }); s.t += dt; if (s.shake > 0) s.shake--; ["inv", "boost"].forEach(f => { if (s[f] > 0) s[f] -= dt; });
    const top = 300 + Math.min(260, s.right * 14) + (s.boost > 0 ? 200 : 0), target = k.r ? top * 1.15 : k.l ? top * .55 : top; s.vx += (target - s.vx) * Math.min(1, dt * (s.vx < target ? 1.4 : 3));
    s.x += s.vx * dt; s.vy += 1100 * dt; s.y += s.vy * dt; const gy = zH(s.x); if (s.y >= gy) { s.y = gy; s.vy = 0; s.air = false; s.jumps = 0; } else s.air = true;
    const lw = LW(); s.cam = s.x - lw * .3;
    /* spawn */
    while (s.nextStar < s.x + lw * 1.5) { const n = 5, h = Math.random() < .5 ? 0 : 60; for (let i = 0; i < n; i++) s.items.push({ x: s.nextStar + i * 22, y: zH(s.nextStar + i * 22) - 22 - h - (h ? Math.sin(i / (n - 1) * Math.PI) * 30 : 0) }); s.nextStar += 260 + Math.random() * 200; }
    while (s.nextFoe < s.x + lw * 1.5) { if (Math.abs(s.nextFoe - s.nextGate) > 160) s.foes.push({ x: s.nextFoe, vx: -40 - Math.random() * 40, ph: Math.random() * 6 }); s.nextFoe += 420 + Math.random() * 380 - Math.min(200, s.right * 10); }
    if (s.nextGate < s.x + lw * 1.3 && !s.gates.some(g => !g.done)) { s.q = cmdQ(s); s.wave++; const o = shuf([s.q.w, ...s.q.d.slice(0, 2)]); const gx = s.nextGate, gy = zH(gx); s.gates.push({ x: gx, q: s.q, boxes: o.map((w, i) => ({ w, y: gy - 24 - i * 62 })), done: false }); s.nextGate += 1100 + Math.random() * 300; setTxt("gm-lv", s.wave); }
    /* gate hit */
    for (const g of s.gates) { if (g.done) continue; for (const b of g.boxes) { if (Math.abs(s.x - g.x) < 22 && Math.abs((s.y - 16) - b.y) < 26) { g.done = true; const lbl = `${g.q.es} = ${g.q.w}`;
          if (b.w === g.q.w) { s.right++; s.boost = 2.5; const pts = 150 + Math.round(s.vx / 4); s.score += pts; s.stars += 5; s.pops.push({ t: `✅ +${pts} ⚡BOOST`, x: g.x, y: b.y - 30, life: 1.1 }); say(g.q.w); flashMsg = `✅ ${lbl}`; setTxt("gm-fm", esc(flashMsg)); hit(true, lbl); if (G.st !== s) return; boomAt(s, g.x, b.y, "#ffd54a", 20); }
          else { hit(false, lbl); if (G.st !== s) return; zipHurt(s, `❌ ${b.w} ✗ · ${lbl}`); if (G.st !== s || s.done) return; }
          setTxt("gm-sc", s.score); setTxt("gm-stars", s.stars); break; } }
      if (!g.done && s.x > g.x + 30) { g.done = true; hit(false, `${g.q.es} = ${g.q.w}`); if (G.st !== s) return; zipHurt(s, `⏭️ You missed the boxes! · ¡Pasaste sin elegir! ${g.q.es} = ${g.q.w}`); if (G.st !== s || s.done) return; } }
    s.gates = s.gates.filter(g => g.x > s.cam - 60);
    /* stars */
    for (const it of s.items) if (!it.got && Math.abs(it.x - s.x) < 16 && Math.abs(it.y - (s.y - 16)) < 22) { it.got = true; s.stars++; s.score += 10; coinSnd(); setTxt("gm-stars", s.stars); setTxt("gm-sc", s.score); }
    s.items = s.items.filter(it => !it.got && it.x > s.cam - 40);
    s.loose.forEach(l => { l.vy += 600 * dt; l.x += l.vx * dt; l.y += l.vy * dt; if (l.y > zH(l.x) - 6) { l.y = zH(l.x) - 6; l.vy *= -.6; } l.life -= dt; if (s.inv < 1.6 && l.life < 2.6 && Math.abs(l.x - s.x) < 16 && Math.abs(l.y - (s.y - 16)) < 22) { l.got = true; s.stars++; setTxt("gm-stars", s.stars); } }); s.loose = s.loose.filter(l => !l.got && l.life > 0);
    /* foes */
    for (const f of s.foes) { if (f.dead) continue; f.x += f.vx * dt; const fy = zH(f.x) - 12; if (Math.abs(f.x - s.x) < 20 && Math.abs(fy - (s.y - 14)) < 22) { if (s.vy > 50 || (s.air && s.y < fy - 4)) { f.dead = true; s.vy = -380; s.score += 50; s.pops.push({ t: "+50", x: f.x, y: fy - 20, life: .7 }); boomAt(s, f.x, fy, "#cfd6df", 14); setTxt("gm-sc", s.score); } else if (s.inv <= 0) { zipHurt(s, "💥 Bot crash! Jump on them · ¡Salta encima de ellos!"); if (G.st !== s || s.done) return; } } }
    s.foes = s.foes.filter(f => !f.dead && f.x > s.cam - 60);
    s.parts.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 500 * dt; p.life -= dt; }); s.parts = s.parts.filter(p => p.life > 0); s.pops.forEach(p => p.life -= dt); s.pops = s.pops.filter(p => p.life > 0); }
  function zipHurt(s, m) { if (s.inv > 0) return; s.inv = 2; s.shake = 10; s.flashT = 10; flashMsg = m; setTxt("gm-fm", esc(m)); s.vx *= .4;
    if (s.stars > 0) { const lost = Math.max(1, Math.ceil(s.stars / 2)); s.stars -= lost; s.pops.push({ t: `-${lost} ⭐`, x: s.x, y: s.y - 50, life: 1 }); setTxt("gm-stars", s.stars); }
    else { s.lives--; setTxt("gm-lives", "❤️".repeat(Math.max(0, s.lives))); if (s.lives <= 0) { finish(s.score, `${s.right} correct ✅ · ${Math.round(s.x / 10)} m`); draw(); } } }
  function zipJump() { const s = G.st; if (!s || s.done) return; if (!s.air) { s.vy = -460; s.air = true; s.jumps = 1; } else if (s.jumps < 2) { s.vy = -420; s.jumps = 2; for (let i = 0; i < 8; i++) s.parts.push({ x: s.x, y: s.y - 10, vx: (Math.random() - .5) * 120, vy: 60, life: .3, c: "#7fffd4" }); } }
  function drawZip(x, X, Y, u, s) { x.save(); x.translate(X, Y); const sp = s.vx, spin = false, air = s.air;
    if (sp > 380 && !spin) { x.globalAlpha = .25; for (let i = 1; i <= 3; i++) { x.fillStyle = "#1abc9c"; x.beginPath(); x.arc(-i * 10 * u, -16 * u, 13 * u, 0, 7); x.fill(); } x.globalAlpha = 1; }
    if (!spin) { const ph = s.t * (8 + sp / 40); x.strokeStyle = "#333"; x.lineWidth = 3 * u; x.lineCap = "round"; if (air) { [1, -1].forEach(sd => { x.beginPath(); x.moveTo(0, -8 * u); x.lineTo(sd * 6 * u, -2 * u); x.lineTo(sd * 9 * u, -7 * u); x.stroke(); }); } else if (sp > 380) { x.beginPath(); x.ellipse(0, -5 * u, 9 * u, 5 * u, 0, 0, 7); x.stroke(); } else [1, -1].forEach(sd => { x.beginPath(); x.moveTo(0, -8 * u); x.lineTo(Math.sin(ph) * sd * 8 * u, 0); x.stroke(); }); }
    x.rotate(spin ? s.t * 18 : 0); x.fillStyle = s.boost > 0 ? "#f1c40f" : "#1abc9c"; x.beginPath(); x.arc(0, spin ? -14 * u : -16 * u, 13 * u, 0, 7); x.fill(); x.strokeStyle = "#0e6655"; x.lineWidth = 2; x.stroke();
    if (!spin) { x.fillStyle = "#fff"; x.beginPath(); x.ellipse(5 * u, -19 * u, 5 * u, 6 * u, 0, 0, 7); x.fill(); x.fillStyle = "#222"; x.beginPath(); x.arc(7 * u, -19 * u, 2.5 * u, 0, 7); x.fill();
      x.strokeStyle = "#0e6655"; x.lineWidth = 2; x.beginPath(); x.moveTo(-3 * u, -28 * u); x.lineTo(-6 * u, -36 * u); x.stroke(); x.fillStyle = "#ffd54a"; x.beginPath(); x.moveTo(-6 * u, -40 * u); x.lineTo(-3 * u, -36 * u); x.lineTo(-8 * u, -35 * u); x.lineTo(-5 * u, -31 * u); x.fill();
      x.fillStyle = "#e74c3c"; x.beginPath(); x.moveTo(-6 * u, -10 * u); x.lineTo(-24 * u - Math.min(10, sp / 60) * u, -14 * u + Math.sin(s.t * 20) * 3 * u); x.lineTo(-6 * u, -6 * u); x.fill(); }
    else { x.fillStyle = "#0e6655"; x.fillRect(-2 * u, -26 * u, 4 * u, 6 * u); }
    x.restore(); }
  function zipPaint(cv) { const s = G.st, [W, H] = arcDims(900, .62, 220); const x = fitCv(cv, W, H), u = H / 300, lw = W / u, cam = s.cam, sh = s.shake > 0 ? (Math.random() - .5) * s.shake : 0, X = wx => (wx - cam) * u + sh;
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#4fa3ff"); g.addColorStop(1, "#bde3ff"); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.fillStyle = "#fff"; for (let i = 0; i < 6; i++) { const cx = ((i * 190 - cam * .1) % (lw + 200) + lw + 200) % (lw + 200) - 100; x.beginPath(); x.ellipse(cx * u, (40 + (i % 3) * 25) * u, 34 * u, 10 * u, 0, 0, 7); x.fill(); }
    for (let i = -1; i < 8; i++) { const bx = i * 220 - ((cam * .3) % 220); x.fillStyle = "#7fb069"; x.beginPath(); x.ellipse((bx + 80) * u, 175 * u, 90 * u, 40 * u, 0, Math.PI, 0); x.fill(); x.fillStyle = "#8d6e63"; x.beginPath(); x.moveTo((bx + 20) * u, 175 * u); x.lineTo((bx + 80) * u, 215 * u); x.lineTo((bx + 140) * u, 175 * u); x.fill(); }
    x.fillStyle = "#6d4c2f"; x.beginPath(); x.moveTo(0, H); for (let sx = 0; sx <= W + 8; sx += 8) x.lineTo(sx, zH(cam + sx / u) * u + sh); x.lineTo(W, H); x.fill();
    x.strokeStyle = "#5a3d24"; x.lineWidth = 2; for (let k = 1; k <= 3; k++) { x.beginPath(); for (let sx = 0; sx <= W + 8; sx += 8) x[sx ? "lineTo" : "moveTo"](sx, (zH(cam + sx / u) + k * 14) * u + sh); x.stroke(); }
    x.strokeStyle = "#3fae49"; x.lineWidth = 6 * u; x.beginPath(); for (let sx = 0; sx <= W + 8; sx += 8) x[sx ? "lineTo" : "moveTo"](sx, zH(cam + sx / u) * u + sh); x.stroke();
    x.font = `${16 * u}px system-ui`; x.textAlign = "center"; x.textBaseline = "middle"; s.items.forEach(it => { const sc = 1 + Math.sin(s.t * 6 + it.x) * .12; x.save(); x.translate(X(it.x), it.y * u); x.scale(sc, 1); x.fillText("⭐", 0, 0); x.restore(); });
    s.loose.forEach(l => { x.globalAlpha = Math.min(1, l.life); x.fillText("⭐", X(l.x), l.y * u); }); x.globalAlpha = 1;
    s.gates.forEach(gt => { if (gt.done && !gt.fade) gt.fade = 1; gt.boxes.forEach((b, i) => { const bx = X(gt.x), by = b.y * u; let fs = Math.max(9, 11 * u); x.font = `900 ${fs}px system-ui`; const tw = Math.max(46 * u, x.measureText(b.w).width + 14 * u), th = 30 * u; x.globalAlpha = gt.done ? .35 : 1;
      x.fillStyle = "#2c3e50"; x.fillRect(bx - tw / 2 - 3, by - th / 2 - 3, tw + 6, th + 6); x.fillStyle = ["#ffd54a", "#7fffd4", "#ffb3e6"][i]; x.fillRect(bx - tw / 2, by - th / 2, tw, th); x.fillStyle = "#13285f"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(b.w, bx, by + 1); x.globalAlpha = 1;
      x.fillStyle = "#13285f99"; x.font = `700 ${8 * u}px system-ui`; x.fillText(["run", "jump", "double jump"][i], bx, by + th / 2 + 8 * u); }); });
    s.foes.forEach(f => { const fx = X(f.x), fy = (zH(f.x) - 12) * u; x.save(); x.translate(fx, fy); x.rotate(-s.t * 6); x.fillStyle = "#7f8c8d"; x.beginPath(); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, r = (i % 2 ? 9 : 13) * u; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.fill(); x.restore(); x.fillStyle = "#e74c3c"; x.beginPath(); x.arc(fx - 3 * u, fy - 2 * u, 2.5 * u, 0, 7); x.fill(); });
    if (!(s.inv > 0 && Math.floor(s.inv * 12) % 2)) drawZip(x, X(s.x), s.y * u + sh, u, s);
    s.parts.forEach(p => { x.globalAlpha = Math.max(0, p.life * 1.8); x.fillStyle = p.c; x.fillRect(X(p.x) - 2, p.y * u - 2, 4, 4); }); x.globalAlpha = 1;
    s.pops.forEach(p => { x.globalAlpha = Math.min(1, p.life * 2); x.font = `900 ${14 * u}px system-ui`; x.textAlign = "center"; x.fillStyle = "#ffd54a"; x.strokeStyle = "#000a"; x.lineWidth = 3; const yy = (p.y - (1.1 - p.life) * 30) * u; x.strokeText(p.t, X(p.x), yy); x.fillText(p.t, X(p.x), yy); }); x.globalAlpha = 1;
    const pb = promptBar(x, W, u, s, "#13285fe6", "#fff"); teamBar(x, W, u, pb + 6);
    x.font = `800 ${11 * u}px system-ui`; x.textAlign = "right"; x.textBaseline = "bottom"; x.fillStyle = "#fff"; x.strokeStyle = "#0008"; x.lineWidth = 3; const spd = `${Math.round(s.vx / 3)} km/h${s.boost > 0 ? " ⚡" : ""}`; x.strokeText(spd, W - 10, H - 8); x.fillText(spd, W - 10, H - 8);
    if (s.flashT > 0) { s.flashT--; x.globalAlpha = .22; x.fillStyle = "#F04A4A"; x.fillRect(0, 0, W, H); x.globalAlpha = 1; } }
  function zipHTML() { const s = G.st; return `<div class="gm-top"><b>⚡ Turbo Zip · ${esc(lvLabel())}</b><span>⭐ <b id="gm-stars">${s.stars}</b></span><span>Score <b id="gm-sc">${s.score}</b></span><span id="gm-lives">${"❤️".repeat(s.lives)}</span><span>Gate <b id="gm-lv">${s.wave}</b></span></div>
    <p class="gm-msg" id="gm-fm">${esc(flashMsg)}</p><div class="gm-arc"><div class="gm-cvw"><canvas id="gm-cv" data-g="cv" style="touch-action:none"></canvas></div></div>
    <div class="gm-pad run cmd zip"><button type="button" data-ck="l">◀ Slow</button><button type="button" data-ck="r">Fast ▶</button><button type="button" data-zj="1">⤒ Jump</button></div>
    <p class="gm-help">Zip runs super fast! The word appears in Spanish at the top. <b>Dash through the box with the English word</b>: the low box (just run), the middle box (jump) or the high box (jump twice in the air). Right box = ⚡ BOOST + 5 ⭐. Wrong box, missing the boxes or hitting a spiky bot = you lose half your ⭐ — with 0 ⭐ you lose a ❤️. Jump on the bots to break them. ◀ ▶ / A D slow down or go faster · W / ▲ / Space jump (press again in the air = double jump). · Atraviesa la caja con la palabra correcta en inglés.</p>`; }
  document.addEventListener("pointerdown", ev => { if (G.game !== "zip" || !G.st || G.st.done) return; const b = ev.target.closest && ev.target.closest("[data-zj]"); if (b || (ev.target && ev.target.id === "gm-cv")) { zipJump(); ev.preventDefault(); } });
  document.addEventListener("keydown", ev => { if (G.game !== "zip" || !G.st || G.st.done || ev.repeat) return; const k = ev.key.toLowerCase(); if (k === " " || k === "w" || k === "arrowup") { zipJump(); ev.preventDefault(); } });

  /* ---- 🌀 Word Maze 3D: tilt the board and roll the ball onto the pad with the right English word ---- */
  function mzBuild(N) { const g = Array.from({ length: N * 2 + 1 }, () => Array(N * 2 + 1).fill(1)); const st = [[0, 0]], seen = new Set(["0,0"]); g[1][1] = 0;
    while (st.length) { const [cx, cy] = st[st.length - 1]; const nb = shuf([[1, 0], [-1, 0], [0, 1], [0, -1]]).map(([dx, dy]) => [cx + dx, cy + dy, dx, dy]).filter(([nx, ny]) => nx >= 0 && ny >= 0 && nx < N && ny < N && !seen.has(nx + "," + ny));
      if (!nb.length) { st.pop(); continue; } const [nx, ny, dx, dy] = nb[0]; seen.add(nx + "," + ny); g[cy * 2 + 1 + dy][cx * 2 + 1 + dx] = 0; g[ny * 2 + 1][nx * 2 + 1] = 0; st.push([nx, ny]); }
    for (let i = 0; i < N; i++) { const x0 = 1 + 2 * Math.floor(Math.random() * N), y0 = 1 + 2 * Math.floor(Math.random() * N), d = Math.random() < .5 ? [1, 0] : [0, 1]; const wx = x0 + d[0], wy = y0 + d[1]; if (wx < N * 2 && wy < N * 2) g[wy][wx] = 0; }
    return g; }
  function mzNew() { curName(); G.st = { lives: 3, score: 0, right: 0, wave: 0, t: 0, q: null, pool: cmdPool(), tx: 0, ty: 0, ttx: 0, tty: 0, parts: [], pops: [], flashT: 0, fall: 0, tiltOn: false };
    mzRound(G.st); G.st.paint = mzPaint; G.arc = arcLoop(mzStep, () => 33); }
  function mzRound(s) { s.wave++; s.q = cmdQ(s); const N = Math.min(7, 4 + Math.floor(s.right / 3)); s.N = N; s.g = mzBuild(N); const M = N * 2 + 1; s.M = M;
    const cells = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) cells.push([x, y]); const far = cells.filter(([x, y]) => x + y >= N - 1).sort(() => Math.random() - .5);
    const o = shuf([s.q.w, ...s.q.d.slice(0, 2)]); s.pads = o.map((w, i) => { const [cx, cy] = far[i]; return { w, x: cx * 2 + 1.5, y: cy * 2 + 1.5, ok: w === s.q.w }; });
    s.holes = []; const hn = Math.min(6, Math.floor(s.right / 2)); for (const [cx, cy] of shuf(cells.filter(([x, y]) => x + y > 1 && !far.slice(0, 3).some(f => f[0] === x && f[1] === y))).slice(0, hn)) s.holes.push({ x: cx * 2 + 1.5, y: cy * 2 + 1.5 });
    s.bx = 1.5; s.by = 1.5; s.vx = 0; s.vy = 0; s.missed = false; setTxt("gm-lv", s.wave); }
  function mzStep() { const s = G.st, dt = .033; s.t += dt; if (s.flashT > 0) s.flashT--;
    const kx = (CK.p1.r || CK.p2.r ? 1 : 0) - (CK.p1.l || CK.p2.l ? 1 : 0), ky = (CK.p1.dn || CK.p2.dn ? 1 : 0) - (CK.p1.j || CK.p2.j ? 1 : 0); if (kx || ky) { s.ttx = kx * .22; s.tty = ky * .22; } else if (!s.drag && !s.tiltOn) { s.ttx *= .85; s.tty *= .85; }
    s.tx += (s.ttx - s.tx) * .25; s.ty += (s.tty - s.ty) * .25;
    if (s.fall > 0) { s.fall -= dt; if (s.fall <= 0) { s.bx = 1.5; s.by = 1.5; s.vx = s.vy = 0; } return; }
    const acc = 26 + Math.min(14, s.right); s.vx += Math.sin(s.tx) * acc * dt; s.vy += Math.sin(s.ty) * acc * dt; s.vx *= .985; s.vy *= .985; const r = .32;
    const wall = (gx, gy) => gx < 0 || gy < 0 || gx >= s.M || gy >= s.M || s.g[gy][gx] === 1;
    let nx = s.bx + s.vx * dt; if (wall(Math.floor(nx + Math.sign(s.vx) * r), Math.floor(s.by - r * .7)) || wall(Math.floor(nx + Math.sign(s.vx) * r), Math.floor(s.by + r * .7))) { s.vx *= -.35; nx = s.bx; } s.bx = nx;
    let ny = s.by + s.vy * dt; if (wall(Math.floor(s.bx - r * .7), Math.floor(ny + Math.sign(s.vy) * r)) || wall(Math.floor(s.bx + r * .7), Math.floor(ny + Math.sign(s.vy) * r))) { s.vy *= -.35; ny = s.by; } s.by = ny;
    for (const h of s.holes) if (Math.hypot(h.x - s.bx, h.y - s.by) < .42) { s.fall = 1; s.lives--; s.flashT = 10; flashMsg = "🕳️ The ball fell in a hole! · ¡Se cayó en un hoyo!"; setTxt("gm-fm", esc(flashMsg)); setTxt("gm-lives", "❤️".repeat(Math.max(0, s.lives))); if (s.lives <= 0) { finish(s.score, `${s.right} correct ✅ · maze ${s.wave}`); draw(); } return; }
    for (const p of s.pads) { if (p.gone) continue; if (Math.hypot(p.x - s.bx, p.y - s.by) < .55) { const lbl = `${s.q.es} = ${s.q.w}`;
        if (p.ok) { s.right++; const pts = 150 + s.wave * 10; s.score += pts; say(s.q.w); flashMsg = `✅ ${lbl}`; setTxt("gm-fm", esc(flashMsg)); setTxt("gm-sc", s.score); hit(true, lbl); if (G.st !== s) return; mzRound(s); return; }
        else { p.gone = true; s.flashT = 10; s.lives--; setTxt("gm-lives", "❤️".repeat(Math.max(0, s.lives))); flashMsg = `❌ ${p.w} ✗ · ${lbl}`; setTxt("gm-fm", esc(flashMsg)); if (!s.missed) { s.missed = true; hit(false, lbl); } if (G.st !== s) return; if (s.lives <= 0) { finish(s.score, `${s.right} correct ✅ · maze ${s.wave}`); draw(); return; } } } } }
  function mzPaint(cv) { const s = G.st, [W, H] = arcDims(640, 1.0, 300); const x = fitCv(cv, W, H);
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#1d2b53"); g.addColorStop(1, "#3b5998"); x.fillStyle = g; x.fillRect(0, 0, W, H);
    const M = s.M, cs = Math.min(W * .9, H * .78) / M, A = .55, D = M * cs * 2.2, ox = W / 2, oy = H * .55, ca = Math.cos(A), sa = Math.sin(A);
    const P = (bx, by, z) => { const X = (bx - M / 2) * cs, Y = (by - M / 2) * cs, Z = z * cs; const cx = Math.cos(s.tx), sx = Math.sin(s.tx), cy = Math.cos(s.ty), sy = Math.sin(s.ty);
      const X1 = X * cx + Z * sx, Z1 = -X * sx + Z * cx; const Y1 = Y * cy + Z1 * sy, Z2 = -Y * sy + Z1 * cy; const zv = D - Y1 * sa - Z2 * ca, f = D / zv; return [ox + X1 * f, oy + (Y1 * ca - Z2 * sa) * f]; };
    const quad = (pts, fill, stroke) => { x.beginPath(); pts.forEach((p, i) => x[i ? "lineTo" : "moveTo"](p[0], p[1])); x.closePath(); x.fillStyle = fill; x.fill(); if (stroke) { x.strokeStyle = stroke; x.lineWidth = 1; x.stroke(); } };
    quad([P(0, 0, 0), P(M, 0, 0), P(M, M, 0), P(0, M, 0)], "#d9c7a3", "#a8916a"); quad([P(0, M, 0), P(M, M, 0), P(M, M, -.6), P(0, M, -.6)], "#8a6d45");
    x.strokeStyle = "#c9b48c"; x.lineWidth = 1; for (let i = 1; i < M; i++) { const a = P(i, 0, 0), b = P(i, M, 0), c = P(0, i, 0), d = P(M, i, 0); x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.moveTo(c[0], c[1]); x.lineTo(d[0], d[1]); x.stroke(); }
    s.holes.forEach(h => { const c = P(h.x, h.y, 0), e = P(h.x + .42, h.y, 0), e2 = P(h.x, h.y + .42, 0); x.fillStyle = "#111"; x.beginPath(); x.ellipse(c[0], c[1], Math.abs(e[0] - c[0]), Math.abs(e2[1] - c[1]) + 1, 0, 0, 7); x.fill(); });
    s.pads.forEach((p, i) => { if (p.gone) return; const pts = [P(p.x - .5, p.y - .5, .01), P(p.x + .5, p.y - .5, .01), P(p.x + .5, p.y + .5, .01), P(p.x - .5, p.y + .5, .01)]; quad(pts, ["#ffd54a", "#7fffd4", "#ffb3e6"][i], "#13285f"); });
    const rows = []; for (let y = 0; y < M; y++) rows.push(y);
    const drawBall = () => { const c = P(s.bx, s.by, s.fall > 0 ? -s.fall * 0 : .32), sh2 = P(s.bx + .1, s.by + .1, 0), rr = Math.abs(P(s.bx + .32, s.by, .32)[0] - c[0]) * (s.fall > 0 ? s.fall : 1); x.fillStyle = "#0004"; x.beginPath(); x.ellipse(sh2[0], sh2[1], rr, rr * .5, 0, 0, 7); x.fill(); const gg = x.createRadialGradient(c[0] - rr * .35, c[1] - rr * .35, rr * .1, c[0], c[1], rr); gg.addColorStop(0, "#fff"); gg.addColorStop(.3, "#c0c7d1"); gg.addColorStop(1, "#4a5260"); x.fillStyle = gg; x.beginPath(); x.arc(c[0], c[1], Math.max(1, rr), 0, 7); x.fill(); };
    let ballDrawn = false;
    for (const y of rows) { for (let xx = 0; xx < M; xx++) { if (s.g[y][xx] !== 1) continue; const h = .9, t = [P(xx, y, h), P(xx + 1, y, h), P(xx + 1, y + 1, h), P(xx, y + 1, h)], fr = [P(xx, y + 1, h), P(xx + 1, y + 1, h), P(xx + 1, y + 1, 0), P(xx, y + 1, 0)];
        if (y + 1 >= M || s.g[y + 1][xx] !== 1) quad(fr, "#5d4632"); if (xx + 1 < M && xx + .5 < M / 2 && s.g[y][xx + 1] !== 1) quad([P(xx + 1, y, h), P(xx + 1, y + 1, h), P(xx + 1, y + 1, 0), P(xx + 1, y, 0)], "#4b3826"); if (xx > 0 && xx + .5 > M / 2 && s.g[y][xx - 1] !== 1) quad([P(xx, y, h), P(xx, y + 1, h), P(xx, y + 1, 0), P(xx, y, 0)], "#4b3826"); quad(t, "#7a5c3e", "#5d4632"); }
      if (!ballDrawn && s.by < y + 1) { drawBall(); ballDrawn = true; } }
    if (!ballDrawn) drawBall();
    s.pads.forEach(p => { if (p.gone) return; const c = P(p.x, p.y, 1.2); let fs = Math.max(10, cs * .55); x.font = `900 ${fs}px system-ui`; const tw = x.measureText(p.w).width + 10; x.fillStyle = "#fffaf0"; x.strokeStyle = "#13285f"; x.lineWidth = 2; x.beginPath(); x.roundRect ? x.roundRect(c[0] - tw / 2, c[1] - fs * .8, tw, fs * 1.6, 6) : x.rect(c[0] - tw / 2, c[1] - fs * .8, tw, fs * 1.6); x.fill(); x.stroke(); x.fillStyle = "#13285f"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(p.w, c[0], c[1] + 1); const b = P(p.x, p.y, .05); x.strokeStyle = "#13285f88"; x.beginPath(); x.moveTo(c[0], c[1] + fs * .8); x.lineTo(b[0], b[1]); x.stroke(); });
    const u = H / 300, pb = promptBar(x, W, u, s, "#13285fe6", "#fff"); teamBar(x, W, u, pb + 6);
    const jx = W - 46, jy = H - 46; x.strokeStyle = "#ffffff55"; x.lineWidth = 2; x.beginPath(); x.arc(jx, jy, 30, 0, 7); x.stroke(); x.fillStyle = "#ffffffaa"; x.beginPath(); x.arc(jx + s.tx / .22 * 22, jy + s.ty / .22 * 22, 9, 0, 7); x.fill();
    if (s.flashT > 0) { x.globalAlpha = .22; x.fillStyle = "#F04A4A"; x.fillRect(0, 0, W, H); x.globalAlpha = 1; } }
  function mzHTML() { const s = G.st; const tiltable = "DeviceOrientationEvent" in window && matchMedia("(pointer:coarse)").matches;
    return `<div class="gm-top"><b>🌀 Word Maze 3D · ${esc(lvLabel())}</b><span>⭐ <b id="gm-sc">${s.score}</b></span><span id="gm-lives">${"❤️".repeat(s.lives)}</span><span>Maze <b id="gm-lv">${s.wave}</b></span></div>
    <p class="gm-msg" id="gm-fm">${esc(flashMsg)}</p><div class="gm-arc mun"><div class="gm-cvw"><canvas id="gm-cv" data-g="cv" style="touch-action:none"></canvas></div></div>
    ${tiltable ? `<div class="gm-row" style="justify-content:center;margin:4px 0"><button type="button" class="gm-btn" data-mz="tilt">📱 ${s.tiltOn ? "Tilt ON" : "Use phone tilt · Inclinar el celular"}</button></div>` : ""}
    <p class="gm-help">Tilt the board to roll the ball. <b>Roll it onto the pad with the English word</b> for the Spanish word at the top. Wrong pad = lose a ❤️. Bigger mazes and 🕳️ holes come later — don't fall in! Keyboard: arrows / WASD · Mouse or finger: drag on the board like a joystick · Phone: tap 📱 to tilt your phone. · Inclina el tablero y lleva la bola a la palabra correcta.</p>`; }
  let MZD = null;
  document.addEventListener("pointerdown", ev => { if (G.game !== "mz" || !G.st || G.st.done) return; const b = ev.target.closest && ev.target.closest("[data-mz]"); if (b) { mzTilt(); return; } if (ev.target && ev.target.id === "gm-cv") { MZD = { id: ev.pointerId, x: ev.clientX, y: ev.clientY }; G.st.drag = true; ev.preventDefault(); } });
  document.addEventListener("pointermove", ev => { if (!MZD || MZD.id !== ev.pointerId || G.game !== "mz" || !G.st) return; const s = G.st; s.ttx = Math.max(-.3, Math.min(.3, (ev.clientX - MZD.x) / 300)); s.tty = Math.max(-.3, Math.min(.3, (ev.clientY - MZD.y) / 300)); ev.preventDefault(); }, { passive: false });
  document.addEventListener("pointerup", ev => { if (MZD && MZD.id === ev.pointerId) { MZD = null; if (G.st) G.st.drag = false; } });
  function mzTilt() { const s = G.st; const on = () => { s.tiltOn = true; window.addEventListener("deviceorientation", e => { if (G.game !== "mz" || !G.st || !G.st.tiltOn) return; const lsc = screen.orientation && Math.abs(screen.orientation.angle) === 90; const a = (lsc ? e.beta : e.gamma) || 0, b = ((lsc ? -e.gamma : e.beta) || 0) - (lsc ? 0 : 35); G.st.ttx = Math.max(-.3, Math.min(.3, a / 90)); G.st.tty = Math.max(-.3, Math.min(.3, b / 90)); }); draw(); };
    try { if (window.DeviceOrientationEvent && DeviceOrientationEvent.requestPermission) DeviceOrientationEvent.requestPermission().then(r => { if (r === "granted") on(); }).catch(() => { }); else on(); } catch (e) { } }
  function arcKey(a) { if (!G.st || G.st.done || G.paused) return; if (G.game === "cross") { crossMove(a); return; } if (G.game === "run") { runMove(a); return; } if (G.game === "inv" || G.game === "pinv") { invMove(a); return; } if (G.game === "tet") tetMove(a); else if (G.game === "mun") { if (a !== "rot" && a !== "drop") G.st.want = a; } }
  function arcAnswer(i) { const s = G.st; if (!s || !s.quiz) return; const q = s.quiz;
    if (i === q.a) { s.score += s.gain * 2; s.right++; s.lvl = Math.max(1, s.lvl - 1); say(q.ans); hit(true, q.w); s.msg = `✅ ${q.ans}`; }
    else { s.score += s.gain; hit(false, q.w); s.board.shift(); const row = Array(s.cols).fill("#5d6779"); row[Math.floor(Math.random() * s.cols)] = null; s.board.push(row); s.msg = `❌ ${q.ans}`; }
    s.quiz = null; if (s.cur) say(s.cur.word.w); }
  let INVP = null;
  const invTouch = ev => { const c = ev.target; const r = c.getBoundingClientRect(); const s = G.st; if (!s || s.done) return; s.tx = Math.max(.05, Math.min(.95, (ev.clientX - r.left) / r.width)); };
  document.addEventListener("pointerdown", ev => { if ((G.game === "inv" || G.game === "pinv") && ev.target && ev.target.id === "gm-cv") { INVP = ev.pointerId; invTouch(ev); if (G.st) invFire(G.st); ev.preventDefault(); } });
  document.addEventListener("pointermove", ev => { if (INVP === ev.pointerId && ev.target && ev.target.id === "gm-cv") { invTouch(ev); if (G.st) invFire(G.st); } });
  document.addEventListener("pointerup", ev => { if (INVP === ev.pointerId) INVP = null; });
  let SW = null;
  document.addEventListener("pointerdown", ev => { if (ev.target && ev.target.id === "gm-cv" && (G.game === "tet" || G.game === "mun" || G.game === "cross" || G.game === "run")) { SW = { x: ev.clientX, y: ev.clientY, t: Date.now() }; } });
  document.addEventListener("pointerup", ev => { if (!SW) return; const dx = ev.clientX - SW.x, dy = ev.clientY - SW.y, ax = Math.abs(dx), ay = Math.abs(dy); SW = null;
    if (Math.max(ax, ay) < 18) { if (G.game === "tet") arcKey("rot"); else if (G.game === "cross" || G.game === "run") arcKey("up"); return; }
    if (G.game === "tet") { if (ax > ay) { const n = Math.max(1, Math.round(ax / 28)); for (let k = 0; k < n; k++) arcKey(dx > 0 ? "right" : "left"); } else if (dy > 0) arcKey("drop"); else arcKey("rot"); }
    else arcKey(ax > ay ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up")); });

  /* ---------- render ---------- */
  let flashMsg = "", flashT = null;
  function flash(m) { flashMsg = m; clearTimeout(flashT); flashT = setTimeout(() => { flashMsg = ""; draw(); }, 1600); }
  /* ---- ⌨️ Word Typer: words fall with their translation; type them to shoot them down (phone: on-screen keyboard) ---- */
  const TYN = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const TYMODES = [["copy", "Copy · Copiar"], ["en", "🇲🇽→🇬🇧 Type English"], ["es", "🇬🇧→🇲🇽 Escribe español"]];
  let TYMODE = "copy";
  function typPool() { const ok = v => v && v.w && v.es && /^[a-z' ]+$/i.test(v.w) && v.w.length <= 14 && TYN(v.es).replace(/[^a-z' ]/g, "").length >= 2 && v.es.length <= 18;
    const p = cmdPool().map(v => ({ w: v.w.trim(), es: String(v.es).trim(), t: v.t })).filter(ok); const seen = new Set();
    return p.filter(v => { const k = v.w.toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; }); }
  function typNew() { curName(); const s = G.st = { mode: TYMODE, pool: typPool(), words: [], lasers: [], parts: [], pops: [], stars: Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), z: .3 + Math.random() * .7 })), score: 0, lives: 3, right: 0, wave: 1, left: 0, gap: 0, t: 0, lock: null, combo: 0, best: 0, keys: 0, miss: 0, flashT: 0, flashC: "", ang: -Math.PI / 2, msgT: 0 };
    typWave(s); s.paint = typPaint; G.arc = arcLoop(typStep, () => 33); }
  function typWave(s) { s.left = Math.min(22, 4 + s.wave * 2); s.gap = .6; s.msgT = 2; setTxt("gm-lv", s.wave); }
  function typDisp(s, v) { return s.mode === "es" ? [...String(v.es).normalize("NFC").toLowerCase()].filter(ch => /^[a-z' ]$/.test(TYN(ch))).join("").replace(/\s+/g, " ").trim() : v.w.toLowerCase(); }
  function typAns(s, v) { return TYN(typDisp(s, v)); }
  function typSpawn(s) { const used = new Set(s.words.filter(o => o.alive).map(o => o.v.w));
    const fl = new Set(s.words.filter(o => o.alive).map(o => o.a[0])); let c = s.pool.filter(v => !used.has(v.w) && !fl.has(typAns(s, v)[0])); if (!c.length) c = s.pool.filter(v => !used.has(v.w)); const v = pickR(c); if (!v) return;
    const d = typDisp(s, v), a = TYN(d), sp = (.045 + s.wave * .007) * (a.length > 8 ? .85 : 1) * (.85 + Math.random() * .3);
    s.words.push({ v, a, d, typed: 0, x: .12 + Math.random() * .76, y: .05, sp: Math.min(.16, sp), alive: true, ph: Math.random() * 6 }); s.left--; }
  function typStep() { const s = G.st, dt = .033; s.t += dt; if (s.msgT > 0) s.msgT -= dt;
    s.stars.forEach(st => { st.y += dt * .04 * st.z; if (st.y > 1) { st.y = 0; st.x = Math.random(); } });
    s.parts.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; }); s.parts = s.parts.filter(p => p.life > 0);
    s.pops.forEach(p => p.life -= dt); s.pops = s.pops.filter(p => p.life > 0); s.lasers.forEach(l => l.life -= dt); s.lasers = s.lasers.filter(l => l.life > 0);
    if (s.left > 0) { s.gap -= dt; if (s.gap <= 0) { typSpawn(s); s.gap = Math.max(.9, 2.6 - s.wave * .18) * (.7 + Math.random() * .6); } }
    for (const o of s.words) { if (!o.alive) continue; o.y += o.sp * dt; o.x += Math.sin(s.t * .9 + o.ph) * .0006;
      if (o.y > .86) { o.alive = false; if (s.lock === o) s.lock = null; s.lives--; s.combo = 0; s.flashT = 12; s.flashC = "#F04A4A"; boom(s, o, "#ff6b6b");
        const lbl = `${o.v.es} = ${o.v.w}`; flashMsg = `💥 ${lbl}`; setTxt("gm-fm", esc(flashMsg)); setTxt("gm-lives", "❤️".repeat(Math.max(0, s.lives))); hit(false, lbl); if (G.st !== s || s.done) return;
        if (s.lives <= 0) { finish(s.score, `${s.right} words ✅ · Wave ${s.wave} · ${s.keys ? Math.round(100 * (s.keys - s.miss) / s.keys) : 0}% accuracy`); draw(); return; } } }
    s.words = s.words.filter(o => o.alive);
    if (s.left <= 0 && !s.words.some(o => o.alive)) { s.wave++; s.score += 200 * (s.wave - 1); s.pops.push({ t: `🌊 Wave ${s.wave}!`, x: .5, y: .45, life: 1.4 }); setTxt("gm-sc", s.score); if (s.lives < 3 && s.wave % 3 === 1) { s.lives++; setTxt("gm-lives", "❤️".repeat(s.lives)); } typWave(s); } }
  function typKey(ch) { const s = G.st; if (!s || s.done || G.paused || G.game !== "typ") return; ch = TYN(ch); if (ch.length !== 1) return;
    if (!s.lock) { const c = s.words.filter(o => o.alive && o.a[o.typed] === ch && o.y > -.02).sort((a, b) => b.y - a.y); s.lock = c[0] || null; }
    s.keys++; const o = s.lock;
    if (o && o.alive && o.a[o.typed] === ch) { o.typed++; while (o.a[o.typed] === " ") o.typed++; s.score += 10; s.ang = Math.atan2(o.y - .92, (o.x - .5) * 1.25); s.lasers.push({ x: o.x, y: o.y, life: .12 }); try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const k = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime; k.type = "square"; k.frequency.setValueAtTime(1200 + o.typed * 60, t); g.gain.setValueAtTime(.025, t); g.gain.exponentialRampToValueAtTime(.001, t + .06); k.connect(g); g.connect(AC.destination); k.start(t); k.stop(t + .07); } catch (e) { }
      if (o.typed >= o.a.length) { o.alive = false; s.lock = null; s.right++; s.combo++; s.best = Math.max(s.best, s.combo); const mult = 1 + Math.min(4, Math.floor(s.combo / 5)), pts = 40 * s.wave * mult; s.score += pts; boom(s, o, "#ffd54a"); s.flashT = 5; s.flashC = "#3DC46B";
        s.pops.push({ t: `+${pts}${mult > 1 ? " ×" + mult : ""}`, x: o.x, y: o.y, life: .9 }); say(o.v.w); const lbl = `${o.v.es} = ${o.v.w}`; flashMsg = `✅ ${lbl}${s.combo >= 5 ? ` · 🔥 Combo ${s.combo}` : ""}`; setTxt("gm-fm", esc(flashMsg)); hit(true, lbl); if (G.st !== s || s.done) return; }
      setTxt("gm-sc", s.score); }
    else { s.miss++; s.combo = 0; s.flashT = 3; s.flashC = "#F5A524"; } }
  window.TD_TYP = () => G.game === "typ" && G.st && G.st.words ? G.st.words.filter(o => o.alive).map(o => o.a.slice(o.typed)) : [];
  function typDrop() { const s = G.st; if (s && s.lock) s.lock = null; }
  function typPaint(cv) { const s = G.st, [W, H] = arcDims(560, 1.2, 300), x = fitCv(cv, W, H);
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#060a1f"); g.addColorStop(1, "#10183f"); x.fillStyle = g; x.fillRect(0, 0, W, H);
    s.stars.forEach(st => { x.globalAlpha = st.z * .8; x.fillStyle = "#fff"; x.fillRect(st.x * W, st.y * H, st.z * 2, st.z * 2); }); x.globalAlpha = 1;
    x.fillStyle = "#3DC46B44"; x.fillRect(0, H * .86, W, 2);
    const tx = W / 2, ty = H * .93;
    x.strokeStyle = "#7fffb2"; s.lasers.forEach(l => { x.globalAlpha = l.life * 8; x.lineWidth = 3; x.beginPath(); x.moveTo(tx, ty); x.lineTo(l.x * W, l.y * H); x.stroke(); }); x.globalAlpha = 1;
    const big = Math.max(13, Math.min(26, Math.floor(W * .046))), sm = Math.max(10, Math.floor(big * .62));
    for (const o of s.words) { if (!o.alive) continue; const cx = o.x * W, cy = o.y * H, lock = s.lock === o;
      const shown = s.mode === "copy" ? o.d : [...o.d].map((c, i) => i < o.typed || c === " " || i === 0 ? c : "_").join("");
      const sub = s.mode === "es" ? "🇬🇧 " + o.v.w : "🇲🇽 " + o.v.es;
      x.font = `800 ${big}px ui-monospace,monospace`; const tw = x.measureText(shown).width; x.font = `600 ${sm}px system-ui`; const sw = x.measureText(sub).width; const bw = Math.max(tw, sw) + 20, bh = big + sm + 16;
      let bx = Math.max(4, Math.min(W - bw - 4, cx - bw / 2));
      x.fillStyle = lock ? "#1d3a8acc" : "#141c44cc"; x.strokeStyle = lock ? "#7fffb2" : "#5a6bd6"; x.lineWidth = lock ? 2.5 : 1.2; x.beginPath(); x.roundRect ? x.roundRect(bx, cy - bh / 2, bw, bh, 10) : x.rect(bx, cy - bh / 2, bw, bh); x.fill(); x.stroke();
      x.textBaseline = "middle"; x.textAlign = "left"; x.font = `800 ${big}px ui-monospace,monospace`; const lx = bx + (bw - tw) / 2, ly = cy - bh / 2 + 8 + big / 2;
      const done = shown.slice(0, o.typed), rest = shown.slice(o.typed); x.fillStyle = "#3DC46B"; x.fillText(done, lx, ly); x.fillStyle = "#fff"; x.fillText(rest, lx + x.measureText(done).width, ly);
      x.font = `600 ${sm}px system-ui`; x.fillStyle = "#ffd54a"; x.textAlign = "center"; x.fillText(sub, bx + bw / 2, ly + big / 2 + sm / 2 + 4); }
    s.parts.forEach(p => { x.globalAlpha = Math.max(0, p.life * 1.5); x.fillStyle = p.c; x.fillRect(p.x * W - 2, p.y * H - 2, 4, 4); }); x.globalAlpha = 1;
    x.save(); x.translate(tx, ty); x.rotate(s.ang + Math.PI / 2); x.fillStyle = "#e8eefc"; x.beginPath(); x.moveTo(0, -W * .045); x.lineTo(W * .03, W * .02); x.lineTo(-W * .03, W * .02); x.fill(); x.fillStyle = "#3DC46B"; x.beginPath(); x.arc(0, 0, W * .012, 0, 7); x.fill(); x.restore();
    s.pops.forEach(p => { x.globalAlpha = Math.min(1, p.life * 2); x.fillStyle = "#ffd54a"; x.textAlign = "center"; x.font = `900 ${Math.floor(W * .05)}px system-ui`; x.fillText(p.t, p.x * W, (p.y - (.9 - p.life) * .08) * H); }); x.globalAlpha = 1;
    if (s.msgT > 0) { x.globalAlpha = Math.min(1, s.msgT); x.fillStyle = "#fff"; x.textAlign = "center"; x.font = `900 ${Math.floor(W * .06)}px system-ui`; x.fillText(`Wave ${s.wave} · Oleada ${s.wave}`, W / 2, H * .4); x.globalAlpha = 1; }
    if (s.flashT > 0) { s.flashT--; x.globalAlpha = .18; x.fillStyle = s.flashC; x.fillRect(0, 0, W, H); x.globalAlpha = 1; } }
  function typHTML() { const s = G.st, touch = matchMedia("(pointer:coarse)").matches;
    const rows = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];
    const kb = `<div class="gm-pad gm-kb">${rows.map((r, i) => `<div class="gm-kr">${i === 2 ? `<button type="button" data-tk="drop" class="w">⤺</button>` : ""}${r.split("").map(c => `<button type="button" data-tk="${c}">${c}</button>`).join("")}${i === 2 ? `<button type="button" data-tk="'">'</button>` : ""}</div>`).join("")}<div class="gm-kr"><button type="button" data-tk=" " class="sp">space · espacio</button></div></div>`;
    return `<div class="gm-top"><b>⌨️ Word Typer · ${esc(lvLabel())}</b><span>⭐ <b id="gm-sc">${s.score}</b></span><span id="gm-lives">${"❤️".repeat(s.lives)}</span><span>🌊 <b id="gm-lv">${s.wave}</b></span></div>
    ${G.live ? "" : `<div class="gm-bar gm-tym">${TYMODES.map(m => `<button type="button" class="gm-src" data-tym="${m[0]}" aria-pressed="${s.mode === m[0]}">${m[1]}</button>`).join("")}</div>`}
    <p class="gm-msg" id="gm-fm">${esc(flashMsg)}</p>
    <div class="gm-arc mun"><div class="gm-cvw"><canvas id="gm-cv" data-g="cv" style="touch-action:none"></canvas></div></div>${touch ? kb : ""}
    <p class="gm-help">Words fall with their translation. <b>Type the word</b> to shoot it before it reaches the green line. The first letter you type locks on the lowest word that starts with it; Backspace (⤺) lets it go. Accents don't matter. <b>Copy</b> shows the whole word; <b>Type English</b> and <b>Escribe español</b> hide it after the first letter, so you must remember it. Every 5 words in a row = combo ×2, ×3… · Las palabras caen con su traducción: escríbelas para dispararles antes de que lleguen a la línea verde. Los acentos no cuentan.</p>`; }
  document.addEventListener("keydown", ev => { if (G.game !== "typ" || !G.st || G.st.done || ev.ctrlKey || ev.metaKey || ev.altKey) return; const t = ev.target; if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT")) return;
    if (ev.key === "Backspace" || ev.key === "Escape") { typDrop(); ev.preventDefault(); return; } if (ev.key.length === 1 && /[a-zñáéíóúü' ]/i.test(ev.key)) { typKey(ev.key); ev.preventDefault(); } });
  document.addEventListener("pointerdown", ev => { if (G.game !== "typ" || !G.st) return; const b = ev.target.closest && ev.target.closest("[data-tk],[data-tym]"); if (!b) return; ev.preventDefault();
    if (b.dataset.tym) { if (G.live) return; TYMODE = b.dataset.tym; if (G.arc) G.arc.stop(); flashMsg = ""; typNew(); draw(); return; }
    if (G.st.done) return; const k = b.dataset.tk; if (k === "drop") typDrop(); else typKey(k); b.classList.add("on"); setTimeout(() => b.classList.remove("on"), 90); });
  (function () { const st = document.createElement("style"); st.textContent = `.gm-pad.gm-kb,body.gm-full .gm-pad.gm-kb{display:flex!important;flex-direction:column;gap:6px;padding:6px 2px;margin:4px 0 0;position:static!important;width:auto!important;max-width:560px;margin-left:auto;margin-right:auto;opacity:1!important;pointer-events:auto;user-select:none;-webkit-user-select:none}.gm-pad.gm-kb .gm-kr{display:flex;gap:4px;justify-content:center}body .gm-pad.gm-kb button{flex:1 1 0;max-width:42px;min-width:0;width:auto;height:44px;border-radius:8px;border:1px solid var(--line,#ccd);background:var(--surface,#fff);color:var(--ink,#111);font:600 18px system-ui;padding:0;opacity:1;touch-action:manipulation;margin:0}body .gm-pad.gm-kb button.w{max-width:56px;flex:1.4 1 0}body .gm-pad.gm-kb button.sp{max-width:none;flex:1 1 auto;font-size:14px}body .gm-pad.gm-kb button.on{background:var(--accent,#1f4e9c);color:#fff}.gm-tym{flex-wrap:wrap}body.gm-full .gm-tym .gm-src{font-size:13px;padding:4px 10px;min-height:32px}`; document.head.appendChild(st); })();
  /* ---- ⚽ Zombie Goal: big-head soccer RPG. Dribble past zombies and kick into the goal with the right word. Level up as you score. ---- */
  const ZVW = 500, ZVH = 650, ZGX = [95, 250, 405], ZGW = 118;
  const ZSK = { up: 0, down: 0, left: 0, right: 0 };
  let ZSMODE = "z"; try { ZSMODE = localStorage.getItem("td-zsm") || "z"; } catch (e) { }
  function zsPool() { const p = cmdPool().filter(v => v && v.w && v.es && v.w.length <= 14 && String(v.es).length <= 26); const seen = new Set(); return p.filter(v => { const k = v.w.toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; }); }
  function zsNew() { if (!G.live && (ZSMODE === "cup" || ZSMODE === "fr")) return cupNew(); curName(); const s = G.st = { pool: zsPool(), score: 0, lives: 3, right: 0, xp: 0, lvl: 1, combo: 0, wave: 1, t: 0, parts: [], pops: [], shake: 0,
      p: { x: 250, y: 560, vx: 0, vy: 0, dx: 0, dy: -1, stun: 0, inv: 0, run: 0 }, b: { x: 250, y: 535, vx: 0, vy: 0, own: true, cd: 0 }, zs: [], joy: null, kickT: 0, q: null, opts: [], goalT: 0 };
    zsQ(s); zsSpawn(s, 2); s.paint = zsPaint; G.arc = arcLoop(zsStep, () => 33); }
  function zsQ(s) { const v = pickR(s.pool); if (!v) return; const others = shuf(s.pool.filter(o => o.w !== v.w && o.es !== v.es)).slice(0, 2); s.q = v; s.opts = shuf([v, ...others]);
    flashMsg = `⚽ ${v.es}  →  ?`; setTxt("gm-fm", esc(flashMsg)); }
  function zsSpawn(s, n) { for (let i = 0; i < n; i++) { const side = Math.random() < .5; s.zs.push({ x: side ? 30 + Math.random() * 120 : 350 + Math.random() * 120, y: 140 + Math.random() * 220, ko: 0, ph: Math.random() * 6, hue: Math.floor(Math.random() * 3) }); } }
  function zsKick() { const s = G.st; if (!s || s.done || G.paused || G.game !== "zs") return; if (s.cup !== undefined) { cupKick(s); return; } const b = s.b, p = s.p; if (!b.own || p.stun > 0) return;
    const m = Math.hypot(p.dx, p.dy) || 1, pw = 560 + s.lvl * 22; b.own = false; b.cd = .35; b.vx = p.dx / m * pw; b.vy = p.dy / m * pw; s.kickT = .25;
    try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const k = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime; k.type = "triangle"; k.frequency.setValueAtTime(180, t); k.frequency.exponentialRampToValueAtTime(70, t + .12); g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + .14); k.connect(g); g.connect(AC.destination); k.start(t); k.stop(t + .15); } catch (e) { } }
  window.TD_CD = () => G.game === "cdy" ? G.st : null;
  window.TD_ZS = () => G.game === "zs" ? G.st : null;
  function zsHurt(s, why) { const p = s.p; if (p.inv > 0) return; s.lives--; p.inv = 1.6; p.stun = .5; s.combo = 0; s.shake = 8; setTxt("gm-lives", "❤️".repeat(Math.max(0, s.lives)));
    if (s.b.own) { s.b.own = false; s.b.cd = .6; const a = Math.random() * 6.28; s.b.vx = Math.cos(a) * 260; s.b.vy = Math.sin(a) * 260; }
    if (s.lives <= 0) { finish(s.score, `${s.right} goals ⚽ · Level ${s.lvl} · Wave ${s.wave}`); draw(); } }
  function zsGoal(s, i) { const o = s.opts[i], ok = o === s.q, v = s.q, lbl = `${v.es} = ${v.w}`; s.goalT = 1.2;
    if (ok) { s.right++; s.combo++; const mult = 1 + Math.min(4, Math.floor(s.combo / 3)), pts = 100 * mult; s.score += pts; s.xp += 25; boomAt(s, ZGX[i], 30, "#ffd54a", 30); s.pops.push({ t: `GOOOL! +${pts}${mult > 1 ? " ×" + mult : ""}`, x: 250, y: 300, life: 1.4, c: "#ffd54a" });
      say(v.w); flashMsg = `✅ ${lbl}${s.combo >= 3 ? ` · 🔥 ×${mult}` : ""}`; hit(true, lbl);
      if (s.xp >= s.lvl * 100) { s.xp -= s.lvl * 100; s.lvl++; s.pops.push({ t: `⭐ Level ${s.lvl}! Faster & stronger`, x: 250, y: 360, life: 1.8, c: "#7fffb2" }); setTxt("gm-lv", s.lvl); }
      if (s.right % 4 === 0) { s.wave++; zsSpawn(s, 1); } }
    else { s.combo = 0; s.pops.push({ t: `✗ ${o.w}`, x: ZGX[i], y: 90, life: 1.2, c: "#ff6b6b" }); flashMsg = `❌ ${v.es} = ${v.w} (no ${o.w})`; hit(false, lbl); zsHurt(s, "goal"); }
    setTxt("gm-fm", esc(flashMsg)); setTxt("gm-sc", s.score); if (G.st !== s || s.done) return;
    s.b = { x: s.p.x, y: s.p.y - 25, vx: 0, vy: 0, own: true, cd: 0 }; s.zs.forEach(z => { if (z.y > 380) z.y = 200 + Math.random() * 100; }); zsQ(s); }
  function zsStep() { const s = G.st, dt = .033, p = s.p, b = s.b; s.t += dt;
    if (G.live && G.live.pos) { s.posT = (s.posT || 0) - dt; if (s.posT <= 0) { s.posT = 1; try { G.live.pos({ g: "zs", x: Math.round(p.x), y: Math.round(p.y), bx: Math.round(b.x), by: Math.round(b.y), l: s.lives, s: s.score, t: Date.now() }); } catch (e) { } } } if (s.shake > 0) s.shake *= .85; if (s.goalT > 0) s.goalT -= dt; if (s.kickT > 0) s.kickT -= dt;
    s.parts.forEach(q => { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 300 * dt; q.life -= dt; }); s.parts = s.parts.filter(q => q.life > 0); s.pops.forEach(q => q.life -= dt); s.pops = s.pops.filter(q => q.life > 0);
    let ix = ZSK.right - ZSK.left, iy = ZSK.down - ZSK.up; if (s.joy) { ix = s.joy.dx; iy = s.joy.dy; }
    const il = Math.hypot(ix, iy); if (p.inv > 0) p.inv -= dt;
    if (p.stun > 0) p.stun -= dt; else if (il > .15) { const sp = 150 + s.lvl * 10; p.x += ix / Math.max(1, il) * sp * dt; p.y += iy / Math.max(1, il) * sp * dt; p.dx = ix; p.dy = iy; p.run += dt * 10; }
    p.x = Math.max(20, Math.min(ZVW - 20, p.x)); p.y = Math.max(60, Math.min(ZVH - 20, p.y));
    if (b.cd > 0) b.cd -= dt;
    if (b.own) { const m = Math.hypot(p.dx, p.dy) || 1, off = p.dy / m < -.3 ? 40 : 26; b.x = p.x + p.dx / m * off; b.y = p.y + p.dy / m * off + 6; }
    else { b.x += b.vx * dt; b.y += b.vy * dt; const f = Math.pow(.2, dt); b.vx *= f; b.vy *= f;
      if (b.x < 10) { b.x = 10; b.vx = Math.abs(b.vx) * .7; } if (b.x > ZVW - 10) { b.x = ZVW - 10; b.vx = -Math.abs(b.vx) * .7; } if (b.y > ZVH - 10) { b.y = ZVH - 10; b.vy = -Math.abs(b.vy) * .7; }
      if (b.y < 26) { const gi = ZGX.findIndex(gx => Math.abs(b.x - gx) < ZGW / 2 - 8); if (gi >= 0 && b.y < 14) { zsGoal(s, gi); return; } if (gi < 0) { b.y = 26; b.vy = Math.abs(b.vy) * .7; } }
      if (b.cd <= 0 && Math.hypot(b.x - p.x, b.y - p.y) < 30 && p.stun <= 0) b.own = true; }
    const zsp = 34 + s.wave * 6 + s.lvl * 2;
    for (const z of s.zs) { if (z.ko > 0) { z.ko -= dt; continue; } const tx = b.own ? p.x : b.x, ty = b.own ? p.y : b.y, d = Math.hypot(tx - z.x, ty - z.y) || 1;
      z.x += (tx - z.x) / d * zsp * dt + Math.sin(s.t * 2 + z.ph) * 12 * dt; z.y += (ty - z.y) / d * zsp * dt;
      if (!b.own && Math.hypot(b.x - z.x, b.y - z.y) < 26) { const bs = Math.hypot(b.vx, b.vy); if (bs > 220) { z.ko = 3.5; s.xp += 5; s.score += 15; setTxt("gm-sc", s.score); boomAt(s, z.x, z.y, "#7bdc5a", 14); s.pops.push({ t: "💥 +15", x: z.x, y: z.y - 20, life: .8, c: "#7bdc5a" }); b.vx *= -.5; b.vy *= -.5; } else { b.vx = (b.x - z.x) * 6; b.vy = (b.y - z.y) * 6; b.cd = .2; } }
      if (Math.hypot(p.x - z.x, p.y - z.y) < 30) { zsHurt(s, "zombie"); if (G.st !== s || s.done) return; z.ko = 1.2; } }
    for (let i = 0; i < s.zs.length; i++) for (let j = i + 1; j < s.zs.length; j++) { const a = s.zs[i], c = s.zs[j], d = Math.hypot(a.x - c.x, a.y - c.y); if (d < 34 && d > 0) { const k = (34 - d) / 2 / d; a.x -= (c.x - a.x) * k; a.y -= (c.y - a.y) * k; c.x += (c.x - a.x) * k; c.y += (c.y - a.y) * k; } } }
  function zsHead(x, cx, cy, r, skin, hair, zombie, dir, ko) {
    x.fillStyle = "rgba(0,0,0,.18)"; x.beginPath(); x.ellipse(cx, cy + r * 1.9, r * .9, r * .3, 0, 0, 7); x.fill();
    x.fillStyle = zombie ? "#5b6b3a" : "#1f4e9c"; x.fillRect(cx - r * .45, cy + r * .7, r * .9, r * .9);
    x.fillStyle = skin; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); x.strokeStyle = "rgba(0,0,0,.35)"; x.lineWidth = 1.5; x.stroke();
    x.fillStyle = hair; x.beginPath(); x.arc(cx, cy - r * .15, r, Math.PI * 1.05, Math.PI * 1.95); x.fill();
    const ex = (dir || 0) * r * .18;
    if (zombie) { x.strokeStyle = ko ? "#222" : "#c00"; x.lineWidth = 2; [-1, 1].forEach(sd => { const ox = cx + sd * r * .38 + ex, oy = cy + r * .05; if (ko) { x.beginPath(); x.moveTo(ox - 4, oy - 4); x.lineTo(ox + 4, oy + 4); x.moveTo(ox + 4, oy - 4); x.lineTo(ox - 4, oy + 4); x.stroke(); } else { x.fillStyle = "#ffeb3b"; x.beginPath(); x.arc(ox, oy, r * .17, 0, 7); x.fill(); x.fillStyle = "#c00"; x.beginPath(); x.arc(ox, oy, r * .07, 0, 7); x.fill(); } });
      x.strokeStyle = "#2a2"; x.beginPath(); x.moveTo(cx - r * .35, cy + r * .5); for (let i = 0; i < 5; i++) x.lineTo(cx - r * .35 + i * r * .175, cy + r * (i % 2 ? .42 : .55)); x.stroke(); }
    else { x.fillStyle = "#fff"; [-1, 1].forEach(sd => { x.beginPath(); x.arc(cx + sd * r * .36 + ex, cy + r * .02, r * .2, 0, 7); x.fill(); }); x.fillStyle = "#111"; [-1, 1].forEach(sd => { x.beginPath(); x.arc(cx + sd * r * .36 + ex * 1.6, cy + r * .04, r * .09, 0, 7); x.fill(); });
      x.strokeStyle = "#7a2b18"; x.lineWidth = 2; x.beginPath(); x.arc(cx + ex, cy + r * .38, r * .25, .15 * Math.PI, .85 * Math.PI); x.stroke(); } }
  function zsPaint(cv) { const s = G.st, [W, H] = arcDims(560, 1.3, 320), x = fitCv(cv, W, H), k = Math.min(W / ZVW, H / ZVH), ox = (W - ZVW * k) / 2 + (s.shake > .5 ? (Math.random() - .5) * s.shake : 0), oy = (H - ZVH * k) / 2;
    x.fillStyle = "#1e5b2a"; x.fillRect(0, 0, W, H); x.save(); x.translate(ox, oy); x.scale(k, k);
    for (let i = 0; i < 10; i++) { x.fillStyle = i % 2 ? "#2f8a3e" : "#34953f"; x.fillRect(0, i * ZVH / 10, ZVW, ZVH / 10); }
    x.strokeStyle = "rgba(255,255,255,.7)"; x.lineWidth = 3; x.strokeRect(6, 6, ZVW - 12, ZVH - 12); x.beginPath(); x.moveTo(6, ZVH * .62); x.lineTo(ZVW - 6, ZVH * .62); x.stroke(); x.beginPath(); x.arc(ZVW / 2, ZVH * .62, 55, 0, 7); x.stroke(); x.strokeRect(110, 6, 280, 110);
    const fs = 15;
    ZGX.forEach((gx, i) => { const o = s.opts[i]; x.fillStyle = "rgba(255,255,255,.18)"; x.fillRect(gx - ZGW / 2, 0, ZGW, 22); x.strokeStyle = "#fff"; x.lineWidth = 4; x.beginPath(); x.moveTo(gx - ZGW / 2, 26); x.lineTo(gx - ZGW / 2, 0); x.moveTo(gx + ZGW / 2, 26); x.lineTo(gx + ZGW / 2, 0); x.moveTo(gx - ZGW / 2, 24); x.lineTo(gx + ZGW / 2, 24); x.stroke();
      x.strokeStyle = "rgba(255,255,255,.35)"; x.lineWidth = 1; for (let j = 1; j < 8; j++) { x.beginPath(); x.moveTo(gx - ZGW / 2 + j * ZGW / 8, 0); x.lineTo(gx - ZGW / 2 + j * ZGW / 8, 24); x.stroke(); }
      if (o) { x.font = `800 ${fs}px system-ui`; x.textAlign = "center"; x.textBaseline = "middle"; const t = o.w, tw = Math.min(ZGW + 20, x.measureText(t).width + 16); x.fillStyle = "#0f172aee"; x.beginPath(); x.roundRect ? x.roundRect(gx - tw / 2, 32, tw, 26, 8) : x.rect(gx - tw / 2, 32, tw, 26); x.fill(); x.fillStyle = "#fff"; x.fillText(t, gx, 46, ZGW + 12); } });
    if (s.q) { x.font = `800 17px system-ui`; x.textAlign = "center"; const t = `🇲🇽 ${s.q.es}`, tw = x.measureText(t).width + 24; x.fillStyle = "#ffd54aee"; x.beginPath(); x.roundRect ? x.roundRect(ZVW / 2 - tw / 2, 70, tw, 30, 10) : x.rect(ZVW / 2 - tw / 2, 70, tw, 30); x.fill(); x.fillStyle = "#0f172a"; x.fillText(t, ZVW / 2, 86); }
    s.zs.slice().sort((a, c) => a.y - c.y).forEach(z => { x.globalAlpha = z.ko > 0 ? .55 : 1; zsHead(x, z.x, z.y - 14 + (z.ko > 0 ? 6 : Math.sin(s.t * 6 + z.ph) * 1.5), 17, ["#8fbf6a", "#9ccf7a", "#7fae5c"][z.hue], "#3b4a2a", true, 0, z.ko > 0); x.globalAlpha = 1; });
    zsGhosts(x, s);
    const p = s.p, b = s.b; x.globalAlpha = p.inv > 0 && Math.floor(s.t * 10) % 2 ? .45 : 1; zsHead(x, p.x, p.y - 16 + Math.abs(Math.sin(p.run)) * -2, 19, "#f1c27d", "#3b2414", false, Math.max(-1, Math.min(1, p.dx)), false); x.globalAlpha = 1;
    if (p.stun > 0) { x.font = "18px system-ui"; x.fillText("💫", p.x, p.y - 44); }
    x.fillStyle = "rgba(0,0,0,.25)"; x.beginPath(); x.ellipse(b.x, b.y + 8, 9, 3, 0, 0, 7); x.fill(); x.fillStyle = "#fff"; x.beginPath(); x.arc(b.x, b.y, 9, 0, 7); x.fill(); x.strokeStyle = "#111"; x.lineWidth = 1.5; x.stroke(); x.fillStyle = "#111"; x.beginPath(); x.arc(b.x, b.y, 3.2, 0, 7); x.fill();
    s.parts.forEach(q => { x.globalAlpha = Math.max(0, q.life * 1.6); x.fillStyle = q.c; x.fillRect(q.x - 3, q.y - 3, 6, 6); }); x.globalAlpha = 1;
    s.pops.forEach(q => { x.globalAlpha = Math.min(1, q.life * 1.5); x.fillStyle = q.c; x.font = "900 22px system-ui"; x.textAlign = "center"; x.strokeStyle = "#0008"; x.lineWidth = 4; x.strokeText(q.t, q.x, q.y - (1.4 - q.life) * 30); x.fillText(q.t, q.x, q.y - (1.4 - q.life) * 30); }); x.globalAlpha = 1;
    zsTeamBar(x);
    x.fillStyle = "#0f172acc"; x.fillRect(10, ZVH - 22, 160, 12); x.fillStyle = "#7fffb2"; x.fillRect(10, ZVH - 22, 160 * Math.min(1, s.xp / (s.lvl * 100)), 12); x.fillStyle = "#fff"; x.font = "700 11px system-ui"; x.textAlign = "left"; x.fillText(`XP · Lv ${s.lvl}`, 14, ZVH - 16);
    x.restore();
    if (s.joy) { x.globalAlpha = .35; x.fillStyle = "#fff"; x.beginPath(); x.arc(s.joy.ox, s.joy.oy, 46, 0, 7); x.fill(); x.globalAlpha = .7; x.beginPath(); x.arc(s.joy.ox + s.joy.dx * 40, s.joy.oy + s.joy.dy * 40, 22, 0, 7); x.fill(); x.globalAlpha = 1; }
    if (matchMedia("(pointer:coarse)").matches) { const r = Math.min(46, W * .11), bx = W - r - 16, by = H - r - 16; x.globalAlpha = s.kickT > 0 ? .95 : .7; x.fillStyle = "#ffd54a"; x.beginPath(); x.arc(bx, by, r, 0, 7); x.fill(); x.globalAlpha = 1; x.fillStyle = "#0f172a"; x.font = `900 ${Math.floor(r * .5)}px system-ui`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("⚽", bx, by - r * .12); x.font = `800 ${Math.floor(r * .26)}px system-ui`; x.fillText("KICK", bx, by + r * .42); s.kb = { x: bx, y: by, r }; } }
  const ZTC = { r: ["#e21b3c", "🔴", "Red · Rojo"], b: ["#1368ce", "🔵", "Blue · Azul"] };
  function zsGhosts(x, s) { if (!G.live || !G.peers || !G.peers.length) return; const now2 = Date.now(), PC = ["#8e44ad", "#16a085", "#d35400", "#2c3e50", "#c0392b", "#27ae60", "#2980b9", "#f39c12"]; G.gh = G.gh || {};
    G.peers.forEach((pr, i) => { const c = pr.cx; if (!c || c.g !== "zs" || now2 - c.t > 9000 || c.l <= 0) return; const gh = G.gh[pr.id] || (G.gh[pr.id] = { x: c.x, y: c.y, bx: c.bx, by: c.by }); gh.x += (c.x - gh.x) * .06; gh.y += (c.y - gh.y) * .06; gh.bx += ((c.bx || c.x) - gh.bx) * .06; gh.by += ((c.by || c.y) - gh.by) * .06;
      const col = pr.tm && ZTC[pr.tm] ? ZTC[pr.tm][0] : PC[i % PC.length]; x.globalAlpha = .55; x.fillStyle = "#fff"; x.beginPath(); x.arc(gh.bx, gh.by, 6, 0, 7); x.fill();
      x.fillStyle = col; x.fillRect(gh.x - 8, gh.y - 4, 16, 16); x.beginPath(); x.arc(gh.x, gh.y - 14, 14, 0, 7); x.fill(); x.globalAlpha = .9; x.font = "700 11px system-ui"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = "#fff"; x.strokeStyle = "#0009"; x.lineWidth = 3; const nm = String(pr.name || "").split(" ")[0]; x.strokeText(nm, gh.x, gh.y - 36); x.fillText(nm, gh.x, gh.y - 36); x.globalAlpha = 1; }); }
  function zsTeamBar(x) { const t = G.live && G.zteam; if (!t || !t.on) return; const W = 300, X = ZVW / 2 - W / 2, Y = ZVH - 70; x.fillStyle = "#0f172ae0"; x.beginPath(); x.roundRect ? x.roundRect(X, Y, W, 34, 12) : x.rect(X, Y, W, 34); x.fill();
    x.fillStyle = ZTC.r[0]; x.fillRect(X + 6, Y + 6, 10, 22); x.fillStyle = ZTC.b[0]; x.fillRect(X + W - 16, Y + 6, 10, 22); x.font = "800 16px system-ui"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = "#fff";
    x.fillText(`Red ${t.r}  –  ${t.b} Blue`, ZVW / 2, Y + 17); if (t.mine && ZTC[t.mine]) { x.font = "700 11px system-ui"; x.fillStyle = ZTC[t.mine][0]; x.fillText(`You · Tú: ${ZTC[t.mine][1]} ${ZTC[t.mine][2]}`, ZVW / 2, Y - 10); } }
  function zsHTML() { const s = G.st; if (s.cup !== undefined) return zsModes() + cupHTML();
    return zsModes() + `<div class="gm-top"><b>⚽ Zombie Goal · ${esc(lvLabel())}</b><span>⭐ <b id="gm-sc">${s.score}</b></span><span id="gm-lives">${"❤️".repeat(s.lives)}</span><span>🏅 Lv <b id="gm-lv">${s.lvl}</b></span></div>
    <p class="gm-msg" id="gm-fm">${esc(flashMsg)}</p>
    <div class="gm-arc mun"><div class="gm-cvw"><canvas id="gm-cv" data-g="cv" style="touch-action:none"></canvas></div></div>
    <p class="gm-help">Dribble the ball past the zombies and kick it into the goal with the <b>English word</b> for the yellow word. Kick the ball at a zombie to knock it out. Every goal gives XP: level up to run faster and kick harder. <b>PC:</b> arrows or WASD to move, Space to kick. <b>Phone:</b> drag on the left to move, tap ⚽ KICK. · Lleva el balón entre los zombis y mete gol en la portería con la palabra correcta en inglés. Patea a los zombis para noquearlos. Cada gol da XP para subir de nivel.</p>`; }
  document.addEventListener("keydown", ev => { if (G.game !== "zs" || !G.st || G.st.done) return; const t = ev.target; if (t && /INPUT|TEXTAREA|SELECT/.test(t.tagName)) return; const k = ev.key.toLowerCase();
    const m = { arrowup: "up", w: "up", arrowdown: "down", s: "down", arrowleft: "left", a: "left", arrowright: "right", d: "right" }[k]; if (m) { ZSK[m] = 1; ev.preventDefault(); } else if (k === " " || k === "enter") { zsKick(); ev.preventDefault(); } else if ((k === "q" || k === "shift" || k === "e") && G.st.cup !== undefined) { cupSwitch(); ev.preventDefault(); } });
  document.addEventListener("keyup", ev => { const k = ev.key.toLowerCase(), m = { arrowup: "up", w: "up", arrowdown: "down", s: "down", arrowleft: "left", a: "left", arrowright: "right", d: "right" }[k]; if (m) ZSK[m] = 0; });
  (function () { let jid = null; const pos = (ev, cv) => { const r = cv.getBoundingClientRect(); return [ev.clientX - r.left, ev.clientY - r.top]; };
    document.addEventListener("pointerdown", ev => { if (G.game !== "zs" || !G.st || G.st.done || ev.target.id !== "gm-cv") return; const s = G.st, cv = ev.target, [px, py] = pos(ev, cv); ev.preventDefault();
      if (s.sb && Math.hypot(px - s.sb.x, py - s.sb.y) < s.sb.r * 1.2) { cupSwitch(); return; }
      if (s.kb && Math.hypot(px - s.kb.x, py - s.kb.y) < s.kb.r * 1.3) { zsKick(); return; }
      if (ev.pointerType === "mouse") { zsKick(); return; }
      jid = ev.pointerId; s.joy = { ox: px, oy: py, dx: 0, dy: 0 }; try { cv.setPointerCapture(ev.pointerId); } catch (e) { } }, { passive: false });
    document.addEventListener("pointermove", ev => { const s = G.st; if (G.game !== "zs" || !s || !s.joy || ev.pointerId !== jid) return; const cv = document.getElementById("gm-cv"); if (!cv) return; const [px, py] = pos(ev, cv), dx = (px - s.joy.ox) / 40, dy = (py - s.joy.oy) / 40, l = Math.hypot(dx, dy); s.joy.dx = l > 1 ? dx / l : dx; s.joy.dy = l > 1 ? dy / l : dy; });
    const end = ev => { const s = G.st; if (ev.pointerId === jid) { jid = null; if (s) s.joy = null; } }; document.addEventListener("pointerup", end); document.addEventListener("pointercancel", end); })();
  /* ---- 🏆 Zombie Goal · Tournament (FIFA style): pick a national team, play a knockout cup (quarterfinal → semifinal → final), penalties on a draw. ---- */
  const ZT = [["mx", "🇲🇽", "México", "#0b7a3e", "#ffffff", 2], ["ar", "🇦🇷", "Argentina", "#7cb6e8", "#ffffff", 3], ["br", "🇧🇷", "Brasil", "#f6d21a", "#0b7a3e", 3], ["es", "🇪🇸", "España", "#c8102e", "#f1bf00", 2],
    ["fr", "🇫🇷", "Francia", "#1f3a93", "#ffffff", 3], ["de", "🇩🇪", "Alemania", "#f4f4f4", "#111111", 2], ["jp", "🇯🇵", "Japón", "#1d3f9e", "#ffffff", 1], ["us", "🇺🇸", "USA", "#ffffff", "#b22234", 1],
    ["co", "🇨🇴", "Colombia", "#fcd116", "#003893", 1], ["pt", "🇵🇹", "Portugal", "#a3142e", "#0b6b3a", 2], ["it", "🇮🇹", "Italia", "#1a56b8", "#ffffff", 2], ["gb", "🏴", "Inglaterra", "#ffffff", "#1d2a6b", 2]];
  const ZTm = id => ZT.find(t => t[0] === id) || ZT[0];
  const ZRN = ["Quarterfinal · Cuartos de final", "Semifinal", "Final"];
  const ZDUR = 120, ZGL = 170, ZGR = 330;
  const cupLoad = () => { try { return JSON.parse(localStorage.getItem("td-zcup") || "null"); } catch (e) { return null; } };
  const cupSave = c => { try { localStorage.setItem("td-zcup", JSON.stringify(c)); } catch (e) { } };
  const cupTrophies = () => { try { return +localStorage.getItem("td-zcup-wins") || 0; } catch (e) { return 0; } };
  function cupNew() { curName(); if (ZSMODE === "fr") { const s = G.st = { cup: null, fr: true, ph: "team", pool: zsPool(), score: 0, t: 0, parts: [], pops: [], shake: 0, joy: null, kickT: 0, q: null, opts: [], right: 0 }; s.paint = cupPaint; G.arc = arcLoop(cupStep, () => 33); return; }
    const c = cupLoad(); const s = G.st = { cup: c && !c.over ? c : null, ph: c && !c.over ? "bracket" : "team", pool: zsPool(), score: c && !c.over ? c.pts || 0 : 0, t: 0, parts: [], pops: [], shake: 0, joy: null, kickT: 0, q: null, opts: [], right: 0 };
    s.paint = cupPaint; G.arc = arcLoop(cupStep, () => 33); }
  function cupPick(id) { const s = G.st; if (s.fr) { s.cup = { me: id, fr: true, rd: 0, res: [[], [], []], pts: 0, gf: 0, ga: 0, over: false }; s.ph = "rival"; flashMsg = ""; draw(); return; } const others = shuf(ZT.filter(t => t[0] !== id)).slice(0, 7).map(t => t[0]), br = shuf([id, ...others]);
    s.cup = { me: id, br, rd: 0, alive: br.slice(), res: [[], [], []], pts: 0, gf: 0, ga: 0, over: false }; s.score = 0; cupSave(s.cup); s.ph = "bracket"; flashMsg = ""; draw(); }
  function cupSim(a, b) { const sa = ZTm(a)[5], sb = ZTm(b)[5]; let ga = 0, gb2 = 0; for (let i = 0; i < 5; i++) { if (Math.random() < .16 + sa * .07) ga++; if (Math.random() < .16 + sb * .07) gb2++; } let pen = "";
    if (ga === gb2) { const w = Math.random() < .5 + (sa - sb) * .1; pen = w ? "a" : "b"; } return { a, b, ga, gb: gb2, pen, w: ga > gb2 || pen === "a" ? a : b }; }
  function cupOpp(c) { if (c.fr) return c.opp; const i = c.alive.indexOf(c.me); return c.alive[i % 2 ? i - 1 : i + 1]; }
  function cupMatch() { const s = G.st, c = s.cup, op = cupOpp(c), str = ZTm(op)[5] + c.rd, H = ZVH;
    const mk = (x, y) => ({ x, y, hx: x, hy: y, st: 0, cd: 0, run: Math.random() * 6 });
    s.m = { op, str, t: 0, gm: 0, go: 0, mates: [mk(90, 470), mk(410, 470), mk(250, 545)], rivs: [mk(110, 230), mk(390, 230), mk(250, 200), mk(250, 120)], rk: mk(250, 34), mk: mk(250, H - 30), kick: "me", pause: 1.2, own: null, last: null };
    s.p = { x: 250, y: 360, dx: 0, dy: -1, stun: 0, inv: 0, run: 0, k: 0 }; s.m.mates.forEach((e, i) => e.k = i + 1); s.swCd = 0; s.swT = 0; s.b = { x: 250, y: 335, vx: 0, vy: 0, cd: 0 }; s.m.own = s.p; s.ph = "match"; s.pens = null; zsQ(s); draw(); }
  function cupReset(s, who) { const m = s.m; m.mates.forEach(e => { e.x = e.hx; e.y = e.hy; e.st = 0; }); m.rivs.forEach(e => { e.x = e.hx; e.y = e.hy; e.st = 0; }); m.rk.x = 250; m.mk.x = 250; m.pause = 1.2; m.hold = 0;
    if (who === "me") { s.p.x = 250; s.p.y = 360; s.b = { x: 250, y: 335, vx: 0, vy: 0, cd: 0 }; m.own = s.p; } else { s.p.x = 250; s.p.y = 420; const r = m.rivs[2]; r.x = 250; r.y = 300; s.b = { x: 250, y: 320, vx: 0, vy: 0, cd: 0 }; m.own = r; } }
  function cupKick(s) { const m = s.m; if (!m || m.own !== s.p || s.p.stun > 0 || m.pause > 0) return; const p = s.p, l = Math.hypot(p.dx, p.dy) || 1, pw = 600; m.own = null; m.shot = "me"; m.last = "me"; s.b.cd = .3; s.b.vx = p.dx / l * pw; s.b.vy = p.dy / l * pw; s.kickT = .25;
    try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const k = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime; k.type = "triangle"; k.frequency.setValueAtTime(180, t); k.frequency.exponentialRampToValueAtTime(70, t + .12); g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + .14); k.connect(g); g.connect(AC.destination); k.start(t); k.stop(t + .15); } catch (e) { } }
  function cupShoot(s, e, tx, ty, pw, shot) { const m = s.m; m.shot = shot || null; const d = Math.hypot(tx - e.x, ty - e.y) || 1; m.own = null; m.last = s.m.rivs.includes(e) || e === m.rk ? "op" : "me"; s.b.cd = .35; s.b.vx = (tx - e.x) / d * pw; s.b.vy = (ty - e.y) / d * pw; }
  function cupScore(s, mine, i) { const m = s.m, v = s.q;
    if (mine) { const o = s.opts[i], ok = o === v, lbl = `${v.es} = ${v.w}`;
      if (s.pens) { cupPenRes(s, ok, ok ? `✅ ${v.w}` : `✗ ${o.w}`); hit(ok, lbl); if (ok) say(v.w); zsQ(s); return; }
      if (ok) { m.gm++; s.right++; s.score += 150; s.cup.gf++; boomAt(s, ZGX[i], 30, "#ffd54a", 34); s.pops.push({ t: "GOOOL! ⚽ +150", x: 250, y: 300, life: 1.6, c: "#ffd54a" }); say(v.w); hit(true, lbl); flashMsg = `✅ ${lbl}`; zsQ(s); cupReset(s, "op"); }
      else { s.pops.push({ t: `✗ ${o.w}`, x: ZGX[i], y: 90, life: 1.3, c: "#ff6b6b" }); hit(false, lbl); flashMsg = `❌ ${v.es} = ${v.w} (no ${o.w}) · Goal kick`; m.own = m.rk; s.b.x = m.rk.x; s.b.y = m.rk.y + 18; s.b.vx = s.b.vy = 0; m.hold = .9; }
      setTxt("gm-fm", esc(flashMsg)); return; }
    m.go++; s.cup.ga++; s.shake = 10; s.pops.push({ t: `${ZTm(m.op)[1]} goal…`, x: 250, y: 420, life: 1.4, c: "#ff8a8a" }); cupReset(s, "me"); }
  function cupSwap(s, e) { const p = s.p, m = s.m; [p.x, e.x] = [e.x, p.x]; [p.y, e.y] = [e.y, p.y]; [p.k, e.k] = [e.k, p.k]; if (m.own === e) m.own = p; else if (m.own === p) m.own = e; e.st = 0; p.stun = 0; s.swT = .5; s.swCd = .8; }
  function cupSwitch() { const s = G.st; if (!s || !s.m || s.ph !== "match" || s.m.own === s.p) return; const b = s.b, [e] = cupNear(s.m.mates, b.x, b.y); if (e) cupSwap(s, e); }
  function cupNear(list, x, y) { let b = null, bd = 1e9; list.forEach(e => { const d = Math.hypot(e.x - x, e.y - y); if (d < bd) { bd = d; b = e; } }); return [b, bd]; }
  function cupMove(e, tx, ty, sp, dt) { const dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy); if (d < 2) return; const k = Math.min(d, sp * dt) / d; e.x += dx * k; e.y += dy * k; e.run += dt * 10; e.fx = dx / d; }
  function cupStep() { const s = G.st; if (!s || (s.ph !== "match" && s.ph !== "pens")) return; const dt = .033, m = s.m, p = s.p, b = s.b; s.t += dt;
    if (s.shake > 0) s.shake *= .85; if (s.kickT > 0) s.kickT -= dt; s.parts.forEach(q => { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 300 * dt; q.life -= dt; }); s.parts = s.parts.filter(q => q.life > 0); s.pops.forEach(q => q.life -= dt); s.pops = s.pops.filter(q => q.life > 0);
    let ix = ZSK.right - ZSK.left, iy = ZSK.down - ZSK.up; if (s.joy) { ix = s.joy.dx; iy = s.joy.dy; } const il = Math.hypot(ix, iy);
    if (p.stun > 0) p.stun -= dt; else if (il > .15 && m.pause <= 0) { const sp = 165; p.x += ix / Math.max(1, il) * sp * dt; p.y += iy / Math.max(1, il) * sp * dt; p.dx = ix; p.dy = iy; p.run += dt * 10; }
    p.x = Math.max(16, Math.min(ZVW - 16, p.x)); p.y = Math.max(50, Math.min(ZVH - 20, p.y));
    if (s.ph === "pens") { cupPenStep(s, dt); return; }
    if (m.pause > 0) { m.pause -= dt; } else m.t += dt;
    if (m.t >= ZDUR) { cupEnd(s); return; }
    const rsp = 92 + m.str * 11, msp = 120, all = [p, ...m.mates, ...m.rivs, m.rk, m.mk];
    [...m.mates, ...m.rivs, m.rk, m.mk].forEach(e => { if (e.st > 0) e.st -= dt; if (e.cd > 0) e.cd -= dt; });
    if (b.cd > 0) b.cd -= dt;
    const own = m.own;
    if (own) { const ofs = own === p ? (() => { const l = Math.hypot(p.dx, p.dy) || 1; return [p.dx / l * (p.dy / l < -.3 ? 34 : 24), p.dy / l * (p.dy / l < -.3 ? 34 : 24) + 6]; })() : m.rivs.includes(own) || own === m.rk ? [0, 22] : [0, -22]; b.x = own.x + ofs[0]; b.y = own.y + ofs[1]; b.vx = b.vy = 0; }
    else { b.x += b.vx * dt; b.y += b.vy * dt; const f = Math.pow(.25, dt); b.vx *= f; b.vy *= f;
      if (b.x < 8) { b.x = 8; b.vx = Math.abs(b.vx) * .7; } if (b.x > ZVW - 8) { b.x = ZVW - 8; b.vx = -Math.abs(b.vx) * .7; }
      if (b.y < 26) { const gi = ZGX.findIndex(gx => Math.abs(b.x - gx) < ZGW / 2 - 8); if (gi >= 0 && b.y < 14) { cupScore(s, true, gi); return; } if (gi < 0) { b.y = 26; b.vy = Math.abs(b.vy) * .7; } }
      if (b.y > ZVH - 26) { const inG = b.x > ZGL + 8 && b.x < ZGR - 8; if (inG && b.y > ZVH - 12) { cupScore(s, false); return; } if (!inG) { b.y = ZVH - 26; b.vy = -Math.abs(b.vy) * .7; } }
      if (b.cd <= 0 && m.pause <= 0) { const sp = Math.hypot(b.vx, b.vy);
        for (const e of all) { if (e.st > 0 || (e === p && p.stun > 0)) continue; if (sp > 160 && ((m.shot === "me" && m.mates.includes(e)) || (m.shot === "op" && m.rivs.includes(e)))) continue; const r = e === m.rk || e === m.mk ? 26 : 22; if (Math.hypot(b.x - e.x, b.y - e.y) < r && (sp < 430 || e === m.rk || e === m.mk || Math.random() < .12)) {
          if ((e === m.rk || e === m.mk) && sp > 200) { s.pops.push({ t: e === m.rk ? "🧤 Saved! · ¡Atajada!" : "🧤 ¡Atajada!", x: e.x, y: e.y + (e === m.rk ? 50 : -40), life: 1.1, c: "#fff" }); }
          m.own = e; m.shot = null; if (m.mates.includes(e)) { cupSwap(s, e); break; } if (e === m.rk || e === m.mk) m.hold = .8; else m.hold = .5 + Math.random() * .4; break; } } } }
    if (m.pause > 0) return;
    if (s.swCd > 0) s.swCd -= dt; if (s.swT > 0) s.swT -= dt;
    if (m.own !== p && m.own !== m.mk && s.swCd <= 0) { const [e, de] = cupNear(m.mates, b.x, b.y); if (e && de + 110 < Math.hypot(p.x - b.x, p.y - b.y)) cupSwap(s, e); }
    const cur = m.own, mineHas = cur === p || m.mates.includes(cur) || cur === m.mk, opHas = m.rivs.includes(cur) || cur === m.rk;
    // goalkeepers
    const kTrack = (k, y, lo, hi, sp) => { if (k === cur) return; const tx = Math.max(lo, Math.min(hi, b.x)); cupMove(k, tx, y, sp, dt); };
    kTrack(m.rk, 34, 70, 430, 95 + m.str * 18); kTrack(m.mk, ZVH - 30, ZGL + 10, ZGR - 10, 120);
    if (cur === m.rk) { m.hold -= dt; if (m.hold <= 0) { const [t2] = cupNear(m.rivs, m.rk.x, m.rk.y + 120); cupShoot(s, m.rk, t2.x, t2.y, 380); m.last = "op"; } }
    if (cur === m.mk) { m.hold -= dt; if (m.hold <= 0) { const t2 = Math.random() < .6 ? p : m.mates[Math.floor(Math.random() * 2)]; cupShoot(s, m.mk, t2.x, t2.y, 400); m.last = "me"; } }
    // my teammates
    m.mates.forEach((e, i) => { if (e.st > 0) return;
      if (e === cur) { cupMove(e, e.x + (i ? -10 : 10), e.y - 40, msp, dt); m.hold -= dt; if (m.hold <= 0 || e.y < 140) { cupShoot(s, e, p.x + p.dx * 20, p.y - 10, 420); flashMsg = "📨 Pass! · ¡Pase!"; } return; }
      if (opHas) { const [nm] = cupNear([...m.mates.filter(x => x.st <= 0)], cur.x, cur.y); if (nm === e) cupMove(e, cur.x, cur.y, msp, dt); else cupMove(e, e.hx, e.hy + 40, msp, dt); }
      else if (!cur) { const [nm, d] = cupNear(m.mates, b.x, b.y); if (nm === e && d < Math.hypot(p.x - b.x, p.y - b.y)) cupMove(e, b.x, b.y, msp, dt); else cupMove(e, e.hx, Math.min(e.hy, p.y + 60), msp, dt); }
      else cupMove(e, e.hx, Math.max(150, Math.min(e.hy, p.y - 30 + i * 60)), msp * .9, dt); });
    // rivals
    m.rivs.forEach((e, i) => { if (e.st > 0) return;
      if (e === cur) { const gx = m.aim != null ? m.aim : (m.aim = ZGL + 25 + Math.random() * (ZGR - ZGL - 50)); cupMove(e, gx + Math.sin(s.t * 2 + i) * 30, ZVH - 60, rsp * .9, dt);
        if (e.y > ZVH - 190 - m.str * 10) { const ax = ZGL + 18 + Math.random() * (ZGR - ZGL - 36); cupShoot(s, e, ax, ZVH, 470 + m.str * 30, "op"); m.aim = null; }
        return; }
      if (mineHas) { const [nm] = cupNear(m.rivs.filter(x => x.st <= 0), cur.x, cur.y); if (nm === e) cupMove(e, cur.x, cur.y, rsp, dt); else cupMove(e, e.hx + (cur.x - 250) * .3, Math.max(120, Math.min(cur.y - 50, e.hy + 120)), rsp * .8, dt); }
      else if (!cur) { const [nm] = cupNear(m.rivs, b.x, b.y); if (nm === e) cupMove(e, b.x, b.y, rsp, dt); else cupMove(e, e.hx, e.hy + 60, rsp * .7, dt); }
      else cupMove(e, e.hx + (i - 1) * 20, Math.min(ZVH - 120, cur.y + (i - 1) * 40 - 20), rsp * .8, dt); });
    // tackles
    if (cur && cur !== m.rk && cur !== m.mk) { const def = opHas ? [p, ...m.mates] : m.rivs;
      for (const d of def) { if ((d === p ? p.stun : d.st) > 0 || d.cd > 0) continue; if (Math.hypot(d.x - cur.x, d.y - cur.y) < 26) { d.cd = .9; const pr = d === p ? .85 : opHas ? .35 : .22 + m.str * .07;
        if (Math.random() < pr) { if (cur === p) { p.stun = .45; s.pops.push({ t: "Tackled! · ¡Barrida!", x: p.x, y: p.y - 40, life: .9, c: "#ff8a8a" }); } else cur.st = .7; m.own = d; m.hold = .5; m.aim = null; if (m.mates.includes(d)) cupSwap(s, d); if (d === p) s.pops.push({ t: "💪 Ball won!", x: p.x, y: p.y - 40, life: .8, c: "#7fffb2" }); break; } } } }
    // keep players apart
    for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) { const a = all[i], c = all[j], d = Math.hypot(a.x - c.x, a.y - c.y); if (d < 26 && d > 0) { const k = (26 - d) / 2 / d; if (a !== p) { a.x -= (c.x - a.x) * k; a.y -= (c.y - a.y) * k; } if (c !== p) { c.x += (c.x - a.x) * k; c.y += (c.y - a.y) * k; } } }
    all.forEach(e => { e.x = Math.max(14, Math.min(ZVW - 14, e.x)); e.y = Math.max(24, Math.min(ZVH - 18, e.y)); }); }
  function cupEnd(s) { const m = s.m; if (m.gm === m.go) { s.ph = "pens"; s.pens = { me: [], op: [], turn: "me", wait: 1.5 }; s.pops.push({ t: "Penalties! · ¡Penales!", x: 250, y: 300, life: 2, c: "#ffd54a" }); cupPenSet(s); draw(); return; } cupDone(s, m.gm > m.go, ""); }
  function cupPenSet(s) { const m = s.m; s.p.x = 250; s.p.y = 330; s.p.dx = 0; s.p.dy = -1; s.b = { x: 250, y: 305, vx: 0, vy: 0, cd: 0 }; m.own = s.p; m.rk.x = 250; m.pause = .8; }
  function cupPenStep(s, dt) { const m = s.m, P = s.pens, b = s.b; if (m.pause > 0) { m.pause -= dt; }
    if (P.turn === "op") { P.wait -= dt; if (P.wait <= 0) { const ok = Math.random() < .62 + m.str * .04; P.op.push(ok); s.pops.push({ t: ok ? `${ZTm(m.op)[1]} ⚽ scores` : `${ZTm(m.op)[1]} ✗ misses!`, x: 250, y: 380, life: 1.5, c: ok ? "#ff8a8a" : "#7fffb2" }); P.turn = "me"; cupPenCheck(s); if (s.ph === "pens") cupPenSet(s); } return; }
    if (P.turn !== "me") return;
    const p = s.p; if (m.own === p) { const l = Math.hypot(p.dx, p.dy) || 1; b.x = p.x + p.dx / l * 24; b.y = p.y + p.dy / l * 24 + 6; p.y = Math.max(250, p.y); }
    else { b.x += b.vx * dt; b.y += b.vy * dt;
      cupMove(m.rk, Math.max(70, Math.min(430, b.x + (m.dive || 0))), 34, 70 + m.str * 18, dt);
      if (Math.hypot(b.x - m.rk.x, b.y - m.rk.y) < 24) { s.pops.push({ t: "🧤 Saved!", x: m.rk.x, y: 90, life: 1.2, c: "#fff" }); cupPenRes(s, false, "🧤"); return; }
      if (b.y < 14) { const gi = ZGX.findIndex(gx => Math.abs(b.x - gx) < ZGW / 2 - 8); if (gi >= 0) cupScore(s, true, gi); else cupPenRes(s, false, "✗"); return; }
      if (b.y > ZVH || b.x < 0 || b.x > ZVW || Math.hypot(b.vx, b.vy) < 40) cupPenRes(s, false, "✗"); } }
  function cupPenRes(s, ok, t) { const P = s.pens; if (!P || P.turn !== "me") return; P.me.push(ok); if (ok) { s.score += 50; s.pops.push({ t: "⚽ GOAL!", x: 250, y: 300, life: 1.2, c: "#ffd54a" }); } P.turn = "op"; P.wait = 1.4; s.m.own = null; s.b.vx = s.b.vy = 0; s.m.dive = (Math.random() - .5) * 160; cupPenCheck(s); }
  function cupPenCheck(s) { const P = s.pens, a = P.me.filter(Boolean).length, c = P.op.filter(Boolean).length, na = P.me.length, nc = P.op.length;
    let res = null; if (na <= 5 && nc <= 5) { if (a > c + (5 - nc)) res = true; else if (c > a + (5 - na)) res = false; else if (na === 5 && nc === 5 && a !== c) res = a > c; }
    else if (na === nc && a !== c) res = a > c;
    if (res != null) cupDone(s, res, ` (pen ${a}-${c})`); }
  function cupDone(s, win, pen) { const m = s.m, c = s.cup, me = c.me, op = m.op; s.ph = "result"; s.win = win;
    const r = { a: me, b: op, ga: m.gm, gb: m.go, pen: pen ? (win ? "a" : "b") : "", pt: pen, w: win ? me : op };
    if (c.fr) { s.mr = r; s.mrd = 0; if (win) s.score += 300; c.pts = s.score; c.over = true; draw(); return; } c.res[c.rd].push(r); s.mr = r; s.mrd = c.rd;
    for (let i = 0; i < c.alive.length; i += 2) { const a = c.alive[i], b2 = c.alive[i + 1]; if (a === me || b2 === me) continue; c.res[c.rd].push(cupSim(a, b2)); }
    if (win) s.score += 300 + c.rd * 200; c.pts = s.score;
    c.alive = c.alive.filter((t, i) => { const pair = i % 2 ? c.alive[i - 1] : c.alive[i + 1], rr = c.res[c.rd].find(x => (x.a === t && x.b === pair) || (x.a === pair && x.b === t)); return rr && rr.w === t; });
    if (!win || c.rd === 2) { c.over = true; c.champ = win && c.rd === 2; if (c.champ) { try { localStorage.setItem("td-zcup-wins", cupTrophies() + 1); } catch (e) { } } }
    else c.rd++;
    cupSave(c); draw(); }
  function cupFinish() { const s = G.st, c = s.cup; const det = c.fr ? `⚽ Friendly · Amistoso: ${ZTm(c.me)[1]} ${s.m.gm}-${s.m.go} ${ZTm(c.opp)[1]}${s.mr && s.mr.pt ? s.mr.pt : ""}` : c.champ ? `🏆 Champions with ${ZTm(c.me)[2]}! · ¡Campeones! · ${c.gf} goals` : `${ZTm(c.me)[1]} ${ZTm(c.me)[2]} · out in the ${ZRN[s.mrd || 0]} · ${c.gf} goals`; finish(s.score, det); draw(); }
  function cupBracket(c) { const col = (rd, list) => { const pairs = []; for (let i = 0; i < list.length; i += 2) pairs.push([list[i], list[i + 1]]);
      return `<div class="zc-col"><h4>${["Quarterfinals · Cuartos", "Semifinals", "Final"][rd]}</h4>${pairs.map(([a, b]) => { const r = (c.res[rd] || []).find(x => (x.a === a && x.b === b) || (x.a === b && x.b === a)); const sc = t => r ? (r.a === t ? r.ga : r.gb) : "";
        return `<div class="zc-m">${[a, b].map(t => t ? `<div class="${t === c.me ? "me " : ""}${r && r.w === t ? "w" : r ? "l" : ""}"><span>${ZTm(t)[1]}</span>${esc(ZTm(t)[2])}<b>${sc(t)}${r && r.pen && r.w === t ? "ᵖ" : ""}</b></div>` : `<div class="tbd">—</div>`).join("")}</div>`; }).join("")}</div>`; };
    const rounds = [c.br]; for (let rd = 0; rd < 2; rd++) { const prev = rounds[rd], nx = []; for (let i = 0; i < prev.length; i += 2) { const r = (c.res[rd] || []).find(x => (x.a === prev[i] && x.b === prev[i + 1]) || (x.a === prev[i + 1] && x.b === prev[i])); nx.push(r ? r.w : null); } rounds.push(nx); }
    const champ = (c.res[2] || [])[0]; return `<div class="zc-br">${rounds.map((l, i) => col(i, l)).join("")}<div class="zc-col"><h4>🏆</h4><div class="zc-cup">${champ ? `<span>${ZTm(champ.w)[1]}</span><b>${esc(ZTm(champ.w)[2])}</b>` : "?"}</div></div></div>`; }
  function cupHTML() { const s = G.st, c = s.cup, wins = cupTrophies();
    if (s.ph === "team" && s.fr) return `<div class="zc"><h3>⚽ Friendly match · Partido amistoso</h3><p class="sub">1 · Choose YOUR team. Your teammates and goalkeeper play by themselves, like in FIFA; you control the player with the ball. · Elige TU equipo; tus compañeros juegan solos como en FIFA.</p>
      <div class="zc-teams">${ZT.map(t => `<button type="button" class="zc-t" data-zc="team" data-v="${t[0]}"><i style="background:linear-gradient(135deg,${t[3]} 60%,${t[4]} 60%)"></i><span>${t[1]}</span><b>${esc(t[2])}</b><small>${"★".repeat(t[5])}${"☆".repeat(3 - t[5])}</small></button>`).join("")}</div></div>`;
    if (s.ph === "rival") { const me0 = ZTm(c.me); return `<div class="zc"><h3>${me0[1]} ${esc(me0[2])} vs … ?</h3><p class="sub">2 · Choose the RIVAL team. More stars = harder. · Elige el equipo RIVAL. Más estrellas = más difícil.</p>
      <div class="zc-teams">${ZT.filter(t => t[0] !== c.me).map(t => `<button type="button" class="zc-t" data-zc="rival" data-v="${t[0]}"><i style="background:linear-gradient(135deg,${t[3]} 60%,${t[4]} 60%)"></i><span>${t[1]}</span><b>${esc(t[2])}</b><small>${"★".repeat(t[5])}${"☆".repeat(3 - t[5])}</small></button>`).join("")}</div>
      <div class="gm-row"><button type="button" class="gm-btn g" data-zc="newcup">← Change my team · Cambiar mi equipo</button></div></div>`; }
    if (s.ph === "team") return `<div class="zc"><h3>🏆 Choose your team · Elige tu selección</h3><p class="sub">Knockout cup: quarterfinal, semifinal and final. A draw goes to penalties. · Eliminación directa; si empatan, penales.${wins ? ` · Your trophies · Tus copas: ${"🏆".repeat(Math.min(10, wins))}` : ""}</p>
      <div class="zc-teams">${ZT.map(t => `<button type="button" class="zc-t" data-zc="team" data-v="${t[0]}"><i style="background:linear-gradient(135deg,${t[3]} 60%,${t[4]} 60%)"></i><span>${t[1]}</span><b>${esc(t[2])}</b><small>${"★".repeat(t[5])}${"☆".repeat(3 - t[5])}</small></button>`).join("")}</div></div>`;
    const me = ZTm(c.me);
    if (s.ph === "bracket") { const op = ZTm(cupOpp(c)); return `<div class="zc"><h3>${me[1]} ${esc(me[2])} · ${esc(ZRN[c.rd])}</h3>${cupBracket(c)}<div class="zc-vs"><span>${me[1]}</span><b>${esc(me[2])}</b><em>vs</em><b>${esc(op[2])}</b><span>${op[1]}</span></div>
      <div class="gm-row"><button type="button" class="gm-btn" data-zc="play">▶ Play the match · Jugar el partido</button><button type="button" class="gm-btn g" data-zc="newcup">🔄 New cup · Nueva copa</button></div></div>`; }
    if (s.ph === "result" && c.fr) { const m = s.m, op = ZTm(m.op), mr = s.mr || {};
      return `<div class="zc"><div class="zc-res ${s.win ? "w" : "l"}"><div class="gm-big">${s.win ? "🎉" : "😢"}</div><h3>${me[1]} ${esc(me[2])} ${m.gm} – ${m.go} ${esc(op[2])} ${op[1]}${esc(mr.pt || "")}</h3><p><b>${s.win ? "You win! · ¡Ganaste!" : "You lost · Perdiste"}</b></p><p>⭐ ${s.score} pts</p></div>
      <div class="gm-row"><button type="button" class="gm-btn" data-zc="rematch">🔁 Rematch · Revancha</button><button type="button" class="gm-btn g" data-zc="newcup">🔄 Other teams · Otros equipos</button><button type="button" class="gm-btn g" data-zc="end">🏁 Finish · Terminar</button></div></div>`; }
    if (s.ph === "result") { const m = s.m, op = ZTm(m.op), mr = s.mr || {};
      return `<div class="zc"><div class="zc-res ${s.win ? "w" : "l"}"><div class="gm-big">${c.champ ? "🏆" : s.win ? "🎉" : "😢"}</div><h3>${me[1]} ${m.gm} – ${m.go} ${op[1]}${esc(mr.pt || "")}</h3><p><b>${c.champ ? `CHAMPIONS! ${esc(me[2])} wins the cup · ¡Campeones del mundo!` : s.win ? "You go through! · ¡Pasas a la siguiente ronda!" : "Eliminated · Eliminados"}</b></p><p>⭐ ${s.score} pts</p></div>${cupBracket(c)}
      <div class="gm-row">${c.over ? `<button type="button" class="gm-btn" data-zc="end">🏁 See score · Ver puntaje</button>` : `<button type="button" class="gm-btn" data-zc="next">▶ Next round · Siguiente ronda</button>`}</div></div>`; }
    const m = s.m;
    return `<div class="gm-top"><b>${c.fr ? "⚽" : "🏆"} ${me[1]} ${esc(me[2])} vs ${esc(ZTm(m.op)[2])} ${ZTm(m.op)[1]}</b><span>⭐ <b id="gm-sc">${s.score}</b></span><span>${c.fr ? "Friendly · Amistoso" : esc(ZRN[c.rd].split(" · ")[0])}</span></div>
    <p class="gm-msg" id="gm-fm">${esc(flashMsg)}</p>
    <div class="gm-arc mun"><div class="gm-cvw"><canvas id="gm-cv" data-g="cv" style="touch-action:none"></canvas></div></div>
    <p class="gm-help">${s.ph === "pens" ? "Penalties: shoot into the goal with the <b>English word</b> for the yellow word. Watch the goalkeeper! · Penales: tira a la portería con la palabra correcta en inglés." : "Real soccer, 5 against 5: your teammates and goalkeeper play by themselves, like in FIFA. You always control the player with the ball (yellow arrow); when you defend, control jumps to the teammate closest to the ball, or press <b>Q</b> / 🔄 to switch. Score in the top goal with the <b>English word</b> for the yellow word; a wrong word is a goal kick. Defend your goal at the bottom: run into the rival with the ball to tackle. Your teammates pass to you. <b>PC:</b> arrows/WASD + Space, Q to switch. <b>Phone:</b> drag to move, tap ⚽ KICK, 🔄 to switch. · Tus compañeros juegan solos; tú controlas al jugador con el balón. Mete gol en la portería con la palabra correcta en inglés y defiende tu portería."}</p>`; }
  function cupBody(x, cx, cy, r, shirt, trim, skin, hair, dir, mark) { x.fillStyle = "rgba(0,0,0,.2)"; x.beginPath(); x.ellipse(cx, cy + r * 1.9, r * .9, r * .3, 0, 0, 7); x.fill();
    x.fillStyle = shirt; x.fillRect(cx - r * .5, cy + r * .7, r, r * .95); x.fillStyle = trim; x.fillRect(cx - r * .5, cy + r * .7, r, r * .18); x.strokeStyle = "rgba(0,0,0,.35)"; x.lineWidth = 1; x.strokeRect(cx - r * .5, cy + r * .7, r, r * .95);
    x.fillStyle = skin; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); x.strokeStyle = "rgba(0,0,0,.35)"; x.lineWidth = 1.5; x.stroke();
    x.fillStyle = hair; x.beginPath(); x.arc(cx, cy - r * .15, r, Math.PI * 1.05, Math.PI * 1.95); x.fill(); const ex = (dir || 0) * r * .18;
    x.fillStyle = "#fff"; [-1, 1].forEach(sd => { x.beginPath(); x.arc(cx + sd * r * .36 + ex, cy + r * .02, r * .2, 0, 7); x.fill(); }); x.fillStyle = "#111"; [-1, 1].forEach(sd => { x.beginPath(); x.arc(cx + sd * r * .36 + ex * 1.6, cy + r * .04, r * .09, 0, 7); x.fill(); });
    x.strokeStyle = "#7a2b18"; x.lineWidth = 2; x.beginPath(); x.arc(cx + ex, cy + r * .38, r * .25, .15 * Math.PI, .85 * Math.PI); x.stroke();
    if (mark) { x.fillStyle = "#ffd54a"; x.beginPath(); x.moveTo(cx - 7, cy - r - 14); x.lineTo(cx + 7, cy - r - 14); x.lineTo(cx, cy - r - 5); x.fill(); } }
  const ZSKIN = ["#f1c27d", "#e0ac69", "#c68642", "#8d5524", "#ffdbac"], ZHAIR = ["#3b2414", "#111", "#6b3e1e", "#d9a441", "#222"];
  function cupPaint(cv) { const s = G.st; if (!s.m) return; const [W, H] = arcDims(560, 1.3, 320), x = fitCv(cv, W, H), k = Math.min(W / ZVW, H / ZVH), ox = (W - ZVW * k) / 2 + (s.shake > .5 ? (Math.random() - .5) * s.shake : 0), oy = (H - ZVH * k) / 2, m = s.m, me = ZTm(s.cup.me), op = ZTm(m.op);
    x.fillStyle = "#1e5b2a"; x.fillRect(0, 0, W, H); x.save(); x.translate(ox, oy); x.scale(k, k);
    for (let i = 0; i < 10; i++) { x.fillStyle = i % 2 ? "#2f8a3e" : "#34953f"; x.fillRect(0, i * ZVH / 10, ZVW, ZVH / 10); }
    x.strokeStyle = "rgba(255,255,255,.75)"; x.lineWidth = 3; x.strokeRect(6, 6, ZVW - 12, ZVH - 12); x.beginPath(); x.moveTo(6, ZVH / 2); x.lineTo(ZVW - 6, ZVH / 2); x.stroke(); x.beginPath(); x.arc(ZVW / 2, ZVH / 2, 55, 0, 7); x.stroke(); x.strokeRect(110, 6, 280, 110); x.strokeRect(120, ZVH - 116, 260, 110);
    ZGX.forEach((gx, i) => { const o = s.opts[i]; x.fillStyle = "rgba(255,255,255,.18)"; x.fillRect(gx - ZGW / 2, 0, ZGW, 22); x.strokeStyle = "#fff"; x.lineWidth = 4; x.beginPath(); x.moveTo(gx - ZGW / 2, 26); x.lineTo(gx - ZGW / 2, 0); x.moveTo(gx + ZGW / 2, 26); x.lineTo(gx + ZGW / 2, 0); x.moveTo(gx - ZGW / 2, 24); x.lineTo(gx + ZGW / 2, 24); x.stroke();
      if (o) { x.font = "800 15px system-ui"; x.textAlign = "center"; x.textBaseline = "middle"; const tw = Math.min(ZGW + 20, x.measureText(o.w).width + 16); x.fillStyle = "#0f172aee"; x.beginPath(); x.roundRect ? x.roundRect(gx - tw / 2, 32, tw, 26, 8) : x.rect(gx - tw / 2, 32, tw, 26); x.fill(); x.fillStyle = "#fff"; x.fillText(o.w, gx, 46, ZGW + 12); } });
    x.fillStyle = "rgba(255,255,255,.2)"; x.fillRect(ZGL, ZVH - 22, ZGR - ZGL, 22); x.strokeStyle = "#fff"; x.lineWidth = 4; x.beginPath(); x.moveTo(ZGL, ZVH - 26); x.lineTo(ZGL, ZVH); x.moveTo(ZGR, ZVH - 26); x.lineTo(ZGR, ZVH); x.moveTo(ZGL, ZVH - 24); x.lineTo(ZGR, ZVH - 24); x.stroke();
    if (s.q) { x.font = "800 17px system-ui"; x.textAlign = "center"; x.textBaseline = "middle"; const t = `🇲🇽 ${s.q.es}`, tw = x.measureText(t).width + 24; x.fillStyle = "#ffd54aee"; x.beginPath(); x.roundRect ? x.roundRect(ZVW / 2 - tw / 2, 124, tw, 30, 10) : x.rect(ZVW / 2 - tw / 2, 124, tw, 30); x.fill(); x.fillStyle = "#0f172a"; x.fillText(t, ZVW / 2, 140); }
    const pens = s.ph === "pens", ents = [];
    if (!pens) { m.mates.forEach((e, i) => ents.push([e, me[3], me[4], e.k != null ? e.k : i + 1, 0])); m.rivs.forEach((e, i) => ents.push([e, op[3], op[4], i + 2, 0])); ents.push([m.mk, "#2b2b2b", me[3], 4, 0]); }
    ents.push([m.rk, "#ff9f1c", "#222", 3, 0]); ents.push([s.p, me[3], me[4], s.p.k || 0, 1]); if (s.swT > 0) { x.strokeStyle = "#ffd54a"; x.lineWidth = 3; x.globalAlpha = s.swT * 2; x.beginPath(); x.arc(s.p.x, s.p.y + 14, 22 + (1 - s.swT * 2) * 14, 0, 7); x.stroke(); x.globalAlpha = 1; }
    ents.sort((a, c) => a[0].y - c[0].y).forEach(([e, sh, tr, n, mk]) => { x.globalAlpha = (e.st > 0 || (e === s.p && s.p.stun > 0)) ? .6 : 1; cupBody(x, e.x, e.y - 16 + Math.abs(Math.sin(e.run || 0)) * -2, 17, sh, tr, ZSKIN[n % 5], ZHAIR[n % 5], Math.max(-1, Math.min(1, e === s.p ? e.dx : e.fx || 0)), mk); x.globalAlpha = 1; });
    const b = s.b; x.fillStyle = "rgba(0,0,0,.25)"; x.beginPath(); x.ellipse(b.x, b.y + 8, 9, 3, 0, 0, 7); x.fill(); x.fillStyle = "#fff"; x.beginPath(); x.arc(b.x, b.y, 9, 0, 7); x.fill(); x.strokeStyle = "#111"; x.lineWidth = 1.5; x.stroke(); x.fillStyle = "#111"; x.beginPath(); x.arc(b.x, b.y, 3.2, 0, 7); x.fill();
    s.parts.forEach(q => { x.globalAlpha = Math.max(0, q.life * 1.6); x.fillStyle = q.c; x.fillRect(q.x - 3, q.y - 3, 6, 6); }); x.globalAlpha = 1;
    s.pops.forEach(q => { x.globalAlpha = Math.min(1, q.life * 1.5); x.fillStyle = q.c; x.font = "900 22px system-ui"; x.textAlign = "center"; x.strokeStyle = "#0008"; x.lineWidth = 4; x.strokeText(q.t, q.x, q.y - (1.4 - q.life) * 30); x.fillText(q.t, q.x, q.y - (1.4 - q.life) * 30); }); x.globalAlpha = 1;
    // scoreboard + clock
    const min = Math.min(90, Math.floor(m.t / ZDUR * 90)); const SY = 88; x.fillStyle = "#0f172ae6"; x.beginPath(); x.roundRect ? x.roundRect(ZVW / 2 - 120, SY - 15, 240, 30, 10) : x.rect(ZVW / 2 - 120, SY - 15, 240, 30); x.fill();
    x.font = "800 16px system-ui"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = "#fff";
    const sb = pens ? `${me[1]} ${s.pens.me.filter(Boolean).length}  PEN  ${s.pens.op.filter(Boolean).length} ${op[1]}` : `${me[1]} ${m.gm} – ${m.go} ${op[1]}   ⏱ ${min}'`; x.fillText(sb, ZVW / 2, SY + 1); x.globalAlpha = 1;
    if (pens) { const dots = (arr, yy, lbl) => { x.font = "700 12px system-ui"; x.textAlign = "left"; x.fillStyle = "#fff"; x.fillText(lbl, 14, yy); for (let i = 0; i < Math.max(5, arr.length); i++) { x.fillStyle = arr[i] == null ? "#ffffff55" : arr[i] ? "#3DC46B" : "#e21b3c"; x.beginPath(); x.arc(50 + i * 18, yy, 6, 0, 7); x.fill(); } };
      dots(s.pens.me, ZVH - 44, me[1]); dots(s.pens.op, ZVH - 26, op[1]); if (s.pens.turn === "op") { x.font = "800 18px system-ui"; x.textAlign = "center"; x.fillStyle = "#fff"; x.fillText(`${op[1]} ${op[2]} shoots… · tira…`, ZVW / 2, 420); } }
    if (m.pause > 0 && !pens && m.t < 1) { x.font = "900 30px system-ui"; x.textAlign = "center"; x.fillStyle = "#ffd54a"; x.strokeStyle = "#0009"; x.lineWidth = 5; x.strokeText("KICK OFF!", ZVW / 2, 260); x.fillText("KICK OFF!", ZVW / 2, 260); }
    x.restore();
    if (s.joy) { x.globalAlpha = .35; x.fillStyle = "#fff"; x.beginPath(); x.arc(s.joy.ox, s.joy.oy, 46, 0, 7); x.fill(); x.globalAlpha = .7; x.beginPath(); x.arc(s.joy.ox + s.joy.dx * 40, s.joy.oy + s.joy.dy * 40, 22, 0, 7); x.fill(); x.globalAlpha = 1; }
    if (matchMedia("(pointer:coarse)").matches) { const r = Math.min(46, W * .11), bx = W - r - 16, by = H - r - 16; x.globalAlpha = s.kickT > 0 ? .95 : .7; x.fillStyle = "#ffd54a"; x.beginPath(); x.arc(bx, by, r, 0, 7); x.fill(); x.globalAlpha = 1; x.fillStyle = "#0f172a"; x.font = `900 ${Math.floor(r * .5)}px system-ui`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("⚽", bx, by - r * .12); x.font = `800 ${Math.floor(r * .26)}px system-ui`; x.fillText("KICK", bx, by + r * .42); s.kb = { x: bx, y: by, r };
      if (s.ph === "match") { const r2 = r * .62, sx = bx - r - r2 - 12, sy = by + r - r2; x.globalAlpha = s.m.own === s.p ? .35 : .8; x.fillStyle = "#7fc8ff"; x.beginPath(); x.arc(sx, sy, r2, 0, 7); x.fill(); x.globalAlpha = 1; x.fillStyle = "#0f172a"; x.font = `900 ${Math.floor(r2 * .7)}px system-ui`; x.fillText("🔄", sx, sy); s.sb = { x: sx, y: sy, r: r2 }; } else s.sb = null; } }
  window.TD_CUP = () => G.game === "zs" && G.st && G.st.cup !== undefined ? G.st : null;
  document.addEventListener("click", ev => { const b = ev.target.closest && ev.target.closest("[data-zc],[data-zsm]"); if (!b || G.game !== "zs" || !G.st || G.live) return; const r = root(); if (!r || !r.contains(b)) return;
    if (b.dataset.zsm) { ZSMODE = b.dataset.zsm; try { localStorage.setItem("td-zsm", ZSMODE); } catch (e) { } stopTimer(); flashMsg = ""; zsNew(); draw(); return; }
    const a = b.dataset.zc, s = G.st;
    if (a === "team") cupPick(b.dataset.v);
    else if (a === "play") cupMatch();
    else if (a === "next") { s.ph = "bracket"; draw(); }
    else if (a === "newcup") { if (!s.fr) { try { localStorage.removeItem("td-zcup"); } catch (e) { } } s.cup = null; s.ph = "team"; s.score = 0; draw(); }
    else if (a === "rival") { s.cup.opp = b.dataset.v; s.cup.over = false; cupMatch(); }
    else if (a === "rematch") { s.cup.over = false; cupMatch(); }
    else if (a === "end") cupFinish(); });
  (function () { const st = document.createElement("style"); st.textContent = `.zc{display:flex;flex-direction:column;gap:12px}.zc h3{margin:4px 0}.zc-teams{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:8px}.zc-t{display:flex;flex-direction:column;align-items:center;gap:4px;padding:12px 8px;border-radius:12px;border:1px solid var(--line,#ccd);background:var(--surface,#fff);color:var(--ink,#111);cursor:pointer;font:inherit;transition:transform .3s cubic-bezier(.22,1,.36,1)}.zc-t:hover{transform:translateY(-2px)}.zc-t i{width:34px;height:24px;border-radius:6px;border:1px solid #0002}.zc-t span{font-size:28px;line-height:1}.zc-t small{color:#d89e00}
.zc-br{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;align-items:center;overflow-x:auto}.zc-col{display:flex;flex-direction:column;gap:8px;justify-content:space-around;min-height:100%}.zc-col h4{margin:0;font-size:12px;text-align:center;color:var(--muted,#667)}.zc-m{border:1px solid var(--line,#ccd);border-radius:10px;overflow:hidden;background:var(--surface,#fff)}.zc-m>div{display:flex;align-items:center;gap:4px;padding:4px 6px;font-size:12px;white-space:nowrap}.zc-m>div+div{border-top:1px solid var(--line,#ccd)}.zc-m b{margin-left:auto}.zc-m .me{background:#1f4e9c18;font-weight:700}.zc-m .l{opacity:.5}.zc-m .w b{color:#26890c}.zc-m .tbd{color:#999}.zc-cup{text-align:center;font-size:13px;display:flex;flex-direction:column;align-items:center;gap:2px}.zc-cup span{font-size:30px}
.zc-vs{display:flex;align-items:center;justify-content:center;gap:10px;font-size:18px;padding:12px;border-radius:14px;background:#0f172a;color:#fff}.zc-vs span{font-size:30px}.zc-vs em{opacity:.6}.zc-res{text-align:center;padding:12px;border-radius:14px;background:#1f4e9c14}.zc-res.l{background:#e21b3c14}.gm-zsm{flex-wrap:wrap}`; document.head.appendChild(st); })();
  function zsModes() { return G.live ? "" : `<div class="gm-bar gm-zsm">${[["z", "🧟 Zombie survival · Supervivencia"], ["cup", "🏆 Tournament · Torneo (FIFA)"], ["fr", "⚽ Friendly · Amistoso"]].map(m => `<button type="button" class="gm-src" data-zsm="${m[0]}" aria-pressed="${ZSMODE === m[0]}">${m[1]}</button>`).join("")}</div>`; }
  /* ---- 🍬 Sweet Words: candy grid; drag through neighbouring candies to spell the English word for each Spanish clue. Candies pop and fall. ---- */
  const CDN = 7, CDCOL = ["#ff4d6d", "#ffa62b", "#ffd60a", "#2ec4b6", "#4d96ff", "#b15cff"];
  const CDA = "eeeeaaaiioonrstlhdcmupgybwfkv";
  function cdPool() { const p = cmdPool().filter(v => v && v.w && v.es && /^[a-z]+$/i.test(v.w) && v.w.length >= 3 && v.w.length <= 8); const seen = new Set(); return p.filter(v => { const k = v.w.toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; }); }
  function cdRand() { return { ch: CDA[Math.floor(Math.random() * CDA.length)], c: Math.floor(Math.random() * CDCOL.length), y: 0, vy: 0, pop: 0 }; }
  function cdNew() { curName(); const s = G.st = { pool: cdPool(), g: [], tg: [], sel: [], score: 0, right: 0, level: 1, goal: 5, found: 0, moves: 18, combo: 0, t: 0, parts: [], pops: [], shake: 0, msgT: 2, drag: false, bad: 0 };
    for (let r = 0; r < CDN; r++) { s.g[r] = []; for (let c = 0; c < CDN; c++) s.g[r][c] = cdRand(); }
    for (let i = 0; i < 3; i++) cdAddTarget(s); cdEnsure(s); s.paint = cdPaint; G.arc = arcLoop(cdStep, () => 33); }
  function cdMaxLen(s) { return Math.min(8, 4 + s.level); }
  function cdAddTarget(s) { const used = new Set(s.tg.map(t => t.v.w.toLowerCase())); let c = s.pool.filter(v => !used.has(v.w.toLowerCase()) && v.w.length <= cdMaxLen(s)); if (!c.length) c = s.pool.filter(v => !used.has(v.w.toLowerCase())); const v = pickR(c); if (v) s.tg.push({ v, w: v.w.toLowerCase(), hint: 0 }); }
  function cdFind(s, w) { const seen = new Set(); const go = (r, c, i, path) => { if (r < 0 || c < 0 || r >= CDN || c >= CDN) return null; const k = r * CDN + c; if (seen.has(k) || s.g[r][c].ch !== w[i]) return null; if (i === w.length - 1) return path.concat([[r, c]]);
      seen.add(k); for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { if (!dr && !dc) continue; const p = go(r + dr, c + dc, i + 1, path.concat([[r, c]])); if (p) return p; } seen.delete(k); return null; };
    for (let r = 0; r < CDN; r++) for (let c = 0; c < CDN; c++) { const p = go(r, c, 0, []); if (p) return p; } return null; }
  function cdPlant(s, w, lock) { for (let tries = 0; tries < 200; tries++) { const path = []; let r = Math.floor(Math.random() * CDN), c = Math.floor(Math.random() * CDN), ok = true; const seen = new Set();
      for (let i = 0; i < w.length; i++) { if (r < 0 || c < 0 || r >= CDN || c >= CDN || seen.has(r * CDN + c) || lock.has(r * CDN + c)) { ok = false; break; } seen.add(r * CDN + c); path.push([r, c]);
        const opts = []; for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { const nr = r + dr, nc = c + dc; if ((dr || dc) && nr >= 0 && nc >= 0 && nr < CDN && nc < CDN && !seen.has(nr * CDN + nc) && !lock.has(nr * CDN + nc)) opts.push([nr, nc]); }
        if (i < w.length - 1) { if (!opts.length) { ok = false; break; } [r, c] = opts[Math.floor(Math.random() * opts.length)]; } }
      if (ok) { path.forEach(([pr, pc], i) => { s.g[pr][pc].ch = w[i]; lock.add(pr * CDN + pc); }); return true; } } return false; }
  function cdEnsure(s) { const lock = new Set(); s.tg.forEach(t => { const p = cdFind(s, t.w); if (p) p.forEach(([r, c]) => lock.add(r * CDN + c)); });
    s.tg.forEach(t => { if (!cdFind(s, t.w)) cdPlant(s, t.w, lock); }); }
  function cdSubmit(s) { const sel = s.sel; s.sel = []; if (sel.length < 2) return; const w = sel.map(([r, c]) => s.g[r][c].ch).join(""); const ti = s.tg.findIndex(t => t.w === w);
    s.moves--;
    if (ti >= 0) { const t = s.tg[ti], v = t.v, lbl = `${v.es} = ${v.w}`; s.found++; s.right++; s.combo++; const mult = 1 + Math.min(4, Math.floor(s.combo / 3)), pts = (w.length * 20 + (w.length >= 6 ? 100 : 0)) * mult; s.score += pts;
      sel.forEach(([r, c]) => { const cell = s.g[r][c]; cdBurst(s, c, r, CDCOL[cell.c]); s.g[r][c] = null; });
      if (w.length >= 6) { const [r0] = sel[Math.floor(sel.length / 2)]; for (let c = 0; c < CDN; c++) if (s.g[r0][c]) { cdBurst(s, c, r0, "#fff"); s.g[r0][c] = null; } s.pops.push({ t: "🍭 Sweet bomb!", x: CDN / 2, y: r0, life: 1.2 }); }
      s.pops.push({ t: `+${pts}${mult > 1 ? " ×" + mult : ""}`, x: sel[0][1] + .5, y: sel[0][0], life: 1 }); say(v.w); flashMsg = `✅ ${lbl}${s.combo >= 3 ? ` · 🔥 ×${mult}` : ""}`; setTxt("gm-fm", esc(flashMsg)); hit(true, lbl); if (G.st !== s || s.done) return;
      s.tg.splice(ti, 1); cdAddTarget(s); cdFall(s);
      if (s.found >= s.goal) { s.level++; s.found = 0; s.goal = Math.min(10, 4 + s.level); s.moves = Math.min(30, s.moves + 14); s.score += 300; s.msgT = 2; s.pops.push({ t: `⭐ Level ${s.level}!`, x: CDN / 2, y: CDN / 2, life: 1.8 }); setTxt("gm-lv", s.level); } }
    else { s.combo = 0; s.bad = 8; s.shake = 6; }
    setTxt("gm-sc", s.score); setTxt("gm-mv", s.moves); setTxt("gm-gl", `${s.found}/${s.goal}`);
    if (s.moves <= 0) { finish(s.score, `${s.right} words 🍬 · Level ${s.level}`); draw(); } }
  function cdBurst(s, c, r, col) { for (let i = 0; i < 10; i++) { const a = Math.random() * 6.3, v = 1.5 + Math.random() * 3; s.parts.push({ x: c + .5, y: r + .5, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, life: .6 + Math.random() * .3, c: col }); } }
  function cdFall(s) { for (let c = 0; c < CDN; c++) { let w = CDN - 1; for (let r = CDN - 1; r >= 0; r--) { const cell = s.g[r][c]; if (!cell) continue; if (r !== w) { cell.y += r - w; s.g[r][c] = null; } s.g[w][c] = cell; w--; }
      for (let r = w; r >= 0; r--) { const n = cdRand(); n.y = -(w + 1); s.g[r][c] = n; } }
    cdEnsure(s); }
  function cdStep() { const s = G.st, dt = .033; s.t += dt; if (s.msgT > 0) s.msgT -= dt; if (s.shake > 0) s.shake *= .8; if (s.bad > 0) s.bad--;
    for (let r = 0; r < CDN; r++) for (let c = 0; c < CDN; c++) { const cell = s.g[r][c]; if (cell && cell.y < 0) { cell.vy += 30 * dt; cell.y = Math.min(0, cell.y + cell.vy * dt); if (!cell.y) cell.vy = 0; } }
    s.parts.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 9 * dt; p.life -= dt; }); s.parts = s.parts.filter(p => p.life > 0); s.pops.forEach(p => p.life -= dt); s.pops = s.pops.filter(p => p.life > 0); }
  function cdGeom(W, H) { const sz = Math.min(W - 16, H - 16) / CDN, ox = (W - sz * CDN) / 2, oy = (H - sz * CDN) / 2; return { sz, ox, oy }; }
  function cdPaint(cv) { const s = G.st, [W, H] = arcDims(520, 1, 300), x = fitCv(cv, W, H), { sz, ox, oy } = cdGeom(W, H); s.geo = { sz, ox, oy };
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#ffe3f1"); g.addColorStop(1, "#ffd1e8"); x.fillStyle = g; x.fillRect(0, 0, W, H);
    const sh = s.shake > .5 ? (Math.random() - .5) * s.shake : 0; x.save(); x.translate(sh, 0);
    x.fillStyle = "rgba(255,255,255,.55)"; x.beginPath(); x.roundRect ? x.roundRect(ox - 6, oy - 6, sz * CDN + 12, sz * CDN + 12, 16) : x.rect(ox - 6, oy - 6, sz * CDN + 12, sz * CDN + 12); x.fill();
    const selSet = new Set(s.sel.map(([r, c]) => r * CDN + c));
    for (let r = 0; r < CDN; r++) for (let c = 0; c < CDN; c++) { const cell = s.g[r][c]; if (!cell) continue; const cx = ox + (c + .5) * sz, cy = oy + (r + .5 + cell.y) * sz, rad = sz * .42, on = selSet.has(r * CDN + c);
      const gr = x.createRadialGradient(cx - rad * .35, cy - rad * .4, rad * .1, cx, cy, rad); gr.addColorStop(0, "#fff"); gr.addColorStop(.25, CDCOL[cell.c]); gr.addColorStop(1, CDCOL[cell.c] + "cc");
      x.fillStyle = gr; x.beginPath(); x.arc(cx, cy, on ? rad * 1.08 : rad, 0, 7); x.fill(); if (on) { x.strokeStyle = "#fff"; x.lineWidth = 4; x.stroke(); }
      x.fillStyle = "#fff"; x.font = `900 ${Math.floor(sz * .46)}px system-ui`; x.textAlign = "center"; x.textBaseline = "middle"; x.strokeStyle = "rgba(0,0,0,.35)"; x.lineWidth = 3; x.strokeText(cell.ch.toUpperCase(), cx, cy + 1); x.fillText(cell.ch.toUpperCase(), cx, cy + 1); }
    if (s.sel.length) { x.strokeStyle = s.bad > 0 ? "#e63946cc" : "#ffffffcc"; x.lineWidth = sz * .14; x.lineCap = x.lineJoin = "round"; x.beginPath(); s.sel.forEach(([r, c], i) => { const px = ox + (c + .5) * sz, py = oy + (r + .5) * sz; i ? x.lineTo(px, py) : x.moveTo(px, py); }); x.stroke();
      const w = s.sel.map(([r, c]) => s.g[r][c] ? s.g[r][c].ch : "").join("").toUpperCase(); x.font = `900 ${Math.floor(sz * .5)}px system-ui`; x.fillStyle = "#7a1f4a"; x.textAlign = "center"; x.fillText(w, W / 2, Math.max(sz * .4, oy - 14)); }
    s.parts.forEach(p => { x.globalAlpha = Math.max(0, p.life * 1.5); x.fillStyle = p.c; x.beginPath(); x.arc(ox + p.x * sz, oy + p.y * sz, sz * .08, 0, 7); x.fill(); }); x.globalAlpha = 1;
    s.pops.forEach(p => { x.globalAlpha = Math.min(1, p.life * 1.5); x.fillStyle = "#7a1f4a"; x.font = `900 ${Math.floor(sz * .5)}px system-ui`; x.textAlign = "center"; x.strokeStyle = "#fff"; x.lineWidth = 4; const py = oy + (p.y - (1 - p.life) * .8) * sz; x.strokeText(p.t, ox + p.x * sz, py); x.fillText(p.t, ox + p.x * sz, py); }); x.globalAlpha = 1;
    if (s.msgT > 0) { x.globalAlpha = Math.min(1, s.msgT); x.fillStyle = "#7a1f4a"; x.font = `900 ${Math.floor(W * .07)}px system-ui`; x.textAlign = "center"; x.strokeStyle = "#fff"; x.lineWidth = 5; x.strokeText(`Level ${s.level} · Nivel ${s.level}`, W / 2, H / 2); x.fillText(`Level ${s.level} · Nivel ${s.level}`, W / 2, H / 2); x.globalAlpha = 1; }
    x.restore(); cdTargets(s); }
  function cdTargets(s) { const el = document.getElementById("gm-cdt"); if (!el) return; const h = s.tg.map((t, i) => `<button type="button" class="cd-t" data-cdh="${i}" title="Hint · Pista (−1 move)"><b>🇲🇽 ${esc(t.v.es)}</b><span>🇬🇧 ${t.w.split("").map((ch, j) => j <= t.hint ? ch.toUpperCase() : "_").join(" ")}</span></button>`).join("");
    if (el._h !== h) { el._h = h; el.innerHTML = h; } }
  function cdHTML() { const s = G.st;
    return `<div class="gm-top"><b>🍬 Sweet Words · ${esc(lvLabel())}</b><span>⭐ <b id="gm-sc">${s.score}</b></span><span>👣 <b id="gm-mv">${s.moves}</b></span><span>🎯 <b id="gm-gl">${s.found}/${s.goal}</b></span><span>🏅 <b id="gm-lv">${s.level}</b></span></div>
    <p class="gm-msg" id="gm-fm">${esc(flashMsg)}</p><div class="cd-ts" id="gm-cdt"></div>
    <div class="gm-arc mun"><div class="gm-cvw"><canvas id="gm-cv" data-g="cv" style="touch-action:none"></canvas></div></div>
    <p class="gm-help">Find the <b>English word</b> for each Spanish clue: drag through neighbouring candies (also diagonals) to spell it, then let go. Found words pop, candies fall and new ones drop in. Each try uses one move 👣; find the goal 🎯 to reach the next level and win more moves. Words of 6+ letters make a 🍭 sweet bomb. Tap a clue for a hint (costs 1 move). · Encuentra la palabra en inglés de cada pista: arrastra el dedo por dulces vecinos (también en diagonal) para escribirla y suelta.</p>`; }
  (function () { const cell = (ev) => { const s = G.st, cv = document.getElementById("gm-cv"); if (!s || !s.geo || !cv) return null; const r0 = cv.getBoundingClientRect(), px = ev.clientX - r0.left, py = ev.clientY - r0.top, { sz, ox, oy } = s.geo;
      const c = Math.floor((px - ox) / sz), r = Math.floor((py - oy) / sz); if (r < 0 || c < 0 || r >= CDN || c >= CDN) return null; const dx = px - ox - (c + .5) * sz, dy = py - oy - (r + .5) * sz; return Math.hypot(dx, dy) < sz * .46 ? [r, c] : null; };
    const add = (s, rc) => { if (!rc || !s.g[rc[0]][rc[1]]) return; const L = s.sel, last = L[L.length - 1], k = rc[0] * CDN + rc[1];
      if (L.length >= 2) { const prev = L[L.length - 2]; if (prev[0] === rc[0] && prev[1] === rc[1]) { L.pop(); return; } }
      if (L.some(([r, c]) => r * CDN + c === k)) return; if (last && (Math.abs(last[0] - rc[0]) > 1 || Math.abs(last[1] - rc[1]) > 1)) return; L.push(rc); };
    document.addEventListener("pointerdown", ev => { if (G.game !== "cdy" || !G.st || G.st.done) return; const h = ev.target.closest && ev.target.closest("[data-cdh]"); const s = G.st;
      if (h) { const t = s.tg[+h.dataset.cdh]; if (t && t.hint < t.w.length - 2 && s.moves > 1) { t.hint++; s.moves--; setTxt("gm-mv", s.moves); cdTargets(s); } return; }
      if (ev.target.id !== "gm-cv") return; ev.preventDefault(); s.drag = true; s.sel = []; add(s, cell(ev)); try { ev.target.setPointerCapture(ev.pointerId); } catch (e) { } }, { passive: false });
    document.addEventListener("pointermove", ev => { const s = G.st; if (G.game !== "cdy" || !s || !s.drag) return; add(s, cell(ev)); });
    const up = () => { const s = G.st; if (G.game !== "cdy" || !s || !s.drag) return; s.drag = false; if (!s.done) cdSubmit(s); }; document.addEventListener("pointerup", up); document.addEventListener("pointercancel", up);
    const st = document.createElement("style"); st.textContent = `.cd-ts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:4px 0 6px}.cd-t{border:2px solid #ffb3d1;background:#fff;border-radius:12px;padding:6px 8px;text-align:center;font:inherit;cursor:pointer;color:#7a1f4a;min-width:0}.cd-t b{display:block;font-size:14px;line-height:18px;overflow-wrap:anywhere}.cd-t span{display:block;font-family:ui-monospace,monospace;font-size:13px;letter-spacing:1px;color:#b23a72;overflow-wrap:anywhere}`; document.head.appendChild(st); })();
  const NEW = { ws: wsNew, ana: anaNew, hang: hangNew, bog: bogNew, sent: sentNew, mem: memNew, tet: tetNew, mun: munNew, cross: crossNew, run: runNew, inv: invNew, pinv: invNew, kart: kartNew, pkart: kartNew, cmd: cmdNew, myth: mythNew, nin: ninNew, snp: snpNew, zip: zipNew, mz: mzNew, typ: typNew, zs: zsNew, cdy: cdNew };
  const HTML = { ws: wsHTML, ana: anaHTML, hang: hangHTML, bog: bogHTML, sent: sentHTML, mem: memHTML, tet: tetHTML, mun: munHTML, cross: crossHTML, run: runHTML, inv: invHTML, pinv: invHTML, kart: kartHTML, pkart: kartHTML, cmd: cmdHTML, myth: mythHTML, nin: ninHTML, snp: snpHTML, zip: zipHTML, mz: mzHTML, typ: typHTML, zs: zsHTML, cdy: cdHTML };
  function menuHTML() {
    const levels = myLevels(); if (!G.lv || !levels.includes(G.lv)) G.lv = levels[0];
    const s = store(), n = bank(G.lv, G.src).length;
    return `<div class="gm-head"><h1>🧩 Word games · Juegos de palabras</h1>
      <p class="sub">${isTeacher() ? "Teacher mode: choose any level. To play with the whole class, use 🎮 Live (Anagram, Missing letters and Sentence builder are there too)." : "Play with the words and verbs of your level. · Juega con el vocabulario y los verbos de tu nivel."}</p></div>
      <div class="gm-bar"><span class="gm-lab">Level · Nivel</span>${levels.map(l => `<button type="button" class="gm-lv" data-g="lv" data-v="${l}" style="--lc:var(--${l.toLowerCase()})" aria-pressed="${G.lv === l}">${l}</button>`).join("")}</div>
      <div class="gm-bar"><span class="gm-lab">Words · Palabras</span>${SRC.map(x => `<button type="button" class="gm-src" data-g="src" data-v="${x[0]}" aria-pressed="${G.src === x[0]}">${x[1]}</button>`).join("")}<small>${n} words · palabras</small></div>
      ${G.cw ? `<div class="gm-tip">🗺️ Playing with the words of <b>${esc(G.cw.label)}</b> · Jugando con las palabras de tu unidad <button type="button" class="gm-btn g" data-g="cwoff">✕ Use my level words</button></div>` : ""}
      <div class="gm-bar"><span class="gm-lab">Unit · Unidad</span><select class="gm-sel" data-g="th"><option value="">🎲 Random unit · Unidad al azar</option>${themes(G.lv, G.src).map(t => `<option value="${t.id}" ${G.thSel === t.id ? "selected" : ""}>${esc(t.name)} (${t.words.length})</option>`).join("")}</select></div>
      <div class="gm-grid">${GAMES.map(g => { const r = (s[g[0]] || {})[G.lv]; return `<button type="button" class="gm-card" data-g="play" data-v="${g[0]}"><span class="gm-em">${g[1]}</span><b>${g[2]}</b><i>${g[3]}</i><small>${g[4]}</small>${r ? `<em>🏆 Best ${r.best} · ${r.plays}×</em>` : `<em>New</em>`}</button>`; }).join("")}</div>
      ${isTeacher() ? `<div class="gm-tip">🎮 <b>Class mode:</b> open <a href="#live">Live</a>, choose <b>Vocabulary</b> or <b>Verbs</b> + a level, and the game type <b>🔤 Anagram</b>, <b>🎯 Missing letters</b> or <b>🧩 Sentence builder</b>. Your signed-in students join with the PIN.</div>` : ""}`;
  }
  function topChart() {
    if (!["inv", "pinv", "kart", "pkart", "cmd", "myth", "nin", "snp", "zip", "mz", "typ", "zs", "cdy"].includes(G.game)) return ""; const r = ((store()[G.game] || {})[G.lv] || {}); const log = (r.log || []).slice().sort((a, b) => b.score - a.score).slice(0, 5); if (!log.length) return "";
    const mx = Math.max(1, log[0].score), last = (r.log || [])[(r.log || []).length - 1];
    return `<div class="gm-chart"><h4>🏆 Your top scores · Tus mejores puntajes (${G.lv})</h4>${log.map((x, i) => `<div class="gm-cr${x === last ? " me" : ""}"><span>${["🥇", "🥈", "🥉", "4", "5"][i]}</span><i style="width:${Math.max(6, Math.round(x.score / mx * 100))}%"></i><b>${x.score}</b>${x === last ? "<em>← now</em>" : ""}</div>`).join("")}</div>`;
  }
  function playHTML() {
    const s = G.st;
    if (s && s.done && s.done.live) return `<div class="gm-end"><div class="gm-big">🎉</div><p><b>Round complete! · ¡Ronda terminada!</b></p><p>New round… · Nueva ronda…</p></div>`;
    if (s && s.done) { const d = s.done; return `<div class="gm-top"><b>${gName(G.game)} · ${esc(lvLabel())}</b></div><div class="gm-end"><div class="gm-big">${d.score} pts</div><p>${esc(d.detail || "")}</p><p>${d.isBest ? "🏆 New best score! · ¡Nuevo récord!" : `Best · Récord: ${d.best}`}</p>${topChart()}<div class="gm-row"><button type="button" class="gm-btn" data-g="again">🔁 Play again</button><button type="button" class="gm-btn g" data-g="menu">🧩 All games</button></div></div>`; }
    return HTML[G.game]() + (flashMsg ? `<p class="gm-msg">${esc(flashMsg)}</p>` : "");
  }
  function phoneMode() { const on = !!(PHONE() && G.game && ARC.includes(G.game) && G.st && !G.st.done && (G.live ? curView() === "live" : curView() === "games"));
    document.body.classList.toggle("gm-full", on); document.body.classList.toggle("gm-inlive", on && !!G.live); return on; }
  function phoneDeco(r) { if (!FULL()) return; const h = r.querySelector(".gm-help"); if (h && !h.closest("details")) { const d = document.createElement("details"); d.className = "gm-hd"; d.innerHTML = "<summary>❓ How to play · Cómo jugar</summary>"; h.parentNode.insertBefore(d, h); d.appendChild(h); }
    const top = r.querySelector(".gm-top"); if (top && !top.querySelector(".gm-fs") && document.documentElement.requestFullscreen) top.insertAdjacentHTML("beforeend", `<button type="button" class="gm-fs" data-g="fs" aria-label="Full screen">⛶</button>`);
    if ((G.game === "cmd" || G.game === "myth") && innerHeight > innerWidth) { const cv = r.querySelector(".gm-cvw"); if (cv && !r.querySelector(".gm-rot")) cv.insertAdjacentHTML("beforebegin", `<p class="gm-rot">📱↻ Turn your phone sideways for a bigger screen · Gira tu celular</p>`); } }
  function draw() {
    const r = root(); if (!r) return; phoneMode();
    if (G.live) { if (G.game && G.st) { r.innerHTML = `<div class="gm gm-live">${playHTML()}</div>`; phoneDeco(r); } return; }
    if (!G.game) { r.innerHTML = `<div class="gm">${menuHTML()}</div>`; return; }
    r.innerHTML = `<div class="gm"><button type="button" class="gm-back" data-g="menu">${FULL() ? "✕ Exit · Salir" : "← Games · Juegos"}</button>${playHTML()}</div>`; phoneDeco(r);
  }
  window.addEventListener("resize", () => { if (G.st && ARC.includes(G.game)) { const was = FULL(); phoneMode(); if (was !== FULL()) draw(); } });
  window.addEventListener("hashchange", () => setTimeout(phoneMode, 0));
  document.addEventListener("fullscreenchange", () => setTimeout(() => { if (G.st) draw(); }, 100));
  /* ---------- Live games: each student plays on the phone; live.js gets a call for every word ---------- */
  function viable(id) {
    const b = gb(), sg = n => single(b, 3, n).length;
    return id === "ws" ? sg(12) >= 4 : id === "ana" || id === "hang" ? sg(12) >= 4 : id === "bog" ? sg(8) >= 3 : id === "sent" ? b.filter(x => x.e && x.e.split(/\s+/).length >= 4 && x.e.split(/\s+/).length <= 13).length >= 3 : id === "mem" ? b.filter(x => x.es && x.w.length <= 16 && x.es.length <= 22).length >= 4 : id === "tet" || id === "mun" ? b.filter(x => x.w && x.es).length >= 4 : id === "cross" || id === "run" || id === "inv" || id === "pinv" || id === "kart" || id === "pkart" || id === "cmd" || id === "myth" || id === "nin" || id === "snp" || id === "zip" || id === "mz" || id === "typ" || id === "zs" || id === "cdy";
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
    G.live = { el: o.el, on: o.on, onRound: o.onRound, pos: o.pos, label: o.label || "", games: gs.filter(x => NEW[x]), words: o.words && o.words.length ? o.words : null }; G.lv = o.lv || "A1"; G.src = o.src || "both"; G.paused = false;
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
    else if (a === "cwoff") G.cw = null;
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
    else if (a === "ak") { arcKey(v); return; }
    else if (a === "fs") { try { if (document.fullscreenElement) document.exitFullscreen(); else { document.documentElement.requestFullscreen().then(() => { try { if ((G.game === "cmd" || G.game === "myth") && screen.orientation && screen.orientation.lock) screen.orientation.lock("landscape").catch(() => { }); } catch (e) { } }).catch(() => { }); } } catch (e) { } return; }
    else if (a === "cv") return;
    else if (a === "aq") arcAnswer(+v);
    draw();
  });
  /* ---------- drag / swipe to select (finger or mouse) for Word search and Letter Grid ---------- */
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
    const AK = { arrowleft: "left", arrowright: "right", arrowup: G.game === "tet" ? "rot" : "up", arrowdown: "down", a: "left", d: "right", w: G.game === "tet" ? "rot" : "up", s: "down", " ": "drop" };
    if ((G.game === "tet" || G.game === "mun" || G.game === "cross" || G.game === "run" || G.game === "inv" || G.game === "pinv") && AK[k]) { ev.preventDefault(); if (G.st.quiz) return; arcKey(AK[k]); return; }
    if (G.game === "tet" && G.st.quiz && /^[1-4]$/.test(k)) { arcAnswer(+k - 1); draw(); return; }
    if (G.game === "hang" && /^[a-z]$/.test(k)) { hangKey(k); draw(); }
    else if (G.game === "ana" && /^[a-z]$/.test(k)) { const s = G.st, i = s.tiles.findIndex(x => !x.used && x.ch === k); if (i >= 0) { anaTap(i); draw(); } }
    else if (G.game === "ana" && ev.key === "Backspace") { const s = G.st, i = s.pick.pop(); if (i != null) s.tiles[i].used = false; draw(); ev.preventDefault(); }
  });
  window.addEventListener("hashchange", () => { if (G.live) return; if (curView() !== "games") { stopTimer(); if (G.game) setAct(null); } else draw(); });

  /* ---------- styles ---------- */
  setTimeout(() => { const c3 = document.createElement("style"); c3.textContent = `.gm-pad.cmd{grid-template-columns:1fr 1fr 1.2fr 1.4fr}.gm-pad.cmd.zip{grid-template-columns:1fr 1fr 1.6fr}.gm-pad.snp{display:grid;grid-template-columns:1fr 1.4fr;max-width:520px;width:100%;margin:6px auto}.gm-pad.snp button{touch-action:none;user-select:none;-webkit-user-select:none;font-size:clamp(.9rem,3.8vw,1.2rem)}.gm-pad.cmd.myth{grid-template-columns:1fr 1fr 1.1fr 1.3fr 1.1fr}.gm-pad.cmd button{touch-action:none;user-select:none;-webkit-user-select:none;font-size:clamp(.85rem,3.6vw,1.2rem);white-space:nowrap}`; document.head.appendChild(c3); }, 0);
  setTimeout(() => { const c4 = document.createElement("style"); c4.textContent = `
body.gm-full{overflow:hidden;overscroll-behavior:none}
body.gm-full:not(.gm-inlive) #v-games>.gm,body.gm-full #lv-race{position:fixed;inset:0;z-index:2147483000;background:var(--bg,#f4f6fb);overflow-y:auto;overscroll-behavior:contain;padding:max(6px,env(safe-area-inset-top)) 8px max(6px,env(safe-area-inset-bottom));margin:0;box-sizing:border-box}
body.gm-full .gm-back{margin:0 0 4px;padding:6px 12px;font-size:.95rem}
body.gm-full .gm-top{font-size:.85rem;gap:4px 12px;margin-bottom:2px;line-height:1.25}body.gm-full .gm-top b:first-child{font-size:.95rem;flex-basis:100%}
body.gm-full .gm-msg{font-size:.85rem;margin:0 0 4px;min-height:1.2em;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
body.gm-full .gm-arc{margin:0;gap:0}body.gm-full .gm-cvw canvas{border-radius:10px;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
body.gm-full .gm-pad{margin:6px 0 4px;gap:8px}body.gm-full .gm-pad button{height:58px;font-size:1.25rem;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
body.gm-full .gm-hd{margin:4px 0;font-size:.9rem}body.gm-full .gm-hd summary{cursor:pointer;font-weight:700;color:var(--muted,#5d6779)}body.gm-full .gm-hd .gm-help{margin:6px 0}
.gm-fs{margin-left:auto;border:1px solid #c9d2e0;background:#fff;border-radius:8px;padding:2px 10px;font-size:1.1rem;cursor:pointer}
.gm-rot{margin:0 0 4px;font-size:.8rem;text-align:center;color:#7a5200;background:#fff4d6;border-radius:8px;padding:3px 6px}
body.gm-full #lv-race #lv-rtop .lv-top{font-size:.8rem;margin:0 0 4px;gap:6px}body.gm-full #lv-race .lv-mini{padding:2px 8px;margin:2px 0 4px;font-size:.85rem}body.gm-full #lv-race .lv-mini .lv-mr{margin:1px 0}
@media (orientation:landscape){body.gm-full .gm-top b:first-child{flex-basis:auto}body.gm-full .gm-arc{display:flex;justify-content:center}body.gm-full .gm-hd{display:none}
body.gm-full .gm-pad.run,body.gm-full .gm-pad.cmd{position:fixed;left:max(8px,env(safe-area-inset-left));right:max(8px,env(safe-area-inset-right));bottom:max(8px,env(safe-area-inset-bottom));display:flex;justify-content:space-between;gap:8px;margin:0;pointer-events:none;z-index:5;max-width:none}
body.gm-full .gm-pad.run button,body.gm-full .gm-pad.cmd button{pointer-events:auto;width:auto;min-width:72px;padding:0 14px;opacity:.82;height:62px}
body.gm-full .gm-pad.cmd button:nth-child(3){margin-left:auto}
body.gm-full .gm-pad:not(.run):not(.cmd){position:fixed;right:max(10px,env(safe-area-inset-right));bottom:max(10px,env(safe-area-inset-bottom));width:190px;margin:0;z-index:5;opacity:.9}
body.gm-full .gm-pad:not(.run):not(.cmd) button{height:52px}}
`; document.head.appendChild(c4); }, 0);
  const css = document.createElement("style");
  setTimeout(() => { const c2 = document.createElement("style"); c2.textContent = `.gm-chart{max-width:420px;margin:10px auto;text-align:left}.gm-chart h4{margin:0 0 8px}.gm-cr{display:grid;grid-template-columns:28px 1fr 56px 48px;align-items:center;gap:6px;margin:4px 0}.gm-cr i{display:block;height:16px;border-radius:8px;background:#7d3cff}.gm-cr.me i{background:#f5a524}.gm-cr b{text-align:right}.gm-cr em{font-style:normal;font-size:.8rem;color:#b06b00}`; document.head.appendChild(c2); }, 0);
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
.gm-arc{display:flex;gap:14px;flex-wrap:wrap;align-items:flex-start}.gm-arc.mun{justify-content:center}.gm-cvw{position:relative;line-height:0}.gm-cvw canvas{border-radius:12px;touch-action:none;display:block;box-shadow:0 6px 20px #0003}
.gm-side{flex:1;min-width:170px}@media(max-width:700px){.gm-arc{flex-direction:column-reverse;align-items:center;gap:4px}.gm-side{min-width:0;text-align:center}.gm-side .gm-help,.gm-side .gm-lab{display:none}.gm-now{margin:0;font-size:1.05rem}#gm-nx{display:none}.gm-pad{margin:6px 0}.gm-pad button{height:48px}}.gm-now{font-size:1.25rem;margin:2px 0 10px}.gm-pad{display:grid;grid-template-columns:repeat(5,minmax(48px,64px));gap:8px;justify-content:center;margin:12px 0}.gm-arc.mun~.gm-pad{grid-template-columns:repeat(3,64px)}
.gm-pad button{height:54px;border:0;border-radius:14px;background:#13285f;color:#fff;font-size:1.5rem;cursor:pointer;touch-action:manipulation;user-select:none}.gm-pad button:active{background:#2f5bea}
.gm-quiz{position:absolute;inset:0;background:#0b1430e6;display:grid;place-items:center;padding:12px;line-height:1.3;border-radius:12px}.gm-quiz>div{text-align:center;color:#fff}.gm-quiz h3{font-size:1.3rem;margin:6px 0 12px}.gm-qt{color:#ffd84d;font-weight:800}.gm-quiz .gm-help{color:#c9d3ff;font-size:.8rem}
.gm-qo{display:grid;gap:8px}.gm-qo button{border:0;border-radius:12px;padding:12px;font:800 1.05rem system-ui;cursor:pointer;background:#fff;color:#13285f}.gm-qo button:nth-child(1){border-left:8px solid #F04A4A}.gm-qo button:nth-child(2){border-left:8px solid #3DC46B}.gm-qo button:nth-child(3){border-left:8px solid #F5C518}.gm-qo button:nth-child(4){border-left:8px solid #13a8c9}
.gm-arc.mun~.gm-pad.run{grid-template-columns:repeat(3,minmax(64px,110px))}.gm-big2{font-size:1.5rem;color:#d6336c}.gm-tok{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:4px 0}.gm-tok span{color:#fff;font-weight:800;border-radius:999px;padding:5px 12px;text-shadow:0 1px 1px #0005}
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
  window.GAMES = { useWords: (list, label, lv) => { G.cw = list && list.length ? { list, label } : null; if (lv) G.lv = lv; G.game = null; G.st = null; stopTimer(); }, draw, bank, myLevels, start, list: GAMES, state: () => G, startLive, stopLive, peers: l => { G.peers = l || []; }, team: o => { G.team = o; }, zteam: o => { G.zteam = o; }, pause: b => { G.paused = !!b; }, redraw: () => draw() };
})();
