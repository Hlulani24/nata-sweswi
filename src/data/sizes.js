// Sizes the admin can offer on a product.
// Adults use letter sizes, kids use age ranges, and the admin can add ANY other size by typing it.
export const ADULT_SIZES = ["XS", "S", "M", "L", "XL", "2XL", "3XL", "4XL", "5XL"];
export const KIDS_SIZES = ["2-3", "4-5", "6-7", "8-9", "10-11", "12-13", "14-15"];
export const OTHER_SIZES = ["One size"];
export const ALL_SIZES = [...ADULT_SIZES, ...KIDS_SIZES, ...OTHER_SIZES];

const DEFAULT = ["S", "M", "L", "XL", "2XL"];

// Shows sizes in a sensible order: adult letters, then kids ages, then "One size", then custom ones.
const rank = (s) => {
  const i = ALL_SIZES.indexOf(s);
  return i === -1 ? ALL_SIZES.length : i;
};

export const isKidsSize = (s) => /^\d{1,2}\s*-\s*\d{1,2}$/.test(String(s)) || /\b(yrs?|years?|months?|m)\b/i.test(String(s));

export function sizesFor(p) {
  if (p.sizes && p.sizes.length) {
    return p.sizes
      .map((s, i) => ({ s, i }))
      .sort((a, b) => rank(a.s) - rank(b.s) || a.i - b.i)
      .map((x) => x.s);
  }
  return p.cat === "Headwear" ? ["One size"] : DEFAULT;
}
