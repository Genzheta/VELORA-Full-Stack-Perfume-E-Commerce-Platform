import { useCallback, useEffect, useState } from 'react';


const nextStatuses = {
  pending_payment: ['cancelled'],
  paid: ['processing'],
  processing: ['shipped'],
  shipped: ['delivered'],
};

export default function AdminOrdersPage({ fetchOrders, changeStatus }) {
  const [orders, setOrders] = useState([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const result = await fetchOrders({ page, limit: 10 });
      if (!result.success) return setError(result.error.message);
      setOrders(result.data.items);
      setTotal(result.data.total);
    } catch {
      setError('Could not load orders.');
    }
  }, [fetchOrders, page]);

  useEffect(() => { load(); }, [load]);

  async function update(id, status) {
    setError('');
    try {
      const result = await changeStatus(id, status);
      if (!result.success) return setError(result.error.message);
      await load();
    } catch {
      setError('Could not update the order.');
    }
  }

  return (
    <section>
      <h1>Manage orders</h1>
      {error && <p role="alert">{error}</p>}
      {orders.map((order) => (
        <article key={order.id}>
          <p>Order {order.id}: <strong>{order.status}</strong></p>
          <p>LKR {(order.totalCents / 100).toFixed(2)}</p>
          {(nextStatuses[order.status] || []).map((status) => (
            <button key={status} onClick={() => update(order.id, status)}>
              Mark {status}
            </button>
          ))}
        </article>
      ))}
      <button disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
      <button disabled={page * 10 >= total} onClick={() => setPage(page + 1)}>Next</button>
    </section>
  );
}