async function expireOrders({ Order, Product, startSession }, now = new Date()) {
  const overdue = await Order.find({ status: 'pending_payment', reservationExpiresAt: { $lte: now } });
  let count = 0;

  for (const { _id } of overdue) {
    const session = await startSession();
    try {
      let expired;
      await session.withTransaction(async () => {
        
        expired = await Order.findOneAndUpdate(
          { _id, status: 'pending_payment' },
          { status: 'expired' },
          { new: true, session },
        );
        if (!expired) return;
        for (const item of expired.items) {
          await Product.updateOne(
            { _id: item.productId },
            { $inc: { reservedStock: -item.quantity } },
            { session },
          );
        }
      });
      if (expired) count += 1;
    } finally {
      await session.endSession();
    }
  }
  return count;
}

module.exports = { expireOrders };