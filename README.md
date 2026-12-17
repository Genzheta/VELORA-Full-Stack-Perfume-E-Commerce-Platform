# VELORA – Perfume E-Commerce Platform

A full-stack perfume e-commerce platform built as a group project for **PUSL3120 – Full-Stack Development**. VELORA is designed to let customers discover perfumes, manage a shopping cart, place orders, make sandbox payments, track deliveries and leave verified-purchase reviews. Administrators can manage products, users, orders, payments and reviews.

> **Project status:** In development. Replace the TODO items in this README with the team's actual repository, deployment, video, setup and test details before submission. Do not claim a feature is complete until it has been implemented and tested.

## Project links

| Resource | Link |
|---|---|
| GitHub repository | TODO: add repository URL |
| Live application | TODO: add deployed application URL, when available |
| Project demonstration | TODO: add unlisted YouTube video URL |
| API documentation | See [`docs/api-contracts/api-contracts.md`](docs/api-contracts/api-contracts.md) |
| System architecture | See [`docs/architecture/system-architecture.md`](docs/architecture/system-architecture.md) |
| Database design | See [`docs/database/database-design.md`](docs/database/database-design.md) |

## Main features

The planned application includes:

- Customer registration, login and profile management.
- Home page with featured perfumes and catalogue browsing.
- Product details, search, filtering and sorting.
- Product comparison, if retained in the final agreed scope.
- Persistent shopping cart and quantity management.
- Checkout, order creation and delivery tracking.
- PayHere Sandbox payment flow with server-side notification verification.
- Customer reviews and ratings linked to qualifying purchases.
- Administrator functions for managing users, products, orders, payments and reviews.
- Socket.io live notifications for relevant stock, order, payment and review changes.

Feature descriptions must be updated to reflect what is actually working in the submitted version.

## Technology stack

| Area | Technology |
|---|---|
| Frontend | React, Vite, JavaScript, HTML and CSS |
| Backend | Node.js and Express |
| Database | MongoDB and Mongoose |
| API communication | REST, HTTP and JSON |
| Live communication | Socket.io |
| Payment testing | PayHere Sandbox |
| Testing | TODO: confirm the test runner and libraries selected by the team |
| Code quality | ESLint |
| Containers | Docker and Docker Compose |
| Version control and CI/CD | Git, GitHub and GitHub Actions |

## Repository structure

```text
VELORA/
├── frontend/
│   └── src/
│       ├── app/
│       ├── components/
│       ├── features/
│       │   ├── auth/
│       │   ├── products/
│       │   ├── cart/
│       │   ├── orders/
│       │   ├── payments/
│       │   └── reviews/
│       ├── services/
│       ├── hooks/
│       ├── utils/
│       └── styles/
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
├── .github/
│   └── workflows/
├── docker-compose.yml
└── README.md
```

The exact structure may evolve through team-approved changes. See the architecture document for feature ownership and shared-file rules.

## Getting started

### Prerequisites

Install the following tools:

- Git
- Node.js (use the version agreed by the team; record it in `.nvmrc` or `package.json` if applicable)
- npm (or the single package manager selected by the team)
- Docker Desktop with Docker Compose
- A code editor such as Visual Studio Code

### 1. Clone the repository

```bash
git clone TODO: add-repository-clone-URL
cd velora-perfume-ecommerce
```

Replace the clone URL with the actual GitHub repository URL.

### 2. Configure environment variables

Create local environment files from the committed examples:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

If the frontend does not require an environment file, do not create one. Follow the actual files in the repository.

Set the required values in your local environment files. Typical variable names may include:

**Backend**

```dotenv
PORT=5000
MONGODB_URI=
FRONTEND_URL=http://localhost:5173
JWT_SECRET=
PAYHERE_MERCHANT_ID=
PAYHERE_MERCHANT_SECRET=
```

**Frontend**

```dotenv
VITE_API_BASE_URL=http://localhost:5000/api/v1
```

The exact variables depend on the implemented configuration. Check the `.env.example` files and the project setup instructions.

**Security:** Never commit `.env` files, database passwords, JWT secrets, payment credentials or other private keys. Only safe placeholder values belong in `.env.example`.

### 3. Run with Docker Compose

From the repository root:

```bash
docker compose up --build
```

Expected local development ports, if configured as agreed:

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend | http://localhost:5000 |
| API base path | http://localhost:5000/api/v1 |
| MongoDB | localhost:27017 |

The actual ports and service behaviour are determined by `docker-compose.yml`. Check its configuration if your local setup differs.

To stop the containers:

```bash
docker compose down
```

To stop containers and remove the local database volume, only when you intentionally want to delete local database data:

```bash
docker compose down -v
```

### 4. Run without Docker (if supported)

Install dependencies in each application folder:

```bash
cd backend
npm install
```

In a separate terminal:

```bash
cd frontend
npm install
```

Then use the scripts defined in each folder's `package.json`. For example, if the team has configured a `dev` script:

```bash
npm run dev
```

