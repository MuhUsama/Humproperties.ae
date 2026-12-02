// Reads the amount out of a price typed by hand, understanding the short forms
// people use for property prices: "AED 6.5 Million", "6.5M", "650K", "1.2 Bn",
// "AED 6,500,000" or "1,749,837.87".
const UNIT_MULTIPLIERS: Record<string, number> = {
  k: 1e3,
  thousand: 1e3,
  m: 1e6,
  mn: 1e6,
  mil: 1e6,
  million: 1e6,
  b: 1e9,
  bn: 1e9,
  billion: 1e9,
};

const AMOUNT_PATTERN = /(\d+(?:\.\d+)?|\.\d+)(\s*)(thousand|k|millions?|mil|mn|m|billions?|bn|b)?(?![a-z])/i;

type ParsedPrice = {
  amount: number;
  // The short-form word exactly as typed ("Million", "M", "k"), or null.
  unit: string | null;
  multiplier: number;
  gap: string;
};

function parsePrice(text: string): ParsedPrice | null {
  const match = text.replace(/,/g, "").match(AMOUNT_PATTERN);
  if (!match) return null;

  const unit = match[3] ?? null;
  const multiplier = unit ? UNIT_MULTIPLIERS[unit.toLowerCase().replace(/s$/, "")] : 1;
  const amount = Number(match[1]) * multiplier;
  if (!Number.isFinite(amount)) return null;
  return { amount, unit, multiplier, gap: match[2] };
}

// The full amount in AED, or null when there is no number.
export function parseAedAmount(text: string | number | null | undefined): number | null {
  if (text === null || text === undefined) return null;
  if (typeof text === "number") return Number.isFinite(text) ? text : null;
  return parsePrice(text)?.amount ?? null;
}

// True when the price was typed with a word like "Million", "M" or "K".
export function hasShortFormUnit(text: string): boolean {
  return Boolean(parsePrice(text)?.unit);
}

// Writes an amount in the same short form the price was typed in, e.g. a USD
// conversion of "AED 6.5 Million" becomes "1.77 Million".
export function formatInTypedUnit(amount: number, typedPrice: string): string {
  const parsed = parsePrice(typedPrice);
  if (!parsed?.unit) return Math.round(amount).toLocaleString("en-US");
  const short = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(amount / parsed.multiplier);
  return `${short}${parsed.gap}${parsed.unit}`;
}
