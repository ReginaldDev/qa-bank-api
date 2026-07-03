# QA Bank API

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/Node.js-18%2B-green.svg)](https://nodejs.org/)
[![OpenAPI 3](https://img.shields.io/badge/OpenAPI-3.0-orange.svg)](http://localhost:3000/api-docs)

**QA Bank API** is an educational REST API that simulates a modern Brazilian Digital Bank. It was built specifically for QA Engineers to practice API testing, automation, and contract testing.

> **Disclaimer:** This is NOT a real banking API. It does not integrate with BACEN or any financial institution. All operations are simulated internally for learning purposes.

---

## Table of Contents

- [Features](#features)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Installation](#installation)
- [Running Locally](#running-locally)
- [Docker](#docker)
- [Swagger Documentation](#swagger-documentation)
- [Authentication Flow](#authentication-flow)
- [Demo Users](#demo-users)
- [API Endpoints](#api-endpoints)
- [HTTP Headers](#http-headers)
- [Error Codes](#error-codes)
- [QA Mode](#qa-mode)
- [Example Requests](#example-requests)
- [For QA Engineers](#for-qa-engineers)
- [Suggested Test Scenarios](#suggested-test-scenarios)
- [Running Tests](#running-tests)
- [License](#license)

---

## Features

- JWT Authentication with refresh tokens
- MFA token simulation (60 seconds expiry)
- Account management with balance and daily limits
- PIX transfers with idempotency support
- PIX key management (CPF, Email, Phone, Random)
- Account statements
- Card block/unblock
- Notifications
- Standardized error responses with trace IDs
- Realistic financial IDs (transactionId, endToEndId, authorizationCode)
- OpenAPI 3 / Swagger documentation
- QA Mode with testing utilities
- Demo data seeding
- Docker support

---

## Architecture

The project follows **Clean Architecture** principles:

```
src/
├── config/          # Application configuration & Swagger
├── controllers/     # HTTP request handlers
├── services/        # Business logic
├── repositories/    # Data access layer (Prisma)
├── middlewares/     # Auth, errors, correlation, idempotency
├── routes/          # Express route definitions
├── database/        # Prisma client
├── models/          # Response DTOs
├── utils/           # Helpers, errors, validators
├── app.js           # Express app setup
└── server.js        # Entry point
```

**Request Flow:**

```
Client → Route → Middleware → Controller → Service → Repository → Database
```

---

## Tech Stack

| Technology | Purpose |
|---|---|
| Node.js | Runtime |
| Express | Web framework |
| SQLite | Database |
| Prisma ORM | Data access |
| JWT | Authentication |
| bcrypt | Password hashing |
| express-validator | Input validation |
| Swagger (OpenAPI 3) | API documentation |
| Jest + Supertest | Testing |
| Docker | Containerization |
| ESLint + Prettier | Code quality |

---

## Installation

```bash
git clone https://github.com/your-org/qa-bank-api.git
cd qa-bank-api
npm install
cp .env.example .env
npx prisma generate
npx prisma db push
npm run db:seed
```

---

## Running Locally

```bash
# Development (with hot reload)
npm run dev

# Production
npm start
```

The API will be available at:

| Resource | URL |
|---|---|
| API Base | http://localhost:3000 |
| Swagger UI | http://localhost:3000/api-docs |
| OpenAPI JSON | http://localhost:3000/api-docs.json |
| Health Check | http://localhost:3000/health |

---

## Docker

```bash
# Build and run with Docker Compose
docker-compose up --build

# Or build manually
docker build -t qa-bank-api .
docker run -p 3000:3000 -e QA_MODE=true qa-bank-api
```

---

## Swagger Documentation

Interactive API documentation is available at `/api-docs`. Every endpoint includes:

- Description and examples
- Request/response schemas
- Error responses
- Authentication requirements

---

## Authentication Flow

```
1. POST /auth/login          → Returns accessToken, refreshToken, mfaToken
2. Use accessToken           → Authorization: Bearer <token> (expires in 1h)
3. Use mfaToken              → Required for PIX transfers (expires in 60s)
4. POST /auth/refresh        → Get new accessToken using refreshToken (expires in 7d)
5. POST /auth/logout         → Revoke refresh token
```

### Token Expiry Rules

| Token | Expiry |
|---|---|
| Access Token (JWT) | 1 hour |
| Refresh Token | 7 days |
| MFA Token | 60 seconds |

---

## Authorization Model (RBAC)

The API implements **Role Based Access Control** following the **Principle of Least Privilege** and addressing **OWASP API1 (BOLA)** and **API5 (Broken Function Level Authorization)**.

### Roles

| Role | Description |
|---|---|
| **CUSTOMER** | Regular bank customer |
| **SUPERVISOR** | Customer support team — read-only access to client data |
| **ANALYST** | Internal analyst — read access to accounts, transactions and audit |
| **ADMIN** | Platform administrator — full access |

### Endpoint Access Matrix

| Endpoint | CUSTOMER | SUPERVISOR | ANALYST | ADMIN |
|---|---|---|---|---|
| `GET /accounts` | Own account | Own account | Own account | Own account |
| `GET /accounts/:id` | Own only (403 otherwise) | Any account | Any account | Any account |
| `GET /accounts/balance` | ✓ | ✗ | ✗ | ✗ |
| `GET /accounts/limits` | ✓ | ✗ | ✗ | ✗ |
| `PATCH /accounts/limits` | ✓ | ✗ | ✗ | ✗ |
| `POST /pix/*` | ✓ | ✗ | ✗ | ✗ |
| `GET /statement` | Own | ✗ | ✗ | ✗ |
| `GET /cards` | Own | ✗ | ✗ | ✗ |
| `GET /notifications` | Own | ✗ | ✗ | ✗ |
| `GET /admin/accounts` | ✗ | ✓ | ✓ | ✓ |
| `POST /admin/reset-database` | ✗ | ✗ | ✗ | ✓ |
| `POST /admin/create-demo-data` | ✗ | ✗ | ✗ | ✓ |

### Authorization Middleware

All role checks use the generic middleware — never inline role verification in routes:

```javascript
authorize(['ADMIN'])
authorize(['ADMIN', 'ANALYST', 'SUPERVISOR'])
authorize(['CUSTOMER'])
```

### Privacy Rules

When accessing third-party data, the API **never exposes** raw `password`, `refreshToken`, `mfaToken`, or unmasked `email`, `cpf`, `phone` of other users.

---

## Demo Users

After seeding, these users are available:

| Email | Password | Role | Balance |
|---|---|---|---|
| maria.silva@qabank.com | Senha@123 | CUSTOMER | R$ 15.000,00 |
| joao.santos@qabank.com | Senha@123 | CUSTOMER | R$ 8.500,50 |
| ana.oliveira@qabank.com | Senha@123 | CUSTOMER | R$ 3.200,00 |
| carlos.ferreira@qabank.com | Senha@123 | CUSTOMER | R$ 500,00 |
| supervisor@qabank.com | Super@123 | SUPERVISOR | R$ 0,00 |
| analyst@qabank.com | Analyst@123 | ANALYST | R$ 0,00 |
| admin@qabank.com | Admin@123 | ADMIN | R$ 100.000,00 |

Recreate demo data (ADMIN JWT required):

```bash
# 1. Login as admin
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@qabank.com","password":"Admin@123"}'

# 2. Create demo data
curl -X POST http://localhost:3000/admin/create-demo-data \
  -H "Authorization: Bearer <accessToken>"
```

---

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Register new customer |
| POST | `/auth/login` | Login |
| POST | `/auth/refresh` | Refresh access token |
| POST | `/auth/logout` | Logout |
| GET | `/auth/profile` | Get user profile |

### Accounts

| Method | Endpoint | Description |
|---|---|---|
| GET | `/accounts` | Returns **authenticated user's own account only** |
| GET | `/accounts/:id` | Get account by ID (ownership enforced for CUSTOMER) |
| GET | `/accounts/balance` | Get balance |
| GET | `/accounts/limits` | Get daily limits |
| PATCH | `/accounts/limits` | Update daily limit |

### PIX

| Method | Endpoint | Description |
|---|---|---|
| POST | `/pix/transfer` | Initiate PIX transfer |
| POST | `/pix/confirm` | Confirm transfer |
| GET | `/pix/:id` | Get transfer details |
| GET | `/pix/history` | Transfer history |

### PIX Keys

| Method | Endpoint | Description |
|---|---|---|
| POST | `/pix/keys` | Register PIX key |
| GET | `/pix/keys` | List PIX keys |
| DELETE | `/pix/keys/:id` | Remove PIX key |

### Statement, Cards, Notifications

| Method | Endpoint | Description |
|---|---|---|
| GET | `/statement` | Account statement |
| GET | `/statement/:id` | Statement entry |
| GET | `/cards` | List cards |
| PATCH | `/cards/block` | Block card |
| PATCH | `/cards/unblock` | Unblock card |
| GET | `/notifications` | Notifications |

### Admin

| Method | Endpoint | Roles | Description |
|---|---|---|---|
| GET | `/admin/accounts` | ADMIN, ANALYST, SUPERVISOR | List all accounts (paginated, filterable) |
| POST | `/admin/reset-database` | ADMIN | Reset database |
| POST | `/admin/create-demo-data` | ADMIN | Create demo users |

---

## HTTP Headers

| Header | Description |
|---|---|
| `Authorization: Bearer <token>` | JWT access token |
| `X-Correlation-ID` | Request tracing (auto-generated if missing) |
| `Idempotency-Key` | Prevents duplicate PIX transactions |
| `X-Device-ID` | Device identification |

---

## Error Codes

All errors follow a standardized format:

```json
{
  "timestamp": "2026-07-15T12:00:00.000Z",
  "path": "/pix/transfer",
  "status": 400,
  "error": "Business Rule",
  "code": "INSUFFICIENT_FUNDS",
  "message": "Insufficient balance.",
  "traceId": "d76f7bbf-3e3b-4d4f-95f2-8a1b2c3d4e5f"
}
```

| Code | HTTP Status | Description |
|---|---|---|
| `INSUFFICIENT_FUNDS` | 400 | Balance too low |
| `LIMIT_EXCEEDED` | 400 | Daily limit exceeded |
| `ACCOUNT_BLOCKED` | 403 | Account is blocked |
| `INVALID_PIX_KEY` | 400 | PIX key not found |
| `DUPLICATE_TRANSACTION` | 409 | Idempotency key reused |
| `TOKEN_EXPIRED` | 401 | JWT expired |
| `INVALID_TOKEN` | 401 | Invalid JWT |
| `ACCESS_DENIED` | 403 | Object-level access denied (BOLA) |
| `INSUFFICIENT_ROLE` | 403 | Role lacks permission for endpoint |
| `ACCOUNT_NOT_FOUND` | 404 | Account not found |
| `USER_NOT_FOUND` | 404 | User not found |
| `PIX_KEY_ALREADY_EXISTS` | 409 | Duplicate PIX key |
| `PIX_KEY_NOT_FOUND` | 404 | PIX key not found |
| `UNAUTHORIZED_DEVICE` | 403 | Untrusted device |
| `MFA_INVALID` | 401 | Invalid MFA token |

---

## QA Mode

Enable with `QA_MODE=true` in `.env`. Exposes testing utilities:

| Method | Endpoint | Description |
|---|---|---|
| POST | `/qa/force-insufficient-balance` | Set balance to zero |
| GET | `/qa/force-timeout` | 5 second delay |
| GET | `/qa/force-error` | Simulate 500 error |
| POST | `/qa/expire-token` | Revoke refresh tokens |
| POST | `/qa/expire-session` | Expire session |
| POST | `/qa/create-test-user` | Create test user |
| POST | `/qa/generate-duplicate-transaction` | Test idempotency |
| GET | `/qa/mfa-token` | Get valid MFA token |

---

## Example Requests

### Login

```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"maria.silva@qabank.com","password":"Senha@123"}'
```

### Get Balance

```bash
curl http://localhost:3000/accounts/balance \
  -H "Authorization: Bearer <accessToken>"
```

### PIX Transfer

```bash
curl -X POST http://localhost:3000/pix/transfer \
  -H "Authorization: Bearer <accessToken>" \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: unique-key-001" \
  -H "X-Correlation-ID: my-trace-123" \
  -H "X-Device-ID: device-abc" \
  -d '{
    "pixKey": "joao.santos@qabank.com",
    "amount": 150.75,
    "description": "Pagamento almoço",
    "mfaToken": "123456"
  }'
```

### Confirm PIX

```bash
curl -X POST http://localhost:3000/pix/confirm \
  -H "Authorization: Bearer <accessToken>" \
  -H "Content-Type: application/json" \
  -d '{
    "transactionId": "TXN-20260715-000001",
    "mfaToken": "123456"
  }'
```

### Success Response

```json
{
  "transactionId": "TXN-20260715-000001",
  "endToEndId": "E182361232026071512345678901234",
  "status": "SUCCESS",
  "amount": 150.75,
  "currency": "BRL",
  "sender": {
    "accountNumber": "12345-678901",
    "branch": "0001",
    "name": "Maria Silva"
  },
  "receiver": {
    "pixKey": "joao.santos@qabank.com",
    "name": "João Santos"
  },
  "authorizationCode": "845923",
  "receiptAvailable": true,
  "createdAt": "2026-07-15T12:00:00.000Z"
}
```

---

## For QA Engineers

This API is designed to help you practice:

### Robot Framework
```robot
*** Settings ***
Library    RequestsLibrary

*** Test Cases ***
Login And Check Balance
    ${response}=    POST    http://localhost:3000/auth/login
    ...    json={"email":"maria.silva@qabank.com","password":"Senha@123"}
    Should Be Equal As Numbers    ${response.status_code}    200
```

### Postman
Import the OpenAPI spec from `http://localhost:3000/api-docs.json` to auto-generate a collection.

### Rest Assured (Java)
```java
given()
    .header("Authorization", "Bearer " + token)
    .body(transferPayload)
.when()
    .post("/pix/transfer")
.then()
    .statusCode(201)
    .body("status", equalTo("PENDING"));
```

### Karate
```gherkin
Feature: PIX Transfer
  Scenario: Successful transfer
    Given url 'http://localhost:3000'
    And header Authorization = 'Bearer ' + token
    When method POST
    Then status 201
```

---

## Suggested Test Scenarios

### Authentication
- [ ] Login with valid credentials
- [ ] Login with invalid password
- [ ] Access protected endpoint without token
- [ ] Use expired JWT token
- [ ] Refresh token flow
- [ ] Logout and invalidate refresh token

### Authorization (RBAC)
- [ ] CUSTOMER sees only own account on GET /accounts
- [ ] CUSTOMER gets 403 ACCESS_DENIED on another user's account
- [ ] CUSTOMER gets 403 INSUFFICIENT_ROLE on GET /admin/accounts
- [ ] SUPERVISOR lists all accounts on GET /admin/accounts
- [ ] ANALYST lists all accounts on GET /admin/accounts
- [ ] ADMIN lists all accounts with filters and pagination
- [ ] SUPERVISOR cannot execute PIX transfers
- [ ] ADMIN can reset database; SUPERVISOR cannot
- [ ] Third-party PII is masked in admin responses
- [ ] Invalid token returns 401 INVALID_TOKEN

### PIX Transfers
- [ ] Successful transfer and confirmation
- [ ] Transfer with insufficient balance
- [ ] Transfer exceeding daily limit
- [ ] Transfer with zero/negative amount
- [ ] Transfer to invalid PIX key
- [ ] Transfer to own PIX key
- [ ] Duplicate transfer with same Idempotency-Key
- [ ] Transfer with expired MFA token
- [ ] Verify statement reflects transfer
- [ ] Verify balance updates after confirmation

### Account
- [ ] Check balance after transfer
- [ ] Update daily limit
- [ ] Blocked account cannot transfer

### Cards
- [ ] List cards (masked numbers)
- [ ] Block and unblock card

### Contract Testing
- [ ] Validate response schema against OpenAPI spec
- [ ] Verify error response structure
- [ ] Check required headers in responses

### Negative Testing
- [ ] Invalid JSON body
- [ ] Missing required fields
- [ ] SQL injection in fields
- [ ] XSS in description field

### Performance (QA Mode)
- [ ] Test timeout endpoint (`/qa/force-timeout`)
- [ ] Test error handling (`/qa/force-error`)

---

## Running Tests

```bash
# Run all tests
npm test

# Watch mode
npm run test:watch

# Lint
npm run lint

# Format
npm run format
```

---

## License

MIT License - feel free to use this project for learning and teaching API testing.

---

Built with care for the QA community.
