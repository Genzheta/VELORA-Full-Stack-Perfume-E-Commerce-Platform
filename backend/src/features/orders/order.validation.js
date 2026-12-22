const required = ['recipientName', 'phone', 'addressLine1', 'city', 'postalCode'];


function validateCheckout(body = {}) {
  const address = body.deliveryAddress || {};

  const details = required
    .filter((field) => typeof address[field] !== 'string' || !address[field].trim())
    .map((field) => ({ field: `deliveryAddress.${field}`, message: 'This field is required.' }));

  if (typeof body.checkoutKey !== 'string' || !body.checkoutKey.trim()) {
    details.push({ field: 'checkoutKey', message: 'This field is required.' });
  }

  return details;
}

module.exports = { validateCheckout };