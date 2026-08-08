# Contributing to DataBridgeAI

Thank you for your interest in contributing to DataBridgeAI! This guide explains how to contribute effectively.

---

## Code of Conduct

Be respectful, constructive, and professional. We follow the [Contributor Covenant](https://www.contributor-covenant.org/).

---

## Getting Started

1. **Fork** the repository on GitHub
2. **Clone** your fork locally
3. **Set up** the development environment (see [Development Guide](../api/DevelopmentGuide.md))
4. **Create a feature branch** from `main`

---

## Branch Naming

Use descriptive branch names with these prefixes:

| Prefix | Purpose | Example |
|--------|---------|---------|
| `feature/` | New feature | `feature/ai-chat-interface` |
| `fix/` | Bug fix | `fix/tenant-resolution-error` |
| `docs/` | Documentation | `docs/update-architecture-diagram` |
| `refactor/` | Code refactoring | `refactor/service-layer-cleanup` |
| `test/` | Test additions | `test/auth-middleware-coverage` |
| `chore/` | Tooling, deps | `chore/upgrade-next-14` |

---

## Commit Messages

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <description>

feat(chat): add streaming response support
fix(auth): handle expired JWT token refresh
docs(readme): update architecture diagram
refactor(backend): extract tenant middleware
test(services): add auth service unit tests
chore(deps): upgrade langchain to v0.2
```

---

## Pull Request Process

1. **Ensure** your branch is up-to-date with `main`
2. **Run** all linters and tests locally
3. **Write** a clear PR description explaining the change and why
4. **Reference** any related issues (`Fixes #123`)
5. **Request** review from at least one team member
6. **Address** all review feedback before merging
7. **Squash merge** to keep the commit history clean

---

## Code Review Checklist

- [ ] Code follows the [Coding Standards](../CodingStandards.md)
- [ ] No file exceeds 200 lines
- [ ] Every new file has a comment explaining why it exists
- [ ] Tests cover the happy path and key edge cases
- [ ] No hardcoded secrets or environment-specific values
- [ ] Multi-tenancy is respected (all queries scoped by tenantId)

---

## Reporting Issues

When filing an issue, include:
- **Description**: What happened vs. what you expected
- **Steps to reproduce**: Minimal steps to trigger the issue
- **Environment**: OS, Node.js version, Python version, browser
- **Logs**: Relevant error messages or stack traces
