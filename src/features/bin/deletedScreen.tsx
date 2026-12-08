import { deletedTransactions } from "../../store/transactions";
import TransactionList from "../transactions/TransactionList";

function DeletedScreen(){
	return (
		<TransactionList transactionData={deletedTransactions.value} variant={true} />
	)
}

export default DeletedScreen;