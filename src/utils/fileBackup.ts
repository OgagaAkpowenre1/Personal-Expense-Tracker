import { transactions } from '../store/transactions';
import { mergeTransactions } from '../store/storage'; // Adjust path if located in transactions.ts
import type { Transaction } from '../store/types';

/** Generates and downloads a .json backup file */
export function exportTransactionsToJson(data: Transaction[] = transactions.value) {
  const jsonString = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonString], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  const a = document.createElement('a');
  const dateStr = new Date().toISOString().split('T')[0];
  a.href = url;
  a.download = `expense-backup-${dateStr}.json`;

  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/** Parses, validates, and merges an uploaded .json file into state */
export async function importTransactionsFromJson(file: File): Promise<number> {
  const text = await file.text();
  let parsed: unknown;

  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error('Invalid JSON format.');
  }

  if (!Array.isArray(parsed)) {
    throw new Error('File structure is invalid: expected an array of transactions.');
  }

  // Schema sanity check
  const isValid = parsed.every(
    (item) =>
      typeof item === 'object' &&
      item !== null &&
      typeof item.id === 'string' &&
      typeof item.name === 'string' &&
      typeof item.amount === 'number' &&
      typeof item.type === 'string'
  );

  if (!isValid) {
    throw new Error('File contains corrupted or unrecognized transaction items.');
  }

  const incomingTransactions = parsed as Transaction[];

  // Merge with existing state via last-write-wins
  const merged = mergeTransactions(transactions.value, incomingTransactions);

  // Update signal and localStorage
  transactions.value = merged;
  localStorage.setItem('expense_tracker_transactions', JSON.stringify(merged));

  return incomingTransactions.length;
}
