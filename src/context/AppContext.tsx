import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import * as Crypto from 'expo-crypto';
import { Debt, Payment, DebtType, Person, PersonType, PersonWithDebts } from '../types';

const generateUUID = (): string => {
  return Crypto.randomUUID();
};
import {
  getAllPeople,
  getArchivedPeople,
  insertPerson,
  updatePerson as updatePersonDb,
  archivePerson as archivePersonDb,
  unarchivePerson as unarchivePersonDb,
  getPersonById as getPersonByIdDb,
  getAllDebts,
  getArchivedDebts,
  getDebtsByPersonId,
  insertDebt,
  updateDebtFields,
  updateDebtBalance,
  archiveDebt as archiveDebtDb,
  unarchiveDebt as unarchiveDebtDb,
  getDebtById as getDebtByIdDb,
  insertPayment,
  deletePaymentById,
  getDebtsWithUpcomingDueDate,
} from '../storage/database';

interface AppContextType {
  // Estado
  people: Person[];
  debts: Debt[];
  archivedPeople: Person[];
  archivedDebts: Debt[];
  loading: boolean;

  // Personas
  addPerson: (name: string, type: PersonType) => Promise<Person>;
  updatePerson: (id: string, updates: Partial<Omit<Person, 'id'>>) => Promise<void>;
  archivePerson: (id: string) => Promise<void>;
  unarchivePerson: (id: string) => Promise<void>;
  getPersonById: (id: string) => Person | undefined;
  getPeopleWithDebts: () => PersonWithDebts[];

  // Deudas
  addDebt: (personId: string, type: DebtType, description: string, amount: number, dueDate?: string) => Promise<void>;
  updateDebt: (id: string, updates: Partial<Omit<Debt, 'id' | 'payments'>>) => Promise<void>;
  archiveDebt: (id: string) => Promise<void>;
  unarchiveDebt: (id: string) => Promise<void>;
  getDebtById: (id: string) => Debt | undefined;
  getDebtsByPerson: (personId: string) => Debt[];

  // Pagos
  addPayment: (debtId: string, amount: number, note?: string) => Promise<{ newBalance: number }>;
  addBulkPayment: (personId: string, type: DebtType, totalAmount: number, note?: string) => Promise<void>;
  deletePayment: (debtId: string, paymentId: string) => Promise<void>;

  // Totales
  getTotalOwed: () => number;
  getTotalLent: () => number;
  getUpcomingDueDates: () => Promise<Debt[]>;

