// Editorial artwork drawn in SVG: charcoal backdrops, hatched line
// illustrations and thin "barcode" charts. All original; textures come from
// SVG turbulence filters, so nothing is loaded from outside.

let uid = 0;
const id = (p) => `${p}${++uid}`;

// Plain teal ombre backdrop.
export function contours(seed = 7) {
  const g = id('cg');
  return `<svg class="art-bg" viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs>
   <linearGradient id="${g}b" x1="0" y1="0" x2="0.25" y2="1"><stop offset="0" stop-color="#173f3a"/><stop offset=".5" stop-color="#28645c"/><stop offset="1" stop-color="#9fb8b3"/></linearGradient>
   <radialGradient id="${g}r" cx=".85" cy=".05" r=".7"><stop offset="0" stop-color="#cfe6e0" stop-opacity=".3"/><stop offset="1" stop-color="#cfe6e0" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="1200" height="700" fill="url(#${g}b)"/>
  <rect width="1200" height="700" fill="url(#${g}r)"/>
  </svg>`;
}

// Thin rule to separate sections.
export function band(color = 'rgba(207,230,224,.6)') {
  return `<hr class="band" style="border:0;border-top:1px solid ${color}" aria-hidden="true">`;
}

// Area chart with a comparison line and a dotted grid.
export function areaChart(values, compare, { h = 120, w = 600, label } = {}) {
  const g = id('ag');
  const max = Math.max(...values, ...(compare || [0])) * 1.1 || 1;
  const n = values.length;
  const pt = (v, i) => [(i / (n - 1)) * w, h - (v / max) * h];
  const smooth = (arr) => {
    const p = arr.map(pt);
    return `M${p[0][0]},${p[0][1]}` + p.slice(1).map((q, i) => { const o = p[i]; const cx = (o[0] + q[0]) / 2; return ` C${cx},${o[1]} ${cx},${q[1]} ${q[0]},${q[1]}`; }).join('');
  };
  const line = smooth(values);
  return `<svg class="ac" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label || 'Area chart'}">
   <defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#007a53" stop-opacity=".35"/><stop offset="1" stop-color="#007a53" stop-opacity="0"/></linearGradient></defs>
   <g class="ac-grid">${[0.25, 0.5, 0.75].map((f) => `<line x1="0" x2="${w}" y1="${h * f}" y2="${h * f}"/>`).join('')}</g>
   <path class="ac-area" d="${line} L${w},${h} L0,${h} Z" fill="url(#${g})"/>
   <path class="ac-line" pathLength="1" d="${line}" fill="none" stroke="#007a53" stroke-width="2"/>
   ${compare ? `<path class="ac-cmp" pathLength="1" d="${smooth(compare)}" fill="none" stroke="#003b5c" stroke-width="2" stroke-dasharray="0"/>` : ''}
  </svg>`;
}

// Lollipop rows: a thin track, a stem and a dot at the value.
export function lollipops(rows, { max } = {}) {
  const m = max || Math.max(...rows.map((r) => r.value)) || 1;
  return `<ul class="lp">${rows.map((r, i) => `<li tabindex="0" data-tip="${r.tip || r.label}" style="--d:${i * 90}ms"><span>${r.label}</span><span class="lp-t"><i class="lp-s" style="--w:${(r.value / m) * 100}%"></i><i class="lp-d" style="--w:${(r.value / m) * 100}%"></i></span><b>${r.display ?? r.value}</b></li>`).join('')}</ul>`;
}

// --- Line illustrations ------------------------------------------------------

function defs(p) {
  return `<defs>
   <pattern id="${p}h" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="#003b5c" stroke-width="1.3"/></pattern>
   <pattern id="${p}l" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(-30)"><line x1="0" y1="0" x2="0" y2="5" stroke="#41748d" stroke-width="1"/></pattern>
   <pattern id="${p}d" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.2" fill="#003b5c"/></pattern>
   <filter id="${p}g" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="2" seed="7" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2 1.4" result="a"/><feComposite in="SourceGraphic" in2="a" operator="in"/></filter>
  </defs>`;
}

