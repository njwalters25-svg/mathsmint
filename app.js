const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = items => items[randInt(0, items.length - 1)];
const randStep = (min, max, step) => randInt(Math.ceil(min / step), Math.floor(max / step)) * step;
const money = value => `£${Number(value).toFixed(2)}`;
const signedMoney = value => value < 0 ? `-£${Math.abs(Number(value)).toFixed(2)}` : money(value);
const tidy = value => Number(Number(value).toFixed(2));
const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
const simplify = (n, d) => `${n / gcd(n, d)}/${d / gcd(n, d)}`;
const difficultyScale = { Easy: 1, Medium: 2, Hard: 3 };
const styleAt = (styles, index) => styles[index % styles.length];
const contextNames = ["Aisha", "Ben", "Chloe", "Darius", "Ella", "Farah", "Grace", "Harvey", "Imani", "Jay", "Kiran", "Layla", "Mason", "Nadia", "Omar", "Priya", "Ravi", "Sofia", "Tariq", "Zara"];
const nameAt = (index, offset = 0) => styleAt(contextNames, index + offset);
const numberWordsOnes = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const numberWordsTens = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];

function formatClock(totalMinutes) {
  const minutesInDay = 24 * 60;
  const wrapped = ((Math.round(totalMinutes) % minutesInDay) + minutesInDay) % minutesInDay;
  const hours24 = Math.floor(wrapped / 60);
  const minutes = wrapped % 60;
  const suffix = hours24 < 12 ? "am" : "pm";
  const hours12 = hours24 % 12 || 12;
  return `${hours12}:${String(minutes).padStart(2, "0")} ${suffix}`;
}

function formatFractions(value) {
  return String(value).replace(/\b(\d{1,3})\/(\d{1,3})\b/g, `<span class="fraction"><span>$1</span><span>$2</span></span>`);
}

function formatText(value) {
  return formatFractions(value);
}

function underThousandToWords(number) {
  const hundred = Math.floor(number / 100);
  const remainder = number % 100;
  const words = [];
  if (hundred) words.push(`${numberWordsOnes[hundred]} hundred`);
  if (remainder) {
    if (remainder < 20) words.push(numberWordsOnes[remainder]);
    else words.push(`${numberWordsTens[Math.floor(remainder / 10)]}${remainder % 10 ? ` ${numberWordsOnes[remainder % 10]}` : ""}`);
  }
  return words.join(" ");
}

function numberToWords(number) {
  const thousands = Math.floor(number / 1000);
  const rest = number % 1000;
  return `${underThousandToWords(thousands)} thousand${rest ? `, ${underThousandToWords(rest)}` : ""}`;
}

function question(text, answer, solution, extras = {}) {
  return { text, answer: String(answer), solution, marks: 2, responseSize: "medium", ...extras };
}

function needsRegrouping(minuend, subtrahend) {
  const top = String(minuend).padStart(5, "0");
  const bottom = String(subtrahend).padStart(5, "0");
  return [...top].some((digit, index) => Number(bottom[index]) > Number(digit));
}

function columnSubtractionVisual(minuend, subtrahend) {
  return `<div class="column-subtraction" aria-label="${minuend} minus ${subtrahend}"><span>${minuend.toLocaleString()}</span><span class="operator">− ${subtrahend.toLocaleString()}</span><i></i></div>`;
}

function validateQuestion(item) {
  const quality = item.quality;
  if (!quality) return item;
  if (quality.exactScale && quality.target % quality.start !== 0) throw new Error("Proportion target must be an exact multiple.");
  if (quality.nonNegative && quality.value < 0) throw new Error("Question produced an unexpected negative value.");
  if (quality.uniqueValues && new Set(quality.values).size !== quality.values.length) throw new Error("Question requires unique values.");
  if (quality.uniqueHighest && quality.counts.filter(count => count === Math.max(...quality.counts)).length !== 1) throw new Error("Question requires one clear highest value.");
  if (quality.hundredths && Math.abs(Math.round(quality.value * 100) - quality.value * 100) > 1e-8) throw new Error("Question produced unnecessary decimal precision.");
  if (quality.regrouping && !needsRegrouping(quality.minuend, quality.subtrahend)) throw new Error("Subtraction drill must require regrouping.");
  return item;
}

function spinnerVisual(values) {
  const centre = 100;
  const radius = 82;
  const labelRadius = 61;
  const sectors = values.map((value, index) => {
    const startAngle = -90 + index * 36;
    const endAngle = startAngle + 36;
    const start = {
      x: centre + radius * Math.cos(startAngle * Math.PI / 180),
      y: centre + radius * Math.sin(startAngle * Math.PI / 180)
    };
    const end = {
      x: centre + radius * Math.cos(endAngle * Math.PI / 180),
      y: centre + radius * Math.sin(endAngle * Math.PI / 180)
    };
    const labelAngle = startAngle + 18;
    const label = {
      x: centre + labelRadius * Math.cos(labelAngle * Math.PI / 180),
      y: centre + labelRadius * Math.sin(labelAngle * Math.PI / 180)
    };
    return `<path d="M ${centre} ${centre} L ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${radius} ${radius} 0 0 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)} Z" class="spinner-sector sector-${index % 2}"></path><text x="${label.x.toFixed(2)}" y="${(label.y + 4).toFixed(2)}">${value}</text>`;
  }).join("");
  return `<div class="spinner-visual" aria-label="Spinner with ten equal sections labelled ${values.join(", ")}"><svg viewBox="0 0 200 200" role="img">${sectors}<circle cx="100" cy="100" r="8" class="spinner-pin"></circle><path d="M100 100 L100 35 L94 48 M100 35 L106 48" class="spinner-arrow"></path></svg></div>`;
}

const twoWayTableScenarios = [
  ["At a Christmas market, {total} gifts are sold.", "Gifts", ["Candles", "Soaps"], ["Gift-wrapped", "Not gift-wrapped"]],
  ["A theatre sells {total} tickets for a holiday show.", "Tickets", ["Adult", "Child"], ["Online", "At the box office"]],
  ["A bakery prepares {total} cupcakes across two flavours.", "Cupcakes", ["Chocolate", "Lemon"], ["With sprinkles", "Without sprinkles"]],
  ["A museum records {total} visitors across the weekend.", "Visitors", ["Saturday", "Sunday"], ["Guided tour", "No guided tour"]],
  ["A garden centre receives {total} new plants.", "Plants", ["Lavender", "Rosemary"], ["Small pot", "Large pot"]],
  ["A sports shop has {total} pairs of trainers in stock.", "Pairs of trainers", ["Adults' sizes", "Children's sizes"], ["Black", "White"]],
  ["A library service lends out {total} books during a reading challenge.", "Books", ["Fiction", "Non-fiction"], ["Paperback", "Hardback"]],
  ["A catering company takes orders for {total} lunches for a festival.", "Lunches", ["Wraps", "Salads"], ["Collection", "Delivery"]],
  ["A print shop produces {total} invitations for parties.", "Invitations", ["Birthdays", "Anniversaries"], ["Matte", "Gloss"]],
  ["A holiday park records {total} bookings over a season.", "Bookings", ["Cabins", "Caravans"], ["With pets", "Without pets"]]
];

const discountOfferScenarios = [
  ["wants to hire a campervan for a holiday", "Company", " per week", 480, 1040],
  ["is booking a hall for a birthday party", "Venue", "", 160, 440],
  ["is buying a Christmas hamper as a gift", "Shop", "", 20, 80],
  ["needs a new bike for travelling to work", "Shop", "", 140, 480],
  ["is booking a hotel room for a city break", "Hotel", " per night", 80, 220],
  ["is buying a pair of trainers for a charity walk", "Shop", "", 40, 120],
  ["is hiring a carpet cleaner", "Company", " per day", 40, 100],
  ["is buying a desk for a home office", "Shop", "", 80, 280],
  ["wants an annual pass to a local leisure centre", "Centre", " per year", 120, 360],
  ["is ordering a tiered cake for a wedding", "Bakery", "", 120, 380]
];

const probabilityComparisonScenarios = [
  ["A flood model estimates the chance of flooding in the next 50 years.", "Town", "flood"],
  ["A rail company estimates the chance that each route will have a delay tomorrow.", "Route", "have a delay"],
  ["A school fair runs three games. Each game has a different chance of awarding a prize on one play.", "Game", "award a prize"],
  ["A forecast gives the chance of rain tomorrow at three campsites.", "Campsite", "have rain"],
  ["A delivery firm estimates the chance that a parcel arrives a day early with each service.", "Service", "deliver a parcel early"],
  ["A garden centre estimates the chance that a seed of each type will sprout.", "Seed type", "sprout"],
  ["A theatre estimates the chance that each upcoming show will sell out.", "Show", "sell out"],
  ["A wildlife survey estimates the chance of seeing a fox on one visit to each park.", "Park", "have a fox sighting"],
  ["A sports centre estimates the chance that an outdoor match will be cancelled this weekend at each venue.", "Venue", "have its match cancelled"],
  ["A shop estimates the chance of each Christmas hamper selling out before the weekend.", "Hamper", "sell out"]
];

const discountItems = [
  ["jacket", 40, 160], ["bicycle", 100, 600], ["laptop", 200, 1000], ["sofa", 200, 1200],
  ["train ticket", 20, 100], ["holiday suitcase", 40, 160], ["Christmas hamper", 20, 100],
  ["party dress", 40, 180], ["garden table", 80, 360], ["concert ticket", 40, 180]
];
const discountRates = {
  Easy: [5, 10, 20, 25],
  Medium: [5, 10, 15, 20, 25, 30],
  Hard: [5, 15, 20, 25, 30, 35]
};
const pounds = pence => money(pence / 100);
const discountLabel = rate => rate.percent ? `${rate.percent}%` : `1/${rate.denominator}`;
const fractionDiscount = () => ({ denominator: pick([3, 4, 5]) });
const usesFractionDiscount = index => index % 4 < 2;

function discountedPrice(min, max, rate, difficulty) {
  const divisor = rate.percent ? 100 / gcd(rate.percent, 100) : rate.denominator;
  const baseStep = { Easy: 1000, Medium: 500, Hard: 25 }[difficulty];
  // Use exact pennies throughout, and whole-pound savings on Easy.
  const savingStep = divisor * (difficulty === "Easy" ? 100 : 1);
  const step = baseStep * savingStep / gcd(baseStep, savingStep);
  const price = randStep(min * 100, max * 100, step);
  const saving = rate.percent ? price * rate.percent / 100 : price / rate.denominator;
  const calculation = rate.percent
    ? `${rate.percent}% of ${pounds(price)} = ${pounds(saving)}`
    : `${discountLabel(rate)} of ${pounds(price)} = ${pounds(price)} ÷ ${rate.denominator} = ${pounds(saving)}`;
  return { price, saving, final: price - saving, calculation };
}

