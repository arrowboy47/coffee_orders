import { Ingredient } from './Ingredient.js';
import { Drink }      from './Drink.js';

// ╔══════════════════════════════════════════════════════════════╗
// ║  INGREDIENT REGISTRY                                         ║
// ║  Add new ingredients here. Each entry is reusable across     ║
// ║  multiple drinks.                                            ║
// ║    name   = display name                                     ║
// ║    amount = total package size you buy                       ║
// ║    cost   = price of that whole package                      ║
// ╚══════════════════════════════════════════════════════════════╝
export const ingredients = {
  coffeeBeans:      new Ingredient('Really Good Coffee Beans',       '12 oz bag',           18.00),
  cafeDuMonde:      new Ingredient('Cafe Du Monde Coffee',           '15 oz can',            8.00),
  oatMilk:          new Ingredient('Oat Milk',                       '64 fl oz carton',      5.00),
  oatCreamer:       new Ingredient('Trader Joe\'s Oat Creamer',      '16 fl oz bottle',      5.00),
  heavyCream:       new Ingredient('Heavy Cream',                    '1 pint (16 fl oz)',    4.50),
  condensedMilk:    new Ingredient('Sua Ong Tho Condensed Milk',     '14 oz can',            3.00),
  mapleSyrup:       new Ingredient('Maple Syrup',                    '32 fl oz bottle',     12.00),
  brownSugar:       new Ingredient('Brown Sugar',                    '2 lb bag',             3.50),
  sugar:            new Ingredient('Sugar',                          '4 lb bag',             4.00),
  banana:           new Ingredient('Banana',                         'bunch (~6 bananas)',    1.50),
  butter:           new Ingredient('Unsalted Butter',                '1 lb',                 6.00),
  vanillaExtract:   new Ingredient('Vanilla Extract',                '4 fl oz bottle',       7.00),
  cinnamon:         new Ingredient('Cinnamon',                       '2 oz jar',             3.50),
  darkChocolate:    new Ingredient('Torani Dark Chocolate Sauce',    '16 fl oz bottle',      9.00),
  matcha:           new Ingredient('Ceremonial Matcha Powder',        '1 oz tin',            14.00),
  caramelSauce:     new Ingredient('Caramel Sauce',                   '12 fl oz bottle',      9.00),
  ubeExtract:       new Ingredient('Ube Extract',                    '4 fl oz bottle',       8.00),
  honey:            new Ingredient('Honey',                          '12 oz jar',            7.00),
  milk:             new Ingredient('Milk',                           '1/2 gallon',           3.50),
  salt:             new Ingredient('Salt',                           '26 oz container',      0.01),
  water:            new Ingredient('Water',                          'tap',                  0.01),
  ice:              new Ingredient('Ice',                            '5 lb bag',             0.01),
};

// Shorthand alias for the registry (less typing in drink definitions)
const ing = ingredients;

