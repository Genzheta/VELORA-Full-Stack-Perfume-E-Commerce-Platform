const test = require('node:test');
const assert = require('node:assert');
const { createOrderEmitter } = require('./order.events');

test('sends order:updated to the owner and admins only', () => {
  const rooms = [];
  let sent;
  const io = {
    to(room) { rooms.push(room); return this; },
    emit(name, payload) { sent = { name, payload }; },
  };

  createOrderEmitter(io)({ _id: 'o1', userId: 'u1', status: 'shipped' });

  assert.deepStrictEqual(rooms, ['user:u1', 'admins']);
  assert.strictEqual(sent.name, 'order:updated');
  assert.strictEqual(sent.payload.status, 'shipped');
});