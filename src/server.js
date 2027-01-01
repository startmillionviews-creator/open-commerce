const http = require("http");
const { products, carts, orders, id } = require("./store");

const send = (res, status, body) => {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(body));
};
const readBody = (req) => new Promise((resolve) => {
  let data = ""; req.on("data", (c) => (data += c));
  req.on("end", () => { try { resolve(data ? JSON.parse(data) : {}); } catch { resolve({}); } });
});
const cartTotal = (cart) => cart.items.reduce((sum, item) => {
  const p = products.find((x) => x.id === item.product_id);
  return sum + (p ? p.price * item.quantity : 0);
}, 0);

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  const parts = url.pathname.split("/").filter(Boolean);

  if (req.method === "GET" && url.pathname === "/health")
    return send(res, 200, { status: "ok" });

  if (req.method === "GET" && url.pathname === "/store/products")
    return send(res, 200, { products });

  if (req.method === "POST" && url.pathname === "/store/carts") {
    const cart = { id: id("cart"), items: [], created_at: new Date().toISOString() };
    carts.set(cart.id, cart);
    return send(res, 201, { cart: { ...cart, total: 0 } });
  }

  if (req.method === "POST" && parts[0] === "store" && parts[1] === "carts" && parts[3] === "line-items") {
    const cart = carts.get(parts[2]);
    if (!cart) return send(res, 404, { error: "cart_not_found" });
    const { product_id, quantity = 1 } = await readBody(req);
    const product = products.find((p) => p.id === product_id);
    if (!product) return send(res, 404, { error: "product_not_found" });
    if (quantity > product.inventory) return send(res, 400, { error: "insufficient_inventory" });
    const existing = cart.items.find((i) => i.product_id === product_id);
    if (existing) existing.quantity += quantity;
    else cart.items.push({ product_id, quantity });
    return send(res, 200, { cart: { ...cart, total: cartTotal(cart) } });
  }

  if (req.method === "POST" && parts[0] === "store" && parts[1] === "carts" && parts[3] === "complete") {
    const cart = carts.get(parts[2]);
    if (!cart) return send(res, 404, { error: "cart_not_found" });
    if (!cart.items.length) return send(res, 400, { error: "cart_empty" });
    for (const item of cart.items) {
      const p = products.find((x) => x.id === item.product_id);
      p.inventory -= item.quantity;
    }
    const order = { id: id("order"), cart_id: cart.id, items: cart.items,
      total: cartTotal(cart), currency: "INR", status: "placed",
      created_at: new Date().toISOString() };
    orders.set(order.id, order);
    carts.delete(cart.id);
    return send(res, 201, { order });
  }

  if (req.method === "GET" && parts[0] === "store" && parts[1] === "orders") {
    const order = orders.get(parts[2]);
    if (!order) return send(res, 404, { error: "order_not_found" });
    return send(res, 200, { order });
  }

  return send(res, 404, { error: "not_found" });
});

const port = process.env.PORT || 9000;
if (require.main === module) server.listen(port, () => console.log(`open-commerce listening on :${port}`));
module.exports = server;
