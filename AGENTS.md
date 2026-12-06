# Repository Guidelines

## Project Structure & Module Organization

This repository is a small Node.js/Express application. `server.js` wires the app and mounts routers; `config.js` holds shop, tax, coupon, and inventory settings. HTTP handlers live in `routes/` (`orders.js`, `products.js`, `customers.js`, and `reports.js`). Business logic is in `lib/`, including pricing, tax, coupons, inventory, Khata ledger, orders, reports, JSON storage, dates, and invoice rendering. Browser assets are under `public/` (`index.html`, `js/`, and `css/`). `data/db.json` is the application’s local data store; treat its customer and financial records as sensitive. Architecture documentation is in `docs/`.

## Build, Test, and Development Commands

- `npm start` runs `node server.js` and starts the Express app on the configured port (default `3000`).
- `npm test` is currently a placeholder that exits with “no test specified”; there is no build script or test framework configured.

Do not assume a change is covered by automated tests. For behavioral changes, describe the manual checks performed and avoid using real customer data.

## Coding Style & Naming Conventions

Match the existing CommonJS JavaScript style: two-space indentation, single-quoted strings, semicolons, and `var` declarations. Use lowercase filenames with descriptive nouns (for example, `pricing.js`); export functions from `lib/` and keep request/response handling in route modules. Reuse existing helpers for money rounding, tax, coupon validation, and persistence rather than duplicating calculations. No formatter or linter is configured.

## Testing Guidelines

There are no test files or established test naming conventions. If adding tests, first propose a lightweight framework and place tests consistently (for example, under `test/` with `*.test.js` names). Cover order totals, GST slabs, coupon limits, inventory checks, Khata debits, and invoice reconciliation, especially where checkout and invoice calculations can diverge.

## Commit & Pull Request Guidelines

No Git history was available in the inspected checkout, so a commit-message convention cannot be confirmed. Use a concise imperative summary (for example, `Fix HSN slab lookup on invoices`). PRs should explain the behavior change, note data/configuration impact, link related work when available, and include UI screenshots for visible changes. Call out manual verification and any invoice or ledger impact.

## Security & Configuration

Keep credentials and deployment-specific values out of source control. The current configuration includes an admin key; replace it with an environment-provided secret before deployment. Back up `data/db.json` before any operation that may modify it.
