# KPI List


## Create Supporting table: Date (this is for using as calculated table)

```DAX Formula 
Date =
ADDCOLUMNS (
    CALENDAR ( DATE ( 2024, 1, 1 ), DATE ( 2025, 12, 31 ) ),
    "Year", YEAR ( [Date] ),
    "Quarter", "Q" & QUARTER ( [Date] ),
    "Month Number", MONTH ( [Date] ),
    "Month", FORMAT ( [Date], "MMM" ),
    "Year Month", FORMAT ( [Date], "YYYY-MM" )
)
```

Create a relationship after adding date so we can calculate

Relationship: `Date[Date]` (1) → `Orders[OrderDate]` (*), single direction. Marked as date table. `Month` sorted by `Month Number`.

## KPI measures

| # | KPI | DAX | Business meaning | Format 
|---|---|---|---|---|---|
| 1 | **Total Revenue** | `Total Revenue = SUM ( OrderItems[SalesAmount] )` | Money from sales after discount | ₹ currency
| 2 | **Total Cost** | `Total Cost = SUM ( OrderItems[CostAmount] )` | What the sold goods cost us | ₹ currency, 0 dp 
| 3 | **Total Profit** | `Total Profit = [Total Revenue] - [Total Cost]` | Revenue left after cost | ₹ currency, 0 dp | ₹49,30,901 |
| 4 | **Profit Margin %** | `Profit Margin % = DIVIDE ( [Total Profit], [Total Revenue] )` | Profit earned per ₹1 of revenue | Percentage, 1 dp | 29.2% |
| 5 | **Total Orders** | `Total Orders = DISTINCTCOUNT ( OrderItems[OrderID] )` | Number of unique orders | Whole number | 2,500 |
| 6 | **Total Customers** | `Total Customers = CALCULATE ( DISTINCTCOUNT ( Orders[CustomerID] ), OrderItems )` | Unique customers who bought | Whole number | 200 |
| 7 | **Total Quantity** | `Total Quantity = SUM ( OrderItems[Quantity] )` | Units sold | Whole number | 10,906 |
| 8 | **Average Order Value** | `Average Order Value = DIVIDE ( [Total Revenue], [Total Orders] )` | Average spend per order | ₹ currency, 0 dp | ₹6,748 |
| 9 | **Revenue PY** | `Revenue PY = CALCULATE ( [Total Revenue], SAMEPERIODLASTYEAR ( 'Date'[Date] ) )` | Revenue in the same period last year | ₹ currency, 0 dp | 2025 → ₹72,80,445 |
| 10 | **Revenue Growth %** | `Revenue Growth % = DIVIDE ( [Total Revenue] - [Revenue PY], [Revenue PY] )` | Year-over-year revenue growth | Percentage, 1 dp | 2025 → 31.7% |
| 11 | **Profit PY** | `Profit PY = CALCULATE ( [Total Profit], SAMEPERIODLASTYEAR ( 'Date'[Date] ) )` | Profit same period last year | ₹ currency, 0 dp | 2025 → ₹21,04,167 |
| 12 | **Profit Growth %** | `Profit Growth % = DIVIDE ( [Total Profit] - [Profit PY], [Profit PY] )` | Year-over-year profit growth | Percentage, 1 dp | 2025 → 34.3% | 
