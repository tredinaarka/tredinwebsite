/** Client-safe INR formatter (no server-only imports). */
export function formatINR(amount) {
  const n = Math.round(Number(amount) || 0);
  try {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency', currency: 'INR',
      maximumFractionDigits: 0, minimumFractionDigits: 0,
    }).format(n);
  } catch {
    return '₹' + n.toLocaleString('en-IN');
  }
}
