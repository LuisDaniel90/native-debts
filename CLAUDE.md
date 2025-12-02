# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

```bash
# Start Expo development server
npm start

# Run on specific platforms
npm run android    # Android device/emulator
npm run ios        # iOS simulator (Mac only)
npm run web        # Web browser
```

## Architecture

This is a React Native + Expo SDK 54 mobile app for tracking personal debts. It uses TypeScript and SQLite for local storage.

### Core Data Flow

1. **AppContext** (`src/context/AppContext.tsx`) is the central state manager that:
   - Loads all data from SQLite on app start
   - Provides CRUD operations for people, debts, and payments
   - Maintains in-memory state synced with database via `refreshData()`

2. **Database Layer** (`src/storage/database.ts`) uses expo-sqlite with raw SQL queries. Three tables:
   - `people`: id, name, type (person/company), createdAt, archived, archivedAt
   - `debts`: id, personId, type (owe/lent), description, originalAmount, currentBalance, dueDate, createdAt, archived, archivedAt
   - `payments`: id, debtId, amount, date, note

### Key Patterns

- **Debt Types**: `owe` = I owe them, `lent` = they owe me
- **Balance Calculation**: `PersonWithDebts.balance = totalLent - totalOwed` (positive = they owe me)
- **Bulk Payments**: Distributed to oldest debts first via `addBulkPayment()`
- **Archive System**: Users and debts cannot be deleted, only archived. When a debt balance reaches 0, a dialog prompts to archive it. Archived items can be restored anytime from the Archive tab.

### Navigation Structure

Uses React Navigation with bottom tabs:
- Home (people list) → PersonDetail → DebtDetail
- Calendar (upcoming due dates) → DebtDetail
- Archived (archived people/debts) → PersonDetail/DebtDetail
- Stats (dashboard)
- AddPerson modal

### Styling

Theme constants in `src/theme/index.ts` with gradient-based UI components (`GradientCard`, `GradientButton`).

## Database

SQLite database file: `debts_v4.db` (stored locally on device). Debug data prints to console on app start.
