# Agilon Module Storage

## Overview
Modular business application system. Each module is a self-contained Next.js app that can run independently or be integrated into a larger platform.

## Tech Stack
- **Framework**: Next.js (Pages Router)
- **Database**: PostgreSQL + Prisma ORM
- **Frontend**: React, Zustand (state), Tailwind CSS
- **Language**: TypeScript

## Module Structure
```
modules/{module-name}/
├── prisma/              # Schema & seed data
├── backend/
│   ├── lib/             # Utilities, constants, errors
│   └── services/        # Business logic
├── frontend/
│   ├── api/             # API client functions
│   ├── components/      # React components
│   ├── store/           # Zustand stores
│   └── types/           # TypeScript types
├── pages/
│   ├── api/             # API routes
│   └── *.tsx            # Page components
```

## Commands
- `npm run dev` - Start dev server
- `npx prisma db push` - Sync schema to DB
- `npm run prisma:seed` - Seed initial data
- `npx prisma db push --force-reset && npm run prisma:seed` - Reset DB to clean state

---

# Accounting Module

Double-entry bookkeeping system with invoicing and financial reporting.

## Key Concepts
- **Double-entry**: Every transaction has equal debits and credits
- **Account types**: Asset, Liability, Equity, Income, Expense
- **Invoice lifecycle**: Draft → Sent (posts journal entry) → Paid

## Core Features
- Chart of Accounts (23 default accounts)
- Journal entries & transactions
- Invoices with line items
- Payment recording
- Reports: Trial Balance, P&L, Balance Sheet

## Database Models
- `Account` - Chart of accounts
- `Transaction` - Header for journal entries
- `JournalEntry` - Individual debit/credit lines
- `Invoice` / `InvoiceItem` - Customer invoices
- `Payment` - Invoice payments

## API Routes
- `/api/accounts` - Account CRUD
- `/api/transactions` - Transaction CRUD, post/void
- `/api/invoices` - Invoice CRUD, send/cancel
- `/api/invoices/[id]/payments` - Record payments
- `/api/reports/*` - Financial reports

---

# CRM Module

Sales pipeline and customer relationship management system.

## Key Concepts
- **Pipeline stages**: Lead → Qualified → Proposal → Negotiation → Won/Lost
- **Deal tracking**: Value, probability, expected close date
- **Activity types**: Note, Task, Call, Meeting

## Core Features
- Company & contact management
- Multi-stage deal pipeline
- Activity/task tracking with due dates
- Pipeline analytics (win rate, total value)
- Tag-based organization

## Database Models
- `Company` - Organizations/businesses
- `Contact` - Individual people (linked to companies)
- `PipelineStage` - Sales pipeline stages
- `Deal` - Sales opportunities
- `Activity` - Notes, tasks, calls, meetings

## API Routes
- `/api/companies` - Company CRUD
- `/api/contacts` - Contact CRUD
- `/api/deals` - Deal CRUD + `[id]/move` for stage transitions
- `/api/pipeline` - Stage CRUD + reorder
- `/api/activities` - Activity CRUD