function twoWayTable(headings, labels, values) {
  return `<table class="data-table two-way-table"><thead><tr>${headings.map(label => `<th scope="col">${label}</th>`).join("")}</tr></thead><tbody>${values.map((row, i) => `<tr><th scope="row">${labels[i]}</th>${row.map(value => value === null ? '<td class="blank-cell"></td>' : `<td>${value}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
}

const topics = {
  threeDigitSubtractionRegrouping: { group: "Drills", label: "3-digit subtraction with borrowing", make: (d, index = 0) => {
    let minuend = randInt(200, 999);
    let subtrahend = randInt(100, minuend - 1);
    while (!needsRegrouping(minuend, subtrahend)) {
      minuend = randInt(200, 999);
      subtrahend = randInt(100, minuend - 1);
    }
    const answer = minuend - subtrahend;
    return question("Work out this subtraction. Show any borrowing clearly.", answer.toLocaleString(), `${minuend.toLocaleString()} − ${subtrahend.toLocaleString()} = ${answer.toLocaleString()}.`, {
      marks: 1,
      responseSize: "small",
      visual: columnSubtractionVisual(minuend, subtrahend),
      styleId: `three-digit-subtraction-regrouping-${index % 12}`,
      quality: { regrouping: true, minuend, subtrahend }
    });
  }},
  fiveDigitSubtractionRegrouping: { group: "Drills", label: "5-digit subtraction with regrouping", make: (d, index = 0) => {
    let minuend = randInt(20000, 99999);
    let subtrahend = randInt(10000, minuend - 1);
    while (!needsRegrouping(minuend, subtrahend)) {
      minuend = randInt(20000, 99999);
      subtrahend = randInt(10000, minuend - 1);
    }
    const answer = minuend - subtrahend;
    return question("Work out this subtraction. Show any regrouping clearly.", answer.toLocaleString(), `${minuend.toLocaleString()} − ${subtrahend.toLocaleString()} = ${answer.toLocaleString()}.`, {
      marks: 1,
      responseSize: "small",
      visual: columnSubtractionVisual(minuend, subtrahend),
      styleId: `five-digit-subtraction-regrouping-${index % 12}`,
      quality: { regrouping: true, minuend, subtrahend }
    });
  }},
  addition: { group: "Number", label: "Addition", make: (d, index = 0) => {
    const max = [100, 1000, 10000][difficultyScale[d] - 1], a = randInt(max / 5, max), b = randInt(max / 5, max);
    const total = a + b;
    const text = styleAt([
      `A community event sold ${a.toLocaleString()} tickets online and ${b.toLocaleString()} tickets at the venue. How many tickets were sold altogether?`,
      `A warehouse received ${a.toLocaleString()} boxes on Monday and ${b.toLocaleString()} boxes on Tuesday. How many boxes were received in total?`,
      `A charity raised £${a.toLocaleString()} at a sponsored walk and £${b.toLocaleString()} at a bake sale. How much did it raise altogether?`,
      `A bus travelled ${a.toLocaleString()} miles in the first week and ${b.toLocaleString()} miles in the second week. What distance did it travel across both weeks?`,
      `${a.toLocaleString()} people visited a leisure centre in the morning. A further ${b.toLocaleString()} visited in the afternoon. What was the total number of visitors?`,
      `A college ordered ${a.toLocaleString()} notebooks and ${b.toLocaleString()} folders. How many items did it order altogether?`,
      `A festival sold ${a.toLocaleString()} weekend passes and ${b.toLocaleString()} day passes. How many passes were sold in total?`,
      `A hotel had ${a.toLocaleString()} bookings in July and ${b.toLocaleString()} bookings in August. How many bookings were made across both months?`,
      `A food bank packed ${a.toLocaleString()} tins in the morning and ${b.toLocaleString()} tins in the afternoon. How many tins were packed altogether?`,
      `An online shop shipped ${a.toLocaleString()} parcels before lunch and ${b.toLocaleString()} parcels after lunch. How many parcels were shipped that day?`
    ], index);
    const answer = styleAt([total.toLocaleString(), `${total.toLocaleString()} boxes`, `£${total.toLocaleString()}`, `${total.toLocaleString()} miles`, `${total.toLocaleString()} people`, `${total.toLocaleString()} items`, `${total.toLocaleString()} passes`, `${total.toLocaleString()} bookings`, `${total.toLocaleString()} tins`, `${total.toLocaleString()} parcels`], index);
    return question(text, answer, `${a.toLocaleString()} + ${b.toLocaleString()} = ${answer}`, { styleId: `addition-${index % 10}` });
  }},
  subtraction: { group: "Number", label: "Subtraction", make: (d, index = 0) => {
    const max = [200, 2000, 20000][difficultyScale[d] - 1], a = randInt(max / 2, max), b = randInt(max / 5, a - 1);
    const text = styleAt([
      `A warehouse had ${a.toLocaleString()} items in stock and dispatched ${b.toLocaleString()}. How many items remain?`,
      `A venue has space for ${a.toLocaleString()} people. ${b.toLocaleString()} seats have been booked. How many seats are still available?`,
      `A fundraising target is £${a.toLocaleString()}. The group has raised £${b.toLocaleString()}. How much more is needed?`,
      `A delivery route is ${a.toLocaleString()} miles long. The driver has completed ${b.toLocaleString()} miles. How far is left to travel?`,
      `A printer began with ${a.toLocaleString()} sheets of paper and used ${b.toLocaleString()}. How many sheets are left?`,
      `A theatre printed ${a.toLocaleString()} programmes and sold ${b.toLocaleString()} before the interval. How many programmes are left?`,
      `A holiday savings target is £${a.toLocaleString()}. So far £${b.toLocaleString()} has been saved. How much more is needed?`,
      `A shop ordered ${a.toLocaleString()} decorations for a Christmas display and used ${b.toLocaleString()}. How many decorations were not used?`,
      `A party planner has ${a.toLocaleString()} balloons and puts out ${b.toLocaleString()}. How many balloons remain?`,
      `A cafe prepared ${a.toLocaleString()} meals and sold ${b.toLocaleString()} by 2 pm. How many meals are left?`
    ], index);
    return question(text, (a - b).toLocaleString(), `${a.toLocaleString()} − ${b.toLocaleString()} = ${(a - b).toLocaleString()}`, { styleId: `subtraction-${index % 10}` });
  }},
  multiplication: { group: "Number", label: "Multiplication", make: (d, index = 0) => {
    const a = randInt(3, [12, 25, 60][difficultyScale[d] - 1]), b = randInt(3, [12, 40, 90][difficultyScale[d] - 1]);
    const text = styleAt([
      `A hall has ${a} rows with ${b} chairs in each row. How many chairs are there altogether?`,
      `A shop packs ${b} bottles into each crate. How many bottles are in ${a} crates?`,
      `A worker earns £${b} per shift and works ${a} shifts. What is the total pay?`,
      `A school orders ${a} packs containing ${b} pens each. How many pens are ordered?`,
      `A journey of ${b} miles is made ${a} times. How many miles are travelled altogether?`,
      `A birthday party has ${a} tables with ${b} place settings on each table. How many place settings are needed?`,
      `A gardener plants ${b} bulbs in each flower bed. There are ${a} flower beds. How many bulbs are planted?`,
      `A cinema sells ${a} family tickets costing £${b} each. What is the total cost?`,
      `A hotel has ${a} floors with ${b} rooms on each floor. How many rooms are there?`,
      `A Christmas fair makes ${a} gift bags with ${b} sweets in each bag. How many sweets are used?`
    ], index);
    return question(text, a * b, `${a} × ${b} = ${a * b}`, { styleId: `multiplication-${index % 10}` });
  }},
  division: { group: "Number", label: "Division", make: (d, index = 0) => {
    const b = randInt(3, [10, 15, 25][difficultyScale[d] - 1]), answer = randInt(3, [12, 30, 50][difficultyScale[d] - 1]), a = b * answer;
    const text = styleAt([
      `${a} leaflets are shared equally between ${b} volunteers. How many leaflets does each volunteer receive?`,
      `${a} items are packed equally into ${b} boxes. How many items go in each box?`,
      `A total of £${a} is shared equally between ${b} clubs. How much does each club receive?`,
      `A ${a}-mile route is split into ${b} equal stages. How long is each stage?`,
      `${a} tickets are arranged into rows of ${b}. How many rows are needed?`,
      `${a} party bags are shared equally between ${b} tables. How many party bags go on each table?`,
      `${a} euros are changed equally between ${b} travellers for a holiday. How many euros does each traveller get?`,
      `${a} Christmas cards are packed equally into ${b} bundles. How many cards are in each bundle?`,
      `${a} cupcakes are boxed equally into ${b} boxes for a bake sale. How many cupcakes go in each box?`,
      `${a} minutes of rehearsal time are shared equally between ${b} performers. How many minutes does each performer get?`
    ], index);
    return question(text, answer, `${a} ÷ ${b} = ${answer}`, { styleId: `division-${index % 10}` });
  }},
  negatives: { group: "Number", label: "Negative numbers", make: (d, index = 0) => {
    const start = randInt(-12, 5), change = randInt(4, [9, 15, 22][difficultyScale[d] - 1]) * pick([-1, 1]), end = start + change;
    const text = styleAt([
      `At 6 am the temperature was ${start}°C. It then ${change > 0 ? "rose" : "fell"} by ${Math.abs(change)}°C. What was the new temperature?`,
      `A freezer display showed ${start}°C. The temperature ${change > 0 ? "increased" : "decreased"} by ${Math.abs(change)}°C. What temperature did it show next?`,
      `A hill walk starts at ${start} m compared with sea level. The route then goes ${change > 0 ? "up" : "down"} ${Math.abs(change)} m. What is the new height compared with sea level?`,
      `An account balance is ${start < 0 ? `overdrawn by £${Math.abs(start)}` : `£${start}`}. It then ${change > 0 ? "receives" : "spends"} £${Math.abs(change)}. What is the new balance?`
    ], index);
    return question(text, index % 4 === 3 ? signedMoney(end) : `${end}${index % 4 === 2 ? " m" : "°C"}`, `${start} ${change >= 0 ? "+" : "−"} ${Math.abs(change)} = ${end}`, { styleId: `negatives-${index % 4}` });
  }},
  rounding: { group: "Number", label: "Rounding & estimation", make: (d, index = 0) => {
    const place = [10, 100, 1000][difficultyScale[d] - 1], n = randInt(place, place * 20), ans = Math.round(n / place) * place;
    const text = styleAt([
      `Round ${n.toLocaleString()} to the nearest ${place.toLocaleString()}.`,
      `A venue counted ${n.toLocaleString()} visitors. Round this number to the nearest ${place.toLocaleString()}.`,
      `A delivery distance is ${n.toLocaleString()} metres. Give this distance to the nearest ${place.toLocaleString()} metres.`,
      `A charity raised £${n.toLocaleString()}. Estimate this amount by rounding to the nearest £${place.toLocaleString()}.`
    ], index);
    return question(text, ans.toLocaleString(), `${n.toLocaleString()} lies closest to ${ans.toLocaleString()} when rounded to the nearest ${place.toLocaleString()}.`, { styleId: `rounding-${index % 4}` });
  }},
  orderOperations: { group: "Number", label: "Order of operations", make: (d, index = 0) => {
    const a = randInt(20, [60, 90, 140][difficultyScale[d] - 1]), b = randInt(4, 18), c = pick([2, 3, 4, 6]), dValue = randInt(2, 8), answer = a + b * dValue - c * dValue;
    const text = styleAt([
      `${a} + ${b} × ${dValue} - (${c} × ${dValue}) =`,
      `Calculate ${a} + ${b} × ${dValue} - ${c} × ${dValue}.`,
      `Work out the value of ${a} + (${b} × ${dValue}) - (${c} × ${dValue}).`,
      `Use the correct order of operations to calculate ${a} + ${b} × ${dValue} - (${c} × ${dValue}).`
    ], index);
    return question(text, answer, `Calculate the multiplications first: ${b} × ${dValue} = ${b*dValue} and ${c} × ${dValue} = ${c*dValue}. Then ${a} + ${b*dValue} - ${c*dValue} = ${answer}.`, { marks: 2, styleId: `order-operations-${index % 4}` });
  }},
  wordToFigures: { group: "Number", label: "Words and figures", make: (d, index = 0) => {
    const number = randInt(120, [250, 650, 950][difficultyScale[d] - 1]) * 1000 + randInt(100, 999);
    const words = numberToWords(number);
    const text = styleAt([
      `Write the following number using figures: ${words}.`,
      `A report states the value as ${words}. Write this in figures.`,
      `A form shows the number ${words} in words. Write the number using digits.`,
      `Write ${words} as a number.`
    ], index);
    return question(text, number.toLocaleString(), `${words} is written as ${number.toLocaleString()}.`, { marks: 1, responseSize: "small", styleId: `word-to-figures-${index % 4}` });
  }},
  simplifyFractions: { group: "Fractions", label: "Simplifying fractions", make: (d, index = 0) => {
    const baseD = randInt(3, [8, 12, 18][difficultyScale[d] - 1]), baseN = randInt(1, baseD - 1), factor = randInt(2, 8), n = baseN * factor, den = baseD * factor;
    const text = styleAt([
      `Write ${n}/${den} in its simplest form.`,
      `Simplify the fraction ${n}/${den}.`,
      `A learner writes the fraction ${n}/${den}. Give it in its simplest form.`,
      `Reduce ${n}/${den} to its simplest form.`
    ], index);
    return question(text, simplify(n, den), `The highest common factor is ${gcd(n, den)}. Divide top and bottom by ${gcd(n, den)}: ${n}/${den} = ${simplify(n, den)}.`, { styleId: `simplify-fractions-${index % 4}` });
  }},
  fractionAmount: { group: "Fractions", label: "Fractions of amounts", make: (d, index = 0) => {
    const den = pick([2, 3, 4, 5, 8, 10]), n = randInt(1, den - 1), unit = randInt(3, [12, 25, 40][difficultyScale[d] - 1]), total = den * unit;
    const name = nameAt(index, 2);
    const text = styleAt([
      `${name} spends ${n}/${den} of £${total} on travel. How much is spent on travel?`,
      `${name} has ${total} minutes for revision and uses ${n}/${den} of the time for maths. How many minutes is this?`,
      `A charity event has ${total} raffle tickets. ${n}/${den} of the tickets are sold online. How many tickets are sold online?`,
      `A recipe uses ${n}/${den} of a ${total} g bag of flour. How many grams of flour are used?`,
      `${name} spends ${n}/${den} of a ${total}-minute flight watching a film. How many minutes is this?`,
      `A party playlist has ${total} songs. ${n}/${den} of them are dance songs. How many dance songs are there?`,
      `A Christmas budget is £${total}. ${n}/${den} is spent on gifts. How much is spent on gifts?`,
      `A garden centre has ${total} plants. ${n}/${den} are herbs. How many herb plants are there?`
    ], index);
    const answer = styleAt([money(n * unit), `${n * unit} minutes`, `${n * unit} tickets`, `${n * unit} g`, `${n * unit} minutes`, `${n * unit} songs`, money(n * unit), `${n * unit} plants`], index);
    return question(text, answer, `${total} ÷ ${den} = ${unit}; ${unit} × ${n} = ${n * unit}.`, { styleId: `fraction-amount-${index % 8}`, personName: [0, 1, 4].includes(index % 8) ? name : null });
  }},
  compareFractions: { group: "Fractions", label: "Comparing fractions", make: (difficulty, index = 0) => {
    let a = randInt(1, 8), b = randInt(a + 1, 12), c = randInt(1, 8), den = randInt(c + 1, 12);
    while (a * den === c * b) c = randInt(1, den - 1);
    const leftLarger = a * den > c * b;
    const text = styleAt([
      `Which fraction is larger: ${a}/${b} or ${c}/${den}?`,
      `Compare ${a}/${b} and ${c}/${den}. Which is greater?`,
      `Two learners choose ${a}/${b} and ${c}/${den}. Which fraction is larger?`,
      `Circle the larger fraction: ${a}/${b} or ${c}/${den}.`
    ], index);
    return question(text, leftLarger ? `${a}/${b}` : `${c}/${den}`, `Cross-multiply: ${a} × ${den} = ${a * den} and ${c} × ${b} = ${c * b}. The larger result belongs to ${leftLarger ? `${a}/${b}` : `${c}/${den}`}.`, { styleId: `compare-fractions-${index % 4}` });
  }},
  decimalCalculations: { group: "Decimals", label: "Decimal calculations", make: (d, index = 0) => {
    const a = tidy(randInt(20, [100, 500, 2000][difficultyScale[d] - 1]) / 10), b = tidy(randInt(10, a * 10) / 10);
    const text = styleAt([
      `A cable is ${a} m long. Another cable is ${b} m long. What is their total length?`,
      `A walking route has two sections measuring ${a} km and ${b} km. What is the total distance?`,
      `Two parcels weigh ${a} kg and ${b} kg. What is their combined weight?`,
      `A container holds ${a} litres and another holds ${b} litres. How much do they hold altogether?`,
      `A holiday suitcase weighs ${a} kg before extra items are added. The extra items weigh ${b} kg. What is the total weight?`,
      `A decorator uses ${a} litres of paint in one room and ${b} litres in another room. How much paint is used?`,
      `A runner completes ${a} km before lunch and ${b} km after lunch. What distance is completed altogether?`,
      `A party table is ${a} m long. Another table is ${b} m long. What is the combined length?`
    ], index);
    return question(text, `${tidy(a + b)} ${["m", "km", "kg", "litres", "kg", "litres", "km", "m"][index % 8]}`, `${a} + ${b} = ${tidy(a + b)}`, { styleId: `decimal-${index % 8}` });
  }},
  orderDecimals: { group: "Decimals", label: "Ordering decimals", make: (d, index = 0) => {
    const places = difficultyScale[d] === 1 ? 10 : 100, nums = Array.from(new Set(Array.from({length: 7}, () => randInt(1, places * 3) / places))).slice(0, 4);
    const ordered = [...nums].sort((a,b) => a-b);
    const text = styleAt([
      `Put these numbers in ascending order: ${nums.join(", ")}.`,
      `Order these decimal measurements from smallest to largest: ${nums.join(", ")}.`,
      `A set of results is ${nums.join(", ")}. Write them in ascending order.`,
      `Arrange these decimals from lowest to highest: ${nums.join(", ")}.`
    ], index);
    return question(text, ordered.join(", "), `Ascending means smallest to largest: ${ordered.join(" < ")}.`, { styleId: `order-decimals-${index % 4}` });
  }},
  percentages: { group: "Percentages", label: "Percentages of amounts", make: (d, index = 0) => {
    const pct = pick([5, 10, 20, 25, 40, 50, 75]), base = randInt(2, [12, 30, 60][difficultyScale[d] - 1]) * 20, ans = base * pct / 100;
    const text = styleAt([
      `A training course has ${base} learners. ${pct}% complete an online module. How many learners complete it?`,
      `A survey is completed by ${base} people. ${pct}% choose option A. How many people choose option A?`,
      `A shop has ${base} items in stock. ${pct}% are sold. How many items are sold?`,
      `A venue has ${base} seats. ${pct}% are occupied. How many seats are occupied?`,
      `A holiday resort has ${base} rooms. ${pct}% are booked. How many rooms are booked?`,
      `A Christmas market has ${base} stalls. ${pct}% sell food. How many stalls sell food?`,
      `A party guest list has ${base} people. ${pct}% have replied yes. How many people have replied yes?`,
      `A gym has ${base} members. ${pct}% attend a weekend class. How many members attend?`
    ], index);
    return question(text, ans, `${pct}% of ${base} = ${pct}/100 × ${base} = ${ans}.`, { styleId: `percentage-${index % 8}` });
  }},
  increase: { group: "Percentages", label: "Percentage increase & decrease", make: (d, index = 0) => {
    const pct = pick([5, 10, 20, 25]), base = randInt(2, [10, 25, 50][difficultyScale[d] - 1]) * 20, up = pick([true, false]), change = base * pct / 100, ans = up ? base + change : base - change;
    const text = styleAt([
      `A monthly budget of ${money(base)} is ${up ? "increased" : "decreased"} by ${pct}%. What is the new budget?`,
      `A membership fee of ${money(base)} is ${up ? "increased" : "reduced"} by ${pct}%. What is the new fee?`,
      `A shop changes a price of ${money(base)} by ${pct}%. The price is ${up ? "increased" : "decreased"}. What is the new price?`,
      `A club has ${base} members. The number of members ${up ? "increases" : "decreases"} by ${pct}%. How many members are there now?`,
      `A holiday price of ${money(base)} is ${up ? "increased" : "reduced"} by ${pct}%. What is the new price?`,
      `A Christmas gift budget of ${money(base)} is ${up ? "increased" : "cut"} by ${pct}%. What is the new budget?`,
      `A cafe order of ${base} cakes ${up ? "increases" : "decreases"} by ${pct}%. How many cakes are now needed?`,
      `A party venue charge of ${money(base)} is ${up ? "increased" : "reduced"} by ${pct}%. What is the new charge?`
    ], index);
    const isCount = [3, 6].includes(index % 8);
    const answer = isCount ? ans : money(ans);
    return question(text, answer, `${pct}% of ${isCount ? base : money(base)} = ${isCount ? change : money(change)}. ${isCount ? base : money(base)} ${up ? "+" : "−"} ${isCount ? change : money(change)} = ${answer}.`, { styleId: `increase-${index % 8}` });
  }},
  discounts: { group: "Percentages", label: "Discounts and sale prices", make: (d, index = 0) => {
    const rate = usesFractionDiscount(index) ? fractionDiscount() : { percent: pick(discountRates[d]) };
    const [item, min, max] = styleAt(discountItems, index);
    const { price, saving, final, calculation } = discountedPrice(min, Math.min(max, { Easy: 360, Medium: 600, Hard: 1200 }[d]), rate, d);
    const task = index % 3;
    const savingQuestion = "How much money is taken off the original price?";
    const finalQuestion = "What is the sale price?";
    const followUp = task === 0 ? savingQuestion : task === 1 ? finalQuestion : "";
    const solution = `${calculation} off.${task === 0 ? "" : `\n${pounds(price)} − ${pounds(saving)} = ${pounds(final)}.`}`;
    return question(`A ${item} normally costs ${pounds(price)}. The offer is ${discountLabel(rate)} off.`,
      [pounds(saving), pounds(final), `a) Saving: ${pounds(saving)}; b) Sale price: ${pounds(final)}`][task], solution, {
        marks: task === 0 ? 2 : 3, styleId: `discount-${index % discountItems.length}`, followUp,
        ...(task === 2 ? { parts: [`a) ${savingQuestion}`, `b) ${finalQuestion}`] } : {})
      });
  }},
  discountOffers: { group: "Percentages", label: "Comparing discount offers", make: (d, index = 0) => {
    const [scenario, seller, unit, min, max] = styleAt(discountOfferScenarios, index);
    const name = nameAt(index, 8);
    const rates = discountRates[d];
    const labels = [`${seller} A`, `${seller} B`];
    const task = index % 3;
    const fractionIndex = usesFractionDiscount(index) ? index % 2 : -1;
    let discounts, a, b;
    do {
      const first = pick(rates);
      discounts = [{ percent: first }, { percent: pick(rates.filter(rate => rate !== first)) }];
      if (fractionIndex !== -1) {
        const other = discounts[1 - fractionIndex].percent;
        discounts[fractionIndex] = { denominator: pick([3, 4, 5].filter(value => value * other !== 100)) };
      }
      [a, b] = discounts.map(rate => discountedPrice(min, max, rate, d));
    } while (a.price === b.price || a.saving === b.saving || a.final === b.final);
    const deals = [a, b];
    const biggerSaving = a.saving > b.saving ? 0 : 1;
    const lowerPrice = a.final < b.final ? 0 : 1;
    const savingQuestion = "Which offer gives more money off? Show how you decide.";
    const finalQuestion = "Which offer is cheaper after the discount, and what is its final price?";
    const savingAnswer = `${labels[biggerSaving]} gives more money off.`;
    const finalAnswer = `${labels[lowerPrice]} is cheaper at ${pounds(deals[lowerPrice].final)}${unit}.`;
    const savingSteps = deals.map((deal, i) => `${labels[i]}: ${deal.calculation} off.`);
    const priceSteps = deals.map((deal, i) => `${labels[i]}: ${pounds(deal.price)} − ${pounds(deal.saving)} = ${pounds(deal.final)}.`);
    return question(
      `${name} ${scenario}. They find these two deals.`,
      [savingAnswer, finalAnswer, `a) ${savingAnswer} b) ${finalAnswer}`][task],
      [...savingSteps, ...(task !== 1 ? [savingAnswer] : []), ...(task !== 0 ? [...priceSteps, finalAnswer] : [])].join("\n"),
      {
        marks: [2, 4, 5][task], responseSize: task === 2 ? "large" : "medium", boxedWorking: true,
        personName: name, styleId: `discount-offers-${index % discountOfferScenarios.length}`,
        visual: `<div class="comparison-layout discount-offers">${labels.map((label, i) => `<div class="quote-card"><strong>${label}</strong><span>${pounds(deals[i].price)}${unit}</span><span class="offer-discount">${discountLabel(discounts[i])} off</span></div>`).join("")}</div>`,
        followUp: task === 0 ? savingQuestion : task === 1 ? finalQuestion : "",
        ...(task === 2 ? { parts: [`a) ${savingQuestion}`, `b) ${finalQuestion}`] } : {})
      }
    );
  }},
  simplifyRatio: { group: "Ratio & proportion", label: "Simplifying ratios", make: (d, index = 0) => {
    const a = randInt(1, [6, 10, 15][difficultyScale[d] - 1]), b = randInt(1, [6, 10, 15][difficultyScale[d] - 1]), factor = randInt(2, 8);
    const text = styleAt([
      `Simplify the ratio ${a * factor}:${b * factor}.`,
      `A recipe uses ingredients in the ratio ${a * factor}:${b * factor}. Write the ratio in its simplest form.`,
      `A group has ${a * factor} adults and ${b * factor} children. Simplify the ratio adults:children.`,
      `Reduce the ratio ${a * factor}:${b * factor} to its simplest form.`,
      `A mocktail uses juice and lemonade in the ratio ${a * factor}:${b * factor}. Simplify the ratio.`,
      `A holiday photo album has ${a * factor} beach photos and ${b * factor} city photos. Simplify the ratio beach:city.`,
      `A Christmas display uses ${a * factor} gold baubles and ${b * factor} red baubles. Simplify the ratio gold:red.`,
      `A party bag contains ${a * factor} sweets and ${b * factor} stickers. Simplify the ratio sweets:stickers.`
    ], index);
    return question(text, `${a / gcd(a,b)}:${b / gcd(a,b)}`, `Divide both parts by ${factor * gcd(a,b)} to get ${a / gcd(a,b)}:${b / gcd(a,b)}.`, { styleId: `simplify-ratio-${index % 8}` });
  }},
  sharingRatio: { group: "Ratio & proportion", label: "Sharing in ratios", make: (d, index = 0) => {
    const a = randInt(1, 5), b = randInt(1, 5), unit = randInt(3, [10, 20, 40][difficultyScale[d] - 1]), total = (a + b) * unit;
    const contexts = [
      { text: `${money(total)} is shared between two clubs in the ratio ${a}:${b}. How much does each club receive?`, answer: `${money(a * unit)} and ${money(b * unit)}`, unitText: money(unit), totalText: money(total) },
      { text: `${total} leaflets are split between morning and afternoon volunteers in the ratio ${a}:${b}. How many leaflets does each group get?`, answer: `${a * unit} and ${b * unit}`, unitText: unit, totalText: total },
      { text: `A grant of ${money(total)} is shared between equipment and coaching in the ratio ${a}:${b}. How much is spent on each?`, answer: `${money(a * unit)} and ${money(b * unit)}`, unitText: money(unit), totalText: money(total) },
      { text: `${total} minutes of room hire is divided between two classes in the ratio ${a}:${b}. How many minutes does each class get?`, answer: `${a * unit} minutes and ${b * unit} minutes`, unitText: unit, totalText: total },
      { text: `${money(total)} for a party is split between food and decorations in the ratio ${a}:${b}. How much is spent on each?`, answer: `${money(a * unit)} and ${money(b * unit)}`, unitText: money(unit), totalText: money(total) },
      { text: `${total} holiday photos are shared between a printed album and an online album in the ratio ${a}:${b}. How many photos go in each?`, answer: `${a * unit} and ${b * unit}`, unitText: unit, totalText: total },
      { text: `${money(total)} of Christmas shopping money is split between gifts and food in the ratio ${a}:${b}. How much goes to each?`, answer: `${money(a * unit)} and ${money(b * unit)}`, unitText: money(unit), totalText: money(total) },
      { text: `${total} raffle tickets are shared between two sellers in the ratio ${a}:${b}. How many tickets does each seller get?`, answer: `${a * unit} and ${b * unit}`, unitText: unit, totalText: total }
    ];
    const scenario = styleAt(contexts, index);
    return question(scenario.text, scenario.answer, `Total parts = ${a} + ${b} = ${a+b}. One part = ${scenario.totalText} ÷ ${a+b} = ${scenario.unitText}. Shares are ${a} parts and ${b} parts.`, { styleId: `sharing-ratio-${index % contexts.length}` });
  }},
  shopping: { group: "Money", label: "Shopping & change", make: (d, index = 0) => {
    const price = tidy(randInt(100, [800, 2500, 6000][difficultyScale[d] - 1]) / 100), qty = randInt(2, 5), paid = Math.ceil(price * qty / 10) * 10, total = tidy(price * qty);
    const item = styleAt(["birthday candles", "beach towels", "Christmas baubles", "picnic sandwiches", "plant pots", "wedding favours", "travel adapters", "photo frames"], index);
    const name = nameAt(index, 5);
    const text = styleAt([
      `${name} buys ${qty} ${item} costing ${money(price)} each and pays with ${money(paid)}. How much change should they receive?`,
      `A party organiser buys ${qty} ${item} at ${money(price)} each. They pay ${money(paid)}. Work out the change.`,
      `A Christmas shopper buys ${qty} ${item} for ${money(price)} each. They pay with ${money(paid)}. How much change is due?`,
      `${name} pays ${money(paid)} for ${qty} ${item} before going on holiday. Each one costs ${money(price)}. Calculate the change.`,
      `A market stall sells ${qty} ${item} for ${money(price)} each. A customer pays ${money(paid)}. What change should be given?`,
      `A wedding planner buys ${qty} ${item} at ${money(price)} each and pays ${money(paid)}. How much money is left?`,
      `A neighbour buys ${qty} ${item} for a summer barbecue. Each costs ${money(price)} and they pay ${money(paid)}. Find the change.`,
      `A parent buys ${qty} ${item} for a school event at ${money(price)} each. They pay ${money(paid)}. How much change should they get?`
    ], index);
    return question(text, money(paid - total), `${qty} × ${money(price)} = ${money(total)}. ${money(paid)} − ${money(total)} = ${money(paid - total)}.`, { styleId: `shopping-${index % 8}`, personName: [0, 3].includes(index % 8) ? name : null });
  }},
  budgets: { group: "Money", label: "Budgets", make: (d, index = 0) => {
    const rent = randInt(5, 15) * 20, food = randInt(3, 10) * 20, travel = randInt(2, 8) * 20, left = randInt(2, [8, 18, 30][difficultyScale[d] - 1]) * 20, income = rent + food + travel + left;
    const text = styleAt([
      `Someone is planning a birthday party with a budget of ${money(income)}. They spend ${money(rent)} on room hire, ${money(food)} on food and ${money(travel)} on decorations. How much is left?`,
      `A family is going on holiday with ${money(income)} spending money. They spend ${money(rent)} on airport parking, ${money(food)} on excursions and ${money(travel)} on travel insurance. How much remains?`,
      `A Christmas shopper has ${money(income)}. They spend ${money(rent)} on presents, ${money(food)} on food and ${money(travel)} on wrapping paper and cards. How much is left?`,
      `A couple is planning a wedding reception with ${money(income)} for extras. They spend ${money(rent)} on flowers, ${money(food)} on favours and ${money(travel)} on transport. How much remains?`,
      `A student is moving into a flat with ${money(income)} saved. They spend ${money(rent)} on kitchen items, ${money(food)} on bedding and ${money(travel)} on delivery charges. How much is left?`,
      `A family is organising a summer barbecue with ${money(income)}. They spend ${money(rent)} on garden furniture, ${money(food)} on food and ${money(travel)} on drinks. How much remains?`,
      `Someone is decorating a bedroom with a budget of ${money(income)}. They spend ${money(rent)} on paint, ${money(food)} on curtains and ${money(travel)} on shelves. How much is left?`,
      `A group is planning a weekend away with ${money(income)}. They spend ${money(rent)} on accommodation, ${money(food)} on train tickets and ${money(travel)} on activities. How much remains?`,
      `A parent is buying school uniform with ${money(income)} available. They spend ${money(rent)} on shoes, ${money(food)} on shirts and ${money(travel)} on a coat. How much is left?`,
      `A person is setting up a small home office with ${money(income)}. They spend ${money(rent)} on a desk, ${money(food)} on a chair and ${money(travel)} on stationery. How much remains?`
    ], index);
    return question(text, money(left), `Total spending = ${money(rent)} + ${money(food)} + ${money(travel)} = ${money(rent+food+travel)}. Remaining = ${money(income)} − ${money(rent+food+travel)} = ${money(left)}.`, { styleId: `budgets-${index % 10}`, quality: { nonNegative: true, value: left } });
  }},
  subscriptionCompare: { group: "Money", label: "Contract comparison", make: (d, index = 0) => {
    const currentMonthly = tidy(randStep(2500, [4500, 6500, 9000][difficultyScale[d]-1], 50) / 100);
    const joiningFee = randStep(1500, [4000, 7000, 10000][difficultyScale[d]-1], 500) / 100;
    const newMonthly = tidy(Math.max(15, currentMonthly - randStep(200, 900, 50) / 100));
    const months = 12;
    const currentTotal = currentMonthly * months;
    const newTotal = joiningFee + newMonthly * months;
    const saving = tidy(currentTotal - newTotal);
    const service = styleAt(["phone contract", "gym membership", "broadband package", "music subscription", "meal delivery plan", "streaming package", "insurance policy", "cloud storage plan"], index);
    const supplier = styleAt(["company", "provider", "supplier", "service", "new offer", "alternative plan", "comparison deal", "new contract"], index);
    const name = nameAt(index, 8);
    return question(`${name} currently pays ${money(currentMonthly)} per month for a ${service}. A new ${supplier} charges a joining fee of ${money(joiningFee)} plus ${money(newMonthly)} per month for a minimum contract of 1 year. Will changing save money? Explain your answer.`, `${saving > 0 ? "Yes" : "No"}; ${saving > 0 ? `saves ${money(saving)}` : `costs ${money(Math.abs(saving))} more`}`, `Current yearly cost = 12 × ${money(currentMonthly)} = ${money(currentTotal)}. New yearly cost = ${money(joiningFee)} + 12 × ${money(newMonthly)} = ${money(newTotal)}. Difference = ${money(Math.abs(saving))}.`, {
      marks: 3,
      responseSize: "large",
      styleId: `subscription-compare-${index % 8}`,
      personName: name,
      parts: ["Calculate the current yearly cost.", "Calculate the new yearly cost.", "State whether changing saves money."]
    });
  }},
  sharedBillCheck: { group: "Money", label: "Shared bill check", make: (d, index = 0) => {
    const people = randInt(3, [5, 8, 12][difficultyScale[d]-1]);
    const share = tidy(randStep(1200, [3500, 5500, 7500][difficultyScale[d]-1], 25) / 100);
    const bill = tidy(people * share);
    const suggested = tidy(share + pick([-1, 0, 1]) * randStep(25, 150, 25) / 100);
    const correct = suggested === share;
    const scenario = styleAt([
      `${people} friends share a restaurant bill of ${money(bill)} equally.`,
      `${people} learners share the cost of a taxi, which is ${money(bill)} in total.`,
      `${people} people split the cost of tickets costing ${money(bill)} altogether.`,
      `${people} colleagues share a lunch order costing ${money(bill)}.`,
      `${people} relatives share the cost of a holiday transfer costing ${money(bill)}.`,
      `${people} friends share the cost of party food costing ${money(bill)}.`,
      `${people} neighbours split the cost of Christmas lights costing ${money(bill)}.`,
      `${people} people share a bowling booking costing ${money(bill)}.`
    ], index);
    return question(`${scenario} One person thinks each person should pay ${money(suggested)}. Is this correct?`, `${correct ? "Yes" : "No"}; each should pay ${money(share)}`, `${money(bill)} ÷ ${people} = ${money(share)}. Compare this with ${money(suggested)}.`, {
      marks: 3,
      responseSize: "medium",
      styleId: `shared-bill-${index % 8}`
    });
  }},
  bestBuys: { group: "Money", label: "Best buys", make: (d, index = 0) => {
    const qtyA = pick([4,5,6]), priceA = tidy(randInt(350, 850)/100), qtyB = qtyA+pick([2,3,4]), priceB = tidy(randInt(Math.ceil(priceA*100), Math.ceil(priceA*180))/100), unitA=priceA/qtyA, unitB=priceB/qtyB;
    const item = styleAt(["batteries", "tins of soup", "bottles of water", "exercise books", "snack bars", "party plates", "sun cream bottles", "Christmas crackers", "dog food pouches", "coffee pods"], index);
    return question(`Pack A contains ${qtyA} ${item} for ${money(priceA)}. Pack B contains ${qtyB} ${item} for ${money(priceB)}. Which is the better buy?`, unitA < unitB ? "Pack A" : "Pack B", `Pack A: ${money(priceA)} ÷ ${qtyA} = ${money(unitA)} each. Pack B: ${money(priceB)} ÷ ${qtyB} = ${money(unitB)} each. ${unitA < unitB ? "Pack A" : "Pack B"} has the lower unit price.`, { styleId: `best-buy-${index % 10}` });
  }},
  profit: { group: "Money", label: "Profit & loss", make: (d, index = 0) => {
    const cost = randInt(5, [20, 50, 100][difficultyScale[d]-1])*5, selling = cost + randInt(-Math.floor(cost/4), Math.floor(cost/2)), diff=selling-cost;
    const item = styleAt(["bike", "phone", "set of tools", "market stall item", "piece of furniture", "festival ticket", "designer handbag", "gaming console", "vintage lamp", "holiday voucher"], index);
    return question(`A trader buys a ${item} for ${money(cost)} and sells it for ${money(selling)}. State the profit or loss.`, `${diff >= 0 ? "Profit" : "Loss"} of ${money(Math.abs(diff))}`, `${money(selling)} − ${money(cost)} = ${signedMoney(diff)}. This is a ${diff >= 0 ? "profit" : "loss"} of ${money(Math.abs(diff))}.`, { styleId: `profit-${index % 10}` });
  }},
  simpleInterest: { group: "Money", label: "Simple interest", make: (d, index = 0) => {
    const principal = randStep(200, [1000, 5000, 20000][difficultyScale[d]-1], 10);
    const rate = pick([2, 3, 4, 5, 6]);
    const years = randInt(1, [1, 3, 5][difficultyScale[d]-1]);
    const interest = principal * rate / 100 * years;
    const final = principal + interest;
    const name = nameAt(index, 11);
    const text = styleAt([
      `A savings account contains ${money(principal)} and pays ${rate}% simple interest per year. How much will be in the account after ${years} ${years === 1 ? "year" : "years"}?`,
      `${name} invests ${money(principal)} at ${rate}% simple interest each year. What is the value after ${years} ${years === 1 ? "year" : "years"}?`,
      `A credit union pays ${rate}% simple interest per year on ${money(principal)}. Calculate the total after ${years} ${years === 1 ? "year" : "years"}.`,
      `An account starts with ${money(principal)}. It earns ${rate}% simple interest each year for ${years} ${years === 1 ? "year" : "years"}. Work out the final amount.`
    ], index);
    return question(text, money(final), `Interest = ${rate}% of ${money(principal)} × ${years} = ${money(interest)}. Final amount = ${money(principal)} + ${money(interest)} = ${money(final)}.`, {
      marks: 3,
      responseSize: "medium",
      styleId: `simple-interest-${index % 4}`,
      personName: index % 4 === 1 ? name : null
    });
  }},
  time: { group: "Time", label: "Duration & clocks", make: (d, index = 0) => {
    const startH=randInt(7,16), startM=pick([0,10,15,20,30,45]), duration=randInt(2,[8,18,30][difficultyScale[d]-1])*15, total=startH*60+startM+duration, endH=Math.floor(total/60)%24,endM=total%60;
    const activity = styleAt(["course", "film", "train journey", "workshop", "sports session", "airport transfer", "wedding reception", "Christmas market visit", "birthday party", "hospital appointment"], index);
    const startTime = formatClock(startH * 60 + startM), finishTime = formatClock(total);
    return question(`A ${activity} starts at ${startTime} and lasts ${duration} minutes. What time does it finish?`, finishTime, `Add ${duration} minutes to ${startTime}. The finish time is ${finishTime}.`, { styleId: `time-${index % 10}` });
  }},
  conversions: { group: "Measures", label: "Metric conversions", make: (d, index = 0) => {
    const type=pick(["length","weight","capacity"]), units={length:["m","cm",100],weight:["kg","g",1000],capacity:["litres","ml",1000]}[type], value=randInt(2,[10,25,50][difficultyScale[d]-1]);
    const text = styleAt([
      `Convert ${value} ${units[0]} into ${units[1]}.`,
      `A label shows ${value} ${units[0]}. Write this in ${units[1]}.`,
      `A measurement is ${value} ${units[0]}. Convert it to ${units[1]}.`,
      `For a stock sheet, change ${value} ${units[0]} into ${units[1]}.`,
      `A holiday luggage note shows ${value} ${units[0]}. Convert this to ${units[1]}.`,
      `A party recipe lists ${value} ${units[0]}. Write this amount in ${units[1]}.`,
      `A Christmas delivery label shows ${value} ${units[0]}. Convert it into ${units[1]}.`,
      `A garden plan uses ${value} ${units[0]}. Change this to ${units[1]}.`
    ], index);
    return question(text, `${value*units[2]} ${units[1]}`, `${value} × ${units[2]} = ${value*units[2]} ${units[1]}.`, { styleId: `conversions-${index % 8}` });
  }},
  perimeter: { group: "Geometry", label: "Perimeter", make: (d, index = 0) => {
    const l=randInt(3,[12,25,50][difficultyScale[d]-1]),w=randInt(2,l);
    const place = styleAt(["garden", "playground", "car park", "sports court", "room", "party marquee", "hotel terrace", "Christmas ice rink", "vegetable patch", "market stall pitch"], index);
    return question(`A rectangular ${place} is ${l} m long and ${w} m wide. What is its perimeter?`, `${2*(l+w)} m`, `Perimeter = 2 × (${l} + ${w}) = ${2*(l+w)} m.`, { styleId: `perimeter-${index % 10}` });
  }},
  area: { group: "Geometry", label: "Area", make: (d, index = 0) => {
    const l=randInt(3,[12,25,50][difficultyScale[d]-1]),w=randInt(2,l);
    const place = styleAt(["floor", "garden", "wall", "playing field", "patio", "dance floor", "hotel room", "market stall", "wrapping paper sheet", "picnic blanket"], index);
    return question(`A rectangular ${place} is ${l} m by ${w} m. What is its area?`, `${l*w} m²`, `Area = length × width = ${l} × ${w} = ${l*w} m².`, { styleId: `area-${index % 10}` });
  }},
  volume: { group: "Geometry", label: "Volume", make: (d, index = 0) => {
    const l=randInt(2,[6,10,15][difficultyScale[d]-1]),w=randInt(2,l),h=randInt(2,[6,10,15][difficultyScale[d]-1]);
    const item = styleAt(["container", "gift box", "storage crate", "fish tank", "parcel", "suitcase insert", "cake box", "Christmas hamper box", "toy box", "cool bag"], index);
    return question(`A cuboid ${item} measures ${l} cm by ${w} cm by ${h} cm. What is its volume?`, `${l*w*h} cm³`, `Volume = ${l} × ${w} × ${h} = ${l*w*h} cm³.`, { styleId: `volume-${index % 10}` });
  }},
  angles: { group: "Geometry", label: "Angles", make: (d, index = 0) => {
    const total=pick([90,180,360]), a=randInt(10,total-20), b=d==="Easy" ? null : randInt(10,total-a-10), missing=total-a-(b||0);
    const text = styleAt([
      `Angles ${a}°${b ? `, ${b}°` : ""} and x add up to ${total}°. Find x.`,
      `In a diagram, angles ${a}°${b ? ` and ${b}°` : ""} are shown. The total is ${total}°. Work out the missing angle x.`,
      `A set of angles has a total of ${total}°. The known angles are ${a}°${b ? ` and ${b}°` : ""}. Find the missing angle.`,
      `Calculate x when ${a}°${b ? ` + ${b}°` : ""} + x = ${total}°.`
    ], index);
    return question(text, `${missing}°`, `x = ${total}° − ${a}°${b ? ` − ${b}°` : ""} = ${missing}°.`, { styleId: `angles-${index % 4}` });
  }},
  averages: { group: "Statistics", label: "Mean, median, mode & range", make: (d, index = 0) => {
    const type=pick(["mean","median","range"]), count=d==="Easy"?5:7, nums=Array.from({length:count},()=>randInt(2,[12,25,50][difficultyScale[d]-1])).sort((a,b)=>a-b);
    const context = styleAt(["quiz scores", "daily step totals", "delivery counts", "temperatures", "holiday spending amounts", "party guest replies", "Christmas shop takings", "gym class numbers"], index);
    if(type==="mean"){ const sum=nums.reduce((a,b)=>a+b,0); nums[nums.length-1]+= (count-(sum%count))%count; const s=nums.reduce((a,b)=>a+b,0); return question(`Find the mean of these ${context}: ${nums.join(", ")}.`, s/count, `Total = ${s}. There are ${count} values. ${s} ÷ ${count} = ${s/count}.`, { styleId: `averages-mean-${index % 8}` });}
    if(type==="median") return question(`Find the median of these ${context}: ${nums.join(", ")}.`, nums[Math.floor(count/2)], `The values are in order. The middle value is ${nums[Math.floor(count/2)]}.`, { styleId: `averages-median-${index % 8}` });
    return question(`Find the range of these ${context}: ${nums.join(", ")}.`, nums[count-1]-nums[0], `Range = highest − lowest = ${nums[count-1]} − ${nums[0]} = ${nums[count-1]-nums[0]}.`, { styleId: `averages-range-${index % 8}` });
  }},
  probability: { group: "Probability", label: "Basic probability", make: (d, index = 0) => {
    const red=randInt(1,[5,10,20][difficultyScale[d]-1]),blue=randInt(1,[5,10,20][difficultyScale[d]-1]),total=red+blue;
    const contexts = [
      { text: `A bag contains ${red} red counters and ${blue} blue counters. What is the probability of choosing a red counter?`, item: "red" },
      { text: `A box contains ${red} winning tickets and ${blue} non-winning tickets. What is the probability of choosing a winning ticket?`, item: "winning" },
      { text: `A jar contains ${red} blue tokens and ${blue} green tokens. What is the probability of choosing a blue token?`, item: "blue" },
      { text: `A pile contains ${red} labelled cards and ${blue} blank cards. What is the probability of choosing a labelled card?`, item: "labelled" },
      { text: `A party game has ${red} gold envelopes and ${blue} silver envelopes. What is the probability of choosing a gold envelope?`, item: "gold" },
      { text: `A holiday prize draw has ${red} beach vouchers and ${blue} city vouchers. What is the probability of choosing a beach voucher?`, item: "beach" },
      { text: `A Christmas raffle has ${red} star tickets and ${blue} tree tickets. What is the probability of choosing a star ticket?`, item: "star" },
      { text: `A cafe loyalty box has ${red} free-drink cards and ${blue} discount cards. What is the probability of choosing a free-drink card?`, item: "free-drink" }
    ];
    const scenario = styleAt(contexts, index);
    return question(scenario.text, simplify(red,total), `There are ${total} items altogether. Probability = favourable outcomes ÷ total = ${red}/${total} = ${simplify(red,total)}.`, { styleId: `probability-${index % contexts.length}` });
  }},
  probabilityScale: { group: "Probability", label: "Probability scale", make: (d, index = 0) => {
    const favourable = pick([1, 2, 3, 4, 5]);
    const answer = simplify(favourable, 6);
    const text = styleAt([
      `A fair dice is rolled. A player wins if it lands on one of ${favourable} winning numbers. What is the probability of winning? Show where this belongs on the probability scale.`,
      `A quiz has 6 equally likely question cards. ${favourable} cards are bonus cards. What is the probability of choosing a bonus card? Show where this belongs on the probability scale.`,
      `A spinner has 6 equal sections. ${favourable} sections are shaded. What is the probability of landing on a shaded section? Show where this belongs on the probability scale.`,
      `A bag has 6 equally likely tokens. ${favourable} tokens win a prize. What is the probability of winning? Show where this belongs on the probability scale.`,
      `A party game has 6 envelopes. ${favourable} envelopes contain a voucher. What is the probability of choosing a voucher? Show where this belongs on the probability scale.`,
      `A holiday activity wheel has 6 equal sections. ${favourable} sections say "free activity". What is the probability of landing on free activity? Show where this belongs on the probability scale.`,
      `A Christmas raffle has 6 equal ticket colours. ${favourable} colours win a small prize. What is the probability of winning? Show where this belongs on the probability scale.`,
      `A cafe promotion has 6 scratch cards. ${favourable} cards give a discount. What is the probability of getting a discount? Show where this belongs on the probability scale.`
    ], index);
    return question(text, answer, `There are ${favourable} favourable outcomes out of 6 equally likely outcomes, so the probability is ${favourable}/6 = ${answer}.`, {
      marks: 2,
      responseSize: "medium",
      styleId: `probability-scale-${index % 8}`,
      visual: `<div class="probability-scale"><span>Impossible<br>0</span><i></i><span>Even chance<br>1/2</span><i></i><span>Certain<br>1</span></div>`
    });
  }},
  probabilityComparison: { group: "Probability", label: "Comparing chances on a scale", make: (d, index = 0) => {
    const [intro, group, event] = styleAt(probabilityComparisonScenarios, index);
    const labels = ["A", "B", "C"].map(letter => `${group} ${letter}`);
    const intervals = d === "Easy" ? 10 : d === "Medium" ? 20 : pick([12, 20]);
    const pool = Array.from({ length: intervals - 1 }, (_, i) => i + 1);
    const ticks = labels.map(() => pool.splice(randInt(0, pool.length - 1), 1)[0]);
    const fractions = ticks.map(tick => d === "Easy" ? `${tick}/${intervals}` : simplify(tick, intervals));
    const winner = ticks.indexOf(Math.max(...ticks));
    const target = randInt(0, labels.length - 1);
    const point = `Mark tick ${ticks[target]} after 0 to show ${fractions[target]}.`;
    const comparison = labels.map((label, i) => `${label}: ${ticks[i]}/${intervals}`).join("; ");
    return question(
      `${intro}\n${labels.map((label, i) => `${label}: ${fractions[i]}`).join("\n")}`,
      `a) ${labels[winner]}. b) Mark ${fractions[target]}.`,
      `a) Compare the chances using the same denominator: ${comparison}. ${labels[winner]} has the largest numerator, so it is the most likely.\nb) The scale has ${intervals} equal intervals. ${point}`,
      {
        marks: 2, responseSize: "small", boxedWorking: true,
        styleId: `probability-comparison-${index % probabilityComparisonScenarios.length}`,
        parts: [`a) Which ${group.toLowerCase()} is most likely to ${event}?`, `b) Mark the probability for ${labels[target]} on the scale below.`],
        scaleResponse: { intervals, tick: ticks[target], fraction: fractions[target] }
      }
    );
  }},
  fractionConversionTable: { group: "Fractions", label: "Fraction, decimal & percentage", make: (difficulty, index = 0) => {
    const options = [[1,2],[1,4],[3,4],[1,5],[2,5]], [n, den] = pick(options), decimal = n/den, percentage = decimal*100;
    const text = styleAt([
      `Complete the table to show this fraction as a decimal and a percentage.`,
      `Fill in the missing decimal and percentage for this fraction.`,
      `A learner starts a conversion table. Complete the missing entries.`,
      `Convert the fraction in the table into a decimal and a percentage.`
    ], index);
    return question(text, `${decimal} and ${percentage}%`, `${n} ÷ ${den} = ${decimal}. Multiply the decimal by 100 to get ${percentage}%.`, {
      marks: 2, responseSize: "small", styleId: `fraction-conversion-${index % 4}`, visual: `<table class="data-table conversion-table"><thead><tr><th>Fraction</th><th>Decimal</th><th>Percentage</th></tr></thead><tbody><tr><td>${n}/${den}</td><td class="blank-cell"></td><td class="blank-cell"></td></tr></tbody></table>`
    });
  }},
  salesTable: { group: "Statistics", label: "Reading and ordering a table", make: (d, index = 0) => {
    const headings = styleAt([
      ["January","February","March","April","May"],
      ["Monday","Tuesday","Wednesday","Thursday","Friday"],
      ["Shop A","Shop B","Shop C","Shop D","Shop E"],
      ["Week 1","Week 2","Week 3","Week 4","Week 5"]
    ], index);
    const context = styleAt(["sales", "takings", "donations", "fundraising totals", "holiday booking income", "party ticket income", "Christmas stall takings", "cafe income"], index);
    const values = [];
    while (values.length < headings.length) {
      const value = randInt(35, [90,160,250][difficultyScale[d]-1])*100;
      if (!values.includes(value)) values.push(value);
    }
    const highest = Math.max(...values), lowest = Math.min(...values);
    return question(`Use the ${context} table to answer both questions.`, `${headings[values.indexOf(highest)]}; ${money(highest-lowest)}`, `The highest value is ${money(highest)}, in ${headings[values.indexOf(highest)]}. Range = ${money(highest)} − ${money(lowest)} = ${money(highest-lowest)}.`, {
      marks: 3, responseSize: "medium",
      styleId: `sales-table-${index % 8}`,
      visual: `<table class="data-table"><thead><tr>${headings.map(m => `<th>${m.slice(0,6)}</th>`).join("")}</tr></thead><tbody><tr>${values.map(v => `<td>${money(v)}</td>`).join("")}</tr></tbody></table>`,
      parts: [`a) Which heading has the highest value?`, `b) What is the range of the figures?`],
      quality: { uniqueValues: true, values }
    });
  }},
  reviewSummaryTable: { group: "Statistics", label: "Complete a summary table", make: (d, index = 0) => {
    const total = pick([100, 200, 250]);
    const excellentPct = pick([20, 25, 30, 40, 45]);
    const excellent = total * excellentPct / 100;
    const good = randStep(total * 0.25, total * 0.45, 5);
    const average = total - excellent - good;
    const goodPct = good / total * 100;
    const averagePct = average / total * 100;
    const subject = styleAt(["a new product", "a training course", "a customer service survey", "a college event", "a hotel stay", "a party venue", "a Christmas market", "a takeaway order"], index);
    return question(`A website received ${total} reviews for ${subject}. ${excellentPct}% rated it excellent. ${good} rated it good. The remainder rated it average. Complete the summary table.`, `Excellent: ${excellent}; Good: ${goodPct}%; Average: ${average} and ${averagePct}%`, `Excellent score = ${excellentPct}% of ${total} = ${excellent}. Average score = ${total} - ${excellent} - ${good} = ${average}. Good percentage = ${good}/${total} × 100 = ${goodPct}%. Average percentage = ${average}/${total} × 100 = ${averagePct}%.`, {
      marks: 3,
      responseSize: "large",
      styleId: `review-summary-${index % 8}`,
      visual: `<table class="data-table"><thead><tr><th>Rating</th><th>Score</th><th>Percentage</th></tr></thead><tbody><tr><td>Excellent</td><td class="blank-cell"></td><td>${excellentPct}%</td></tr><tr><td>Good</td><td>${good}</td><td class="blank-cell"></td></tr><tr><td>Average</td><td class="blank-cell"></td><td class="blank-cell"></td></tr></tbody></table>`
    });
  }},
  ratioPercentageTable: { group: "Statistics", label: "Two-way tables: ratio and percentages", make: (d, index = 0) => {
    const [intro, unit, rows, columns] = styleAt(twoWayTableScenarios, index);
    const ratios = { Easy: [[2, 1], [3, 1], [1, 4]], Medium: [[2, 3], [3, 2], [4, 1], [5, 3]], Hard: [[3, 4], [4, 3], [5, 3], [5, 4], [7, 2]] };
    const percentages = { Easy: [10, 20, 50], Medium: [5, 15, 25, 30, 40, 75], Hard: [12, 16, 18, 24, 28, 32, 36] };
    const ratio = pick(ratios[d]);
    const percent = pick(percentages[d]);
    const percents = [percent, pick(percentages[d].filter(value => value !== percent))];
    const givenColumn = [0, d === "Hard" || (d === "Medium" && randInt(0, 1)) ? 1 : 0];
    // Choose a part size divisible by what each percentage calculation needs.
    const step = ratio.reduce((multiple, parts, i) => {
      const needed = 100 / gcd(100, parts * percents[i]);
      return multiple * needed / gcd(multiple, needed);
    }, d === "Easy" ? 10 : 1);
    const part = step * randInt(Math.ceil(25 / step), Math.floor(250 / step));
    const totals = ratio.map(parts => parts * part);
    const total = totals[0] + totals[1];
    const cells = totals.map((rowTotal, i) => {
      const given = rowTotal * percents[i] / 100;
      const other = rowTotal - given;
      return givenColumn[i] === 0 ? [given, other, rowTotal] : [other, given, rowTotal];
    });
    const columnTotals = cells[0].map((value, i) => value + cells[1][i]);
    const completed = [...cells, columnTotals];
    const headings = [unit, ...columns, "Total"];
    const labels = [...rows, "Total"];
    const prompt = [
      intro.replace("{total}", total),
      `The ratio of the "${rows[0]}" group to the "${rows[1]}" group is ${ratio.join(" : ")}.`,
      ...rows.map((row, i) => `In the "${row}" group, ${percents[i]}% are in the "${columns[givenColumn[i]]}" column. The rest are in "${columns[1 - givenColumn[i]]}".`),
      "Complete the table.",
      ...(d === "Easy" ? ["Start by finding the value of one part of the ratio."] : [])
    ];
    const solution = [
      `There are ${ratio[0]} + ${ratio[1]} = ${ratio[0] + ratio[1]} parts. One part is ${total} ÷ ${ratio[0] + ratio[1]} = ${part}.`,
      ...rows.map((row, i) => {
        const col = givenColumn[i];
        return `${row}: ${ratio[i]} × ${part} = ${totals[i]}. ${percents[i]}% of ${totals[i]} = ${cells[i][col]} (${columns[col]}). The rest: ${totals[i]} − ${cells[i][col]} = ${cells[i][1 - col]} (${columns[1 - col]}).`;
      }),
      `Add the columns: ${cells[0][0]} + ${cells[1][0]} = ${columnTotals[0]}; ${cells[0][1]} + ${cells[1][1]} = ${columnTotals[1]}. Together: ${columnTotals[0]} + ${columnTotals[1]} = ${total}.`
    ];
    return question(prompt.join("\n"), completed.map((row, i) => `${labels[i]}: ${row.join(", ")}`).join("; "), solution.join("\n"), {
      marks: 5, responseSize: "large",
      styleId: `ratio-percentage-table-${index % twoWayTableScenarios.length}`,
      visual: twoWayTable(headings, labels, [[null, null, null], [null, null, null], [null, null, d === "Easy" ? total : null]]),
      answerVisual: twoWayTable(headings, labels, completed)
    });
  }},
  meanRangeCompare: { group: "Statistics", label: "Mean and range comparison", make: (d, index = 0) => {
    const count = 7;
    const values = Array.from({ length: count }, () => randInt(10, [80, 180, 260][difficultyScale[d]-1])).sort((a,b)=>a-b);
    const sum = values.reduce((a,b)=>a+b,0);
    values[count - 1] += (count - (sum % count)) % count;
    values.sort((a,b)=>a-b);
    const total = values.reduce((a,b)=>a+b,0);
    const mean = total / count;
    const range = values[count-1] - values[0];
    const oldMean = mean + pick([-12, -8, 8, 12]);
    const oldRange = Math.max(5, range + pick([-15, -10, 10, 15]));
    const meanClaim = mean < oldMean;
    const rangeClaim = range < oldRange;
    const context = styleAt([
      `A learner records these study times over seven days`,
      `A cafe records the number of lunches sold each day for seven days`,
      `A sports club records attendance at seven sessions`,
      `A delivery team records the number of parcels delivered over seven days`,
      `A family records their holiday spending over seven days`,
      `A party organiser records guest replies over seven days`,
      `A shop records Christmas gift sales over seven days`,
      `A gym records class bookings over seven days`
    ], index);
    return question(`${context}: ${values.join("  ")}. Last year the mean was ${oldMean} and the range was ${oldRange}. They think both the mean and range are lower this year. Are they correct?`, `${meanClaim && rangeClaim ? "Yes" : "No"}; mean ${mean}, range ${range}`, `Mean = ${total} ÷ ${count} = ${mean}. Range = ${values[count-1]} - ${values[0]} = ${range}. Compare these with last year's mean of ${oldMean} and range of ${oldRange}.`, {
      marks: 3,
      responseSize: "large",
      styleId: `mean-range-${index % 8}`,
      parts: ["Calculate this year's mean.", "Calculate this year's range.", "State whether the claim is correct."]
    });
  }},
  mixedWeights: { group: "Measures", label: "Mixed-unit total", make: (d, index = 0) => {
    const grams = [randStep(250,900,10), randStep(300,950,10), randStep(400,1200,10)], kilos = [tidy(randInt(4,[12,20,30][difficultyScale[d]-1])/10), tidy(randInt(5,18)/10)];
    const totalG = grams.reduce((a,b)=>a+b,0) + kilos.reduce((a,b)=>a+b,0)*1000;
    const item = styleAt(["parcels loaded into a van", "bags packed for a trip", "ingredients used in a recipe", "items placed on a shelf", "suitcases checked in at an airport", "party food trays", "Christmas hampers", "gardening supplies"], index);
    return question(`These ${item} have the weights shown. Calculate their total weight. Give your answer in kilograms.`, `${tidy(totalG/1000)} kg`, `${grams.join(" g + ")} g, plus ${kilos.join(" kg + ")} kg. Convert all values to kilograms and add them: ${tidy(totalG/1000)} kg.`, {
      marks: 3, responseSize: "large", styleId: `mixed-weights-${index % 8}`, visual: `<div class="value-cards">${[...grams.map(v=>`${v} g`),...kilos.map(v=>`${v} kg`)].map(v=>`<span>${v}</span>`).join("")}</div>`,
      quality: { hundredths: true, value: totalG/1000 }
    });
  }},
  compareServices: { group: "Money", label: "Compare service costs", make: (d, index = 0) => {
    const length=randInt(20,[40,70,100][difficultyScale[d]-1]), width=randInt(10,[25,45,60][difficultyScale[d]-1]), area=length*width;
    const rate=pick([3,4,5,6,7,8]), variable=area*rate/100, direction=variable > 30 ? pick([-1,1]) : 1, difference=randInt(3,Math.max(3,Math.floor(variable*0.3))), fixed=tidy(variable + direction*difference), cheaper=fixed<variable?"Clear Cut":"Green Team";
    const job = styleAt(["rectangular field maintained", "community garden cleared", "hall floor cleaned", "patio pressure washed", "party marquee cleaned", "holiday let garden tidied", "Christmas market stall area cleaned", "driveway resurfaced"], index);
    return question(`A community group needs this ${job}. Which company is cheaper? Show enough working to support your decision.`, `${cheaper} (${money(Math.min(fixed,variable))})`, `Area = ${length} × ${width} = ${area} m². Green Team costs ${area} × ${rate}p = ${money(variable)}. Clear Cut costs ${money(fixed)}. Therefore ${cheaper} is cheaper.`, {
      marks: 5, responseSize: "large",
      styleId: `compare-services-${index % 8}`,
      visual: `<div class="comparison-layout"><div class="diagram-card"><strong>Area</strong><span>${length} m × ${width} m</span></div><div class="quote-card"><strong>Clear Cut</strong><span>Fixed price ${money(fixed)}</span></div><div class="quote-card"><strong>Green Team</strong><span>${rate}p per square metre</span></div></div>`
    });
  }},
  journeyFormula: { group: "Time", label: "Formula and journey time", make: (d, index = 0) => {
    const distance=randInt(4,[10,20,35][difficultyScale[d]-1])*10, speed=pick([30,40,50,60]), stops=randInt(1,4), stopMinutes=pick([10,15,20]), travelMinutes=distance/speed*60, startH=randInt(7,12), total=startH*60+travelMinutes+stops*stopMinutes, endH=Math.floor(total/60), endM=total%60;
    const startTime = formatClock(startH * 60), finishTime = formatClock(total);
    const traveller = styleAt(["delivery driver", "courier", "minibus driver", "support worker", "holiday coach driver", "wedding car driver", "airport shuttle driver", "Christmas market organiser"], index);
    return question(`A ${traveller} travels ${distance} miles at an average speed of ${speed} mph and makes ${stops} stops of ${stopMinutes} minutes each. They leave at ${startTime}. What time will they finish?`, finishTime, `Travel time = ${distance} ÷ ${speed} = ${distance/speed} hours (${travelMinutes} minutes). Stops take ${stops} × ${stopMinutes} = ${stops*stopMinutes} minutes. Total time = ${travelMinutes+stops*stopMinutes} minutes, so the finish time is ${finishTime}.`, {
      marks: 5, responseSize: "large", styleId: `journey-formula-${index % 8}`, visual: `<div class="formula-box"><strong>Use the formula</strong><span>time = distance ÷ average speed</span></div>`
    });
  }},
  cookingFormula: { group: "Time", label: "Cooking formula time", make: (d, index = 0) => {
    const people = randInt(6, [12, 20, 30][difficultyScale[d]-1]);
    const gramsEach = pick([100, 125, 150, 175, 200]);
    const weightKg = tidy(people * gramsEach / 1000);
    const cookingMinutes = weightKg * 40 + 15;
    const readyTime = formatClock(randInt(12, 18) * 60);
    const readyMinutes = parseInt(readyTime.split(":")[0], 10) % 12 * 60 + (readyTime.endsWith("pm") ? 12 * 60 : 0);
    const startTime = formatClock(readyMinutes - cookingMinutes);
    const food = styleAt(["meat", "vegetarian roast", "joint of beef", "tray bake", "Christmas turkey", "party lasagne", "holiday cottage roast", "wedding buffet dish"], index);
    const name = nameAt(index, 14);
    return question(`${name} is cooking for ${people} people. Each person will have ${gramsEach}g of ${food}. Use the formula to work out the cooking time, then find the start time if the food needs to be ready at ${readyTime}.`, `${cookingMinutes} minutes; start at ${startTime}`, `Total weight = ${people} × ${gramsEach}g = ${people*gramsEach}g = ${weightKg}kg. Cooking time = ${weightKg} × 40 + 15 = ${cookingMinutes} minutes. Count back ${cookingMinutes} minutes from ${readyTime}: ${startTime}.`, {
      marks: 5,
      responseSize: "large",
      styleId: `cooking-formula-${index % 8}`,
      personName: name,
      visual: `<div class="formula-box"><strong>Use the formula</strong><span>cooking time in minutes = weight in kg × 40 + 15</span></div>`,
      parts: ["Calculate the cooking time.", "What time should cooking start?"]
    });
  }},
  probabilityParts: { group: "Probability", label: "Probability with explanation", make: (d, index = 0) => {
    const mostLikely=randInt(1,5), otherValues=[1,2,3,4,5].filter(value=>value!==mostLikely), extras=[...otherValues].sort(()=>Math.random()-0.5).slice(0,2), values=[mostLikely,mostLikely,mostLikely,mostLikely,...otherValues,...extras].sort(()=>Math.random()-0.5), target=pick(values), count=values.filter(v=>v===target).length;
    const context = styleAt([
      `A spinner has ten equal sections labelled as shown. Answer both questions.`,
      `A game spinner has ten equal sections labelled as shown. Answer both questions.`,
      `A prize wheel has ten equal sections labelled as shown. Answer both questions.`,
      `A classroom spinner has ten equal sections labelled as shown. Answer both questions.`,
      `A party game spinner has ten equal sections labelled as shown. Answer both questions.`,
      `A holiday activity spinner has ten equal sections labelled as shown. Answer both questions.`,
      `A Christmas fair spinner has ten equal sections labelled as shown. Answer both questions.`,
      `A cafe promotion spinner has ten equal sections labelled as shown. Answer both questions.`
    ], index);
    return question(context, `${simplify(count,10)}; ${mostLikely}`, `The number ${target} appears ${count} times out of 10, so its probability is ${simplify(count,10)}. The number ${mostLikely} appears most often, so it has the highest probability.`, {
      marks: 4, responseSize: "large", visual: spinnerVisual(values),
      styleId: `probability-parts-${index % 8}`,
      parts: [`a) What is the probability of landing on ${target}? Give your answer as a fraction in its simplest form.`, `b) Which number has the highest probability? Explain your answer.`],
      quality: { uniqueHighest: true, counts: [1,2,3,4,5].map(value => values.filter(item => item === value).length) }
    });
  }},
  proportionReliability: { group: "Ratio & proportion", label: "Proportion and reliability", make: (d, index = 0) => {
    const knownDistance=pick([4,5,6]), minutesPerMile=randInt(6,10), knownMinutes=knownDistance*minutesPerMile, multiplier=pick({Easy:[2],Medium:[2,3],Hard:[3,4,5]}[d]), target=knownDistance*multiplier, estimate=knownMinutes*multiplier;
    const travel = styleAt([
      { mode: "by bicycle", reason: "traffic, hills or tiredness could change the speed" },
      { mode: "on a walking route", reason: "weather, rests or steeper sections could change the pace" },
      { mode: "on a delivery route", reason: "traffic or extra stops could change the speed" },
      { mode: "on a charity walk", reason: "breaks, terrain or tiredness could change the pace" },
      { mode: "on a holiday cycle route", reason: "traffic, hills or stops for directions could change the speed" },
      { mode: "walking between party venues", reason: "crowds, breaks or route changes could affect the pace" },
      { mode: "on a Christmas delivery route", reason: "traffic, parking or extra stops could change the speed" },
      { mode: "on a sponsored walk", reason: "weather, rests or tiredness could change the pace" }
    ], index);
    const name = nameAt(index, 17);
    return question(`${name} takes ${knownMinutes} minutes to travel ${knownDistance} miles ${travel.mode}. Estimate how long it will take to travel ${target} miles. Give one reason why the estimate may be unreliable.`, `${estimate} minutes; speed may change`, `${knownMinutes} ÷ ${knownDistance} = ${knownMinutes/knownDistance} minutes per mile. ${knownMinutes/knownDistance} × ${target} = ${estimate} minutes. The estimate assumes the same speed throughout, but ${travel.reason}.`, {
      marks: 4, responseSize: "large", parts: [`a) Calculate the estimated time.`, `b) Give one reason why this estimate may be unreliable.`],
      styleId: `proportion-reliability-${index % 8}`,
      personName: name,
      quality: { exactScale: true, start: knownDistance, target }
    });
  }}
};

