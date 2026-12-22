
function buildOrderTotals(cartItems, products, deliveryFeeCents) {
  if (!cartItems.length) throw new Error('Cart is empty');

  const items = cartItems.map(({ productId, quantity }) => {
    const product = products.find((p) => String(p._id) === String(productId));
    if (!product || !product.isActive) throw new Error('Product unavailable');
    if (!Number.isInteger(quantity) || quantity < 1) throw new Error('Invalid quantity');
    if (product.stock - product.reservedStock < quantity) throw new Error('Insufficient stock');

    return {
      productId,
      sku: product.sku,
      name: product.name,
      unitPriceCents: product.priceCents,
      quantity,
    };
  });

  const subtotalCents = items.reduce((sum, i) => sum + i.unitPriceCents * i.quantity, 0);

  return { items, subtotalCents, deliveryFeeCents, totalCents: subtotalCents + deliveryFeeCents };
}

module.exports = { buildOrderTotals };