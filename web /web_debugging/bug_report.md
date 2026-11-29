# Bug Report – Sales Analytics Web Dashboard

| | |
|---|---|
| **To find Folder for Broken version** | `broken_web_app/` |
| **To find Folder for Fixed version** | `fixed_web_app/` |
| **bug count** | 11 bugs found and fixed; all numbers now match the Power BI model (Tasks 21–22) |

## 1. Bug report

When `broken_web_app/index.html` is opened, the page shows only the header and filters – no KPIs, charts or table.
After fixing that, more bugs appeared one after another: `₹NaN` everywhere, wrong order count and margin,
wrong month labels, filters and search that break, a tooltip error, and a page that scrolls sideways on phones.

| # | Category | Severity | Symptom | File |
|---|---|---|---|---|
| 1 | API / data loading | **Critical** | Blank dashboard, `TypeError … reading 'customers'` | `index.html`, `js/app.js` |
| 2 | JSON handling | **Critical** | Revenue, Profit, AOV show `₹NaN`, charts empty | `js/app.js` |
| 3 | Data rendering | Medium | Chart months shifted by one; last label `undefined 25` | `js/app.js` |
| 4 | Incorrect result | **High** | Total Orders 4,926 instead of 2,500; AOV halved | `js/app.js` |
| 5 | Incorrect result | **High** | Profit Margin 41.3% instead of 29.2% | `js/app.js` |
| 6 | Incorrect result | Medium | Year filter always says "No previous year data" | `js/app.js` |
| 7 | JavaScript logic | Medium | "Reset filters" empties the dropdowns and shows ₹0 | `js/app.js` |
| 8 | JavaScript error | **High** | Typing in the search box throws `Assignment to constant variable` | `js/app.js` |
| 9 | JavaScript error | Medium | Hovering a chart throws `Cannot set properties of null` | `js/charts.js` |
| 10 | Layout | **High** | Page wider than the screen, content cut off on the right | `css/styles.css` |
| 11 | Layout | Low | KPI cards stay 3-across on phones (should be 2) | `css/styles.css` |

## 2. How I debugged it

1. **Reproduce** – opened the page and wrote down what is visibly wrong.
2. **Console first** – opened DevTools (**F12 → Console**). Red errors give the file and line number.
3. **Network / Sources** – checked that every file loaded (a 404 means a wrong path).
4. **Compare with known-good numbers** – the KPI list from Task 22 says Revenue ₹1,68,70,496, Orders 2,500,
   Margin 29.2%. Any different number means a calculation bug.
5. **Inspect the data** – `console.log(SALES_DATA.orderItems[0])` showed the real value types.
6. **Fix one bug at a time**, reload, re-test, then move to the next.
7. **Responsive check** – DevTools device toolbar (**Ctrl+Shift+M**) at 390 px.
8. **Regression test** – re-ran every test on the fixed app (section 4).

## 3. Bug details

### Bug 1 – Data file not loading → blank dashboard (API / data loading)
- **Steps:** open `index.html`.
- **Expected:** KPIs, charts and table appear. **Actual:** only header and filters (screenshot `01_broken_page_blank.png`).
- **Console:** `Uncaught TypeError: Cannot read properties of undefined (reading 'customers')  app.js:9`
  and in the Network tab `data/sales_data.js` → *not found*.
- **Root cause:** the script tag pointed to a file that does not exist (`data/sales_data.js`; the real file is `data/data.js`).
  `window.SALES_DATA` was therefore `undefined`, and `app.js` used it without checking.
- **Fix:**
  ```html
  <!-- before --> <script src="data/sales_data.js"></script>
  <!-- after  --> <script src="data/data.js"></script>
  ```
  Also added a guard in `app.js` so a missing/incomplete data file shows a clear message instead of a blank page:
  ```js
  if (!data || tables.some(t => !Array.isArray(data[t]))) {
    document.querySelector('main').innerHTML = '<p class="card">Could not load the sales data…</p>';
    return;
  }
  ```

### Bug 2 – Numbers stored as text in the JSON → `₹NaN` (JSON handling)
- **Expected:** Revenue ₹1.69Cr. **Actual:** `₹NaN` on Revenue, Profit, AOV, every bar label; the line chart is empty
  (screenshot `02_broken_wrong_numbers.png`). Console: `<polyline> attribute points: Expected number, "56,NaN …"`.
- **Root cause:** the data export writes every value as a string: `"SalesAmount":"4796"`.
  In JavaScript `0 + "4796"` is the **string** `"04796"`, so `reduce` glued 4,926 numbers into one giant string, which
  became `NaN` when formatted.
- **Fix:** convert explicitly while joining the tables (also handles `"1,234"` and empty values):
  ```js
  const num = v => {
    const n = typeof v === 'number' ? v : parseFloat(String(v).replace(/,/g, ''));
    return Number.isFinite(n) ? n : 0;
  };
  qty: num(item.Quantity), revenue: num(item.SalesAmount), cost: num(item.CostAmount), profit: num(item.Profit)
  ```
  The join also now skips (and logs) order items whose order/customer/product is missing instead of crashing.

### Bug 3 – Month labels off by one (data rendering)
- **Expected:** x-axis starts `Jan 24` and ends `Dec 25`. **Actual:** `Feb 24 … Dec 25, undefined 25`.
- **Root cause:** month in the date is 1–12, array index is 0–11.
  ```js
  // before
  const monthLabel = ym => MONTHS[+ym.slice(5, 7)] + ' ' + ym.slice(2, 4);
  // after
  const monthLabel = ym => MONTHS[+ym.slice(5, 7) - 1] + ' ' + ym.slice(2, 4);
  ```

