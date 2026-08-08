# Coding Standards

## Overview

These standards ensure consistency, readability, and maintainability across the entire DataBridgeAI codebase. All contributors must follow these guidelines.

---

## General Rules

| Rule | Standard |
|------|----------|
| **Max file length** | 200 lines |
| **Architecture** | Clean Architecture + SOLID principles |
| **No placeholder files** | Every file must serve a purpose |
| **Comments** | Every file explains why it exists |
| **Secrets** | Never hardcoded — always from environment variables |

---

## JavaScript (Frontend & Backend)

### Language

- **ES2022+** features (optional chaining, nullish coalescing, top-level await)
- **JSDoc** type annotations for all public functions
- **No TypeScript** — use JSDoc `@typedef` and `@type` for type documentation

### Naming

| Element | Convention | Example |
|---------|-----------|---------|
| Variables | camelCase | `userName` |
| Functions | camelCase | `getActiveUsers()` |
| Classes | PascalCase | `TenantService` |
| Constants | UPPER_SNAKE | `MAX_RETRY_COUNT` |
| Files | camelCase | `authService.js` |
| Directories | kebab-case or camelCase | `shared-types/` |

### Imports

- Use path aliases (`@/components`, `@/services`) — never relative paths beyond `../`
- Group imports: external packages → internal packages → local modules
- No circular imports

### Functions

- Keep functions short — max 30 lines
- Single Responsibility — one function, one job
- Pure functions preferred — minimize side effects
- Document all parameters and return values with JSDoc

---

## Python (AI Service)

### Language

- **Python 3.12** with full type hints
- **PEP 8** style guidelines
- **Pydantic** for all data validation

### Naming

| Element | Convention | Example |
|---------|-----------|---------|
| Variables | snake_case | `user_name` |
| Functions | snake_case | `get_active_users()` |
| Classes | PascalCase | `TenantService` |
| Constants | UPPER_SNAKE | `MAX_RETRY_COUNT` |
| Files | snake_case | `auth_service.py` |

### Tooling

- **Ruff** for linting and formatting (configured in `pyproject.toml`)
- **Line length**: 100 characters
- **Docstrings**: Google style

---

## Architecture Principles

### SOLID

| Principle | Application |
|-----------|-------------|
| **Single Responsibility** | Each module/class has one reason to change |
| **Open/Closed** | Extend via composition, not modification |
| **Liskov Substitution** | Subtypes must be substitutable for base types |
| **Interface Segregation** | Many specific interfaces over one general interface |
| **Dependency Inversion** | Depend on abstractions, not implementations |

### Clean Architecture Layers

```
Controllers (Interface Adapters)
    ↓
Services (Use Cases / Business Logic)
    ↓
Repositories (Data Access / Infrastructure)
```

- Dependencies point inward — services never depend on controllers
- Business logic is framework-agnostic
- Database technology is hidden behind repository interfaces

---

## Error Handling

- Use custom error classes with error codes
- Never swallow errors silently
- Log errors with context (user, tenant, request ID)
- Return consistent error response format to clients

---

## Testing

- Unit tests for services and utilities
- Integration tests for API endpoints
- Test names describe the behavior, not the implementation
- Aim for meaningful coverage, not 100% line coverage
