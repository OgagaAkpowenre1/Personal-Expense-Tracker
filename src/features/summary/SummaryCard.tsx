import Card from '../../components/ui/Card';
import {
  totalIncome,
  totalExpense,
  netBalance,
} from '../../store/transactions';

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);

export default function SummaryCard() {
  const income = totalIncome.value;
  const expense = totalExpense.value;
  const net = netBalance.value;
  const totalFlow = income + expense;

  // Donut geometry (radius = 36 -> circumference ≈ 226.195)
  const radius = 36;
  const circumference = 2 * Math.PI * radius;

  // Compute stroke offsets based on cash flow proportion
  const expenseRatio = totalFlow > 0 ? expense / totalFlow : 0;
  const expenseStrokeLength = expenseRatio * circumference;

  return (
    <Card class="mb-6 flex flex-col justify-between gap-6 p-6 sm:flex-row sm:items-center relative overflow-hidden border border-border bg-gradient-to-br from-surface via-surface to-surface-hover/50 p-6">
      {/* Left: Net balance and breakdowns */}
      <div class="flex flex-col gap-3 min-w-0">
        <div>
          <span class="text-xs font-semibold uppercase tracking-wider text-ink-muted">
            Net Balance
          </span>
          <div
            class={`text-3xl font-extrabold tracking-tight tabular-nums sm:text-4xl ${
              net > 0
                ? 'text-income'
                : net < 0
                ? 'text-expense'
                : 'text-ink'
            }`}
          >
            {formatCurrency(net)}
          </div>
        </div>

        {/* Income & Expense Split */}
        <div class="flex items-center gap-6 pt-1">
          <div class="flex flex-col">
            <span class="text-xs font-medium text-ink-muted flex items-center gap-1.5">
              <span class="h-2 w-2 rounded-full bg-income shrink-0" />
              Total In
            </span>
            <span class="text-sm font-semibold tabular-nums text-income">
              +{formatCurrency(income)}
            </span>
          </div>

          <div class="h-8 w-px bg-border shrink-0" />

          <div class="flex flex-col">
            <span class="text-xs font-medium text-ink-muted flex items-center gap-1.5">
              <span class="h-2 w-2 rounded-full bg-expense shrink-0" />
              Total Out
            </span>
            <span class="text-sm font-semibold tabular-nums text-expense">
              -{formatCurrency(expense)}
            </span>
          </div>
        </div>
      </div>

      {/* Right: Circular Chart */}
      <div class="flex items-center justify-center sm:justify-end shrink-0">
        <div class="relative flex h-28 w-28 items-center justify-center">
          <svg class="h-full w-full -rotate-90 transform" viewBox="0 0 96 96">
            {totalFlow === 0 ? (
              /* Empty state ring */
              <circle
                cx="48"
                cy="48"
                r={radius}
                fill="none"
                stroke="currentColor"
                stroke-width="8"
                class="text-border"
              />
            ) : (
              <>
                {/* Base circle: Income (Green) */}
                <circle
                  cx="48"
                  cy="48"
                  r={radius}
                  fill="none"
                  stroke="currentColor"
                  stroke-width="8"
                  class="text-income transition-all duration-500"
                />

                {/* Segment: Expense (Red) */}
                <circle
                  cx="48"
                  cy="48"
                  r={radius}
                  fill="none"
                  stroke="currentColor"
                  stroke-width="8"
                  stroke-dasharray={`${expenseStrokeLength} ${circumference}`}
                  stroke-dashoffset="0"
                  class="text-expense transition-all duration-500"
                />
              </>
            )}
          </svg>

          {/* Center ratio label */}
          <div class="absolute flex flex-col items-center justify-center text-center">
            {totalFlow === 0 ? (
              <span class="text-xs text-ink-muted">No data</span>
            ) : (
              <>
                <span class="text-xs font-bold text-ink">
                  {Math.round((1 - expenseRatio) * 100)}%
                </span>
                <span class="text-[10px] text-ink-muted uppercase tracking-tight">
                  Saved
                </span>
              </>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}
