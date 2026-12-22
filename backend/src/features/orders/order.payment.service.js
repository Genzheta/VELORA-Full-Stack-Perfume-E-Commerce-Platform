async function settle({ Order, Product, startSession }, orderId, status, stockChange) {
  const session = await startSession();
  try {
    let order;
    await session.withTransaction(async () => {
      
      order = await Order.findOneAndUpdate(
        { _id: orderId, status: 'pending_payment' },
        { status },
        { new: true, session },
      );
      if (!order) return;
      for (const item of order.items) {
        await Product.updateOne(
          { _id: item.productId },
          { $inc: stockChange(item.quantity) },
          { session },
        );
      }
    });
    return order;
  } finally {
    await session.endSession();
  }
}

const markPaid = (deps, orderId) =>
  settle(deps, orderId, 'paid', (q) => ({ stock: -q, reservedStock: -q }));

const markPaymentFailed = (deps, orderId) =>
  settle(deps, orderId, 'payment_failed', (q) => ({ reservedStock: -q }));

module.exports = { markPaid, markPaymentFailed };