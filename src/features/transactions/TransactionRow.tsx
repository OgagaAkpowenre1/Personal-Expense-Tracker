import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import { TrashIcon, UndoIcon } from "../../components/ui/icons";
import { 
  restoreTransaction, 
  softDeleteTransaction, 
  permanentDeleteTransaction 
} from "../../store/transactions";
import type { Transaction } from "../../store/types";

interface TransactionRowProps {
  transaction: Transaction;
  variant?: boolean;
  onSelect?: (transaction: Transaction) => void;
}

function TransactionRow({ transaction, variant = false, onSelect }: TransactionRowProps) {
  return (
    <div
      class="w-full cursor-pointer px-4 py-3 text-left hover:bg-surface-hover transition-colors flex gap-3 justify-between items-center"
      onClick={() => onSelect?.(transaction)}
    >
      {/* Left side: Category badge & Name / Date */}
      <div class="flex items-center gap-3 min-w-0">
        {/* shrink-0 and whitespace-nowrap prevent flex compression */}
        <Badge
          class="shrink-0 text-xs whitespace-nowrap"
          text={transaction.type}
        />
        <div class="flex flex-col min-w-0">
          <span class="font-medium text-ink truncate text-sm">{transaction.name}</span>
          <span class="text-ink-muted text-xs">{transaction.date}</span>
        </div>
      </div>

      {/* Right side: Amount & Context Actions */}
      <div class="flex items-center gap-2 shrink-0">
        <span
          class={`font-semibold tabular-nums text-sm sm:text-base ${
            transaction.type === 'income' ? 'text-income' : 'text-expense'
          }`}
        >
          {transaction.type === 'income' ? '+' : '-'}${transaction.amount.toFixed(2)}
        </span>

        {variant ? (
          <>
            <Button
              title="Restore"
              aria-label="Restore transaction"
              class="border-transparent p-1.5 text-accent hover:bg-surface-hover rounded-lg"
              onClick={(e) => {
                e.stopPropagation();
                restoreTransaction(transaction.id);
              }}
            >
              <UndoIcon class="w-4 h-4" />
            </Button>

            <Button
              aria-label="Permanently delete transaction"
              class="border-transparent p-1.5 text-ink-muted hover:text-expense hover:bg-surface-hover rounded-lg"
              onClick={(e) => {
                e.stopPropagation();
                permanentDeleteTransaction(transaction.id);
              }}
            >
              <TrashIcon class="w-4 h-4" />
            </Button>
          </>
        ) : (
          <Button
            aria-label="Delete transaction"
            class="border-transparent p-1.5 text-ink-muted hover:text-expense hover:bg-surface-hover rounded-lg"
            onClick={(e) => {
              e.stopPropagation();
              softDeleteTransaction(transaction.id);
            }}
          >
            <TrashIcon class="w-4 h-4" />
          </Button>
        )}
      </div>
    </div>
  );
}

export default TransactionRow;
