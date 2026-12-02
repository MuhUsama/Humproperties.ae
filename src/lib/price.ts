// Reads the amount out of a price typed by hand, understanding the short forms
// people use for property prices: "AED 6.5 Million", "6.5M", "650K", "1.2 Bn",
// "AED 6,500,000" or "1,749,837.87". Returns null when there is no number.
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

const AMOUNT_PATTERN = /(\d+(?:\.\d+)?|\.\d+)\s*(thousand|k|millions?|mil|mn|m|billions?|bn|b)?(?![a-z])/;

export function parseAedAmount(text: string | number | null | undefined): number | null {
  if (text === null || text === undefined) return null;
  if (typeof text === "number") return Number.isFinite(text) ? text : null;

  const match = text.toLowerCase().replace(/,/g, "").match(AMOUNT_PATTERN);
  if (!match) return null;

  const unit = match[2]?.replace(/s$/, "");
  const amount = Number(match[1]) * (unit ? UNIT_MULTIPLIERS[unit] : 1);
  return Number.isFinite(amount) ? amount : null;
}
