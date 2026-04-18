/**
 * Ingredient cost calculator.
 *
 * Formula: (serving_amount / package_amount) × package_cost
 *
 * Handles volume (ml/fl oz/cup/tbsp/tsp/pint/gallon/L),
 * weight (g/oz/lb/kg), and count (bananas).
 *
 * When a package is in weight and a serving is in volume (or vice versa),
 * a density table bridges the gap for common ingredients.
 */

// ── Unit → base conversions ───────────────────────────────────────────────────

/** Volume: everything → ml */
const TO_ML = {
  ml: 1, l: 1000,
  floz: 29.5735,
  cup: 236.588, cups: 236.588,
  tbsp: 14.787, tablespoon: 14.787, tablespoons: 14.787,
  tsp: 4.929,   teaspoon: 4.929,   teaspoons: 4.929,
  pint: 473.176, pints: 473.176,
  quart: 946.353,
  gallon: 3785.41, gallons: 3785.41,
};

/** Weight: everything → g */
const TO_G = {
  g: 1, gram: 1, grams: 1,
  kg: 1000,
  oz: 28.3495, ounce: 28.3495, ounces: 28.3495,
  lb: 453.592, lbs: 453.592, pound: 453.592, pounds: 453.592,
};

/**
 * Approximate densities (g/ml) for ingredients sold by weight but used by volume.
 * Keyed by lowercase substring of the ingredient name.
 */
const DENSITY = {
  'brown sugar': 0.93,
  'sugar':       0.85,
  'salt':        1.22,
  'cinnamon':    0.53,
  'honey':       1.42,
  'butter':      0.91,
  'condensed':   1.32,  // condensed milk
  'coffee':      0.40,  // ground coffee / espresso
  'matcha':      0.30,
};

function getDensity(ingredientName) {
  const lower = ingredientName.toLowerCase();
  for (const [key, density] of Object.entries(DENSITY)) {
    if (lower.includes(key)) return density;
  }
  return null;
}

// ── Fraction parser ───────────────────────────────────────────────────────────

function parseFraction(s) {
  s = s.trim();
  const m = s.match(/^(\d+)\/(\d+)$/);
  return m ? parseInt(m[1]) / parseInt(m[2]) : parseFloat(s);
}

// ── Single token parser ───────────────────────────────────────────────────────

/**
 * Parse a single amount string into { value, unit }.
 * Returns null for zero-cost markers (tap, unlimited, as needed).
 *
 * @param {string} raw
 * @returns {{ value: number, unit: string } | null}
 */
function parseToken(raw) {
  raw = raw.trim().toLowerCase();

  if (/^(tap|unlimited|as needed)$/.test(raw)) return null;

  // Dash / pinch → tiny volume
  if (/^dash$/.test(raw))  return { value: 0.62, unit: 'ml' }; // ≈ ⅛ tsp
  if (/^pinch$/.test(raw)) return { value: 0.31, unit: 'ml' };

  // Count items: "2 bananas", "6 count"
  const countM = raw.match(/^([\d.]+)\s*(banana|bananas|count|piece|pieces)$/);
  if (countM) return { value: parseFloat(countM[1]), unit: 'count' };

  // Number (fraction or decimal) + unit + optional trailing text
  // Put longer alternatives first (fl oz before oz)
  const m = raw.match(
    /^([\d\/\.]+)\s*(fl\.?\s*oz|tablespoons?|teaspoons?|gallons?|quarts?|pints?|cups?|tbsp|tsp|kg|lbs?|pounds?|ounces?|oz|grams?|g|ml|l)\b/
  );
  if (!m) return null;

  const value = parseFraction(m[1]);
  // Normalize unit string to a key in TO_ML / TO_G
  let unit = m[2].replace(/\s+/g, '').toLowerCase().replace(/\.$/, '');
  // Collapse plural / aliases
  if (unit === 'floz' || unit === 'fl.oz') unit = 'floz';

  return { value, unit };
}