const noCalculatorKeys = new Set([
  "threeDigitSubtractionRegrouping",
  "fiveDigitSubtractionRegrouping",
  "addition", "subtraction", "multiplication", "division", "negatives", "rounding", "orderOperations", "wordToFigures",
  "simplifyFractions", "fractionAmount", "compareFractions", "orderDecimals", "percentages", "discounts", "discountOffers",
  "simplifyRatio", "sharingRatio", "subscriptionCompare", "simpleInterest", "time", "cookingFormula", "conversions", "perimeter", "area", "angles",
  "averages", "probability", "probabilityScale", "probabilityComparison", "fractionConversionTable", "salesTable", "reviewSummaryTable", "ratioPercentageTable", "meanRangeCompare", "probabilityParts"
]);
const calculatorKeys = new Set([
  "decimalCalculations", "increase", "discounts", "discountOffers", "shopping", "budgets", "bestBuys", "profit", "sharedBillCheck",
  "volume", "mixedWeights", "compareServices", "journeyFormula", "proportionReliability", "ratioPercentageTable"
]);
const variedFormatKeys = ["fractionConversionTable", "salesTable", "reviewSummaryTable", "ratioPercentageTable", "meanRangeCompare", "mixedWeights", "compareServices", "subscriptionCompare", "sharedBillCheck", "simpleInterest", "journeyFormula", "cookingFormula", "probabilityParts", "probabilityScale", "probabilityComparison", "proportionReliability", "orderOperations", "wordToFigures", "discountOffers"];
const groupMixedPrefix = "mixed-group:";