// The profile as an envelope: normal transfers inside, two cases outside.
export function illoProfile() {
  // One client's profile as a box: countries on the x axis, amount per transfer on the y axis.
  // Numbers follow Meier Textil AG in the demo: CHF 250k per transfer, suppliers in CH, DE and AT.
  const W = 600, H = 330, L = 92, R = 560, T = 26, B = 270;
  const max = 1_150_000, y = (v) => B - (v / max) * (B - T);
  const cols = ['CH', 'DE', 'AT', 'VN'], cx = (i) => L + 56 + i * 104 + (i === 3 ? 40 : 0);
  const thr = y(250_000), m1 = y(1_000_000);
  const font = 'font-family="Inter,Arial,sans-serif"';
  const dots = [[0, 120], [0, 170], [0, 205], [1, 150], [1, 90], [1, 210], [1, 55], [2, 130], [2, 70], [2, 200], [0, 95], [2, 40]]
    .map(([i, v], k) => `<circle cx="${cx(i) + ((k % 3) - 1) * 18}" cy="${y(v * 1000)}" r="4.5" fill="#003b5c"/>`).join('');
  const above = { x: cx(1), y: y(600_000) }, vn = { x: cx(3), y: y(180_000) };
  return `<svg class="illo" viewBox="0 0 ${W} ${H}" role="img" aria-label="One client's profile as a box of countries and amounts: one transfer goes above the profile threshold, another goes to a country outside the profile; both stay below a flat CHF 1m line">
  <rect width="${W}" height="${H}" fill="#fff"/>
  <rect x="${cx(0) - 46}" y="${thr}" width="${cx(2) - cx(0) + 92}" height="${B - thr}" fill="#eaf6c7" stroke="#007a53" stroke-width="1.5"/>
  <text x="${cx(0) - 40}" y="${B - 8}" ${font} font-size="10.5" font-weight="600" letter-spacing="1.2" fill="#007a53">CLIENT PROFILE</text>
  <line x1="${L}" x2="${R}" y1="${thr}" y2="${thr}" stroke="#001e2e" stroke-width="1.3" stroke-dasharray="6 4"/>
  <text x="${L - 8}" y="${thr + 4}" ${font} font-size="11" text-anchor="end" fill="#001e2e">250k</text>
  <text x="${cx(2) + 52}" y="${thr - 7}" ${font} font-size="11" fill="#001e2e">Profile threshold</text>
  <line x1="${L}" x2="${R}" y1="${m1}" y2="${m1}" stroke="#8a9093" stroke-width="1.2" stroke-dasharray="2 3"/>
  <text x="${L - 8}" y="${m1 + 4}" ${font} font-size="11" text-anchor="end" fill="#545859">1m</text>
  <text x="${R}" y="${m1 - 7}" ${font} font-size="11" text-anchor="end" fill="#545859">Flat CHF 1m rule: sees neither alert</text>
  <line x1="${L}" x2="${L}" y1="${T}" y2="${B}" stroke="#001e2e" stroke-width="1"/><line x1="${L}" x2="${R}" y1="${B}" y2="${B}" stroke="#001e2e" stroke-width="1"/>
  <text x="${L - 8}" y="${B + 4}" ${font} font-size="11" text-anchor="end" fill="#545859">0</text>
  <text x="20" y="${(T + B) / 2}" ${font} font-size="11" fill="#545859" transform="rotate(-90 20 ${(T + B) / 2})" text-anchor="middle">Amount per transfer, CHF</text>
  ${cols.map((c, i) => `<text x="${cx(i)}" y="${B + 18}" ${font} font-size="11.5" font-weight="${i === 3 ? 700 : 500}" text-anchor="middle" fill="${i === 3 ? '#41748d' : '#001e2e'}">${c}</text>`).join('')}
  <text x="${(cx(0) + cx(2)) / 2}" y="${B + 36}" ${font} font-size="10.5" text-anchor="middle" fill="#545859">Countries in the profile</text>
  <text x="${cx(3)}" y="${B + 36}" ${font} font-size="10.5" text-anchor="middle" fill="#41748d">Not in the profile</text>
  <line x1="${(cx(2) + cx(3)) / 2 + 8}" x2="${(cx(2) + cx(3)) / 2 + 8}" y1="${T + 40}" y2="${B}" stroke="#d7dcdd" stroke-width="1"/>
  ${dots}
  <circle cx="${above.x}" cy="${above.y}" r="13" fill="none" stroke="#d4ec8e" stroke-width="5"/><circle cx="${above.x}" cy="${above.y}" r="6.5" fill="#003b5c"/>
  <line x1="${above.x + 16}" x2="${above.x + 40}" y1="${above.y}" y2="${above.y}" stroke="#003b5c"/>
  <text x="${above.x + 44}" y="${above.y - 2}" ${font} font-size="12" font-weight="600" fill="#001e2e">Amount above the profile</text>
  <text x="${above.x + 44}" y="${above.y + 13}" ${font} font-size="10.5" fill="#545859">for example CHF 600k to Germany</text>
  <circle cx="${vn.x}" cy="${vn.y}" r="13" fill="none" stroke="#d4ec8e" stroke-width="5"/><circle cx="${vn.x}" cy="${vn.y}" r="6.5" fill="#41748d"/>
  <line x1="${vn.x}" x2="${vn.x}" y1="${vn.y - 16}" y2="${vn.y - 34}" stroke="#41748d"/>
  <text x="${vn.x}" y="${vn.y - 52}" ${font} font-size="12" font-weight="600" text-anchor="middle" fill="#001e2e">New country</text>
  <text x="${vn.x}" y="${vn.y - 38}" ${font} font-size="10.5" text-anchor="middle" fill="#545859">CHF 180k to Vietnam</text>
  </svg>`;
}

