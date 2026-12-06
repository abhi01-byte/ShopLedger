'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

function item(name, price, qty, hsn) {
  return { name, price, qty, hsn, gstRate: null };
}

const cases = [
  {
    name: 'CURRENT BEHAVIOUR: checkout uses mixed HSN GST slabs for order #1001',
    order: {
      id: 1001,
      coupon: '',
      items: [item('Rice', 100, 1, '1006'), item('Ghee', 100, 1, '0405')]
    },
    expected: { subtotal: 200, discount: 0, tax: 17, total: 217, gstPercents: [5, 12] }
  },
  {
    name: 'CURRENT BEHAVIOUR: checkout applies SAVE10 to subtotal before tax for order #1002',
    order: {
      id: 1002,
      coupon: 'SAVE10',
      items: [item('Tea', 200, 1, '0902'), item('Rice', 500, 1, '1006')]
    },
    expected: { subtotal: 700, discount: 70, tax: 54.9, total: 684.9, gstPercents: [18, 5] }
  },
  {
    name: 'CURRENT BEHAVIOUR: checkout caps SAVE10 at 150 before tax for order #1004',
    order: {
      id: 1004,
      coupon: 'SAVE10',
      items: [item('Tea and provisions', 2240, 1, '0902')]
    },
    expected: { subtotal: 2240, discount: 150, tax: 376.2, total: 2466.2, gstPercents: [18] }
  },
  {
    name: 'CURRENT BEHAVIOUR: checkout applies 18% GST to order #1008 items',
    order: {
      id: 1008,
      coupon: '',
      items: [item('Tea', 200, 1, '0902'), item('Coffee', 300, 1, '0901')]
    },
    expected: { subtotal: 500, discount: 0, tax: 90, total: 590, gstPercents: [18, 18] }
  }
];

for (const scenario of cases) {
  test(scenario.name, () => {
    const invoiceFigures = invoice.computeInvoiceFigures(scenario.order);
    const checkoutFigures = pricing.computeTotals(scenario.order.items, scenario.order.coupon);

    assert.deepEqual(
      {
        subtotal: invoiceFigures.subtotal,
        discount: invoiceFigures.discount,
        tax: invoiceFigures.tax,
        total: invoiceFigures.total,
        gstPercents: invoiceFigures.rows.map((row) => row.gstPercent)
      },
      scenario.expected
    );
    assert.equal(typeof checkoutFigures.total, 'number');
  });
}

for (const scenario of cases) {
  test(`invoice matches checkout billing for order #${scenario.order.id}`, () => {
    const invoiceFigures = invoice.computeInvoiceFigures(scenario.order);
    const checkoutFigures = pricing.computeTotals(scenario.order.items, scenario.order.coupon);

    assert.equal(invoiceFigures.subtotal, checkoutFigures.subtotal);
    assert.equal(invoiceFigures.discount, checkoutFigures.discount);
    assert.equal(invoiceFigures.tax, checkoutFigures.tax);
    assert.equal(invoiceFigures.cgst, checkoutFigures.cgst);
    assert.equal(invoiceFigures.sgst, checkoutFigures.sgst);
    assert.equal(invoiceFigures.total, checkoutFigures.total);
    assert.deepEqual(
      invoiceFigures.rows.map((row) => ({ gstPercent: row.gstPercent, lineTax: row.lineTax })),
      checkoutFigures.lines.map((line) => ({ gstPercent: line.gstPercent, lineTax: line.tax }))
    );
  });
}


