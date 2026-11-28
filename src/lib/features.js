// Feature switches.
//
// Payments are off: for now Jokkoo only connects clients with producers and
// influencers, who agree on price and payment between themselves in
// Messages. To bring payments back:
//   1. set PAYMENTS_ENABLED to true,
//   2. rebuild the Payments page (see git history: src/pages/Payments.jsx)
//      on top of src/lib/payments.js and add its route in App.jsx,
//   3. the `transactions` table and the 'payment' notification type are
//      still in the database, unused.
export const PAYMENTS_ENABLED = false;
