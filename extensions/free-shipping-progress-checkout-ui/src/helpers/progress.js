export const FREE_SHIPPING_THRESHOLD = 2500;

export function toNumber(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function calculateRemaining(subtotalAmount, threshold = FREE_SHIPPING_THRESHOLD) {
  const subtotal = toNumber(subtotalAmount);
  const goal = toNumber(threshold);
  const remaining = goal - subtotal;
  return remaining > 0 ? Math.ceil(remaining) : 0;
}

export function hasUnlockedFreeShipping(subtotalAmount, threshold = FREE_SHIPPING_THRESHOLD) {
  return calculateRemaining(subtotalAmount, threshold) === 0;
}
