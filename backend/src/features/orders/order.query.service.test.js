const test = require('node:test');
const assert = require('node:assert');
const { getOrder, updateStatus } = require('./order.query.service');

const query = (value) => ({ session: async () => value });
const capture = { findOne: (filter) => filter };

function fakeDeps(status) {
  const stockUpdates = [];
  const order = { status, items: [{ productId: 'p1', quantity: 2 }] };
  return {
    stockUpdates,
    Order: {
      findById: () => query(order),
      findOneAndUpdate: async (filter, change) => ({ ...order, ...change }),
    },
    Product: { updateOne: async (filter, change) => { stockUpdates.push(change); } },
    startSession: async () => ({ withTransaction: async (fn) => fn(), endSession: async () => {} }),
  };
}

test('customer can only query their own order', () => {
  const filter = getOrder(capture, { id: 'u1', role: 'customer' }, 'o1');
  assert.deepStrictEqual(filter, { _id: 'o1', userId: 'u1' });
});

test('admin can query any order', () => {
  const filter = getOrder(capture, { id: 'a1', role: 'admin' }, 'o1');
  assert.deepStrictEqual(filter, { _id: 'o1' });
});

test('cancelling releases reserved stock', async () => {
  const deps = fakeDeps('pending_payment');
  const order = await updateStatus(deps, 'o1', 'cancelled');
  assert.strictEqual(order.status, 'cancelled');
  assert.deepStrictEqual(deps.stockUpdates, [{ $inc: { reservedStock: -2 } }]);
});

test('admin cannot mark an order as paid', async () => {
  const deps = fakeDeps('pending_payment');
  await assert.rejects(updateStatus(deps, 'o1', 'paid'), /not allowed/);
  assert.strictEqual(deps.stockUpdates.length, 0);
});