import { deletedTransactions, emptyBin } from "../../store/transactions";
import TransactionList from "../transactions/TransactionList";
import { TrashIcon } from "../../components/ui/icons";
import Button from "../../components/ui/Button";

function DeletedScreen() {
  const transactions = deletedTransactions.value;
  const count = transactions.length;
  const isEmpty = count === 0;

  const handleEmptyBin = () => {
    if (isEmpty) return;

    const confirmed = window.confirm(
      `Permanently delete all ${count} item${count === 1 ? "" : "s"}? This cannot be undone.`
    );

    if (confirmed) {
      emptyBin();
    }
  };

  return (
    <div class="flex flex-col gap-4 pb-16 md:pb-0">
      {/* Page Header */}
      <div class="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5 shadow-sm">
        <div class="min-w-0">
          <div class="flex items-center gap-2">
            <h1 class="text-lg font-bold text-ink sm:text-xl">Recycle Bin</h1>
            <span class="rounded-full bg-surface-hover px-2.5 py-0.5 text-xs font-semibold tabular-nums text-ink-muted">
              {count} {count === 1 ? "item" : "items"}
            </span>
          </div>
          <p class="mt-1 text-xs text-ink-muted">
            Restore items to your active transactions, or empty the bin to permanently remove them across your devices.
          </p>
        </div>

        {/* Empty Bin Action */}
        <Button
          disabled={isEmpty}
          aria-label="Empty recycle bin"
          onClick={handleEmptyBin}
          class={`flex items-center justify-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all shrink-0 ${
            isEmpty
              ? "border-border/50 bg-surface-hover/30 text-ink-muted/40 cursor-not-allowed opacity-50"
              : "border-expense/30 bg-expense/10 text-expense hover:bg-expense hover:text-white cursor-pointer active:scale-95"
          }`}
        >
          <TrashIcon class="w-4 h-4" />
          <span>Empty Bin</span>
        </Button>
      </div>

      {/* Deleted Transactions List */}
      <TransactionList transactionData={transactions} variant={true} />
    </div>
  );
}

export default DeletedScreen;
