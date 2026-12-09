/* Teacher Dario · merges the longer readings (ext-*.js) into LESSONS and renders the extended grammar explanation */
(function () {
  function rng(seed) { let h = 2166136261; for (const c of String(seed)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return function () { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 100000) / 100000; }; }
  function shuf(a, r) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  window.EXT_MERGE = function (LESSONS) {
    const list = window.TD_EXT || []; const by = {}; LESSONS.forEach(l => by[l.id] = l);
    list.forEach(([id, e]) => {
      const l = by[id]; if (!l || l._ext) return; l._ext = 1;
      l.s0 = l.s.length;
      l.s = l.s.concat(e.s || []);
      l.g = Object.assign({}, l.g, e.g || {});
      l.vq = (l.vq || []).concat(e.vq || []);
      const r = rng(id);
      l.gq = (l.gq || []).concat((e.gq || []).map(([q, o, a]) => { const sh = shuf(o, r); return { q, o: sh, a: sh.indexOf(o[a]) }; }));
      if (e.gx) l.gx = e.gx;
      if (l.mins) l.mins += Math.max(1, Math.round((e.s || []).join(' ').split(/\s+/).length / 90));
    });
  };
  /* 4-option vocabulary questions (correct word + 3 others), stable per lesson */
  window.EXT_VQS = function (l) {
    const keys = Object.keys(l.g); const out = [];
    const pick = (ans, seed) => { const r = rng(l.id + seed); const others = shuf(keys.filter(k => k !== ans), r).slice(0, 3); return shuf([ans, ...others], r); };
    keys.forEach((k, i) => { const o = pick(k, "d" + i); out.push({ k: "vd" + i, kind: "v", q: l.g[k], o, a: o.indexOf(k) }); });
    (l.vq || []).forEach((x, i) => { const o = pick(x[1], "w" + i); out.push({ k: "vw" + i, kind: "v", q: x[0], o, a: o.indexOf(x[1]) }); });
    return out;
  };
  const E = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  window.GX_HTML = function (l) {
    const x = l && l.gx; if (!x) return "";
    return `<div class="gx">
      <div class="gx-es"><h3>🇲🇽 Explicación en español</h3><p>${E(x.es)}</p></div>
      ${x.use && x.use.length ? `<div><h3>Uses · Usos</h3><ul class="gx-use">${x.use.map(u => `<li><span lang="en">${E(u[0])}</span><br><small>${E(u[1])}</small></li>`).join("")}</ul></div>` : ""}
      ${x.ex && x.ex.length ? `<div><h3>More examples · Más ejemplos</h3><ul class="ex" lang="en">${x.ex.map(s => `<li>${E(s)}</li>`).join("")}</ul></div>` : ""}
      ${x.mist && x.mist.length ? `<div><h3>Common mistakes · Errores comunes</h3><ul class="gx-mist">${x.mist.map(m => `<li><span class="gx-bad">✗ ${E(m[0])}</span><span class="gx-good">✓ ${E(m[1])}</span></li>`).join("")}</ul></div>` : ""}
    </div>`;
  };
  const css = `.gx{display:grid;gap:12px;margin-top:14px}.gx h3{margin:0 0 6px;font-size:1rem}.gx li,.gx .gx-use li,.gx .gx-mist li{font-size:1rem;line-height:1.45}.gx .gx-use span{color:inherit}
.gx-es{background:#fff7e6;border:1px solid #f3d9a4;border-radius:12px;padding:12px 14px}.gx .gx-es p{margin:0;line-height:1.55;font-size:1rem;color:inherit}
.gx-use{list-style:none;padding:0;margin:0;display:grid;gap:6px}.gx-use li{background:#f2f7ff;border-radius:10px;padding:8px 12px}.gx-use small{color:#556}
.gx-mist{list-style:none;padding:0;margin:0;display:grid;gap:6px}.gx-mist li{display:flex;flex-wrap:wrap;gap:8px 16px;background:#fafafa;border-radius:10px;padding:8px 12px}
.gx-bad{color:#b3261e;text-decoration:line-through;text-decoration-thickness:1px}.gx-good{color:#1b7a3a;font-weight:600}
[data-theme=dark] .gx-es,body.dark .gx-es{background:#3a3020;border-color:#6b5a30}[data-theme=dark] .gx-use li,body.dark .gx-use li{background:#1f2a3a}[data-theme=dark] .gx-mist li,body.dark .gx-mist li{background:#222}`;
  try { const st = document.createElement("style"); st.textContent = css; (document.head || document.documentElement).appendChild(st); } catch (e) { }
})();
