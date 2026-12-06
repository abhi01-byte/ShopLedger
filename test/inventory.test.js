'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const inventory = require('../lib/inventory');
const orders = require('../lib/orders');

function product(stock, reserved) {
  return { id: 17, sku: 'SKU-17', name: 'Rice', hsn: '1006', price: 40, stock, reserved };
}

function routeOrderItem(p, qty) {
  // Same stored shape as routes/orders.js: id and qty, plus product details.
  return { id: p.id, sku: p.sku, name: p.name, hsn: p.hsn, price: p.price, qty };
}

test('inventory.check allows qty 1 when sellable stock is 1', () => {
  const p = product(1, 0);
  assert.deepEqual(inventory.check([p], [{ id: p.id, qty: 1 }]), { ok: true });
});

test('inventory.check allows buying exactly the remaining sellable quantity, but never more', () => {
  const p = product(4, 3);

  assert.deepEqual(inventory.check([p], [{ id: p.id, qty: 1 }]), { ok: true });
  assert.equal(inventory.check([p], [{ id: p.id, qty: 2 }]).ok, false);
});

test('inventory.check rejects qty 2 when sellable stock is 1', () => {
  const p = product(1, 0);
  assert.deepEqual(inventory.check([p], [{ id: p.id, qty: 2 }]), {
    ok: false,
    msg: 'Rice is out of stock (1 sellable available)'
  });
});

test('CURRENT BEHAVIOUR: inventory.check accepts qty 0 when sellable stock is 1', () => {
  const p = product(1, 0);
  assert.deepEqual(inventory.check([p], [{ id: p.id, qty: 0 }]), { ok: true });
});

test('inventory.check allows the sellable unit with stock 4 and reserved 3', () => {
  const p = product(4, 3);
  assert.equal(inventory.getSellableStock(p), 1);
  assert.deepEqual(inventory.check([p], [{ id: p.id, qty: 1 }]), { ok: true });
});

test('cancelling a pending route-shaped order restores stock exactly once', () => {
  const p = product(5, 2);
  const item = routeOrderItem(p, 1);
  const db = {
    products: [p],
    orders: [{ id: 1001, status: 'pending', paymentMode: 'cash', items: [item], total: 40 }]
  };

  const beforeOrder = { stock: p.stock, reserved: p.reserved };
  inventory.reserve(db.products, db.orders[0].items);
  const afterReserve = { stock: p.stock, reserved: p.reserved };
  const result = orders.cancel(db, 1001, 'test cancellation');
  const afterCancel = { stock: p.stock, reserved: p.reserved };

  assert.deepEqual(beforeOrder, { stock: 5, reserved: 2 });
  assert.deepEqual(afterReserve, { stock: 4, reserved: 2 });
  assert.equal(result.ok, true);
  assert.equal(result.order.status, 'cancelled');
  assert.deepEqual(afterCancel, { stock: 5, reserved: 2 });
  assert.deepEqual(orders.cancel(db, 1001, 'second attempt'), {
    ok: false,
    error: 'Order #1001 is already cancelled'
  });
  assert.deepEqual({ stock: p.stock, reserved: p.reserved }, { stock: 5, reserved: 2 });
});
