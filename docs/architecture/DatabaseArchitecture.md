# DataBridgeAI Database Architecture

## Overview
The DataBridgeAI database utilizes PostgreSQL and Prisma ORM to implement a **Multi-Tenant** architecture. 
This document explains the foundational decisions made regarding the schema layout, relationships, and multi-tenant constraints.

## Why Multi-Tenant Row-Level Slicing?
In a SaaS application serving multiple companies (Tenants), there are three common data isolation strategies:
1. **Isolated Database**: A physical database per tenant (High isolation, very expensive to scale).
2. **Isolated Schema**: A PostgreSQL schema per tenant (Medium isolation, complex migrations).
3. **Shared Database, Shared Schema**: All tenants share tables, separated by a `tenantId` column.

**Decision:** We chose the **Shared Database** approach.
**Why?** 
- It is the most scalable architecture for starting out.
- Prisma ORM is built around this pattern.
- Database migrations are simple to execute because they apply globally.
- Security is enforced at the Application Layer by always including `where: { tenantId: req.tenant.id }` in every Prisma query. 
- To ensure performance, a compound index (or direct index) on `tenantId` is applied to every tenant-owned model.

## Why Join Tables for Users?
A `User` can potentially belong to multiple `Tenant`s (e.g., an external consultant analyzing data for two different clients). 
Therefore, `User` and `Tenant` have a Many-to-Many relationship.
We use an explicit Join Table (`TenantMember`) to facilitate this.

**Benefits of `TenantMember`:**
- Stores contextual metadata: `roleId` (OWNER vs VIEWER) and `joinedAt`.
- A user's role can be different across multiple tenants.

## Why Enums?
We utilize Database Enums (`TenantStatus`, `RoleType`, `DatabaseType`, `AIProvider`) instead of plain strings.
**Why?**
- Prevents magic string typos at the database level.
- Provides strict type safety in the generated Prisma Client.
- Documented boundaries for available AI models and database connections.

## Why Separate AI and DB Config Tables?
Instead of adding AI and DB config fields directly onto the `Tenant` model, they are broken out into `AIConfiguration` and `DatabaseConnection`.
**Why?**
1. **Security Isolation:** These tables contain highly sensitive encrypted credentials (`encryptedApiKey`, `encryptedPassword`). By keeping them in separate models, a generic `prisma.tenant.findUnique()` will never accidentally leak keys in the payload.
2. **Cardinality:** A tenant might eventually need multiple database connections or multiple AI providers configured simultaneously. Separating them establishes a One-to-Many relationship structure ready for the future.

## Cascade Rules
We implemented strict `onDelete: Cascade` rules.
If a `Tenant` is deleted, its `ChatSessions`, `TenantMembers`, `DatabaseConnections`, etc., are automatically destroyed by the database to prevent orphaned data and maintain referential integrity.
