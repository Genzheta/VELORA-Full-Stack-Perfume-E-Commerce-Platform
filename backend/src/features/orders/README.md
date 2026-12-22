# Orders, checkout and tracking (M04)

## Status
Code complete for this stage. Integration with the app and a real database is pending.
Unit tests use fake models. Controller, routes and React pages are syntax-checked only.

## Needed from the team
- M01: app.js (mount routes under /api/v1), requireAuth, requireAdmin, req.user.id and role,
  Socket.io rooms user:<id> and admins, a timer that calls expireOrders, MongoDB replica set
- M02: Product model (sku, name, priceCents, stock, reservedStock, isActive)
- M03: Cart model (userId, items[productId, quantity]) and clearing the cart after payment
- M05: call markPaid / markPaymentFailed after verifying a payment, handle refunds

## Still to do
- Integration tests with a real database
- API client and page routing in the frontend
- A new checkoutKey after a failed or expired payment