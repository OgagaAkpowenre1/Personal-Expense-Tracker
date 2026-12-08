import { signal, computed } from '@preact/signals';
import type { Transaction } from './types';

const STORAGE_KEY = 'expense_tracker_transactions';

// 1. Initial load from localStorage
function loadTransactions(): Transaction[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

// 2. The core Signal state
export const transactions = signal<Transaction[]>(loadTransactions());

// Helper to save to localStorage whenever state changes
function persist(updated: Transaction[]) {
  transactions.value = updated;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
}

// 3. Computed lists (auto-update whenever transactions change)
export const activeTransactions = computed(() =>
  transactions.value
    .filter((t) => t.deletedAt === null && !t.isPurged)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
);

export const deletedTransactions = computed(() =>
  transactions.value.filter((t) => t.deletedAt !== null && !t.isPurged)
);

// 4. Data mutation functions
export function addTransaction(data: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'>) {
  const now = Date.now();
  const newTx: Transaction = {
    ...data,
    id: crypto.randomUUID(),
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
  };
  persist([newTx, ...transactions.value]);
}

export function softDeleteTransaction(id: string) {
  const updated = transactions.value.map((t) =>
    t.id === id ? { ...t, deletedAt: Date.now(), updatedAt: Date.now() } : t
  );
  persist(updated);
}

export function restoreTransaction(id: string) {
  const updated = transactions.value.map((t) =>
    t.id === id ? { ...t, deletedAt: null, updatedAt: Date.now() } : t
  );
  persist(updated);
}

export function permanentDeleteTransaction(id: string) {
  const now = Date.now();
  const updated = transactions.value.map((t) =>
    t.id === id ? { ...t, isPurged: true, updatedAt: now } : t
  );
  persist(updated);
}

export function emptyBin() {
  const now = Date.now();
  const updated = transactions.value.map((t) =>
    t.deletedAt !== null ? { ...t, isPurged: true, updatedAt: now } : t
  );
  persist(updated);
}

export function updateTransaction(
  id: string,
  data: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'>
) {
  const now = Date.now();
  const updated = transactions.value.map((t) =>
    t.id === id ? { ...t, ...data, updatedAt: now } : t
  );
  persist(updated);
}

export const totalIncome = computed(() =>
  activeTransactions.value
    .filter((t) => t.type === 'income')
    .reduce((acc, t) => acc + t.amount, 0)
);

export const totalExpense = computed(() =>
  activeTransactions.value
    .filter((t) => t.type === 'expense')
    .reduce((acc, t) => acc + t.amount, 0)
);

export const netBalance = computed(() => totalIncome.value - totalExpense.value);
