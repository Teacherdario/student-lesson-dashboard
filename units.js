/* Teacher Dario · 🗺️ My Course (A1–C2; PET/FCE untouched).
   Every reading lesson becomes a unit with 4 stations: 📖 lesson step by step · 🎤 speaking lab (checked with speech recognition)
   · 🎮 games with the unit words · 📝 unit test (stars). Plus: daily goal, streak, XP, smart review of mistakes (spaced repetition)
   and a printable certificate when a level is complete. */
(function () {
  if (typeof LESSONS === "undefined") return;
  const LV = ["A1", "A2", "B1", "B2", "C1", "C2"];
  const E = t => String(t == null ? "" : t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const rnd = seed => { let h = 2166136261; for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 100000) / 100000; }; };
  const shufS = (a, r) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const DAY = 864e5, now = () => Date.now();
  const today = (d) => { const x = d ? new Date(d) : new Date(); return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); };
  const SPK = "speechSynthesis" in window, REC = window.SpeechRecognition || window.webkitSpeechRecognition;
  const say = (t, r) => { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = "en-US"; u.rate = r || .9; speechSynthesis.speak(u); } catch (e) { } };
  const C = () => { if (typeof S === "undefined") return { xp: {}, goal: 50, rev: [], u: {}, cert: {} }; const c = S.course || (S.course = {}); c.xp = c.xp || {}; c.goal = c.goal || 50; c.rev = c.rev || []; c.u = c.u || {}; c.cert = c.cert || {}; return c; };
  const persist = () => { try { save(); } catch (e) { } };
  const U = id => { const c = C(); return c.u[id] || (c.u[id] = {}); };
  const curView = () => location.hash.slice(1);
  const lessonsOf = L => LESSONS.filter(l => l.level === L);
  const myLevels = () => { if (window.TD_TEACHER) return LV; const c = (window.TD_CODES || []).filter(x => LV.includes(x)); return c.length ? LV.filter(l => c.includes(l)) : [LV.includes(window.TD_LEVEL) ? window.TD_LEVEL : "A1"]; };
  const track = (t) => { try { window.TRACK && TRACK.done && TRACK.done("🗺️", t); } catch (e) { } };

  /* ---------- XP · daily goal · streak ---------- */
  function addXP(n) { const c = C(), d = today(); c.xp[d] = (c.xp[d] || 0) + n; const keys = Object.keys(c.xp).sort(); if (keys.length > 120) keys.slice(0, keys.length - 120).forEach(k => delete c.xp[k]); persist(); const h = document.getElementById("co-xp"); if (h) h.innerHTML = hudHTML(); }
  function streak() { const c = C(); let n = 0, t = new Date(); if ((c.xp[today(t)] || 0) < 10) t = new Date(t.getTime() - DAY); while ((c.xp[today(t)] || 0) >= 10) { n++; t = new Date(t.getTime() - DAY); } return n; }
  window.addEventListener("td-xp", e => addXP((e.detail && e.detail.n) || 5));

  /* ---------- smart review (spaced repetition of mistakes) ---------- */
  const BOX = [0, 1, 3, 7, 14, 30];
  let MEAN = null;
  function meaning(w) { if (!MEAN) { MEAN = new Map(); LESSONS.forEach(l => Object.entries(l.g).forEach(([k, v]) => MEAN.set(k.toLowerCase(), v))); try { LV.forEach(L => { (window.VOCAB ? VOCAB.units(L) : []).forEach(u => (u.words || []).forEach(x => { if (x.w && x.es && !MEAN.has(x.w.toLowerCase())) MEAN.set(x.w.toLowerCase(), x.es); })); (window.VERBS ? VERBS.units(L) : []).forEach(a => (a || []).forEach(v => { if (v.b && v.es && !MEAN.has(v.b.toLowerCase())) MEAN.set(v.b.toLowerCase(), v.es); })); }); } catch (e) { } }
    return MEAN.get(String(w || "").toLowerCase()); }
  function addMiss(it) {
    const c = C(); let item;
    if (it.w) { const m = meaning(it.w); if (!m) return; item = { k: "w:" + it.w.toLowerCase(), w: it.w, m, src: it.src || "" }; }
    else if (it.q && it.o) item = { k: "q:" + it.q.slice(0, 80), q: it.q, o: it.o, a: it.a, src: it.src || "" };
    else return;
    const ex = c.rev.find(x => x.k === item.k); if (ex) { ex.box = 0; ex.due = now(); ex.miss = (ex.miss || 0) + 1; }
    else { item.box = 0; item.due = now(); item.miss = 1; c.rev.push(item); if (c.rev.length > 400) c.rev.splice(0, c.rev.length - 400); }
    persist();
  }
  window.addEventListener("td-miss", e => addMiss(e.detail || {}));
  const dueList = () => C().rev.filter(x => x.due <= now());
  function revQ(x, r) {
    if (x.q) return { q: x.q, o: x.o, a: x.a, src: x.src };
    const pool = [...new Set(LESSONS.flatMap(l => Object.values(l.g)).concat(C().rev.filter(y => y.m).map(y => y.m)))].filter(m => m !== x.m);
    const o = shufS([x.m, ...shufS(pool, r).slice(0, 3)], r);
    return { q: `What does “${x.w}” mean? · ¿Qué significa?`, o, a: o.indexOf(x.m), say: x.w, src: x.src };
  }

  /* ---------- unit test ---------- */
  function buildTest(l, seed) {
    const r = rnd(l.id + "T" + seed), keys = Object.keys(l.g), out = [];
    shufS(keys, r).slice(0, 4).forEach(w => { const o = shufS([l.g[w], ...shufS(keys.filter(k => k !== w), r).slice(0, 3).map(k => l.g[k])], r); out.push({ sec: "🧠 Vocabulary", q: `What does “${w}” mean?`, o, a: o.indexOf(l.g[w]), say: w }); });
    shufS(l.vq || [], r).slice(0, 3).forEach(x => { const o = shufS([x[1], ...shufS(keys.filter(k => k !== x[1]), r).slice(0, 3)], r); out.push({ sec: "🧩 Words in context", q: x[0], o, a: o.indexOf(x[1]) }); });
    shufS(l.gq || [], r).slice(0, 4).forEach(x => out.push({ sec: "📐 Grammar", q: x.q, o: x.o, a: x.a }));
    const ss = l.s.filter(t => keys.some(w => new RegExp("\\b" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "i").test(t)));
    shufS(ss, r).slice(0, 2).forEach(t => { const w = keys.find(w => new RegExp("\\b" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "i").test(t)); const o = shufS([w, ...shufS(keys.filter(k => k !== w), r).slice(0, 2)], r);
      out.push({ sec: "📖 Reading", q: t.replace(new RegExp("\\b" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "i"), "_____"), o, a: o.indexOf(w) }); });
    if (SPK) shufS(l.s, r).slice(0, 2).forEach(t => { const o = shufS([t, ...shufS(l.s.filter(x => x !== t), r).slice(0, 2)], r); out.push({ sec: "🎧 Listening", listen: t, q: "Listen and choose the sentence you hear. · Escucha y elige.", o, a: o.indexOf(t) }); });
    return out;
  }
  const starsOf = p => p >= 90 ? 3 : p >= 75 ? 2 : p >= 60 ? 1 : 0;
  const starTxt = n => "★".repeat(n) + "☆".repeat(3 - n);

  /* ---------- speaking lab ---------- */
  const NUMW = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty".split(" ");
  const norm = t => String(t).toLowerCase().replace(/[’']/g, "'").replace(/[^a-z0-9' ]+/g, " ").split(/\s+/).filter(Boolean).map(w => /^\d+$/.test(w) && +w <= 20 ? NUMW[+w] : w);
  function compare(target, said) { const a = norm(target), b = norm(said); const m = a.map(() => false); let j = 0;
    // greedy in-order matching with a small look-ahead
    a.forEach((w, i) => { for (let k = j; k < Math.min(b.length, j + 4); k++) if (b[k] === w || (w.length > 6 && b[k] && b[k].slice(0, w.length - 1) === w.slice(0, w.length - 1))) { m[i] = true; j = k + 1; break; } });
    return { words: target.split(/\s+/), ok: (() => { let p = 0; return target.split(/\s+/).map(tok => { const n = norm(tok); if (!n.length) return true; const r = m[p]; p += n.length; return r; }); })(), pct: a.length ? Math.round(100 * m.filter(Boolean).length / a.length) : 0 }; }
  let RECO = null;
  function listen(onDone, onErr, long) {
    if (!REC) return onErr("nosupport"); try { if (RECO) RECO.abort(); } catch (e) { }
    const r = new REC(); RECO = r; r.lang = "en-US"; r.interimResults = false; r.maxAlternatives = 3; r.continuous = !!long; let txt = "";
    r.onresult = e => { for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) txt += " " + e.results[i][0].transcript; };
    r.onerror = e => { RECO = null; onErr(e.error || "error"); }; r.onend = () => { if (RECO === r) { RECO = null; onDone(txt.trim()); } };
    try { r.start(); } catch (e) { onErr("start"); }
    if (long) setTimeout(() => { try { r.stop(); } catch (e) { } }, 30000);
    return r;
  }
  function speakItems(l) { const ss = l.s.filter(t => t.split(/\s+/).length >= 4 && t.split(/\s+/).length <= (LV.indexOf(l.level) < 2 ? 12 : 20)); const r = rnd(l.id + "sp"); return shufS(ss.length >= 3 ? ss : l.s, r).slice(0, 3); }

  /* ---------- views ---------- */
  const V = { lv: null, unit: null, mode: null, t: null, rv: null, msg: "" };
  function hudHTML() { const c = C(), d = c.xp[today()] || 0, g = c.goal, pct = Math.min(100, Math.round(100 * d / g)), st = streak(), due = dueList().length;
    return `<div class="co-hud"><div class="co-ring" style="--p:${pct}"><b>${d}</b><small>/${g} XP</small></div><div class="co-hs"><span>🔥 <b>${st}</b> day${st === 1 ? "" : "s"} · días seguidos</span><span>🎯 Daily goal · Meta diaria: <select data-co="goal">${[20, 50, 100, 150].map(n => `<option value="${n}" ${n === g ? "selected" : ""}>${n} XP</option>`).join("")}</select></span></div>
      <button type="button" class="btn ${due ? "primary" : ""} co-rvb" data-co="review">🔁 Smart review · Repaso${due ? ` <span class="co-badge">${due}</span>` : ""}</button></div>`; }
  function unitState(l) { const u = U(l.id), P = (S.path || {})[l.id], B = window.PATH ? PATH.build(l) : null;
    const path = !!(P && B && B.steps.every(s => P.done[s.id])), pathN = P && B ? B.steps.filter(s => P.done[s.id]).length : 0;
    return { path, pathN, pathT: B ? B.steps.length : 11, speak: u.speak != null, game: !!u.game, test: (u.best || 0) >= 60, stars: starsOf(u.best || 0), best: u.best || 0, n: [path, u.speak != null, !!u.game, (u.best || 0) >= 60].filter(Boolean).length }; }
  function canDo(l) { const k = LV.indexOf(l.level); return [`I can understand a ${k < 2 ? "short " : ""}text about ${l.topic.toLowerCase()}.`, `I can use ${l.gr.t.toLowerCase()}.`, `I can use ${Object.keys(l.g).length} new words: ${Object.keys(l.g).slice(0, 3).join(", ")}…`, `I can talk and write about ${l.topic.toLowerCase()}.`]; }
  function mapHTML() {
    const levels = myLevels(); if (!V.lv || !levels.includes(V.lv)) V.lv = (levels.find(L => lessonsOf(L).some(l => unitState(l).n < 4)) || levels[0]);
    const ls = lessonsOf(V.lv), st = ls.map(unitState), done = st.filter(s => s.test).length, next = st.findIndex(s => s.n < 4);
    const cert = C().cert[V.lv], all = ls.length && st.every(s => s.test);
    return `<div class="co"><div class="co-head"><div><p class="sub">Smart Results · Talk with Power</p><h1>🗺️ My Course · Mi curso</h1><p class="sub">Your path, one unit at a time. Each unit: 📖 lesson · 🎤 speaking · 🎮 games · 📝 test. · Tu camino, unidad por unidad.</p></div></div>
      <div id="co-xp">${hudHTML()}</div>
      <div class="co-lvs">${levels.map(L => { const s2 = lessonsOf(L).map(unitState), d = s2.filter(s => s.test).length; return `<button type="button" class="co-lv" data-co="lv" data-v="${L}" aria-pressed="${V.lv === L}" style="--lc:var(--${L.toLowerCase()})"><b>${L}</b><small>${d}/${s2.length}</small></button>`; }).join("")}</div>
      <div class="co-prog"><div class="co-bar"><i style="width:${ls.length ? Math.round(100 * done / ls.length) : 0}%;background:var(--${V.lv.toLowerCase()})"></i></div><span>${done} / ${ls.length} units passed · unidades aprobadas</span></div>
      ${all ? `<div class="card co-certc"><span>🏆</span><div><b>Level ${V.lv} complete! · ¡Nivel terminado!</b><p class="sub">${cert ? "You earned your certificate." : "Get your certificate."}</p></div><button class="btn primary" data-co="cert">🎓 ${cert ? "View" : "Get"} certificate · Certificado</button></div>` : ""}
      ${[0, 5].filter(b => b < ls.length).map(b0 => { const idx = ls.map((_, i) => i).filter(i => i >= b0 && i < b0 + 5), dn = idx.filter(i => st[i].n === 4).length, k = V.lv + b0, op = OPENB[k] != null ? OPENB[k] : (next < 0 ? b0 === 0 : next >= b0 && next < b0 + 5);
        return `<details class="acc co-blk" data-cob="${k}" ${op ? "open" : ""}><summary>${b0 === 0 ? "🚩 Part 1" : "🏁 Part 2"} · Units ${b0 + 1}–${idx[idx.length - 1] + 1} <span class="sub">${idx.map(i => st[i].n === 4 ? "✅" : i === next ? "▶️" : "⚪").join("")}</span><span class="sub">${dn}/${idx.length}</span></summary><div class="acc-b">
      <div class="co-path">${idx.map(i => { const l = ls[i], s = st[i], cur = i === next, cls = s.n === 4 ? "done" : cur ? "cur" : s.n ? "half" : ""; const ph = typeof PHOTOS !== "undefined" && PHOTOS[l.id];
        return `<button type="button" class="co-node ${cls} ${i % 2 ? "r" : "l"}" data-co="unit" data-v="${l.id}" style="--lc:var(--${V.lv.toLowerCase()})">
          <span class="co-dot">${s.n === 4 ? "✓" : i + 1}</span><span class="co-card">${ph ? `<img src="${ph.src}" alt="" loading="lazy" width="80" height="60">` : ""}<span><small>Unit ${i + 1} · ${E(l.topic)}</small><b>${E(l.title)}</b><span class="co-st">${["📖", "🎤", "🎮", "📝"].map((ic, k) => `<i class="${[s.path, s.speak, s.game, s.test][k] ? "on" : ""}">${ic}</i>`).join("")}<em>${s.best ? starTxt(s.stars) : ""}</em></span>${cur ? `<span class="co-go">▶ Continue · Continuar</span>` : ""}</span></span></button>`; }).join("")}</div></div></details>`; }).join("")}</div>`;
  }
  function unitHTML(l) {
    const s = unitState(l), u = U(l.id), i = lessonsOf(l.level).indexOf(l), ph = typeof PHOTOS !== "undefined" && PHOTOS[l.id];
    const st = (n, ic, t, es, d, sub, btn, act) => `<div class="co-sta ${d ? "done" : ""}"><span class="co-num">${d ? "✓" : n}</span><div class="co-sb"><b>${ic} ${t}</b> <span class="sub">${es}</span><p class="sub">${sub}</p></div><button type="button" class="btn ${d ? "" : "primary"}" data-co="${act}">${btn}</button></div>`;
    return `<div class="co"><button type="button" class="co-back" data-co="map">← My course · Mi curso</button>
      <div class="card co-uh" style="--lc:var(--${l.level.toLowerCase()})">${ph ? `<img src="${ph.src}" alt="" width="600" height="400">` : ""}<div><small><span class="lvl ${l.level}">${l.level}</span> Unit ${i + 1} · ${E(l.topic)}</small><h1>${E(l.title)}</h1>
        <details class="co-goals"><summary>🎯 In this unit · En esta unidad <span class="sub">(${canDo(l).length})</span></summary><ul class="co-can">${canDo(l).map(t => `<li>${E(t)}</li>`).join("")}</ul></details><p class="sub">⏱ About 40–60 minutes · Unos 40–60 minutos</p></div></div>
      <div class="co-stas">
      ${st(1, "📖", "Lesson step by step", "· Lección paso a paso", s.path, `Read, listen, vocabulary, grammar, speaking and writing (${s.pathN}/${s.pathT} steps).`, s.path ? "Review · Repasar" : s.pathN ? "Continue · Continuar" : "Start · Empezar", "lesson")}
      ${st(2, "🎤", "Speaking lab", "· Laboratorio de habla", s.speak, REC ? `Read sentences aloud and answer a question. The app checks your pronunciation.${u.speak != null ? ` Best: <b>${u.speak}%</b>` : ""}` : "Speaking check needs Chrome or Edge (computer or Android). · Necesita Chrome o Edge.", s.speak ? "Again · Otra vez" : "Start · Empezar", "speak")}
      ${st(3, "🎮", "Play with the unit words", "· Juega con las palabras", s.game, "Word search, Word Runner, Verb Crossing and more, with the words of this unit.", "Play · Jugar", "game")}
      ${st(4, "📝", "Unit test", "· Examen de la unidad", s.test, `${buildTest(l, 1).length} questions. Pass with 60% or more.${u.best ? ` Best: <b>${u.best}%</b> ${starTxt(s.stars)}` : ""}`, s.test ? "Try again · Repetir" : "Take the test · Hacer examen", "test")}
      </div></div>`;
  }
  function testHTML(l) {
    const T = V.t, it = T.items[T.i];
    if (T.end) { const p = Math.round(100 * T.ok / T.items.length), n = starsOf(p), u = U(l.id);
      return `<div class="co"><button type="button" class="co-back" data-co="unitback">← ${E(l.title)}</button><div class="card co-res"><div class="co-big">${p >= 60 ? "🏆" : "💪"}</div><h2>${p}% · ${starTxt(n)}</h2>
        <p>${p >= 60 ? "Unit passed! · ¡Unidad aprobada!" : "Almost! You need 60% to pass. Your mistakes are now in Smart review. · ¡Casi! Necesitas 60%. Tus errores están en el Repaso."}</p><p class="sub">Best score · Mejor: ${u.best || p}%</p>
        <div class="row" style="justify-content:center"><button class="btn primary" data-co="${p >= 60 ? "nextunit" : "test"}">${p >= 60 ? "Next unit · Siguiente unidad →" : "Try again · Intentar otra vez"}</button><button class="btn" data-co="unitback">Back to the unit · Volver</button></div></div></div>`; }
    return `<div class="co"><button type="button" class="co-back" data-co="unitback">✕ ${E(l.title)}</button><div class="card co-t"><div class="co-tq"><span>📝 Unit test · ${T.i + 1}/${T.items.length}</span><span>${it.sec}</span></div><div class="pa-qnav">${T.items.map((_, i) => `<i class="${i < T.i ? "d" : i === T.i ? "c" : ""}"></i>`).join("")}</div>
      ${it.listen ? `<div class="row"><button class="btn primary" data-co="tsay">🔊 Listen · Escucha</button><button class="btn" data-co="tsays">🐢 Slow</button></div>` : ""}<h3 lang="en">${E(it.q)}${it.say ? ` <button class="icon sm" data-co="tsayw" aria-label="Listen">🔊</button>` : ""}</h3>
      <div class="pa-opts col">${it.o.map((o, i) => `<button type="button" class="opt ${T.pick === i ? (i === it.a ? "ok" : "no") : T.pick != null && i === it.a ? "ok" : ""}" data-co="tans" data-v="${i}" ${T.pick != null ? "disabled" : ""} lang="en">${E(o)}</button>`).join("")}</div>
      ${T.pick != null ? `<p class="fb ${T.pick === it.a ? "ok" : "no"}">${T.pick === it.a ? "✓ Correct · ¡Correcto!" : "✗ The answer is · La respuesta es: " + E(it.o[it.a])}</p><div class="row"><button class="btn primary" data-co="tnext">${T.i + 1 < T.items.length ? "Next · Siguiente →" : "See my result · Ver resultado"}</button></div>` : ""}</div></div>`;
  }
  function speakHTML(l) {
    const sp = V.sp, items = speakItems(l), q = l.w || "What do you think about this topic?";
    const part = sp.i < items.length ? "read" : sp.i === items.length ? "talk" : "end";
    const head = `<div class="co"><button type="button" class="co-back" data-co="unitback">✕ ${E(l.title)}</button><div class="card co-t"><div class="co-tq"><span>🎤 Speaking lab · ${Math.min(sp.i + 1, items.length + 1)}/${items.length + 1}</span><span>${part === "read" ? "Read aloud · Lee en voz alta" : "Answer · Responde"}</span></div>`;
    if (!REC) return head + `<p class="pa-intro">Your browser can't check speech. Use <b>Chrome</b> or <b>Edge</b> on a computer or Android phone. You can still practise: listen to the model and repeat. · Tu navegador no puede revisar el habla.</p>${items.map(t => `<p lang="en"><button class="icon sm" data-co="say" data-v="${E(t)}">🔊</button> ${E(t)}</p>`).join("")}<div class="row"><button class="btn primary" data-co="spself">I practised · Practiqué ✓</button></div></div></div>`;
    if (part === "end") { const avg = Math.round(sp.scores.reduce((a, b) => a + b, 0) / Math.max(1, sp.scores.length));
      return head + `<div class="co-res"><div class="co-big">${avg >= 80 ? "🌟" : avg >= 60 ? "👍" : "💪"}</div><h2>${avg}%</h2><p>${avg >= 80 ? "Excellent pronunciation! · ¡Excelente pronunciación!" : avg >= 60 ? "Good job! Keep practising the red words. · ¡Bien! Practica las palabras en rojo." : "Keep practising! Listen to the model and try again. · Sigue practicando."}</p>
        <div class="row" style="justify-content:center"><button class="btn primary" data-co="unitback">Back to the unit · Volver</button><button class="btn" data-co="speak">Again · Otra vez</button></div></div></div></div>`; }
    if (part === "read") { const t = items[sp.i], res = sp.res;
      return head + `<p class="pa-intro">Listen, then press 🎤 and read the sentence aloud. · Escucha y luego lee en voz alta.</p><h3 class="co-say" lang="en">${res ? res.words.map((w, i) => `<span class="${res.ok[i] ? "g" : "r"}">${E(w)}</span>`).join(" ") : E(t)}</h3>
        <div class="row"><button class="btn" data-co="say" data-v="${E(t)}">🔊 Model · Modelo</button><button class="btn" data-co="sayslow" data-v="${E(t)}">🐢 Slow</button><button class="btn primary co-mic ${sp.on ? "on" : ""}" data-co="rec">${sp.on ? "⏺ Listening… · Escuchando…" : "🎤 Speak · Habla"}</button></div>
        ${res ? `<p class="fb ${res.pct >= 80 ? "ok" : res.pct >= 50 ? "" : "no"}"><b>${res.pct}%</b> · ${res.pct >= 80 ? "Great! · ¡Muy bien!" : res.pct >= 50 ? "Good, practise the red words. · Bien, practica las rojas." : "Try again slowly. · Inténtalo despacio."}</p><p class="sub">We heard · Escuchamos: “${E(res.said || "…")}”</p><div class="row"><button class="btn" data-co="rec">↺ Try again · Otra vez</button><button class="btn primary" data-co="spnext">Next · Siguiente →</button></div>` : ""}
        ${sp.err ? `<p class="fb no">${E(sp.err)}</p>` : ""}</div></div>`; }
    const res = sp.talk, keys = Object.keys(l.g);
    return head + `<p class="pa-intro">Answer the question in 3–5 sentences (up to 30 seconds). Try to use words from the unit. · Responde en 3–5 oraciones.</p><h3 lang="en">💬 ${E(q)}</h3><p class="sub">Use · Usa: ${keys.slice(0, 6).map(w => `<span class="wchip" lang="en">${E(w)}</span>`).join(" ")}</p>
      <div class="row"><button class="btn primary co-mic ${sp.on ? "on" : ""}" data-co="talk">${sp.on ? "⏹ Stop · Detener" : "🎤 Start speaking · Empieza a hablar"}</button></div>
      ${res ? `<div class="note"><p><b>We heard · Escuchamos:</b> “${E(res.txt || "…")}”</p><p>🗣️ ${res.n} words · palabras ${res.n >= (LV.indexOf(l.level) < 2 ? 15 : 35) ? "✅" : "🟡 try to say more · di un poco más"}<br>🧠 Unit words · Palabras de la unidad: ${res.used.length ? res.used.map(E).join(", ") + " ✅" : "none yet 🟡"}</p></div>
      <div class="row"><button class="btn" data-co="talk">↺ Try again · Otra vez</button><button class="btn primary" data-co="spfinish">Finish · Terminar ✓</button></div>` : ""}${sp.err ? `<p class="fb no">${E(sp.err)}</p>` : ""}</div></div>`;
  }
  function reviewHTML() {
    const R = V.rv;
    if (!R.items.length) return `<div class="co"><button type="button" class="co-back" data-co="map">← My course · Mi curso</button><div class="card co-res"><div class="co-big">🎉</div><h2>Nothing to review now! · ¡Nada que repasar!</h2><p>When you make a mistake in a lesson, test or game, it comes back here at the right time so you never forget it. · Cuando te equivocas, la palabra regresa aquí en el momento justo.</p><p class="sub">Words in your review box · Palabras en tu caja: ${C().rev.length}</p></div></div>`;
    if (R.i >= R.items.length) return `<div class="co"><button type="button" class="co-back" data-co="map">← My course · Mi curso</button><div class="card co-res"><div class="co-big">🧠</div><h2>${R.ok}/${R.items.length} · Review done! · ¡Repaso terminado!</h2><p>+${R.ok * 2} XP. Correct items come back later (1, 3, 7, 14, 30 days). · Las correctas regresan después.</p><div class="row" style="justify-content:center"><button class="btn primary" data-co="map">My course · Mi curso</button>${dueList().length ? `<button class="btn" data-co="review">More review · Más repaso (${dueList().length})</button>` : ""}</div></div></div>`;
    const x = R.items[R.i], it = R.qs[R.i];
    return `<div class="co"><button type="button" class="co-back" data-co="map">✕ Smart review</button><div class="card co-t"><div class="co-tq"><span>🔁 Smart review · ${R.i + 1}/${R.items.length}</span><span class="sub">${E(it.src || "")} · Box ${x.box + 1}/6</span></div><div class="pa-qnav">${R.items.map((_, i) => `<i class="${i < R.i ? "d" : i === R.i ? "c" : ""}"></i>`).join("")}</div>
      <h3 lang="en">${E(it.q)}${it.say ? ` <button class="icon sm" data-co="say" data-v="${E(it.say)}">🔊</button>` : ""}</h3>
      <div class="pa-opts col">${it.o.map((o, i) => `<button type="button" class="opt ${R.pick === i ? (i === it.a ? "ok" : "no") : R.pick != null && i === it.a ? "ok" : ""}" data-co="rans" data-v="${i}" ${R.pick != null ? "disabled" : ""}>${E(o)}</button>`).join("")}</div>
      ${R.pick != null ? `<p class="fb ${R.pick === it.a ? "ok" : "no"}">${R.pick === it.a ? "✓ Correct · ¡Correcto! It comes back in " + BOX[Math.min(5, x.box)] + " days." : "✗ It will come back soon. · Regresará pronto."}</p><div class="row"><button class="btn primary" data-co="rnext">Next · Siguiente →</button></div>` : ""}</div></div>`;
  }
  function certHTML(L) {
    const c = C(), ls = lessonsOf(L), avg = Math.round(ls.reduce((a, l) => a + (U(l.id).best || 0), 0) / Math.max(1, ls.length)), d = new Date(c.cert[L] || now());
    const name = String(window.TD_ME || "Student"), DESC = { A1: "Beginner", A2: "Elementary", B1: "Intermediate", B2: "Upper-intermediate", C1: "Advanced", C2: "Proficiency" };
    return `<div class="co"><div class="row co-noprint"><button type="button" class="co-back" data-co="map">← My course · Mi curso</button><button class="btn primary" data-co="print">🖨️ Print or save as PDF · Imprimir o guardar PDF</button></div>
      <div class="co-cert" id="co-cert" style="--lc:var(--${L.toLowerCase()})"><div class="co-cert-in"><img src="logo-smart.svg" alt="Smart Results logo" width="90" height="90"><p class="co-c1">CERTIFICATE OF ACHIEVEMENT</p><p class="co-c2">This certifies that</p><h2>${E(name)}</h2>
      <p class="co-c2">has successfully completed the self-study course</p><h3>English ${L} · ${DESC[L]}</h3><p class="co-c3">${ls.length} units · average unit test score ${avg}% · CEFR level ${L}</p>
      <div class="co-c4"><div><b>${d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</b><span>Date</span></div><div><b class="co-sig">Smart Results</b><span>Talk with Power</span></div></div></div></div></div>`;
  }
  function draw() {
    const r = document.getElementById("v-course"); if (!r) return; const l = V.unit && byId(V.unit);
    r.innerHTML = V.mode === "test" && l ? testHTML(l) : V.mode === "speak" && l ? speakHTML(l) : V.mode === "review" ? reviewHTML() : V.mode === "cert" ? certHTML(V.lv) : l ? unitHTML(l) : mapHTML();
  }
  const top = () => { try { window.scrollTo({ top: 0, behavior: "smooth" }); } catch (e) { } };

  const OPENB = {};
  document.addEventListener("click", e => { const sm = e.target.closest && e.target.closest(".co-blk>summary"); if (!sm) return; const d = sm.parentElement; setTimeout(() => { OPENB[d.dataset.cob] = d.open; }, 0); });
  /* ---------- actions ---------- */
  document.addEventListener("click", ev => {
    const b = ev.target.closest("#v-course [data-co]"); if (!b) return; const a = b.dataset.co, v = b.dataset.v, l = V.unit && byId(V.unit);
    if (a === "lv") { V.lv = v; return draw(); }
    if (a === "goal") return;
    if (a === "map") { V.unit = null; V.mode = null; draw(); return top(); }
    if (a === "unit") { V.unit = v; V.mode = null; draw(); return top(); }
    if (a === "unitback") { V.mode = null; try { RECO && RECO.abort(); } catch (e) { } draw(); return top(); }
    if (a === "lesson" && l) { if (typeof openLesson === "function") openLesson(l.id); location.hash = "reader"; return; }
    if (a === "game" && l && window.GAMES) { GAMES.useWords(Object.entries(l.g).map(([w, m]) => ({ w, es: m, e: (l.s.find(t => new RegExp("\\b" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "i").test(t)) || ""), t: "" })), `${l.level} · ${l.title}`, l.level); U(l.id).game = 1; persist(); track(`${l.level} · ${l.title}: games`); location.hash = "games"; return; }
    if (a === "test" && l) { const u = U(l.id); u.seed = (u.seed || 0) + 1; V.t = { items: buildTest(l, u.seed), i: 0, ok: 0, pick: null }; V.mode = "test"; draw(); return top(); }
    if (a === "tsay" || a === "tsays") { const it = V.t.items[V.t.i]; return say(it.listen, a === "tsays" ? .65 : .95); }
    if (a === "tsayw") { const it = V.t.items[V.t.i]; return say(it.say); }
    if (a === "tans") { const T = V.t, it = T.items[T.i]; if (T.pick != null) return; T.pick = +v; if (+v === it.a) T.ok++; else addMiss(it.say ? { w: it.say, src: l.level + " · " + l.title } : { q: it.listen ? "🎧 " + it.listen : it.q, o: it.o, a: it.a, src: l.level + " · " + l.title }); return draw(); }
    if (a === "tnext") { const T = V.t; T.pick = null; T.i++; if (T.i >= T.items.length) { T.end = true; const p = Math.round(100 * T.ok / T.items.length), u = U(l.id); u.best = Math.max(u.best || 0, p); u.last = p; addXP(p >= 60 ? 50 : 15); track(`${l.level} · ${l.title}: unit test ${p}% ${starTxt(starsOf(p))}`);
        const ls = lessonsOf(l.level); if (ls.every(x => (U(x.id).best || 0) >= 60) && !C().cert[l.level]) { C().cert[l.level] = now(); track(`🎓 Certificate ${l.level}`); } persist(); } draw(); return top(); }
    if (a === "nextunit") { const ls = lessonsOf(l.level), n = ls[ls.indexOf(l) + 1]; V.mode = null; V.unit = n ? n.id : null; draw(); return top(); }
    if (a === "speak" && l) { V.sp = { i: 0, scores: [], res: null, on: false }; V.mode = "speak"; draw(); return top(); }
    if (a === "say" || a === "sayslow") return say(v, a === "sayslow" ? .65 : .9);
    if (a === "rec") { const sp = V.sp, t = speakItems(l)[sp.i]; if (sp.on) { try { RECO && RECO.stop(); } catch (e) { } return; } sp.on = true; sp.err = ""; draw();
      listen(said => { sp.on = false; if (!said) { sp.err = "We didn't hear anything. Check the microphone and speak clearly. · No escuchamos nada."; return draw(); } const res = compare(t, said); res.said = said; sp.res = res; sp.best = Math.max(sp.best || 0, res.pct); draw(); },
        err => { sp.on = false; sp.err = err === "not-allowed" ? "Allow the microphone in your browser. · Permite el micrófono." : err === "no-speech" ? "We didn't hear you. Try again closer to the mic. · No te escuchamos." : "Speech check didn't work. Try again. · Inténtalo otra vez."; draw(); }); return; }
    if (a === "spnext") { const sp = V.sp; sp.scores.push(sp.best || (sp.res ? sp.res.pct : 0)); sp.best = 0; sp.res = null; sp.i++; return draw(); }
    if (a === "talk") { const sp = V.sp; if (sp.on) { try { RECO && RECO.stop(); } catch (e) { } return; } sp.on = true; sp.err = ""; draw();
      listen(txt => { sp.on = false; const used = Object.keys(l.g).filter(w => new RegExp("\\b" + w.split(" ")[0].replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i").test(txt)); sp.talk = { txt, n: norm(txt).length, used }; draw(); },
        err => { sp.on = false; sp.err = err === "not-allowed" ? "Allow the microphone in your browser. · Permite el micrófono." : "We didn't hear you. Try again. · No te escuchamos."; draw(); }, true); return; }
    if (a === "spfinish" || a === "spself") { const sp = V.sp, k = LV.indexOf(l.level); let talk = 0; if (sp.talk) talk = Math.min(100, Math.round(60 * Math.min(1, sp.talk.n / (k < 2 ? 15 : 35)) + 40 * Math.min(1, sp.talk.used.length / 2)));
      const sc = a === "spself" ? 0 : Math.round((sp.scores.reduce((x, y) => x + y, 0) + talk) / (sp.scores.length + 1)); sp.scores.push(talk); const u = U(l.id); u.speak = Math.max(u.speak || 0, sc); addXP(20); persist(); track(`${l.level} · ${l.title}: speaking ${sc}%`); sp.i = 99; if (a === "spself") { V.mode = null; } return draw(); }
    if (a === "review") { const due = dueList(), r = rnd("rv" + now()); let items = shufS(due, r).slice(0, 15); V.rv = { items, qs: items.map(x => revQ(x, r)), i: 0, ok: 0, pick: null }; V.mode = "review"; V.unit = null; draw(); return top(); }
    if (a === "rans") { const R = V.rv, x = R.items[R.i], it = R.qs[R.i]; if (R.pick != null) return; R.pick = +v; if (it.say && SPK) say(it.say);
      if (+v === it.a) { R.ok++; x.box = Math.min(5, x.box + 1); x.due = now() + BOX[x.box] * DAY; if (x.box >= 5) x.done = 1; addXP(2); } else { x.box = 0; x.due = now() + 10 * 6e4; }
      C().rev = C().rev.filter(y => !y.done); persist(); return draw(); }
    if (a === "rnext") { V.rv.pick = null; V.rv.i++; return draw(); }
    if (a === "cert") { V.mode = "cert"; draw(); return top(); }
    if (a === "print") { document.body.classList.add("co-printing"); setTimeout(() => { window.print(); setTimeout(() => document.body.classList.remove("co-printing"), 500); }, 50); return; }
  });
  document.addEventListener("change", ev => { const t = ev.target; if (t && t.dataset && t.dataset.co === "goal") { C().goal = +t.value; persist(); draw(); } });

  /* ---------- styles ---------- */
  const css = document.createElement("style");
  css.textContent = `
.co{max-width:900px}.co h1{margin:2px 0}.co-hud{display:flex;align-items:center;gap:16px;flex-wrap:wrap;background:var(--surface,#fff);border:1px solid var(--line);border-radius:18px;padding:12px 16px;margin:12px 0}
.co-ring{--p:0;width:76px;height:76px;border-radius:50%;background:conic-gradient(#3DC46B calc(var(--p)*1%),var(--line,#e3e7ee) 0);display:grid;place-items:center;position:relative}.co-ring::before{content:"";position:absolute;inset:8px;border-radius:50%;background:var(--surface,#fff)}.co-ring b,.co-ring small{position:relative;line-height:1}.co-ring b{font-size:1.3rem;margin-top:12px}.co-ring small{font-size:.65rem;color:var(--muted);margin-top:-14px}
.co-hs{display:grid;gap:6px;flex:1;min-width:200px}.co-hs select{border:1px solid var(--line);border-radius:8px;padding:2px 6px;font:inherit}.co-rvb{position:relative}.co-badge{background:#F04A4A;color:#fff;border-radius:99px;padding:1px 8px;margin-left:4px;font-size:.8rem}
.co-lvs{display:flex;gap:8px;flex-wrap:wrap;margin:6px 0}.co-lv{border:2px solid var(--line);border-top:5px solid var(--lc);background:var(--surface,#fff);color:inherit;border-radius:12px;padding:6px 14px;font:inherit;cursor:pointer;display:flex;flex-direction:column;align-items:center}.co-lv small{color:var(--muted)}.co-lv[aria-pressed=true]{background:var(--lc);color:#fff;border-color:var(--lc)}.co-lv[aria-pressed=true] small{color:#fff}
.co-prog{display:flex;align-items:center;gap:12px;margin:10px 0}.co-prog span{font-weight:700;color:var(--muted);white-space:nowrap}.co-bar{flex:1;height:12px;background:var(--line,#e3e7ee);border-radius:99px;overflow:hidden}.co-bar i{display:block;height:100%;border-radius:99px}
.co-path{position:relative;display:grid;gap:10px;margin:16px 0;padding:6px 0}.co-path::before{content:"";position:absolute;left:50%;top:0;bottom:0;width:6px;margin-left:-3px;background:repeating-linear-gradient(var(--line,#e3e7ee) 0 14px,transparent 14px 24px);border-radius:9px}
.co-node{position:relative;display:flex;align-items:center;gap:10px;border:0;background:none;padding:0;font:inherit;color:inherit;cursor:pointer;width:50%;text-align:left}.co-node.l{justify-self:start;flex-direction:row-reverse;padding-right:22px}.co-node.r{justify-self:end;padding-left:22px}
.co-dot{position:absolute;top:50%;width:46px;height:46px;margin-top:-23px;border-radius:50%;display:grid;place-items:center;font:900 1.2rem system-ui;background:var(--surface,#fff);border:4px solid var(--line);z-index:1}.co-node.l .co-dot{right:-23px}.co-node.r .co-dot{left:-23px}
.co-node.done .co-dot{background:var(--lc);border-color:var(--lc);color:#fff}.co-node.half .co-dot{border-color:var(--lc)}.co-node.cur .co-dot{background:var(--lc);border-color:#fff;color:#fff;box-shadow:0 0 0 6px color-mix(in srgb,var(--lc) 35%,transparent);animation:coP 1.6s infinite}@keyframes coP{50%{box-shadow:0 0 0 12px color-mix(in srgb,var(--lc) 10%,transparent)}}
.co-card{display:flex;gap:10px;align-items:center;flex:1;background:var(--surface,#fff);border:1.5px solid var(--line);border-radius:16px;padding:10px;transition:transform .15s}.co-node:hover .co-card{transform:translateY(-2px);border-color:var(--lc)}.co-node.cur .co-card{border:2px solid var(--lc)}.co-card img{width:70px;height:56px;object-fit:cover;border-radius:10px;flex:none}
.co-card>span{display:flex;flex-direction:column;gap:2px;min-width:0}.co-card small{color:var(--muted);font-weight:700;font-size:.72rem;text-transform:uppercase}.co-card b{font-size:1rem}.co-st{display:flex;gap:4px;align-items:center}.co-st i{font-style:normal;filter:grayscale(1);opacity:.35}.co-st i.on{filter:none;opacity:1}.co-st em{font-style:normal;color:#d99a00;margin-left:4px;letter-spacing:1px}.co-go{color:var(--lc);font-weight:800;font-size:.85rem}
@media(max-width:640px){.co-path::before{left:22px}.co-node{width:100%}.co-node.l,.co-node.r{justify-self:stretch;flex-direction:row;padding:0 0 0 54px}.co-node.l .co-dot,.co-node.r .co-dot{left:0;right:auto}}
.co-blk .co-path{margin:6px 0}.co-goals>summary{cursor:pointer;font-weight:800;margin:6px 0}.co-head .sub{max-width:60ch}
.co-back{border:0;background:none;color:#2f5bea;font:inherit;font-weight:700;cursor:pointer;padding:4px 0;margin-bottom:6px}
.co-uh{display:grid;grid-template-columns:minmax(0,260px) 1fr;gap:16px;border-top:6px solid var(--lc)}.co-uh img{width:100%;height:100%;max-height:220px;object-fit:cover;border-radius:12px}.co-uh h1{margin:4px 0 8px}@media(max-width:640px){.co-uh{grid-template-columns:1fr}}
.co-can{margin:4px 0;padding-left:0;list-style:none}.co-can li{padding:3px 0}.co-can li::before{content:"✔ ";color:#1e9e4b;font-weight:900}
.co-stas{display:grid;gap:10px;margin:14px 0}.co-sta{display:flex;align-items:center;gap:14px;background:var(--surface,#fff);border:1.5px solid var(--line);border-radius:16px;padding:12px 14px}.co-sta.done{border-color:#3DC46B;background:#f2fbf5}.co-num{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;background:#eef2ff;font-weight:900;flex:none}.co-sta.done .co-num{background:#3DC46B;color:#fff}.co-sb{flex:1}.co-sb p{margin:2px 0 0}
.co-t{border:2px solid #2F4FD6}.co-tq{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;font-weight:800;color:var(--muted)}.co-t h3{font-size:1.2rem}.co-res{text-align:center}.co-big{font-size:3.2rem}
.co-say{font-size:1.4rem;line-height:1.6}.co-say .g{color:#1e9e4b;font-weight:800}.co-say .r{color:#c4262c;font-weight:800;text-decoration:underline wavy}.co-mic.on{background:#F04A4A;border-color:#F04A4A;animation:coP 1.2s infinite}
.co-certc{display:flex;align-items:center;gap:14px;border:2px solid #F5C518;background:#fffbea}.co-certc>span{font-size:2.4rem}.co-certc>div{flex:1}
.co-cert{background:#fff;color:#13285f;border:14px solid var(--lc);border-radius:8px;padding:10px;margin:12px 0;max-width:820px;aspect-ratio:1.414}.co-cert-in{border:2px solid #d9b44a;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:20px;gap:4px}
.co-c1{letter-spacing:.3em;font-weight:900;color:#a07b16;margin:6px 0}.co-c2{color:#5d6779;margin:2px 0}.co-cert h2{font:700 2.4rem Georgia,serif;margin:6px 0;border-bottom:2px solid #d9b44a;padding:0 30px 6px}.co-cert h3{font-size:1.5rem;margin:6px 0}.co-c3{color:#5d6779}.co-c4{display:flex;gap:60px;margin-top:18px}.co-c4 div{display:flex;flex-direction:column;border-top:1px solid #13285f;padding-top:4px;min-width:160px}.co-c4 span{font-size:.8rem;color:#5d6779}.co-sig{font:italic 700 1.3rem Georgia,serif}
@media print{body.co-printing *{visibility:hidden!important}body.co-printing #co-cert,body.co-printing #co-cert *{visibility:visible!important}body.co-printing #co-cert{position:fixed;left:0;top:0;width:100%;margin:0;border-radius:0}}`;
  document.head.appendChild(css);

  /* ---------- register the view (first in the menu) ---------- */
  if (typeof VIEWS !== "undefined" && !VIEWS.some(x => x[0] === "course")) {
    VIEWS.splice(0, 0, ["course", "My course", '<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15M15 6v15"/>']);
    const lib = document.getElementById("v-library"); if (lib && !document.getElementById("v-course")) { const sec = document.createElement("section"); sec.className = "view"; sec.id = "v-course"; sec.setAttribute("aria-label", "My course"); lib.parentNode.insertBefore(sec, lib); }
    const tabs = document.getElementById("tabs"); if (tabs) tabs.style.gridTemplateColumns = "repeat(" + VIEWS.length + ",1fr)";
    if (typeof render === "function") { const base = render; render = function () { base.apply(this, arguments); if (curView() === "course") draw(); }; }
  }
  window.addEventListener("hashchange", () => { if (curView() === "course") draw(); else try { RECO && RECO.abort(); } catch (e) { } });
  window.COURSE = { draw, addXP, addMiss, streak, buildTest, compare, state: () => V };
})();
