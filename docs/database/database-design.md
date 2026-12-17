# VELORA – Database Design

**Project:** VELORA Perfume E-Commerce Platform  
**Status:** Sprint 0 proposal – approve field names and business rules before implementation  
**Database:** MongoDB with Mongoose  
**Version:** 1.0

## 1. Purpose and design principles

This document defines the initial MongoDB collections, fields, relationships and important data rules for VELORA.

The project has six main collections:

1. `users`
2. `products`
3. `carts`
4. `orders`
5. `payments`
6. `reviews`

Each collection has a feature owner, but database changes that affect relationships or shared fields must be discussed with affected members before implementation.

Principles:

- Use MongoDB ObjectIds for document IDs and references.
- Use consistent field names in camelCase.
- Use Mongoose timestamps (`createdAt`, `updatedAt`).
- Store passwords only as secure hashes.
- Store money as integer cents to avoid floating-point errors.
- Recalculate prices, totals and stock on the backend.
- Keep order item snapshots so historic orders do not change when catalogue products change.
- Validate all incoming data on the backend.
- Avoid storing unnecessary duplicate data.
- Create indexes for common lookups and uniqueness rules.

## 2. Collection ownership

| Collection | Owner | Main purpose |
|---|---|---|
| `users` | M01 | Customer and administrator accounts |
| `products` | M02 | Perfume catalogue and inventory |
| `carts` | M03 | Current customer's shopping cart |
| `orders` | M04 | Checkout, purchased items and delivery status |
| `payments` | M05 | Payment attempts and verified outcomes |
| `reviews` | M06 | Customer ratings, comments and moderation |

## 3. Common conventions

### Document IDs and timestamps

MongoDB creates `_id` as an ObjectId. API responses should expose it as `id` (string) for consistency.

Mongoose schemas should use:

```javascript
{ timestamps: true }
```

This creates `createdAt` and `updatedAt`.

### Money

Store all monetary values as integer cents in LKR. For example, LKR 12,500.00 is stored as `1250000` cents. Convert to a formatted LKR amount only when displaying it.

Do not use JavaScript floating-point arithmetic for authoritative payment totals. The backend calculates totals from trusted database prices.

### References

Use ObjectId references for relationships. When reading related information, populate only the fields needed. Avoid returning password hashes or private payment/provider data.

## 4. Users collection – M01

Purpose: store customer and administrator accounts.

| Field | Type | Rules / meaning |
|---|---|---|
| `_id` | ObjectId | Primary key |
| `name` | String | Required; trimmed |
| `email` | String | Required; normalized to lowercase; unique |
| `passwordHash` | String | Required; never return through API |
| `role` | String | `customer` or `admin`; default `customer` |
| `isActive` | Boolean | Default `true`; inactive accounts cannot log in |
| `sessionVersion` | Number | Default `0`; optional mechanism to invalidate older tokens/sessions |
| `createdAt` | Date | Mongoose timestamp |
| `updatedAt` | Date | Mongoose timestamp |

Indexes:
- Unique index on `email`.

Rules:
- Hash passwords using a suitable password-hashing library.
- Never store plaintext passwords.
- Public registration must not accept `role: "admin"`.
- Only authorised admin operations may change user roles or deactivate accounts.
- Exclude `passwordHash` from normal API responses and serialization.

## 5. Products collection – M02

Purpose: store perfume information, catalogue details and inventory.

| Field | Type | Rules / meaning |
|---|---|---|
| `_id` | ObjectId | Primary key |
| `sku` | String | Required; unique; trimmed |
| `name` | String | Required |
| `description` | String | Product description |
| `scentNotes` | Object | Optional `{ top: [], middle: [], base: [] }` |
| `scentFamily` | String | Agreed category, e.g. woody, floral, fresh |
| `sizeMl` | Number | Positive number |
| `priceCents` | Number | Non-negative integer |
| `stock` | Number | Non-negative integer representing available physical stock |
| `reservedStock` | Number | Non-negative integer reserved for pending orders |
| `imageUrl` | String | Validated image URL or approved local asset reference |
| `theme` | String | One of the agreed VELORA theme identifiers |
| `isActive` | Boolean | Default `true`; archived products are not shown in public catalogue |
| `createdAt` | Date | Mongoose timestamp |
| `updatedAt` | Date | Mongoose timestamp |

Indexes:
- Unique index on `sku`.
- Index on `isActive`.
- Add indexes for fields used frequently in catalogue filtering or sorting after reviewing actual query patterns.

