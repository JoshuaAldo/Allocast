# Allocast AI Development Guidelines

## Project

Allocast is a personal finance management application.

Allocast helps individuals:

- manage financial accounts
- track income and expenses
- categorize transactions
- create budgets
- manage financial goals
- analyze cash flow
- understand financial health

## Technology

### Frontend

- Next.js
- TypeScript
- Tailwind CSS
- shadcn/ui

### Backend

- NestJS
- TypeScript
- TypeORM

### Database

- PostgreSQL

### Infrastructure

- Nginx
- PM2
- VPS

## Architecture

The project uses a monorepo:

apps/web
apps/api
packages/\*

Frontend and backend responsibilities must remain separated.

Business logic belongs in the backend.

## Backend

Use REST API architecture.

API prefix:

/api/v1

Controllers should remain thin.

Business logic belongs in services.

Validate all external input.

## Database

PostgreSQL is the source of truth.

Database schema changes must use migrations.

Foreign keys must be explicit.

Financial amounts must not use floating-point arithmetic.

## Transactions

Transactions support:

- INCOME
- EXPENSE
- TRANSFER

A transfer must not be treated as an expense.

Example:

BCA - Rp500,000
GoPay + Rp500,000

This is a TRANSFER.

## Security

Never:

- commit secrets
- expose passwords
- expose password hashes
- expose JWT secrets
- trust client-side authorization

Authorization must be enforced by the backend.

## TypeScript

Use strict TypeScript.

Avoid `any` unless absolutely necessary.

## Testing

Business logic should have automated tests.

Before completing a feature:

- run tests
- run lint
- run type checking
- verify build

## AI Agent Rules

Before implementing a feature:

1. Read relevant documentation.
2. Inspect the existing architecture.
3. Inspect related files.
4. Create an implementation plan.
5. Implement only the requested scope.
6. Run validation.
7. Report changed files.
8. Report test results.
9. Report build results.

Do not invent requirements.

Do not modify unrelated functionality.

Do not rewrite the architecture without explicit approval.

Do not implement business features unless explicitly requested.
