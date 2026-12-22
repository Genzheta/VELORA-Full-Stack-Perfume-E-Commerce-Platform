const test = require('node:test');
const assert = require('node:assert');
const { expireOrders } = require('./order.expiry.service');

function fakeDeps(stillPending) {
  const stockUpdates = [];
  const order = { _id: 'o1', items: [{ productId: 'p1', quantity: 2 }] };
  return {
    stockUpdates,
    Order: {
      find: async () => [order],
      findOneAndUpdate: async () => (stillPending ? order : null),
    },
    Product: { updateOne: async (filter, change) => { stockUpdates.push(change); } },
    startSession: async () => ({ withTransaction: async (fn) => fn(), endSession: async () => {} }),
  };
}

test('expires an overdue order and releases stock', async () => {
  const deps = fakeDeps(true);
  assert.strictEqual(await expireOrders(deps), 1);
  assert.deepStrictEqual(deps.stockUpdates, [{ $inc: { reservedStock: -2 } }]);
});

test('leaves stock alone if the order was paid meanwhile', async () => {
  const deps = fakeDeps(false);
  assert.strictEqual(await expireOrders(deps), 0);
  assert.strictEqual(deps.stockUpdates.length, 0);
});