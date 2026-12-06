export function formatMoney(
  val: number | null | undefined,
  currency: 'EUR' | 'USD' = 'EUR',
  decimals = 1,
  withSuffix = true
): string {
  if (val === null || val === undefined || !Number.isFinite(val)) return 'N/A';
  const symbol = currency === 'EUR' ? '€' : '$';
  const sign = val < 0 ? '-' : '';
  const abs = Math.abs(val);
  const formatted = abs.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return `${sign}${symbol}${formatted}${withSuffix ? 'M' : ''}`;
}

export function formatSharePrice(
  val: number | null | undefined,
  currency: 'EUR' | 'USD' = 'EUR'
): string {
  return formatMoney(val, currency, 2, false);
}

export function formatPercent(
  val: number | null | undefined,
  decimals = 1,
  showSign = false
): string {
  if (val === null || val === undefined || !Number.isFinite(val)) return 'N/A';
  const pct = val * 100;
  const sign = showSign && pct > 0 ? '+' : '';
  return `${sign}${pct.toFixed(decimals)}%`;
}

export function formatMultiple(
  val: number | null | undefined,
  decimals = 2
): string {
  if (val === null || val === undefined || !Number.isFinite(val)) return 'N/A';
  return `${val.toFixed(decimals)}x`;
}

export function formatNumber(
  val: number | null | undefined,
  decimals = 2
): string {
  if (val === null || val === undefined || !Number.isFinite(val)) return 'N/A';
  return val.toFixed(decimals);
}

export function formatDays(
  val: number | null | undefined,
  unit = 'd'
): string {
  if (val === null || val === undefined || !Number.isFinite(val)) return 'N/A';
  return `${val.toFixed(1)} ${unit}`;
}
