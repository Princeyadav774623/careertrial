export const order = `function total(order) {
  const price = order.price;
  const count = order.count;
  const fee = order.delivery;
  const discount = order.coupon;

  let bill = price * count;
  bill = bill + fee;

  if (discount > 0) {
    bill = bill + discount;
  }

  return bill;
}`;
export const starter = `function estimate(items) {
  // 25 minutes + 5 per item
  // An empty cart takes 0 minutes
  return items;
}`;
export const ci = starter.replace("return items", "return 25 + items * 5");
export const cases = [0, 1, 2, 5].map((n) => ({
  n,
  value: n ? 25 + 5 * n : 0,
}));

// Tab-local handoff across DevHost remounts. Independent days still have fixtures.
export const handoffs = {
  day: { brief: "", feature: "", release: "" },
  week: { brief: "", feature: "", release: "" },
};
export function candidate(feature: string) {
  if (!feature) return ci;
  return `function estimate(items) {
  // A teammate added a fallback for missing estimates.
  return calculate(items) || 25;
}

function calculate(items) {
  const submitted = (() => {
${feature}
    return estimate;
  })();
  return submitted(items);
}`;
}
