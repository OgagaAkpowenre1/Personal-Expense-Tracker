import { useState, useMemo } from 'preact/hooks';
import { useLocation } from 'preact-iso';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { activeTransactions } from '../../store/transactions';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function CalendarScreen() {
  const { route } = useLocation();

  // Selected viewing month/year state
  const [viewDate, setViewDate] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  // Navigation handlers
  const handlePrevMonth = () => {
    setViewDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setViewDate(new Date(year, month + 1, 1));
  };

  const handleToday = () => {
    const now = new Date();
    setViewDate(new Date(now.getFullYear(), now.getMonth(), 1));
  };

  // Calendar calculations
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfWeek = new Date(year, month, 1).getDay(); // 0 = Sunday

  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);

  // Map transactions to date keys ("YYYY-MM-DD") for instant O(1) indicators
  const activityMap = useMemo(() => {
    const map = new Map<string, { hasIncome: boolean; hasExpense: boolean }>();

    for (const t of activeTransactions.value) {
      const existing = map.get(t.date) || { hasIncome: false, hasExpense: false };
      if (t.type === 'income') existing.hasIncome = true;
      if (t.type === 'expense') existing.hasExpense = true;
      map.set(t.date, existing);
    }

    return map;
  }, [activeTransactions.value]);

  const monthLabel = viewDate.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  return (
    <div class="flex flex-col gap-4 pb-16 md:pb-0">
      {/* Header & Controls */}
      <Card class="flex items-center justify-between p-4 sm:p-5">
        <h2 class="text-lg font-bold text-ink sm:text-xl">{monthLabel}</h2>

        <div class="flex items-center gap-1.5">
          <Button
            title="Today"
            class="border-border bg-surface-hover px-2.5 py-1 text-xs font-semibold text-ink hover:border-ink-muted"
            onClick={handleToday}
          />
          <Button
            aria-label="Previous month"
            class="border-border bg-surface-hover p-1.5 text-ink hover:border-ink-muted"
            onClick={handlePrevMonth}
          >
            ‹
          </Button>
          <Button
            aria-label="Next month"
            class="border-border bg-surface-hover p-1.5 text-ink hover:border-ink-muted"
            onClick={handleNextMonth}
          >
            ›
          </Button>
        </div>
      </Card>

      {/* Calendar Grid */}
      <Card class="p-3 sm:p-5">
        {/* Weekday Labels */}
        <div class="grid grid-cols-7 mb-2 text-center">
          {WEEKDAYS.map((day) => (
            <span key={day} class="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              {day}
            </span>
          ))}
        </div>

        {/* Days Matrix */}
        <div class="grid grid-cols-7 gap-1 sm:gap-2">
          {/* Empty cells for leading offset */}
          {Array.from({ length: firstDayOfWeek }).map((_, index) => (
            <div key={`empty-${index}`} class="aspect-square" />
          ))}

          {/* Actual day cells */}
          {Array.from({ length: daysInMonth }).map((_, index) => {
            const dayNum = index + 1;
            const paddedMonth = String(month + 1).padStart(2, '0');
            const paddedDay = String(dayNum).padStart(2, '0');
            const dateKey = `${year}-${paddedMonth}-${paddedDay}`;

            const isToday = dateKey === todayStr;
            const activity = activityMap.get(dateKey);

            return (
              <button
                key={dateKey}
                type="button"
                onClick={() => route(`/calendar/${dateKey}`)}
                class={`group relative flex aspect-square flex-col items-center justify-between rounded-xl border p-1.5 transition-all cursor-pointer ${
                  isToday
                    ? 'border-accent bg-accent/10 font-bold text-accent'
                    : 'border-border/60 bg-surface hover:border-accent/60 hover:bg-surface-hover text-ink'
                }`}
              >
                <span class="text-xs sm:text-sm">{dayNum}</span>

                {/* Status Indicator Dots */}
                <div class="flex items-center gap-1 h-2">
                  {activity?.hasIncome && (
                    <span class="h-1.5 w-1.5 rounded-full bg-income" title="Income recorded" />
                  )}
                  {activity?.hasExpense && (
                    <span class="h-1.5 w-1.5 rounded-full bg-expense" title="Expense recorded" />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
