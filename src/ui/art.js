// Editorial artwork drawn in SVG: charcoal backdrops, hatched line
// illustrations and thin "barcode" charts. All original; textures come from
// SVG turbulence filters, so nothing is loaded from outside.

let uid = 0;
const id = (p) => `${p}${++uid}`;

// Guilloche backdrop: fine interlaced waves, as on banknotes and bank
// certificates, over a teal ombre.
export function contours(seed = 7) {
  const g = id('cg');
  const rope = (cy, amp, period, op) => `<g fill="none" stroke="#cfe6e0" stroke-width=".8" opacity="${op}">${guillochePaths(1200, 700, 8, seed, { cy, amp, period })}</g>`;
  return `<svg class="art-bg" viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs>
   <linearGradient id="${g}b" x1="0" y1="0" x2="0.25" y2="1"><stop offset="0" stop-color="#173f3a"/><stop offset=".5" stop-color="#28645c"/><stop offset="1" stop-color="#9fb8b3"/></linearGradient>
   <radialGradient id="${g}r" cx=".85" cy=".05" r=".7"><stop offset="0" stop-color="#cfe6e0" stop-opacity=".3"/><stop offset="1" stop-color="#cfe6e0" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="1200" height="700" fill="url(#${g}b)"/>
  <rect width="1200" height="700" fill="url(#${g}r)"/>
  ${rope(120, 46, 180, 0.35)}${rope(560, 60, 220, 0.3)}
  ${rosette(95, 600, 110, 36)}${rosette(1110, 590, 90, 30)}
  </svg>`;
}

// Guilloche rope: waves with the same period and amplitude, evenly phase
// shifted, so they interlace into a regular braid.
export function guillochePaths(w, h, n = 6, seed = 0, { cy = h / 2, amp = h * 0.36, period = 120 } = {}) {
  const out = [];
  for (let k = 0; k < n; k++) {
    const ph = (k / n) * Math.PI * 2 + seed;
    let d = '';
    for (let x = 0; x <= w; x += 3) {
      const y = cy + Math.sin((x / period) * Math.PI * 2 + ph) * amp * (0.82 + 0.18 * Math.cos((x / (period * 4)) * Math.PI * 2));
      d += (x ? 'L' : 'M') + x + ',' + y.toFixed(2);
    }
    out.push(`<path d="${d}"/>`);
  }
  return out.join('');
}

// Spirograph rosette (hypotrochoid), the classic guilloche ornament.
export function rosette(cx, cy, R = 100, petals = 30, color = '#cfe6e0', op = 0.45) {
  const r = R / petals * 7;
  let d = '';
  for (let i = 0; i <= 720; i++) {
    const t = (i / 720) * Math.PI * 2;
    const x = cx + (R - r) * Math.cos(t) + r * 0.9 * Math.cos(((R - r) / r) * t);
    const y = cy + (R - r) * Math.sin(t) - r * 0.9 * Math.sin(((R - r) / r) * t);
    d += (i ? 'L' : 'M') + x.toFixed(1) + ',' + y.toFixed(1);
  }
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width=".7" opacity="${op}"/>`;
}

// Thin ornamental band to separate sections: a guilloche rope between two rules.
export function band(color = 'rgba(207,230,224,.6)') {
  return `<svg class="band" viewBox="0 0 1200 30" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="${color}" stroke-width=".8" vector-effect="non-scaling-stroke"><line x1="0" x2="1200" y1="2" y2="2"/><line x1="0" x2="1200" y1="28" y2="28"/>${guillochePaths(1200, 30, 6, 0, { amp: 10, period: 60 }).replace(/<path d="/g, '<path vector-effect="non-scaling-stroke" d="')}</g></svg>`;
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
  const p = id('ip');
  const dots = [[168, 214], [200, 238], [232, 202], [262, 232], [292, 208], [322, 240], [352, 214], [186, 268], [244, 270], [304, 274], [362, 258], [214, 182], [338, 186]];
  return `<svg class="illo" viewBox="0 0 520 340" role="img" aria-label="Illustration: transfers inside the client profile, one above the threshold and one to a new country">
  <defs><pattern id="${p}g" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="#b9d3dc"/></pattern>
   <pattern id="${p}h" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="8" stroke="#a9c47f" stroke-width="1"/></pattern></defs>
  <rect width="520" height="340" fill="#f7fbef"/><rect width="520" height="340" fill="url(#${p}g)"/>
  <text x="140" y="306" class="il-t">CLIENT PROFILE</text>
  <rect x="140" y="160" width="250" height="130" fill="#eaf6c7"/><rect x="140" y="160" width="250" height="130" fill="url(#${p}h)" opacity=".55"/>
  <rect x="140" y="160" width="250" height="130" fill="none" stroke="#007a53" stroke-width="1.5"/>
  <line x1="120" y1="160" x2="470" y2="160" stroke="#001e2e" stroke-width="1.2" stroke-dasharray="6 5"/>
  <text x="400" y="152" class="il-t" text-anchor="end">profile threshold</text>
  ${dots.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.5" fill="#007a53"/>`).join('')}
  <line x1="265" y1="74" x2="265" y2="160" stroke="#003b5c" stroke-width="1" stroke-dasharray="2 3"/>
  <circle cx="265" cy="66" r="16" fill="none" stroke="#d4ec8e" stroke-width="6"/><circle cx="265" cy="66" r="9" fill="#003b5c"/>
  <line x1="281" y1="66" x2="306" y2="66" stroke="#003b5c" stroke-width="1"/>
  <rect x="306" y="50" width="168" height="32" fill="#fff" stroke="#003b5c" stroke-width="1"/><text x="318" y="70" class="il-c">Amount above the profile</text>
  <circle cx="452" cy="232" r="9" fill="#fff" stroke="#41748d" stroke-width="3"/>
  <line x1="452" y1="241" x2="452" y2="258" stroke="#41748d" stroke-width="1"/>
  <rect x="398" y="258" width="112" height="32" fill="#fff" stroke="#41748d" stroke-width="1"/><text x="410" y="278" class="il-c">New country</text>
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
