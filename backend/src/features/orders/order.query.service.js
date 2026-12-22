const { canAdminChange } = require('./orderStatus');

const listMyOrders = (Order, userId) => Order.find({ userId }).sort({ createdAt: -1 });


function getOrder(Order, user, orderId) {
  const filter = user.role === 'admin' ? { _id: orderId } : { _id: orderId, userId: user.id };
  return Order.findOne(filter);
}


async function updateStatus({ Order, Product, startSession }, orderId, to) {
  const session = await startSession();
  try {
    let updated;
    await session.withTransaction(async () => {
      const order = await Order.findById(orderId).session(session);
      if (!order) throw new Error('Order not found');
      if (!canAdminChange(order.status, to)) throw new Error('Status change not allowed');

      
      updated = await Order.findOneAndUpdate(
        { _id: orderId, status: order.status },
        { status: to },
        { new: true, session },
      );
      if (!updated) throw new Error('Status change not allowed');

      
      if (to === 'cancelled') {
        for (const item of order.items) {
          await Product.updateOne(
            { _id: item.productId },
            { $inc: { reservedStock: -item.quantity } },
            { session },
          );
        }
      }
    });
    return updated;
  } finally {
    await session.endSession();
  }
}

module.exports = { listMyOrders, getOrder, updateStatus };