// ╔══════════════════════════════════════════════════════════════╗
// ║  MENU                                                        ║
// ║  Add new drinks here. ingredients is a list of entries:      ║
// ║    { ingredient: ing.<name>, serving: '<amount>' }           ║
// ║  serving = how much of the ingredient goes in this drink     ║
// ╚══════════════════════════════════════════════════════════════╝
export const menu = [

  new Drink({
    name: 'Banana Latte',
    emoji: '🍌',
    category: 'Signature',
    image: 'images/drinks/banana-latte.jpg',
    description: 'Caramelized banana butter sauce w/ espresso and banana cold foam.',
    ingredients: [
      { ingredient: ing.butter,        serving: '1 tbsp' },
      { ingredient: ing.banana,        serving: '2 bananas' },
      { ingredient: ing.brownSugar,    serving: '1 cup' },
      { ingredient: ing.oatMilk,       serving: '1/2 cup' },
      { ingredient: ing.coffeeBeans,   serving: '20g espresso' },
      { ingredient: ing.heavyCream,    serving: '1/3 cup' },
      { ingredient: ing.mapleSyrup,    serving: '1 tbsp' },
      { ingredient: ing.cinnamon,      serving: 'dash' },
      { ingredient: ing.ice,           serving: 'as needed' },
    ],
  }),

  new Drink({
    name: 'The OG',
    emoji: '⭐',
    category: 'Signature',
    image: 'images/drinks/the-og.jpg',
    description: 'My first ever banger.',
    ingredients: [
      { ingredient: ing.oatMilk,       serving: '1/2 cup' },
      { ingredient: ing.coffeeBeans,   serving: '20g espresso' },
      { ingredient: ing.oatCreamer,    serving: '1/4 cup' },
      { ingredient: ing.cinnamon,      serving: 'dash' },
      { ingredient: ing.ice,           serving: 'as needed' },
    ],
  }),

  new Drink({
    name: 'Mocha',
    emoji: '🍫',
    category: 'Signature',
    available: false,
    image: 'images/drinks/mocha.jpg',
    description: 'Dark chocolate sauce with espresso and a chocolate cold foam. V sweet and creamy',
    ingredients: [
      { ingredient: ing.oatMilk,       serving: '1/2 cup + 1 tbsp' },
      { ingredient: ing.heavyCream,    serving: '2 tbsp' },
      { ingredient: ing.darkChocolate, serving: '1 tbsp' },
      { ingredient: ing.coffeeBeans,   serving: '20g espresso' },
      { ingredient: ing.ice,           serving: 'as needed' },
    ],
  }),

  new Drink({
    name: 'Ube',
    emoji: '💜',
    category: 'Signature',
    image: 'images/drinks/ube.jpg',
    description: 'I call this little number the "lean brew".',
    ingredients: [
      { ingredient: ing.coffeeBeans,   serving: '20g espresso' },
      { ingredient: ing.milk,          serving: '1/2 cup' },
      { ingredient: ing.ubeExtract,    serving: '1/2 tsp' },
      { ingredient: ing.oatCreamer,    serving: '1/2 tbsp + 1/4 cup' },
      { ingredient: ing.ice,           serving: 'as needed' },
    ],
  }),

  new Drink({
    name: 'Brown Sugar Latte w/ Honey Cold Foam',
    emoji: '🍯',
    category: 'Signature',
    image: 'images/drinks/brown-sugar-latte.jpg',
    description: 'Brown sugar, vanilla, and espresso with some yummy homemade honey cold foam with a fun cinnamon garnish.',
    ingredients: [
      { ingredient: ing.brownSugar,    serving: '1/2 tbsp' },
      { ingredient: ing.vanillaExtract,serving: 'dash' },
      { ingredient: ing.coffeeBeans,   serving: '20g espresso' },
      { ingredient: ing.heavyCream,    serving: '2 tbsp' },
      { ingredient: ing.oatMilk,       serving: '1 tbsp' },
      { ingredient: ing.honey,         serving: '1 tsp' },
      { ingredient: ing.cinnamon,      serving: 'dash' },
      { ingredient: ing.salt,          serving: 'dash' },
      { ingredient: ing.ice,           serving: 'as needed' },
    ],
  }),

  new Drink({
    name: 'Viet Coffee',
    emoji: '🌟',
    category: 'Signature',
    image: 'images/drinks/viet-coffee.jpg',
    description: 'Basic and yummy. If you REALLY need caffeine this the go to. One of my favs.',
    ingredients: [
      { ingredient: ing.salt,          serving: 'dash' },
      { ingredient: ing.cafeDuMonde,   serving: '3 tbsp' },
      { ingredient: ing.water,         serving: 'as needed' },
      { ingredient: ing.condensedMilk, serving: '1 tbsp' },
      { ingredient: ing.ice,           serving: 'as needed' },
    ],
  }),

  new Drink({
    name: 'Salted Caramel Cold Foam Latte',
    emoji: '🍮',
    category: 'Signature',
    image: 'images/drinks/salted-caramel-latte.jpg',
    description: 'Espresso and oat milk over ice, topped with a thick homemade salted caramel cold foam. Sweet, salty, and completely irresistible.',
    ingredients: [
      { ingredient: ing.coffeeBeans,   serving: '20g espresso' },
      { ingredient: ing.oatMilk,       serving: '1/2 cup' },
      { ingredient: ing.heavyCream,    serving: '3 tbsp' },
      { ingredient: ing.milk,          serving: '2 tbsp' },
      { ingredient: ing.caramelSauce,  serving: '1/2 fl oz' },
      { ingredient: ing.brownSugar,    serving: '1 tbsp' },
      { ingredient: ing.cinnamon,      serving: 'dash' },
      { ingredient: ing.salt,          serving: 'dash' },
      { ingredient: ing.ice,           serving: 'as needed' },
    ],
  }),

  new Drink({
    name: 'Salted Maple Matcha',
    emoji: '🍵',
    category: 'Signature',
    image: 'images/drinks/salted-maple-matcha.jpg',
    description: 'Earthy matcha over oat milk with a silky maple vanilla cold foam and a pinch of salt. Sweet, salty, and addicting.',
    ingredients: [
      { ingredient: ing.matcha,         serving: '2g' },
      { ingredient: ing.oatMilk,        serving: '1/2 cup' },
      { ingredient: ing.heavyCream,     serving: '3 tbsp' },
      { ingredient: ing.mapleSyrup,     serving: '1 tbsp' },
      { ingredient: ing.vanillaExtract, serving: 'dash' },
      { ingredient: ing.salt,           serving: 'dash' },
      { ingredient: ing.ice,            serving: 'as needed' },
    ],
  }),

];
