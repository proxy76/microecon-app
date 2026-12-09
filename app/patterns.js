// Patterns: short, memorable rules. Every question in data.js links to one of these via `p`.
window.PATTERNS = [
  {
    id: "shift", icon: "↔️", title: "Shift vs. Movement",
    rule: "The good's OWN price changes → movement ALONG the curve. ANYTHING else → the whole curve SHIFTS.",
    hook: "Own price moves you ALONG the line. Everything else moves the LINE.",
    points: [
      "Own price changes → only <b>quantity demanded/supplied</b> changes (movement along the curve)",
      "Any other factor → <b>demand/supply</b> changes (the curve shifts)",
      "Law of demand: P↑ → Qd↓ (inverse). Law of supply: P↑ → Qs↑ (direct)",
      "A demand schedule pairs quantity demanded with <b>the good's own price</b>"
    ],
    trap: "\"A decrease in the price of the good\" is never an increase in demand. It only raises quantity demanded."
  },
  {
    id: "shifters", icon: "🧰", title: "What shifts Demand vs. Supply",
    rule: "Demand shifters: TIPPE. Supply shifters: TINTE. INCOME only shifts demand.",
    hook: "Demand = TIPPE (Tastes, Income, Prices of related goods, Population, Expectations). Supply = TINTE (Technology, Input prices, Number of sellers, Taxes/subsidies, Expectations).",
    points: [
      "Costs down (cheaper inputs, better tech, subsidy) → supply shifts <b>RIGHT</b>",
      "Costs up (oil, wages, raw materials, tax on producers) → supply shifts <b>LEFT</b>",
      "Housing boom, cheaper credit, tastes → <b>demand</b> (not supply)",
      "Supply stops (war, coup, fire) → supply decreases = curve shifts left"
    ],
    trap: "\"All are determinants of supply EXCEPT…\" → the answer is INCOME (a demand shifter)."
  },
  {
    id: "equil", icon: "⚖️", title: "Equilibrium after shifts",
    rule: "D↑: P↑ Q↑ · D↓: P↓ Q↓ · S↑: P↓ Q↑ · S↓: P↑ Q↓. Two shifts: SAME direction → Q certain; OPPOSITE → P certain.",
    hook: "SAME direction → Quantity sure. OPPOSITE directions → Price sure.",
    points: [
      "Equilibrium in a table: the row where <b>Qd = Qs</b>",
      "Shortage (price below equilibrium) → price <b>rises</b>. Surplus → price <b>falls</b>",
      "D↑ and S↓ → price surely ↑, quantity ambiguous",
      "D↑ and S↑ → quantity surely ↑, price ambiguous",
      "Higher equilibrium price with no other info → demand increased (or supply decreased)"
    ],
    trap: "\"A simultaneous increase in D and S always changes the price\" is false. Only quantity is certain."
  },
  {
    id: "related", icon: "🔗", title: "Substitutes & Complements",
    rule: "Substitutes: P_A↑ → D_B↑ (cross elasticity +). Complements: P_A↑ → D_B↓ (cross elasticity −).",
    hook: "SUBstitutes follow the other's price (same way). COMPlements go the opposite way.",
    points: [
      "Complements are <b>used together</b> (steak & potatoes, bikes & helmets)",
      "Substitutes are <b>used instead of</b> each other (cola & lemon soda, CDs & tapes)",
      "Price of A ↑ and sales of B ↓ → <b>complements</b>",
      "A seller raising its price hopes complement prices <b>fall</b> (or substitute prices rise)",
      "<b>Joint products</b> (leather & beef): more X produced automatically means more Y, so P_X↑ is a movement along S_X and S_Y shifts right (P_Y↓)",
      "Substitution effect: switch away from the good whose price rose"
    ],
    trap: "Don't confuse \"sales of B decrease\" (complements) with \"sales of B increase\" (substitutes). Read the direction twice."
  },
  {
    id: "income", icon: "💰", title: "Normal, Inferior & Giffen goods",
    rule: "Normal: income↑ → demand↑ (income elasticity > 0). Inferior: income↑ → demand↓ (income elasticity < 0).",
    hook: "Inferior = what you drop when you get richer (discount bus tickets, subway tokens).",
    points: [
      "Income elasticity 0–1 → normal & <b>income-inelastic</b> (necessity). Above 1 → luxury",
      "Both quantities rise with income (even by different %) → <b>both normal</b>",
      "Recession (income↓) → demand for inferior goods ↑ → <b>P↑ and Q↑</b>",
      "Lottery win → demand for <b>normal</b> goods ↑",
      "Giffen good: price↑ → quantity demanded↑ (poor people + a staple). Every Giffen good is also <b>inferior</b>"
    ],
    trap: "\"Income rises, quantity demanded falls → impossible\" is wrong. That is just an inferior good."
  },
  {
    id: "expect", icon: "🔮", title: "Expectations about the future",
    rule: "Sellers expect HIGHER future price → supply TODAY falls. Sellers expect LOWER future value → supply TODAY rises.",
    hook: "Sellers HOARD when tomorrow looks better and DUMP when tomorrow looks worse.",
    points: [
      "Oil expected pricier next year → firms store oil → supply today ↓",
      "New solar tech in 10 years → oil worth less later → sell now → supply today ↑ → <b>P↓, Q↑</b>",
      "Buyers expect a higher future price → demand today ↑"
    ],
    trap: "Expectations shift the curve (they are not a movement along it)."
  },
  {
    id: "elastDet", icon: "🏃", title: "Elasticity = Escape (determinants)",
    rule: "Elastic = easy to escape (good alternatives). Inelastic = stuck.",
    hook: "ELASTICITY = ESCAPE. Ask: \"Can they easily walk away?\"",
    points: [
      "<b>Elastic demand:</b> many substitutes, long run, luxury, large share of budget, narrow brand (Heineken)",
      "<b>Inelastic demand:</b> few substitutes, short run, necessity (milk, medicine), small budget share, broad category (\"beer in general\")",
      "<b>Elastic supply:</b> easy to produce more at the same cost, imitators (H&M), long run",
      "<b>Inelastic supply:</b> capacity can't change, very short period, inputs can't be increased",
      "Long run is more elastic than short run (time to adjust)",
      "Bigger |elasticity| means better at responding to price"
    ],
    trap: "A necessity being \"needed for survival\" makes demand inelastic. That is not supply inelasticity."
  },
  {
    id: "elastMath", icon: "🧮", title: "Elasticity calculations",
    rule: "E = %ΔQ ÷ %ΔP. To find a price change: %ΔP = %ΔQ ÷ E. To find a quantity change: %ΔQ = E × %ΔP.",
    hook: "Multiply for Quantity, Divide for Price.",
    points: [
      "|E| > 1 elastic · |E| < 1 inelastic · |E| = 1 unit elastic",
      "Gas: cut Q by 5% with E = 0.2 → %ΔP = 5 ÷ 0.2 = <b>25%</b> (needs a minimum price, i.e. a floor)",
      "Toothpaste: E = 0.2, P +30% → Qs +6%. Milk: E = 1.7, P −10% → Q +17% → 117",
      "<b>Perfectly elastic</b> = horizontal: any price rise → quantity demanded = 0",
      "<b>Perfectly inelastic</b> = vertical: buys a fixed quantity (\"10 gallons\")",
      "Fixed spending (\"$10 worth\") → <b>unit elastic</b>",
      "Elasticity measures the responsiveness of quantity demanded to a change in price"
    ],
    trap: "Perfectly elastic does NOT mean \"respond proportionally\" (that's unit elastic)."
  },
  {
    id: "revenue", icon: "📈", title: "Total Revenue test",
    rule: "INelastic: P and TR move IN the same direction. Elastic: P and TR move opposite. Unit: TR doesn't change.",
    hook: "INelastic = IN step with price.",
    points: [
      "TR = P × Q",
      "P↑ and TR↑ → inelastic. P↑ and TR↓ → elastic. P↓ and TR↑ → elastic",
      "You can tell if demand is elastic by watching what <b>total revenue</b> does when price changes",
      "Cutting supply to raise income only works if demand is <b>inelastic</b> (and rival supply is inelastic too)"
    ],
    trap: "Watching whether quantity rises or falls tells you nothing about elasticity. It always moves opposite to price."
  },
  {
    id: "taxInc", icon: "🧾", title: "Taxes, Subsidies & Incidence",
    rule: "The LESS elastic side pays MORE of the tax. Who writes the check doesn't matter.",
    hook: "Elasticity = escape, so whoever can't escape pays.",
    points: [
      "Tax on sellers → supply shifts UP by the tax. Tax on buyers → demand shifts DOWN by the tax",
      "Wedge: price buyers pay − price sellers keep = tax",
      "Buyers' price rises by <b>less than</b> the full tax, so it is split. \"Buyer pays an extra full dollar\" is false",
      "A tax lowers CS and PS, lowers quantity, and creates a deadweight loss",
      "Raise revenue with small DWL → tax goods with <b>small, small</b> (inelastic D and S)",
      "Tax meant to <b>change behaviour</b> (junk food) → works best when D and S are <b>elastic</b>",
      "Labour/payroll tax → employment↓ <b>and</b> take-home wage↓. It discourages work (fewer hours, early retirement, underground economy)",
      "Subsidy = reverse tax. A wage subsidy raises employment (and wages)"
    ],
    trap: "\"Demand is more elastic than supply\" → the SELLERS bear more of the tax."
  },
  {
    id: "controls", icon: "🚧", title: "Price Ceilings & Floors",
    rule: "Ceiling = legal MAX, binding when BELOW equilibrium → SHORTAGE. Floor = legal MIN, binding when ABOVE equilibrium → SURPLUS.",
    hook: "Ceiling can't go UP → Shortage. Floor can't go DOWN → Surplus.",
    points: [
      "Shortage = Qd − Qs at the ceiling price (donuts at $4: 40 − 20 = <b>20</b>)",
      "Ceilings → black markets, queues, lower quality, fewer sellers (rent control, forced 30% insurance cut, anti-gouging laws)",
      "Floors → surplus. Minimum wage hurts <b>unskilled</b> workers",
      "Binding floor imposed → P↑, Qs↑, Qd↓",
      "Repealing a tax on producers → P↓, Qs↑ <b>and</b> Qd↑",
      "Free market fixes a shortage by letting the <b>price rise</b>"
    ],
    trap: "A ceiling ABOVE equilibrium (or a floor BELOW it) does nothing. It is not binding."
  },
  {
    id: "surplus", icon: "🎁", title: "Consumer/Producer Surplus & Efficiency",
    rule: "CS = willingness to pay − price. PS = price − cost. Efficient = max (CS + PS) = free-market equilibrium.",
    hook: "CS: \"I'd have paid more.\" PS: \"I'd have sold for less.\"",
    points: [
      "Athlete would pay $1.50 and pays $0.85 → CS = $0.65",
      "Each point on the demand curve = the highest price a buyer will pay for that unit",
      "Q > equilibrium is inefficient: buyer WTP is <b>positive but less than</b> the seller's cost",
      "Blocked trade loses (buyer value − seller value): $40 − $5 = <b>$35</b>",
      "Horizontal (perfectly elastic) supply → <b>PS = 0</b>",
      "Taxes decrease <b>both</b> CS and PS",
      "Step supply (Ernie): PS = Σ(price − cost of each unit sold)"
    ],
    trap: "An efficient allocation maximizes CS + PS, not CS alone or PS alone."
  },
  {
    id: "costs", icon: "🏭", title: "Cost curves (FC, VC, AC, MC)",
    rule: "Marginal pulls the average: MC < AC → AC falls; MC > AC → AC rises; MC crosses AC at AC's MINIMUM.",
    hook: "Like grades: a score below your average pulls it down.",
    points: [
      "TC = FC + VC. <b>Fixed</b> (don't vary with output): rent, loan interest, security, a signed lease",
      "<b>Variable:</b> wages of shop-floor workers, raw materials",
      "<b>ATC − AVC = AFC</b>",
      "MC ignores fixed costs",
      "MC = £20 > AC = £15 → both are <b>rising</b>",
      "U-shape: increasing returns first, then diminishing returns",
      "TVC rises at a decreasing rate, then at an increasing rate"
    ],
    trap: "ATC − AVC is AVERAGE fixed cost, not total fixed cost."
  },
  {
    id: "compFirm", icon: "🏪", title: "Perfect competition & profit max",
    rule: "Produce where P = MR = MC, but only if P ≥ AVC. Otherwise shut down (Q = 0).",
    hook: "P = MC … unless P < AVC, then shut down.",
    points: [
      "Price taker → firm's demand is <b>perfectly elastic</b> (horizontal). MR = P",
      "From a table: keep producing while <b>MC ≤ P</b>",
      "Profit = TR − TC. Producer surplus = TR − VC",
      "Economic profit for sure when <b>P > ATC</b>",
      "Short-run shutdown when <b>P < AVC</b>",
      "MC curve (above AVC) = the firm's supply curve",
      "Long run: entry/exit pushes P to <b>min ATC</b> (zero economic profit). Entry → market supply ↑",
      "Constant-cost industry, demand ↑: short run P↑ and each firm produces more. Long run P returns"
    ],
    trap: "Handy Hardware: P = MC at 4 lamps, but P ($8) < min AVC ($8.50) → losing less by producing 0."
  },
  {
    id: "oppCost", icon: "🤔", title: "Opportunity cost, margins & incentives",
    rule: "Cost = what you give up (next best alternative, including TIME). Act only if marginal benefit ≥ marginal cost. Ignore sunk costs.",
    hook: "Bygones are bygones. Look forward, at the margin.",
    points: [
      "College OC = tuition + books + forgone earnings (time). Food is <b>not</b> included (you eat anyway)",
      "Star athletes skip college because its <b>opportunity cost</b> is very high",
      "Mike's boat: spend $400 more to raise the sale from $300 to $800 (+$500) → finish repairs",
      "George leaves a bad movie: the $8 ticket is sunk → marginal thinking",
      "Super-size? Compare <b>additional</b> cost with <b>additional</b> benefit",
      "Pitfall: <b>ignoring implicit costs</b>",
      "Incentives: pay for the result you want (prisoners alive on arrival), tax breaks for saving, cash awards"
    ],
    trap: "Money already spent ($500 on the boat, $8 ticket) never changes the right decision."
  },
  {
    id: "ppf", icon: "📐", title: "PPF & Trade",
    rule: "ON the PPF = efficient. INSIDE = inefficient/unemployed (could produce more). OUTSIDE = unattainable. Only more resources or tech shift it OUT.",
    hook: "Idle workers back at work → move TO the curve, not shift it.",
    points: [
      "Inside point → unemployed resources + inefficiency + could produce more → <b>all of the above</b>",
      "Shifts OUT: more labour, more capital, technological advance",
      "Shifts IN: loss of skills or resources",
      "Downward sloping because resources are limited (trade-off). Bowed out because resources are specialized",
      "PPF = maximum possible combined output of two goods",
      "Import goods where <b>other</b> nations have a <b>comparative</b> advantage. Trade lets countries produce more efficiently"
    ],
    trap: "\"Fully utilizing unemployed resources\" does NOT shift the PPF."
  },
  {
    id: "govt", icon: "🏛️", title: "Market failure, externalities & government",
    rule: "Market failure = market alone doesn't allocate efficiently (externalities, market power). Negative externality → TAX it.",
    hook: "Externality = a bystander is affected (hurt or helped) for free.",
    points: [
      "Positive externality: a neighbour gets free shade from your tree",
      "Smoking bans aim to reduce <b>externalities</b>",
      "Government intervenes for <b>efficiency</b> and <b>equity</b>",
      "Invisible hand: self-interest <b>can</b> lead to social benefit (not \"always\")",
      "<b>Benefits principle:</b> you use it → you pay. <b>Ability to pay:</b> higher income → more tax",
      "Short run (Phillips curve): falling inflation ↔ rising unemployment"
    ],
    trap: "Externality ≠ just doing something nice. A paid concert or your own house has no externality."
  },
  {
    id: "defs", icon: "📘", title: "Core definitions",
    rule: "Economics exists because of SCARCITY. Micro = individual households & firms. Macro = the whole economy (inflation, unemployment).",
    hook: "Micro looks at the trees. Macro looks at the forest.",
    points: [
      "Scarcity = limited resources relative to wants → output is necessarily limited",
      "Efficiency = maximum output without waste",
      "Market = the <b>process</b> by which prices adjust to allocate resources",
      "\"Who sets the price? Everyone\" = each participant pushes S or D a little",
      "Models capture the essential elements of a situation",
      "Derived demand (hiring because of orders), rationing by price, transaction costs (search, permits, interviews)",
      "Budget: max units = money ÷ price ($5 ÷ $0.50 = 10)"
    ],
    trap: "\"Aggregate level, unemployment, inflation\" = MACRO, never micro."
  },
  {
    id: "gapfill", icon: "🧩", title: "Gap-fill paragraphs (memorize!)",
    rule: "Two paragraphs show up in almost every test. Learn the word order.",
    hook: "Paragraph 1 key: 9-3-5-1-8-4-2-6-7. Paragraph 2 key: 6-1-4-2-3-5.",
    points: [
      "<b>P1:</b> MC = change in <b>total</b> cost · AC = cost <b>per unit</b> · MC first <b>falls</b> (increasing returns), then <b>rises</b> (diminishing returns) · AC first <b>falls</b>, then <b>rises</b> · <b>Increasing returns</b> followed by <b>diminishing returns</b> → <b>U</b>-shaped",
      "<b>P2:</b> pattern of <b>marginal</b> cost determines the <b>average</b> cost · MC < AC → AC <b>falling</b> · MC > AC → AC <b>rising</b> · they intersect at the <b>minimum</b> point of the <b>average</b> cost curve"
    ],
    trap: "The 'fall' and 'rise' words appear twice. MC and AC both FALL first, then RISE."
  }
];
