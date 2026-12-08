import { useRef, useState } from 'preact/hooks';
import Button from '../../components/ui/Button';
import { CloseIcon } from '../../components/ui/icons';
import { transactions, activeTransactions, deletedTransactions } from '../../store/transactions';
import { exportTransactionsToJson, importTransactionsFromJson } from '../../utils/fileBackup';

interface ExportImportModalProps {
  onClose: () => void;
}

export function ExportImportModal({ onClose }: ExportImportModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [isImporting, setIsImporting] = useState(false);

  const totalCount = transactions.value.length;
  const activeCount = activeTransactions.value.length;
  const deletedCount = deletedTransactions.value.length;

  const handleExport = () => {
    try {
      exportTransactionsToJson();
      setFeedback({
        type: 'success',
        message: `Successfully generated backup with ${totalCount} transaction${totalCount === 1 ? '' : 's'}.`,
      });
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err.message || 'Export failed.',
      });
    }
  };

  const handleFileChange = async (e: Event) => {
    const input = e.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    setIsImporting(true);
    setFeedback(null);

    try {
      const count = await importTransactionsFromJson(file);
      setFeedback({
        type: 'success',
        message: `Merged ${count} transaction${count === 1 ? '' : 's'} into your data.`,
      });
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err.message || 'Failed to read or validate JSON backup file.',
      });
    } finally {
      setIsImporting(false);
      input.value = '';
    }
  };

  return (
    <div
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        class="w-full max-w-md rounded-2xl border border-border bg-surface p-6 text-ink shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div class="flex items-center justify-between">
          <div>
            <h2 class="text-xl font-bold text-ink">Backup & Restore</h2>
            <p class="text-xs text-ink-muted">Transfer data offline via standard JSON files</p>
          </div>
          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            class="cursor-pointer text-ink-muted transition-colors hover:text-ink"
          >
            <CloseIcon class="h-5 w-5" />
          </button>
        </div>

        {/* Data summary pill */}
        <div class="mt-4 rounded-xl border border-border bg-surface-hover/40 p-3 text-xs text-ink-muted">
          <div class="flex justify-between py-0.5">
            <span>Stored in memory:</span>
            <span class="font-medium text-ink">
              {totalCount} total ({activeCount} active, {deletedCount} archived)
            </span>
          </div>
          <div class="flex justify-between py-0.5">
            <span>File format:</span>
            <span class="font-medium text-ink">Standard JSON (.json)</span>
          </div>
        </div>

        {/* Actions */}
        <div class="mt-5 flex flex-col gap-4">
          {/* Export Box */}
          <div class="rounded-xl border border-border/80 bg-surface p-3.5">
            <h3 class="text-sm font-semibold text-ink">Export Data</h3>
            <p class="mt-1 text-xs text-ink-muted">
              Download your transactions to keep a local file copy or move to another device.
            </p>
            <Button
              title="Download JSON File"
              class="mt-3 w-full border-none bg-accent py-2 font-semibold text-accent-ink transition-opacity hover:opacity-90"
              onClick={handleExport}
            />
          </div>

          {/* Import Box */}
          <div class="rounded-xl border border-border/80 bg-surface p-3.5">
            <h3 class="text-sm font-semibold text-ink">Import Data</h3>
            <p class="mt-1 text-xs text-ink-muted">
              Merge entries from a previous JSON backup using automatic timestamp reconciliation.
            </p>
            <Button
              title={isImporting ? 'Validating...' : 'Select JSON File'}
              disabled={isImporting}
              class="mt-3 w-full border-border bg-surface-hover py-2 font-medium text-ink hover:border-ink-muted"
              onClick={() => fileInputRef.current?.click()}
            />
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              class="hidden"
              onChange={handleFileChange}
            />
          </div>
        </div>

        {/* Status Alerts */}
        {feedback && (
          <div
            class={`mt-4 rounded-xl border p-3 text-xs ${
              feedback.type === 'success'
                ? 'border-income/30 bg-income/10 text-income'
                : 'border-expense/30 bg-expense/10 text-expense'
            }`}
          >
            {feedback.type === 'success' ? '✓ ' : '✕ '}
            {feedback.message}
          </div>
        )}

        {/* Footer */}
        <div class="mt-5">
          <Button
            title="Close"
            class="w-full border-border bg-transparent text-ink-muted hover:bg-surface-hover hover:text-ink"
            onClick={onClose}
          />
        </div>
      </div>
    </div>
  );
}
