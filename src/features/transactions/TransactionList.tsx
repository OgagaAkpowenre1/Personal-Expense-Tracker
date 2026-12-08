import Card from "../../components/ui/Card";
import type { Transaction } from "../../store/types";
import TransactionRow from "./TransactionRow";



interface TransactionListProps {
	transactionData: Transaction[];
	variant?: boolean;
	onSelect?: (transaction: Transaction) => void;
}

function TransactionList({ transactionData, variant = false, onSelect }: TransactionListProps) {

	if (transactionData.length === 0) {
		return (
			<Card class="p-6 text-center text-ink-muted">
				{variant ? "Trash is empty." : "No transactions found."}
			</Card>
		);
	}

	return (
		<Card class="p-0 overflow-hidden divide-y divide-border">
			{transactionData.map((transaction) => (
				<TransactionRow 
					key={transaction.id} 
					transaction={transaction} 
					variant={variant} 
					onSelect={onSelect}
				/>
			))}
		</Card>
	);
}

export default TransactionList;