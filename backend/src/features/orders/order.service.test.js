const test = require('node:test');
const assert = require('node:assert');
const { createOrder } = require('./order.service');

const product = { _id: 'p1', isActive: true, stock: 5, reservedStock: 0, sku: 'V1', name: 'Oud', priceCents: 1000 };
const body = { checkoutKey: 'k1', deliveryAddress: {} };
const query = (value) => ({ session: async () => value });


function fakeDeps({ existing = null, items = [{ productId: 'p1', quantity: 2 }], modified = 1 } = {}) {
  const created = [];
  return {
    created,
    Order: {
      findOne: async () => existing,
      create: async (docs) => { created.push(...docs); return docs; },
    },
    Cart: { findOne: () => query({ items }) },
    Product: { find: () => query([product]), updateOne: async () => ({ modifiedCount: modified }) },
    startSession: async () => ({ withTransaction: async (fn) => fn(), endSession: async () => {} }),
  };
}

test('creates an order with the correct total', async () => {
  const order = await createOrder(fakeDeps(), 'u1', body, 500);
  assert.strictEqual(order.totalCents, 2500);
});

test('rejects an empty cart', async () => {
  await assert.rejects(createOrder(fakeDeps({ items: [] }), 'u1', body, 500), /Cart is empty/);
});

test('rejects quantity above stock', async () => {
  const deps = fakeDeps({ items: [{ productId: 'p1', quantity: 9 }] });
  await assert.rejects(createOrder(deps, 'u1', body, 500), /Insufficient stock/);
});

test('does not create an order if reservation fails', async () => {
  const deps = fakeDeps({ modified: 0 });
  await assert.rejects(createOrder(deps, 'u1', body, 500), /Insufficient stock/);
  assert.strictEqual(deps.created.length, 0);
});

test('returns the existing order for the same checkoutKey', async () => {
  const deps = fakeDeps({ existing: { id: 'old' } });
  const order = await createOrder(deps, 'u1', body, 500);
  assert.strictEqual(order.id, 'old');
  assert.strictEqual(deps.created.length, 0);
});