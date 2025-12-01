import * as SQLite from 'expo-sqlite';
import { Debt, Payment, DebtType, Person, PersonType } from '../types';

const DATABASE_NAME = 'debts_v2.db';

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
      createdAt TEXT NOT NULL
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

export const getAllPeople = async (): Promise<Person[]> => {
  const database = await getDatabase();

  const rows = await database.getAllAsync<{
    id: string;
    name: string;
    type: string;
    createdAt: string;
  }>('SELECT * FROM people ORDER BY name ASC');

  return rows.map(row => ({
    id: row.id,
    name: row.name,
    type: row.type as PersonType,
    createdAt: row.createdAt,
  }));
};

export const insertPerson = async (person: Person): Promise<void> => {
  const database = await getDatabase();

  await database.runAsync(
    `INSERT INTO people (id, name, type, createdAt) VALUES (?, ?, ?, ?)`,
    [person.id, person.name, person.type, person.createdAt]
  );
};

export const updatePerson = async (id: string, updates: Partial<Omit<Person, 'id'>>): Promise<void> => {
  const database = await getDatabase();

  const fields: string[] = [];
  const values: string[] = [];

  if (updates.name !== undefined) {
    fields.push('name = ?');
    values.push(updates.name);
  }
  if (updates.type !== undefined) {
    fields.push('type = ?');
    values.push(updates.type);
  }

  if (fields.length > 0) {
    values.push(id);
    await database.runAsync(
      `UPDATE people SET ${fields.join(', ')} WHERE id = ?`,
      values
    );
  }
};

export const deletePersonById = async (id: string): Promise<void> => {
  const database = await getDatabase();

  // Eliminar pagos de las deudas de esta persona
  await database.runAsync(
    `DELETE FROM payments WHERE debtId IN (SELECT id FROM debts WHERE personId = ?)`,
    [id]
  );
  // Eliminar deudas de esta persona
  await database.runAsync('DELETE FROM debts WHERE personId = ?', [id]);
  // Eliminar persona
  await database.runAsync('DELETE FROM people WHERE id = ?', [id]);
};

export const getPersonById = async (id: string): Promise<Person | null> => {
  const database = await getDatabase();

  const row = await database.getFirstAsync<{
    id: string;
    name: string;
    type: string;
    createdAt: string;
  }>('SELECT * FROM people WHERE id = ?', [id]);

  if (!row) return null;

  return {
    id: row.id,
    name: row.name,
    type: row.type as PersonType,
    createdAt: row.createdAt,
  };
};

// =====================
// DEBTS CRUD
// =====================

export const getAllDebts = async (): Promise<Debt[]> => {
  const database = await getDatabase();

  const debtsRows = await database.getAllAsync<{
    id: string;
    personId: string;
    type: string;
    description: string;
    originalAmount: number;
    currentBalance: number;
    dueDate: string | null;
    createdAt: string;
  }>('SELECT * FROM debts ORDER BY createdAt DESC');

  const debts: Debt[] = [];

  for (const row of debtsRows) {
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
    });
  }

  return debts;
};

export const getDebtsByPersonId = async (personId: string): Promise<Debt[]> => {
  const database = await getDatabase();

  const debtsRows = await database.getAllAsync<{
    id: string;
    personId: string;
    type: string;
    description: string;
    originalAmount: number;
    currentBalance: number;
    dueDate: string | null;
    createdAt: string;
  }>('SELECT * FROM debts WHERE personId = ? ORDER BY createdAt ASC', [personId]);

  const debts: Debt[] = [];

  for (const row of debtsRows) {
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
    });
  }

  return debts;
};

export const insertDebt = async (debt: Omit<Debt, 'payments'>): Promise<void> => {
  const database = await getDatabase();

  await database.runAsync(
    `INSERT INTO debts (id, personId, type, description, originalAmount, currentBalance, dueDate, createdAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [debt.id, debt.personId, debt.type, debt.description, debt.originalAmount, debt.currentBalance, debt.dueDate || null, debt.createdAt]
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

  if (fields.length > 0) {
    values.push(id);
    await database.runAsync(
      `UPDATE debts SET ${fields.join(', ')} WHERE id = ?`,
      values
    );
  }
};

export const deleteDebtById = async (id: string): Promise<void> => {
  const database = await getDatabase();

  await database.runAsync('DELETE FROM payments WHERE debtId = ?', [id]);
  await database.runAsync('DELETE FROM debts WHERE id = ?', [id]);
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
  };
};

export const getDebtsWithUpcomingDueDate = async (daysAhead: number = 7): Promise<Debt[]> => {
  const database = await getDatabase();
  const today = new Date();
  const futureDate = new Date();
  futureDate.setDate(today.getDate() + daysAhead);

  const debtsRows = await database.getAllAsync<{
    id: string;
    personId: string;
    type: string;
    description: string;
    originalAmount: number;
    currentBalance: number;
    dueDate: string | null;
    createdAt: string;
  }>(
    `SELECT * FROM debts
     WHERE dueDate IS NOT NULL
     AND dueDate >= ?
     AND dueDate <= ?
     AND currentBalance > 0
     ORDER BY dueDate ASC`,
    [today.toISOString().split('T')[0], futureDate.toISOString().split('T')[0]]
  );

  const debts: Debt[] = [];

  for (const row of debtsRows) {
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
    `INSERT INTO payments (id, debtId, amount, date, note)
     VALUES (?, ?, ?, ?, ?)`,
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
