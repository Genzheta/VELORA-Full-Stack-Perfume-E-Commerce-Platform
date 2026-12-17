# VELORA – System Architecture

**Project:** VELORA Perfume E-Commerce Platform  
**Status:** Sprint 0 proposal – approve as a team before implementation  
**Version:** 1.0

## 1. Purpose

This document describes the agreed high-level structure of VELORA. The team should use it as the shared reference when developing the six features in parallel.

The system is one web application, not six separate applications. It has one React frontend, one Node.js/Express backend and one MongoDB database. Feature code is separated into folders so members can work independently while following the same contracts.

## 2. Technology stack

| Area | Agreed technology | Purpose |
|---|---|---|
| Frontend | React + Vite | User interface and client-side navigation |
| Backend | Node.js + Express | REST API and business rules |
| Database | MongoDB + Mongoose | Persistent application data |
| Live updates | Socket.io | Notify connected clients about relevant changes |
| API communication | HTTP, REST and JSON | Frontend-to-backend communication |
| Frontend requests | Shared Fetch-based API client | Consistent requests and error handling |
| Testing | Jest or Vitest (choose one for the repo), Supertest, React Testing Library | Automated tests |
| Code quality | ESLint | Consistent code and static checks |
| Containers | Docker + Docker Compose | Repeatable development and deployment environment |
| Version control | Git + GitHub | Branching, reviews and collaboration |
| Payment testing | PayHere Sandbox | Test payment flow without real charges |

**Decision to confirm:** Select one test runner and one package manager for the whole repository before implementation. Do not let individual features introduce competing tools without team approval.

## 3. System overview

```text
Customer / Administrator browser
             |
             | HTTPS / HTTP + JSON
             v
      React + Vite frontend
      - Shared app shell
      - React Router
      - Six feature areas
      - Shared API client
      - Socket.io client
             |
             | REST requests
             v
      Node.js + Express backend
      - API routes
      - Authentication and authorization
      - Validation and error handling
      - Feature services and controllers
      - Socket.io server
             |
             | Mongoose
             v
          MongoDB
      - users
      - products
      - carts
      - orders
      - payments
      - reviews

Payment provider: PayHere Sandbox
Backend <---- verified provider notification ---- PayHere Sandbox
```

The frontend must not connect directly to MongoDB. All data access and business rules go through the backend API.

## 4. Architecture style and boundaries

Use a **modular monolith**:

- One frontend application.
- One backend application.
- One database deployment.
- Separate feature modules with clear ownership.
- Shared services for authentication, database connection, API errors and sockets.

This is simpler to develop, test and deploy than six separate services and is suitable for the project scope.

### Feature ownership

| Member | Feature | Main responsibility |
|---|---|---|
| M01 | Accounts and Admin Dashboard | Registration, login, profile, user administration and shared foundation |
| M02 | Home, Catalogue and Products | Home page, product browsing, details, search/filter/sort and product administration |
| M03 | Shopping Cart | Persistent cart, item quantities and cart totals |
| M04 | Checkout, Orders and Delivery | Checkout, order creation, stock reservation and order tracking |
| M05 | Payments | PayHere Sandbox integration, payment verification and payment records |
| M06 | Customer Reviews | Verified-buyer reviews, ratings and moderation |

Each member owns the implementation and tests for their feature. Shared architecture, integration, security, testing and evaluation remain group responsibilities.

## 5. Repository structure

```text
VELORA/
├── frontend/
│   └── src/
│       ├── app/
│       │   ├── App.jsx
│       │   ├── routes.jsx
│       │   └── providers/
│       ├── components/
│       │   ├── common/
│       │   └── layout/
│       ├── features/
│       │   ├── auth/
│       │   ├── products/
│       │   ├── cart/
│       │   ├── orders/
│       │   ├── payments/
│       │   └── reviews/
│       ├── services/
│       │   ├── apiClient.js
│       │   └── socket.js
│       ├── hooks/
│       ├── utils/
│       ├── styles/
│       └── main.jsx
├── backend/
│   └── src/
│       ├── config/
│       ├── middleware/
│       ├── models/
│       ├── sockets/
│       ├── utils/
│       ├── features/
│       │   ├── auth/
│       │   ├── products/
│       │   ├── cart/
│       │   ├── orders/
│       │   ├── payments/
│       │   └── reviews/
│       ├── app.js
│       └── server.js
├── docs/
│   ├── architecture/
│   ├── database/
│   ├── api-contracts/
│   ├── testing/
│   └── meeting-notes/
├── .github/workflows/
├── docker-compose.yml
├── .gitignore
└── README.md
```

Each frontend feature folder should contain its own pages, components, styles, API service functions and tests. Each backend feature folder should contain its routes, controllers, services, validation and tests. Shared files must have a named owner.

## 6. Frontend routes

Proposed route names:

| Route | Access | Owner |
|---|---|---|
| `/` | Public | M02 |
| `/shop` | Public | M02 |
| `/products/:id` | Public | M02 |
| `/compare` | Public, if comparison is retained in scope | M02 |
| `/login` | Public | M01 |
| `/register` | Public | M01 |
| `/account` | Authenticated customer | M01 |
| `/cart` | Authenticated customer | M03 |
| `/checkout` | Authenticated customer | M04 |
| `/orders` | Authenticated customer | M04 |
| `/orders/:id` | Order owner or admin | M04 |
| `/payment/:orderId` | Authenticated customer | M05 |
| `/products/:id/reviews` | Public read; authenticated write | M06 |
| `/admin` | Admin only | M01 |
| `/admin/products` | Admin only | M02 |
| `/admin/orders` | Admin only | M04 |
| `/admin/payments` | Admin only | M05 |
| `/admin/reviews` | Admin only | M06 |

The team must confirm route names before coding. M01 maintains the central route configuration; feature owners supply their agreed route components.

## 7. API and security boundaries

- All REST endpoints use the `/api/v1` prefix.
- Request and response bodies use JSON.
- Backend validation is mandatory; frontend validation is for usability only.
- Authentication identifies the current user.
- Authorization checks permissions on the backend for every protected operation.
- Customers can only access their own private cart, orders and payment information.
- Admin functions require an admin role checked by the backend.
- Never trust browser-submitted prices, totals, stock quantities, payment status or user roles.
- Use password hashing and keep secrets in environment variables.
- Configure CORS for the known frontend origin.
- Use a central error handler and a consistent error response format.

**Authentication decision:** The team must agree on the exact token/session approach, cookie settings and token storage before M01 implements it. Do not allow each feature to create its own authentication logic. If JWT is selected, use a shared authentication middleware and an agreed secure storage strategy.

## 8. WebSocket design

Use one Socket.io server attached to the Express HTTP server and one shared Socket.io client service in the frontend.

| Event | Owner / source | Intended recipients |
|---|---|---|
| `stock:updated` | M02 and M04 | Connected clients allowed to view the relevant product |
| `order:updated` | M04 | The order owner and authorised admins |
| `payment:updated` | M05 | The relevant customer and authorised admins |
| `review:updated` | M06 | Relevant product viewers and authorised admins |

Example payload:

```json
{
  "productId": "MongoDBObjectId",
  "stock": 12
}
```

Event payloads should contain only the minimum information needed. Do not broadcast addresses, passwords, payment secrets or other private data. Private events must be scoped to authenticated user or admin rooms. Emit events only after the database operation succeeds. On reconnect, clients must fetch the latest state through the API; WebSockets are notifications, not the source of truth.

## 9. Environment and containers

Use Docker Compose to run the frontend, backend and MongoDB consistently. Agree on service names and ports:

| Service | Local development port |
|---|---:|
| Frontend (Vite) | 5173 |
| Backend (Express) | 5000 |
| MongoDB | 27017 |

Example environment variable names:

```dotenv
# backend
PORT=5000
MONGODB_URI=
FRONTEND_URL=
JWT_SECRET=
PAYHERE_MERCHANT_ID=
PAYHERE_MERCHANT_SECRET=

# frontend
VITE_API_BASE_URL=http://localhost:5000/api/v1
```

Create `.env.example` with empty or safe placeholder values. Each developer creates a local `.env`. Never commit real credentials. The final deployment environment may use different URLs and secrets.

MongoDB transactions require a replica-set-capable deployment. The team must configure and test this in the chosen local and deployment environments before relying on multi-document transactions.

## 10. Integration workflow

The full customer journey should work end to end:

**Register → Log in → Browse perfumes → View product → Add to cart → Checkout → Create order and reserve stock → Pay → Track delivery → Submit a verified review.**

Integration rules:

1. Feature owners use the agreed API routes and data fields.
2. Each feature is tested independently before integration.
3. Shared files are changed only by their owner or through an agreed pull request.
4. Integrate small changes regularly; do not wait until the end.
5. Test the complete journey after integrating related features.
6. Test failure paths as well as successful paths.

## 11. Git workflow and conflict prevention

Use one branch per feature:

```text
feature/m01-auth-admin
feature/m02-home-products
feature/m03-shopping-cart
feature/m04-orders-checkout
feature/m05-payments
feature/m06-reviews
```

- Do not work directly on `main`.
- Start branches from the latest agreed `main`.
- Keep commits small and focused.
- Pull/rebase or merge the latest `main` into the feature branch regularly, following the team's agreed method.
- Open pull requests for review.
- Run tests and lint checks before merging.
- Do not force-push shared branches.
- Do not edit another member's feature files without agreement.
- Ask the shared-file owner to make changes to shared entry points, API client, database connection, middleware, socket setup and Docker configuration.
- If a conflict occurs, the affected file owners resolve it together; do not blindly choose one side.

This process reduces avoidable conflicts but cannot guarantee that conflicts will never occur.

## 12. Sprint 0 approval

Before parallel feature development begins, all members should approve:

- [ ] Architecture and technology stack
- [ ] Repository and folder structure
- [ ] Feature ownership and shared-file ownership
- [ ] Frontend routes
- [ ] API contracts
- [ ] Database collections, fields and relationships
- [ ] Authentication and authorization approach
- [ ] Socket event names, payloads and access rules
- [ ] Docker services, ports and environment variables
- [ ] Git branch and pull-request workflow
- [ ] Test runner and package manager
- [ ] A working local setup for every member

Record decisions and changes in GitHub. Update this document when the team formally changes an agreed design.