// The process: one alert, a question, two exits.
export function illoPath() {
  const p = id('pp');
  return `<svg class="illo" viewBox="0 0 520 340" role="img" aria-label="Illustration: one alert, clarified, then closed with an updated profile or sent to Compliance">
  <defs><pattern id="${p}g" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="#b9d3dc"/></pattern>
   <pattern id="${p}h" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="8" stroke="#a9c47f" stroke-width="1"/></pattern></defs>
  <rect width="520" height="340" fill="#f7fbef"/><rect width="520" height="340" fill="url(#${p}g)"/>
  <rect x="28" y="154" width="92" height="32" fill="#fff" stroke="#003b5c"/><text x="74" y="175" text-anchor="middle" class="il-c">Alert</text>
  <line x1="120" y1="170" x2="196" y2="170" stroke="#003b5c" stroke-width="1.2"/><path d="M190 165 L198 170 L190 175" fill="none" stroke="#003b5c" stroke-width="1.2"/>
  <rect x="200" y="120" width="100" height="100" fill="#eaf6c7"/><rect x="200" y="120" width="100" height="100" fill="url(#${p}h)" opacity=".55"/>
  <rect x="200" y="120" width="100" height="100" fill="none" stroke="#007a53" stroke-width="1.5"/>
  <text x="250" y="186" text-anchor="middle" class="il-q">?</text>
  <text x="250" y="240" text-anchor="middle" class="il-t">CLARIFY</text>
  <g fill="none" stroke-width="1.3"><path d="M300 150 C 340 150, 350 86, 380 86" stroke="#007a53"/><path d="M300 190 C 340 190, 350 254, 380 254" stroke="#003b5c"/></g>
  <rect x="380" y="70" width="124" height="32" fill="#007a53"/><text x="442" y="91" text-anchor="middle" class="il-w">Close, update profile</text>
  <rect x="380" y="238" width="124" height="32" fill="#003b5c"/><text x="442" y="259" text-anchor="middle" class="il-w">Compliance, MROS</text>
  <text x="442" y="122" text-anchor="middle" class="il-t">PLAUSIBLE</text><text x="442" y="290" text-anchor="middle" class="il-t">NOT PLAUSIBLE</text>
  </svg>`;
}

// Mosaic illustration: flat geometric tiles with thin outlines and halftone dots.
// Theme: a globe of transfers, one dot leaving the client's envelope, a bar crossing a threshold.
const MC = { ink: '#001e2e', navy: '#003b5c', steel: '#41748d', sky: '#b9d3dc', mint: '#eaf6c7', lime: '#d4ec8e', olive: '#a9c47f', green: '#007a53', grey: '#545859', white: '#ffffff' };
const SW = 'stroke="#001e2e" stroke-width="1.1"';
let mid = 0;
const clip = (x, y, w, h, inner) => { const id = 'mk' + mid++; return `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#${id})">${inner}</g><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" ${SW}/>`; };
const dots = (x, y, w, h, op = 0.28) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#mdots)" opacity="${op}"/>`;

