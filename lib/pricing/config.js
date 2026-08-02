/**
 * Central pricing configuration for TRED.in
 * ONE place – all pages read from here. Never hardcode percentages elsewhere.
 *
 * Rules (July 2025 baseline):
 *  ABB     → 70% of list
 *  Siemens → 70% of list
 *  CG      → 62% of list
 *  Others  → 100% of list  (until a discount is configured)
 *
 * The `DEFAULT_DISCOUNTS` map below is the canonical config. Admin overrides
 * (stored in Mongo collection `pricing_config`) are merged on top of this map
 * at request time. The merged map is what `computeSellingPrice()` uses.
 */

export const DEFAULT_DISCOUNTS = Object.freeze({
  ABB: 0.70,
  Siemens: 0.70,
  CG: 0.62,
});

/** Get the discount factor for a given brand (case-insensitive lookup). */
export function getBrandDiscount(brand, overrides = null) {
  const merged = overrides ? { ...DEFAULT_DISCOUNTS, ...overrides } : DEFAULT_DISCOUNTS;
  if (!brand) return 1;
  // exact match first
  if (Object.prototype.hasOwnProperty.call(merged, brand)) return Number(merged[brand]) || 1;
  // case-insensitive fallback
  const key = Object.keys(merged).find(k => k.toLowerCase() === String(brand).toLowerCase());
  return key ? (Number(merged[key]) || 1) : 1;
}

/** Compute selling price. Rounds to nearest whole rupee. */
export function computeSellingPrice(brand, listPrice, overrides = null) {
  const price = Number(listPrice);
  if (!Number.isFinite(price) || price <= 0) return 0;
  const factor = getBrandDiscount(brand, overrides);
  return Math.round(price * factor);
}

/** Format a number in Indian rupee currency: ₹27,600  |  ₹1,25,000  |  ₹20,92,800 */
export function formatINR(amount) {
  const n = Math.round(Number(amount) || 0);
  try {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
      minimumFractionDigits: 0,
    }).format(n);
  } catch {
    return '₹' + n.toLocaleString('en-IN');
  }
}

/** Attach the selling price to a motor object and strip listPrice for the client. */
export function withSellingPrice(motor, overrides = null) {
  if (!motor) return motor;
  const sellingPrice = computeSellingPrice(motor.brand, motor.listPrice, overrides);
  // eslint-disable-next-line no-unused-vars
  const { listPrice, ...rest } = motor;
  return { ...rest, sellingPrice };
}
