import { useState } from 'preact/hooks';
import Button from '../../components/ui/Button';
import { PlusIcon } from '../../components/ui/icons';
import SummaryCard from '../summary/SummaryCard.tsx';
import TransactionList from '../transactions/TransactionList';
import TransactionForm from '../transactions/TransactionForm';
import { activeTransactions } from '../../store/transactions';
import type { Transaction } from '../../store/types';

function Home() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);

  const handleOpenAdd = () => {
    setSelectedTx(null);
    setIsFormOpen(true);
  };

  const handleSelectEdit = (tx: Transaction) => {
    setSelectedTx(tx);
    setIsFormOpen(true);
  };

  const handleClose = () => {
    setIsFormOpen(false);
    setSelectedTx(null);
  };

  return (
    <div class="pb-16 md:pb-0">
      {/* Profit/Loss & Cashflow Summary */}
      <SummaryCard />

      {/* Recent Transactions Header & List */}
      <div class="mb-3 flex items-center justify-between px-1">
        <h2 class="text-sm font-semibold uppercase tracking-wider text-ink-muted">
          Recent Transactions
        </h2>
        <span class="text-xs text-ink-muted">
          {activeTransactions.value.length} recorded
        </span>
      </div>

      <TransactionList
        transactionData={activeTransactions.value}
        onSelect={handleSelectEdit}
      />

      {/* Floating Action Button */}
      <Button
        aria-label="Add transaction"
        class="fixed bottom-20 right-6 flex h-14 w-14 items-center justify-center rounded-full border-none bg-accent p-0 text-accent-ink shadow-lg hover:opacity-90"
        onClick={handleOpenAdd}
      >
        <PlusIcon class="w-6 h-6" />
      </Button>

      {/* Add / Edit Transaction Modal */}
      {isFormOpen && (
        <TransactionForm
          transaction={selectedTx}
          onClose={handleClose}
        />
      )}
    </div>
  );
}

export default Home;