const state = { questions: [], topicKey: "mixed", difficulty: "Medium", calculatorMode: "Mixed", view: "worksheet" };
const els = {
  form: document.querySelector("#generator-form"), topic: document.querySelector("#topic"),
  count: document.querySelector("#question-count"), countOutput: document.querySelector("#question-count-output"),
  paper: document.querySelector("#paper-preview"), includeAnswers: document.querySelector("#include-answers"),
  detail: document.querySelector("#ready-detail"), printAnswers: document.querySelector("#print-answers"),
  calculatorModes: document.querySelectorAll("input[name=calculator-mode]")
};

function topicSupports(key, mode) {
  if (mode === "Mixed") return true;
  if (mode === "No calculator") return noCalculatorKeys.has(key);
  return true;
}

function isGroupMixedKey(key) {
  return key.startsWith(groupMixedPrefix);
}

function groupFromMixedKey(key) {
  return key.slice(groupMixedPrefix.length);
}

function optionSupports(value, mode) {
  if (value === "mixed") return true;
  if (isGroupMixedKey(value)) {
    const group = groupFromMixedKey(value);
    return Object.keys(topics).some(key => topics[key].group === group && topicSupports(key, mode));
  }
  return topicSupports(value, mode);
}

function effectiveDifficulty(difficulty, calculatorMode) {
  if (calculatorMode === "No calculator" && difficulty === "Hard") return "Medium";
  return difficulty;
}

