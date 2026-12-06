# Repository Guidelines

## Project Structure & Module Organization

This repository is a small Node.js/Express application. `server.js` wires the app and mounts routers; `config.js` holds shop, tax, coupon, and inventory settings. HTTP handlers live in `routes/` (`orders.js`, `products.js`, `customers.js`, and `reports.js`). Business logic is in `lib/`, including pricing, tax, coupons, inventory, Khata ledger, orders, reports, JSON storage, dates, and invoice rendering. Browser assets are under `public/` (`index.html`, `js/`, and `css/`). `data/db.json` is the application’s local data store; treat its customer and financial records as sensitive. Architecture documentation is in `docs/`.

## Build, Test, and Development Commands

- `npm start` runs `node server.js` and starts the Express app on the configured port (default `3000`). Set `ADMIN_KEY` in the environment before starting the app; configuration fails at startup when it is missing.
- `node --test` or `npm test` runs the 23 tests across `test/invoice.test.js`, `test/orders-ledger.test.js`, and `test/inventory.test.js` using Node.js built-in `node:test` and `node:assert`.


## Coding Style & Naming Conventions

Match the existing CommonJS JavaScript style: two-space indentation, single-quoted strings, semicolons, and `var` declarations. Use lowercase filenames with descriptive nouns (for example, `pricing.js`); export functions from `lib/` and keep request/response handling in route modules. Reuse existing helpers for money rounding, tax, coupon validation, and persistence rather than duplicating calculations. No formatter or linter is configured.

## Testing Guidelines

Tests use Node.js built-in `node:test` and `node:assert/strict`; place them under `test/` with `*.test.js` names. Run the full 23-test suite with `node --test` or `npm test`. Characterization tests are named `CURRENT BEHAVIOUR:`; retain that prefix when documenting existing behavior. Cover order totals, GST slabs, coupon limits, inventory checks, Khata debits, and invoice reconciliation, especially where checkout and invoice calculations can diverge.


## Commit & Pull Request Guidelines

No Git history was available in the inspected checkout, so a commit-message convention cannot be confirmed. Use a concise imperative summary (for example, `Fix HSN slab lookup on invoices`). PRs should explain the behavior change, note data/configuration impact, link related work when available, and include UI screenshots for visible changes. Call out manual verification and any invoice or ledger impact.

## Security & Configuration

Keep credentials and deployment-specific values out of source control. The current configuration includes an admin key; replace it with an environment-provided secret before deployment. Back up `data/db.json` before any operation that may modify it.
