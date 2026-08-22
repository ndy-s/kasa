// The backend renders Money as "12345.00 IDR" (see shared/money.Money.String).
// This parses that string back into a number + currency code for display.
function parseMoney(raw: string): { amount: number; currency: string } {
  const [amountPart, currency = ""] = raw.trim().split(" ");
  return { amount: Number(amountPart), currency };
}

function formatDigits(amount: number, currency: string): string {
  const abs = Math.abs(amount);
  if (currency === "IDR") {
    return new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(abs);
  }
  return abs.toFixed(2);
}

type Sign = "positive" | "negative" | "neutral";

const tones: Record<Sign, string> = {
  positive: "text-positive",
  negative: "text-negative",
  neutral: "text-slate-900 dark:text-slate-100",
};

/** Renders a backend money string with tabular numerals and banking-standard sign coloring. */
export function MoneyAmount({
  value,
  sign,
  className = "",
}: {
  value: string;
  /** Force a sign/color regardless of the raw value (e.g. a credit line that's stored unsigned). */
  sign?: Sign;
  className?: string;
}) {
  const { amount, currency } = parseMoney(value);
  const resolved: Sign = sign ?? (amount < 0 ? "negative" : "neutral");
  const prefix = resolved === "positive" ? "+" : resolved === "negative" ? "-" : "";
  return (
    <span className={`font-mono tabular-nums ${tones[resolved]} ${className}`}>
      {prefix}
      {currency} {formatDigits(amount, currency)}
    </span>
  );
}