// ── Package parser ────────────────────────────────────────────────────────────

/**
 * Parse an ingredient's package `amount` string.
 * Handles "bunch (~6 bananas)", "1 pint (16 fl oz)" (uses parenthetical), etc.
 */
function parsePackage(str) {
  str = str.trim();

  if (/^(tap|unlimited)$/i.test(str)) return null;

  // "bunch (~6 bananas)" → count
  const bunchM = str.match(/bunch.*?~?(\d+)/i);
  if (bunchM) return { value: parseInt(bunchM[1]), unit: 'count' };

  // Prefer parenthetical when present: "1 pint (16 fl oz)" → parse "16 fl oz"
  const parenM = str.match(/\(([^)]+)\)/);
  if (parenM) {
    const inner = parseToken(parenM[1]);
    if (inner) return inner;
  }

  return parseToken(str);
}

// ── Compound amount parser ────────────────────────────────────────────────────

/**
 * Parse a serving string that may contain addition: "1/2 cup + 1 tbsp".
 * Returns the combined total in ml or g (same dimension required for all parts).
 */
function parseAmount(str) {
  if (str.includes('+')) {
    const parts = str.split('+').map(s => parseToken(s.trim())).filter(Boolean);
    if (parts.length === 0) return null;

    const mlValues = parts.map(p => toMl(p));
    if (mlValues.every(v => v !== null)) {
      return { value: mlValues.reduce((a, b) => a + b, 0), unit: 'ml' };
    }
    const gValues = parts.map(p => toG(p));
    if (gValues.every(v => v !== null)) {
      return { value: gValues.reduce((a, b) => a + b, 0), unit: 'g' };
    }
    return parts[0]; // fallback to first part
  }
  return parseToken(str);
}

// ── Base converters ───────────────────────────────────────────────────────────

function toMl(p) {
  if (!p) return null;
  const f = TO_ML[p.unit];
  return f !== undefined ? p.value * f : null;
}

function toG(p) {
  if (!p) return null;
  const f = TO_G[p.unit];
  return f !== undefined ? p.value * f : null;
}

// ── Public API ────────────────────────────────────────────────────────────────

/**
 * Calculate the cost of using `serving` of `ingredient`.
 *
 * @param {import('./Ingredient.js').Ingredient} ingredient
 * @param {string} serving - e.g. "1/2 cup", "20g", "dash", "2 bananas"
 * @returns {number} cost in USD (0 if units are incompatible or ingredient costs nothing)
 */
export function servingCost(ingredient, serving) {
  if (ingredient.cost === 0) return 0;

  const pkg = parsePackage(ingredient.amount);
  const srv = parseAmount(serving);
  if (!pkg || !srv) return 0;

  const pkgMl = toMl(pkg);
  const srvMl = toMl(srv);
  const pkgG  = toG(pkg);
  const srvG  = toG(srv);

  // Volume ↔ volume
  if (pkgMl !== null && srvMl !== null && pkgMl > 0) {
    return (srvMl / pkgMl) * ingredient.cost;
  }
  // Weight ↔ weight
  if (pkgG !== null && srvG !== null && pkgG > 0) {
    return (srvG / pkgG) * ingredient.cost;
  }
  // Count ↔ count
  if (pkg.unit === 'count' && srv.unit === 'count' && pkg.value > 0) {
    return (srv.value / pkg.value) * ingredient.cost;
  }
  // Weight package, volume serving → bridge via density
  if (pkgG !== null && srvMl !== null && pkgG > 0) {
    const d = getDensity(ingredient.name);
    if (d) return ((srvMl * d) / pkgG) * ingredient.cost;
  }
  // Volume package, weight serving → bridge via density
  if (pkgMl !== null && srvG !== null && pkgMl > 0) {
    const d = getDensity(ingredient.name);
    if (d) return ((srvG / d) / pkgMl) * ingredient.cost;
  }

  return 0; // unmatchable dimensions
}
