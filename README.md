# ShopLedger

A wholesale & retail POS app with a Khata credit ledger and GST invoicing.
This repo contains three bug fixes completed as a hands-on exercise for the
GeeksforGeeks × OpenAI "Build with Codex" workshop.

## The three tickets

| Ticket | Bug | Files |
|---|---|---|
| 1 | Invoice GST breakdown did not match what checkout billed | `lib/invoice.js` |
| 2 | Order history sorted wrongly, date filters broke, Khata settlements corrupted balances | `lib/orders.js`, `lib/dates.js`, `lib/ledger.js` |
| 3 | Last sellable unit could not be sold; cancelling an order never restored stock | `lib/inventory.js`, `lib/orders.js` |

## Approach

Each bug was handled in two steps:

1. **Characterization tests first** — tests that pin what the code does *today*,
   including the defects. Names begin with `CURRENT BEHAVIOUR:`.
2. **Then the smallest possible fix**, plus a test for the correct behaviour.

## Run the tests

```bash
node --test
