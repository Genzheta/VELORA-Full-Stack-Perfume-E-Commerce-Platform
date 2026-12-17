# VELORA – API Contracts

**Project:** VELORA Perfume E-Commerce Platform  
**Base path:** `/api/v1`  
**Status:** Sprint 0 proposal – approve before implementation  
**Version:** 1.0

## 1. Purpose

This document defines the shared contract between the React frontend and Express backend. Feature owners must implement the agreed routes, request fields, response formats and permissions.

The endpoint list is a proposed initial contract. The team must confirm it before coding and update this document when a change is approved.

## 2. General API rules

- Base path: `/api/v1`.
- Use JSON request and response bodies unless a provider requires a specific form format.
- Use camelCase JSON field names.
- Use MongoDB ObjectIds represented as strings in API requests/responses.
- Use plural collection resources, e.g. `/products`, `/orders`.
- Use `GET` to read, `POST` to create/action, `PATCH` to partially update and `DELETE` to remove where deletion is permitted.
- Validate every request on the backend.
- The backend is the source of truth for prices, totals, stock, roles and payment status.
- Do not return password hashes, secrets or unnecessary personal/payment information.
- Private resources must be scoped to the authenticated user unless the caller is an authorised administrator.

## 3. Authentication and permissions

Access labels used below:

- **Public:** no login required.
- **Customer:** authenticated customer.
- **Owner:** authenticated customer who owns the resource.
- **Admin:** authenticated administrator.
- **Provider:** payment provider notification, authenticated/verified using the provider's required mechanism.

The backend must enforce permissions. Hiding a button in React is not security.

**Authentication implementation decision:** M01 and the team must approve the exact session/JWT approach, token storage, cookie settings and logout/invalidation behaviour. All features use the same shared middleware. Do not invent separate authentication for individual modules.

## 4. Standard response formats

### Successful single-resource response

```json
{
  "success": true,
  "data": {
    "id": "65f000000000000000000001",
    "name": "Velora Example Perfume"
  }
}
```

### Successful list response

```json
{
  "success": true,
  "data": {
    "items": [],
    "total": 0,
    "page": 1,
    "limit": 10
  }
}
```

### Error response

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Please check the submitted information.",
    "details": [
      {
        "field": "email",
        "message": "Enter a valid email address."
      }
    ]
  }
}
```

For errors without field details, return an empty `details` array or omit it consistently according to the team's chosen implementation. Do not return stack traces to clients.

## 5. HTTP status codes

| Status | Meaning | Example |
|---|---|---|
| 200 | Successful request | Read or update completed |
| 201 | Resource created | Product or order created |
| 204 | Success with no response body | Deletion completed |
| 400 | Malformed/invalid request | Invalid JSON or query |
| 401 | Authentication required/invalid | Missing or invalid credentials |
| 403 | Authenticated but not allowed | Customer tries admin action |
| 404 | Resource not found | Product/order does not exist |
| 409 | Conflict | Duplicate operation or stock conflict |
| 422 | Business validation failed | Quantity not permitted |
| 500 | Unexpected server error | Unhandled server failure |

Use status codes consistently across every feature.

## 6. Pagination, filtering and sorting

List endpoints should use consistent query parameters where relevant:

```text
?page=1&limit=10&sort=createdAt&order=desc
```

Product catalogue may additionally support:

```text
?q=rose&family=floral&minPrice=1000&maxPrice=20000&sort=price&order=asc
```

The backend must validate query parameters, apply a maximum page size and whitelist allowed sort fields. Do not pass arbitrary client-provided sort objects directly into MongoDB.

## 7. M01 – Authentication and users

### Register

`POST /api/v1/auth/register` – Public

Request:

```json
{
  "name": "Example Customer",
  "email": "customer@example.com",
  "password": "Example-password-123"
}
```

Response: `201 Created`

```json
{
  "success": true,
  "data": {
    "user": {
      "id": "65f000000000000000000001",
      "name": "Example Customer",
      "email": "customer@example.com",
      "role": "customer"
    }
  }
}
```

The public request must not be allowed to set `role`, `isActive`, `passwordHash` or `sessionVersion`.

### Login

`POST /api/v1/auth/login` – Public

Request:

```json
{
  "email": "customer@example.com",
  "password": "Example-password-123"
}
```

Response: `200 OK`

Return the agreed authentication mechanism (for example, a secure cookie or token response) and a safe user object. The exact token/cookie fields must be documented after the team approves the authentication approach.

### Logout

`POST /api/v1/auth/logout` – Customer

Invalidates the current authentication session/token according to the chosen strategy. Return `200 OK` or `204 No Content` consistently.

### Current user

`GET /api/v1/auth/me` – Customer

Returns the authenticated user's safe profile.

### Update own profile

`PATCH /api/v1/users/me` – Customer

Request example:

```json
{
  "name": "Updated Customer Name"
}
```

Users cannot change their own role or account status through this endpoint.

### Admin user management

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/v1/users` | Admin | List users |
| GET | `/api/v1/users/:id` | Admin | View user |
| PATCH | `/api/v1/users/:id` | Admin | Update permitted user fields/role/status |
| DELETE | `/api/v1/users/:id` | Admin | Deactivate account or perform agreed deletion policy |

