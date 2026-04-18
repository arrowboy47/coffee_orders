import { servingCost } from './pricing.js';

export class Drink {
  /**
   * @param {object} opts
   * @param {string} opts.name
   * @param {Array<{ ingredient: Ingredient, serving: string }>} opts.ingredients
   *   Each entry pairs an Ingredient with the serving amount used per drink:
   *     { ingredient: ingredients.espressoShot, serving: '18g' }
   *   - ingredient.amount = total package size you buy (e.g. "64 fl oz carton")
   *   - ingredient.cost   = price to buy that whole package
   *   - serving           = how much goes into this drink (e.g. "1/2 cup")
   * @param {string} [opts.description]
   * @param {string} [opts.emoji]
   * @param {string} [opts.category]
   */
  constructor({ name, ingredients = [], description = '', emoji = '☕', category = 'Coffee', image = null, available = true }) {
    this.name         = name;
    this.ingredients  = ingredients;
    this.description  = description;
    this.emoji        = emoji;
    this.category     = category;
    this.image        = image;
    this.available    = available;
    this.timesOrdered = 0;
  }

  /** Calculated cost based on proportional ingredient use. */
  get cost() {
    return this.ingredients.reduce(
      (sum, { ingredient, serving }) => sum + servingCost(ingredient, serving),
      0
    );
  }

  /** Record that this drink was ordered (increments the counter). */
  order(quantity = 1) {
    this.timesOrdered += quantity;
  }
}
