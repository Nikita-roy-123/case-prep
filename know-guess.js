// What “Ask a doubt” knows about guesstimates, useful figures, maths and charts. know.js explains the format.
(window.CK_KNOW ||= []).push(['Guesstimates and maths', String.raw`
# Guesstimate | guesstimates, guestimate, guess estimate, guesstimation, what is a guesstimate, how to approach a guesstimate, how to solve a guesstimate, guesstimate method, guesstimate framework, estimation case, estimation question, market sizing question, how to do market sizing, fermi problem
A guesstimate is an estimate you build from sensible assumptions, step by step. They look at your way, not at the exact number.
h: Clarify: units or money, which place, which year, what counts?
h: Choose a way: from the people down, or from one shop up
h: Write the formula before any number
h: Fill in round numbers and say where they come from
h: Calculate, then check with common sense or a second way
u: End with the number, a range, and the assumption that moves it most.
>: Top-down and bottom-up, Assumptions, Sanity check
@: g-method

# Top-down and bottom-up | top down approach, bottom up approach, top-down approach, bottom-up approach, top down vs bottom up, top down, bottom up, topdown, bottomup
Top-down starts with everybody and filters: population, then city, then age, then users. Bottom-up starts with one unit, such as one shop or one bus, and multiplies.
e: Coffee sold in a city. Top-down: people × share who drink coffee out × cups a week. Bottom-up: cafés × cups per café.
u: Choose the one where you know the numbers better, and use the other as a check.
x: The names are used in slightly different ways. Explaining your steps matters more than the label.
>: Demand side and supply side, Guesstimate, Sanity check
@: g-approach

# Demand side and supply side | demand side approach, supply side approach, demand side vs supply side, supply side, demand side
The demand side counts who wants it: people × use. The supply side counts what is there to serve them: outlets × capacity × how full they are.
e: Petrol pumps in a city. Demand: litres the vehicles need ÷ litres one pump sells. Supply: length of the main roads ÷ distance between two pumps.
u: If capacity is short, as at a toll plaza or an airport at rush hour, the supply side gives the better answer.
>: Top-down and bottom-up, Capacity approach
@: g-approach

# Capacity approach | capacity based guesstimate, bottleneck approach, capacity method, supply capacity guesstimate, revenue of a shop, revenue of a restaurant, revenue of a cafe
You ask how much the place can handle and how full it is during the day.
f: Output = units × output per hour × hours × how full
e: Café with 40 seats, one hour per guest. 5 busy hours at 80% are 160 guests, 9 quiet hours at 30% are 108. That’s about 270 guests a day, or ₹67,500 at ₹250 each.
u: Good for restaurants, cinemas, airports, metros, clinics and toll plazas. Always split busy and quiet hours.
>: Peak and off-peak, Capacity, Demand side and supply side
@: g-ex2

# Assumptions | assumption, how to make assumptions, good assumptions, which assumptions, justify assumptions, how to assume numbers
A good assumption is round, has a reason, and is said aloud.
e: “I’ll take half of the city households as owning a car. In my street it’s more, in poorer areas far less.”
u: Anchor it on something you know: your family, your building, your town. Then ask whether that’s typical.
x: Five assumptions with reasons beat fifteen without.
>: Proxy, Rounding, Guesstimate
@: g-method

# Proxy | proxies, comparable, use a proxy, analogy, reference point
A proxy is something you know that behaves like the thing you’re looking for.
e: No idea how many people would buy an electric scooter? Start with how many buy a scooter at all, and take a share.
>: Assumptions, Sanity check

# Segments in a guesstimate | segmentation in guesstimates, how to segment population, filters, population filters, income segmentation, age segmentation, how to segment in a guesstimate
Split only where the behaviour differs. Usual filters are city and village, income, age, gender, and how often people use it.
u: Two or three filters are enough. If two groups behave the same, put them together.
e: Shampoo: city and village matter, gender matters, but ten age groups only make the maths longer.
>: Customer segmentation, Assumptions, Household or individual
@: g-approach

# Household or individual | household vs individual, individual or household, when to use households
Things a family shares are counted per household: fridge, TV, newspaper, gas. Things a person uses are counted per head: phone, toothbrush, shoes.
x: Don’t mix them in one formula, or you count people twice.
>: Segments in a guesstimate, Households in India
@: g-approach

# Replacement demand | replacement cycle, replacement rate, replacement market, durable goods demand, sales of durables, installed base
For things that last, most sales replace old ones.
f: Yearly sales = number in use ÷ years they last + first-time buyers
e: 12 crore fridges that last 12 years: 1 crore a year, plus new buyers.
u: The number people always forget is the first part. In rich markets it’s nearly everything.
>: Market size, Market penetration, Household or individual
@: metrics

# Range of an estimate | range, confidence interval, how accurate should a guesstimate be, how exact, acceptable error, how close should i be
The right order of magnitude is what counts. Within a factor of two you’re usually fine.
u: Give a range and name the biggest unknown: “About ₹900 crore, between 700 and 1,200, depending on how often people replace it.”
>: Sanity check, Sensitivity analysis, Assumptions
@: g-checks

# Guesstimate mistakes | common mistakes in guesstimates, guesstimate errors, mistakes in market sizing
h: Not asking whether units or money are wanted
h: Calculating before the formula stands
h: Mixing up day, month and year
h: Counting households and people together
h: Forgetting shops, offices and other buyers who aren’t people at home
h: No check at the end
Nearly all of them happen in the first and the last minute.
>: Guesstimate, Sanity check
@: g-checks

# Types of guesstimates | guesstimate types, families of guesstimates, kinds of guesstimates, guesstimate examples, guesstimate practice, examples of guesstimates
h: Used up daily (tea, shampoo): users × how often × how much
h: Lasting things (fridges, cars): number in use ÷ life + new buyers
h: Places (café, airport, toll): capacity × how full × price
h: Counting things (petrol pumps, schools): people or area ÷ how many one serves
h: Digital (messages, videos): users × how often × how long
Five patterns cover nearly every question.
u: Name the pattern to yourself first. Then the formula nearly writes itself. You can ask me, for example, “How many bicycles are sold in India?”
>: Guesstimate, Capacity approach, Replacement demand
@: g-patterns

# Population of India | india population, how many people live in india, indian population, population
About 146 crore (1.46 billion). In guesstimates everybody calculates with 140 crore.
h: City and village about 35 to 65
h: About 30 crore households with 4 to 5 people
h: Roughly half are under 28 or 30
>: Households in India, Urban and rural split, Age groups in India
@: g-data

# World population | population of the world, how many people in the world, global population, population of usa, us population, population of america, population of uk, population of china, population of europe, population of countries
The world has a bit over 8 billion people.
h: India about 1.46 billion, China 1.4 billion
h: European Union 450 million, USA 340 million
h: Indonesia 285 million, Brazil 210 million
h: Japan 125 million, Germany 84 million, United Kingdom 69 million
u: Useful to know as well: a US household has about 2.5 people, so about 130 million households.
>: Population of India, Useful conversions

# Households in India | households, how many households, number of households, number of households in india, how many households in india, household size, average household size, family size
About 30 crore households, with 4 people in cities and up to 5 in villages.
f: 140 crore ÷ 4.5 ≈ 30 crore
u: A city with 1 crore people has about 25 lakh households.
>: Population of India, Household or individual
@: g-data

# Urban and rural split | urban rural split, urban population, rural population, urban vs rural, how many people live in cities, urbanisation, urbanization
About 35% live in cities and 65% in villages: 49 and 91 crore of 140.
u: Books use anything from 30:70 to 40:60. Say which you take. City people usually buy more, more often, and dearer.
>: Population of India, Rural marketing
@: g-data

# Age groups in India | age distribution, age split, age groups, population by age, median age, demographics of india
For guesstimates, casebooks use about: 0 to 14 years 30%, 15 to 24 20%, 25 to 34 15%, 35 to 44 15%, 45 to 54 10%, older 10%.
u: One year of birth is about 2.3 crore people. That helps with everything tied to one age: school starters, weddings, first jobs.
x: India is getting older, so the youngest group is smaller today than in this rule of thumb. For an estimate that’s fine.
>: Population of India, Births and deaths
@: g-data

# Income groups in India | income distribution, income split, income segments, household income in india, middle class, how many rich people in india, per capita income
A simple split is 20% low, 60% middle and 20% upper. The finer one in the casebooks: 3% of the households earn over ₹20 lakh a year, 7% earn 10 to 20, 15% earn 5 to 10, 45% earn 1.5 to 5, and 30% less.
u: On average, India earns about ₹2 to 2.5 lakh per person and year. Compare your result with that.
>: Segments in a guesstimate, GDP
@: g-data

# Births and deaths | number of births in india, births per year, birth rate, life expectancy, deaths per year, mortality
India has about 2.3 crore births and 1 crore deaths a year. People live about 70 years on average.
f: People per year of age ≈ population ÷ life expectancy = 140 ÷ 70 = 2 crore
>: Age groups in India, Weddings per year
@: g-data

# Big Indian cities | population of mumbai, population of delhi, population of bangalore, population of bengaluru, population of kolkata, population of chennai, population of hyderabad, population of pune, city population, size of cities, biggest cities in india
Round numbers for calculating: Mumbai 2 crore, Delhi 2 to 3 crore, Kolkata 1.4 crore, Bengaluru 1.2 crore, Chennai and Hyderabad about 1 crore, Pune and Ahmedabad 70 to 80 lakh, Jaipur and Lucknow 30 to 40 lakh.
u: Ask whether the city itself or the whole region is meant. The difference can be a factor of two.
>: Population of India, Urban and rural split
@: g-data

# Phones and internet in India | internet users in india, smartphone users in india, how many smartphones in india, mobile users, number of smartphone users, internet penetration, smartphone penetration
Around 60% of the people use the internet and nearly half have a smartphone: 80 to 90 and 65 to 70 crore.
u: The filter for every app question: people → smartphone → would use such an app → really active.
>: Market penetration, Guesstimate: smartphones
@: g-data

# Vehicles in India | cars in india, number of cars in india, how many cars in india, car penetration, two wheelers in india, car ownership, vehicles per household
About 30 cars per 1,000 people, so about 4 crore cars. About half of the households have a two-wheeler, only about one in twelve has a car.
u: In a big city, take more: one car for every four or five households.
>: Guesstimate: cars, Households in India
@: g-data

# Useful conversions | lakh crore million billion, lakh to million, crore to million, convert crore to million, convert lakhs, million to crore, billion to crore, 1 crore in million, how many zeros in a crore, units, indian number system, dollar to rupee, usd to inr
h: 1 lakh = 1,00,000 = 0.1 million
h: 1 crore = 100 lakh = 10 million
h: 100 crore = 1 billion, 1 lakh crore = 1 trillion
h: 1 million = 10 lakh, 1 billion = 100 crore
Learn these four lines and you’ll never lose a zero.
u: For dollars, ₹85 to ₹90 is a fair round number. Rates move, so use the one the interviewer gives you.
>: Powers of ten, Rounding
@: g-data

# Time in numbers | hours in a year, working days in a year, days in a year, weeks in a year, how many working days, seconds in a day, minutes in a year
365 days, 52 weeks, about 250 working days (300 for shops and factories with a six-day week), 8,760 hours, 86,400 seconds in a day.
u: Say whether you count 250, 300 or 365 days. That alone changes a result by half.
>: Useful conversions, Rounding
@: g-data

# Guesstimate: cups of tea | tea in delhi, cups of tea, tea consumption, chai, how many cups of tea are consumed
Tea is used up daily, so: people × share who drink it × cups a day.
h: Delhi: about 2 crore people
h: 75% drink tea: 1.5 crore
h: Two cups a day each
f: 1.5 crore × 2 = 3 crore cups a day
u: Check: 1.5 cups for every resident, babies included. Plausible. Offices and tea stalls are already in there, because you counted cups per person.
>: Guesstimate, Types of guesstimates

# Guesstimate: smartphones | smartphones sold in india, how many smartphones are sold, mobile phones sold per year, number of phones sold, phone market
Phones last, so: phones in use ÷ years they’re kept + first-time buyers.
h: 140 crore people, nearly half with a smartphone: 65 crore
h: Kept for about 5 years: 13 crore replaced a year
h: New users: about 2 crore a year
f: 13 + 2 = 15 crore a year
u: Then money, if asked: 15 crore × ₹15,000 = ₹2.25 lakh crore.
>: Replacement demand, Phones and internet in India

# Guesstimate: fridges | refrigerators sold in india, how many refrigerators, fridge market, how many fridges, washing machines sold, air conditioners sold, tvs sold
Fridges belong to a household, so: households × share with a fridge ÷ life + new buyers.
h: 30 crore households, about 40% have one: 12 crore
h: They last 12 years: 1 crore replaced a year
h: Two in a hundred households buy their first one: 60 lakh
f: 1 crore + 0.6 crore = 1.6 crore a year
u: The same formula works for washing machines, TVs and ACs. Change the share and the life.
>: Replacement demand, Household or individual

# Guesstimate: cars | cars sold in india, how many cars are sold, car market size, number of cars sold per year, car sales in india, tyres sold, how many tyres are sold
Cars last long, so: cars in use ÷ life + first-time buyers.
h: About 4.2 crore cars in use (30 per 1,000 people)
h: Kept for about 14 years in all: 30 lakh replaced a year
h: First-time buyers: about 12 lakh
f: 30 + 12 = 42 lakh a year
u: For tyres: 4.2 crore cars × 4 tyres ÷ 4 years = 4.2 crore a year, plus five for every new car.
>: Vehicles in India, Replacement demand

# Guesstimate: petrol pumps | petrol pumps in delhi, how many petrol pumps, number of petrol pumps, gas stations, how many gas stations, fuel stations, petrol sold per day, revenue of a petrol pump, fuel consumption
Litres the vehicles need ÷ litres one pump sells.
h: City with 1 crore people: 25 lakh households
h: 20 lakh two-wheelers × 0.4 litres a day = 8 lakh litres
h: 6 lakh cars × 1.5 litres a day = 9 lakh litres
h: One pump sells about 8,000 litres a day
f: 17 lakh ÷ 8,000 ≈ 210 pumps
u: Then add taxis, buses and trucks, or check with the road length. One pump: 8,000 litres × ₹100 = ₹8 lakh a day.
>: Demand side and supply side, Vehicles in India

# Guesstimate: flights at an airport | flights from mumbai airport, number of flights per day, how many flights, airport capacity, planes in the air, flights per day at an airport
The runway is the bottleneck, so take the supply side.
h: One busy runway: a landing or take-off every 90 seconds, so 40 an hour
h: 18 busy hours: 720
h: 6 night hours at 15: 90
f: About 800 landings and take-offs a day
u: Passengers: 800 × 180 seats × 85% ≈ 1.2 lakh a day.
>: Capacity approach, Bottleneck, Airport industry

# Guesstimate: café revenue | revenue of a coffee shop, daily revenue of a cafe, starbucks revenue, revenue of a restaurant per day, coffee shop revenue, restaurant revenue, daily sales of a restaurant, revenue of a mcdonalds, revenue of a starbucks, revenue of starbucks, sales of a starbucks, sales of a cafe, how much does a cafe earn
Seats and time set the limit, so count guests by busy and quiet hours.
h: 40 seats, one hour each. 5 busy hours at 80%: 160 guests
h: 9 quiet hours at 30%: 108 guests
h: To go: about half as many again: 130
f: 400 guests × ₹250 = ₹1 lakh a day
u: Check: ₹3.65 crore a year. Rent, staff and beans have to fit into that.
>: Capacity approach, Peak and off-peak, Restaurant industry

# Guesstimate: hair salons | number of barbers, barbers in a city, how many salons, haircuts per day, number of hairdressers, how many barbers are there in mumbai, piano tuners, how many piano tuners in chicago
Work that has to be done ÷ work one person can do. The classic question about piano tuners works the same way.
h: City with 1 crore people, 50 lakh of them men
h: A haircut every 30 days: 1.7 lakh a day
h: One barber does about 10 a day
f: 1.7 lakh ÷ 10 = 17,000 barbers, or about 6,000 shops with three chairs
>: Demand side and supply side, Guesstimate

# Guesstimate: school teachers | number of teachers in india, how many teachers, teachers in india, number of schools, how many schools, number of doctors
Pupils ÷ pupils per teacher.
h: Children aged 6 to 17: 12 years × about 2.3 crore = 28 crore
h: About 90% go to school: 25 crore
h: One teacher for 26 pupils
f: 25 crore ÷ 26 ≈ 96 lakh teachers
u: With 6 or 7 teachers per school that’s about 15 lakh schools.
>: Births and deaths, Demand side and supply side

# Weddings per year | number of weddings in india, indian weddings per year, how many weddings, marriages per year, guesstimate: weddings
Each year, about 2.3 crore people reach the usual age for marrying. If 90% marry and a wedding needs two: 2.3 × 0.9 ÷ 2 ≈ 1 crore weddings.
u: In money: 1 crore weddings × ₹5 lakh on average = ₹5 lakh crore.
>: Births and deaths, Types of guesstimates
@: g-patterns

# Guesstimate: diapers | diapers sold in india, how many diapers, baby products, baby food market, nappies
Babies who wear them × diapers a day.
h: 2.3 crore births a year × 2 years of age = 4.6 crore babies
h: About 25% use bought diapers: 1.15 crore
h: 2.5 a day
f: 1.15 crore × 2.5 = 2.9 crore a day, about 1,050 crore a year
>: Births and deaths, Types of guesstimates

# Guesstimate: balls in a bus | golf balls, tennis balls, ping pong ball, balls in a school bus, balls in a plane, balls fit, tennis balls in a bus, golf balls in a bus, how many balls fit, golf balls in a plane, ping pong balls, how many tennis balls fit, volume guesstimate
Free space ÷ space per ball.
h: Bus inside: 12 × 2.5 × 2.2 metres = 66 cubic metres
h: Minus a quarter for seats: 50 cubic metres
h: A golf ball is 4.3 cm wide. With the gaps it takes about 65 cubic centimetres
f: 50,000,000 ÷ 65 ≈ 7.7 lakh golf balls
u: The same way works for anything that has to fit into something: free space ÷ space per piece. A tennis ball is 6.7 cm wide and needs about 3.8 times the space, so 2 lakh. A normal short-haul plane has about three times the space of the bus.
>: Rounding, Guesstimate

# Guesstimate: messages per day | whatsapp messages per day, messages sent per day, how many emails, youtube videos watched, zoom users, number of whatsapp messages, digital guesstimate
Users × how often they do it.
h: 50 crore active users in India
h: 40 messages a day each, a mix of a few heavy and many light users
f: 50 crore × 40 = 2,000 crore messages a day
u: For ads: users × minutes a day × ads per minute × price per ad.
>: Phones and internet in India, Types of guesstimates

# Guesstimate: pizzas | pizzas sold in mumbai, how many pizzas, pizza market, burgers sold per day, number of pizzas, pizzas sold per day
People who like and can pay for it × how often ÷ people per pizza.
h: Mumbai: 2 crore people, 20% eat pizza now and then: 40 lakh
h: Every 20 days: 2 lakh people a day
h: Two share one
f: 1 lakh pizzas a day
u: Check from the other side: 1,000 outlets × 100 pizzas.
>: Demand side and supply side, Restaurant industry

# Rounding | round numbers, how to round, rounding numbers, can i round, approximations, approximation
Round so that you can calculate in your head, and say so. Round one number up and the other down, and the errors mostly cancel.
e: 48 × 21: take 50 × 20 = 1,000. Exact is 1,008.
x: Don’t round away the difference you’re looking for. If two options are 5% apart, calculate exactly.
>: Case maths, Useful conversions
@: m-mental

# Percentage change | percent change, percentage increase, percentage decrease, growth rate, how to calculate growth, how to calculate percentage change, increase in percent
f: Change = (new − old) ÷ old
e: From 80 to 100 is +25%. From 100 back to 80 is −20%.
You always divide by the old value, so ups and downs don’t cancel.
>: Percentage points, CAGR, Percentages
@: m-growth

# Percentages | percentage, how to calculate percentages, percent of a number, percent calculation, calculate percent quickly
Find 10% or 1% first and build from there.
e: 18% of 450: 10% is 45, 8% is 36, so 81.
u: You can also turn it round: 8% of 50 is 50% of 8, so 4.
>: Percentage change, Fractions
@: m-mental

# Multiplying fast | mental multiplication, how to multiply quickly, multiplication tricks, multiply large numbers, fast multiplication
Split one number, or go via a round one.
e: 23 × 14 = 23 × 10 + 23 × 4 = 230 + 92 = 322. 49 × 21 = 50 × 21 − 21 = 1,029.
h: × 5 is × 10 ÷ 2
h: × 25 is × 100 ÷ 4
h: × 15 is × 10 plus half of that
>: Dividing fast, Powers of ten
@: m-mental

# Dividing fast | mental division, how to divide quickly, division tricks, long division, divide large numbers
Make both numbers smaller by the same factor, until it’s easy.
e: 4,500 ÷ 180 = 450 ÷ 18 = 50 ÷ 2 = 25.
h: ÷ 5 is × 2 ÷ 10
h: ÷ 25 is × 4 ÷ 100
h: Not even? Take the next easy number and correct: 1,000 ÷ 48 is a bit more than 1,000 ÷ 50 = 20, so about 21
>: Multiplying fast, Fractions
@: m-mental

# Fractions | fractions to percentages, common fractions, fractions to know, 1/7, 1/6, one seventh
h: 1/3 = 33.3%, 1/4 = 25%, 1/5 = 20%
h: 1/6 = 16.7%, 1/7 = 14.3%, 1/8 = 12.5%
h: 1/9 = 11.1%, 1/11 = 9.1%, 1/12 = 8.3%
Knowing these by heart saves the most time of all maths tricks.
e: 14.3% of 350 is a seventh of 350, so 50.
>: Percentages, Dividing fast
@: m-mental

# Powers of ten | zeros, counting zeros, large numbers, big numbers, how to handle zeros, zeroes, scientific notation, how to multiply big numbers
Take the zeros away, calculate, and put them back.
e: 3,000 × 40,000: 3 × 4 = 12, and 3 + 4 = 7 zeros, so 12,00,00,000, which is 12 crore or 120 million.
u: Thousand × lakh = 10 crore. Lakh × lakh = 1,000 crore. Say the unit before you write the number.
>: Useful conversions, Multiplying fast
@: m-mental

# Average and median | mean, median, average, mode, mean vs median, average vs median, mean median mode, median vs average
The average is the sum divided by the count, the median is the one in the middle, the mode is the most frequent.
e: Incomes of 2, 3, 3, 4 and 38 lakh: average 10, median 3, mode 3.
u: When a few very large values are in there, as with incomes or orders, the median tells you more. An average can hide two very different groups.
>: Weighted average, Standard deviation

# Standard deviation | variance in statistics, volatility, normal distribution, bell curve, outlier, outliers
It shows how far the values lie from their average. In a normal, bell-shaped distribution about 68% lie within one standard deviation and 95% within two.
e: Two suppliers deliver in 5 days on average. One needs 4 to 6 days, the other 1 to 12. Same average, but you’d want the first one.
>: Average and median, Expected value

# Probability | chance, probabilities, likelihood, odds, combined probability
Two things that must both happen: multiply. At least one of them: 1 minus the chance that neither happens.
e: Two machines, each running 90% of the time: both run 81%, at least one runs 99%.
>: Expected value, Decision tree

# Correlation vs causation | correlation, causation, correlation and causation, correlated
Two things can move together without one causing the other.
e: Ice cream sales and drownings both rise in summer. The heat is behind both.
u: When a chart shows two lines rising together, say: “They move together. To know whether one drives the other, I’d run a test or compare similar regions.”
>: A/B testing, Regression

# Regression | regression analysis, linear regression, r squared, r2, trend line
A regression draws the line that fits the data best and tells you how much one thing changes when another one does. R² says how much of the ups and downs the line explains, from 0 to 1.
x: Within the data it’s a good guide. Far outside of it, it’s a guess.
>: Correlation vs causation, Demand forecasting

# Sample size | sample, sampling, survey size, statistical significance, significant, representative sample, bias
A few hundred well-chosen people tell you more than thousands of the wrong ones.
u: Ask who was asked and who is missing. Asking only today’s customers says nothing about why others don’t buy.
>: Market research, A/B testing

# Index numbers | index, indexed, base year, base 100, indexed to 100
An index sets one value to 100, so that you can compare growth of things of different size.
e: Our sales went from 100 to 120, the market from 100 to 150. We grew, but we lost share.
x: It says nothing about who is bigger.
>: Percentage change, Market share

# Ratios | ratio, proportion, proportions, rule of three, share of total
If 3 workers paint 12 rooms, 5 workers paint 20: 12 ÷ 3 × 5. Go via one unit, and you can’t mix it up.
u: Turn a ratio into shares by adding the parts: 35 to 65 are 35% and 65%, 2 to 3 are 40% and 60%.
>: Percentages, Fractions

# Speed and distance | speed distance time, distance and time, average speed, trips per day, how many trips
How often a vehicle can go in a day depends on the length of the way, the speed and the breaks.
f: Time = distance ÷ speed
e: A bus on a 20 km route at 20 km/h needs an hour each way. With breaks it makes about 6 round trips in a 14-hour day.
u: You need this for fleets: vehicles needed = round-trip time ÷ time between two departures.
>: Capacity, Turnaround time

# Chart types | types of charts, which chart to use, bar chart, line chart, pie chart, stacked bar chart, bar graph, histogram, choose a chart
Each chart answers one kind of question.
h: Bars: who is bigger?
h: Lines: how does it change over time?
h: Pie or stacked bar: what are the shares?
h: Waterfall: how do we get from A to B?
h: Scatter or bubbles: do two things go together?
h: Marimekko: shares within markets of different size
>: Exhibits, Waterfall chart, Marimekko chart
@: m-charts

# Waterfall chart | waterfall, bridge chart, profit bridge, bridge
A waterfall shows how one total turns into another: a start bar, steps up and down, an end bar.
e: Profit 100, price −20, volume +5, material −15, savings +8: profit 78.
u: Go to the biggest step at once. Here it’s the price.
>: Chart types, Price waterfall, Exhibits
@: m-charts

# Marimekko chart | marimekko, mekko, mosaic chart, market map
In a Marimekko chart the width of a column shows how big a market is, and the height of the parts shows the shares in it. So the area is the size of the business.
u: Look for wide columns where the client has only a thin slice. That’s where the room to grow is.
>: Chart types, Market share
@: m-charts

# Scatter plot | scatter, bubble chart, bubble graph, scatterplot, scatter chart
Each dot is one shop, country or customer, placed by two numbers. In a bubble chart the size of the dot adds a third.
u: First look for a pattern, then for the dots that don’t follow it. The odd ones are the interesting ones.
>: Correlation vs causation, Chart types, Exhibits
@: m-charts

# Data table | table with numbers, reading a table, table, data overload, too much data, lots of data, data heavy case, data-heavy cases
Don’t read it cell by cell. Ask which column answers the question, and work out the missing one: a share, a cost per unit, a growth rate.
e: Given shops and sales per region, calculate sales per shop. That’s often the whole point of the table.
>: Exhibits, So what
@: m-charts
`]);
// Things people ask guesstimates about. know.js puts the numbers together, step by step, for the place in the question.
// Three numbers with a slash between them are for India as a whole, a big city and a rich country; two are for India and a rich country.
// p: a person has it, h: a household has it. name|other names; kind; percent who do; how many each; years one lasts; price in ₹ (after a slash in $); who does; why it’s replaced
// u: a person uses it up, k: a household uses it up. …; times a week, or times a month for k; 0; price; who does; more about how often
// o: people come to it. …; how many it serves in a day; visits a person makes in a year; 0; who comes; what one of them is called
window.CK_ITEMS = String.raw`
umbrellas|umbrella|raincoats;p;45/60/60;1;2.5/4;300;own one;lost, or blown inside out
smartphones|phones|mobile phones|mobiles|cell phones|handsets|iphones;p;48/72/88;1;4.5/3.5;15000;own one;broken, slow or out of fashion
laptops|computers|pcs|notebook computers;p;6/25/65;1;5;45000;own one;too slow or broken
tablets|ipads;h;7/22/55;1;5;25000;have one;too slow or broken
smartwatches|smart watches|fitness bands;p;5/14/30;1;3;3000;wear one;battery worn out
watches|wrist watches|wristwatches;p;15/30/40;1;4;1500;wear one;broken, or a present
earphones|headphones|earbuds|earpods|headsets;p;30/55/85;1;2;800;use them;lost or broken
phone chargers|chargers;p;48/72/88;1;3;500;have a smartphone;cable worn out
power banks|power bank;p;8/20/30;1;3;1200;own one;battery worn out
phone covers|phone cases|mobile covers;p;38/60/75;1;1.2;200;use one;worn out, or a new phone
screen protectors|screen guards;p;30/50/50;1;1;150;use one;scratched or cracked
pairs of glasses|glasses|spectacles|eyeglasses|specs;p;22/35/60;1;2.5;1500;need them;eyes change, or they break
sunglasses|pairs of sunglasses;p;12/28/70;1;2;600;own a pair;lost or broken
hearing aids|hearing aid;p;.2/.4/3;1.3;5;25000;use one;worn out
wheelchairs|wheel chairs;p;.2/.2/1;1;6;8000;need one;worn out
pairs of shoes|shoes|sneakers|sports shoes|footwear;p;60/85/99;1.5/2.5;1.5/1;900;wear shoes;worn out
pairs of slippers|slippers|flip flops|sandals|chappals;p;85/85/70;1.5;1;250;wear them;worn out
pairs of socks|socks;p;30/60/98;3/6;1;60;wear them;holes, or one gets lost
pairs of jeans|jeans|denims|trousers|pants;p;28/50/90;2/3;2.5;900;wear them;worn out or outgrown
shirts|formal shirts;p;40/45/50;4;2.5;700;wear them;worn out
t-shirts|tshirts|tees;p;50/75/98;5/8;2.5;350;wear them;worn out or outgrown
sarees|saris|saree;p;27/22/.5;8;6;1200;wear them, so most grown-up women;new ones for festivals and weddings
pieces of underwear|underwear|innerwear|briefs|undergarments;p;80/90/99;5/8;1.5;120;buy it;worn out
sweaters|jackets|winter jackets|coats;p;32/25/92;1.5/3;4;1200;need one in winter;worn out or outgrown
school uniforms|uniforms;p;18/17/2;2;1;700;are children in school;outgrown
school bags|schoolbags;p;18/17/15;1;2.5;500;are children in school;torn or outgrown
backpacks|bags|rucksacks;p;20/40/65;1;2.5;900;use one;torn or worn out
handbags|purses|ladies bags;p;15/28/45;1.5;2.5;900;carry one;worn out or out of fashion
wallets|wallet;p;30/40/60;1;3;500;carry one;worn out
belts|belt;p;25/35/50;1;2.5;400;wear one;worn out
suitcases|luggage|trolley bags|travel bags;h;35/70/95;1.5;7;3000;have one;broken wheels or zips
helmets|bike helmets;h;35/40/15;1.2;5;1000;have one;worn out or dropped
toothbrushes|tooth brushes|toothbrush;p;75/93/99;1;.75/.4;25;use one;worn out
pressure cookers|cookers;h;75/92/15;1.2;10;1500;have one;worn out
gas stoves|stoves|gas stove;h;90/96/90;1;12;2500;have one;rusted, or a new kitchen
frying pans|pans|kadhais|tawas;h;95/98/98;2/3;5;500;have one;coating worn out
mixers|mixer grinders|blenders|juicers;h;55/88/70;1;8;2500;have one;motor burnt out
microwaves|microwave ovens|ovens;h;4/20/92;1;8;8000;have one;broken
water purifiers|water filters|ro purifiers;h;10/40/20;1;8;12000;have one;broken
fridges|refrigerators|refrigerator|fridge;h;40/85/99;1;12;18000;have one;broken, or too small
washing machines|washing machine;h;18/62/88;1;10;16000;have one;broken
air conditioners|acs|ac|air conditioner;h;13/40/90;1.4;9;35000;have one;broken, or uses too much power
air coolers|coolers;h;15/12/1;1;7;6000;have one;rusted
dishwashers|dishwasher;h;.5/3/75;1;9;35000;have one;broken
TVs|tv|tvs|televisions|television sets|smart tvs|tv sets;h;65/88/96;1.1/2;11/8;20000;have one;broken, or a bigger one
ceiling fans|fans|electric fans;h;90/98/45;2.5;12;1500;have them;broken or noisy
light bulbs|bulbs|led bulbs|bulb;h;97/99/99;5/20;3/5;100;have electric light;burnt out
irons|steam irons|clothes irons;h;40/78/85;1;8;900;have one;burnt out
water heaters|geysers|heaters;h;10/45/95;1;10;7000;have one;rusted
vacuum cleaners|vacuums|robot vacuums;h;2/10/95;1;8;8000;have one;broken
printers|printer;h;2/8/55;1;6;10000;have one;broken
WiFi routers|routers|router;h;13/50/88;1;5;1500;have one;slow or broken
sofas|sofa sets|couches;h;20/50/95;1;10;20000;have one;worn out, or a new home
beds|bed;h;65/90/100;1.6;18;12000;have beds;a new home, or worn out
mattresses|mattress;h;60/90/100;1.8;10;6000;have one;worn out
chairs|plastic chairs|chair;h;70/90/99;4;8;600;have some;broken
dining tables|dining table;h;10/35/85;1;15;15000;have one;a new home, or worn out
wardrobes|cupboards|almirahs;h;60/85/95;1.5;18;15000;have one;a new home, or worn out
bed sheets|bedsheets|bedsheet;h;95/98/100;4;3;600;use them;worn out
towels|bath towels;h;85/97/100;4/8;2.5;200;use them;worn out
pillows|pillow;h;80/95/100;4;5;250;use them;flat
curtains|pairs of curtains;h;45/80/85;3;6;900;have them;faded, or a new home
buckets|plastic buckets;h;95/96/70;3/1;4;200;have them;cracked
brooms|jhadus;h;95/92/65;1;.5/3;120;sweep with one;worn out
padlocks|locks;h;85/92/80;2;6;200;use them;rusted, or the key is lost
wall clocks|clocks|alarm clocks;h;70/88/75;1.2;8;400;have one;broken
cars|car|suvs|passenger cars;h;9/22/90;1.3/1.8;14;900000;have one;too old, or a better one
two wheelers|bikes|motorcycles|motorbikes|scooters|scooty|two-wheelers;h;52/55/7;1.2;10;90000;have one;too old, or a better one
bicycles|cycles|bicycle;h;42/25/55;1.1;10;6000;have one;rusted or outgrown
car tyres|tyres|tires|car tires;h;9/22/90;5.2/7;4;5000/150;have a car;worn out
car batteries|vehicle batteries;h;9/22/90;1.3/1.8;4;5000/150;have a car;empty for good
toys|toy;p;20/18/14;8/25;2;250;are children under 12;broken or outgrown
cricket bats|bats;h;11/14/.5;1;2.5;700;have one;broken
footballs|football|soccer balls;h;4/6/25;1;2;500;have one;flat for good
badminton rackets|rackets|racquets;h;8/22/25;2;3;400;have them;broken strings
guitars|guitar;h;.8/3/15;1.1;8;6000;have one;broken, or a better one
gaming consoles|consoles|playstations|xboxes;h;.6/4/45;1;6;40000;have one;a newer one
board games|chess boards;h;12/35/75;1.5/4;6;500;have one;parts lost
credit cards|credit card;p;4/16/70;1.9/3;4;0;have one;the card runs out
debit cards|atm cards;p;62/80/90;1.1;5;0;have one;the card runs out
SIM cards|sims|mobile connections;p;62/88/95;1.3/1.1;3;0;use one;a new phone or a new operator
pet dogs|dogs|pets;h;7/10/40;1.1;10;10000;have one;it died of old age
cups of tea|teas|chai|tea|cups of chai;u;65/70/30;14/8;0;10;drink it;two cups a day
cups of coffee|coffees|coffee|cappuccinos;u;12/22/62;6/14;0;25;drink it;daily at home or at work
litres of milk|milk;k;85/96/92;30/20;0;60;buy it;about a litre a day
eggs|egg;u;55/65/90;3.5/5.5;0;7;eat them;some daily, some hardly ever
loaves of bread|bread|bread packets;k;40/78/95;4/8;0;45;buy it;about one a week
kilos of rice|rice;k;90/90/70;22/4;0;50;cook it;up to a kilo a day
kilos of flour|flour|atta|wheat flour;k;75/78/80;20/2;0;40;use it;for rotis every day
kilos of sugar|sugar;k;97/96/95;4/2;0;45;use it;tea and sweets
kilos of salt|salt;k;99/99/98;1.2/.6;0;25;use it;a packet a month
litres of cooking oil|cooking oil|edible oil;k;98/98/95;4.5/2;0;150;use it;about a litre a week
kilos of potatoes|potatoes|potato;k;97/96/92;8;0;25;eat them;almost every day
kilos of onions|onions|onion;k;97/97/90;5/2;0;35;eat them;almost every day
kilos of tomatoes|tomatoes|tomato;k;97/97/92;4;0;40;eat them;almost every day
bananas|banana;u;60/65/75;3;0;5/.3;eat them;one every second day
mangoes|mango|mangos;u;60/65/15;1;0;15;eat them;many in summer, none in winter
apples|apple fruit;u;25/45/70;1.5;0;25;eat them;mostly in winter
kilos of chicken|chicken|poultry;k;60/65/90;1.8/4.5;0;220;eat it;once or twice a week
packets of biscuits|biscuits|biscuit packets|cookies;k;88/93/90;14/5;0;10/3;buy them;a packet every second day
packets of instant noodles|instant noodles|noodles|maggi|noodle packets;k;35/75/50;6/4;0;15;eat them;once or twice a week
packets of chips|chips|crisps|packets of crisps;u;35/55/75;.8/1.5;0;15/2;eat them;a small packet now and then
chocolates|chocolate bars|bars of chocolate|chocolate;u;35/55/85;.4/2;0;20/2;eat them;one or two a month
ice creams|ice cream|icecreams|cones;u;40/60/85;.5/1;0;30/3;eat them;often in summer, seldom in winter
chewing gums|chewing gum|gums;u;12/20/40;1;0;2/1;chew it;about one a week
bottles of soft drinks|soft drinks|cola|cold drinks|coke|pepsi|cans of cola|coca cola;u;40/60/65;1.6/6;0;25;drink them;more in summer
energy drinks|cans of red bull|red bull;u;4/9/30;.7/1.2;0;60/2.5;drink them;about two a month
packets of juice|juice|fruit juice|juices;u;15/32/60;.6/2;0;25/2;drink it;now and then
bottles of water|bottled water|mineral water|water bottles;u;15/35/70;1.5/5;0;20/1;buy it;when they travel or eat out
bottles of beer|beers|beer|cans of beer;u;5/9/40;1.1/5;0;150/3;drink it;about one a week
bottles of whisky|whisky|whiskey|liquor|alcohol;u;6/7/20;.6/.2;0;700;drink it;shared among friends
bottles of wine|wine;u;.8/3/35;.2/.6;0;900/12;drink it;now and then
cigarettes|cigarette;u;4.5/8/12;30/70;0;15/.5;smoke;from two a day to a packet
pizzas|pizza;u;5/20/80;.2/.5;0;300;eat it;every few weeks, and often shared
burgers|burger|hamburgers;u;6/22/85;.3/2.5;0;120/8;eat them;now and then
sandwiches|sandwich;u;8/22/80;.7/3;0;80/7;buy them;as a quick meal
samosas|samosa;u;45/48/1;1;0;12;eat them;as a snack about once a week
vada pavs|vada pav|wada pav;u;4/30/.1;1;0;20;eat them;mostly in Mumbai and Pune
plates of pani puri|pani puri|golgappas|gol gappas|golgappa|puchkas;u;35/48/.5;.7;0;30;eat it;as a snack every other week
momos|plates of momos|momo;u;8/22/4;.5;0;70;eat them;every other week
dosas|dosa;u;25/30/.5;1.2;0;50;eat them;about once a week
idlis|idli;u;22/24/.3;4;0;10;eat them;two or three at a time
plates of biryani|biryani|biryanis;u;30/45/1;.5;0;180;eat it;every other week
birthday cakes|cakes|cake;k;55/82/85;.25/.3;0;450;buy them;one for each birthday
food delivery orders|food orders|swiggy orders|zomato orders|online food orders|meals ordered;u;4/22/45;.6;0;400;order food online;every second week
online orders|ecommerce orders|amazon orders|flipkart orders|parcels|packages;u;18/42/78;.35/1.2;0;700;shop online;about one or two a month
movie tickets|cinema tickets|film tickets|multiplex tickets;u;11/28/60;.11/.08;0;150/11;go to the cinema;a few times a year
cab rides|taxi rides|uber rides|ola rides;u;4/24/30;.7/.5;0;200/18;take cabs;now and then
metro rides|metro trips|metro tickets;u;3/25/12;4;0;30/3;use the metro;on working days
train journeys|train tickets|railway tickets;u;25/45/20;.42/1.5;0;0;go by train;some daily, most a few times a year
flight tickets|air tickets|plane tickets;u;4.5/18/45;.07/.09;0;5500/250;fly;there and back about twice a year
haircuts|hair cuts|haircut;u;62/75/90;.2/.13;0;80/30;pay for a haircut;about every five weeks
litres of petrol|petrol|fuel|gasoline|litres of fuel;u;25/38/75;2.9/35;0;100/1;drive or ride;a few litres a week
gigabytes of mobile data|mobile data|gb of data|gbs of data;u;48/72/88;7/5;0;10/2;use mobile internet;about a gigabyte a day
bars of soap|soaps|soap|soap bars;k;97/97/75;3.5/2;0;35;use them;about one a week
bottles of shampoo|shampoo|shampoos;k;75/92/99;.6/1;0;150/6;use it;one every six or seven weeks
tubes of toothpaste|toothpaste|toothpastes;k;85/97/99;1;0;70/4;use it;one a month
kilos of detergent|detergent|washing powder|detergents;k;97/97/98;1;0;100/5;use it;a kilo a month
bottles of hair oil|hair oil;k;75/65/6;.8;0;100;use it;almost one a month
razor blades|razors|blades|shaving razors;u;22/28/38;.25/.4;0;12/2;shave at home;one blade a month
sanitary pads|pads|sanitary napkins;u;15/22/20;2.3/2;0;7/.25;use them;about ten a month
diapers|nappies|baby diapers;u;.8/1.8/2.8;17/35;0;8/.25;are babies in bought diapers;two or three a day
lipsticks|lipstick;p;12/25/35;2/4;1.5;300/10;use it;used up or out of fashion
deodorants|perfumes|deos|bottles of perfume;u;12/35/80;.06/.12;0;220/6;use it;about three a year
condoms|condom;u;5/8/10;.8/.5;0;10/1;use them;less than one a week
rolls of toilet paper|toilet paper|toilet rolls|tissue rolls;k;5/20/99;6/14;0;40/1;use it;one or two a week
mosquito repellents|mosquito coils|mosquito refills;k;45/70/12;1/.2;0;80;use them;about one a month
matchboxes|matches|boxes of matches;k;80/50/25;4/.3;0;2/1;use them;one a week
packets of incense sticks|incense sticks|agarbattis|agarbatti;k;75/70/6;3/.5;0;20;use them;for prayers
gas cylinders|lpg cylinders|gas refills|lpg;k;85/72/2;.7;0;900;cook with them;one refill every six weeks
grams of gold|gold|gold jewellery;k;45/45/20;.5/.1;0;0;buy gold;mostly for weddings and festivals
newspapers|newspaper copies;k;30/45/25;28;0;6/2;get one;almost every day
books|novels;u;12/25/60;.06/.09;0;300/15;buy books;about three a year
notebooks|exercise books;u;22/22/18;.25/.1;0;45/3;write in them, so pupils and students;about one a month
pens|ball pens|pen;u;40/55/70;.3/.1;0;8/1;write with one;one every few weeks
pencils|pencil;u;15/15/14;.5/.2;0;5/.3;use them, mostly children;one every two weeks
paracetamol tablets|paracetamol|painkillers|crocin;u;45/55/70;.35/1;0;2/.1;take them;for fever and headaches
barbers|hairdressers|salons|hair salons|barber shops|parlours;o;55/60/92;11;10/7;0;go to one;barber
gyms|gym|fitness centres|gym centres;o;1.5/6/20;120/250;100;0;train in one;gym
dentists|dentist;o;15/22/65;10;2;0;see one;dentist
doctors|doctor|physicians|clinics;o;75/85/85;22;3.5/5;0;see one;doctor
pharmacies|chemists|medical stores|medical shops|drug stores;o;75/85/85;30/150;6/9;0;buy medicine;pharmacy
ATMs|atm|atms|cash machines;o;35/55/80;120/120/35;18/15;0;take out cash;cash machine
restaurants|eateries;o;45/72/90;90/160;20/70;0;eat out;restaurant
petrol pumps|petrol stations|gas stations|fuel stations|petrol bunks;o;28/38/78;700/2500/300;45/45/50;0;fill up a vehicle;petrol pump
kirana stores|kirana shops|kiranas|grocery stores|grocery shops|general stores;o;95/85/95;40/80/900;110/90/100;0;buy their daily things at one;shop
taxis|taxi|cabs|cab drivers;o;8/30/35;12;25/40/20;0;take one;taxi
auto rickshaws|autos|rickshaws|auto drivers;o;30/45/.2;22;30/90/5;0;take one;rickshaw
city buses|buses;o;25/40/15;700/500;60/150/100;0;take the bus;bus
plumbers|electricians|carpenters|plumber|electrician;o;60/85/80;4;.6/.8;0;need one at home;plumber or electrician
veterinarians|vets|animal doctors;o;1.5/2.5/28;12;2;0;have a pet that needs one;vet
cinemas|cinema halls|movie theatres|multiplexes|movie halls;o;11/28/60;350/250;6/4;0;go to the cinema;cinema
yoga teachers|yoga instructors|yoga studios;o;1/3/9;30;60;0;take classes;teacher
`;
