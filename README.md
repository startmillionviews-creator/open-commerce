# Open Commerce

A small, open-source **headless commerce backend** — products, carts, checkout and
orders over a clean REST API. Zero dependencies, runs on plain Node.js 18+.

Built for indie sellers and small stores who want a commerce core they can read,
run and extend in an afternoon, instead of a platform they have to fight.

## Quick start

```bash
npm start          # API on http://localhost:9000
npm test           # smoke test: health → products → cart → order
```

## API

| Method | Route | Description |
| --- | --- | --- |
| GET | `/health` | Health check |
| GET | `/store/products` | List products |
| POST | `/store/carts` | Create a cart |
| POST | `/store/carts/:id/line-items` | Add `{ product_id, quantity }` |
| POST | `/store/carts/:id/complete` | Complete checkout, creates an order |
| GET | `/store/orders/:id` | Fetch an order |

Prices are in minor units (paise/cents). Inventory is checked on add and
decremented on checkout.

## Roadmap

- [ ] Persistent storage (SQLite → Postgres)
- [ ] Admin API + dashboard
- [ ] Payments (UPI / Razorpay / Stripe)
- [ ] Discounts, shipping zones, taxes
- [ ] Storefront starter (Next.js)

## Contributing

Issues and pull requests welcome. Please keep changes small, add a test where it
makes sense, and run `npm test` before submitting.

## License

MIT