  // Utilidades
  refreshData: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

interface AppProviderProps {
  children: ReactNode;
}

export const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
  const [people, setPeople] = useState<Person[]>([]);
  const [debts, setDebts] = useState<Debt[]>([]);
  const [archivedPeople, setArchivedPeople] = useState<Person[]>([]);
  const [archivedDebts, setArchivedDebts] = useState<Debt[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshData = useCallback(async () => {
    const [loadedPeople, loadedDebts, loadedArchivedPeople, loadedArchivedDebts] = await Promise.all([
      getAllPeople(),
      getAllDebts(),
      getArchivedPeople(),
      getArchivedDebts(),
    ]);
    setPeople(loadedPeople);
    setDebts(loadedDebts);
    setArchivedPeople(loadedArchivedPeople);
    setArchivedDebts(loadedArchivedDebts);

  }, []);

  useEffect(() => {
    const initializeData = async () => {
      await refreshData();
      setLoading(false);
    };
    initializeData();
  }, [refreshData]);

  // =====================
  // PERSONAS
  // =====================

  const addPerson = async (name: string, type: PersonType): Promise<Person> => {
    const newPerson: Person = {
      id: generateUUID(),
      name,
      type,
      createdAt: new Date().toISOString(),
      archived: false,
    };

    try {
      await insertPerson(newPerson);
      await refreshData();
      return newPerson;
    } catch (error) {
      console.error('Error adding person:', error);
      throw error;
    }
  };

  const updatePerson = async (id: string, updates: Partial<Omit<Person, 'id'>>) => {
    await updatePersonDb(id, updates);
    await refreshData();
  };

  const archivePerson = async (id: string) => {
    await archivePersonDb(id);
    await refreshData();
  };

  const unarchivePerson = async (id: string) => {
    await unarchivePersonDb(id);
    await refreshData();
  };

  const getPersonById = (id: string) => {
    return people.find(p => p.id === id) || archivedPeople.find(p => p.id === id);
  };

  const getPeopleWithDebts = (): PersonWithDebts[] => {
    return people.map(person => {
      const personDebts = debts.filter(d => d.personId === person.id);
      const totalOwed = personDebts
        .filter(d => d.type === 'owe')
        .reduce((sum, d) => sum + d.currentBalance, 0);
      const totalLent = personDebts
        .filter(d => d.type === 'lent')
        .reduce((sum, d) => sum + d.currentBalance, 0);

      return {
        ...person,
        debts: personDebts,
        totalOwed,
        totalLent,
        balance: totalLent - totalOwed,
      };
    }).sort((a, b) => {
      // Ordenar por balance absoluto (mayor actividad primero)
      const absA = Math.abs(a.balance);
      const absB = Math.abs(b.balance);
      if (absA !== absB) return absB - absA;
      return a.name.localeCompare(b.name);
    });
  };

  // =====================
  // DEUDAS
  // =====================

  const addDebt = async (personId: string, type: DebtType, description: string, amount: number, dueDate?: string) => {
    const newDebt: Omit<Debt, 'payments'> = {
      id: generateUUID(),
      personId,
      type,
      description,
      originalAmount: amount,
      currentBalance: amount,
      dueDate,
      createdAt: new Date().toISOString(),
      archived: false,
    };

    await insertDebt(newDebt);
    await refreshData();
  };

  const updateDebt = async (id: string, updates: Partial<Omit<Debt, 'id' | 'payments'>>) => {
    await updateDebtFields(id, updates);
    await refreshData();
  };

  const archiveDebt = async (id: string) => {
    await archiveDebtDb(id);
    await refreshData();
  };

  const unarchiveDebt = async (id: string) => {
    await unarchiveDebtDb(id);
    await refreshData();
  };

  const getDebtById = (id: string) => {
    return debts.find(d => d.id === id) || archivedDebts.find(d => d.id === id);
  };

  const getDebtsByPerson = (personId: string) => {
    return debts.filter(d => d.personId === personId);
  };

  // =====================
  // PAGOS
  // =====================

  const addPayment = async (debtId: string, amount: number, note?: string): Promise<{ newBalance: number }> => {
    const debt = debts.find(d => d.id === debtId);
    if (!debt) return { newBalance: -1 };

    const payment: Payment = {
      id: generateUUID(),
      debtId,
      amount,
      date: new Date().toISOString(),
      note,
    };

    const newBalance = Math.max(0, debt.currentBalance - amount);

    await insertPayment(payment);
    await updateDebtBalance(debtId, newBalance);
    await refreshData();

    return { newBalance };
  };

  // Pago en bulk - distribuye automaticamente a deudas mas antiguas
  const addBulkPayment = async (personId: string, type: DebtType, totalAmount: number, note?: string) => {
    // Obtener deudas de esta persona del tipo especificado, ordenadas por fecha (mas antiguas primero)
    const personDebts = debts
      .filter(d => d.personId === personId && d.type === type && d.currentBalance > 0)
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

    let remainingAmount = totalAmount;

    for (const debt of personDebts) {
      if (remainingAmount <= 0) break;

      const paymentAmount = Math.min(remainingAmount, debt.currentBalance);

      const payment: Payment = {
        id: generateUUID(),
        debtId: debt.id,
        amount: paymentAmount,
        date: new Date().toISOString(),
        note: note || `Pago distribuido`,
      };

      const newBalance = debt.currentBalance - paymentAmount;

      await insertPayment(payment);
      await updateDebtBalance(debt.id, newBalance);

      remainingAmount -= paymentAmount;
    }

    await refreshData();
  };

  const deletePayment = async (debtId: string, paymentId: string) => {
    const deletedPayment = await deletePaymentById(paymentId);

    if (deletedPayment) {
      const debt = debts.find(d => d.id === debtId);
      if (debt) {
        const newBalance = debt.currentBalance + deletedPayment.amount;
        await updateDebtBalance(debtId, newBalance);
      }
    }

    await refreshData();
  };

  // =====================
  // TOTALES
  // =====================

  const getTotalOwed = () => {
    return debts
      .filter(d => d.type === 'owe')
      .reduce((sum, d) => sum + d.currentBalance, 0);
  };

  const getTotalLent = () => {
    return debts
      .filter(d => d.type === 'lent')
      .reduce((sum, d) => sum + d.currentBalance, 0);
  };

  const getUpcomingDueDates = async () => {
    return await getDebtsWithUpcomingDueDate(30);
  };

  return (
    <AppContext.Provider
      value={{
        people,
        debts,
        archivedPeople,
        archivedDebts,
        loading,
        addPerson,
        updatePerson,
        archivePerson,
        unarchivePerson,
        getPersonById,
        getPeopleWithDebts,
        addDebt,
        updateDebt,
        archiveDebt,
        unarchiveDebt,
        getDebtById,
        getDebtsByPerson,
        addPayment,
        addBulkPayment,
        deletePayment,
        getTotalOwed,
        getTotalLent,
        getUpcomingDueDates,
        refreshData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};
