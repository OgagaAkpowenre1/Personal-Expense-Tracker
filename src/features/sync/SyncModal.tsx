import { useEffect, useState } from 'preact/hooks';
import Button from '../../components/ui/Button';
import {
  initGoogleAuth,
  requestDriveLogin,
  performFullSync,
  type SyncStats,
} from '../../store/storage.ts';

interface SyncModalProps {
  onClose: () => void;
}

export function SyncModal({ onClose }: SyncModalProps) {
  const [status, setStatus] = useState<'idle' | 'syncing' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [syncStats, setSyncStats] = useState<SyncStats | null>(null);

  // Retrieve previous sync timestamp
  const rawLastSync = localStorage.getItem('last_drive_sync');
  const formattedLastSync = rawLastSync
    ? new Date(rawLastSync).toLocaleString()
    : 'Never';

useEffect(() => {
  initGoogleAuth(async (token) => {
    // 1. Guard against null token
    if (!token) {
      setErrorMessage('Failed to retrieve access token from Google.');
      setStatus('error');
      return;
    }

    try {
      setStatus('syncing');
      const stats = await performFullSync(token); // Now guaranteed to be 'string'
      setSyncStats(stats);
      setStatus('success');
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || 'Sync failed');
      setStatus('error');
    }
  });
}, []);


  return (
    <div
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        class="w-full max-w-md rounded-2xl border border-border bg-surface p-6 text-ink shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div class="flex items-center justify-between">
          <h2 class="text-xl font-bold text-ink">Cloud Synchronization</h2>
          <span class="rounded-full bg-surface-hover px-2.5 py-1 text-xs text-ink-muted">
            Google Drive
          </span>
        </div>

        <p class="mt-2 text-sm text-ink-muted">
          Merges local and cloud transactions using timestamp reconciliation. Edits and soft deletes are preserved across devices.
        </p>

        {/* Sync Status Card */}
        <div class="mt-4 rounded-xl border border-border bg-surface-hover/30 p-3.5 text-xs text-ink-muted">
          <div class="flex justify-between py-1">
            <span>Last Synced:</span>
            <span class="font-medium text-ink">{formattedLastSync}</span>
          </div>
          <div class="flex justify-between py-1">
            <span>Sync Mode:</span>
            <span class="font-medium text-ink">Two-way (Merge)</span>
          </div>
        </div>

        {/* Dynamic Action & Feedback */}
        <div class="mt-6 flex flex-col gap-3">
          {status === 'idle' && (
            <Button
              title="Sync Now"
              class="w-full border-none bg-accent py-2.5 font-semibold text-accent-ink"
              onClick={() => requestDriveLogin()}
            />
          )}

          {status === 'syncing' && (
            <div class="flex items-center justify-center gap-2 py-3 text-sm font-medium text-ink">
              <span class="animate-spin text-accent">⏳</span>
              Reconciling changes with Google Drive...
            </div>
          )}

          {status === 'success' && syncStats && (
            <div class="rounded-xl border border-income/30 bg-income/10 p-4 text-xs">
              <p class="font-bold text-income">✓ Sync complete</p>
              <ul class="mt-2 space-y-1 text-ink">
                <li>• <strong>{syncStats.total}</strong> total active & archived transactions</li>
                <li>• <strong>{syncStats.newFromRemote}</strong> new entries imported from Drive</li>
                <li>• <strong>{syncStats.updatedFromRemote}</strong> entries updated with newer cloud edits</li>
              </ul>
            </div>
          )}

          {status === 'error' && (
            <div class="rounded-xl border border-expense/30 bg-expense/10 p-3 text-xs text-expense">
              {errorMessage || 'Failed to sync with Google Drive.'}
            </div>
          )}

          {status !== 'syncing' && (
            <Button
              title="Close"
              class="w-full border-border bg-transparent text-ink-muted hover:bg-surface-hover hover:text-ink"
              onClick={onClose}
            />
          )}
        </div>
      </div>
    </div>
  );
}
