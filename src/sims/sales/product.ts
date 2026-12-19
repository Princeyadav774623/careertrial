export type FeatureId = 'billing' | 'udhaar' | 'stock';

export const product = {
  name: 'Dukaan Khata',
  price: '₹299 a month',
  features: [
    { id: 'billing', name: 'Fast billing', text: 'Make a correct bill in seconds, even when the shop is full.' },
    { id: 'udhaar', name: 'Udhaar book', text: 'See who owes what, and send a polite reminder.' },
    { id: 'stock', name: 'Stock alerts', text: 'Know what is running low or close to its expiry date.' },
  ] satisfies { id: FeatureId; name: string; text: string }[],
  quote: { text: 'Earlier I closed the shop at 10 and the accounts at 11. Now both finish together.', who: 'Sunita, general store owner' },
};

/** Other shops on purpose: using Ramesh, Farida or Vikram here would give away what calls must uncover. */
export const quizItems: { id: string; shop: string; problem: string; feature: FeatureId; why: string }[] = [
  { id: 'sweets', shop: 'Sweet shop', problem: 'At festival time the queue is long because totals are added by hand.', feature: 'billing', why: 'Adding totals by hand is slow. Fast billing fixes the queue.' },
  { id: 'stationery', shop: 'Stationery shop', problem: 'A school buys every week and pays at the end of the month. The owner forgets how much.', feature: 'udhaar', why: 'Buying now and paying later is udhaar. The udhaar book remembers the amount.' },
  { id: 'dairy', shop: 'Dairy', problem: 'Paneer packets at the back of the fridge go bad before anyone notices.', feature: 'stock', why: 'This is about dates on the shelf. Stock alerts warn the owner in time.' },
  { id: 'hardware', shop: 'Hardware shop', problem: 'Customers walk away because the size they want has just finished.', feature: 'stock', why: 'The owner needs to know before an item finishes. That is a stock alert.' },
  { id: 'tea', shop: 'Tea stall', problem: 'Office staff say “add it to my account”, and the owner feels shy asking for money.', feature: 'udhaar', why: 'The app sends a polite reminder, so the owner doesn’t have to ask.' },
];
