# Role-Based Access Control (RBAC)

The DataBridgeAI backend enforces strict Role-Based Access Control to govern what users can do within their respective Tenants. 

Because a user can belong to multiple tenants (e.g. an agency consultant), **Roles are contextual to the Tenant**, not the Global User. This is achieved via the `TenantMember` table.

## Roles Defined (`RoleType` Enum)

1. **`OWNER`**
   - **Scope:** Complete control over the Tenant workspace.
   - **Capabilities:** Can delete the workspace, manage billing, change sensitive AI configs/Database credentials, and assign Admin roles.
   - **Assignment:** Automatically assigned to the creator during Signup.

2. **`ADMIN`**
   - **Scope:** Operational management.
   - **Capabilities:** Can invite users, remove users, modify general settings, and manage standard integrations. Cannot touch billing or delete the workspace.

3. **`ANALYST`**
   - **Scope:** Core product usage.
   - **Capabilities:** Can execute AI queries against the connected Database MCPs, create Chat Sessions, and view reporting tools. Cannot modify connections.

4. **`VIEWER`**
   - **Scope:** Read-only access.
   - **Capabilities:** Can view shared reports, dashboards, and past chat logs. Cannot execute AI queries or modify any state.

## Middleware Enforcement (`authorize`)

Routes are protected by combining `authenticate` and `authorize`:

```javascript
import { authenticate } from '../middlewares/auth.js';
import { authorize } from '../middlewares/rbac.js';

// Route only accessible by OWNERs or ADMINs
router.post(
  '/settings/ai-config',
  authenticate,
  authorize('OWNER', 'ADMIN'),
  settingsController.updateAiConfig
);
```

### Flow of `authorize('OWNER')`:
1. Asserts `req.user` (from `authenticate`) and `req.tenant` (from `resolveTenant`) exist.
2. Queries the `TenantMember` table where `userId = req.user.id` AND `tenantId = req.tenant.id`.
3. If no record exists, throws a `403 AuthorizationError` ("Not a member of this tenant").
4. If a record exists but `roleId !== 'OWNER'`, throws a `403 AuthorizationError` ("Access denied").
5. Otherwise, passes execution to the Controller.
