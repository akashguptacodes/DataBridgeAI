# Authentication Flow

DataBridgeAI uses a highly secure, stateless JWT-based authentication system optimized for a Multi-Tenant architecture.

## 1. Registration (`/api/v1/auth/signup`)
- **Action**: User provides `name`, `email`, `password`, `tenantName`, `tenantSlug`.
- **Process**:
  1. Zod validates the payload.
  2. The `authService` hashes the password using bcrypt (12 rounds).
  3. The `authRepository` runs a Prisma `$transaction` to create the `Tenant`, the `User`, and the `TenantMember` join record (assigning `OWNER` role).
  4. Access Token (15m) and Refresh Token (7d) are generated using `jsonwebtoken`.
  5. The Refresh Token is attached to the response as an `HttpOnly`, `Secure`, `SameSite=Lax` cookie.
  6. The Access Token and safe user payload are returned in the JSON response.

## 2. Login (`/api/v1/auth/login`)
- **Action**: User provides `email` and `password`.
- **Process**:
  1. `authService` finds the user and compares the bcrypt hash.
  2. Tokens are generated. Refresh Token is set in the secure cookie.
  3. Access Token is returned in JSON.

## 3. Requesting Protected Routes (e.g. `/api/v1/auth/me`)
- **Action**: The frontend makes a request to a protected endpoint.
- **Headers Needed**:
  - `Authorization: Bearer <AccessToken>`
  - `x-tenant-slug: <slug>` (Or naturally parsed via the hostname, e.g., `client1.myapp.com`).
- **Middleware Flow**:
  1. `resolveTenant()`: Extracts the slug, verifies the Tenant exists and is ACTIVE in Postgres, and attaches `req.tenant`.
  2. `authenticate()`: Verifies the Access Token signature and expiry. Finds the User, verifies they are ACTIVE, and attaches `req.user`.
  3. `authorize('OWNER')`: Looks up `TenantMember` matching `req.user.id` and `req.tenant.id`. Verifies the user possesses the `OWNER` role.

## 4. Token Refresh (`/api/v1/auth/refresh`)
- **Trigger**: Frontend detects Access Token expiration (401 error).
- **Process**:
  1. Frontend calls `/refresh` (no body needed). The browser automatically includes the `HttpOnly` Refresh Token cookie.
  2. `authController` extracts the token, verifies the signature against the `JWT_REFRESH_SECRET`.
  3. A new 15-minute Access Token is generated and returned in JSON.
  4. The frontend retries the original request with the new Access Token.

## 5. Logout (`/api/v1/auth/logout`)
- **Process**: The server overwrites the `refreshToken` cookie with an expired date, effectively logging the user out across all tabs. The frontend should discard the Access Token from memory.