function tunnel(x, y, s) {
  let o = ''; const cols = [MC.navy, MC.sky, MC.steel, MC.white, MC.navy, MC.lime, MC.steel];
  for (let i = 0; i < 7; i++) { const d = i * s / 15; o += `<rect x="${x + d}" y="${y + d}" width="${s - 2 * d}" height="${s - 2 * d}" fill="${cols[i]}" ${SW}/>`; }
  for (let i = 0; i < 8; i++) { const d = s / 15 * 0.5; o += `<rect x="${x + i * s / 8}" y="${y}" width="${s / 16}" height="${s / 16}" fill="${MC.white}"/>`; }
  o += `<circle cx="${x + s / 2}" cy="${y + s / 2}" r="${s / 14}" fill="${MC.lime}" ${SW}/>`;
  return o + dots(x, y, s, s, 0.18);
}
function sunburst(x, y, w, h, cx, cy, a = MC.steel, b = MC.mint) {
  let o = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${b}"/>`;
  for (let k = 0; k < 36; k += 2) { const a1 = (k / 36) * Math.PI * 2, a2 = ((k + 1) / 36) * Math.PI * 2, R = 900; o += `<path d="M${cx},${cy} L${cx + Math.cos(a1) * R},${cy + Math.sin(a1) * R} L${cx + Math.cos(a2) * R},${cy + Math.sin(a2) * R}Z" fill="${a}"/>`; }
  return o;
}
function quarters(x, y, s) {
  let o = `<rect x="${x}" y="${y}" width="${s}" height="${s}" fill="${MC.olive}"/>`;
  [[s * 0.95, MC.lime], [s * 0.7, MC.green], [s * 0.45, MC.mint], [s * 0.22, MC.navy]].forEach(([r, c]) => { o += `<path d="M${x},${y + s} L${x},${y + s - r} A${r},${r} 0 0 1 ${x + r},${y + s} Z" fill="${c}" ${SW}/>`; });
  return o + dots(x, y, s, s, 0.2);
}
function stripes(x, y, w, h, c1, c2, step = 14) {
  let o = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c1}"/>`;
  for (let i = -h; i < w + h; i += step * 2) o += `<path d="M${x + i},${y} l${step},0 l${-h},${h} l${-step},0z" fill="${c2}"/>`;
  return o;
}
function network(x, y, w, h) {
  let o = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${MC.sky}"/>` + dots(x, y, w, h, 0.25);
  const pts = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) pts.push([x + 25 + c * (w - 50) / 3 + (r % 2) * 18, y + 25 + r * (h - 50) / 3]);
  pts.forEach((p, i) => { [i + 1, i + 4].forEach((j) => { if (pts[j] && (j !== i + 1 || (i + 1) % 4)) o += `<line x1="${p[0]}" y1="${p[1]}" x2="${pts[j][0]}" y2="${pts[j][1]}" ${SW}/>`; }); });
  pts.forEach((p, i) => { o += `<circle cx="${p[0]}" cy="${p[1]}" r="${i === 6 ? 9 : 5.5}" fill="${i === 6 ? MC.lime : MC.white}" ${SW}/>`; });
  return o;
}
function bars(x, y, w, h) {
  let o = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${MC.mint}"/>`;
  const hs = [0.35, 0.5, 0.42, 0.58, 0.46, 0.92], bw = w / 9, ty = y + h * 0.38;
  hs.forEach((v, i) => { const bx = x + bw * (0.8 + i * 1.3), bh = h * v * 0.85; o += `<rect x="${bx}" y="${y + h - 12 - bh}" width="${bw}" height="${bh}" fill="${i === 5 ? MC.green : MC.steel}" ${SW}/>`; if (i === 5) o += `<circle cx="${bx + bw / 2}" cy="${y + h - 12 - bh}" r="7" fill="${MC.lime}" ${SW}/>`; });
  o += `<line x1="${x + 8}" x2="${x + w - 8}" y1="${ty}" y2="${ty}" stroke="${MC.ink}" stroke-width="1.4" stroke-dasharray="6 4"/>`;
  return o;
}
function checker(x, y, w, h, n = 5) {
  let o = ''; const s = w / n;
  for (let r = 0; r < Math.ceil(h / s); r++) for (let c = 0; c < n; c++) o += `<rect x="${x + c * s}" y="${y + r * s}" width="${s}" height="${s}" fill="${(r + c) % 2 ? MC.navy : MC.steel}" ${SW}/>`;
  return o + dots(x, y, w, h, 0.25);
}
function halfCircles(x, y, w, h) {
  let o = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${MC.green}"/>`; const r = w / 8;
  for (let row = 0; row < 4; row++) for (let c = 0; c < 4; c++) { const cx = x + r + c * 2 * r, cy = y + (row + 1) * h / 4; o += `<path d="M${cx - r},${cy} A${r},${r} 0 0 1 ${cx + r},${cy}Z" fill="${(row + c) % 2 ? MC.olive : MC.lime}" ${SW}/>`; }
  return o;
}
function circuit(x, y, w, h) {
  let o = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${MC.navy}"/>` + dots(x, y, w, h, 0.3);
  for (let i = 0; i < 7; i++) {
    const lx = x + 18 + i * (w - 36) / 6, top = y + 20 + (i % 3) * 24;
    o += `<line x1="${lx}" y1="${top}" x2="${lx}" y2="${y + h}" stroke="${MC.sky}" stroke-width="1.1"/>`;
    for (let k = 0; k < 3; k++) { const cy = top + k * 38; o += k === 1 ? `<rect x="${lx - 5}" y="${cy - 9}" width="10" height="18" fill="${MC.steel}" stroke="${MC.sky}"/>` : `<circle cx="${lx}" cy="${cy}" r="5" fill="${[MC.white, MC.lime, MC.olive][(i + k) % 3]}" stroke="${MC.ink}"/>`; }
  }
  return o;
}
function bubbles(x, y, w, h) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${MC.sky}"/><circle cx="${x + w * 0.35}" cy="${y + h * 0.75}" r="${w * 0.45}" fill="${MC.lime}" ${SW}/><circle cx="${x + w * 0.8}" cy="${y + h * 0.35}" r="${w * 0.32}" fill="${MC.olive}" ${SW}/><circle cx="${x + w * 0.62}" cy="${y + h * 0.62}" r="${w * 0.12}" fill="${MC.white}" ${SW}/>` + dots(x, y, w, h, 0.2);
}