Do not assume script names; check the actual `package.json` files.

## API overview

The backend API uses the `/api/v1` base path.

| Feature | Example endpoint | Purpose |
|---|---|---|
| Authentication | `POST /api/v1/auth/register` | Register a customer |
| Authentication | `POST /api/v1/auth/login` | Log in |
| Products | `GET /api/v1/products` | Browse perfumes |
| Products | `GET /api/v1/products/:id` | View product details |
| Cart | `GET /api/v1/cart` | Get the current user's cart |
| Cart | `POST /api/v1/cart/items` | Add a product to the cart |
| Orders | `POST /api/v1/orders` | Create an order |
| Orders | `GET /api/v1/orders` | View the current user's orders |
| Payments | `POST /api/v1/payments` | Start a payment attempt |
| Reviews | `GET /api/v1/products/:productId/reviews` | View approved product reviews |
| Reviews | `POST /api/v1/products/:productId/reviews` | Submit a review |

These are the agreed planned routes. Confirm them against the implemented backend before describing them as available. See [`docs/api-contracts/api-contracts.md`](docs/api-contracts/api-contracts.md) for the full proposed contract.

## Testing

Run tests using the scripts actually defined in the frontend and backend `package.json` files.

Typical commands may be:

```bash
# From the relevant frontend or backend directory
npm test
```

If the project defines separate scripts for unit tests, integration tests, coverage or linting, document and run those exact scripts here.

The team should test:

- Unit behaviour of individual components, services and business rules.
- API and database integration.
- Authentication and role-based access.
- Validation and error handling.
- Stock availability, checkout and duplicate requests.
- Payment notification verification and duplicate notifications.
- WebSocket updates and reconnect behaviour.
- The complete customer journey.
- Usability with other students, following the assessment's consent and ethics requirements.

Record actual test results, failures, fixes, retests and coverage/quality evidence in the project report. Do not state a test passed unless it was run successfully.

## Real-time updates

Socket.io is used for relevant live notifications. The agreed event names are:

- `stock:updated`
- `order:updated`
- `payment:updated`
- `review:updated`

The API and database remain the source of truth. Clients should reload the relevant data through the API after reconnecting or receiving an update.

## Payment testing

VELORA uses the PayHere Sandbox for payment testing. Sandbox transactions are for development and demonstration, not real payments.

Payment status must be confirmed by the backend using the provider's documented verification process. A frontend success redirect alone must not mark an order as paid. Do not publish merchant secrets or sensitive payment information.

## Team responsibilities

| Member | Feature responsibility |
|---|---|
| M01 | Accounts, authentication and Admin Dashboard |
| M02 | Home page, perfume catalogue and product management |
| M03 | Shopping cart |
| M04 | Checkout, orders and delivery tracking |
| M05 | Payment integration |
| M06 | Customer reviews, ratings and moderation |

Every member contributes to analysis, design, testing, CI/CD, evaluation and the overall software. Feature ownership does not remove shared group responsibilities.

Add each member's real name, GitHub username and specific contribution before submission.

| Member | Name | GitHub username | Contribution summary |
|---|---|---|---|
| M01 | TODO | TODO | TODO |
| M02 | TODO | TODO | TODO |
| M03 | TODO | TODO | TODO |
| M04 | TODO | TODO | TODO |
| M05 | TODO | TODO | TODO |
| M06 | TODO | TODO | TODO |

## Development workflow

The team uses feature branches and pull requests.

Suggested branch names:

```text
feature/m01-auth-admin
feature/m02-home-products
feature/m03-shopping-cart
feature/m04-orders-checkout
feature/m05-payments
feature/m06-reviews
```

- Do not commit directly to `main`.
- Work in the assigned feature folders.
- Keep commits focused and descriptive.
- Coordinate changes to shared files with their owner.
- Open a pull request and request review.
- Run the relevant tests and quality checks before merging.
- Keep API contracts and database documentation updated when an approved change is made.

## Documentation

- [System architecture](docs/architecture/system-architecture.md)
- [Database design](docs/database/database-design.md)
- [API contracts](docs/api-contracts/api-contracts.md)

Add links to testing plans, deployment instructions and meeting decisions as those documents are completed.

## Known limitations and future improvements

TODO: After implementation, describe genuine limitations found during testing and realistic improvements. Do not leave this section as a list of features that have not been investigated.

Possible areas to evaluate include accessibility, performance, mobile usability, payment-provider limitations, stock concurrency, deployment reliability and monitoring.

## Academic project information

**Module:** PUSL3120 – Full-Stack Development  
**Project:** VELORA – Perfume E-Commerce Platform  
**Group:** TODO: add group identifier if required  
**Submission:** TODO: add the confirmed submission details

This repository is submitted as part of the module's group project assessment. AI assistance, where used, must be declared in accordance with the assessment brief and the university's requirements.

## Licence

TODO: Add the licence required by your team or university. Do not add an open-source licence unless the team has agreed to publish the project under those terms.
