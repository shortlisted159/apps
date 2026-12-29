/* What to eat. Every number is worked out from raw weights.
   Values for 100 g are from the Indian Food Composition Tables 2017 (National Institute of Nutrition, Hyderabad), read through @ifct2017/compositions, Copyright (c) 2018-22 Subhajit Sahu, MIT License.
   Oats, bread, tofu and soya chunks (as defatted soy flour) are not in those tables, so they are from USDA FoodData Central. Curd is counted as cow's milk.
   id | name | group | who can eat it: v everyone, m milk, e egg, n meat or fish | kcal | protein g | fat g | carbs g | iron mg */
(function (root) {
'use strict';
const FOODS = `paneer|Paneer|Protein|m|258|18.9|14.8|12.4|0.9
curd|Curd|Protein|m|73|3.3|4.5|4.9|0.1
milk|Milk|Protein|m|73|3.3|4.5|4.9|0.1
egg|Eggs|Protein|e|135|13.3|9.2|0|1.8
chicken|Chicken breast|Protein|n|168|21.8|9|0|0.8
fish|Rohu or other fish|Protein|n|102|19.7|2.4|0|1
prawn|Prawns|Protein|n|68|14.2|0.7|0|0.8
mutton|Mutton|Protein|n|160|22.1|7.9|0|1.8
tofu|Tofu|Protein|v|144|17.3|8.7|2.8|2.7
soya|Soya chunks|Protein|v|327|51.5|1.2|33.9|9.2
moong|Moong dal|Dal and beans|v|326|23.9|1.4|52.6|3.9
gmoong|Whole moong|Dal and beans|v|294|22.5|1.1|46.1|4.9
toor|Toor dal|Dal and beans|v|331|21.7|1.6|55.2|3.9
masoor|Masoor dal|Dal and beans|v|322|24.4|0.8|52.5|7.1
urad|Urad dal|Dal and beans|v|324|23.1|1.7|51|4.7
besan|Besan and chana dal|Dal and beans|v|329|21.6|5.3|46.7|6.1
chana|Chana and chole|Dal and beans|v|287|18.8|5.1|39.6|6.8
rajma|Rajma|Dal and beans|v|299|19.9|1.8|48.6|6.1
lobia|Lobia|Dal and beans|v|320|21.2|1.1|53.8|5
rice|Rice|Grains|v|356|7.9|0.5|78.2|0.7
brown|Brown rice|Grains|v|354|9.2|1.2|74.8|1
atta|Atta roti|Grains|v|320|10.6|1.5|64.2|4.1
ragi|Ragi|Grains|v|321|7.2|1.9|66.8|4.6
jowar|Jowar|Grains|v|334|10|1.7|67.7|4
oats|Oats|Grains|v|379|13.2|6.5|67.7|4.3
poha|Poha|Grains|v|354|7.4|1.1|76.8|4.5
rava|Rava|Grains|v|334|11.4|0.7|68.4|3
bread|Brown bread|Grains|v|252|12.5|3.5|42.7|2.5
spinach|Spinach|Vegetables|v|24|2.1|0.6|2|2.9
methi|Methi leaves|Vegetables|v|34|3.7|0.8|2.2|5.7
gobi|Cauliflower|Vegetables|v|23|2.1|0.4|2|1
cabbage|Cabbage|Vegetables|v|22|1.4|0.1|3.2|0.3
beans|French beans|Vegetables|v|22|2.1|0.2|2.6|1
bhindi|Bhindi|Vegetables|v|27|2.1|0.2|3.6|0.8
capsicum|Capsicum|Vegetables|v|16|1.1|0.3|1.8|0.5
carrot|Carrot|Vegetables|v|33|0.9|0.5|5.5|0.6
peas|Green peas|Vegetables|v|81|7.2|0.1|11.9|1.6
brinjal|Brinjal|Vegetables|v|25|1.5|0.3|3.5|0.4
drumstick|Drumstick|Vegetables|v|29|2.6|0.1|3.8|0.7
mushroom|Mushroom|Vegetables|v|27|3.7|0.4|2|0.3
cucumber|Cucumber|Vegetables|v|20|0.7|0.2|3.5|0.5
potato|Potato|Vegetables|v|70|1.5|0.2|14.9|0.6
sweet|Sweet potato|Vegetables|v|108|1.3|0.3|23.9|0.5
banana|Banana|Fruit|v|105|1.2|0.3|23.6|0.3
apple|Apple|Fruit|v|62|0.3|0.6|13.1|0.3
papaya|Papaya|Fruit|v|24|0.4|0.2|4.6|0.2
guava|Guava|Fruit|v|32|1.4|0.3|5.1|0.3
mango|Mango|Fruit|v|42|0.5|0.6|8.2|0.5
orange|Orange|Fruit|v|37|0.7|0.1|7.9|0.8
pome|Pomegranate|Fruit|v|55|1.3|0.1|11.6|0.3
peanut|Peanuts|Nuts and extras|v|520|23.6|39.6|17.3|3.4
almond|Almonds|Nuts and extras|v|609|18.4|58.5|3|4.6
til|Sesame seeds|Nuts and extras|v|520|21.7|43|10.8|15
dates|Dates|Nuts and extras|v|311|2.4|0.3|72.7|4.8
jaggery|Jaggery|Nuts and extras|v|354|1.9|0.2|84.9|4.6
coconut|Coconut|Nuts and extras|v|409|3.8|41.4|6.3|1.3
onion|Onion|Always|v|48|1.5|0.2|9.6|0.4
tomato|Tomato|Always|v|19|0.8|0.2|3.2|0.2
oil|Oil or ghee|Always|v|900|0|100|0|0`.split('\n').map(l => { const [id, name, group, diet, k, p, f, c, fe] = l.split('|'); return { id, name, group, diet, k: +k, p: +p, f: +f, c: +c, fe: +fe }; });
const FOOD = Object.fromEntries(FOODS.map(f => [f.id, f]));
/* id | name | B breakfast, L lunch or dinner, S snack | minutes | raw grams for one person | how */
const MEALS = `masalaoats|Masala oats|B|15|oats 50, carrot 40, peas 30, onion 30, tomato 40, oil 5|Fry the onion, tomato and vegetables with turmeric and chilli. Add the oats and two cups of water. Cook for five minutes.
curdoats|Overnight oats with curd and banana|B|5|oats 45, curd 150, banana 100, almond 10|Mix the oats and curd and leave in the fridge overnight. Top with banana and almonds.
moongchilla|Moong chilla with paneer|B|20|moong 50, paneer 40, onion 30, oil 6|Soak the dal for two hours and grind it with ginger and green chilli. Spread thin on a hot pan. Fill with crumbled paneer and onion.
besanchilla|Besan chilla and curd|B|15|besan 50, spinach 30, onion 30, tomato 30, curd 100, oil 6|Whisk the besan with water, salt and ajwain. Stir in the vegetables. Cook both sides on a hot pan and serve with curd.
bhurji|Egg bhurji and roti|B|15|egg 100, onion 40, tomato 50, capsicum 40, atta 50, oil 6|Fry the onion, capsicum and tomato. Scramble in the eggs with turmeric and pepper. Eat with rotis.
omelette|Masala omelette and toast|B|10|egg 100, onion 30, tomato 30, bread 60, oil 5|Beat the eggs with onion, tomato, chilli and coriander. Cook on a medium pan. Toast the bread.
idli|Idli and sambar|B|30|rice 40, urad 20, toor 25, carrot 30, drumstick 40, tomato 40, oil 4|Steam the idlis from ready batter. Cook the dal with the vegetables, tamarind and sambar powder.
poha|Poha with peanuts and peas|B|15|poha 55, peanut 15, peas 30, onion 40, oil 6|Rinse the poha and drain. Fry mustard seeds, peanuts, onion and peas. Fold in the poha with turmeric and lemon.
upma|Vegetable upma and curd|B|20|rava 50, carrot 30, beans 30, peas 20, onion 30, curd 100, oil 7|Roast the rava. Fry mustard seeds and vegetables, add two cups of water, then stir in the rava. Serve with curd.
ragiporridge|Ragi porridge with banana|B|10|ragi 35, milk 200, banana 60, almond 8|Stir the ragi into cold milk so there are no lumps. Cook for six minutes, stirring. Top with banana and almonds.
paneertoast|Paneer bhurji on toast|B|15|paneer 80, capsicum 40, onion 30, tomato 40, bread 60, oil 4|Fry the onion, capsicum and tomato. Crumble in the paneer with turmeric and pepper. Pile on toast.
pesarattu|Pesarattu with coconut chutney|B|20|gmoong 60, rice 10, onion 30, coconut 15, oil 6|Soak the moong and rice overnight. Grind with ginger and chilli. Cook like a thin dosa and top with onion.
thepla|Methi thepla and curd|B|20|atta 60, methi 40, curd 120, oil 6|Knead the atta with chopped methi, spices and a spoon of curd. Roll thin and cook with a little oil. Serve with the rest of the curd.
fruitbowl|Fruit and curd bowl|B|5|curd 200, papaya 120, pome 50, almond 12, oats 20|Put the fruit on the curd. Add the oats and almonds.
dalrice|Toor dal, rice and beans|L|30|toor 45, rice 60, beans 80, tomato 50, onion 30, oil 8|Pressure-cook the dal. Temper with cumin, garlic and tomato. Stir-fry the beans with mustard seeds.
rajmarice|Rajma chawal|L|40|rajma 50, rice 60, onion 60, tomato 100, oil 7|Soak the rajma overnight and pressure-cook it. Simmer in an onion and tomato masala for 15 minutes. Serve with rice.
chole|Chole and roti|L|40|chana 55, atta 60, onion 60, tomato 90, cucumber 60, oil 7|Soak the chole overnight and pressure-cook. Simmer in onion, tomato and chole masala. Serve with rotis and cucumber.
palakpaneer|Palak paneer and roti|L|25|spinach 150, paneer 90, atta 60, onion 40, tomato 40, oil 6|Blanch and blend the spinach. Fry onion, garlic and tomato, add the spinach, then the paneer. Serve with rotis.
paneertikka|Paneer tikka bowl|L|25|paneer 100, capsicum 80, onion 50, curd 40, rice 50, oil 5|Coat the paneer, capsicum and onion in curd and tikka spices. Cook on a hot pan until the edges brown. Serve on rice.
chickencurry|Chicken curry and rice|L|35|chicken 150, onion 60, tomato 80, rice 60, oil 8|Brown the onion, add ginger, garlic, tomato and spices. Simmer the chicken for 20 minutes. Serve with rice.
chickenroti|Tawa chicken, roti and salad|L|25|chicken 150, curd 30, atta 60, cucumber 80, tomato 60, oil 5|Coat the chicken in curd, chilli and lemon. Cook on a hot tawa for six minutes a side. Serve with rotis and salad.
chickenrice|Chicken and vegetable brown rice|L|25|chicken 130, brown 60, carrot 50, beans 50, capsicum 50, oil 7|Stir-fry thin chicken strips until cooked through. Add the vegetables, then cooked brown rice, soy sauce and pepper.
chickensalad|Chicken and chana salad|L|15|chicken 120, chana 30, cucumber 100, tomato 80, onion 20, oil 6|Mix cooked chicken and boiled chana with the vegetables. Dress with lemon, oil and chaat masala.
eggcurry|Egg curry and rice|L|30|egg 100, onion 60, tomato 90, rice 60, oil 7|Boil the eggs. Simmer an onion and tomato masala, add the eggs and cook for five minutes. Serve with rice.
fishcurry|Fish curry and rice|L|30|fish 150, onion 40, tomato 60, coconut 15, rice 60, oil 7|Simmer tomato, onion, tamarind and spices. Slide in the fish and cook for eight minutes. Stir in the coconut.
tawafish|Tawa fish, beans and sweet potato|L|25|fish 160, beans 90, sweet 120, oil 7|Rub the fish with chilli, turmeric and lemon. Cook four minutes a side. Steam the sweet potato and beans.
prawnrice|Prawn stir-fry and rice|L|20|prawn 160, capsicum 70, carrot 40, rice 55, oil 7|Stir-fry the vegetables with garlic on high heat. Add the prawns for three minutes, until pink. Serve on rice.
muttonroti|Mutton curry and roti|L|60|mutton 130, onion 60, tomato 80, atta 60, oil 7|Brown the onion and mutton with spices. Pressure-cook until soft, about 25 minutes. Serve with rotis.
soyacurry|Soya chunk curry and roti|L|25|soya 40, onion 50, tomato 90, peas 40, atta 60, oil 7|Soak the soya in hot water for ten minutes and squeeze it dry. Simmer in an onion and tomato masala with peas.
tofustir|Tofu stir-fry and rice|L|20|tofu 150, capsicum 60, beans 50, mushroom 60, rice 55, oil 7|Brown the tofu and take it out. Stir-fry the vegetables with garlic and soy sauce. Put the tofu back and serve on rice.
khichdi|Moong khichdi and curd|L|25|moong 45, rice 45, carrot 40, peas 30, curd 120, oil 6|Pressure-cook the dal, rice and vegetables with turmeric. Temper with cumin and ghee. Gentle on a tired stomach.
masoorbhindi|Masoor dal, bhindi and roti|L|30|masoor 45, bhindi 100, onion 40, tomato 40, atta 60, oil 8|Boil the dal until soft and temper it with garlic. Fry the bhindi on its own until crisp. Serve with rotis.
sambarrice|Sambar rice with vegetables|L|30|toor 45, rice 55, drumstick 60, brinjal 60, tomato 40, oil 6|Cook the dal and rice. Simmer the vegetables with tamarind and sambar powder, then mix it all together.
curdrice|Curd rice with peanuts|L|15|curd 220, rice 55, carrot 40, peanut 15, oil 4|Mash the rice and cool it. Fold in the curd and grated carrot. Temper with mustard seeds, curry leaves and peanuts.
ragimudde|Ragi mudde and greens dal|L|35|ragi 70, toor 45, spinach 100, onion 30, tomato 40, oil 5|Cook the ragi in water, stirring until firm, and shape into balls. Boil the dal with the greens and temper with garlic.
jowarbrinjal|Jowar roti, brinjal and chana dal|L|35|jowar 60, besan 40, brinjal 120, onion 40, tomato 40, oil 7|Cook the chana dal. Fry the brinjal with onion, tomato and goda masala. Pat out jowar rotis.
paneerpulao|Vegetable pulao with paneer and raita|L|30|rice 55, paneer 60, peas 40, carrot 40, beans 40, curd 100, oil 6|Fry whole spices and vegetables. Add the rice and water and cook. Top with browned paneer and serve with raita.
lobiarice|Lobia curry and rice|L|35|lobia 50, rice 55, onion 50, tomato 80, coconut 10, oil 6|Soak and pressure-cook the lobia. Simmer in onion, tomato and coconut. Serve with rice.
mushroommatar|Mushroom matar and roti|L|25|mushroom 130, peas 70, onion 40, tomato 70, atta 60, curd 100, oil 6|Fry the mushrooms until the water dries. Add masala, tomato and peas. Serve with rotis and curd.
sprouts|Moong sprout chaat|S|10|gmoong 35, onion 25, tomato 40, cucumber 60|Steam the sprouts for three minutes. Mix with the vegetables, lemon and chaat masala.
chanaguava|Roasted chana and guava|S|2|chana 30, guava 130|Nothing to cook. Good in a gym bag.
boiledeggs|Boiled eggs and cucumber|S|10|egg 100, cucumber 100|Boil the eggs for nine minutes. Add salt and pepper.
peanutapple|Peanuts and an apple|S|2|peanut 25, apple 130|Roast the peanuts without oil, or buy them roasted.
smoothie|Banana curd smoothie|S|5|banana 100, curd 180, oats 15|Blend with a few ice cubes. Drink it within an hour after training.
paneerbites|Paneer and capsicum bites|S|8|paneer 70, capsicum 70|Toss in pepper and lemon. Brown in a dry non-stick pan.
datesalmonds|Dates and almonds|S|1|dates 30, almond 12|A quick one before training.
tilladoo|Til and jaggery ladoo|S|20|til 20, jaggery 12|Roast the sesame, stir into melted jaggery and roll while warm. One or two is a portion.
sweetchaat|Sweet potato chaat|S|15|sweet 160, onion 20, pome 30|Boil and cube the sweet potato. Toss with onion, lemon and chaat masala.
soyabites|Crunchy soya bites|S|15|soya 25, oil 4, capsicum 40|Soak the soya, squeeze dry and toss with chilli and pepper. Fry on low heat until crisp.
masalamilk|Haldi milk and almonds|S|5|milk 220, almond 10|Warm the milk with turmeric, pepper and cardamom.`.split('\n').map(l => { const [id, name, kind, min, list, how] = l.split('|'); return { id, name, kind, min: +min, how, items: list.split(', ').map(x => { const [i, g] = x.split(' '); return [i, +g]; }) }; });
const MEAL = Object.fromEntries(MEALS.map(m => [m.id, m]));
const SIZES = [[.75, 'Light'], [1, 'Regular'], [1.3, 'Big']], DIETS = { n: ['Everything', 'vmen'], e: ['Vegetarian with eggs', 'vme'], m: ['Vegetarian', 'vm'], v: ['Vegan', 'v'] };
const sum = (m, size = 1) => m.items.reduce((t, [i, g]) => { const f = FOOD[i], q = g * size / 100; for (const k of ['k', 'p', 'f', 'c', 'fe']) t[k] += f[k] * q; return t; }, { k: 0, p: 0, f: 0, c: 0, fe: 0 });
const mine = (o, m) => m.items.every(([i]) => DIETS[o.diet][1].includes(FOOD[i].diet) && !o.no[i]);
const TAGS = { p: ['High protein', m => { const s = sum(m); return s.p >= (m.kind === 'S' ? 10 : 22); }], q: ['15 minutes or less', m => m.min <= 15], fe: ['Iron-rich', m => sum(m).fe >= (m.kind === 'S' ? 2 : 5)] };
/* meals this person can eat, best protein for the calories first */
function ideas(o, kind = '', tag = '') { return MEALS.filter(m => mine(o, m) && (!kind || m.kind === kind) && (!tag || TAGS[tag][1](m))).sort((a, b) => { const x = sum(a), y = sum(b); return tag === 'fe' ? y.fe - x.fe : y.p / y.k - x.p / x.k; }); }
/* A day's amount. Mifflin-St Jeor for the body at rest, times how active the week is. Losing weight takes off a little, never below what the body needs at rest.
   Nobody under 18, pregnant or breastfeeding gets a number, and nobody at the light end of the healthy range gets a cut. */
function amounts(p, kg) { const o = p.food; if (!o.age || !o.cm || !kg) return null; if (o.age < 18 || o.preg) return { none: o.preg ? 'preg' : 'young' };
  const m2 = (o.cm / 100) ** 2, bmi = kg / m2, rest = 10 * kg + 6.25 * o.cm - 5 * o.age + (o.sex === 'm' ? 5 : -161), burn = rest * (p.days >= 5 ? 1.6 : p.days >= 3 ? 1.5 : 1.4), cut = p.goal === 'lean' && bmi >= 20 ? Math.min(350, burn * .15) : 0, want = Math.max(rest, burn - cut + (p.goal === 'muscle' ? 150 : 0)), r = v => Math.round(v / 50) * 50;
  return { lo: r(want - 100), hi: r(want + 100), p: Math.round(Math.min(kg, 25 * m2) * (p.goal === 'muscle' ? 1.6 : 1.4) / 5) * 5, light: bmi < 20 && p.goal === 'lean', cut: cut > 0 }; }
/* four meals for one day that land near the amounts. The same seed gives the same day, so it only changes when asked or at midnight */
function plan(o, am, seed, iron) { const pool = k => MEALS.filter(m => m.kind === k && mine(o, m)), B = pool('B'), L = pool('L'), N = pool('S'); let h = (seed * 2654435761 + 97) >>> 0; const rnd = () => ((h = (Math.imul(h ^ h >>> 15, 2246822519) + 0x9E3779B9) >>> 0) / 4294967296), pick = a => a[Math.floor(rnd() * a.length)];
  if (!B.length || !L.length || !N.length) return null; const goal = am?.lo ? { k: (am.lo + am.hi) / 2, p: am.p } : { k: am?.none ? 2100 : 1800, p: 80 }; let best = null;
  for (let t = 0; t < 400; t++) { const a = pick(L), c = L.length > 1 ? pick(L.filter(m => m !== a)) : a, D = [pick(B), a, pick(N), c], z = pick(SIZES)[0], T = D.map(m => sum(m, z)), k = T.reduce((x, y) => x + y.k, 0), p = T.reduce((x, y) => x + y.p, 0), fe = T.reduce((x, y) => x + y.fe, 0);
    const bad = Math.abs(k - goal.k) / goal.k * 6 + Math.max(0, goal.p - p) / goal.p * 3 + (a.items[0][0] === c.items[0][0] ? .4 : 0) - (iron ? fe / 40 : 0) + rnd() * .3; if (!best || bad < best.bad) best = { bad, size: z, meals: D, k, p, fe }; } return best; }
const blank = () => ({ diet: 'n', no: {}, sex: 'f', age: 0, cm: 0, preg: 0, hide: 0 });
const num = (v, a, b) => Number.isFinite(+v) ? Math.min(b, Math.max(a, +v)) : a, text = v => String(v ?? '').slice(0, 60);
function cleanFood(q) { const o = blank(); if (!q || typeof q !== 'object') return o; if (DIETS[q.diet]) o.diet = q.diet; for (const i in q.no ?? {}) if (FOOD[i] && Object.hasOwn(FOOD, i) && q.no[i]) o.no[i] = 1; if (q.sex === 'm') o.sex = 'm'; if (+q.age >= 10 && +q.age <= 100) o.age = Math.round(q.age); if (+q.cm >= 100 && +q.cm <= 230) o.cm = Math.round(q.cm); o.preg = q.preg ? 1 : 0; o.hide = q.hide ? 1 : 0; return o; }
function cleanEat(q) { const e = {}; if (q && typeof q === 'object') for (const d of Object.keys(q).filter(d => Number.isInteger(+d) && +d > 10000 && +d < 60000).sort((a, b) => b - a).slice(0, 180)) { if (!Array.isArray(q[d])) continue; const L = q[d].filter(x => x && typeof x === 'object').slice(0, 24).map(x => ({ n: text(x.n) || 'Something', k: Math.round(num(x.k, 0, 4000)), p: Math.round(num(x.p, 0, 300)), ...(MEAL[x.id] && Object.hasOwn(MEAL, x.id) ? { id: x.id } : {}) })); if (L.length) e[d] = L; } return e; }
const total = L => (L ?? []).reduce((t, x) => ({ k: t.k + x.k, p: t.p + x.p }), { k: 0, p: 0 });
const out = { FOODS, FOOD, MEALS, MEAL, SIZES, DIETS, TAGS, sum, mine, ideas, plan, amounts, blank, cleanFood, cleanEat, total }; if (typeof module !== 'undefined' && module.exports) module.exports = out; else root.Food = out;
})(typeof window !== 'undefined' ? window : globalThis);