Rules:
- `priceCents`, `stock` and `reservedStock` must be validated on the backend.
- A product should not be physically deleted if it is referenced by an order. Prefer archiving (`isActive: false`).
- Define available stock consistently. Recommended: `availableStock = stock - reservedStock`.
- Never trust stock values submitted by the browser.

## 6. Carts collection – M03

Purpose: store one active cart per customer.

| Field | Type | Rules / meaning |
|---|---|---|
| `_id` | ObjectId | Primary key |
| `userId` | ObjectId | Required reference to `users`; unique for one active cart per user |
| `items` | Array | Cart line items |
| `items[].productId` | ObjectId | Required reference to `products` |
| `items[].quantity` | Number | Positive integer |
| `version` | Number | Optional version counter for concurrent updates |
| `createdAt` | Date | Mongoose timestamp |
| `updatedAt` | Date | Mongoose timestamp |

Indexes:
- Unique index on `userId`.

Rules:
- The cart is private to its owner.
- The backend validates product existence, active status, quantity and available stock.
- The cart may store product references and quantities, but the backend must use current trusted product prices when calculating checkout totals.
- A cart total returned by the API is informational; checkout recalculates it.
- Decide whether an empty cart document is retained or deleted, and apply the same policy everywhere.

## 7. Orders collection – M04

Purpose: store confirmed checkout records, purchased item snapshots and delivery progress.

| Field | Type | Rules / meaning |
|---|---|---|
| `_id` | ObjectId | Primary key |
| `userId` | ObjectId | Required reference to `users` |
| `items` | Array | Snapshot of purchased lines |
| `items[].productId` | ObjectId | Reference to original product |
| `items[].sku` | String | SKU at purchase time |
| `items[].name` | String | Name at purchase time |
| `items[].unitPriceCents` | Number | Unit price at purchase time |
| `items[].quantity` | Number | Positive integer |
| `subtotalCents` | Number | Calculated by backend |
| `deliveryFeeCents` | Number | Calculated/selected by backend |
| `totalCents` | Number | Backend-calculated total |
| `currency` | String | `LKR` |
| `deliveryAddress` | Object | Agreed structured address fields |
| `status` | String | Agreed order lifecycle state |
| `reservationExpiresAt` | Date | Expiry for unpaid stock reservation, if used |
| `checkoutKey` | String | Idempotency key to prevent duplicate order creation |
| `createdAt` | Date | Mongoose timestamp |
| `updatedAt` | Date | Mongoose timestamp |

Suggested delivery address fields:

```json
{
  "recipientName": "Example Customer",
  "phone": "Example phone",
  "addressLine1": "Example address",
  "addressLine2": "",
  "city": "Example city",
  "postalCode": "Example postal code"
}
```

Suggested order status lifecycle (team must approve exact transitions):

- `pending_payment`
- `paid`
- `processing`
- `shipped`
- `delivered`
- `cancelled`
- `payment_failed`
- `expired`

Indexes:
- Index on `userId` and `createdAt`.
- Unique or appropriately scoped index for `checkoutKey` to support idempotency.

Rules:
- Store item snapshots so later catalogue edits do not rewrite order history.
- The backend calculates all amounts from current product records at checkout.
- Reserve stock atomically with order creation where supported.
- Define what happens to reserved stock when payment fails, is cancelled or expires.
- Do not mark an order as paid based only on a frontend redirect.
- Customers can access only their own orders; admins can access orders according to role.

## 8. Payments collection – M05

Purpose: store payment attempts and verified payment outcomes.

| Field | Type | Rules / meaning |
|---|---|---|
| `_id` | ObjectId | Primary key |
| `orderId` | ObjectId | Required reference to `orders` |
| `userId` | ObjectId | Required reference to `users` |
| `provider` | String | `payhere` for the sandbox integration |
| `providerReference` | String | Provider transaction/reference identifier where available |
| `attemptReference` | String | Internal unique payment-attempt identifier |
| `amountCents` | Number | Amount expected for this attempt |
| `currency` | String | `LKR` |
| `status` | String | `pending`, `success`, `failed`, `cancelled`, `refunded` or agreed provider-mapped state |
| `verifiedAt` | Date | Set after successful server-side verification |
| `refund` | Object | Optional refund status, amount, reference and timestamp |
| `createdAt` | Date | Mongoose timestamp |
| `updatedAt` | Date | Mongoose timestamp |

