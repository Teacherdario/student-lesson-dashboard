/* Drawn pictures for the words that have no photo. A1ART.icon("left") gives an SVG. */
(() => {
  const w = "#fff", k = "#123a4a", r = "#ff5a45", y = "#ffc93c", t = "#1f93a8";
  const T = (x, yy, s, size = 26, f = k) => `<text x="${x}" y="${yy}" text-anchor="middle" font-size="${size}" font-weight="800" fill="${f}">${s}</text>`;
  const cal = (top, body, c = r) => `<rect x="42" y="18" width="76" height="84" rx="8" fill="${w}"/><path d="M42 40V26Q42 18 50 18H110Q118 18 118 26V40Z" fill="${c}"/>${T(80, 35, top, 13, w)}${body}`;
  const arrow = rot => `<g transform="translate(80 60) rotate(${rot})"><path d="M0-44L30-10H12V42H-12V-10H-30Z" fill="${w}"/></g>`;
  const days = n => `<g>${Array.from({ length: 7 }, (_, i) => `<circle cx="${26 + i * 18}" cy="66" r="7.500" fill="${[0, 2, 5].slice(0, n === 3 ? 3 : 0).includes(i) || n === 7 ? y : "none"}" stroke="${w}" stroke-width="2.500"/>`).join("")}</g>${"MTWTFSS".split("").map((d, i) => T(26 + i * 18, 44, d, 13, w)).join("")}`;
  const face = (m, c = y, eyes) => `<circle cx="80" cy="60" r="40" fill="${c}"/>${eyes || `<circle cx="66" cy="52" r="5" fill="${k}"/><circle cx="94" cy="52" r="5" fill="${k}"/>`}<path d="${m}" stroke="${k}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  const tag = (p, c) => `<g transform="rotate(-10 80 60)"><path d="M28 60L52 34H134V86H52Z" fill="${w}"/><circle cx="50" cy="60" r="6" fill="${c}"/>${T(96, 69, p, 25, c)}</g>`;
  const man = (x, h, c) => `<g transform="translate(${x} 106)"><circle cy="${-h}" r="10" fill="#f2c7a5"/><path d="M-11 0V${-h + 24}Q-11 ${-h + 13} 0 ${-h + 13}T11 ${-h + 24}V0Z" fill="${c}"/></g>`;
  const bars = (a, b) => `<rect x="38" y="${104 - a}" width="32" height="${a}" fill="${w}" opacity=".6"/><rect x="90" y="${104 - b}" width="32" height="${b}" fill="${y}"/><path d="M58 ${92 - a}L100 ${92 - b}" stroke="${w}" stroke-width="4"/>`;
  const link = (a, b, m) => `<rect x="14" y="38" width="52" height="44" rx="8" fill="${w}"/><rect x="94" y="38" width="52" height="44" rx="8" fill="${y}"/>${T(40, 67, a, 21)}${T(120, 67, b, 21)}<path d="${m}" stroke="${w}" stroke-width="5" fill="none"/>`;
  const I = {
    suitcase: [t, `<path d="M64 38V26H96V38" fill="none" stroke="${w}" stroke-width="6"/><rect x="32" y="38" width="96" height="62" rx="8" fill="${y}"/><path d="M50 38V100M110 38V100" stroke="#8a5a00" stroke-width="7"/>`],
    country: ["#dfe8ea", `<path d="M30 28H63V92H30Z" fill="#137a4b"/><path d="M63 28H97V92H63Z" fill="${w}"/><path d="M97 28H130V92H97Z" fill="#c8232c"/><circle cx="80" cy="60" r="10" fill="#9a6b2f"/><path d="M26 18V110" stroke="${k}" stroke-width="5"/>`],
    tired: ["#7a6fb0", face("M66 80Q80 74 94 80", y, `<path d="M58 54h16M86 54h16" stroke="${k}" stroke-width="5" stroke-linecap="round"/>`) + T(130, 34, "z", 28, w) + T(144, 18, "z", 18, w)],
    old: ["#8c6a45", `<path d="M40 104V52L80 22 120 52V104Z" fill="#d7c3a0"/><path d="M32 56L80 18 128 56" stroke="#5a351a" stroke-width="8" fill="none"/><rect x="68" y="72" width="24" height="32" fill="#5a351a"/><path d="M50 60l8 10-6 8M108 64l-6 8 8 10" stroke="#5a351a" stroke-width="3" fill="none"/>`],
    new: ["#ff8a5c", `<path d="M36 50H124V104H36Z" fill="${w}"/><path d="M30 36H130V54H30Z" fill="${y}"/><path d="M72 36H88V104H72Z" fill="${r}"/><path d="M80 36q-30-26-34-6 4 10 34 6 30-26 34-6-4 10-34 6" fill="${r}"/>`],
    young: ["#ffb199", man(56, 48, r) + `<g opacity=".5">${man(104, 78, k)}</g>`],
    tall: ["#8fd3dc", man(108, 40, y) + man(60, 88, r)],
    small: ["#f7a7b8", `<circle cx="58" cy="64" r="38" fill="${w}" opacity=".5"/><circle cx="122" cy="92" r="11" fill="${r}"/>`],
    necklace: ["#8e5bb5", `<path d="M34 16Q40 78 80 82Q120 78 126 16" stroke="${y}" stroke-width="4" fill="none"/>${A1ART.star(80, 90, 18)}`],
    always: ["#3f8f4f", days(7)], sometimes: ["#d98324", days(3)], never: ["#b5523b", days(0)],
    cheap: ["#3f8f4f", tag("£1", "#2f7a46")], expensive: ["#b5304a", tag("£999", "#b5304a")],
    left: [t, arrow(-90)], right: [r, arrow(90)], "straight on": ["#3a7bd5", arrow(0)],
    upstairs: ["#8c5a33", `<path d="M20 104H46V84H72V64H98V44H124V104Z" fill="${w}"/><path d="M44 58L88 22M88 22H68M88 22V42" stroke="${y}" stroke-width="7" fill="none"/>`],
    carry: ["#ffd77a", man(70, 80, r) + `<rect x="80" y="52" width="40" height="32" fill="#a8703c"/><path d="M96 52h8v32h-8z" fill="#d9a86c"/>`],
    song: ["#1b1f4b", T(58, 84, "♪", 64, y) + T(108, 78, "♫", 52, r)],
    well: ["#8e44ad", A1ART.star(40, 66, 20) + A1ART.star(80, 54, 24) + A1ART.star(120, 66, 20)],
    together: ["#ffb199", man(50, 66, r) + man(80, 72, t) + man(110, 64, "#8e5bb5")],
    yesterday: ["#7d8790", cal("Mon", T(80, 78, "←", 40))], tomorrow: ["#1d8a99", cal("Tue", T(80, 78, "→", 40))],
    "last night": ["#1b1f4b", `<path d="M96 22A42 42 0 1 0 120 88 34 34 0 0 1 96 22Z" fill="#fff4cf"/>` + A1ART.star(120, 40, 8) + A1ART.star(36, 30, 6)],
    ago: ["#b5523b", `<circle cx="80" cy="60" r="40" fill="${w}"/><path d="M80 60V34M80 60L62 70" stroke="${k}" stroke-width="6" stroke-linecap="round"/><path d="M44 28A48 48 0 0 0 32 66M32 66l-10-12M32 66l12-10" stroke="${y}" stroke-width="6" fill="none"/>`],
    funny: ["#ff8a5c", face("M58 66Q80 100 102 66Z", y, `<path d="M56 54l8-8 8 8M88 54l8-8 8 8" stroke="${k}" stroke-width="5" fill="none"/>`)],
    weekend: ["#1d8a99", cal("Weekend", T(64, 70, "S", 26) + T(96, 70, "S", 26) + T(80, 94, "♪", 20, r))], saturday: ["#e4572e", cal("Sat", T(80, 82, "4", 38))],
    ticket: ["#1b1f4b", `<g transform="rotate(-8 80 60)"><path d="M22 36H138V52A8 8 0 0 0 138 68V84H22V68A8 8 0 0 0 22 52Z" fill="${y}"/><path d="M106 36V84" stroke="${k}" stroke-width="2.500" stroke-dasharray="5 5"/>${T(64, 68, "TICKET", 18)}</g>`],
    visit: ["#3f8f4f", `<path d="M66 104V56L100 30 134 56V104Z" fill="${w}"/><rect x="90" y="74" width="20" height="30" fill="${r}"/><g transform="translate(-28 0)">${man(62, 56, y)}</g><path d="M46 92H60" stroke="${w}" stroke-width="5"/>`],
    busy: ["#b5304a", cal("Today", [0, 1, 2].map(i => `<path d="M52 ${54 + i * 14}H108" stroke="${k}" stroke-width="7"/>`).join(""))], free: ["#3f8f4f", cal("Today", T(80, 82, "✓", 38, "#2f7a46"), "#2f7a46")],
    slow: ["#8fbf7a", `<path d="M20 98H140" stroke="${w}" stroke-width="5"/><path d="M34 96Q40 86 60 88H112Q126 86 126 62" stroke="#d9a86c" stroke-width="15" fill="none" stroke-linecap="round"/><circle cx="76" cy="66" r="28" fill="#b5523b"/><path d="M76 66a8 8 0 1 1-8-8 17 17 0 1 1-10 18" stroke="${w}" stroke-width="4" fill="none"/><path d="M122 54l-6-14M130 54l6-14" stroke="#d9a86c" stroke-width="4"/>`],
    easy: ["#3f8f4f", T(80, 74, "1 + 1", 40, w)], difficult: ["#b5304a", T(80, 74, "√x³ ÷ π", 32, w)],
    bad: ["#5f7f93", face("M62 84Q80 66 98 84")], worse: ["#46626f", bars(74, 28)], better2: ["#3f8f4f", bars(28, 74)],
    important: ["#e4572e", `<path d="M80 14L140 104H20Z" fill="${y}"/><path d="M80 42V74" stroke="${k}" stroke-width="10" stroke-linecap="round"/><circle cx="80" cy="89" r="6" fill="${k}"/>`],
    because: ["#1d8a99", link("?", "!", "M92 60H68M68 60l9-8M68 60l9 8")], so: ["#d98324", link("A", "B", "M68 60H92M92 60l-9-8M92 60l-9 8")]
  };
  A1ART.icon = n => { const i = I[n.toLowerCase()]; return i && `<svg viewBox="0 0 160 120" aria-hidden="true"><rect width="160" height="120" fill="${i[0]}"/>${i[1]}</svg>`; };
})();
