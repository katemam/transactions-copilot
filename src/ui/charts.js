// Lightweight HTML/SVG charts, no library. Colors validated with the dataviz
// palette checker on white. Palette: #545859 #41748d #b9d3dc #eaf6c7 #d4ec8e
// #a9c47f #007a53 #003b5c #001e2e. Routes use green, olive, navy (normal-vision
// separation 25+); olive has low contrast on white, so it always carries a label.
export const S1 = '#007a53'; // green
export const S2 = '#41748d'; // steel blue
export const PLUM = '#003b5c'; // navy (escalate)
export const OLIVE = '#a9c47f'; // olive (ask RM)
export const MUTED = '#b9d3dc';

// Exhibit frame: number, action title (the takeaway), optional subtitle, body, source.
export const exhibit = (n, title, sub, body, source) => `<section class="glass card exh in"><div class="exh-h"><div class="exh-n">Exhibit ${n}</div><h2 class="exh-t">${title}</h2>${sub ? `<div class="exh-s">${sub}</div>` : ''}</div><div class="exh-b">${body}</div>${source ? `<div class="exh-src">${source}</div>` : ''}</section>`;

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// Horizontal bars, one series. rows: [{label, value, display, tip, from?}]
// `from` draws a range (e.g. 200 to 400) with a lighter lead-in segment.
export function hbars({ rows, max, color = S1, unit = '' }) {
  const m = max ?? Math.max(...rows.map((r) => r.value));
  return `<div class="hb" role="img" aria-label="${esc(rows.map((r) => `${r.label}: ${r.display ?? r.value}${unit}`).join('; '))}">
  ${rows.map((r, i) => `<div class="hb-row" tabindex="0" data-tip="${esc(r.tip ?? `${r.label}: ${r.display ?? r.value}${unit}`)}"><span class="hb-l">${esc(r.label)}</span><span class="hb-t" style="--wv:${(r.value / m) * 100}%;--d:${i * 70}ms">${r.from != null ? `<i class="hb-b hb-lead" style="--w:${(r.from / m) * 100}%;background:${r.color || color}"></i>` : ''}<i class="hb-b${r.from != null ? ' hb-range' : ''}" style="--w:${(r.value / m) * 100}%;background:${r.color || color}${r.from != null ? `;--x:${(r.from / m) * 100}%` : ''}"></i><b class="hb-v">${esc(r.display ?? r.value)}${unit}</b></span></div>`).join('')}
  </div>`;
}

// Segmented bar for a share split; segments carry status colors with labels.
export function segbar(parts) {
  const total = parts.reduce((s, p) => s + p.value, 0);
  return `<div class="sb" role="img" aria-label="${esc(parts.map((p) => `${p.label}: ${p.value}`).join('; '))}"><div class="sb-bar">${parts.filter((p) => p.value).map((p, i) => `<i tabindex="0" data-tip="${esc(`${p.label}: ${p.value} of ${total}`)}" style="--w:${(p.value / total) * 100}%;--d:${i * 120}ms;background:${p.color}"></i>`).join('')}</div>
  <div class="sb-leg">${parts.map((p) => `<span><i style="background:${p.color}"></i>${esc(p.label)} <b>${p.value}</b></span>`).join('')}</div></div>`;
}

// Vertical timeline. events: [{year, title, text, kind}] kinds map to colors.
export function timeline(events, kinds) {
  return `<div class="tlv"><div class="tlv-leg">${Object.entries(kinds).map(([k, v]) => `<span><i style="background:${v.color}"></i>${esc(v.label)}</span>`).join('')}</div><ol>${events.map((e, i) => `<li style="--d:${i * 80}ms"><span class="tlv-y">${e.year}</span><span class="tlv-dot" style="background:${kinds[e.kind].color}"></span><div><b>${esc(e.title)}</b><p>${esc(e.text)}</p></div></li>`).join('')}</ol></div>`;
}

// Animated pipeline: nodes with a travelling pulse.
export function flow(nodes) {
  return `<div class="flow" role="list">${nodes.map((n, i) => `<div class="flow-n${n.accent ? ' acc' : ''}" role="listitem" style="--i:${i}">${n.icon}<b>${esc(n.title)}</b><span>${esc(n.text)}</span></div>${i < nodes.length - 1 ? '<div class="flow-a" aria-hidden="true"><i></i></div>' : ''}`).join('')}</div>`;
}

// After render: start bar animations, count-ups and the shared tooltip.
export function animate(root) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  requestAnimationFrame(() => requestAnimationFrame(() => root.querySelectorAll('.hb,.sb,.tlv,.apbar,.bl,.ac,.lp').forEach((el) => el.classList.add('go'))));
  root.querySelectorAll('[data-count]').forEach((el) => {
    const to = Number(el.dataset.count);
    const dec = Number(el.dataset.dec || 0);
    const pre = el.dataset.pre || '';
    const suf = el.dataset.suf || '';
    if (reduce) return;
    const t0 = performance.now();
    const dur = 1100;
    const tick = (t) => {
      const p = Math.min(1, (t - t0) / dur);
      const v = to * (1 - Math.pow(1 - p, 3));
      el.textContent = pre + v.toFixed(dec) + suf;
      if (p < 1) requestAnimationFrame(tick);
    };
    el.textContent = pre + (0).toFixed(dec) + suf;
    requestAnimationFrame(tick);
  });
}

let tipEl;
export function installTooltip() {
  tipEl = document.createElement('div');
  tipEl.className = 'tip';
  tipEl.setAttribute('role', 'tooltip');
  document.body.appendChild(tipEl);
  const show = (el, x, y) => {
    tipEl.textContent = el.dataset.tip;
    tipEl.style.opacity = '1';
    const r = tipEl.getBoundingClientRect();
    tipEl.style.left = Math.min(innerWidth - r.width - 8, Math.max(8, x - r.width / 2)) + 'px';
    tipEl.style.top = Math.max(8, y - r.height - 12) + 'px';
  };
  const hide = () => (tipEl.style.opacity = '0');
  document.addEventListener('pointermove', (e) => {
    const el = e.target.closest?.('[data-tip]');
    if (el) show(el, e.clientX, e.clientY);
    else hide();
  });
  document.addEventListener('focusin', (e) => {
    const el = e.target.closest?.('[data-tip]');
    if (!el) return hide();
    const r = el.getBoundingClientRect();
    show(el, r.left + r.width / 2, r.top);
  });
  document.addEventListener('scroll', hide, true);
}