Indexes:
- Index on `orderId` and `createdAt`.
- Unique index on `attemptReference`.
- Add a unique provider transaction index only after confirming the provider's identifier and retry semantics.

Rules:
- Payment notifications must be verified on the backend using the provider's documented verification mechanism.
- Make notification processing idempotent; duplicate notifications must not create duplicate successful payments or repeat stock changes.
- Never store card numbers, security codes or payment secrets.
- Do not expose provider secrets in frontend code or API responses.
- Only authorised administrators may initiate permitted refund operations.

## 9. Reviews collection – M06

Purpose: store product ratings and customer feedback.

| Field | Type | Rules / meaning |
|---|---|---|
| `_id` | ObjectId | Primary key |
| `userId` | ObjectId | Required reference to `users` |
| `productId` | ObjectId | Required reference to `products` |
| `orderId` | ObjectId | Required reference to qualifying `orders` |
| `rating` | Number | Integer from 1 to 5 |
| `comment` | String | Validated length; plain text |
| `status` | String | `pending`, `approved` or `rejected` |
| `moderatedBy` | ObjectId | Optional reference to admin user |
| `moderatedAt` | Date | Optional moderation timestamp |
| `createdAt` | Date | Mongoose timestamp |
| `updatedAt` | Date | Mongoose timestamp |

Indexes:
- Index on `productId` and `status`.
- Index on `userId` and `createdAt`.
- Decide whether one review per user per product or one review per qualifying order is allowed, then enforce the chosen rule with validation/indexes.

Rules:
- Verify the user has a qualifying completed purchase of the product.
- Public product pages show approved reviews only.
- Users can edit or delete only their own reviews, subject to the agreed policy.
- Admin moderation is checked by the backend.
- Calculate average ratings from approved reviews, not unapproved reviews.

## 10. Relationships

```text
users
  | 1
  |---- 0..1 carts
  |
  |---- many orders
  |          |
  |          |---- many payments
  |          |
  |          |---- purchased item snapshots ---- products
  |
  |---- many reviews ---- products

products
  |---- many cart line references
  |---- many order item references/snapshots
  |---- many reviews
```

References are stored as ObjectIds. Order line items also keep a snapshot of product details and purchase price.

## 11. Stock and checkout consistency

The team must agree on the stock lifecycle before M04 and M05 implement checkout/payment.

Recommended approach:

1. At checkout, the backend reloads product records and checks current availability.
2. The backend calculates the order total from database prices.
3. The backend creates the order and reserves the required stock in a transaction or another safe atomic workflow.
4. The payment attempt is created for the server-calculated amount.
5. A verified successful payment changes the order state and finalises stock deduction according to the chosen stock model.
6. Failed, cancelled or expired payment releases the reservation.
7. Duplicate checkout requests and duplicate payment notifications must be handled safely.

The team must choose one precise stock model. One workable model is:
- `stock` = physical units not yet sold.
- `reservedStock` = units held for unpaid orders.
- `availableStock = stock - reservedStock`.
- On reservation, increase `reservedStock`.
- On successful payment, decrease both `stock` and `reservedStock`.
- On reservation release, decrease `reservedStock` only.

Use transactions where supported, and test concurrent checkouts for the same limited-stock product.

## 12. Data validation and security

- Validate all fields on the server.
- Normalize email addresses before checking uniqueness.
- Enforce role permissions in backend middleware/services.
- Prevent mass assignment of protected fields such as `role`, `passwordHash`, stock and payment status.
- Do not expose private user data unnecessarily.
- Use safe query construction and avoid passing arbitrary client objects directly into MongoDB queries.
- Apply indexes deliberately and review query performance.
- Use fictional data for demonstrations and usability testing.
- Never commit real credentials or production personal data.

## 13. Decisions required before implementation

The team must record final decisions for:

- [ ] Exact authentication/session strategy and token storage.
- [ ] Exact address fields required at checkout.
- [ ] Delivery fee calculation.
- [ ] Exact order status transitions.
- [ ] Reservation expiry duration and cleanup process.
- [ ] Whether product stock is deducted at reservation or payment success (recommended model above).
- [ ] Cart retention/clearing after order creation.
- [ ] Review eligibility and one-review policy.
- [ ] Payment retry and refund rules.
- [ ] Required MongoDB transaction deployment configuration.
- [ ] Exact indexes after reviewing planned queries.

Do not silently change shared field names after feature development begins. Propose a change, assess which features it affects, update this document and the API contract, and communicate it to all affected members.
