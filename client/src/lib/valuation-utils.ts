export function roundToNearest(value: number, nearest: number): number {
  return Math.round(value / nearest) * nearest;
}

export function formatCurrency(value: number, currency: "EUR" | "TRY"): string {
  const rounded = currency === "EUR" ? roundToNearest(value, 5000) : roundToNearest(value, 50000);
  return new Intl.NumberFormat(currency === "EUR" ? "de-DE" : "tr-TR", {
    style: "currency",
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(rounded);
}

export function formatCurrencyCompact(value: number): string {
  const rounded = roundToNearest(value, 5000);
  if (rounded >= 1000000) {
    return `${(rounded / 1000000).toFixed(1)}M`;
  }
  return `${(rounded / 1000).toFixed(0)}K`;
}

export function formatPercent(value: number): string {
  return `%${(value * 100).toFixed(1)}`;
}

export function calculateValuation(
  baseRevenue: number,
  profitMargin: number,
  discountRate: number,
  exchangeRate: number
): { eurValue: number; tryValue: number } {
  if (!exchangeRate || exchangeRate <= 0 || discountRate <= 0) {
    return { eurValue: 0, tryValue: 0 };
  }

  const eurValue = (baseRevenue * profitMargin) / discountRate;
  const tryValue = eurValue * exchangeRate;

  return { eurValue, tryValue };
}

export function buildSensitivityMatrix(
  baseRevenue: number,
  profitMargins: number[],
  discountRates: number[]
): number[][] {
  return profitMargins.map(pm => 
    discountRates.map(dr => (baseRevenue * pm) / dr)
  );
}
