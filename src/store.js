// In-memory data store with seed catalogue. Swap for a database in production.
const products = [
  { id: "prod_tee", title: "Classic Tee", price: 49900, currency: "INR", inventory: 120 },
  { id: "prod_mug", title: "Ceramic Mug", price: 29900, currency: "INR", inventory: 80 },
  { id: "prod_cap", title: "Snapback Cap", price: 39900, currency: "INR", inventory: 45 }
];
const carts = new Map();
const orders = new Map();
let seq = 1;
const id = (prefix) => `${prefix}_${(seq++).toString(36)}${Date.now().toString(36)}`;
module.exports = { products, carts, orders, id };
