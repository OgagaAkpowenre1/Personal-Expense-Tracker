import { useState, useMemo } from 'preact/hooks';
import { useLocation } from 'preact-iso';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { PlusIcon } from '../../components/ui/icons';
import TransactionList from '../transactions/TransactionList';
import TransactionForm from '../transactions/TransactionForm';
import { activeTransactions } from '../../store/transactions';
import type { Transaction } from '../../store/types';

interface DayTransactionsScreenProps {
  date?: string;
}

export default function DayTransactionsScreen({ date }: DayTransactionsScreenProps) {
  const { route } = useLocation();
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);

  // Validate or fallback to today
  const targetDate = date || new Date().toISOString().split('T')[0];

  // Filter transactions for this specific date
  const dayTransactions = useMemo(() => {
    return activeTransactions.value.filter((t) => t.date === targetDate);
  }, [targetDate, activeTransactions.value]);

  // Daily totals
  const { income, expense, net } = useMemo(() => {
    let inc = 0;
    let exp = 0;
    for (const t of dayTransactions) {
      if (t.type === 'income') inc += t.amount;
      if (t.type === 'expense') exp += t.amount;
    }
    return { income: inc, expense: exp, net: inc - exp };
  }, [dayTransactions]);

  // Format header date (e.g., "Tuesday, Dec 8, 2026")
  const formattedDate = useMemo(() => {
    const [y, m, d] = targetDate.split('-').map(Number);
    const dateObj = new Date(y, m - 1, d);
    return dateObj.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }, [targetDate]);

  return (
    <div class="flex flex-col gap-4 pb-16 md:pb-0">
      {/* Navigation & Header */}
      <div class="flex items-center gap-3">
        <Button
          title="Back"
          class="border-border bg-surface text-ink hover:bg-surface-hover px-3 py-1.5 text-xs font-semibold"
          onClick={() => route('/calendar')}
        >
          ← Back
        </Button>
        <h2 class="text-base font-bold text-ink sm:text-lg truncate">{formattedDate}</h2>
      </div>

      {/* Day Cashflow Summary Card */}
      <Card class="flex items-center justify-around p-4 sm:p-5">
        <div class="flex flex-col text-center">
          <span class="text-xs text-ink-muted">In</span>
          <span class="text-sm font-bold text-income tabular-nums sm:text-base">
            +${income.toFixed(2)}
          </span>
        </div>

        <div class="h-8 w-px bg-border" />

        <div class="flex flex-col text-center">
          <span class="text-xs text-ink-muted">Out</span>
          <span class="text-sm font-bold text-expense tabular-nums sm:text-base">
            -${expense.toFixed(2)}
          </span>
        </div>

        <div class="h-8 w-px bg-border" />

        <div class="flex flex-col text-center">
          <span class="text-xs text-ink-muted">Net</span>
          <span
            class={`text-sm font-bold tabular-nums sm:text-base ${
              net > 0 ? 'text-income' : net < 0 ? 'text-expense' : 'text-ink'
            }`}
          >
            ${net.toFixed(2)}
          </span>
        </div>
      </Card>

      {/* Transaction List */}
      <div class="flex flex-col gap-2">
        <span class="text-xs font-semibold uppercase tracking-wider text-ink-muted px-1">
          Entries for this day
        </span>
        <TransactionList
          transactionData={dayTransactions}
          onSelect={(tx) => {
            setSelectedTx(tx);
            setIsFormOpen(true);
          }}
        />
      </div>

      {/* Add Transaction Floating Button */}
      <Button
        aria-label="Add transaction for this day"
        class="fixed bottom-20 right-6 flex h-14 w-14 items-center justify-center rounded-full border-none bg-accent p-0 text-accent-ink shadow-lg hover:opacity-90"
        onClick={() => {
          setSelectedTx(null);
          setIsFormOpen(true);
        }}
      >
        <PlusIcon class="w-6 h-6" />
      </Button>

      {/* Form Dialog */}
      {isFormOpen && (
        <TransactionForm
          transaction={
            selectedTx || {
              id: '',
              name: '',
              amount: 0,
              type: 'expense',
              categoryId: null,
              date: targetDate, // Pre-sets the form to this day
              createdAt: 0,
              updatedAt: 0,
              deletedAt: null,
            }
          }
          onClose={() => {
            setIsFormOpen(false);
            setSelectedTx(null);
          }}
        />
      )}
    </div>
  );
}
