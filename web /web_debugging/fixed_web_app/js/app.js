
/* Sales Analytics Dashboard – data joining, filtering, KPIs, charts and table. */
(function () {
  'use strict';

  // ---------- 1. Load and join the data (star schema -> flat rows) ----------
  // FIX #1: guard against the data file not loading (wrong path / 404) and tell the user instead of crashing.
  const data = window.SALES_DATA;
  const tables = ['customers', 'products', 'orders', 'orderItems'];
  if (!data || tables.some(t => !Array.isArray(data[t]))) {
    document.querySelector('main').innerHTML =
      '<p class="card">Could not load the sales data. Check that <code>data/data.js</code> exists and is referenced in index.html.</p>';
    console.error('SALES_DATA missing or incomplete', data);
    return;
  }
  const byId = (rows, key) => Object.fromEntries(rows.map(r => [r[key], r]));
  const customers = byId(data.customers, 'CustomerID');
  const products = byId(data.products, 'ProductID');
  const orders = byId(data.orders, 'OrderID');

  // FIX #2: the export stores numbers as text ("4796"). Convert explicitly, otherwise "+" joins strings.
  const num = v => {
    const n = typeof v === 'number' ? v : parseFloat(String(v).replace(/,/g, ''));
    return Number.isFinite(n) ? n : 0;
  };

  // One row per order item, enriched with order, customer and product attributes
  let skipped = 0;
  const rows = data.orderItems.flatMap(item => {
    const order = orders[item.OrderID];
    const customer = order && customers[order.CustomerID];
    const product = products[item.ProductID];
    if (!order || !customer || !product) { skipped++; return []; } // orphan rows would crash the join
    return [{
      orderId: item.OrderID,
      date: order.OrderDate,
      year: order.OrderDate.slice(0, 4),
      month: order.OrderDate.slice(0, 7),
      channel: order.Channel,
      customerId: order.CustomerID,
      region: customer.Region,
      segment: customer.Segment,
      productId: item.ProductID,
      product: product.ProductName,
      category: product.Category,
      qty: num(item.Quantity),
      revenue: num(item.SalesAmount),
      cost: num(item.CostAmount),
      profit: num(item.Profit)
    }];
  });
  if (skipped) console.warn(`${skipped} order items skipped (missing order, customer or product)`);

  // ---------- 2. Formatting helpers (Indian number system) ----------
  const inr = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });
  const fmtMoney = v => '₹' + inr.format(Math.round(v));
  const fmtShort = v => {
    const a = Math.abs(v);
    if (a >= 1e7) return '₹' + (v / 1e7).toFixed(2) + 'Cr';
    if (a >= 1e5) return '₹' + (v / 1e5).toFixed(1) + 'L';
    if (a >= 1e3) return '₹' + (v / 1e3).toFixed(1) + 'K';
    return '₹' + Math.round(v);
  };
  const fmtAxis = v => (v === 0 ? '0' : fmtShort(v).replace('.0', ''));
  const fmtPct = v => (isFinite(v) ? (v * 100).toFixed(1) + '%' : '–');
  const fmtInt = v => inr.format(v);
  const divide = (a, b) => (b ? a / b : 0);
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  // FIX #3: month index is 1-12 in the date but 0-11 in the array, so subtract 1
  const monthLabel = ym => MONTHS[+ym.slice(5, 7) - 1] + ' ' + ym.slice(2, 4);
  const cssVar = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

  // ---------- 3. Filters ----------
  const filterDefs = [
    { id: 'filterYear', key: 'year' },
    { id: 'filterRegion', key: 'region' },
    { id: 'filterCategory', key: 'category' },
    { id: 'filterChannel', key: 'channel' },
    { id: 'filterSegment', key: 'segment' }
  ];
  filterDefs.forEach(f => {
    const select = document.getElementById(f.id);
    [...new Set(rows.map(r => r[f.key]))].sort().forEach(v => select.add(new Option(v, v)));
    select.addEventListener('change', render);
  });
  document.getElementById('resetFilters').addEventListener('click', () => {
    // FIX #7: option value is 'All' (capital A); 'all' matches no option and empties the dropdowns
    filterDefs.forEach(f => (document.getElementById(f.id).value = 'All'));
    document.getElementById('tableSearch').value = '';
    render();
  });

  function currentFilters() {
    return Object.fromEntries(filterDefs.map(f => [f.key, document.getElementById(f.id).value]));
  }
  function applyFilters(filters) {
    return rows.filter(r => filterDefs.every(f => filters[f.key] === 'All' || r[f.key] === filters[f.key]));
  }

  // ---------- 4. Measures (same definitions as the Power BI KPI list) ----------
  function measures(list) {
    const revenue = list.reduce((s, r) => s + r.revenue, 0);
    const profit = list.reduce((s, r) => s + r.profit, 0);
    // FIX #4: an order has several items - count DISTINCT order IDs, not rows
    const orderCount = new Set(list.map(r => r.orderId)).size;
    const customerCount = new Set(list.map(r => r.customerId)).size;
    return {
      revenue, profit, orders: orderCount, customers: customerCount,
      margin: divide(profit, revenue), // FIX #5: margin = profit / revenue (not / cost)
      aov: divide(revenue, orderCount)
    };
  }

  function groupBy(list, key) {
    const map = new Map();
    list.forEach(r => {
      const g = map.get(r[key]) || [];
      g.push(r);
      map.set(r[key], g);
    });
    return map;
  }

  // ---------- 5. KPI cards ----------
  function renderKpis(current, previous) {
    const cards = [
      { label: 'Total Revenue', value: fmtShort(current.revenue), title: fmtMoney(current.revenue), key: 'revenue' },
      { label: 'Total Profit', value: fmtShort(current.profit), title: fmtMoney(current.profit), key: 'profit' },
      { label: 'Profit Margin %', value: fmtPct(current.margin), key: 'margin', isRate: true },
      { label: 'Total Orders', value: fmtInt(current.orders), key: 'orders' },
      { label: 'Total Customers', value: fmtInt(current.customers), key: 'customers' },
      { label: 'Average Order Value', value: fmtMoney(current.aov), key: 'aov' }
    ];
    document.getElementById('kpis').innerHTML = cards.map(c => {
      let delta = '<div class="kpi-delta">Select a year to compare</div>';
      if (previous && previous.orders) {
        const diff = c.isRate ? current[c.key] - previous[c.key] : divide(current[c.key] - previous[c.key], previous[c.key]);
        const up = diff >= 0;
        const text = c.isRate ? `${up ? '+' : ''}${(diff * 100).toFixed(1)} pts` : `${up ? '+' : ''}${(diff * 100).toFixed(1)}%`;
        delta = `<div class="kpi-delta ${up ? 'up' : 'down'}">${up ? '▲' : '▼'} ${text} vs previous year</div>`;
      } else if (previous) {
        delta = '<div class="kpi-delta">No previous year data</div>';
      }
      return `<div class="kpi"><div class="kpi-label">${c.label}</div>
        <div class="kpi-value" title="${c.title || c.value}">${c.value}</div>${delta}</div>`;
    }).join('');
  }

  // ---------- 6. Charts ----------
  function renderCharts(list) {
    const blue = cssVar('--series-1'), orange = cssVar('--series-2');

    // Monthly trend (every month in range, even months with no sales)
    const filters = currentFilters();
    const years = filters.year === 'All' ? [...new Set(rows.map(r => r.year))].sort() : [filters.year];
    const months = years.flatMap(y => MONTHS.map((_, i) => `${y}-${String(i + 1).padStart(2, '0')}`));
    const byMonth = groupBy(list, 'month');
    const monthly = months.map(mo => measures(byMonth.get(mo) || []));
    document.getElementById('trendLegend').innerHTML =
      `<span><i style="background:${blue}"></i>Revenue</span><span><i style="background:${orange}"></i>Profit</span>`;
    Charts.lineChart(document.getElementById('trendChart'), {
      labels: months.map(monthLabel),
      series: [
        { name: 'Revenue', color: blue, values: monthly.map(m => m.revenue) },
        { name: 'Profit', color: orange, values: monthly.map(m => m.profit) }
      ],
      format: fmtMoney,
      axisFormat: fmtAxis
    });

    // Category & region bars
    const summarise = key => [...groupBy(list, key)].map(([label, g]) => ({ label, ...measures(g) }));
    const cats = summarise('category');

    Charts.barChart(document.getElementById('categoryChart'), {
      items: [...cats].sort((a, b) => b.revenue - a.revenue)
        .map(c => ({ label: c.label, value: c.revenue, extra: [['Profit', fmtMoney(c.profit)], ['Margin', fmtPct(c.margin)]] })),
      color: blue, seriesName: 'Revenue', format: fmtShort, axisFormat: fmtAxis
    });

    Charts.barChart(document.getElementById('regionChart'), {
      items: summarise('region').sort((a, b) => b.profit - a.profit)
        .map(r => ({ label: r.label, value: r.profit, extra: [['Revenue', fmtMoney(r.revenue)], ['Margin', fmtPct(r.margin)]] })),
      color: orange, seriesName: 'Profit', format: fmtShort, axisFormat: fmtAxis
    });

    Charts.barChart(document.getElementById('marginChart'), {
      items: [...cats].sort((a, b) => b.margin - a.margin)
        .map(c => ({ label: c.label, value: c.margin, extra: [['Profit', fmtMoney(c.profit)], ['Revenue', fmtMoney(c.revenue)]] })),
      color: orange, seriesName: 'Profit margin', format: fmtPct, axisFormat: v => Math.round(v * 100) + '%'
    });
  }

  // ---------- 7. Product table (search + sort) ----------
  const sortState = { key: 'revenue', dir: 'desc' };
  document.querySelectorAll('#productTable th').forEach(th => {
    th.addEventListener('click', () => {
      const key = th.dataset.key;
      sortState.dir = sortState.key === key && sortState.dir === 'desc' ? 'asc' : 'desc';
      sortState.key = key;
      renderTable(applyFilters(currentFilters()));
    });
  });
  document.getElementById('tableSearch').addEventListener('input', () => renderTable(applyFilters(currentFilters())));

  function renderTable(list) {
    const q = document.getElementById('tableSearch').value.trim().toLowerCase();
    // FIX #8: 'let', not 'const' - the list is re-assigned when the search box filters it
    let items = [...groupBy(list, 'productId').values()].map(g => {
      const m = measures(g);
      return { name: g[0].product, category: g[0].category, qty: g.reduce((s, r) => s + r.qty, 0), revenue: m.revenue, profit: m.profit, margin: m.margin };
    });
    if (q) items = items.filter(p => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q));

    const { key, dir } = sortState;
    items.sort((a, b) => {
      const cmp = typeof a[key] === 'string' ? a[key].localeCompare(b[key]) : a[key] - b[key];
      return dir === 'asc' ? cmp : -cmp;
    });

    document.querySelectorAll('#productTable th').forEach(th => {
      th.classList.toggle('sorted-asc', th.dataset.key === key && dir === 'asc');
      th.classList.toggle('sorted-desc', th.dataset.key === key && dir === 'desc');
    });
    const tbody = document.querySelector('#productTable tbody');
    tbody.innerHTML = items.length
      ? items.map(p => `<tr><td>${p.name}</td><td>${p.category}</td><td class="num">${fmtInt(p.qty)}</td>
          <td class="num">${fmtMoney(p.revenue)}</td><td class="num">${fmtMoney(p.profit)}</td><td class="num">${fmtPct(p.margin)}</td></tr>`).join('')
      : '<tr><td colspan="6">No products match.</td></tr>';
    document.getElementById('tableFoot').textContent = `${items.length} products · click a column header to sort`;
  }

  // ---------- 8. Render everything ----------
  function render() {
    const filters = currentFilters();
    const list = applyFilters(filters);
    let previous = null;
    if (filters.year !== 'All') {
      // FIX #6: row.year is a string, so the previous year must be a string too ('2024' !== 2024)
      previous = measures(applyFilters({ ...filters, year: String(+filters.year - 1) }));
    }
    renderKpis(measures(list), previous);
    renderCharts(list);
    renderTable(list);
  }

  // ---------- 9. Theme toggle + responsive re-draw ----------
  const toggle = document.getElementById('themeToggle');
  function isDark() {
    const t = document.documentElement.dataset.theme;
    return t ? t === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
  }
  function updateToggleLabel() { toggle.textContent = isDark() ? '☀️ Light' : '🌙 Dark'; }
  toggle.addEventListener('click', () => {
    document.documentElement.dataset.theme = isDark() ? 'light' : 'dark';
    updateToggleLabel();
    render();
  });
  updateToggleLabel();

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => renderCharts(applyFilters(currentFilters())), 150);
  });

  render();
})();
