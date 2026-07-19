# 🎭 TypeScript Playwright API Automation

> A production-grade API automation framework built with **Playwright** and **TypeScript**, targeting the [BookStore API](https://bookstore.toolsqa.com/swagger).

---

## 📋 Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Architecture](#architecture)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Environment Variables](#environment-variables)
- [Running Tests](#running-tests)
- [Test Scenarios](#test-scenarios)
  - [POST /Account/v1/GenerateToken](#post-accountv1generatetoken)
- [Reporting](#reporting)
- [Contributing](#contributing)
- [License](#license)

---

## Overview

This repository provides a structured, maintainable, and scalable API test automation framework. It uses **Playwright's built-in `APIRequestContext`** — the same tool used for UI automation — enabling consistent patterns across both UI and API testing.

The initial test suite covers `POST /Account/v1/GenerateToken` from the BookStore API, with plans to expand to all available endpoints.

---

## Tech Stack

| Tool | Purpose |
|---|---|
| [Playwright](https://playwright.dev/) | API test runner & HTTP client |
| [TypeScript](https://www.typescriptlang.org/) | Type-safe test authoring |
| [dotenv](https://github.com/motdotla/dotenv) | Secure environment variable management |
| [ts-node](https://typestrong.org/ts-node/) | Direct TypeScript execution |
| Node.js >= 18 | Runtime |

---

## Project Structure

```
typescript-playwright-api/
│
├── src/
│   ├── clients/                  # API client layer
│   │   ├── base.client.ts        # Base HTTP wrapper (GET, POST, DELETE)
│   │   └── account.client.ts     # /Account/v1/* endpoint methods
│   │
│   ├── helpers/                  # Utility layer
│   │   ├── assertions.helper.ts  # Reusable expect wrappers
│   │   └── test-data.helper.ts   # Test data factory & env helpers
│   │
│   └── types/                    # TypeScript interfaces
│       └── account.types.ts      # Request/Response types for Account API
│
├── tests/
│   └── account/
│       └── generate-token.spec.ts  # Test suite: POST /Account/v1/GenerateToken
│
├── .env.example                  # Template for environment variables
├── .gitignore
├── package.json
├── playwright.config.ts          # Playwright configuration
├── tsconfig.json                 # TypeScript compiler configuration
└── README.md
```

---

## Architecture

The framework follows a **layered architecture** to keep concerns separated and tests readable:

```
+--------------------------------------+
|       Test Specs (.spec.ts)          |  <- Describe scenarios & assertions
+--------------------------------------+
|     API Clients (src/clients/)       |  <- Typed HTTP methods per domain
+--------------------------------------+
|     Helpers (src/helpers/)           |  <- Assertions, test data factories
+--------------------------------------+
|     Types (src/types/)               |  <- Request/Response TypeScript interfaces
+--------------------------------------+
|   Playwright APIRequestContext       |  <- HTTP engine (built into Playwright)
+--------------------------------------+
```

### Key Design Decisions

| Pattern | Rationale |
|---|---|
| **Client classes** per API domain | Encapsulates endpoint URLs and keeps tests clean |
| **BaseApiClient** | Single place to set default headers (Content-Type, Accept) |
| **Typed interfaces** for all payloads | Catches typos at compile-time, not at runtime |
| **Assertion helpers** | Encourages reuse of common assertions across test suites |
| **`dotenv`** for credentials | Keeps secrets out of source code; supports CI injection |

---

## Getting Started

### Prerequisites

- **Node.js** v18 or higher — [download](https://nodejs.org/)
- **npm** v9 or higher (bundled with Node.js)
- A **registered account** on [https://bookstore.toolsqa.com](https://bookstore.toolsqa.com) (free)

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/riekkorahardian/typescript-playwright-api.git
cd typescript-playwright-api

# 2. Install dependencies
npm install

# 3. Install Playwright browsers (required even for API-only tests due to the runner)
npx playwright install --with-deps chromium
```

### Environment Variables

The test suite reads credentials from a `.env` file at the project root.

```bash
# Copy the template
cp .env.example .env
```

Open `.env` and fill in your values:

```env
BASE_URL=https://bookstore.toolsqa.com
USER_NAME=your_registered_username
PASSWORD=your_password
```

> **Security Note:** Never commit `.env` to version control. It is listed in `.gitignore` by default.

> **Registration:** Create a free account at https://bookstore.toolsqa.com → Register tab.

---

## Running Tests

```bash
# Run the full test suite
npm test

# Run only Account tests
npm run test:account

# Run only the GenerateToken spec
npm run test:generate-token

# Run with verbose output
npx playwright test --reporter=list

# Open the HTML report after a run
npm run test:report

# Type-check without running tests
npm run type-check
```

---

## Test Scenarios

### POST /Account/v1/GenerateToken

**Endpoint:** `POST https://bookstore.toolsqa.com/Account/v1/GenerateToken`

**Purpose:** Generates a JWT Bearer token for an authenticated user, which is required by all protected endpoints.

**Request Body:**
```json
{
  "userName": "string",
  "password": "string"
}
```

**Success Response (HTTP 200):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expires": "2026-07-26T12:00:00.000Z",
  "status": "Success",
  "result": "User authorized successfully."
}
```

**Failure Response (HTTP 200 with null token):**
```json
{
  "token": null,
  "expires": null,
  "status": "Failed",
  "result": "User authorization failed."
}
```

#### Test Cases

| ID | Scenario | Expected Outcome |
|---|---|---|
| TC-01 | Valid credentials | HTTP 200, non-null token, status = `"Success"` |
| TC-02 | Valid credentials | Token is a valid 3-segment JWT |
| TC-03 | Wrong password | HTTP 200, null token, status = `"Failed"` |
| TC-04 | Non-existent username | HTTP 200, null token, status = `"Failed"` |
| TC-05 | Empty `userName` | HTTP 400 Bad Request |
| TC-06 | Empty `password` | HTTP 400 Bad Request |
| TC-07 | Both fields empty | HTTP 400 Bad Request |
| TC-08 | Missing Content-Type header | HTTP 400/415 (graceful handling) |
| TC-09 | Schema contract | Response always has `token`, `expires`, `status`, `result` |
| TC-10 | Content-Type header | Response `Content-Type` is `application/json` |

---

## Reporting

After running tests, Playwright generates:

| Report Type | Location | How to Open |
|---|---|---|
| **HTML Report** | `playwright-report/` | `npm run test:report` |
| **JSON Results** | `test-results/results.json` | Open with any JSON viewer |
| **Console (list)** | Terminal | Shown during test run |

Sample terminal output:

```
  ✓  TC-01 | Valid credentials → 200 OK with token and expiry date (1.2s)
  ✓  TC-02 | Valid credentials → token is a JWT (three dot-separated segments) (0.8s)
  ✓  TC-03 | Wrong password → 200 with null token and "Failed" status (0.9s)
  ...
  10 passed (8.3s)
```

---

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feat/add-bookstore-tests`
3. Commit your changes: `git commit -m 'feat: add BookStore /Books endpoint tests'`
4. Push to your branch: `git push origin feat/add-bookstore-tests`
5. Open a Pull Request

### Code Style

- Keep one `test.describe` block per endpoint per file
- Group tests into `Positive Scenarios`, `Negative Scenarios`, and `Contract Validation`
- Use the `AccountApiClient` (or create a new client) instead of calling `request.post()` directly in tests
- Add TypeScript interfaces for all new request/response bodies in `src/types/`

---

## License

ISC