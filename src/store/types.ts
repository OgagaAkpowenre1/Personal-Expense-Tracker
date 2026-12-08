export interface Transaction {
  id: string;
  name: string;
  amount: number;
  type: 'income' | 'expense';
  categoryId: string | null;
  date: string;
  note?: string;
  createdAt: number;
  updatedAt: number;
  deletedAt: number | null;
  isPurged?: boolean; // Tombstone marker for permanent deletion
}


export interface Category {
	id: string;
	name: string;
	createdAt: number;
	updatedAt: number;
	deletedAt: number | null;
}