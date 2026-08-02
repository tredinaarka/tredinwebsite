export const PRICING_RULES = Object.freeze({
  ABB: 0.7,
  SIEMENS: 0.7,
  CG: 0.62,
});

export function normalizeBrand(brand = '') {
  return String(brand || '').trim().toUpperCase();
}

export function getBrandMultiplier(brand = '') {
  const normalized = normalizeBrand(brand);

  if (normalized in PRICING_RULES) {
    return PRICING_RULES[normalized];
  }

  return 1;
}

export function calculateSellingPrice(listPrice, brand = '') {
  const numericListPrice = Number(listPrice || 0);
  const multiplier = getBrandMultiplier(brand);
  return Math.round(numericListPrice * multiplier);
}

export function formatIndianCurrency(value) {
  const numericValue = Number(value || 0);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(numericValue);
}
