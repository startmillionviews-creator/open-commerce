const assert = require("assert");
const server = require("../src/server");
server.listen(0, async () => {
  const base = `http://127.0.0.1:${server.address().port}`;
  const j = async (r) => r.json();
  assert.equal((await j(await fetch(`${base}/health`))).status, "ok");
  const { products } = await j(await fetch(`${base}/store/products`));
  assert.ok(products.length >= 1);
  const { cart } = await j(await fetch(`${base}/store/carts`, { method: "POST" }));
  const added = await j(await fetch(`${base}/store/carts/${cart.id}/line-items`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ product_id: products[0].id, quantity: 2 }) }));
  assert.equal(added.cart.total, products[0].price * 2);
  const { order } = await j(await fetch(`${base}/store/carts/${cart.id}/complete`, { method: "POST" }));
  assert.equal(order.status, "placed");
  console.log("smoke test passed");
  server.close();
});