### Bug 4 – Total Orders counts order lines, not orders (incorrect result)
- **Expected:** 2,500 orders, AOV ₹6,748. **Actual:** 4,926 orders, AOV ₹3,425.
- **Root cause:** `orderCount = list.length` counts **order items**; one order has ~2 items.
- **Fix:** count distinct order IDs (same as `DISTINCTCOUNT` in Power BI):
  ```js
  const orderCount = new Set(list.map(r => r.orderId)).size;
  ```

### Bug 5 – Profit margin divided by cost (incorrect result)
- **Expected:** 29.2%. **Actual:** 41.3% (that is the *mark-up*, not the margin).
- **Fix:** `margin: divide(profit, revenue)` instead of `divide(profit, cost)`.

### Bug 6 – Previous-year comparison never works (type mismatch)
- **Steps:** Year = 2025. **Expected:** "▲ +31.7% vs previous year". **Actual:** "No previous year data" on every card.
- **Root cause:** `row.year` is the string `"2024"`, but the code filtered with the number `2024`;
  `"2024" === 2024` is `false`, so zero rows matched.
- **Fix:** `year: String(+filters.year - 1)`.

### Bug 7 – "Reset filters" breaks the filters
- **Steps:** choose any filter → click **Reset filters**. **Expected:** all dropdowns back to "All". **Actual:** dropdowns go blank and every KPI shows ₹0 / 0.
- **Root cause:** reset set `value = 'all'`, but the option value is `'All'` (case-sensitive), so no option matched and the value became `""`.
- **Fix:** `value = 'All'`.

### Bug 8 – Search box throws an error (JavaScript error)
- **Steps:** type `chair` in the search box. **Expected:** 1 row (Office Chair). **Actual:** table does not change.
- **Console:** `Uncaught TypeError: Assignment to constant variable.`
- **Root cause:** `const items = …` and later `items = items.filter(…)`.
- **Fix:** declare it with `let items = …`.

### Bug 9 – Hover tooltip crashes (JavaScript error)
- **Steps:** move the mouse over any bar or the line chart. **Expected:** a tooltip. **Actual:** nothing.
- **Console:** `Uncaught TypeError: Cannot set properties of null (setting 'innerHTML')  charts.js`.
- **Root cause:** `document.getElementById('tool-tip')` – the element id in `index.html` is `tooltip`.
- **Fix:** use `'tooltip'` and add a null check so a missing element can never throw:
  ```js
  const t = tooltip();
  if (!t) return;
  ```

### Bug 10 – Page wider than the screen (layout)
- **Steps:** open on a phone or DevTools at 390 px. **Expected:** everything fits. **Actual:** the page is 431 px wide on a 375 px screen;
  cards are cut off on the right and the page scrolls sideways (screenshot `03_broken_mobile_overflow.png`).
- **Root cause:** CSS Grid items default to `min-width: auto`, so the wide product table and charts forced their columns to grow
  past the screen instead of scrolling inside their card.
- **Fix:**
  ```css
  .container { grid-template-columns: minmax(0, 1fr); }
  .container > *, .charts > *, .kpis > * { min-width: 0; }
  .kpi { min-width: 0; }
  ```

### Bug 11 – KPI cards not 2-across on phones (layout)
- **Root cause:** typo in the mobile media query – `grid-template-column` (missing **s**). Browsers silently ignore unknown properties, so DevTools shows it crossed out.
- **Fix:** `grid-template-columns: repeat(2, 1fr);`

## 4. Verification

Automated test run in Edge on `fixed_web_app/` and, for comparison, on the broken app.
(The broken app as delivered crashes at load – bug 1 – so its column was measured with only bug 1 fixed;
the margin 41.3% / AOV ₹3,425 / tooltip results were measured with bugs 1–2 fixed.)

| Test | Broken app | Fixed app | Expected (Power BI) |
|---|---|---|---|
| KPIs, all filters | `₹NaN · ₹NaN · – · 4,926 · 200 · ₹NaN` | `₹1.69Cr · ₹49.3L · 29.2% · 2,500 · 200 · ₹6,748` | ✅ same |
| KPIs, Year 2025 | `₹NaN · ₹NaN · – · 2,771 · 198 · ₹NaN` | `₹95.9L · ₹28.3L · 29.5% · 1,400 · 198 · ₹6,850` | ✅ same |
| 2025 vs 2024 | "No previous year data" | Revenue **+31.7%**, Profit **+34.3%**, Margin +0.6 pts | ✅ same |
| Chart x-axis | `Feb 24 … undefined 25` | `Jan 24 … Dec 25` | ✅ |
| Reset filters | dropdowns blank, KPIs ₹0 | dropdowns "All", KPIs restored | ✅ |
| Search "chair" | TypeError | 1 row – Office Chair | ✅ |
| Hover bar | TypeError | Tooltip: Furniture · Revenue ₹51.8L · Profit ₹18,04,893 · Margin 34.9% | ✅ |
| Mobile 390 px | page 431 px wide, 3 KPI columns | page 375 px wide (fits), 2 KPI columns | ✅ |
| Console errors | 3 different errors | **none** | ✅ |

Please find the Screenshots : `screenshots/01_broken_page_blank.png`, `02_broken_wrong_numbers.png`, `03_broken_mobile_overflow.png`,
`04_fixed_desktop.png`, `05_fixed_mobile.png`.