function calculatorForQuestion(key, requestedMode, index = 0) {
  if (requestedMode !== "Mixed") return requestedMode;
  if (noCalculatorKeys.has(key) && !calculatorKeys.has(key)) return "No calculator";
  if (calculatorKeys.has(key) && !noCalculatorKeys.has(key)) return "Calculator";
  return index % 2 ? "Calculator" : "No calculator";
}

function makeQuestion(key, index = 0, styleIndex = index) {
  const calculatorMode = calculatorForQuestion(key, state.calculatorMode, index);
  return validateQuestion({
    ...topics[key].make(effectiveDifficulty(state.difficulty, calculatorMode), styleIndex),
    topicLabel: topics[key].label,
    topicGroup: topics[key].group,
    calculatorMode
  });
}

function hasAdjacentConflict(left, right) {
  if (!left || !right) return false;
  if (left.styleId && left.styleId === right.styleId) return true;
  return Boolean(left.personName && right.personName && left.personName === right.personName);
}

function arrangeQuestionSequence(items) {
  const remaining = [...items];
  const arranged = [];
  while (remaining.length) {
    const previous = arranged[arranged.length - 1];
    const compatible = remaining
      .map((candidate, index) => ({ candidate, index }))
      .filter(({ candidate }) => !hasAdjacentConflict(previous, candidate));
    const pool = compatible.length ? compatible : remaining.map((candidate, index) => ({ candidate, index }));
    const pressure = item => remaining.reduce((score, other) => (
      score +
      (item.styleId && item.styleId === other.styleId ? 1 : 0) +
      (item.personName && item.personName === other.personName ? 1 : 0)
    ), 0);
    const nextIndex = pool.reduce((best, current) => (
      pressure(current.candidate) > pressure(best.candidate) ? current : best
    )).index;
    const [next] = remaining.splice(nextIndex >= 0 ? nextIndex : 0, 1);
    arranged.push(next);
  }
  items.splice(0, items.length, ...arranged);
  return items;
}

