# DataBridgeAI Backend Architecture

## Overview
The DataBridgeAI backend is built on **Node.js (v22+)**, **Express.js**, and uses **ES Modules** natively. It enforces a strict layered architecture pattern to ensure scalability, testability, and separation of concerns.

## Layered Architecture flow
All incoming HTTP requests pass through the following layers sequentially:

1. **Express Router (`src/routes/`)**
   - Receives the raw HTTP request.
   - Applies middleware (authentication, validation).
   - Maps the endpoint to the appropriate controller method.
   - *Rule:* No business logic here.

2. **Controller (`src/controllers/`)**
   - Parses the request object (params, query, body).
   - Calls the corresponding Service method.
   - Formats the response using `src/utils/response.js`.
   - *Rule:* Minimal logic. Only handles HTTP concerns (status codes, req/res).

3. **Service (`src/services/`)**
   - Contains all **Business Logic**.
   - Handles transactions, logic orchestration, external API calls, and domain rules.
   - *Rule:* Does NOT know about Express (no `req`/`res`).

4. **Repository (`src/repositories/`)**
   - The Data Access Layer.
   - Wraps Prisma queries.
   - *Rule:* The only place in the app that directly imports and uses the Prisma client.

5. **Database (`src/database/`)**
   - PostgreSQL via Prisma ORM.

## Directory Structure Breakdown

- **`config/`**: Environment variable validation and application-wide constants.
- **`controllers/`**: HTTP Request/Response handlers.
- **`routes/`**: Express route definitions.
- **`middlewares/`**: Global and route-specific middleware (error handling, logging, validation).
- **`services/`**: Core business logic modules.
- **`repositories/`**: Database access functions (Prisma abstractions).
- **`validators/`**: Zod validation schemas for request bodies.
- **`types/`**: JSDoc or shared type definitions (if needed, though this is pure JS).
- **`constants/`**: Application-wide constants.
- **`errors/`**: Custom Error classes (e.g., `NotFoundError`, `AppError`).
- **`utils/`**: Shared helper functions (`response.js`, `asyncHandler.js`).
- **`logger/`**: Winston logger configuration.
- **`database/`**: Prisma schema and Prisma Client singleton setup.
- **`modules/`**: Vertically sliced modules (e.g., `health` endpoint).
- **`common/`**: Shared code across features.

## Request Lifecycle Example (e.g., Login)
1. `POST /api/v1/auth/login` hits `src/routes/auth/index.js`.
2. Router applies `validate(loginSchema)` middleware from `src/validators/auth/`.
3. Passes to `src/controllers/auth/index.js` (`loginUser` method).
4. Controller calls `src/services/auth/index.js` (`authenticate`).
5. Service calls `src/repositories/user/index.js` (`findByEmail`).
6. Result flows back up, and Controller sends a standardized `successResponse`.

## Error Handling
Errors are caught via the `asyncHandler` utility wrapper around controllers.
They are forwarded to `next(err)` where the global `errorHandler` middleware catches them, logs them securely via Winston, and sends a standardized JSON response.