Prefer deactivation where records are referenced by orders, payments or reviews.

## 8. M02 – Home, catalogue and products

### List products

`GET /api/v1/products` – Public

Optional query parameters: `page`, `limit`, `q`, `family`, `minPrice`, `maxPrice`, `sort`, `order`.

Response: `200 OK`

```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "65f000000000000000000010",
        "sku": "VEL-001",
        "name": "Midnight Oud",
        "description": "Example product description",
        "scentFamily": "woody",
        "sizeMl": 50,
        "priceCents": 1250000,
        "availableStock": 12,
        "imageUrl": "/images/midnight-oud.jpg",
        "theme": "midnight-oud"
      }
    ],
    "total": 1,
    "page": 1,
    "limit": 10
  }
}
```

### Featured products

`GET /api/v1/products/featured` – Public

Returns a limited list of active products selected by the agreed featured-product rule. The Home Page must use this endpoint or the agreed product-list query; do not hardcode live catalogue records.

### Product details

`GET /api/v1/products/:id` – Public

Returns the public details of one active product.

### Create product

`POST /api/v1/products` – Admin

Request example:

```json
{
  "sku": "VEL-007",
  "name": "Example Perfume",
  "description": "Example description",
  "scentFamily": "floral",
  "sizeMl": 50,
  "priceCents": 1500000,
  "stock": 20,
  "imageUrl": "/images/example.jpg",
  "theme": "rose-elan"
}
```

Response: `201 Created`.

### Update product

`PATCH /api/v1/products/:id` – Admin

Accept only permitted editable fields. Validate price, stock, size and other fields on the backend.

### Archive product

`DELETE /api/v1/products/:id` – Admin

Recommended behaviour: set `isActive` to `false` rather than physically deleting a product referenced by historic orders. Return `200 OK` with the updated resource or `204` consistently.

## 9. M03 – Shopping cart

### Get current cart

`GET /api/v1/cart` – Customer

Returns the authenticated user's cart, with the product details needed by the UI. The cart is never selected by a user-supplied `userId`.

### Add item

`POST /api/v1/cart/items` – Customer

Request:

```json
{
  "productId": "65f000000000000000000010",
  "quantity": 1
}
```

The backend validates that the product exists, is active and has sufficient available stock.

### Update item quantity

`PATCH /api/v1/cart/items/:productId` – Customer

Request:

```json
{
  "quantity": 2
}
```

Quantity must be a positive integer within the agreed limit. Define whether quantity zero is rejected or handled as removal; recommended: use the DELETE endpoint to remove.

### Remove item

`DELETE /api/v1/cart/items/:productId` – Customer

Removes the specified product from the current user's cart.

### Clear cart

`DELETE /api/v1/cart` – Customer

Clears the current user's cart.

Cart totals are indicative. Checkout must recalculate product prices and stock on the backend.

## 10. M04 – Checkout, orders and delivery

### Create order

`POST /api/v1/orders` – Customer

Request example:

```json
{
  "deliveryAddress": {
    "recipientName": "Example Customer",
    "phone": "Example phone",
    "addressLine1": "Example address",
    "addressLine2": "",
    "city": "Example city",
    "postalCode": "Example postal code"
  },
  "checkoutKey": "unique-client-generated-idempotency-key"
}
```

The client does not submit authoritative prices, subtotal, delivery fee, total, payment status or stock values. The backend reads the cart, reloads products, calculates the total and reserves stock according to the agreed stock workflow.

Response: `201 Created`

```json
{
  "success": true,
  "data": {
    "order": {
      "id": "65f000000000000000000020",
      "status": "pending_payment",
      "currency": "LKR",
      "subtotalCents": 1250000,
      "deliveryFeeCents": 50000,
      "totalCents": 1300000,
      "reservationExpiresAt": "2027-01-01T12:00:00.000Z"
    }
  }
}
```

The timestamp is illustrative; the backend supplies the actual expiry.

### List own orders

`GET /api/v1/orders` – Customer

Returns only orders belonging to the authenticated customer.

### Get order details

`GET /api/v1/orders/:id` – Owner or Admin

A customer may access only their own order. An admin may access orders under the agreed admin policy.

### Admin order list

`GET /api/v1/admin/orders` – Admin

Supports agreed pagination and filters such as status.

### Update order status

`PATCH /api/v1/orders/:id/status` – Admin

Request:

```json
{
  "status": "shipped"
}
```

The backend must enforce allowed status transitions. A client must not be able to set an order to `paid` through this endpoint; payment status is updated only through verified payment processing.

## 11. M05 – Payments

### Create payment attempt

`POST /api/v1/payments` – Owner

Request:

```json
{
  "orderId": "65f000000000000000000020"
}
```

The backend loads the order, checks ownership and payable status, and uses the server-calculated order amount. It creates the payment attempt and returns only the information needed to start the PayHere Sandbox flow.

