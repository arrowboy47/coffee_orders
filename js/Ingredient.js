export class Ingredient {
  /**
   * Represents a purchasable ingredient in the ingredient registry.
   *
   * @param {string} name   - Display name, e.g. "Espresso Beans"
   * @param {string} amount - Total amount in the package you buy, e.g. "250g bag" or "1L jug"
   * @param {number} cost   - Cost in USD to purchase that whole package
   */
  constructor(name, amount, cost) {
    this.name   = name;
    this.amount = amount; // total package size (what you buy)
    this.cost   = cost;   // price of that package
  }
}
