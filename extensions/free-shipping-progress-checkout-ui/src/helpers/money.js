export function formatCurrency(amount, currencyCode) {
  const safeAmount = Number.isFinite(Number(amount)) ? Number(amount) : 0;
  const safeCurrency = currencyCode || "USD";
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: safeCurrency,
    maximumFractionDigits: 2
  }).format(safeAmount);
}
