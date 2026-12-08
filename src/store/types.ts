export interface Transaction {
	id: string;
	name: string;
	amount: number;
	type: "income" | "expense";
	categoryId: string | null;
	date: string;
	note: string;

	createdAt: number;
	updatedAt: number;
	deletedAt: number | null;
}

export interface Category {
	id: string;
	name: string;
	createdAt: number;
	updatedAt: number;
	deletedAt: number | null;
}