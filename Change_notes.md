Purpose: Sales before discount
Value: ₹1,82,40,044
Discount Amount
DAX
Discount Amount =
[Gross Sales] - [Total Revenue]
Purpose: Money given away as discounts
Value: ₹13,69,548
Discount %
DAX
Discount % =
DIVIDE([Discount Amount], [Gross Sales])
Purpose: Average discount rate
Value: 7.5%
Profit per Order
DAX
Profit per Order =
DIVIDE([Total Profit], [Total Orders])
Purpose: Profit earned by an average order
Value: ₹1,972
Margin Target %
DAX
Margin Target % = 0.30
Purpose: Management target
Value: 30%
Margin vs Target
DAX
Margin vs Target =
[Profit Margin %] - [Margin Target %]
Purpose: Gap to target
Value: -0.8 pts
Margin Colour
DAX
Margin Colour =
SWITCH(
TRUE(),
[Profit Margin %] >= 0.30, "#107C10",
[Profit Margin %] >= 0.25, "#F2A33A",
"#D13438"
)
Purpose: Conditional formatting
New Calculated Column
Discount Band
DAX
Discount Band =
FORMAT(OrderItems[Discount], "0%") & " off"

Purpose: Axis labels for discount chart.

Existing Measures Reused
Total Profit
Profit Margin %
Profit PY
Profit Growth %
Total Revenue
Total Orders

No existing measure was changed.

3. Visual Changes
KPI Cards
Total Profit moved to first position and enlarged.
Profit Margin % shows target gap.
Revenue and Orders moved to secondary positions.
Trend Chart
Changed from Line Chart to Line and Clustered Column Chart.
Column Axis: Total Profit.
Line Axis: Profit Margin %.
Added 30% target line.
Profit by Category
Uses Total Profit instead of Total Revenue.
Conditional colours based on margin.
Tooltip includes Profit Margin %.
Profit by Discount Level
Clustered Column Chart.
X-Axis: Discount Band.
Y-Axis: Profit Margin %.
Colour based on Margin Colour.
Profit by Region
Uses Total Profit.
Tooltip includes Profit Margin %.
Top 5 Products
Ranked by Total Profit.
Columns: Profit, Revenue, Margin.
Margin uses conditional formatting.
Key Insights
Added new narrative text box.
4. Key Insights for Profitability

Profit grew 34.3% in 2025 (₹21.0L → ₹28.3L), faster than revenue growth (+31.7%).

Overall margin is 29.2%, only 0.8 pts below the 30% target.

Discounts are the largest margin lever:

No discount: 34.6% margin.
20% discount: 18.0% margin.
₹13.7L was given away in discounts.

Home & Kitchen is the weakest category:

Margin: 18.5%
Mixer Grinder: 15.3%
Dinner Set: 15.5%

Furniture is the strongest profit category:

₹18.0L profit
34.9% margin
Study Table contributes ₹5.2L profit

Regional margins are similar (28.8–29.7%):

North: ₹15.9L profit
East: ₹7.2L profit
