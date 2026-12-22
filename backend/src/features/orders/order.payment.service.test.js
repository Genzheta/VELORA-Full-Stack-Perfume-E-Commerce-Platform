const test = require('node:test');
const assert = require('node:assert');
const { markPaid, markPaymentFailed } = require('./order.payment.service');

function fakeDeps(pending = true) {
  const changes = [];
  return {
    changes,
    Order: { findOneAndUpdate: async () => (pending ? { items: [{ productId: 'p1', quantity: 2 }] } : null) },
    Product: { updateOne: async (filter, update) => { changes.push(update.$inc); } },
    startSession: async () => ({ withTransaction: async (fn) => fn(), endSession: async () => {} }),
  };
}

test('payment success reduces stock and reservation', async () => {
  const deps = fakeDeps();
  await markPaid(deps, 'o1');
  assert.deepStrictEqual(deps.changes, [{ stock: -2, reservedStock: -2 }]);
});

test('payment failure only releases the reservation', async () => {
  const deps = fakeDeps();
  await markPaymentFailed(deps, 'o1');
  assert.deepStrictEqual(deps.changes, [{ reservedStock: -2 }]);
});

test('a repeated payment result changes nothing', async () => {
  const deps = fakeDeps(false);
  await markPaid(deps, 'o1');
  assert.strictEqual(deps.changes.length, 0);
});