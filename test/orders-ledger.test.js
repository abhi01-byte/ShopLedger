'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const orders = require('../lib/orders');
const dates = require('../lib/dates');
const ledger = require('../lib/ledger');

function order(id, date) {
  return { id, date, customer: 'Customer ' + id, status: 'completed' };
}

function customerDb() {
  return {
    nextSettlementId: 501,
    settlements: [],
    customers: [{
      id: 7,
      name: 'Asha Stores',
      openingBalance: 0,
      totalBilled: 2432.01,
      totalSettled: 1200,
      balance: 1232.01
    }]
  };
}

test('orders.list returns real newest-first dates and applies inclusive picker date filters', () => {
  const db = { orders: [
    order(1, '15/03/2022'),
    order(2, '30/01/2022'),
    order(3, '28/12/2021')
  ] };

  assert.deepEqual(orders.list(db).map((o) => o.id), [1, 2, 3]);
  assert.deepEqual(orders.list(db, { from: '2022-01-01', to: '2022-03-31' }).map((o) => o.id), [1, 2]);
  assert.deepEqual(orders.list(db, { from: '2022-02-01' }).map((o) => o.id), [1]);
  assert.deepEqual(orders.list(db, { to: '2022-02-28' }).map((o) => o.id), [2, 3]);
});

test('ledger.recordSettlement treats JSON amount strings as numbers and rejects invalid amounts', () => {
  const db = {
    nextSettlementId: 501,
    settlements: [],
    customers: [{
      id: 7,
      name: 'Meera Joshi',
      openingBalance: 450,
      totalBilled: 1982.01,
      totalSettled: 1200,
      balance: 1232.01
    }]
  };
  const result = ledger.recordSettlement(db, 7, '500', 'upi');

  assert.equal(result.ok, true);
  assert.equal(result.customer.totalSettled, 1700);
  assert.equal(typeof result.customer.totalSettled, 'number');
  assert.equal(result.customer.balance, 732.01);
  assert.equal(result.settlement.amount, 500);
  assert.equal(typeof result.settlement.amount, 'number');

  for (const amount of [0, -1, '', 'not-a-number', '0', '-1', null, undefined]) {
    const invalidDb = customerDb();
    const invalid = ledger.recordSettlement(invalidDb, 7, amount);
    assert.equal(invalid.ok, false, 'expected invalid amount ' + String(amount) + ' to be rejected');
    assert.equal(invalidDb.customers[0].totalSettled, 1200);
    assert.equal(invalidDb.settlements.length, 0);
    assert.equal(invalidDb.nextSettlementId, 501);
  }
});

test('orders.list sorts mixed DD/MM/YYYY dates newest first', () => {
  const db = { orders: [
    order(1, '15/03/2022'),
    order(2, '30/01/2022'),
    order(3, '28/12/2021')
  ] };

  assert.deepEqual(orders.list(db).map((o) => o.id), [1, 2, 3]);
  assert.deepEqual(orders.list(db).map((o) => o.date), ['15/03/2022', '30/01/2022', '28/12/2021']);
});

test('orders.list applies inclusive YYYY-MM-DD range filters to DD/MM/YYYY data', () => {
  const db = { orders: [
    order(1, '15/03/2022'),
    order(2, '30/01/2022'),
    order(3, '28/12/2021')
  ] };

  assert.deepEqual(orders.list(db, { from: '2022-01-01', to: '2022-03-31' }).map((o) => o.id), [1, 2]);
  assert.deepEqual(orders.list(db, { from: '2022-02-01' }).map((o) => o.id), [1]);
  assert.deepEqual(orders.list(db, { to: '2022-02-28' }).map((o) => o.id), [2, 3]);
});

test('CURRENT BEHAVIOUR: dates.normalizeDateKey converts YYYY-MM-DD by rearranging fields and leaves DD/MM/YYYY unchanged', () => {
  assert.equal(dates.normalizeDateKey('2022-03-15'), '15/03/2022');
  assert.equal(dates.normalizeDateKey(' 30/01/2022 '), '30/01/2022');
  assert.equal(dates.normalizeDateKey(''), '');
  assert.equal(dates.normalizeDateKey('2022-3-5'), '5/3/2022');
});

test('CURRENT BEHAVIOUR: ledger.recordSettlement with numeric 500 preserves numeric totals and balance', () => {
  const db = customerDb();
  const result = ledger.recordSettlement(db, 7, 500, 'cash', 'counter payment');

  assert.equal(result.ok, true);
  assert.equal(result.customer.totalSettled, 1700);
  assert.equal(result.customer.balance, 732.01);
  assert.equal(typeof result.customer.totalSettled, 'number');
  assert.equal(result.settlement.amount, 500);
  assert.equal(db.settlements.length, 1);
});

test('ledger.recordSettlement converts string "500" to a number and preserves Meera’s ₹732.01 balance', () => {
  const db = customerDb();
  const result = ledger.recordSettlement(db, 7, '500', 'upi');

  assert.equal(result.ok, true);
  assert.equal(result.customer.totalSettled, 1700);
  assert.equal(typeof result.customer.totalSettled, 'number');
  assert.equal(result.customer.balance, 732.01);
  assert.equal(result.settlement.amount, 500);
  assert.equal(typeof result.settlement.amount, 'number');
});

test('CURRENT BEHAVIOUR: ledger.recordSettlement rejects zero and negative amounts without changing customer', () => {
  for (const amount of [0, -500]) {
    const db = customerDb();
    const result = ledger.recordSettlement(db, 7, amount);
    assert.deepEqual(result, { ok: false, error: 'Settlement amount must be greater than zero' });
    assert.equal(db.customers[0].totalSettled, 1200);
    assert.equal(db.customers[0].balance, 1232.01);
    assert.equal(db.settlements.length, 0);
    assert.equal(db.nextSettlementId, 501);
  }
});

test('ledger.recordSettlement rejects non-numeric text without changing the customer', () => {
  const db = customerDb();
  const result = ledger.recordSettlement(db, 7, 'not-a-number');

  assert.deepEqual(result, { ok: false, error: 'Settlement amount must be greater than zero' });
  assert.equal(db.customers[0].totalSettled, 1200);
  assert.equal(db.customers[0].balance, 1232.01);
  assert.equal(db.settlements.length, 0);
  assert.equal(db.nextSettlementId, 501);
});
