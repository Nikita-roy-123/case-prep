// CaseKraft: makes sense of what the microphone heard.
// Speech services know everyday words better than case words. MECE comes back as “Messi”, the average order value as “the average water value”.
// This puts the case words right, and picks the best of the versions that the service offers.
// It never looks at the right answer, and it never swaps one number for another.
window.CK_HEAR = (() => {
'use strict';
/* ------------------------------ short forms ------------------------------ */
const SHORT = 'EBITDA EBIT NPV IRR ROI ROE ROA ROCE ROIC CAGR SKU KPI CAC LTV CLV ARPU AOV DCF WACC COGS GMV FMCG CPG GDP EMI OTT QSR IPO USP SWOT CRM ERP MECE OEM BCG FDI GST NPS NIM AUM NBFC CASA SAAS B2B B2C D2C D2B PESTEL TAM SAM SOM'.split(' ');
const ACR = Object.fromEntries(SHORT.map(x => [x.toLowerCase(), x === 'SAAS' ? 'SaaS' : x])), AND = { pl: 'P&L', ma: 'M&A', rd: 'R&D', sga: 'SG&A', qa: 'Q&A' };
const word = m => { const k = m.toLowerCase().replace(/[\s.'’]/g, ''), s = k.endsWith('s') ? k.slice(0, -1) : ''; return ACR[k] || (ACR[s] ? ACR[s] + 's' : m); };
// “the c a g r is”: finds the short form in a row of single letters, whatever stands before or after it.
const letters = m => { const p = m.split(/[ .]/); for (let n = p.length; n > 2; n--) for (let i = 0; i + n <= p.length; i++) { const x = p.slice(i, i + n).join(''), w = word(x); if (w !== x) return [...p.slice(0, i), w, ...p.slice(i + n)].join(' '); } return m; };

/* ------------------------------ words that are often misheard ------------------------------ */
// [what the service writes, what was said, not if this is on the page]
const IS = '(is|are|be|being|was|not|fully|truly|completely|it[’\']?s|stay|keep it|make it)', NUM = '(\\d[\\d,.]*|one|two|three|four|five|six|seven|eight|nine|ten|twelve|fifteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|a few|several|many)';
const RULES = [
  ['(?:e|ee|eh|he|a|ye)[ -]?bit[ -]?(?:da|dar|dah|duh|dha|tha)', 'EBITDA'], ['ebit (?:da|dar|dah|dha|tha)', 'EBITDA'], ['ebi[dt]?t?a', 'EBITDA'],
  [IS + ' (?:me see|may see|mee see|messi|messy|missy|macy|mercy|m[iy]si|meesy)', '$1 MECE'], ['(?:messy|messi|missy|macy|me see|may see) (structure|framework|buckets?|list|split|tree|way|approach|breakdown)', 'MECE $1'],
  ['(?:k|kay|kay e|cake|ca)[ -]?(?:gar|gur|ger|gear)', 'CAGR'], ['cag(?:er|ar|or)|kagg?[ae]r|keger|caj (?:or|are|er|r)|cage (?:are|or|er)', 'CAGR'],
  ['[td]npv', 'the NPV'], ['n ?p ?we|np v|in pv|an pv|and pv|enpv|nvp', 'NPV'], ['mpv', 'NPV', /\b(cars?|vehicles?|suv|sedans?|automobile|carmaker)\b/i], ['i ?rr ?is|irr[’\']?s(?= \\d)', 'IRR is'],
  ['(the|an|our|your|their|positive|negative|high|higher|low|lower|better|expected) roy', '$1 ROI'],
  ['(number of|many|more|fewer|less|each|per|new|these|those|slow[- ]moving|fast[- ]moving|every|all the) (?:skews?|sks|skus?|skies|esky ?use?|s k use?)', '$1 SKUs'], ['s ?k ?u[’\']?s', 'SKUs'],
  ['p ?(?:n|and|&) ?l|pnl|peanut l', 'P&L'], ['the pnr|p and r', 'the P&L', /\b(tickets?|airlines?|flights?|railways?|trains?|bookings?|passengers?)\b/i],
  ['r ?(?:n|and|&) ?d', 'R&D'], ['s ?g ?(?:n|and|&) ?a|sgna', 'SG&A'], ['mna|m ?(?:n|&) ?a', 'M&A'], ['m and a (deal|deals|option|options|case|cases|target|targets|route|strategy|transaction)', 'M&A $1'],
  ['b ?(?:to|two|2) ?b|bee to bee|ab to be', 'B2B'], ['a?b ?(?:to|two|2) ?(?:c|see|sea)', 'B2C'], ['d ?(?:to|two|2) ?(?:c|see|sea)', 'D2C'],
  ['(the|a|our|their|its|average|high|higher|low|lower) (?:cic|cack|kak|kack|cacc)', '$1 CAC'], ['otv|l t we|ltb', 'LTV'], ['(the|a|our|their|its) (?:whack|wack|wac)', '$1 WACC'],
  ['(?:cap|cab|kap|cape|cep) ?(?:ex|x|axe|exe|access|axis)', 'capex'], ['(?:op|ob|ope) ?(?:ex|x|axe|exe|access|axis)', 'opex'], ['cogs', 'COGS'],
  ['prophet(s?)', 'profit$1'], ['fallen (profits?|revenues?|sales|costs?|margins?|demand|volumes?|prices?|share)', 'fall in $1'],
  ['fix(?:ed)? (?:cause|caused|coast|cast|course|costed)s?', 'fixed costs'], ['fix cost(s?)', 'fixed cost$1'], ['variable (?:cause|caused|coast|cast|course)s?', 'variable costs'],
  ['coasts? (side|structure|per|reduction|drivers?|savings?|base|head|heads)', 'cost $1'], ['cost of good sold', 'cost of goods sold'],
  ['average (?:water|older|odou?r|auto|border|other|audio) (value|size)', 'average order $1'], ['water value', 'order value'],
  ['(?:can[’\']?t revision|contra ?vision|contrition|country (?:vision|pollution)|constitution|contributing|attribution) margin', 'contribution margin'],
  ['(?:cross|grows|grass) (margins?|profits?)', 'gross $1'], ['(need|do|did|doing|done|for|the|with|proper|full|some) (?:to|do|dew|you) diligence', '$1 due diligence'], ['(?:do|dew) diligence', 'due diligence'],
  ['adapt down', 'a top-down'], ['(?:tap|tab|pop|top) ?(?:down|town) (approach|estimate|estimation|method|calculation|and|or)', 'top-down $1'], ['bottom (?:of|off|app|ups?) (approach|estimate|estimation|method|calculation|sizing)', 'bottom-up $1'],
  ['(?:guess|guest|gas|gases) (?:estimates?|the mate|to mate|mate|to me)|guest ?imate|guestimate', 'guesstimate'],
  ['brake ?even|breaking even point|break event', 'break even'], ['break[- ]?even point', 'break-even point'], ['(?:pay ?back|playback) period', 'payback period'],
  ['(?:chun|charm|chan|john|chum) rate', 'churn rate'], ['(?:herbal|hurdled|huddle|hurtle) rate', 'hurdle rate'], ['walking capital', 'working capital'], ['row materials?', 'raw materials'],
  ['econom(?:y|ies|ics) (?:of|off) (?:sale|sail|skill|scales?)s?', 'economies of scale'], ['profit(ability)? three', 'profit$1 tree'], ['issue three', 'issue tree'], ['value (?:change|chin|chair|train) analysis', 'value chain analysis'],
  ['in organic (growth|route|options?|means)', 'inorganic $1'], ['cannibals? (?:station|nation|ization|isation)|canalization', 'cannibalization'], ['sin ?erg(y|ies)|cinerg(?:y|ies)|sin energy', 'synergies'],
  ['porters (five|5)', 'Porter’s $1'], ['bottle neck(s?)', 'bottleneck$1'], ['through put', 'throughput'], ['turn around time', 'turnaround time'], ['joined ventures?', 'joint venture'], ['french (?:eyes|ice|eye)', 'franchise'],
  ['price point s', 'price points'], ['prizing', 'pricing'], ['valiums?', 'volume'], ['out let[’\']?s(?: let)?', 'outlets'], ['compatibles? (do not|don[’\']?t|will|may|might|could|would|follow|react)', 'competitors $1'],
  [NUM + ' (?:lack|lac|lacks|lacs)', '$1 lakh'], [NUM + ' (?:crow|crows|cro|cror|corer|chlor|caror|karor|cores?)(?! (?:product|segment|customer|business|competenc|market|brand|value|skill|team|issue|function|process|idea|reason|question))', '$1 crore'],
  ['(\\d[\\d.,]*) ?per ?cent', '$1%']
].map(([a, b, no]) => [new RegExp('(?<![\\w&])(?:' + a + ')(?![\\w&])', 'gi'), b, no]);

/* ------------------------------ one line ------------------------------ */
const TENS = '(1?\\d|[2-9]\\d)', UNIT = '(?:rupees?|rs|dollars?|units?|customers?|people|persons?|households?|stores?|outlets?|crores?|lakhs?|thousand|million|km|kilomet\\w+|litres?|liters?|minutes?|seats?|cars?|orders?|patients?|tonnes?|square)';
// “Two hundred and fifty rupees” sometimes arrives as “200 and 50 rupees”. Two separate numbers (“between 200 and 50”, “prices are 200 and 50”) stay as they are.
const HUNDRED = new RegExp('(?<!\\b(?:between|both|are|were|from|either|prices|costs|numbers|values|units) (?:of |at |to |are )?)(?<![\\d.,])([1-9]\\d?00) and ' + TENS + '(?= ' + UNIT + '\\b)', 'gi');
function fix(text, page = '') {
  let t = String(text || '').replace(/\s+/g, ' ').trim(); if (!t) return '';
  t = t.replace(/(?<![\w&])(?:[a-z][ .]){2,6}[a-z][’']?s?(?![\w&])/gi, letters);
  for (const [re, to, no] of RULES) if (!no?.test(page)) t = t.replace(re, to);
  return t.replace(HUNDRED, (_, h, r) => String(Number(h) + Number(r)))
    .replace(/(?<![\w&])[a-z][a-z0-9]{2,6}(?![\w&])/gi, word).replace(/(?<![\w&])i(?=(?:[’'](?:m|d|ll|ve))?(?![\w&]))/g, 'I').replace(/\ba (EBITDA|EBIT|NPV|IRR|LTV|SKU|M&A|ROI)\b/g, (m, x) => (/^[EINLSM]/.test(x) ? 'an ' : 'a ') + x)
    .replace(/\s+/g, ' ').trim();
}

/* ------------------------------ the best version ------------------------------ */
// Word pairs that belong in a case. The version with more of them, and with more words that are on the page, is probably what was said.
const PAIR = new RegExp('\\b(?:' + ('order value|ticket size|market (?:size|share|entry|growth)|fixed costs?|variable costs?|(?:gross|net|operating|contribution|profit) margins?|number of (?:customers|units|stores|outlets|orders|visits)|price per|cost per|per (?:unit|customer|month|year|day|store|visit)|value chain|supply chain|raw materials?|break[- ]?even|payback period|due diligence|working capital|cash flows?|customer (?:segments?|needs|base)|new (?:products?|markets?|customers|entrants)|fall in|rise in|root cause|next steps?|main risks?|i (?:would|recommend|want to)|my recommendation|because|competitors|synergies|capacity|utili[sz]ation|households?|population|penetration|top-down|bottom-up|guesstimate|revenue|profits?|costs').split('|').join('|') + ')\\b', 'gi');
const nums = t => (t.match(/\d[\d,.]*/g) || []).map(x => x.replace(/[,.]+$/, '').replace(/,/g, '')), holds = (big, few) => { let k = 0; for (const x of big) if (x === few[k]) k++; return k === few.length; };
const words = t => new Set(t.toLowerCase().match(/\p{L}{5,}/gu) || []);
function pick(alts, page = '') {
  const all = [...new Set((alts || []).map(t => fix(t, page)).filter(Boolean))]; if (all.length < 2) return all[0] || '';
  const here = words(page), n0 = nums(all[0]), len = all[0].split(' ').length;
  const score = (t, i) => new Set((t.match(PAIR) || []).map(x => x.toLowerCase())).size + [...words(t)].filter(w => here.has(w)).length * .6 + (n => n < 0 ? n * .25 : Math.min(6, n) * .12)(t.split(' ').length - len) - i * .35;
  let best = all[0], top = score(best, 0);
  all.forEach((t, i) => { if (i && holds(nums(t), n0)) { const s = score(t, i); if (s > top) { top = s; best = t; } } });   // a version with other numbers is out
  return best;
}
return { fix, pick };
})();
