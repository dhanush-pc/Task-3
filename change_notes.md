# Dashboard Change Request

| Item | Details |
|---|---|
| Change request | Change the primary KPI from Revenue to Profitability |
| Reason for change | Revenue is growing, but leadership wants to know whether growth is profitable. Discounts and low-margin categories can grow sales while hurting profit. |

## 1. Summary of Changes

| Area | Before (Revenue focus) | After (Profitability focus) |
|---|---|---|
| Page title | Executive Sales Dashboard | Executive Profitability Dashboard |
| Primary KPI card | Total Revenue (first, largest) | Total Profit (first, largest, green accent) |
| KPI row | Revenue, Profit, Margin, Orders, Customers, AOV | Profit, Margin % vs target, Profit per Order, Discount %, then Revenue and Orders as secondary KPIs |
| Trend chart | Revenue & Profit lines by month | Profit columns + Profit Margin % line, with a 30% target line |
| Category chart | Revenue by Category | Profit by Category, bars coloured by margin (green ≥30%, amber 25–30%, red <25%) |
| Category margin chart | Profit Margin % by Category (separate visual) | Merged into Profit by Category (colour + label), space reused |
| Region chart | Revenue by Region | Profit by Region (margin in tooltip/label) |
| Top products table | Top 5 by Revenue | Top 5 by Profit, Margin column with conditional formatting |
| New visual | – | Profit Margin % by Discount Level (shows discount impact) |
| Narrative | None | Key Insights text box with 5 profitability findings |
| Removed from main page | Total Customers card, Average Order Value card | Still available on the Customer dashboard; not core to profitability |

## 2. Measure Changes

### New Measures (Main Table: OrderItems)

### Gross Sales

```dax
Gross Sales =
SUMX (
    OrderItems,
    OrderItems[Quantity] * OrderItems[UnitPrice]
)
```

**Purpose:** Sales before discount

**Value (all data):** ₹1,82,40,044

### Discount Amount

```dax
Discount Amount =
[Gross Sales] - [Total Revenue]
```

**Purpose:** Money given away as discounts

**Value (all data):** ₹13,69,548

### Discount %

```dax
Discount % =
DIVIDE ( [Discount Amount], [Gross Sales] )
```

**Purpose:** Average discount rate

**Value (all data):** 7.5%

### Profit per Order

```dax
Profit per Order =
DIVIDE ( [Total Profit], [Total Orders] )
```

**Purpose:** Profit earned by an average order (replaces AOV)

**Value (all data):** ₹1,972

### Margin Target %

```dax
Margin Target % = 0.30
```

**Purpose:** Management target for margin

**Value (all data):** 30%

### Margin vs Target

```dax
Margin vs Target =
[Profit Margin %] - [Margin Target %]
```

**Purpose:** Gap to target (percentage points)

**Value (all data):** −0.8 pts

### Margin Colour

```dax
Margin Colour =
SWITCH (
    TRUE (),
    [Profit Margin %] >= 0.30, "#107C10",
    [Profit Margin %] >= 0.25, "#F2A33A",
    "#D13438"
)
```

**Purpose:** Drives conditional formatting (green / amber / red)

**Value (all data):** –

### Added New Calculated Column

### Discount Band

```dax
Discount Band =
FORMAT ( OrderItems[Discount], "0%" ) & " off"
```

**Purpose:** Axis labels for the discount chart (sorted by Discount)

### Also Using Existing Measures from Previous Task

- Total Profit
- Profit Margin %
- Profit PY
- Profit Growth %
- Total Revenue
- Total Orders

No existing measure was changed, so other reports built on the model keep working.

## 3. Visual Changes Made in Detail

### KPI Cards

- Total Profit moved to position 1 and enlarged.
- Profit Margin % shows target gap.
- Revenue and Orders moved to the end, smaller and grey (secondary).

### Trend

- Visual type changed from Line chart to Line and clustered column chart.
- Column y-axis: Total Profit.
- Line y-axis: Profit Margin %.
- Constant line at 0.30 on the secondary axis.

### Profit by Category

- X-axis changed from Total Revenue to Total Profit.
- Bar colour → Conditional formatting → Field value → Margin Colour.
- Tooltip adds Profit Margin %.

### Profit by Discount Level

- Visual type: Clustered column.
- X-axis: Discount Band.
- Y-axis: Profit Margin %.
- Colour by Margin Colour.

### Profit by Region

- Y-axis value changed from Total Revenue to Total Profit.
- Profit Margin % added to tooltips.

### Top 5 Products

- Top N filter changed to Total Profit.

Column order:

- Profit
- Revenue
- Margin
- Margin cell background via Margin Colour.

### Key Insights

- New text box to add narrative details.

## 4. Key Insights for Profit

### 1. Profitable Growth

Profit grew 34.3% in 2025 (₹21.0L → ₹28.3L), faster than revenue (+31.7%) — growth is profitable.

### 2. Margin Performance

Overall margin is 29.2%, just 0.8 pts below the 30% target (2024: 28.9%, 2025: 29.5% — improving).

### 3. Discount Impact

Discounts are the biggest margin lever:

- Orders with no discount earn 34.6% margin.
- At 20% off only 18.0% margin.
- ₹13.7L (7.5% of gross sales) was given away in discounts.

### 4. Weakest Category

Home & Kitchen is the weakest category (18.5% margin).

Lowest-margin products:

- Mixer Grinder (15.3%)
- Dinner Set (15.5%)
- Review pricing / supplier cost.

### 5. Strongest Category

Furniture is the profit engine:

- ₹18.0L profit
- 34.9% margin
- Study Table alone earns ₹5.2L profit.

### 6. Regional Performance

Regions have similar margins (28.8–29.7%).

- North delivers the most profit (₹15.9L).
- East the least (₹7.2L) because it has fewer customers, not lower margins.
