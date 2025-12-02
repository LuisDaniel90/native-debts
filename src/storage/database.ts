import * as SQLite from 'expo-sqlite';
import { Debt, Payment, DebtType, Person, PersonType } from '../types';

const DATABASE_NAME = 'debts_v4.db';

let db: SQLite.SQLiteDatabase | null = null;

export const getDatabase = async (): Promise<SQLite.SQLiteDatabase> => {
  if (!db) {
    db = await SQLite.openDatabaseAsync(DATABASE_NAME);
    await initDatabase();
  }
  return db;
};

const initDatabase = async (): Promise<void> => {
  if (!db) return;

  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS people (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      type TEXT NOT NULL DEFAULT 'person',
      createdAt TEXT NOT NULL,
      archived INTEGER NOT NULL DEFAULT 0,
      archivedAt TEXT
    );

    CREATE TABLE IF NOT EXISTS debts (
      id TEXT PRIMARY KEY NOT NULL,
      personId TEXT NOT NULL,
      type TEXT NOT NULL,
      description TEXT NOT NULL,
      originalAmount REAL NOT NULL,
      currentBalance REAL NOT NULL,
      dueDate TEXT,
      createdAt TEXT NOT NULL,
      archived INTEGER NOT NULL DEFAULT 0,
      archivedAt TEXT,
      FOREIGN KEY (personId) REFERENCES people (id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS payments (
      id TEXT PRIMARY KEY NOT NULL,
      debtId TEXT NOT NULL,
      amount REAL NOT NULL,
      date TEXT NOT NULL,
      note TEXT,
      FOREIGN KEY (debtId) REFERENCES debts (id) ON DELETE CASCADE
    );
  `);
};

// =====================
// PEOPLE CRUD
// =====================

export const getAllPeople = async (includeArchived: boolean = false): Promise<Person[]> => {
  const database = await getDatabase();

  const query = includeArchived
    ? 'SELECT * FROM people ORDER BY archived ASC, name ASC'
    : 'SELECT * FROM people WHERE archived = 0 ORDER BY name ASC';

  const rows = await database.getAllAsync<{
    id: string;
    name: string;
    type: string;
    createdAt: string;
    archived: number;
    archivedAt: string | null;
  }>(query);

  return rows.map(row => ({
    id: row.id,
    name: row.name,
    type: row.type as PersonType,
    createdAt: row.createdAt,
    archived: row.archived === 1,
    archivedAt: row.archivedAt || undefined,
  }));
};

export const getArchivedPeople = async (): Promise<Person[]> => {
  const database = await getDatabase();

  const rows = await database.getAllAsync<{
    id: string;
    name: string;
    type: string;
    createdAt: string;
    archived: number;
    archivedAt: string | null;
  }>('SELECT * FROM people WHERE archived = 1 ORDER BY archivedAt DESC');

  return rows.map(row => ({
    id: row.id,
    name: row.name,
    type: row.type as PersonType,
    createdAt: row.createdAt,
    archived: true,
    archivedAt: row.archivedAt || undefined,
  }));
};

export const insertPerson = async (person: Person): Promise<void> => {
  const database = await getDatabase();

  await database.runAsync(
    'INSERT INTO people (id, name, type, createdAt, archived, archivedAt) VALUES (?, ?, ?, ?, ?, ?)',
    [person.id, person.name, person.type, person.createdAt, person.archived ? 1 : 0, person.archivedAt || null]
  );
};

export const updatePerson = async (id: string, updates: Partial<Omit<Person, 'id'>>): Promise<void> => {
  const database = await getDatabase();

  const fields: string[] = [];
  const values: (string | number | null)[] = [];

  if (updates.name !== undefined) {
    fields.push('name = ?');
    values.push(updates.name);
  }
  if (updates.type !== undefined) {
    fields.push('type = ?');
    values.push(updates.type);
  }
  if (updates.archived !== undefined) {
    fields.push('archived = ?');
    values.push(updates.archived ? 1 : 0);
  }
  if (updates.archivedAt !== undefined) {
    fields.push('archivedAt = ?');
    values.push(updates.archivedAt || null);
  }

  if (fields.length > 0) {
    values.push(id);
    await database.runAsync(
      `UPDATE people SET ${fields.join(', ')} WHERE id = ?`,
      values
    );
  }
};

export const archivePerson = async (id: string): Promise<void> => {
  const database = await getDatabase();
  const archivedAt = new Date().toISOString();

  await database.runAsync(
    'UPDATE people SET archived = 1, archivedAt = ? WHERE id = ?',
    [archivedAt, id]
  );

  await database.runAsync(
    'UPDATE debts SET archived = 1, archivedAt = ? WHERE personId = ?',
    [archivedAt, id]
  );
};

export const unarchivePerson = async (id: string): Promise<void> => {
  const database = await getDatabase();

  await database.runAsync(
    'UPDATE people SET archived = 0, archivedAt = NULL WHERE id = ?',
    [id]
  );

  await database.runAsync(
    'UPDATE debts SET archived = 0, archivedAt = NULL WHERE personId = ?',
    [id]
  );
};

export const getPersonById = async (id: string): Promise<Person | null> => {
  const database = await getDatabase();

  const row = await database.getFirstAsync<{
    id: string;
    name: string;
    type: string;
    createdAt: string;
    archived: number;
    archivedAt: string | null;
  }>('SELECT * FROM people WHERE id = ?', [id]);

  if (!row) return null;

  return {
    id: row.id,
    name: row.name,
    type: row.type as PersonType,
    createdAt: row.createdAt,
    archived: row.archived === 1,
    archivedAt: row.archivedAt || undefined,
  };
};

// =====================
// DEBTS CRUD
// =====================

export const getAllDebts = async (includeArchived: boolean = false): Promise<Debt[]> => {
  const database = await getDatabase();

  const query = includeArchived
    ? 'SELECT * FROM debts ORDER BY archived ASC, createdAt DESC'
    : 'SELECT * FROM debts WHERE archived = 0 ORDER BY createdAt DESC';

  const rows = await database.getAllAsync<{
    id: string;
    personId: string;
    type: string;
    description: string;
    originalAmount: number;
    currentBalance: number;
    dueDate: string | null;
    createdAt: string;
    archived: number;
    archivedAt: string | null;
  }>(query);

  const debts: Debt[] = [];

  for (const row of rows) {
    const payments = await getPaymentsByDebtId(row.id);
    debts.push({
      id: row.id,
      personId: row.personId,
      type: row.type as DebtType,
      description: row.description,
      originalAmount: row.originalAmount,
      currentBalance: row.currentBalance,
      dueDate: row.dueDate || undefined,
      createdAt: row.createdAt,
      payments,
      archived: row.archived === 1,
      archivedAt: row.archivedAt || undefined,
    });
  }

  return debts;
};

export const getArchivedDebts = async (): Promise<Debt[]> => {
  const database = await getDatabase();

  const rows = await database.getAllAsync<{
    id: string;
    personId: string;
    type: string;
    description: string;
    originalAmount: number;
    currentBalance: number;
    dueDate: string | null;
    createdAt: string;
    archived: number;
    archivedAt: string | null;
  }>('SELECT * FROM debts WHERE archived = 1 ORDER BY archivedAt DESC');

  const debts: Debt[] = [];

  for (const row of rows) {
    const payments = await getPaymentsByDebtId(row.id);
    debts.push({
      id: row.id,
      personId: row.personId,
      type: row.type as DebtType,
      description: row.description,
      originalAmount: row.originalAmount,
      currentBalance: row.currentBalance,
      dueDate: row.dueDate || undefined,
      createdAt: row.createdAt,
      payments,
      archived: true,
      archivedAt: row.archivedAt || undefined,
    });
  }

  return debts;
};

export const getDebtsByPersonId = async (personId: string, includeArchived: boolean = false): Promise<Debt[]> => {
  const database = await getDatabase();

  const query = includeArchived
    ? 'SELECT * FROM debts WHERE personId = ? ORDER BY archived ASC, createdAt ASC'
    : 'SELECT * FROM debts WHERE personId = ? AND archived = 0 ORDER BY createdAt ASC';

  const rows = await database.getAllAsync<{
    id: string;
    personId: string;
    type: string;
    description: string;
    originalAmount: number;
    currentBalance: number;
    dueDate: string | null;
    createdAt: string;
    archived: number;
    archivedAt: string | null;
  }>(query, [personId]);

  const debts: Debt[] = [];

  for (const row of rows) {
    const payments = await getPaymentsByDebtId(row.id);
    debts.push({
      id: row.id,
      personId: row.personId,
      type: row.type as DebtType,
      description: row.description,
      originalAmount: row.originalAmount,
      currentBalance: row.currentBalance,
      dueDate: row.dueDate || undefined,
      createdAt: row.createdAt,
      payments,
      archived: row.archived === 1,
      archivedAt: row.archivedAt || undefined,
    });
  }

  return debts;
};

export const insertDebt = async (debt: Omit<Debt, 'payments'>): Promise<void> => {
  const database = await getDatabase();

  await database.runAsync(
    `INSERT INTO debts (id, personId, type, description, originalAmount, currentBalance, dueDate, createdAt, archived, archivedAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [debt.id, debt.personId, debt.type, debt.description, debt.originalAmount, debt.currentBalance, debt.dueDate || null, debt.createdAt, debt.archived ? 1 : 0, debt.archivedAt || null]
  );
};

export const updateDebtBalance = async (id: string, newBalance: number): Promise<void> => {
  const database = await getDatabase();

  await database.runAsync(
    'UPDATE debts SET currentBalance = ? WHERE id = ?',
    [newBalance, id]
  );
};

export const updateDebtFields = async (id: string, updates: Partial<Omit<Debt, 'id' | 'payments'>>): Promise<void> => {
  const database = await getDatabase();

  const fields: string[] = [];
  const values: (string | number | null)[] = [];

  if (updates.type !== undefined) {
    fields.push('type = ?');
    values.push(updates.type);
  }
  if (updates.personId !== undefined) {
    fields.push('personId = ?');
    values.push(updates.personId);
  }
  if (updates.description !== undefined) {
    fields.push('description = ?');
    values.push(updates.description);
  }
  if (updates.originalAmount !== undefined) {
    fields.push('originalAmount = ?');
    values.push(updates.originalAmount);
  }
  if (updates.currentBalance !== undefined) {
    fields.push('currentBalance = ?');
    values.push(updates.currentBalance);
  }
  if (updates.dueDate !== undefined) {
    fields.push('dueDate = ?');
    values.push(updates.dueDate || null);
  }
  if (updates.archived !== undefined) {
    fields.push('archived = ?');
    values.push(updates.archived ? 1 : 0);
  }
  if (updates.archivedAt !== undefined) {
    fields.push('archivedAt = ?');
    values.push(updates.archivedAt || null);
  }

  if (fields.length > 0) {
    values.push(id);
    await database.runAsync(
      `UPDATE debts SET ${fields.join(', ')} WHERE id = ?`,
      values
    );
  }
};

export const archiveDebt = async (id: string): Promise<void> => {
  const database = await getDatabase();
  const archivedAt = new Date().toISOString();

  await database.runAsync(
    'UPDATE debts SET archived = 1, archivedAt = ? WHERE id = ?',
    [archivedAt, id]
  );
};

export const unarchiveDebt = async (id: string): Promise<void> => {
  const database = await getDatabase();

  await database.runAsync(
    'UPDATE debts SET archived = 0, archivedAt = NULL WHERE id = ?',
    [id]
  );
};

export const getDebtById = async (id: string): Promise<Debt | null> => {
  const database = await getDatabase();

  const row = await database.getFirstAsync<{
    id: string;
    personId: string;
    type: string;
    description: string;
    originalAmount: number;
    currentBalance: number;
    dueDate: string | null;
    createdAt: string;
    archived: number;
    archivedAt: string | null;
  }>('SELECT * FROM debts WHERE id = ?', [id]);

  if (!row) return null;

  const payments = await getPaymentsByDebtId(row.id);

  return {
    id: row.id,
    personId: row.personId,
    type: row.type as DebtType,
    description: row.description,
    originalAmount: row.originalAmount,
    currentBalance: row.currentBalance,
    dueDate: row.dueDate || undefined,
    createdAt: row.createdAt,
    payments,
    archived: row.archived === 1,
    archivedAt: row.archivedAt || undefined,
  };
};

export const getDebtsWithUpcomingDueDate = async (daysAhead: number = 7): Promise<Debt[]> => {
  const database = await getDatabase();
  const today = new Date();
  const futureDate = new Date();
  futureDate.setDate(today.getDate() + daysAhead);

  const rows = await database.getAllAsync<{
    id: string;
    personId: string;
    type: string;
    description: string;
    originalAmount: number;
    currentBalance: number;
    dueDate: string | null;
    createdAt: string;
    archived: number;
    archivedAt: string | null;
  }>(
    `SELECT * FROM debts
     WHERE dueDate IS NOT NULL
     AND dueDate >= ?
     AND dueDate <= ?
     AND currentBalance > 0
     AND archived = 0
     ORDER BY dueDate ASC`,
    [today.toISOString().split('T')[0], futureDate.toISOString().split('T')[0]]
  );

  const debts: Debt[] = [];

  for (const row of rows) {
    const payments = await getPaymentsByDebtId(row.id);
    debts.push({
      id: row.id,
      personId: row.personId,
      type: row.type as DebtType,
      description: row.description,
      originalAmount: row.originalAmount,
      currentBalance: row.currentBalance,
      dueDate: row.dueDate || undefined,
      createdAt: row.createdAt,
      payments,
      archived: row.archived === 1,
      archivedAt: row.archivedAt || undefined,
    });
  }

  return debts;
};

// =====================
// PAYMENTS CRUD
// =====================

export const getPaymentsByDebtId = async (debtId: string): Promise<Payment[]> => {
  const database = await getDatabase();

  const rows = await database.getAllAsync<{
    id: string;
    debtId: string;
    amount: number;
    date: string;
    note: string | null;
  }>('SELECT * FROM payments WHERE debtId = ? ORDER BY date DESC', [debtId]);

  return rows.map(row => ({
    id: row.id,
    debtId: row.debtId,
    amount: row.amount,
    date: row.date,
    note: row.note || undefined,
  }));
};

export const insertPayment = async (payment: Payment): Promise<void> => {
  const database = await getDatabase();

  await database.runAsync(
    'INSERT INTO payments (id, debtId, amount, date, note) VALUES (?, ?, ?, ?, ?)',
    [payment.id, payment.debtId, payment.amount, payment.date, payment.note || null]
  );
};

export const deletePaymentById = async (paymentId: string): Promise<Payment | null> => {
  const database = await getDatabase();

  const payment = await database.getFirstAsync<{
    id: string;
    debtId: string;
    amount: number;
    date: string;
    note: string | null;
  }>('SELECT * FROM payments WHERE id = ?', [paymentId]);

  if (payment) {
    await database.runAsync('DELETE FROM payments WHERE id = ?', [paymentId]);
    return {
      id: payment.id,
      debtId: payment.debtId,
      amount: payment.amount,
      date: payment.date,
      note: payment.note || undefined,
    };
  }

  return null;
};
