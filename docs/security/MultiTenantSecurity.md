# Multi-Tenant Security & Resolver

DataBridgeAI is a multi-tenant application where multiple companies share the same underlying PostgreSQL tables. To guarantee zero data leakage between tenants, we employ a strict Middleware pipeline.

## The Problem
If a user is logged in, what prevents them from querying `/api/v1/chat/sessions` and seeing another company's chat logs?

## The Solution: Tenant Isolation Pipeline

Every protected endpoint in DataBridgeAI must mount the following middleware:

```javascript
router.get('/chat/sessions', resolveTenant, authenticate, authorize('VIEWER'), chatController.getSessions);
```

### Step 1: `resolveTenant`
- The system checks the `x-tenant-slug` header or the subdomain (e.g. `clientA.myapp.com`).
- It looks up the Tenant in the database.
- It attaches the validated tenant object to `req.tenant`.
- **Security Benefit:** Every subsequent database query strictly appends `where: { tenantId: req.tenant.id }`.

### Step 2: `authenticate`
- Decodes the JWT.
- Attaches the global user to `req.user`.

### Step 3: `authorize`
- Performs the intersection: Is `req.user.id` a member of `req.tenant.id`?
- **Security Benefit:** Even if User A is logged in, and tries to hit `clientB.myapp.com/api/...`, the `authorize` middleware will instantly reject the request because User A lacks a `TenantMember` record for Client B's Tenant ID.

## Conclusion
By enforcing the `req.tenant.id` context on all queries, and validating cross-tenant membership at the Edge (Middleware), DataBridgeAI guarantees complete logical isolation within a shared database.
