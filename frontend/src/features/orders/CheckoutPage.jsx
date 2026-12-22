import { useState } from 'react';

const fields = [
  ['recipientName', 'Full name', true],
  ['phone', 'Phone', true],
  ['addressLine1', 'Address line 1', true],
  ['addressLine2', 'Address line 2', false],
  ['city', 'City', true],
  ['postalCode', 'Postal code', true],
];

export default function CheckoutPage({ submitOrder, onSuccess }) {
  const [address, setAddress] = useState({});
  const [checkoutKey] = useState(() => crypto.randomUUID());
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      const result = await submitOrder({ deliveryAddress: address, checkoutKey });
      if (!result.success) return setError(result.error.message);
      onSuccess(result.data.order);
    } catch {
      setError('Could not place the order. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h1>Checkout</h1>
      {fields.map(([name, label, required]) => (
        <label key={name} style={{ display: 'block' }}>
          {label}
          <input
            required={required}
            value={address[name] || ''}
            onChange={(e) => setAddress({ ...address, [name]: e.target.value })}
          />
        </label>
      ))}
      {error && <p role="alert">{error}</p>}
      <button disabled={loading}>{loading ? 'Placing order…' : 'Place order'}</button>
    </form>
  );
}