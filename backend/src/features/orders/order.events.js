
function createOrderEmitter(io) {
  return (order) => {
    io.to(`user:${order.userId}`).to('admins').emit('order:updated', {
      orderId: String(order._id),
      status: order.status,
      updatedAt: order.updatedAt,
    });
  };
}

module.exports = { createOrderEmitter };