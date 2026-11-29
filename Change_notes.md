Dashboard Change Request
Item	Details
Change request	Change the primary KPI from Revenue to Profitability
Reason for change	Revenue is growing, but leadership wants to know whether growth is profitable. Discounts and low-margin categories can grow sales while hurting profit.
1. Summary of Changes
Area	Before (Revenue Focus)	After (Profitability Focus)
Page title	Executive Sales Dashboard	Executive Profitability Dashboard
Primary KPI card	Total Revenue (first, largest)	Total Profit (first, largest, green accent)
KPI row	Revenue, Profit, Margin, Orders, Customers, AOV	Profit, Margin % vs target, Profit per Order, Discount %, then Revenue and Orders as secondary KPIs
Trend chart	Revenue & Profit lines by month	Profit columns + Profit Margin % line, with a 30% target line
Category chart	Revenue by Category	Profit by Category, bars coloured by margin (green ≥30%, amber 25–30%, red <25%)
Category margin chart	Profit Margin % by Category (separate visual)	Merged into Profit by Category (colour + label), space reused
Region chart	Revenue by Region	Profit by Region (margin in tooltip/label)
Top products table	Top 5 by Revenue	Top 5 by Profit, Margin column with conditional formatting
New visual	–	Profit Margin % by Discount Level (shows discount impact)
Narrative	None	Key Insights text box with 5 profitability findings
Removed from main page	Total Customers card, Average Order Value card	Still available on the Customer dashboard; not core to profitability
2. Measure Changes
New Measures (Main Table: OrderItems)
Measure	DAX Formula	Purpose	Value (All Data)
Gross Sales	Gross Sales = SUMX ( OrderItems, OrderItems[Quantity] * OrderItems[UnitPrice] )	Sales before discount	₹1,82,40,044
Discount Amount	Discount Amount = [Gross Sales] - [Total Revenue]	Money given away as discounts	₹13,69,548
Discount %	Discount % = DIVIDE ( [Discount Amount], [Gross Sales] )	Average discount rate	7.5%
Profit per Order	Profit per Order = DIVIDE ( [Total Profit], [Total Orders] )	Profit earned by an average order (replaces AOV)	₹1,972
Margin Target %	Margin Target % = 0.30	Management target for margin	30%
Margin vs Target	Margin vs Target = [Profit Margin %] - [Margin Target %]	Gap to target (percentage points)	−0.8 pts
Margin Colour	Margin Colour = SWITCH ( TRUE (), [Profit Margin %] >= 0.30, "#107C10", [Profit Margin %] >= 0.25, "#F2A33A", "#D13438" )	Drives conditional formatting (green / amber / red)	–
Added New Calculated Column
Column	DAX Formula	Purpose
Discount Band	Discount Band = FORMAT ( OrderItems[Discount], "0%" ) & " off"	Axis labels for the discount chart (sorted by Discount)
Existing Measures Reused
The following measures from the previous task are reused:

Total Profit
Profit Margin %
Profit PY
Profit Growth %
Total Revenue
Total Orders
No existing measure was changed, so other reports built on the model keep working.

3. Visual Changes (Detail)
KPI Cards
Total Profit moved to position 1 and enlarged.
Profit Margin % shows target gap.
Revenue and Orders moved to the end, smaller and grey (secondary).
Trend
Visual type changed from Line chart to Line and clustered column chart.
Column Y-axis: Total Profit.
Line Y-axis: Profit Margin %.
Constant line at 0.30 on the secondary axis.
Profit by Category
X-axis changed from Total Revenue to Total Profit.
Bar colour → Conditional formatting → Field value → Margin Colour.
Tooltip adds Profit Margin %.
Profit by Discount Level
Visual type: Clustered column chart.
X-axis: Discount Band.
Y-axis: Profit Margin %.
Colour by Margin Colour.
Profit by Region
Y-axis value changed from Total Revenue to Total Profit.
Profit Margin % added to tooltips.
Top 5 Products
Top N filter changed to Total Profit.
Column order changed to:
Profit
Revenue
Margin
Margin cell background via Margin Colour.
Key Insights
New text box added to show narrative details.
4. Key Insights for Profit
Profit grew 34.3% in 2025 (₹21.0L → ₹28.3L), faster than revenue (+31.7%), indicating that growth is profitable.
Overall margin is 29.2%, just 0.8 pts below the 30% target (2024: 28.9%, 2025: 29.5% — improving).

Discounts are the biggest margin lever:

Orders with no discount earn 34.6% margin.
At 20% off, margin drops to 18.0%.
₹13.7L (7.5% of gross sales) was given away in discounts.
Home & Kitchen is the weakest category (18.5% margin):

Mixer Grinder (15.3%)
Dinner Set (15.5%)
Recommendation: Review pricing or supplier costs.
Furniture is the profit engine:

₹18.0L profit at 34.9% margin.
Study Table alone earns ₹5.2L profit.
Regional performance:

Margins are consistent across regions (28.8–29.7%).
North delivers the most profit (₹15.9L).
East delivers the least profit (₹7.2L) due to fewer customers, not lower margins.
