export class Cart {
  constructor() {
    /** @type {Map<string, { drink: Drink, quantity: number }>} */
    this.items = new Map();
  }

  add(drink) {
    if (this.items.has(drink.name)) {
      this.items.get(drink.name).quantity++;
    } else {
      this.items.set(drink.name, { drink, quantity: 1 });
    }
  }

  remove(drinkName) {
    const item = this.items.get(drinkName);
    if (!item) return;
    item.quantity--;
    if (item.quantity <= 0) this.items.delete(drinkName);
  }

  clear() {
    this.items.clear();
  }

  get itemCount() {
    let n = 0;
    for (const { quantity } of this.items.values()) n += quantity;
    return n;
  }

  get total() {
    let t = 0;
    for (const { drink, quantity } of this.items.values()) t += drink.cost * quantity;
    return t;
  }

  get isEmpty() {
    return this.items.size === 0;
  }

  toArray() {
    return Array.from(this.items.values());
  }
}