function validateQuestionSequence(items) {
  items.forEach((item, index) => {
    if (index > 0 && item.styleId && item.styleId === items[index - 1].styleId) {
      throw new Error("Adjacent questions must not use the same question style.");
    }
    if (index > 0 && item.personName && item.personName === items[index - 1].personName) {
      throw new Error("Adjacent questions must not use the same named person.");
    }
  });
}

function fillTopics() {
  const groups = {};
  Object.entries(topics).forEach(([key, item]) => (groups[item.group] ||= []).push([key, item]));
  const mixedGroup = document.createElement("optgroup");
  mixedGroup.label = "Mixed practice";
  mixedGroup.append(new Option("Mixed topics", "mixed"));
  els.topic.append(mixedGroup);
  Object.entries(groups).forEach(([group, items]) => {
    const optgroup = document.createElement("optgroup");
    optgroup.label = group;
    optgroup.append(new Option("Mixed topics", `${groupMixedPrefix}${group}`));
    items.forEach(([key, item]) => optgroup.append(new Option(item.label, key)));
    els.topic.append(optgroup);
  });
  els.topic.value = state.topicKey;
  document.querySelector("#template-count").textContent = `${Object.keys(topics).length}+`;
}

function updateTopicAvailability() {
  const mode = document.querySelector("input[name=calculator-mode]:checked").value;
  [...els.topic.options].forEach(option => {
    option.disabled = !optionSupports(option.value, mode);
  });
  if (els.topic.selectedOptions[0]?.disabled) els.topic.value = "mixed";
}

