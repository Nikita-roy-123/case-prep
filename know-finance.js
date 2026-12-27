// What “Ask a doubt” knows about finance. Written for CaseKraft; know.js explains the format.
(window.CK_KNOW ||= []).push(['Finance', String.raw`
# Revenue | sales, turnover, top line, topline, income from sales, how to calculate revenue
Revenue is the money a business earns from selling, before any cost is taken off.
f: Revenue = price × volume
e: A shop with 300 customers a day who spend ₹200 each earns ₹60,000 a day.
u: Split it the way the business earns it: customers × visits × spend per visit, or by product, region or channel. The split that shows where the change sits is the right one.
x: Revenue is not profit. A business can grow its revenue and lose money.
>: Profit, Revenue streams, Price volume mix
@: pnl

# Profit | bottom line, bottomline, earnings, net income, profits, how to calculate profit
Profit is what is left of the revenue after all costs.
f: Profit = revenue − costs = (price − variable cost) × volume − fixed costs
e: Price ₹100, variable cost ₹60, 10,000 units and fixed costs of ₹3 lakh: (100 − 60) × 10,000 − 3,00,000 = ₹1 lakh.
u: Every profit case starts here: did revenue fall, did costs rise, or both? By how much, and since when?
>: Profit margin, Contribution margin, Profitability framework
@: pnl

# Profit vs profitability | profit or profitability, difference between profit and margin, profit vs margin, absolute profit vs margin
Profit is an amount in rupees. Profitability is profit compared with something, usually revenue (a margin) or the money invested (a return).
e: A company goes from ₹10 crore profit on ₹100 crore revenue to ₹12 crore on ₹200 crore. Profit rose, but the margin fell from 10% to 6%.
u: Ask early which one the client cares about. The fix is different: growth can raise profit and still lower the margin.
>: Profit margin, Return on investment
@: pnl

# Profit margin | margin, net margin, net profit margin, net margin percentage, return on sales, ros, pat margin
Net profit margin is the share of each rupee of revenue that is left as profit after every cost, interest and tax.
f: Net margin = net profit ÷ revenue
e: ₹8 crore net profit on ₹100 crore revenue is an 8% net margin.
u: Always compare it: with last year, with rivals, or between products. A margin on its own says little.
>: Gross margin, Operating margin, Contribution margin
@: pnl

# Gross margin | gross profit, gross profit margin, gross margin percentage
Gross margin is what is left after the direct cost of the goods sold, before overheads.
f: Gross margin = (revenue − cost of goods sold) ÷ revenue
e: A shirt sells for ₹1,000 and costs ₹600 to make: the gross margin is 40%.
u: If the gross margin fell, look at price, product mix and input costs. If it held but the profit fell, look at overheads.
>: Cost of goods sold, Operating margin, Markup
@: pnl

# Operating margin | operating profit, operating income, ebit margin, operating profit margin
Operating margin is the profit from running the business, before interest and tax, as a share of revenue.
f: Operating margin = EBIT ÷ revenue
e: Revenue ₹500 crore, cost of goods ₹300 crore, overheads including depreciation ₹150 crore: operating profit is ₹50 crore, a 10% margin.
u: It is the fairest margin for comparing how well two companies run, because loans and taxes don’t blur it.
>: EBIT, Gross margin, EBITDA
@: pnl

# Contribution margin | contribution, contribution per unit, unit contribution, contribution margin ratio, cm
The contribution margin is what each extra unit adds towards fixed costs and profit: its price minus its variable cost.
f: Contribution per unit = price − variable cost per unit
e: Price ₹250 and variable cost ₹150 give ₹100 per unit, or 40% of the price.
u: Use it for break-even, for extra orders and to decide which product deserves scarce capacity. Then rank by contribution per hour of the bottleneck, not per unit.
x: Don’t load fixed costs onto each unit when you decide about one more order. They are there anyway.
>: Break-even point, Fixed costs, Variable costs
@: pnl

# Fixed costs | fixed cost, fixed expenses, fix cost
Fixed costs don’t change with the number of units, at least within the capacity you have: rent, salaries, insurance, depreciation.
e: A cinema pays the same rent for an empty hall as for a full one.
u: With high fixed costs, everything depends on filling the capacity. Ask for the utilisation first.
x: Over a longer time every cost can change. A new plant or a second shift makes fixed costs jump.
>: Variable costs, Operating leverage, Capacity utilisation
@: pnl

# Variable costs | variable cost, variable expenses
Variable costs rise and fall with the volume: raw material, packaging, commissions, delivery.
e: Each pizza needs ₹80 of ingredients and a ₹10 box. A thousand pizzas cost ₹90,000 in variable costs.
u: To lower them, look at price paid, quantity used and waste, in that order of ease.
>: Fixed costs, Contribution margin, Semi-variable costs
@: pnl

# Fixed vs variable costs | fixed and variable costs, difference between fixed and variable cost, fixed cost vs variable cost
Fixed costs stay the same whether you sell one unit or many. Variable costs come with each unit.
e: A tuition centre: the rent of ₹50,000 is fixed, the printed notes at ₹100 per student are variable.
u: The test is one question: if we made nothing tomorrow, would we still pay this? If yes, it is fixed.
x: Labour can be either. Permanent staff are mostly fixed, workers paid by the piece are variable.
>: Contribution margin, Break-even point, Operating leverage
@: pnl

# Semi-variable costs | semi variable cost, step cost, step costs, mixed cost, semi-fixed cost
A semi-variable cost has a fixed part and a part that grows with use. A step cost stays flat and then jumps when you pass a limit.
e: An electricity bill has a fixed charge plus a price per unit. One supervisor can manage 20 workers, so the 21st worker needs a second supervisor.
u: Mention step costs when volume grows a lot: the next plant, shift or warehouse can undo the gain.
>: Fixed costs, Variable costs

# Direct and indirect costs | direct cost, indirect cost, direct costs vs indirect costs, traceable cost
A direct cost can be traced to one product, like the steel in a car door. An indirect cost is shared, like the factory’s security or the head office.
u: If one product “makes a loss”, check how much of its cost is indirect. Dropping the product may not remove those costs.
>: Cost allocation, Overheads, Activity-based costing

# Overheads | overhead, overhead costs, admin costs, administrative costs, back office costs
Overheads are the costs of running the company that don’t belong to one product: head office, finance, HR, IT.
u: Cut them through fewer layers, shared services, automation or outsourcing. Compare them as a share of revenue with rivals.
>: SG&A, Shared services, Cost reduction
@: cost

# Cost of goods sold | cogs, cost of sales, cost of good sold, cost of revenue
Cost of goods sold is the direct cost of what was sold: raw material, production labour and factory costs.
f: COGS = opening stock + purchases and production − closing stock
e: Stock of ₹20 lakh, production of ₹1 crore and ₹30 lakh left over: COGS is ₹90 lakh.
u: Split it into material, labour and factory overhead. The biggest block is usually the place to look first.
>: Gross margin, SG&A, Inventory turnover
@: pnl

# SG&A | selling general and administrative expenses, sga, selling and administrative costs, operating expenses
SG&A is the cost of selling and running the company, not of making the product: sales force, marketing, head office, rent of the offices.
u: If it grows faster than revenue, ask about headcount, marketing spend and duplicate functions after a merger.
>: Overheads, Cost of goods sold, Opex
@: pnl

# Depreciation | depreciate, depreciation expense, straight line depreciation, wear and tear
Depreciation spreads the cost of a machine or building over the years it is used. It lowers profit, but no cash leaves in those years.
f: Straight line: yearly depreciation = (cost − scrap value) ÷ useful life
e: A ₹50 lakh machine with a scrap value of ₹5 lakh and a life of 9 years costs ₹5 lakh a year in depreciation.
x: The cash went out when the machine was bought. In a cash flow or NPV, don’t count depreciation as money spent, only its tax effect.
>: EBITDA, Amortisation, Salvage value

# Amortisation | amortization, amortise, amortize, amortised
Amortisation is depreciation for things you can’t touch, like patents, licences or software. It also means paying a loan back in regular parts.
e: A licence for ₹20 crore that lasts 10 years costs ₹2 crore a year.
>: Depreciation, EBITDA

# EBITDA | earnings before interest tax depreciation and amortisation, ebidta, ebita, ebitda margin, operating cash profit
EBITDA is profit before interest, tax, depreciation and amortisation: a rough view of the cash the operations earn.
f: EBITDA = revenue − operating costs, without depreciation and amortisation
e: Revenue ₹40 crore and an 18% EBITDA margin give ₹7.2 crore. If the margin falls to 15%, EBITDA is ₹6 crore.
u: Buyers compare companies with it, because it leaves out how they are financed and how old their assets are.
x: It is not cash. Working capital and new machines still have to be paid.
>: EBIT, Enterprise value, Free cash flow
@: pnl

# EBIT | earnings before interest and tax, earnings before interest and taxes
EBIT is the operating profit: what the business earns before paying lenders and the tax office.
f: EBIT = EBITDA − depreciation and amortisation
e: EBITDA of ₹100 crore with ₹30 crore of depreciation gives an EBIT of ₹70 crore.
>: EBITDA, Operating margin, Interest coverage
@: pnl

# EBITDA vs net profit | ebitda vs profit, ebitda vs pat, difference between ebitda and net profit, ebit vs ebitda, ebit and ebitda
They sit on different steps of the same staircase: EBITDA, minus depreciation and amortisation is EBIT, minus interest is profit before tax, minus tax is net profit.
e: EBITDA 100, depreciation 30, interest 20, tax 12: EBIT is 70, profit before tax 50, net profit 38.
u: Use EBITDA to compare operations, net profit to see what the owners get.
>: EBITDA, EBIT, Income statement
@: pnl

# Markup | mark up, markup percentage, cost plus percentage
Markup is the profit as a share of the cost. Margin is the same profit as a share of the price.
f: Markup = (price − cost) ÷ cost. Margin = markup ÷ (1 + markup)
e: Buy at ₹80 and sell at ₹100: the markup is 25%, the margin is 20%.
x: “Add a 30% margin” is not the same as “add 30% to the cost”. For a 30% margin, divide the cost by 0.7.
>: Gross margin, Cost-plus pricing
@: m-growth

# Markup vs margin | margin vs markup, difference between markup and margin, mark up vs margin
Both describe the same profit. Markup divides it by the cost, margin divides it by the price, so the markup is always the bigger number.
e: Cost ₹100 and price ₹150: a 50% markup is a 33% margin.
f: Margin = markup ÷ (1 + markup). Markup = margin ÷ (1 − margin)
>: Markup, Gross margin
@: m-growth

# Break-even point | break even, breakeven, bep, break-even volume, breakeven analysis, break even analysis, break-even units, minimum volume to cover costs, brake even, brake-even
Break-even is the volume at which profit is exactly zero: the contribution of all units has just paid for the fixed costs.
f: Break-even units = fixed costs ÷ (price − variable cost per unit)
e: Fixed costs of ₹12 lakh a month, price ₹250, variable cost ₹150: 12,00,000 ÷ 100 = 12,000 units a month.
u: Compare it with the market size and with the capacity. If break-even needs half the market, the idea is in trouble.
x: Don’t divide by the price. Only the contribution pays for fixed costs.
>: Contribution margin, Margin of safety, Payback period
@: invest

# Margin of safety | safety margin
The margin of safety is how far sales can fall before the business makes a loss.
f: Margin of safety = (sales − break-even sales) ÷ sales
e: Selling 15,000 units with a break-even of 12,000 leaves a 20% margin of safety.
>: Break-even point, Operating leverage

# Break-even after a price change | break even volume change, price cut break even, how much more volume after a price cut, volume needed after price cut
After a price change, compare contributions: the new volume must bring in the same total contribution as before.
f: Volume change needed = old contribution ÷ new contribution − 1
e: Price ₹100, variable cost ₹60. A 10% price cut lowers the contribution from ₹40 to ₹30, so you need 40 ÷ 30 − 1 = 33% more units just to stand still.
u: Say this number before you recommend any price cut, then ask if the market is that price sensitive.
>: Price elasticity of demand, Contribution margin, Price war
@: pricing

# Operating leverage | high operating leverage, fixed cost leverage
Operating leverage is how strongly profit reacts to a change in sales. The more of the cost is fixed, the stronger the reaction.
f: Degree of operating leverage = contribution ÷ operating profit
e: Contribution ₹100 crore, fixed costs ₹80 crore, profit ₹20 crore. If sales fall 10%, the contribution falls by ₹10 crore and the profit halves.
u: It explains why airlines, hotels and steel plants swing from big profits to big losses.
>: Fixed costs, Capacity utilisation, Break-even point
@: pnl

# Payback period | pay back period, payback, how long to recover investment, time to recover investment
The payback period is how long it takes until an investment has earned its money back.
f: Payback = investment ÷ yearly cash inflow (when it is the same every year)
e: ₹12 crore invested and ₹3 crore a year back: 4 years.
u: Quick and easy to say in a case. Compare it with the life of the asset and with what the client expects.
x: It ignores everything after the payback and the time value of money. With uneven cash flows, add them up year by year.
>: Return on investment, Net present value, Break-even point
@: invest

# Return on investment | roi, return on investments, investment return, rate of return
ROI compares what an investment earns with what it cost.
f: ROI = (gain − cost) ÷ cost, or yearly profit ÷ investment
e: A ₹50 lakh campaign brings ₹65 lakh of extra contribution: ROI is 30%.
u: Say which version you use and over what time. 30% in one year and 30% in five years are very different.
x: Use the extra profit the investment brings, not the extra revenue.
>: Payback period, Return on capital employed, Net present value
@: invest

# Return on equity | roe
ROE is the profit the owners get for each rupee they have put in.
f: ROE = net profit ÷ shareholders’ equity
e: ₹15 crore net profit on ₹100 crore of equity is 15%.
u: For banks it is the main yardstick. More debt can lift ROE without the business being any better.
>: DuPont analysis, Return on assets, Leverage

# Return on assets | roa
ROA is the profit for each rupee of assets, however they were financed.
f: ROA = net profit ÷ total assets
e: A bank with ₹1,000 crore of assets and ₹10 crore of profit has an ROA of 1%.
>: Return on equity, Asset turnover

# Return on capital employed | roce, roic, return on invested capital, return on capital
ROCE is the operating profit for each rupee of long-term money in the business, from owners and lenders together.
f: ROCE = EBIT ÷ (equity + debt), which is margin × capital turnover
e: EBIT of ₹30 crore on ₹200 crore of capital is 15%. If capital costs 12%, the business creates value.
u: Good for plants, stores and steel makers. Raise it with a better margin or with less capital for the same sales. ROIC is the same idea after tax.
>: Return on investment, WACC, Asset turnover
@: invest

# ROI vs ROCE | roi vs roce, difference between roi and roce, roe vs roce, roce vs roe
ROI judges one project: gain against its cost. ROCE judges a whole business: operating profit against all the long-term capital in it. ROE looks only at the owners’ part.
u: Use ROI or NPV for “should we do this?”, ROCE for “is this business good enough?”.
>: Return on investment, Return on capital employed, Return on equity
@: invest

# Asset turnover | capital turnover, asset utilisation ratio, sales per rupee of assets
Asset turnover shows how much revenue each rupee of assets brings.
f: Asset turnover = revenue ÷ assets
e: ₹300 crore of sales on ₹150 crore of assets is 2 times.
u: Retailers live from high turnover at thin margins, luxury brands from the opposite.
>: DuPont analysis, Return on capital employed

# DuPont analysis | dupont, du pont, dupont formula
DuPont splits return on equity into three drivers, so that you can see where it comes from.
f: ROE = net margin × asset turnover × leverage (assets ÷ equity)
e: 5% margin × 2 turnover × 1.5 leverage = 15% ROE.
u: Two companies with the same ROE can be very different: one earns it with margin, the other with debt.
>: Return on equity, Asset turnover, Leverage

# Net present value | npv, npv calculation, net present worth, npv analysis, how to calculate npv
NPV is what all future cash flows of a project are worth today, minus the investment. Positive means it earns more than the money costs.
f: NPV = −investment + Σ cash flow in year t ÷ (1 + r)^t
e: Invest ₹100 lakh, get ₹60 lakh at the end of each of two years, rate 10%: 60 ÷ 1.1 + 60 ÷ 1.21 = 54.5 + 49.6 = 104.1, so NPV is about +₹4 lakh.
u: Choose the project with the higher NPV when you can do only one. In a case, a perpetuity or a payback is often close enough.
x: Use cash flows, not profits, and leave out sunk costs.
>: Discount rate, Internal rate of return, Perpetuity
@: invest

# Time value of money | tvm, present value, future value, money today vs tomorrow, pv
A rupee today is worth more than a rupee next year, because you could invest it in between, and because next year is uncertain.
f: Present value = future amount ÷ (1 + r)^years
e: ₹110 in a year at 10% is worth ₹100 today.
>: Net present value, Discount rate, Perpetuity
@: invest

# Discount rate | discounting, required rate of return, cost of money
The discount rate turns future money into today’s money. It is the return you could get elsewhere for the same risk.
e: At 10%, ₹100 in one year is worth about ₹91 today. At 20% it is worth ₹83.
u: Riskier projects get a higher rate. For a company’s normal projects, use its WACC. If nobody tells you the rate in a case, ask or assume about 10%.
>: WACC, Hurdle rate, Net present value
@: invest

# Hurdle rate | minimum return, required return, minimum acceptable rate of return
The hurdle rate is the lowest return a company or fund accepts before it invests.
e: With a hurdle rate of 15%, a project with an IRR of 12% is turned down, even though it earns money.
u: Ask for it when the client is an investor: “What return do you need, and by when?”
>: Internal rate of return, WACC, Return on investment

# Internal rate of return | irr, internal rate
IRR is the discount rate at which the NPV is zero. In plain words: the yearly return the project itself earns.
e: Invest ₹100, get ₹120 back after one year: the IRR is 20%. Double your money in 5 years: about 15% a year.
u: Accept if it is above the hurdle rate. Private equity funds think in IRR and in the money multiple.
x: IRR ignores size. A 50% return on ₹1 lakh is worth less than 20% on ₹10 crore.
>: Hurdle rate, Net present value, Money multiple
@: invest

# NPV vs IRR | npv or irr, difference between npv and irr, irr vs npv
NPV gives an amount in rupees, IRR gives a percentage. If they disagree about which project is better, trust NPV, because it shows how much value is created.
e: Project A: ₹10 lakh at 40% for a year adds little. Project B: ₹10 crore at 20% adds far more.
>: Net present value, Internal rate of return
@: invest

# Perpetuity | value of a perpetuity, growing perpetuity, gordon growth, perpetual cash flow
A perpetuity is a cash flow that never ends. It is the fastest way to value a steady business in a case.
f: Value = yearly cash flow ÷ r, or cash flow ÷ (r − g) if it grows by g a year
e: ₹10 crore a year at 10% is worth ₹100 crore. Growing by 2% a year, it is worth 10 ÷ 0.08 = ₹125 crore.
u: When you’re asked “what is it worth?”, offer this first, then check it with a multiple.
>: Discounted cash flow, Terminal value, Net present value
@: invest

# Annuity | present value of an annuity, equal payments
An annuity is the same payment every year for a fixed number of years, like a loan instalment or a pension.
f: Present value = payment × [1 − 1 ÷ (1 + r)^n] ÷ r
e: ₹1 lakh a year for 10 years at 10% is worth about ₹6.1 lakh today, not ₹10 lakh.
>: Perpetuity, Time value of money, EMI

# WACC | weighted average cost of capital, cost of capital, average cost of capital
WACC is the average return a company must pay to the people who finance it: lenders and owners, weighted by their share.
f: WACC = equity share × cost of equity + debt share × cost of debt × (1 − tax rate)
e: 60% equity at 15% and 40% debt at 10% with 25% tax: 9% + 3% = 12%.
u: Use it as the discount rate for the company’s normal projects.
>: Cost of equity, Cost of debt, Discount rate

# Cost of equity | capm, capital asset pricing model, beta, equity risk premium, risk free rate
The cost of equity is the return shareholders expect for their risk.
f: CAPM: cost of equity = risk-free rate + beta × market risk premium
e: Risk-free rate 7%, beta 1.2, premium 6%: 7 + 7.2 = 14.2%.
u: Beta shows how much a share swings compared with the market. Above 1 means more than the market.
>: WACC, Cost of debt, Discount rate

# Cost of debt | interest cost, after tax cost of debt, tax shield
The cost of debt is the interest a company pays. Interest lowers the tax bill, so the real cost is less. That saving is called the tax shield.
f: After-tax cost = interest rate × (1 − tax rate)
e: A 10% loan with 25% tax really costs 7.5%.
>: WACC, Leverage, Interest coverage

# Discounted cash flow | dcf, dcf valuation, dcf analysis, discounted cash flow analysis
A DCF values a business by adding up its future free cash flows in today’s money.
h: Forecast the free cash flow for 5 to 10 years
h: Add a terminal value for all the years after that
h: Discount everything with the WACC
h: Take off net debt to get the value of the shares
x: Most of the value sits in the terminal value, so small changes in growth or rate move the result a lot. Show a range.
>: Free cash flow, Terminal value, WACC
@: valuation

# Terminal value | tv in valuation, exit value, continuing value
The terminal value is what a business is worth at the end of the years you forecast one by one.
f: Terminal value = next year’s cash flow ÷ (r − g), or EBITDA in the last year × an exit multiple
e: ₹20 crore next year, 12% rate, 4% growth: ₹250 crore, which still has to be discounted back to today.
>: Perpetuity, Discounted cash flow, EV/EBITDA multiple
@: valuation

# Free cash flow | fcf, free cashflow, cash flow to firm
Free cash flow is the cash that is left for owners and lenders after running the business and investing in it.
f: Free cash flow = EBIT × (1 − tax) + depreciation − capex − increase in working capital
e: EBIT 100, tax 25%, depreciation 20, capex 40, working capital up 5: 75 + 20 − 40 − 5 = 50.
>: Cash flow vs profit, Discounted cash flow, Working capital
@: valuation

# Cash flow vs profit | cash vs profit, difference between cash flow and profit, profitable but no cash, why profitable companies run out of cash, cash flow
Profit is counted when a sale is made, cash when the money arrives. A profitable company can still run out of cash.
e: You sell goods for ₹1 crore on 90 days’ credit and pay your supplier today. On paper you’ve made a profit, but your account is empty for three months.
u: If a client “makes profit but has no cash”, look at inventory, receivables, capex and loan repayments.
>: Working capital, Cash conversion cycle, Free cash flow

# Working capital | net working capital, nwc, working capital management
Working capital is the money tied up in the daily business: stock and unpaid customer bills, minus what you still owe suppliers.
f: Working capital = inventory + receivables − payables
e: ₹30 crore stock, ₹20 crore receivables, ₹25 crore payables: ₹25 crore is tied up.
u: To free cash, sell stock faster, collect earlier and pay suppliers later. Growth needs more of it.
>: Cash conversion cycle, Inventory turnover, Receivable days

# Cash conversion cycle | ccc, cash cycle, operating cycle, cash to cash cycle
The cash conversion cycle is the number of days between paying for the goods and getting the customer’s money.
f: Cycle = inventory days + receivable days − payable days
e: 60 days of stock, 30 days to collect, 45 days to pay: 45 days have to be financed.
u: Big online shops and supermarkets can have a negative cycle: customers pay before the supplier is paid.
>: Working capital, Inventory turnover, Receivable days

# Inventory turnover | stock turnover, inventory turns, inventory days, days of inventory, stock turns
Inventory turnover shows how often the stock is sold and replaced in a year.
f: Turnover = cost of goods sold ÷ average inventory. Inventory days = 365 ÷ turnover
e: COGS of ₹120 crore with ₹10 crore of stock: 12 turns, about 30 days.
u: Slow turns mean dead stock, too many variants or poor forecasts. Compare by category, since milk and furniture can’t be compared.
>: Working capital, SKU rationalisation, Safety stock

# Receivable days | accounts receivable, debtor days, days sales outstanding, dso, receivables, credit period
Receivable days show how long customers take to pay.
f: Receivable days = receivables ÷ yearly credit sales × 365
e: ₹50 crore open bills on ₹300 crore of sales is about 61 days.
u: If they climb, ask whether sales were pushed with easy credit, or whether customers are in trouble.
>: Payable days, Working capital, Bad debt

# Payable days | accounts payable, creditor days, days payable outstanding, dpo, payables
Payable days show how long you take to pay your suppliers. Longer means they are financing you.
f: Payable days = payables ÷ yearly purchases × 365
x: Squeezing small suppliers can backfire: worse prices, worse service, or a supplier who goes bust.
>: Receivable days, Cash conversion cycle

# Bad debt | bad debts, write off, writeoff, uncollectible receivables, doubtful debts
Bad debt is money customers owe and will never pay. It is taken off the profit.
u: For lenders and companies that sell on credit, ask for bad debt as a share of sales, and by customer type.
>: Non-performing assets, Receivable days

# Income statement | profit and loss statement, p&l, pnl, profit & loss, p&l statement, profit and loss account
The income statement, or P&L, shows revenue, costs and profit over a period, usually a year.
h: Revenue
h: minus cost of goods sold = gross profit
h: minus SG&A and other running costs = EBITDA
h: minus depreciation and amortisation = EBIT
h: minus interest and tax = net profit
u: Walk down it line by line and compare each line with last year as a share of revenue. The line that moved is your lead.
>: Balance sheet, Cash flow statement, EBITDA vs net profit
@: pnl

# Balance sheet | assets and liabilities, statement of financial position, assets, liabilities, equity, shareholders equity
The balance sheet shows what a company owns and owes on one day.
f: Assets = liabilities + equity
e: Machines, stock and cash worth ₹100 crore, financed by ₹60 crore of loans and ₹40 crore from the owners.
u: In a case, use it for the debt level, the working capital and the cash a client could spend on an acquisition.
>: Income statement, Working capital, Leverage

# Cash flow statement | statement of cash flows, operating cash flow, cash from operations
The cash flow statement shows where cash came from and where it went: from operations, investments and financing.
u: A company with good profits and weak operating cash flow deserves a closer look.
>: Cash flow vs profit, Free cash flow, Income statement

# Three financial statements | financial statements, how do the financial statements link, how are the three statements linked, link between financial statements
The income statement shows the profit of a year, the cash flow statement the cash of a year, the balance sheet what is there at the end.
h: Net profit from the income statement goes into equity on the balance sheet
h: The cash flow statement starts with net profit and corrects it for non-cash items and working capital
h: Its result is the change in cash on the balance sheet
>: Income statement, Balance sheet, Cash flow statement

# Current ratio | quick ratio, liquidity ratio, liquidity, acid test, short term liquidity
The current ratio shows whether a company can pay its bills of the next year with what it has at hand.
f: Current ratio = current assets ÷ current liabilities. The quick ratio leaves out inventory
e: ₹150 crore against ₹100 crore is 1.5.
x: Too high isn’t good either: it can mean dead stock or idle cash.
>: Working capital, Leverage

# Leverage | debt to equity, gearing, financial leverage, debt ratio, d/e ratio, debt levels, capital structure
Leverage is how much a company uses borrowed money. It makes good years better and bad years worse.
f: Debt-to-equity = debt ÷ equity
e: Invest ₹100 with ₹50 borrowed at 10%. If the project earns 20%, you keep ₹15 on your ₹50, which is 30%. If it earns 0%, you lose ₹5.
u: Before a client buys something, check how much more debt it can carry.
>: Interest coverage, Leveraged buyout, Return on equity

# Interest coverage | interest cover, icr, debt service coverage, dscr
Interest coverage shows how many times the operating profit covers the interest.
f: Interest coverage = EBIT ÷ interest
e: ₹60 crore EBIT and ₹20 crore interest: 3 times. Near 1, every bad quarter is dangerous.
>: Leverage, EBIT, Credit rating

# Capex | capital expenditure, capital expenditures, capital investment, capital cost
Capex is money spent on things that last for years: plants, machines, stores, software. It goes to the balance sheet and reaches the P&L slowly, as depreciation.
u: Ask whether it is for keeping things running or for growth. Only the second should bring extra profit.
>: Opex, Depreciation, Payback period

# Opex | operating expenditure, operating expense, running costs, operating costs, operational costs
Opex is the money spent to keep the business running this year: salaries, rent, energy, marketing.
>: Capex, SG&A, Fixed costs

# Capex vs opex | capex or opex, difference between capex and opex, opex vs capex, buy or lease, buy vs lease, lease vs buy
Capex buys something that lasts, and its cost is spread over years. Opex is used up and counted at once.
e: Buying servers is capex, renting space in the cloud is opex.
u: For “buy or lease”, compare the total cost in today’s money, then ask who carries the risk, how long you need it and whether there is cash.
>: Capex, Opex, Total cost of ownership

# Sunk cost | sunk costs, sunk cost fallacy, money already spent
A sunk cost has been paid and can’t come back, so it must not influence the decision.
e: ₹10 crore went into a product. Finishing it costs ₹3 crore and brings ₹5 crore: finish it. The ₹10 crore doesn’t matter.
u: Interviewers like to slip one in. Say aloud that you leave it out, and why.
>: Opportunity cost, Incremental cost, Net present value

# Opportunity cost | opportunity costs, next best alternative, forgone profit
Opportunity cost is what you give up by choosing one option: the value of the best alternative.
e: Using your own shop costs you the ₹1 lakh rent you could get for it.
u: It matters when capacity is full. A special order that pushes out normal sales must also cover their lost contribution.
>: Sunk cost, Incremental cost, Contribution margin

# Incremental cost | incremental revenue, incremental profit, incremental analysis, relevant cost, relevant costs, differential cost
Incremental means: only what changes because of this decision. Everything that stays the same is left out.
f: Incremental profit = extra revenue − extra cost − profit lost elsewhere
e: A new café brings ₹40 lakh of sales, but takes ₹10 lakh from your old one. The increment is ₹30 lakh.
>: Sunk cost, Cannibalisation, Marginal cost

# Marginal cost | marginal costs, cost of one more unit, marginal revenue, mr = mc
Marginal cost is the cost of making one more unit.
e: An airline seat that would stay empty costs only a meal and a little fuel to fill.
u: In the short run any price above marginal cost helps, as long as it doesn’t spoil the price for the others. Profit is highest where marginal revenue equals marginal cost.
>: Incremental cost, Average cost, Dynamic pricing
@: econ

# Average cost | unit cost, cost per unit, average total cost
Average cost is the total cost divided by the units, so it contains a share of the fixed costs and falls with volume.
e: Fixed costs ₹1,000 and ₹10 per unit: 100 units cost ₹20 each, 200 units ₹15 each.
x: Don’t use it for one more order. Use the marginal cost.
>: Marginal cost, Economies of scale, Fixed costs

# Total cost of ownership | tco, lifetime cost, life cycle cost
Total cost of ownership is everything a thing costs over its life: buying, running, repairing and getting rid of it.
e: An electric bus costs more to buy than a diesel bus, but its energy and service are cheaper. After enough kilometres it wins.
u: Use it for sourcing, for buy-or-lease and for the value of a product to a business customer.
>: Capex vs opex, Economic value to the customer, Strategic sourcing

# Cost allocation | allocated costs, allocating overheads, allocation of fixed costs, shared costs
Cost allocation spreads shared costs over products or departments with a key, like hours, floor space or revenue.
u: A “loss-making” product may only carry too much of the overhead. Check what would really disappear if you dropped it.
>: Activity-based costing, Direct and indirect costs, Overheads

# Activity-based costing | abc costing, activity based costing
Activity-based costing gives each product the overhead it really causes, by counting activities such as orders, set-ups or service calls.
e: Two products sell equally well. One needs 5 set-ups a month, the other 95. The second should carry 95% of the set-up costs.
u: It often shows that small, special orders lose money.
>: Cost allocation, Cost to serve

# Transfer pricing | transfer price, internal price
A transfer price is what one part of a company charges another for goods or services.
u: Set too high or too low, it makes one unit look good and the other bad. Across borders it also moves profits between tax systems, so authorities look at it closely.
>: Cost allocation, Vertical integration

# Enterprise value | ev, enterprise value vs equity value, equity value, firm value, market capitalisation, market cap
Enterprise value is the price of the whole business, whoever financed it. Equity value is the owners’ part.
f: Enterprise value = equity value + debt − cash
e: Shares worth ₹800 crore, debt ₹300 crore, cash ₹100 crore: the enterprise value is ₹1,000 crore.
x: In car cases, EV means electric vehicle.
>: EV/EBITDA multiple, Valuation, Leverage
@: valuation

# EV/EBITDA multiple | ev to ebitda, ebitda multiple, multiple, multiples, valuation multiple, exit multiple
The EV/EBITDA multiple says how many years of EBITDA a buyer pays for the business.
f: Enterprise value = EBITDA × multiple
e: Rivals trade at 8 times EBITDA. A company with ₹50 crore of EBITDA is worth about ₹400 crore.
u: Take the multiple of similar companies, then argue why this one deserves more or less: growth, margin, risk.
>: Comparable companies, Enterprise value, P/E ratio
@: valuation

# P/E ratio | price to earnings, price earnings ratio, pe ratio, pe multiple, earnings multiple
The P/E ratio says how much investors pay for one rupee of yearly profit.
f: P/E = share price ÷ earnings per share
e: A share at ₹300 with earnings of ₹15 has a P/E of 20.
u: A high P/E usually means that investors expect growth.
>: Earnings per share, EV/EBITDA multiple

# Earnings per share | eps, dilution, diluted eps, accretive, dilutive
EPS is the net profit divided by the number of shares. If a company issues new shares, each one gets a smaller slice. That is dilution.
e: ₹20 crore profit and 2 crore shares: ₹10 per share. With 2.5 crore shares it is ₹8.
u: A deal is “accretive” if EPS rises after it, and “dilutive” if it falls.
>: P/E ratio, Mergers and acquisitions

# Valuation | how to value a company, company valuation, value of the target, how much is the company worth, valuation methods, ways to value
There are three common ways to put a price on a company, and a good answer uses two of them.
h: Cash flows: a DCF, or in a case a simple perpetuity
h: Multiples of similar companies, such as EV ÷ EBITDA
h: Prices paid in similar deals, which already include a premium
u: Then compare the value with synergies against the asking price. The highest price worth paying is stand-alone value plus the synergies you can really get.
>: Discounted cash flow, Comparable companies, Synergies
@: valuation

# Valuing a start-up | how to value a startup, how to value a start-up, startup valuation, start-up valuation, pre-money valuation, post-money valuation, pre-money, post-money, pre money, post money
A start-up often has no profit to value, so people use what similar start-ups were worth, usually a multiple of revenue, or they estimate a sale in five to seven years and count back with a high rate.
f: Post-money valuation = pre-money valuation + new money
e: Investors put in ₹10 crore at ₹40 crore pre-money. After that the company is worth ₹50 crore, and they own 10 ÷ 50 = 20%.
u: Then check the story: how big is the market, how fast does it grow, does one customer earn money, how long does the cash last?
>: Valuation, EV/EBITDA multiple, Burn rate, Unit economics

# Burn rate | burn, cash burn, runway, cash runway, months of runway, burning cash, burn multiple, how long will the cash last, how long does the cash last
The burn rate is how much more cash a young company spends each month than it takes in. The runway is how many months the money still lasts.
f: Runway = cash in the bank ÷ net burn per month
e: ₹12 crore in the bank, ₹1 crore a month out: 12 months. Finding new money often takes six of them, so the search starts soon.
u: Ask what the burn buys. If each customer brings back more than they cost, it’s an investment. If not, growing makes it worse.
>: Unit economics, Free cash flow, Valuing a start-up

# Comparable companies | comps, trading comparables, precedent transactions, comparable transactions, transaction multiples, peer multiples
You value a company with the multiples of similar listed companies, or with the prices paid in similar takeovers.
x: “Similar” is the hard part: same business, size, growth and margin. Deal prices are higher, because buyers pay extra for control.
>: EV/EBITDA multiple, Control premium, Valuation
@: valuation

# Control premium | acquisition premium, takeover premium
A control premium is what a buyer pays on top of the market price to be able to run the company.
e: A share trades at ₹100 and the bid is ₹125: a 25% premium.
u: The premium only makes sense if the synergies are worth more than it.
>: Synergies, Mergers and acquisitions, Valuation

# Goodwill | impairment, goodwill impairment, write down
Goodwill is the part of a purchase price that goes beyond the value of the assets: brand, customers, know-how. If the deal disappoints, goodwill is written down.
>: Mergers and acquisitions, Balance sheet

# IPO | initial public offering, going public, listing on the stock exchange
In an IPO a company sells shares to the public for the first time.
u: Reasons are fresh money, an exit for early investors and more visibility. The price is more reporting, costs and pressure from quarter to quarter.
>: Exit strategy, Private equity, Venture capital

# Equity vs debt | debt vs equity, debt or equity financing, how to finance, financing options, sources of funds, raise capital
Debt must be paid back with interest, but the owners keep control. Equity never has to be paid back, but the new owners share the profit and the decisions.
u: Steady cash flows and solid assets speak for debt. Risky, young or fast-growing businesses need equity.
>: Leverage, Cost of debt, Cost of equity

# Dividend | dividends, share buyback, buyback, payout ratio
A dividend is the part of the profit paid out to shareholders. In a buyback the company buys its own shares instead.
u: A company with good projects should invest. Without them, paying out is the honest choice.
>: Earnings per share, Return on equity

# Bond | bonds, corporate bond, bond yield, coupon
A bond is a loan split into small pieces that investors can trade. The coupon is its fixed interest.
x: When market interest rates rise, the price of old bonds falls, because their coupon looks less attractive.
>: Cost of debt, Credit rating, Interest rate

# Credit rating | rating agency, investment grade, creditworthiness, credit score
A credit rating tells lenders how likely it is that a company or a country pays back its debt. The better the rating, the lower the interest. People have a credit score for the same purpose.
>: Cost of debt, Non-performing assets, Underwriting

# Hedging | hedge, forward contract, futures, fuel hedging, options contract
Hedging means fixing a price today to be safe from swings tomorrow. You give up a chance to lose a risk.
e: An airline fixes its fuel price for a year. If oil gets dearer it wins, if oil gets cheaper it pays more than its rivals.
u: A good risk step for clients that depend on a commodity or a foreign currency.
>: Currency risk, Risk management

# Currency risk | exchange rate risk, fx risk, forex risk, foreign exchange risk
Currency risk appears when money comes in one currency and goes out in another.
e: An Indian IT firm earns dollars and pays salaries in rupees. A stronger rupee cuts its margin.
u: Answers: hedge, match costs and revenue in the same currency, or put it in the contract.
>: Hedging, Exchange rate

# Nominal vs real | real vs nominal, real growth, inflation adjusted, nominal growth
Nominal numbers include inflation, real numbers don’t.
f: Real growth ≈ nominal growth − inflation
e: Sales up 8% with 6% inflation: only about 2% more was really sold.
>: Inflation, CAGR

# CAGR | compound annual growth rate, compounded annual growth rate, annual growth rate, average growth rate, how to calculate cagr
CAGR is the steady yearly growth that would take you from the first value to the last.
f: CAGR = (end ÷ start)^(1 ÷ years) − 1
e: From ₹100 crore to ₹200 crore in 6 years: about 12% a year (72 ÷ 6).
u: For small rates, dividing the total growth by the years is close enough. Say that it’s an estimate.
x: Three yearly values are only two years of growth.
>: Rule of 72, Year-on-year growth, Compounding
@: m-growth

# Rule of 72 | doubling time, rule of 70, how long to double
Divide 72 by the growth rate to get the years it takes to double.
e: At 8% a year something doubles in 9 years. Doubling in 6 years means 12% a year.
>: CAGR, Compounding
@: m-mental

# Compounding | compound interest, compound growth, interest on interest
With compounding, each year grows on top of the years before.
f: End value = start × (1 + rate)^years
e: 10% for 3 years is not 30% but 1.1 × 1.1 × 1.1 = 1.331, so 33.1%.
>: CAGR, Rule of 72, Time value of money
@: m-mental

# Year-on-year growth | yoy, year over year, yoy growth, month on month, mom growth
Year-on-year growth compares a period with the same period a year earlier, which takes out the seasons.
f: Growth = new ÷ old − 1
e: ₹115 crore this Diwali quarter against ₹100 crore in the last one: +15%.
>: CAGR, Seasonality

# Percentage points | percentage point, percent vs percentage points, basis points, basis point, bps, pp
A change between two percentages is measured in points. A basis point is a hundredth of a point.
e: A margin that goes from 10% to 12% rises by 2 percentage points (200 basis points), which is 20% more margin.
>: Profit margin, Percentage change
@: m-growth

# Weighted average | weighted mean, blended margin, average margin across products
In a weighted average, big parts count more than small ones.
f: Weighted average = Σ share × value
e: 60% of sales at a 30% margin and 40% at 10%: 18 + 4 = 22%, not 20%.
>: Price volume mix, Product mix
@: m-growth

# Sensitivity analysis | what if analysis, scenario analysis, best case worst case, scenario planning, stress test
A sensitivity analysis changes one assumption at a time to see how much the result depends on it. Scenarios change several together.
e: If the project still pays with 20% fewer customers, the plan is robust. If 5% fewer kills it, that number needs more research.
u: End your maths with it: “This holds as long as the price stays above ₹180.”
>: Risk management, Net present value, Expected value

# Expected value | expected return, probability weighted, expected profit
Expected value is the average result if you could repeat the decision many times.
f: Expected value = Σ probability × outcome
e: A drug has a 20% chance to earn ₹500 crore and costs ₹60 crore: 0.2 × 500 − 60 = +₹40 crore.
u: Good for R&D, bids, lawsuits and oil wells. Then ask whether the client can survive the bad outcome.
>: Decision tree, Sensitivity analysis, Risk management

# Decision tree | decision trees, decision analysis
A decision tree draws choices and chances as branches. You work from the end back to the start and take the branch with the best expected value.
e: Test market for ₹1 crore first? If the test can stop a ₹20 crore mistake that happens one time in four, it saves ₹5 crore on average, so it’s worth it.
>: Expected value, Test market

# Economic value added | eva, economic profit, value creation, shareholder value
A business creates value only if it earns more than its capital costs.
f: EVA = (ROCE − cost of capital) × capital, both after tax
e: 15% return against a 12% cost on ₹200 crore: ₹6 crore of value a year.
x: A company can show an accounting profit and still destroy value.
>: WACC, Return on capital employed

# Cost-benefit analysis | cost benefit analysis, benefits vs costs, cost and benefit, cba
You list everything a decision costs and brings, put numbers on what you can, and compare.
u: Useful for public clients and one-off choices. Name the things that can’t be counted, like safety or reputation, instead of dropping them.
>: Net present value, Opportunity cost, Public sector cases

# Investment decision | investment decisions, investment case, should we invest, invest or not, capital budgeting, project evaluation, feasibility study, feasibility, buy a new machine, replace a machine, new plant, investment framework
An investment is worth it if the extra cash it brings, in today’s money, is more than it costs.
h: Need: what does it solve, and what happens if we do nothing?
h: Money: cost today, extra cash per year, how many years. Then payback and NPV
h: Other ways: rent, repair, a smaller version, a partner
h: Doing it: time, skills, permits, what it disturbs meanwhile
h: Risks: less demand than hoped, higher costs, technology that gets old
u: Ask for the extra cash per year first. Everything else follows from that number.
>: Net present value, Payback period, Sunk cost, Cost-benefit analysis
@: invest

# Price volume mix | pvm, price-volume-mix analysis, pvm analysis, volume mix price, variance analysis
A price, volume and mix split shows why revenue or margin changed: because of the price, the units sold, or the share of cheaper and dearer products.
e: Units and prices are stable, but customers moved from the ₹500 to the ₹300 pack. Revenue falls through mix alone.
u: When “prices and volumes are flat”, say mix next. It is the most common hidden cause.
>: Product mix, Weighted average, Revenue
@: m-growth

# Product mix | sales mix, revenue mix, mix effect, mix change, mix shift
The product mix is how the sales are spread over products with different margins.
e: Phones earn 10%, covers 60%. When fewer customers add a cover, the total margin falls although no single margin did.
>: Price volume mix, Weighted average, Contribution margin
@: m-growth

# Revenue streams | revenue stream, sources of revenue, revenue sources, revenue model, how do they make money, ancillary revenue
Revenue streams are the different ways a business earns money.
e: An airport earns from airlines (landing, parking), passengers (fees), shops (rent, share of sales), car parks and advertising.
u: Name all of them first, then ask for the share of each. New streams often have the best margins, because the customers are already there.
>: Revenue, Business model, Cross-selling
@: opmetrics

# Run rate | annualised, annualized, run-rate revenue
A run rate takes a recent month or quarter and stretches it over a year.
e: ₹5 crore in March is a run rate of ₹60 crore a year.
x: It misleads when the month was special, for example during a festival.
>: Seasonality, Annual recurring revenue

# Salvage value | scrap value, residual value, resale value
Salvage value is what an asset can still be sold for at the end of its use.
u: Add it as a cash inflow in the last year of an NPV. It also matters for “buy or lease”.
>: Depreciation, Net present value

# Money multiple | moic, multiple of money, cash on cash return, multiple on invested capital
The money multiple is how many times an investor gets the money back.
f: Multiple = money out ÷ money in
e: Invest ₹100 crore, sell for ₹250 crore: 2.5 times. Over 5 years that is about 20% a year.
>: Internal rate of return, Private equity, Leveraged buyout
@: valuation

# EMI | equated monthly instalment, loan instalment, monthly instalment
An EMI is a fixed monthly payment that covers interest and a part of the loan. At the start it is mostly interest.
f: EMI = P × r × (1 + r)^n ÷ [(1 + r)^n − 1], with r per month
e: ₹10 lakh at 12% a year for 5 years is about ₹22,200 a month.
u: Offering an EMI widens the market for expensive products such as phones, bikes and courses.
>: Annuity, Buy now pay later

# Budget and variance | budget, budgeting, variance, budget variance, actual vs budget
A budget is the plan in numbers. The variance is the gap between plan and reality, split into price and quantity.
e: Material cost ₹11 lakh instead of ₹10 lakh. Was more used, or was it dearer?
>: Price volume mix, Zero-based budgeting

# Financial health | is the company financially healthy, financial ratios, ratio analysis, key ratios
Check four things, each with one or two ratios: does it earn (margins, ROCE), does it have cash (operating cash flow, current ratio), how much does it owe (debt-to-equity, interest coverage), and does it use its assets well (asset and inventory turnover)?
u: Compare with rivals and over time, and say which one worries you most.
>: Return on capital employed, Current ratio, Leverage
`]);
