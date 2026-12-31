// All drawings on the site, as SVG strings coloured by the theme's CSS variables.
const range = (n) => Array.from({ length: n }, (_, i) => i);
const polar = (r, deg, c = 200) => [(c + r * Math.cos((deg * Math.PI) / 180)).toFixed(1), (c + r * Math.sin((deg * Math.PI) / 180)).toFixed(1)];

/* ---------- Shophouses (200 x 320 each) ---------- */
const louvre = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="var(--trim)"/>` +
  range(Math.floor(h / 7)).map((i) => `<path d="M${x + 2} ${y + 4 + i * 7}h${w - 4}" stroke="var(--wall1)" stroke-opacity=".35" stroke-width="1.5"/>`).join("");
const arched = (x, y, w, h) => `<path class="pane" d="M${x} ${y + h}V${y + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V${y + h}z"/>
  <path d="M${x} ${y + h}V${y + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V${y + h}zM${x + w / 2} ${y}V${y + h}M${x} ${y + w / 2}h${w}" fill="none" stroke="var(--trim)" stroke-width="3"/>`;
const windowed = (x, y, w, h) => `<rect class="pane" x="${x}" y="${y}" width="${w}" height="${h}"/>
  <path d="M${x} ${y}h${w}v${h}h${-w}zM${x + w / 2} ${y}v${h}M${x} ${y + h * 0.3}h${w}" fill="none" stroke="var(--trim)" stroke-width="3"/>`;

const TOPS = [
  // Curved gable, three arched windows
  (wall) => `<path d="M0 78V52q0-8 10-8h42Q58 14 100 10q42 4 48 34h42q10 0 10 8v26z" fill="${wall}"/>
    <path d="M0 78h200" stroke="var(--trim)" stroke-width="5"/><path d="M2 50q0-6 10-6h40Q58 14 100 10q42 4 48 34h40q10 0 10 6" fill="none" stroke="var(--trim)" stroke-width="4"/>
    <circle cx="100" cy="43" r="13" fill="none" stroke="var(--trim)" stroke-width="3"/><circle class="pane" cx="100" cy="43" r="8"/>
    ${arched(20, 98, 42, 76)}${arched(79, 98, 42, 76)}${arched(138, 98, 42, 76)}`,
  // Balustrade, two shuttered windows
  (wall) => `<rect y="66" width="200" height="14" fill="${wall}"/><path d="M0 40h200" stroke="${wall}" stroke-width="8"/>
    ${range(13).map((i) => `<path d="M${8 + i * 15.3} 42v26" stroke="${wall}" stroke-width="6"/>`).join("")}
    <path d="M0 80h200" stroke="var(--trim)" stroke-width="5"/>
    ${[12, 114].map((x) => louvre(x, 100, 18, 74) + windowed(x + 18, 100, 38, 74) + louvre(x + 56, 100, 18, 74)).join("")}`,
  // Tiled roof, three tall windows with fanlights
  (wall) => `<path d="M18 22h164l18 56H0z" fill="var(--trim)"/>
    ${range(4).map((i) => `<path d="M${14 - i * 4} ${34 + i * 12}h${172 + i * 8}" stroke="${wall}" stroke-opacity=".28" stroke-width="2"/>`).join("")}
    <path d="M14 22h172" stroke="${wall}" stroke-width="6" stroke-linecap="round"/>
    ${[18, 78, 138].map((x) => windowed(x, 98, 44, 26) + louvre(x, 128, 44, 46)).join("")}`,
  // Stepped art deco front
  (wall) => `<path d="M0 78V56h38V38h30V18h64v20h30v18h38v22z" fill="${wall}"/><path d="M0 56h38V38h30V18h64v20h30v18h38" fill="none" stroke="var(--trim)" stroke-width="4"/>
    ${[88, 100, 112].map((x) => `<path d="M${x} 26v46" stroke="var(--trim)" stroke-width="4"/>`).join("")}
    ${range(4).map((i) => windowed(18 + i * 42, 104, 38, 48)).join("")}<path d="M12 96h176M12 162h176" stroke="var(--trim)" stroke-width="4"/>`
];

export function house(i) {
  const wall = `var(--wall${[1, 2, 3, 1, 3, 2][i % 6]})`;
  const v = [0, 2, 1, 3][i % 4];
  const awning = i % 2
    ? range(10).map((k) => `<path d="M${k * 20} 192h20v22q-10 9-20 0z" fill="${k % 2 ? "var(--wall1)" : "var(--accent)"}"/>`).join("")
    : `<rect y="190" width="200" height="22" fill="var(--trim)"/><path d="M0 214h200" stroke="var(--wall1)" stroke-width="3"/>`;
  const shop = i % 3 === 1
    ? `<path class="pane low" d="M30 320v-60a70 42 0 0 1 140 0v60z"/><path d="M100 220v100M30 262h140" stroke="var(--trim)" stroke-width="3"/>`
    : `<rect class="pane low" x="24" y="228" width="152" height="92"/><path d="M24 258h152M24 288h96M120 228v92" stroke="var(--trim)" stroke-width="3"/>
       <path d="M34 258v-13h10v13M50 258v-18h12v18M70 258v-10h14v10M92 258v-16h9v16M34 288v-16h14v16M56 288v-11h10v11M76 288v-18h9v18M94 288v-12h14v12" fill="var(--trim)" fill-opacity=".6"/>`;
  return `<svg viewBox="0 0 200 320" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">
    <rect y="76" width="200" height="244" fill="${wall}"/>${TOPS[v](wall)}${awning}${shop}
    <path d="M7 212v108M193 212v108" stroke="${wall}" stroke-width="14"/><path d="M0 190v130M200 190v130" stroke="var(--trim)" stroke-opacity=".35" stroke-width="2"/></svg>`;
}

/* ---------- Lamps (60 x 90, hung from the top) ---------- */
const cord = (y) => `<path d="M30 0V${y}" stroke="var(--trim)" stroke-width="2"/>`;
const flame = (x, y, s = 1) => `<path d="M${x} ${y}q${7 * s} ${-9 * s} 0 ${-20 * s}q${-7 * s} ${11 * s} 0 ${20 * s}z" fill="var(--glow)"/><path d="M${x} ${y}q${3 * s} ${-4 * s} 0 ${-10 * s}q${-3 * s} ${5 * s} 0 ${10 * s}z" fill="#fff"/>`;
const LAMPS = {
  bulb: `${cord(26)}<path d="M20 34q10-16 20 0z" fill="var(--trim)"/><circle cx="30" cy="48" r="15" fill="var(--glow)"/><circle cx="25" cy="43" r="4" fill="#fff" fill-opacity=".8"/>`,
  lantern: `${cord(16)}<rect x="20" y="14" width="20" height="6" rx="2" fill="var(--glow)"/><ellipse cx="30" cy="39" rx="26" ry="20" fill="#e3242b"/><path d="M30 19c-9 5-9 35 0 40c9-5 9-35 0-40M17 22c-10 9-10 25 0 34M43 22c10 9 10 25 0 34" fill="none" stroke="var(--glow)" stroke-width="1.6"/><rect x="20" y="58" width="20" height="6" rx="2" fill="var(--glow)"/><path d="M30 64v24M26 66v17M34 66v17" stroke="#ffcf52" stroke-width="2.4"/>`,
  pelita: `<path d="M14 0v44M46 0v44" stroke="var(--trim)" stroke-width="2"/><rect x="8" y="42" width="44" height="10" rx="5" fill="#b98945"/><path d="M20 42v10M32 42v10M42 42v10" stroke="#7a5522" stroke-width="2"/><path d="M18 52h24l-4 22H22z" fill="#d9a441"/>${flame(30, 42, 1.3)}`,
  fanous: `${cord(14)}<path d="M30 10l13 16H17z" fill="var(--trim)"/><path d="M15 26h30l5 22-9 22H19l-9-22z" fill="var(--glow)"/><path d="M15 26h30l5 22-9 22H19l-9-22zM10 48h40M30 26v44M20 26l-2 22 5 22M40 26l2 22-5 22" fill="none" stroke="var(--trim)" stroke-width="2"/><rect x="16" y="70" width="28" height="7" rx="2" fill="var(--trim)"/>`,
  lotus: `${cord(26)}<g fill="#f08fb4"><path d="M30 24q15 18 0 40q-15-22 0-40z"/><path d="M12 32q17 6 18 32q-20-8-18-32z"/><path d="M48 32q-17 6-18 32q20-8 18-32z"/></g><path d="M2 48q18-2 28 18q-22 2-28-18zM58 48q-18-2-28 18q22 2 28-18z" fill="#f9bcd2"/><circle cx="30" cy="54" r="6" fill="var(--glow)"/><path d="M30 68v18" stroke="var(--glow)" stroke-width="3"/>`,
  paper: `${cord(12)}<rect x="17" y="12" width="26" height="5" fill="var(--trim)"/><rect x="13" y="17" width="34" height="50" rx="9" fill="#ff9d42"/>${range(6).map((i) => `<path d="M13 ${24 + i * 7}h34" stroke="#d9622b" stroke-width="2"/>`).join("")}<circle cx="30" cy="42" r="10" fill="var(--glow)"/><rect x="17" y="67" width="26" height="5" fill="var(--trim)"/><path d="M30 72v14" stroke="#d9622b" stroke-width="3"/>`,
  diya: `<path d="M8 0v50M52 0v50M30 0v20" stroke="#c98d2b" stroke-width="2"/><path d="M4 50q26 10 52 0q-4 26-26 26q-22 0-26-26z" fill="#c4562a"/><path d="M8 54q22 8 44 0" fill="none" stroke="var(--glow)" stroke-width="3" stroke-dasharray="3 4"/>${flame(30, 53, 1.5)}`,
  vilakku: `${cord(34)}<path d="M22 24h16l-4 10h-8z" fill="#d29a2e"/><path d="M30 34v16" stroke="#d29a2e" stroke-width="5"/><path d="M4 50h52q-4 16-20 18h-12q-16-2-20-18z" fill="#d29a2e"/><path d="M26 68h8l-4 14z" fill="#d29a2e"/>${flame(9, 51, 0.9)}${flame(51, 51, 0.9)}`,
  pot: `<path d="M12 0l5 36M48 0l-5 36" stroke="var(--trim)" stroke-width="2"/><path d="M12 36q-4-10 6-10q4-9 12-4q9-5 12 4q10 0 6 10z" fill="#fff"/><rect x="12" y="35" width="36" height="7" rx="3" fill="#8d3d1b"/><path d="M15 42h30q12 12 6 26q-6 12-21 12t-21-12q-6-14 6-26z" fill="#c2592a"/><path d="M10 58q20 8 40 0" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="2 5" stroke-linecap="round"/>`,
  hibiscus: `${cord(24)}<g fill="#e0233c">${range(5).map((i) => `<ellipse cx="30" cy="34" rx="10" ry="15" transform="rotate(${i * 72} 30 48)"/>`).join("")}</g><path d="M30 48q12 6 14 24" fill="none" stroke="var(--glow)" stroke-width="4" stroke-linecap="round"/><circle cx="30" cy="48" r="5" fill="#8c0d23"/>`,
  star: `${cord(16)}<path d="${range(10).map((i) => { const [x, y] = polar(i % 2 ? 12 : 29, i * 36 - 90, 0); return `${i ? "L" : "M"}${30 + +x} ${46 + +y}`; }).join("")}z" fill="var(--glow)"/>${range(5).map((i) => { const [x, y] = polar(29, i * 72 - 90, 0); return `<path d="M30 46L${30 + +x} ${46 + +y}" stroke="#fff" stroke-width="1.6"/>`; }).join("")}`
};
export const lamp = (id) => `<svg viewBox="0 0 60 90" aria-hidden="true" focusable="false">${LAMPS[id]}</svg>`;

/* ---------- What hangs in the sky (400 x 400) ---------- */
const moon = (r = 92, fill = "#fff6dc") => `<circle cx="200" cy="200" r="${r * 1.5}" fill="${fill}" opacity=".09"/><circle cx="200" cy="200" r="${r * 1.22}" fill="${fill}" opacity=".12"/><circle cx="200" cy="200" r="${r}" fill="${fill}"/>
  <g fill="#c9b98c" opacity=".28"><circle cx="${200 - r * 0.35}" cy="${200 - r * 0.3}" r="${r * 0.22}"/><circle cx="${200 + r * 0.3}" cy="${200 + r * 0.1}" r="${r * 0.3}"/><circle cx="${200 - r * 0.25}" cy="${200 + r * 0.45}" r="${r * 0.16}"/><circle cx="${200 + r * 0.2}" cy="${200 - r * 0.55}" r="${r * 0.11}"/></g>`;
const burst = (cx, cy, r, n, a, b) => range(n).map((i) => {
  const [x1, y1] = polar(r * 0.28, (i * 360) / n, 0), [x2, y2] = polar(r, (i * 360) / n, 0), [x3, y3] = polar(r * 0.62, ((i + 0.5) * 360) / n, 0);
  return `<path d="M${cx + +x1} ${cy + +y1}L${cx + +x2} ${cy + +y2}" stroke="${a}" stroke-width="3.2" stroke-linecap="round"/><circle cx="${cx + +x2 * 1.09}" cy="${cy + +y2 * 1.09}" r="3.6" fill="${a}"/><circle cx="${cx + +x3}" cy="${cy + +y3}" r="3" fill="${b}"/>`;
}).join("");
const petals = (n, r, rx, ry, fill, extra = "") => range(n).map((i) => `<ellipse cx="200" cy="${200 - r}" rx="${rx}" ry="${ry}" fill="${fill}" ${extra} transform="rotate(${(i * 360) / n} 200 200)"/>`).join("");
const feather = (deg, len) => `<g transform="rotate(${deg} 200 340)"><path d="M200 340V${340 - len}" stroke="#8fd0a0" stroke-width="2.5"/>${range(9).map((i) => `<path d="M200 ${330 - (i * len) / 11}q-14-6-19-20M200 ${330 - (i * len) / 11}q14-6 19-20" fill="none" stroke="#49b39a" stroke-width="2"/>`).join("")}<ellipse cx="200" cy="${340 - len}" rx="23" ry="31" fill="#2fa58c"/><ellipse cx="200" cy="${344 - len}" rx="16" ry="21" fill="#f2c65a"/><ellipse cx="200" cy="${348 - len}" rx="11" ry="14" fill="#1789b8"/><ellipse cx="200" cy="${351 - len}" rx="6" ry="8" fill="#12235c"/></g>`;

const SKY = {
  spiral: () => range(210).map((i) => {
    const arm = i % 3, t = i / 210, a = t * 400 + arm * 120, r = 12 + t * 165;
    const x = 200 + r * Math.cos((a * Math.PI) / 180), y = 200 + r * 0.62 * Math.sin((a * Math.PI) / 180);
    return `<circle cx="${(x + ((i * 37) % 13) - 6).toFixed(1)}" cy="${(y + ((i * 53) % 11) - 5).toFixed(1)}" r="${(3.6 - t * 2.2 + ((i * 7) % 3) * 0.35).toFixed(1)}" fill="${i % 4 ? "#fff" : "var(--glow)"}" opacity="${(1 - t * 0.55).toFixed(2)}"/>`;
  }).join("") + `<ellipse cx="200" cy="200" rx="20" ry="14" fill="var(--glow)"/>`,
  sun: () => `<circle cx="200" cy="200" r="78" fill="#ff7a1a"/>${petals(16, 112, 9, 22, "#ff8f2b")}${petals(16, 150, 5, 5, "#e0501a")}<circle cx="200" cy="200" r="58" fill="none" stroke="#ffd873" stroke-width="4" stroke-dasharray="2 10" stroke-linecap="round"/>`,
  peacock: () => `<g transform="translate(0 -30)">${moon(64)}</g>${[-52, 52, -27, 27, 0].map((d, i) => feather(d, i > 3 ? 210 : i > 1 ? 200 : 180)).join("")}`,
  fireworks: () => burst(235, 150, 118, 24, "var(--glow)", "#ff9c7a") + burst(90, 270, 66, 16, "#ffb0a0", "var(--glow)") + burst(330, 320, 48, 14, "#fff1c4", "#ff9c7a"),
  crescent: () => `<path d="M262 92a118 118 0 1 0 38 176a132 132 0 0 1-38-176z" fill="#fff3cd" transform="rotate(14 200 200)"/><path d="M292 128l9 22 24 2-18 16 5 24-20-13-21 13 6-24-18-16 24-2z" fill="var(--glow)"/>`,
  gibbous: () => `<defs><clipPath id="gib"><path d="M200 98a102 102 0 0 1 0 204a70 102 0 0 1 0-204z"/></clipPath></defs><circle cx="200" cy="200" r="102" fill="#fff6dc" opacity=".1"/><g clip-path="url(#gib)">${moon(102)}</g>`,
  fullmoon: () => moon(98, "#fffaf0"),
  harvest: () => `${moon(142, "#ffe9b0")}<g fill="#0c1b47"><path d="M20 118q90 6 150 62" fill="none" stroke="#0c1b47" stroke-width="6" stroke-linecap="round"/>${[[60, 112, -20], [96, 142, 30], [120, 132, -30], [150, 176, 40], [40, 136, 35]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="21" ry="8" transform="rotate(${r} ${x} ${y})"/>`).join("")}</g>${[[78, 126], [84, 134], [130, 152], [138, 160], [108, 128], [164, 188]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#ffb347"/>`).join("")}`,
  kolam: () => `${petals(16, 150, 15, 30, "#ff9a3c")}${petals(16, 150, 7, 17, "#ffe08a")}${petals(12, 98, 17, 32, "#ef4f8b")}${petals(12, 98, 8, 18, "#ffd1e2")}${petals(8, 48, 14, 28, "var(--glow)")}<circle cx="200" cy="200" r="20" fill="#fff"/><circle cx="200" cy="200" r="11" fill="#ef4f8b"/>${range(32).map((i) => { const [x, y] = polar(190, i * 11.25); return `<circle cx="${x}" cy="${y}" r="3.6" fill="#fff"/>`; }).join("")}`,
  sunburst: () => `<path d="${range(28).map((i) => { const [x, y] = polar(i % 2 ? 84 : 158, i * (360 / 28) - 90); return `${i ? "L" : "M"}${x} ${y}`; }).join("")}z" fill="var(--glow)"/><circle cx="200" cy="200" r="60" fill="#fff" opacity=".35"/>`,
  northstar: () => `<circle cx="200" cy="180" r="120" fill="var(--glow)" opacity=".1"/><path d="M200 10l16 142 104 28-104 22-16 190-16-190-104-22 104-28z" fill="var(--glow)"/><path d="M200 180l58-58-44 58 44 50-58-36-56 36 42-50-42-58z" fill="#fff"/>`
};
export const sky = (id) => `<svg viewBox="0 0 400 400" aria-hidden="true" focusable="false">${SKY[id]()}</svg>`;

export const stars = (n = 44) => `<svg class="stars" viewBox="0 0 1000 400" preserveAspectRatio="xMidYMin slice" aria-hidden="true" focusable="false">${range(n).map((i) => `<circle cx="${(i * 379) % 1000}" cy="${(i * i * 17 + i * 61) % 300}" r="${0.7 + ((i * 7) % 3) * 0.35}" fill="#fff" opacity="${0.35 + ((i * 13) % 5) / 9}"/>`).join("")}</svg>`;

/* ---------- Pictures for the sample products ---------- */
const SAMPLES = [
  `<path d="M95 130h110v125a15 15 0 0 1-15 15h-80a15 15 0 0 1-15-15z" fill="var(--accent)"/><rect x="88" y="104" width="124" height="30" rx="6" fill="var(--trim)"/><rect x="95" y="165" width="110" height="58" fill="var(--wall1)"/>`,
  `<rect x="70" y="150" width="160" height="120" fill="var(--wall2)"/><rect x="60" y="122" width="180" height="36" fill="var(--accent)"/><path d="M150 122v148" stroke="var(--glow)" stroke-width="20"/><path d="M150 122q-50-54-58-14q0 18 58 14q50-54 58-14q0 18-58 14z" fill="none" stroke="var(--glow)" stroke-width="10"/>`,
  `<path d="M85 140h130l14 130H71z" fill="var(--wall3)"/><path d="M115 160v-30a35 35 0 0 1 70 0v30" fill="none" stroke="var(--trim)" stroke-width="8"/><circle cx="150" cy="212" r="24" fill="var(--glow)"/>`,
  `<path d="M90 150h105v80a40 40 0 0 1-40 40h-25a40 40 0 0 1-40-40z" fill="var(--trim)"/><path d="M195 168h14a24 24 0 0 1 0 48h-14" fill="none" stroke="var(--trim)" stroke-width="12"/><path d="M90 190h105" stroke="var(--glow)" stroke-width="12"/>`,
  `<path d="M100 120h100v20l12 22v96a12 12 0 0 1-12 12H100a12 12 0 0 1-12-12v-96l12-22z" fill="var(--wall1)" stroke="var(--trim)" stroke-width="6"/><rect x="92" y="98" width="116" height="24" rx="5" fill="var(--accent)"/><g fill="var(--wall2)"><circle cx="122" cy="240" r="20"/><circle cx="164" cy="244" r="20"/><circle cx="144" cy="208" r="20"/><circle cx="184" cy="212" r="18"/></g>`,
  `<ellipse cx="150" cy="250" rx="90" ry="20" fill="var(--trim)"/><path d="M70 190h160q-8 62-80 62t-80-62z" fill="var(--accent)"/><ellipse cx="150" cy="190" rx="80" ry="16" fill="var(--wall1)"/>`
];
export const sampleArt = (i) => `<svg viewBox="0 0 300 375" aria-hidden="true"><rect width="300" height="375" fill="var(--wall1)"/><path d="M0 270h300v105H0z" fill="var(--wall3)" opacity=".55"/><g transform="translate(-15 -8) scale(1.1)">${SAMPLES[i % SAMPLES.length]}</g></svg>`;
