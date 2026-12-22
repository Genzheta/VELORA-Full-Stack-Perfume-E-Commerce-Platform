const { buildOrderTotals } = require('./orderTotals');

const RESERVATION_MINUTES = 15; 

async function createOrder(deps, userId, body, deliveryFeeCents) {
  const { Order, Cart, Product, startSession } = deps;
  const key = { userId, checkoutKey: body.checkoutKey };

  
  const existing = await Order.findOne(key);
  if (existing) return existing;

  const session = await startSession();
  try {
    let order;
    await session.withTransaction(async () => {
      const cart = await Cart.findOne({ userId }).session(session);
      const cartItems = cart ? cart.items : [];
      const ids = cartItems.map((i) => i.productId);
      const products = await Product.find({ _id: { $in: ids } }).session(session);
      const totals = buildOrderTotals(cartItems, products, deliveryFeeCents);

      
      for (const item of totals.items) {
        const result = await Product.updateOne(
          {
            _id: item.productId,
            $expr: { $gte: [{ $subtract: ['$stock', '$reservedStock'] }, item.quantity] },
          },
          { $inc: { reservedStock: item.quantity } },
          { session },
        );
        if (result.modifiedCount !== 1) throw new Error('Insufficient stock');
      }

      [order] = await Order.create([{
        ...totals,
        ...key,
        deliveryAddress: body.deliveryAddress,
        reservationExpiresAt: new Date(Date.now() + RESERVATION_MINUTES * 60000),
      }], { session });
    });
    return order;
  } catch (error) {
    
    if (error.code === 11000) return Order.findOne(key);
    throw error;
  } finally {
    await session.endSession();
  }
}

module.exports = { createOrder };