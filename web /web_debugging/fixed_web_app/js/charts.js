
/* Small dependency-free SVG chart helpers: line chart + horizontal bar chart, with hover tooltips. */
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const tooltip = () => document.getElementById('tooltip');

  function el(parent, tag, attrs, text) {
    const node = document.createElementNS(NS, tag);
    for (const k in attrs) node.setAttribute(k, attrs[k]);
    if (text != null) node.textContent = text;
    parent.appendChild(node);
    return node;
  }

  function svgFor(container, height) {
    container.innerHTML = '';
    const width = Math.max(container.clientWidth, 260);
    const svg = el(container, 'svg', { viewBox: `0 0 ${width} ${height}` });
    return { svg, width, height };
  }

  /* "Nice" axis maximum and tick step */
  function niceScale(max, ticks) {
    if (max <= 0) return { max: 1, step: 1 };
    const raw = max / ticks;
    const mag = Math.pow(10, Math.floor(Math.log10(raw)));
    const step = [1, 2, 2.5, 5, 10].map(m => m * mag).find(s => s >= raw);
    return { max: Math.ceil(max / step) * step, step };
  }

  function showTooltip(evt, html) {
    const t = tooltip();
    if (!t) return; // FIX #9: never throw on hover if the tooltip element is missing
    t.innerHTML = html;
    t.hidden = false;
    const pad = 14, r = t.getBoundingClientRect();
    let x = evt.clientX + pad, y = evt.clientY + pad;
    if (x + r.width > window.innerWidth - 8) x = evt.clientX - r.width - pad;
    if (y + r.height > window.innerHeight - 8) y = evt.clientY - r.height - pad;
    t.style.left = x + 'px';
    t.style.top = y + 'px';
  }
  function hideTooltip() { const t = tooltip(); if (t) t.hidden = true; }

  function emptyState(svg, width, height) {
    el(svg, 'text', { x: width / 2, y: height / 2, 'text-anchor': 'middle', class: 'empty' }, 'No data for the selected filters');
  }

  /**
   * Line chart. opts = { labels: [...], series: [{ name, color, values: [...] }], format: fn, axisFormat: fn }
   * All series share ONE y-axis (same unit).
   */
  function lineChart(container, opts) {
    const { svg, width, height } = svgFor(container, 280);
    const m = { top: 16, right: 90, bottom: 34, left: 56 };
    const iw = width - m.left - m.right, ih = height - m.top - m.bottom;
    const all = opts.series.flatMap(s => s.values);
    if (!opts.labels.length || all.every(v => !v)) return emptyState(svg, width, height);

    const { max, step } = niceScale(Math.max(...all), 4);
    const x = i => m.left + (opts.labels.length === 1 ? iw / 2 : (i * iw) / (opts.labels.length - 1));
    const y = v => m.top + ih - (v / max) * ih;

    // grid + y-axis ticks
    for (let v = 0; v <= max + 1e-9; v += step) {
      el(svg, 'line', { x1: m.left, x2: m.left + iw, y1: y(v), y2: y(v), class: v === 0 ? 'baseline' : 'grid' });
      el(svg, 'text', { x: m.left - 8, y: y(v) + 4, 'text-anchor': 'end' }, opts.axisFormat(v));
    }
    // x labels: thin out so they never collide
    const every = Math.ceil(opts.labels.length / Math.max(1, Math.floor(iw / 64)));
    const last = opts.labels.length - 1;
    const shown = opts.labels.map((_, i) => i).filter(i => i % every === 0);
    if (shown[shown.length - 1] !== last) {
      // always label the final month; drop the previous label if the two would collide
      if (x(last) - x(shown[shown.length - 1]) < 48) shown.pop();
      shown.push(last);
    }
    shown.forEach(i => el(svg, 'text', { x: x(i), y: height - 12, 'text-anchor': 'middle' }, opts.labels[i]));

    // lines + end labels (direct labels, legend is also shown above the chart)
    const ends = [];
    opts.series.forEach(s => {
      const pts = s.values.map((v, i) => `${x(i)},${y(v)}`).join(' ');
      el(svg, 'polyline', { points: pts, fill: 'none', stroke: s.color, 'stroke-width': 2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
      const li = s.values.length - 1;
      ends.push({ s, y: y(s.values[li]), x: x(li) });
    });
    ends.sort((a, b) => a.y - b.y);
    for (let i = 1; i < ends.length; i++) if (ends[i].y - ends[i - 1].y < 14) ends[i].y = ends[i - 1].y + 14;
    ends.forEach(e => el(svg, 'text', { x: e.x + 8, y: e.y + 4, class: 'label' }, e.s.name));

    // hover layer: crosshair + markers + tooltip
    const hover = el(svg, 'g', { style: 'display:none' });
    const cross = el(hover, 'line', { y1: m.top, y2: m.top + ih, class: 'crosshair' });
    const dots = opts.series.map(s => el(hover, 'circle', { r: 4.5, fill: s.color, stroke: 'var(--surface)', 'stroke-width': 2 }));
    const hit = el(svg, 'rect', { x: m.left, y: m.top, width: iw, height: ih, class: 'hit' });
    hit.addEventListener('mousemove', evt => {
      const box = svg.getBoundingClientRect();
      const px = ((evt.clientX - box.left) / box.width) * width;
      const i = Math.max(0, Math.min(opts.labels.length - 1, Math.round(((px - m.left) / iw) * (opts.labels.length - 1))));
      hover.style.display = '';
      cross.setAttribute('x1', x(i)); cross.setAttribute('x2', x(i));
      opts.series.forEach((s, k) => { dots[k].setAttribute('cx', x(i)); dots[k].setAttribute('cy', y(s.values[i])); });
      const rows = opts.series.map(s =>
        `<div class="tt-row"><span class="tt-key"><i style="background:${s.color}"></i>${s.name}</span><b>${opts.format(s.values[i])}</b></div>`).join('');
      showTooltip(evt, `<div class="tt-title">${opts.tooltipLabels ? opts.tooltipLabels[i] : opts.labels[i]}</div>${rows}`);
    });
    hit.addEventListener('mouseleave', () => { hover.style.display = 'none'; hideTooltip(); });
  }

  /**
   * Horizontal bar chart (single series). opts = { items: [{ label, value, extra }], color, format, axisFormat, seriesName }
   */
  function barChart(container, opts) {
    const rowH = 34, gap = 2;
    const { svg, width, height } = svgFor(container, Math.max(200, opts.items.length * (rowH + gap) + 40));
    if (!opts.items.length) return emptyState(svg, width, height);
    const labelW = Math.min(140, width * 0.34);
    const m = { top: 8, right: 70, bottom: 26, left: labelW };
    const iw = width - m.left - m.right;
    const { max, step } = niceScale(Math.max(...opts.items.map(d => d.value), 0), 3);
    const x = v => m.left + (Math.max(v, 0) / max) * iw;
    const barsH = opts.items.length * (rowH + gap);

    for (let v = 0; v <= max + 1e-9; v += step) {
      el(svg, 'line', { x1: x(v), x2: x(v), y1: m.top, y2: m.top + barsH, class: v === 0 ? 'baseline' : 'grid' });
      el(svg, 'text', { x: x(v), y: m.top + barsH + 16, 'text-anchor': 'middle' }, opts.axisFormat(v));
    }
    opts.items.forEach((d, i) => {
      const top = m.top + i * (rowH + gap) + 6, h = rowH - 12;
      const x0 = x(0), x1 = x(d.value), r = Math.min(4, (x1 - x0) / 2);
      // flat at the baseline, 4px rounded at the data end
      el(svg, 'path', {
        d: `M${x0},${top} H${x1 - r} Q${x1},${top} ${x1},${top + r} V${top + h - r} Q${x1},${top + h} ${x1 - r},${top + h} H${x0} Z`,
        fill: opts.color
      });
      el(svg, 'text', { x: m.left - 8, y: top + h / 2 + 4, 'text-anchor': 'end', class: 'label' }, d.label);
      el(svg, 'text', { x: x1 + 6, y: top + h / 2 + 4, class: 'value' }, opts.format(d.value));
      const hit = el(svg, 'rect', { x: 0, y: top - 6, width, height: rowH, class: 'bar-hit' });
      hit.addEventListener('mousemove', evt => {
        const extra = (d.extra || []).map(e => `<div class="tt-row"><span class="tt-key">${e[0]}</span><b>${e[1]}</b></div>`).join('');
        showTooltip(evt, `<div class="tt-title">${d.label}</div>
          <div class="tt-row"><span class="tt-key"><i style="background:${opts.color}"></i>${opts.seriesName}</span><b>${opts.format(d.value)}</b></div>${extra}`);
      });
      hit.addEventListener('mouseleave', hideTooltip);
    });
  }

  window.Charts = { lineChart, barChart };
})();
