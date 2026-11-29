Dashboard Change Request
Change Request
Change the primary KPI from Revenue to Profitability
Reason for Change
Revenue is growing, but leadership wants to know whether growth is profitable. Discounts and low-margin categories can grow sales while hurting profit.
---
1. Summary of Changes
Area	Before (Revenue Focus)	After (Profitability Focus)
Page title	Executive Sales Dashboard	Executive Profitability Dashboard
Primary KPI card	Total Revenue (first, largest)	Total Profit (first, largest, green accent)
KPI row	Revenue, Profit, Margin, Orders, Customers, AOV	Profit, Margin % vs target, Profit per Order, Discount %, Revenue and Orders as secondary KPIs
Trend chart	Revenue & Profit lines by month	Profit columns + Profit Margin % line with 30% target
Category chart	Revenue by Category	Profit by Category coloured by margin
Category margin chart	Profit Margin % by Category	Merged into Profit by Category
Region chart	Revenue by Region	Profit by Region
Top products table	Top 5 by Revenue	Top 5 by Profit
New visual	None	Profit Margin % by Discount Level
Narrative	None	Key Insights text box
Removed from main page	Customer and AOV cards	Moved to Customer dashboard
---
2. Measure Changes
New Measures
Gross Sales
```DAX
Gross Sales =
SUMX(
    OrderItems,
    OrderItems[Quantity] * OrderItems[UnitPrice]
)
```
Purpose: Sales before discount
Value: ₹1,82,40,044
Discount Amount
```DAX
Discount Amount =
[Gross Sales] - [Total Revenue]
```
Purpose: Money given away as discounts
Value: ₹13,69,548
Discount %
```DAX
Discount % =
DIVIDE([Discount Amount], [Gross Sales])
```
Purpose: Average discount rate
Value: 7.5%
Profit per Order
```DAX
Profit per Order =
DIVIDE([Total Profit], [Total Orders])
```
Purpose: Profit earned by an average order
Value: ₹1,972
Existing Measures Reused
Total Profit
Profit Margin %
Profit PY
Profit Growth %
Total Revenue
Total Orders
---
3. Visual Changes
KPI updates for profitability focus
Trend chart updated to profit and margin view
Category, region and product visuals updated to use profit metrics
---
4. Key Insights for Profitability
Profit grew 34.3% in 2025.
Overall margin is 29.2%, only 0.8 pts below target.
Discounts are the largest margin lever.
Home & Kitchen is the weakest category.
Furniture is the strongest profit category.
Regional margins are similar across regions.
