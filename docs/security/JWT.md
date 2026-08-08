# JWT (JSON Web Tokens) Strategy

DataBridgeAI utilizes a dual-token strategy for authentication to balance security with user experience.

## Access Token
- **Secret:** `JWT_SECRET`
- **Lifespan:** Short-lived (15 minutes).
- **Storage:** Stored in memory by the client application. NEVER in localStorage.
- **Payload:** `{ userId, iat, exp }`
- **Usage:** Passed in the `Authorization: Bearer <token>` header on every API request.
- **Why short-lived?** If stolen, the token is only valid for a few minutes. Because it's verified losslessly (without a database lookup for the token itself), we cannot easily revoke it. Short lifespans mitigate this risk.

## Refresh Token
- **Secret:** `JWT_REFRESH_SECRET`
- **Lifespan:** Long-lived (7 days).
- **Storage:** Stored as an `HttpOnly`, `Secure`, `SameSite=Lax` Cookie.
- **Payload:** `{ userId, iat, exp }`
- **Usage:** Automatically sent by the browser to the `/api/v1/auth/refresh` endpoint when the Access Token expires. The server verifies it and issues a fresh Access Token.
- **Why HttpOnly?** JavaScript running on the page cannot access `HttpOnly` cookies. This makes it immune to Cross-Site Scripting (XSS) attacks. Even if an attacker injects malicious JS into the frontend, they cannot steal the Refresh Token.

## Best Practices Enforced
- We do not embed sensitive data (PII, roles, or tenant IDs) inside the JWT payload. Roles and memberships are highly dynamic, so we resolve them per-request against the database using the verified `userId`. This prevents stale authorization claims.
