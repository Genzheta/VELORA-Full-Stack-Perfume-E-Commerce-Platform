import { useEffect, useState } from 'react';

const money = (cents) => `LKR ${(cents / 100).toFixed(2)}`;

export default function OrderDetailsPage({ orderId, fetchOrder }) {
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setOrder(null);
    setError('');
    fetchOrder(orderId)
      .then((result) => {
        if (result.success) setOrder(result.data.order);
        else setError(result.error.message);
      })
      .catch(() => setError('Could not load the order.'));
  }, [orderId, fetchOrder]);

  if (error) return <p role="alert">{error}</p>;
  if (!order) return <p>Loading…</p>;

  const address = order.deliveryAddress;

  return (
    <section>
      <h1>Order {order.id}</h1>
      <p>Status: {order.status.replace('_', ' ')}</p>
      <ul>
        {order.items.map((item) => (
          <li key={item.productId}>
            {item.name} × {item.quantity}: {money(item.unitPriceCents * item.quantity)}
          </li>
        ))}
      </ul>
      <p>Subtotal: {money(order.subtotalCents)}</p>
      <p>Delivery: {money(order.deliveryFeeCents)}</p>
      <p><strong>Total: {money(order.totalCents)}</strong></p>
      <h2>Delivery address</h2>
      <p>
        {address.recipientName}, {address.phone}<br />
        {address.addressLine1} {address.addressLine2}<br />
        {address.city} {address.postalCode}
      </p>
    </section>
  );
}