The exact response fields depend on the provider's current integration requirements and must be documented after M05 verifies them.

### Get payment

`GET /api/v1/payments/:id` – Owner or Admin

Returns safe payment details for the relevant order/payment.

### List payments for order

`GET /api/v1/orders/:orderId/payments` – Owner or Admin

Returns payment attempts associated with the order, subject to access control.

### Provider notification

`POST /api/v1/payments/notify` – Provider

This endpoint must follow PayHere's documented notification format and verification procedure. It is not an ordinary browser-facing endpoint. Verify the notification on the server before changing payment or order state. Handle duplicate notifications idempotently.

### Admin payment list

`GET /api/v1/admin/payments` – Admin

Returns paginated payment records without exposing secrets or sensitive provider payloads.

### Request refund

`POST /api/v1/admin/payments/:id/refund` – Admin

The backend checks payment status, refund eligibility and provider rules. Store the result and return a safe summary. Do not claim a refund succeeded until the provider confirms it.

## 12. M06 – Reviews

### List product reviews

`GET /api/v1/products/:productId/reviews` – Public

Returns approved reviews only, plus agreed summary data such as average rating and approved review count.

### Create review

`POST /api/v1/products/:productId/reviews` – Customer

Request:

```json
{
  "orderId": "65f000000000000000000020",
  "rating": 5,
  "comment": "Example review."
}
```

The backend verifies that the authenticated user owns the qualifying order and purchased the product. New reviews enter the agreed moderation state, such as `pending`.

### Update own review

`PATCH /api/v1/reviews/:id` – Owner

Request:

```json
{
  "rating": 4,
  "comment": "Updated example review."
}
```

The backend checks ownership and the agreed edit policy.

### Delete own review

`DELETE /api/v1/reviews/:id` – Owner

Deletes or deactivates the review according to the agreed retention policy.

### Admin review list

`GET /api/v1/admin/reviews` – Admin

Returns reviews for moderation, with pagination and optional status filters.

### Moderate review

`PATCH /api/v1/admin/reviews/:id/moderation` – Admin

Request:

```json
{
  "status": "approved"
}
```

Only `approved` or `rejected` values are accepted. The backend records the moderator and moderation time.

## 13. Shared WebSocket event contracts

Socket.io events notify connected clients after successful backend changes. REST APIs remain the source of truth.

| Event | Example payload | Access |
|---|---|---|
| `stock:updated` | `{ "productId": "...", "availableStock": 12 }` | Only appropriate product viewers |
| `order:updated` | `{ "orderId": "...", "status": "shipped" }` | Order owner and admins |
| `payment:updated` | `{ "orderId": "...", "status": "success" }` | Order owner and admins |
| `review:updated` | `{ "productId": "...", "reviewId": "...", "status": "approved" }` | Appropriate product viewers/admins |

The server must authenticate socket connections and restrict private rooms. Do not send personal addresses, credentials, payment secrets or full private records in events. Clients should refetch the relevant API resource after receiving an event.

## 14. Standard frontend API client

All frontend features should use one shared API client in:

`frontend/src/services/apiClient.js`

The shared client should provide:

- Base URL from `VITE_API_BASE_URL`.
- JSON request/response handling.
- Agreed authentication credentials.
- Consistent error parsing.
- Handling for `401`, `403`, `404`, `409` and validation errors.
- No feature-specific hardcoded server URLs.

Feature service files call the shared client, for example:

```javascript
// frontend/src/features/products/services/productService.js
import { apiClient } from "../../../services/apiClient";

export function getProducts(params) {
  return apiClient.get("/products", { params });
}
```

The exact helper signatures must be agreed by M01 and shared with all feature owners before use.

## 15. API testing requirements

Each feature owner should provide tests for:

- Successful requests.
- Missing or invalid fields.
- Unauthenticated requests to protected endpoints.
- Authenticated users without permission.
- Requests for another user's private data.
- Resource-not-found cases.
- Business rule failures (e.g. insufficient stock, invalid review eligibility).
- Duplicate/retried operations where relevant.
- Correct HTTP status and response shape.

The group should also run integration and system tests across the complete purchase journey.

## 16. Change-control rules

- Do not independently rename an agreed endpoint, field or response property.
- Propose changes in the team channel or pull request.
- Identify which frontend/backend features are affected.
- Get approval from the affected feature owners.
- Update this contract and related database/architecture documents.
- Merge the implementation only after affected tests pass.

## 17. Sprint 0 approval checklist

- [ ] Base path `/api/v1` approved.
- [ ] Response and error formats approved.
- [ ] HTTP status conventions approved.
- [ ] All six feature endpoint groups approved.
- [ ] Authentication and permission rules approved.
- [ ] Pagination/filtering conventions approved.
- [ ] WebSocket event names and payloads approved.
- [ ] PayHere notification verification approach confirmed against provider documentation.
- [ ] Shared API client interface agreed.
- [ ] All feature owners understand the contracts.