function selectedTopicIsDrill() {
  return isGroupMixedKey(els.topic.value)
    ? groupFromMixedKey(els.topic.value) === "Drills"
    : topics[els.topic.value]?.group === "Drills";
}

function setQuestionCount(total) {
  els.count.value = String(total);
  els.countOutput.value = String(total);
}

function generate() {
  state.topicKey = els.topic.value;
  state.difficulty = document.querySelector("input[name=difficulty]:checked").value;
  state.calculatorMode = document.querySelector("input[name=calculator-mode]:checked").value;
  const total = Number(els.count.value);
  const scenarioIndexes = {
    ratioPercentageTable: randInt(0, twoWayTableScenarios.length - 1),
    probabilityComparison: randInt(0, probabilityComparisonScenarios.length - 1),
    discounts: randInt(0, discountItems.length - 1),
    discountOffers: randInt(0, discountOfferScenarios.length - 1)
  };
  const seenPrompts = new Set();
  const build = (key, index) => {
    if (!Object.hasOwn(scenarioIndexes, key)) return makeQuestion(key, index);
    const scenario = scenarioIndexes[key]++;
    const signature = item => `${key}\n${item.text}\n${item.visual ?? ""}`;
    let item = makeQuestion(key, index, scenario);
    while (seenPrompts.has(signature(item))) item = makeQuestion(key, index, scenario);
    seenPrompts.add(signature(item));
    return item;
  };
  if (state.topicKey === "mixed" || isGroupMixedKey(state.topicKey)) {
    const selectedGroup = isGroupMixedKey(state.topicKey) ? groupFromMixedKey(state.topicKey) : null;
    const belongsToSelectedGroup = key => !selectedGroup || topics[key].group === selectedGroup;
    const eligibleVariedKeys = variedFormatKeys.filter(key => belongsToSelectedGroup(key) && topicSupports(key, state.calculatorMode));
    const variedFormatStart = eligibleVariedKeys.length ? randInt(0, eligibleVariedKeys.length - 1) : 0;
    const topicKeys = Object.keys(topics).filter(key => belongsToSelectedGroup(key) && !variedFormatKeys.includes(key) && topicSupports(key, state.calculatorMode));
    const groupBuckets = Object.entries(topicKeys.reduce((groups, key) => {
      (groups[topics[key].group] ||= []).push(key);
      return groups;
    }, {}));
    state.questions = Array.from({ length: total }, (_, index) => {
      const useVariedFormat = index % 3 === 2 && eligibleVariedKeys.length;
      const [, keys] = groupBuckets[index % groupBuckets.length];
      const key = useVariedFormat ? eligibleVariedKeys[(variedFormatStart + Math.floor(index / 3)) % eligibleVariedKeys.length] : pick(keys);
      return build(key, index);
    });
    state.questions.sort(() => Math.random() - 0.5);
  } else {
    state.questions = Array.from({ length: total }, (_, index) => build(state.topicKey, index));
  }
  arrangeQuestionSequence(state.questions);
  validateQuestionSequence(state.questions);
  state.view = "worksheet";
  document.querySelectorAll(".view-tabs button").forEach(button => button.classList.toggle("active", button.dataset.view === state.view));
  render();
}

