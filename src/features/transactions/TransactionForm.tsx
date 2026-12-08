import { useState } from 'preact/hooks';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { CloseIcon } from '../../components/ui/icons';
import { addTransaction, updateTransaction } from '../../store/transactions';
import type { Category, Transaction } from '../../store/types';

export const initialCategories: Category[] = [
  { id: 'cat_food', name: 'Food & Dining', createdAt: 0, updatedAt: 0, deletedAt: null },
  { id: 'cat_groceries', name: 'Groceries', createdAt: 0, updatedAt: 0, deletedAt: null },
  { id: 'cat_bills', name: 'Bills & Utilities', createdAt: 0, updatedAt: 0, deletedAt: null },
  { id: 'cat_salary', name: 'Salary', createdAt: 0, updatedAt: 0, deletedAt: null },
  { id: 'cat_transport', name: 'Transport', createdAt: 0, updatedAt: 0, deletedAt: null },
];

interface TransactionFormProps {
  onClose: () => void;
  transaction?: Transaction | null;
  categories?: Category[];
}

function TransactionForm({
  onClose,
  transaction = null,
  categories = initialCategories,
}: TransactionFormProps) {
  const isEditing = transaction !== null;
  const getToday = () => new Date().toISOString().split('T')[0];

  // Initialize with existing transaction values if editing, or defaults if creating
  const [type, setType] = useState<'expense' | 'income'>(transaction?.type ?? 'expense');
  const [name, setName] = useState(transaction?.name ?? '');
  const [amount, setAmount] = useState(transaction ? String(transaction.amount) : '');
  const [categoryId, setCategoryId] = useState(transaction?.categoryId ?? '');
  const [date, setDate] = useState(transaction?.date ?? getToday());
  const [note, setNote] = useState(transaction?.note ?? '');

  const handleSubmit = (e: Event) => {
    e.preventDefault();
    const parsedAmount = parseFloat(amount);
    if (!name.trim() || isNaN(parsedAmount) || parsedAmount <= 0) return;

    const payload = {
      name: name.trim(),
      amount: parsedAmount,
      type,
      categoryId: categoryId || null,
      date,
      note,
    };

    if (isEditing) {
      updateTransaction(transaction.id, payload);
    } else {
      addTransaction(payload);
    }

    onClose();
  };

  return (
    <div
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <Card
        class="w-full max-w-md border-border bg-surface p-6 shadow-2xl"
        onClick={(e: MouseEvent) => e.stopPropagation()}
      >
        <form onSubmit={handleSubmit} class="flex flex-col gap-4">
          <div class="flex items-center justify-between">
            <h2 class="text-lg font-bold text-ink">
              {isEditing ? 'Edit Transaction' : 'New Transaction'}
            </h2>
            <button
              type="button"
              aria-label="Close"
              onClick={onClose}
              class="cursor-pointer text-ink-muted hover:text-ink transition-colors"
            >
              <CloseIcon class="w-5 h-5" />
            </button>
          </div>

          {/* Type Toggle: Expense vs Income */}
          <div class="grid grid-cols-2 gap-2 rounded-xl border border-border p-1 bg-surface-hover/50">
            <button
              type="button"
              onClick={() => setType('expense')}
              class={`rounded-lg py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
                type === 'expense'
                  ? 'bg-expense text-white'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              Expense
            </button>
            <button
              type="button"
              onClick={() => setType('income')}
              class={`rounded-lg py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
                type === 'income'
                  ? 'bg-income text-white'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              Income
            </button>
          </div>

          <Input
            label="Title"
            type="text"
            placeholder="e.g. Weekly Groceries"
            value={name}
            onInput={(e) => setName((e.target as HTMLInputElement).value)}
            required
          />

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Amount"
              type="number"
              step="0.01"
              min="0.01"
              placeholder="0.00"
              value={amount}
              onInput={(e) => setAmount((e.target as HTMLInputElement).value)}
              required
            />

            <div class="flex flex-col gap-1.5">
              <label
                htmlFor="category-select"
                class="text-xs font-semibold uppercase tracking-wider text-ink-muted"
              >
                Category
              </label>
              <select
                id="category-select"
                value={categoryId}
                onChange={(e) => setCategoryId((e.target as HTMLSelectElement).value)}
                class="w-full rounded-xl border border-border bg-surface px-3 py-2.5 text-sm text-ink transition-colors focus:border-accent focus:outline-none"
              >
                <option value="">None</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <Input
            label="Date"
            type="date"
            value={date}
            onInput={(e) => setDate((e.target as HTMLInputElement).value)}
            required
          />

           {/* Note Input */}
          <Input
            label="Note (Optional)"
            type="text"
            placeholder="e.g. Split with Alex, Monthly subscription"
            value={note}
            onInput={(e) => setNote((e.target as HTMLInputElement).value)}
          />

          <Button
            type="submit"
            title={isEditing ? 'Save Changes' : 'Add Transaction'}
            class="mt-2 w-full border-none bg-accent text-accent-ink py-2.5 font-semibold"
          />
        </form>
      </Card>
    </div>
  );
}

export default TransactionForm;
