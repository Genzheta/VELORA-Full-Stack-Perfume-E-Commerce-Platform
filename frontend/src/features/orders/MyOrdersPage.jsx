import { useEffect, useState } from 'react';

const steps = ['paid', 'processing', 'shipped', 'delivered'];
const label = (status) => status.replace('_', ' ');

export default function MyOrdersPage({ fetchOrders }) {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchOrders()
      .then((result) => {
        if (result.success) setOrders(result.data.items);
        else setError(result.error.message);
      })
      .catch(() => setError('Could not load your orders.'));
  }, [fetchOrders]);

  if (error) return <p role="alert">{error}</p>;
  if (!orders) return <p>Loading…</p>;
  if (!orders.length) return <p>You have no orders yet.</p>;

  return (
    <section>
      <h1>My orders</h1>
      {orders.map((order) => (
        <article key={order.id}>
          <h2>Order {order.id}</h2>
          <p>{new Date(order.createdAt).toLocaleDateString()}</p>
          <p>LKR {(order.totalCents / 100).toFixed(2)}</p>
          <p>Status: {label(order.status)}</p>
          {steps.includes(order.status) && (
            <ol>
              {steps.map((step, i) => (
                <li key={step}>
                  {i <= steps.indexOf(order.status) ? '✔' : '○'} {label(step)}
                </li>
              ))}
            </ol>
          )}
        </article>
      ))}
    </section>
  );
}