function sheetHeader(answerSheet = false) {
  const topic = state.topicKey === "mixed" ? "Mixed topics" : isGroupMixedKey(state.topicKey) ? `Mixed ${groupFromMixedKey(state.topicKey)} topics` : topics[state.topicKey].label;
  const totalMarks = state.questions.reduce((sum, item) => sum + item.marks, 0);
  const drillSheet = state.questions.length && state.questions.every(question => question.topicGroup === "Drills");
  return `<div class="sheet-topline"><span class="sheet-brand">MathsMint</span><span class="sheet-level">Functional Skills · Level 1</span></div>
    <h1 class="sheet-title">${answerSheet ? "Answer sheet" : drillSheet ? "Skills practice drill" : (state.topicKey === "mixed" || isGroupMixedKey(state.topicKey)) ? "Level 1 practice paper" : topic}</h1>
    <p class="sheet-subtitle">${topic} · ${state.difficulty} · ${state.calculatorMode} · ${state.questions.length} questions · ${totalMarks} marks</p>
    ${answerSheet ? "" : `<div class="student-details"><span>Name:</span><span>Date:</span></div><p class="sheet-instructions"><strong>${state.calculatorMode === "No calculator" ? "Do not use a calculator." : state.calculatorMode === "Calculator" ? "A calculator may be used." : "Check each question to see whether a calculator may be used."}</strong> ${drillSheet ? "Complete each question carefully. Use the space in each box to show regrouping." : "Show your working in the space provided and remember to include units where needed."}</p>`}`;
}

function questionBody(q) {
  const visual = q.visual ? formatText(q.visual) : "";
  const followUp = q.followUp ? `<p class="question-follow-up">${formatText(q.followUp)}</p>` : "";
  const writtenParts = q.scaleResponse ? q.parts.slice(0, -1) : q.parts;
  const parts = writtenParts ? `<div class="question-parts">${writtenParts.map(part => `<p>${formatText(part)}</p>`).join("")}</div>` : "";
  return visual + followUp + parts;
}

function answerLines(q) {
  if (q.answerVisual) return "";
  if (!q.parts?.length) return `<div class="answer-line">Answer</div>`;
  if (q.scaleResponse) return '<div class="answer-line">Answer a)</div>';
  return `<div class="part-answer-lines">${q.parts.map((_, index) => `<div class="answer-line">Answer ${String.fromCharCode(97 + index)})</div>`).join("")}</div>`;
}

function scaleResponse(q, answered = false) {
  if (!q.scaleResponse) return "";
  const { intervals, tick, fraction } = q.scaleResponse;
  const x = i => 20 + i * 420 / intervals;
  const ticks = Array.from({ length: intervals + 1 }, (_, i) => `M${x(i)} 30v${i === 0 || i === intervals ? 16 : 10}`).join(" ");
  const marker = answered ? `<path class="scale-mark" d="M${x(tick)} 19v18"></path><circle class="scale-mark" cx="${x(tick)}" cy="30" r="3"></circle>` : "";
  const label = answered ? `Probability scale with ${fraction} marked` : "Unmarked probability scale from 0 to 1";
  return `<div class="scale-response"><p>${formatText(q.parts.at(-1))}</p><svg viewBox="0 0 460 52" role="img" aria-label="${label}"><path d="M20 30h420 ${ticks}"></path><text x="20" y="20">0</text><text x="440" y="20">1</text>${marker}</svg></div>`;
}

function answerBody(q) {
  return q.answerVisual
    ? `<p class="table-answer-label"><strong>Completed table</strong></p>${q.answerVisual}`
    : `${questionBody(q)}${scaleResponse(q, true)}<p class="answer"><strong>Answer</strong>${formatText(q.answer)}</p>`;
}

function workingArea(q) {
  const boxed = q.answerVisual || q.boxedWorking;
  return `<div class="working-area ${q.responseSize}${boxed ? " boxed-working" : ""}"><span>${q.answerVisual ? "Show your working" : q.scaleResponse ? "Show your working for a)" : "Show your working and answer"}</span><div class="working-lines"></div>${answerLines(q)}</div>${scaleResponse(q)}`;
}

function render() {
  const answers = state.view === "answers";
  const drillSheet = state.questions.length && state.questions.every(question => question.topicGroup === "Drills");
  els.paper.classList.toggle("drill-paper", drillSheet && !answers);
  els.paper.classList.toggle("drill-answer-paper", drillSheet && answers);
  els.paper.innerHTML = sheetHeader(answers) + (answers
    ? drillSheet
      ? `<div class="drill-answer-grid">${state.questions.map((q, i) => `<div><strong>${i + 1}</strong><span>${formatText(q.answer)}</span></div>`).join("")}</div>`
      : state.questions.map((q, i) => `<section class="answer-card"><div class="answer-heading"><span class="question-number">${i + 1}</span><div><span class="question-topic">${q.topicLabel}</span><h4>${formatText(q.text)}</h4></div><div class="question-meta"><span class="calculator-tag ${q.calculatorMode === "No calculator" ? "no-calculator" : ""}">${q.calculatorMode}</span><span class="marks">${q.marks} marks</span></div></div>${answerBody(q)}<p class="solution"><strong>How to work it out</strong>${formatText(q.solution)}</p></section>`).join("")
    : drillSheet
      ? `<div class="drill-grid">${state.questions.map((q, i) => `<section class="drill-question"><span class="drill-number">${i + 1}</span>${questionBody(q)}</section>`).join("")}</div>`
      : state.questions.map((q, i) => `<section class="question"><div class="question-row"><span class="question-number">${i + 1}</span><div><span class="question-topic">${q.topicLabel}</span><p>${formatText(q.text)}</p></div><div class="question-meta"><span class="calculator-tag ${q.calculatorMode === "No calculator" ? "no-calculator" : ""}">${q.calculatorMode}</span><span class="marks">${q.marks} marks</span></div></div>${questionBody(q)}${workingArea(q)}</section>`).join(""));
  els.detail.textContent = `${state.questions.length} questions · ${state.questions.reduce((sum, item) => sum + item.marks, 0)} marks · ${state.calculatorMode} · ${state.difficulty}`;
  els.printAnswers.hidden = !els.includeAnswers.checked;
}

function printSheet(type) {
  const original = state.view;
  state.view = type;
  render();
  setTimeout(() => { window.print(); state.view = original; render(); }, 100);
}

els.form.addEventListener("submit", event => { event.preventDefault(); generate(); });
els.count.addEventListener("input", () => els.countOutput.value = els.count.value);
els.topic.addEventListener("change", () => {
  if (selectedTopicIsDrill()) setQuestionCount(15);
});
els.includeAnswers.addEventListener("change", render);
els.calculatorModes.forEach(input => input.addEventListener("change", updateTopicAvailability));
document.querySelectorAll(".view-tabs button").forEach(button => button.addEventListener("click", () => {
  state.view = button.dataset.view;
  document.querySelectorAll(".view-tabs button").forEach(b => b.classList.toggle("active", b === button));
  render();
}));
document.querySelector("#print-worksheet").addEventListener("click", () => printSheet("worksheet"));
els.printAnswers.addEventListener("click", () => printSheet("answers"));

fillTopics();
updateTopicAvailability();
generate();
