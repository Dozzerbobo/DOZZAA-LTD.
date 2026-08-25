export function formatNaira(n: number): string {
  n = Math.round(n || 0);
  return "₦" + n.toLocaleString("en-NG");
}

export function formatNumber(n: number): string {
  n = n || 0;
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + "M";
  if (n >= 1_000) return (n / 1_000).toFixed(1) + "K";
  return String(n);
}