export function mosaic() {
  mid = 0;
  const W = 794, H = 688, t = W / 4; // 4 x 3.47 tiles
  const tiles = [
    clip(0, 0, t, t, tunnel(0, 0, t)),
    clip(t, 0, t, t, sunburst(t, 0, t, t, t, t)),
    clip(2 * t, 0, t, t, sunburst(2 * t, 0, t, t, 3 * t, t, MC.green, MC.lime)),
    clip(3 * t, 0, t, t, quarters(3 * t, 0, t)),
    clip(0, t, t, t, network(0, t, t, t)),
    clip(3 * t, t, t, t, bars(3 * t, t, t, t)),
    clip(0, 2 * t, t, H - 2 * t, checker(0, 2 * t, t, H - 2 * t)),
    clip(t, 2 * t, t, H - 2 * t, halfCircles(t, 2 * t, t, H - 2 * t)),
    clip(2 * t, 2 * t, t, H - 2 * t, circuit(2 * t, 2 * t, t, H - 2 * t)),
    clip(3 * t, 2 * t, t, H - 2 * t, bubbles(3 * t, 2 * t, t, H - 2 * t)),
    clip(t, t, 2 * t, t, stripes(t, t, 2 * t, t, MC.steel, MC.navy, 12)),
  ].join('');
  // central globe
  const cx = W / 2, cy = 2 * t - 8, R = 170;
  let globe = `<circle cx="${cx}" cy="${cy}" r="${R + 34}" fill="${MC.mint}" ${SW}/><circle cx="${cx}" cy="${cy}" r="${R + 16}" fill="${MC.sky}" ${SW}/>`;
  globe += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="${MC.green}" ${SW}/>` + `<circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#mdots)" opacity=".3"/>`;
  [0.25, 0.55, 0.85].forEach((k) => { globe += `<ellipse cx="${cx}" cy="${cy}" rx="${R * k}" ry="${R}" fill="none" stroke="${MC.mint}" stroke-width="1"/>`; });
  [-0.6, -0.3, 0, 0.3, 0.6].forEach((k) => { const yy = cy + R * k, hw = Math.sqrt(R * R - (R * k) ** 2); globe += `<line x1="${cx - hw}" x2="${cx + hw}" y1="${yy}" y2="${yy}" stroke="${MC.mint}" stroke-width="1"/>`; });
  // client envelope and an outside transfer
  globe += `<rect x="${cx - 95}" y="${cy - 40}" width="130" height="90" fill="${MC.lime}" ${SW}/>`;
  [[cx - 70, cy - 12], [cx - 40, cy + 20], [cx - 10, cy - 18], [cx + 12, cy + 26], [cx - 62, cy + 30], [cx + 18, cy - 5]].forEach(([a, b]) => { globe += `<circle cx="${a}" cy="${b}" r="6" fill="${MC.navy}"/>`; });
  globe += `<path d="M${cx + 20},${cy - 5} Q${cx + 110},${cy - 150} ${cx + 205},${cy - 120}" fill="none" stroke="${MC.ink}" stroke-width="1.6" stroke-dasharray="7 5"/>`;
  globe += `<circle cx="${cx + 205}" cy="${cy - 120}" r="16" fill="${MC.white}" ${SW}/><circle cx="${cx + 205}" cy="${cy - 120}" r="7" fill="${MC.green}"/>`;
  // scattered nodes
  const sc = [[60, 300], [250, 70], [560, 90], [700, 330], [300, 600], [520, 560], [140, 470], [650, 520]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="6" fill="${MC.white}" ${SW}/>`).join('');
  return `<svg class="mosaic" aria-hidden="true" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice"><defs><pattern id="mdots" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.1" fill="${MC.ink}"/></pattern></defs>${tiles}${globe}${sc}</svg>`;
}
