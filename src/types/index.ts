export type DebtType = 'owe' | 'lent'; // owe = yo debo, lent = me deben
export type PersonType = 'person' | 'company';

export interface Person {
  id: string;
  name: string;
  type: PersonType;
  createdAt: string;
  archived: boolean;
  archivedAt?: string;
}

export interface Payment {
  id: string;
  debtId: string;
  amount: number;
  date: string; // ISO string
  note?: string;
}

export interface Debt {
  id: string;
  personId: string;
  type: DebtType;
  description: string;
  originalAmount: number;
  currentBalance: number;
  dueDate?: string; // ISO string - fecha de vencimiento
  createdAt: string; // ISO string
  payments: Payment[];
  archived: boolean;
  archivedAt?: string;
}

// Para la vista agrupada por persona
export interface PersonWithDebts extends Person {
  debts: Debt[];
  totalOwed: number;      // Lo que yo le debo a esta persona
  totalLent: number;      // Lo que esta persona me debe
  balance: number;        // totalLent - totalOwed (positivo = me deben, negativo = debo)
}

export interface AppData {
  people: Person[];
  debts: Debt[];
}
