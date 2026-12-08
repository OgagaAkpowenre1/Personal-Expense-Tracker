import { useState, useRef } from 'preact/hooks';
import { useLocation } from 'preact-iso';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { TrashIcon } from '../../components/ui/icons';
import {
  applyTheme,
  type ThemeMode,
  type ThemePalette,
} from '../../store/theme';
import {
  exportTransactionsToJson,
  importTransactionsFromJson,
} from '../../utils/fileBackup';
import { transactions, deletedTransactions } from '../../store/transactions';

const PALETTES: { id: ThemePalette; label: string; colors: [string, string, string] }[] = [
  { id: 'default', label: 'Default (Blue / Emerald)', colors: ['#3b82f6', '#10b981', '#ef4444'] },
  { id: 'forest', label: 'Forest Earth', colors: ['#386641', '#6a994e', '#bc4749'] },
  { id: 'sunset', label: 'Sunset Pop', colors: ['#e76f51', '#2a9d8f', '#d62828'] },
];

export default function SettingsScreen() {
  const { route } = useLocation();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Initialize state from existing localStorage or document datasets
  const [mode, setMode] = useState<ThemeMode>(
    (localStorage.getItem('theme-mode') as ThemeMode) || 'dark'
  );
  const [palette, setPalette] = useState<ThemePalette>(
    (localStorage.getItem('theme-palette') as ThemePalette) || 'default'
  );

  const [importMessage, setImportMessage] = useState<{ text: string; error?: boolean } | null>(null);

  const handleModeChange = (newMode: ThemeMode) => {
    setMode(newMode);
    applyTheme(newMode, palette);
  };

  const handlePaletteChange = (newPalette: ThemePalette) => {
    setPalette(newPalette);
    applyTheme(mode, newPalette);
  };

  const handleFileChange = async (e: Event) => {
    const input = e.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    try {
      const count = await importTransactionsFromJson(file);
      setImportMessage({ text: `Successfully processed ${count} transactions.` });
    } catch (err: any) {
      setImportMessage({ text: err.message || 'Import failed.', error: true });
    } finally {
      // Reset input value so the same file can be selected again if needed
      input.value = '';
    }
  };

  return (
    <div class="flex flex-col gap-6">
      {/* 1. Theme Configuration */}
      <Card class="p-5 sm:p-6 flex flex-col gap-5">
        <div>
          <h2 class="text-base font-bold text-ink">Appearance</h2>
          <p class="text-xs text-ink-muted">Customize display modes and semantic accents.</p>
        </div>

        {/* Mode Toggle */}
        <div class="flex flex-col gap-2">
          <label class="text-xs font-semibold uppercase tracking-wider text-ink-muted">
            Display Mode
          </label>
          <div class="grid grid-cols-2 gap-2 rounded-xl border border-border p-1 bg-surface-hover/30 max-w-xs">
            <button
              type="button"
              onClick={() => handleModeChange('light')}
              class={`rounded-lg py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                mode === 'light' ? 'bg-surface text-ink shadow-sm' : 'text-ink-muted hover:text-ink'
              }`}
            >
              Light
            </button>
            <button
              type="button"
              onClick={() => handleModeChange('dark')}
              class={`rounded-lg py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                mode === 'dark' ? 'bg-surface text-ink shadow-sm' : 'text-ink-muted hover:text-ink'
              }`}
            >
              Dark
            </button>
          </div>
        </div>

        {/* Palette Selector */}
        <div class="flex flex-col gap-2">
          <label class="text-xs font-semibold uppercase tracking-wider text-ink-muted">
            Accent Palette
          </label>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {PALETTES.map((p) => {
              const isSelected = palette === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handlePaletteChange(p.id)}
                  class={`flex items-center justify-between rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-accent bg-accent/10 text-ink'
                      : 'border-border bg-surface hover:bg-surface-hover text-ink-muted'
                  }`}
                >
                  <span class="text-xs font-medium">{p.label}</span>
                  <div class="flex gap-1 shrink-0 ml-2">
                    {p.colors.map((c) => (
                      <span
                        key={c}
                        class="h-3.5 w-3.5 rounded-full border border-black/20"
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </Card>

      {/* 2. Backup & Migration */}
      <Card class="p-5 sm:p-6 flex flex-col gap-4">
        <div>
          <h2 class="text-base font-bold text-ink">Data Management</h2>
          <p class="text-xs text-ink-muted">Export local backups or restore data from a previous file.</p>
        </div>

        <div class="flex flex-col sm:flex-row gap-3">
          <Button
            title="Export JSON Backup"
            class="flex-1 bg-surface-hover border-border text-ink hover:border-ink-muted py-2.5 font-medium"
            onClick={() => exportTransactionsToJson(transactions.value)}
          />

          <Button
            title="Import JSON File"
            class="flex-1 bg-surface-hover border-border text-ink hover:border-ink-muted py-2.5 font-medium"
            onClick={() => fileInputRef.current?.click()}
          />

          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            class="hidden"
            onChange={handleFileChange}
          />
        </div>

        {importMessage && (
          <div
            class={`rounded-xl p-3 text-xs ${
              importMessage.error
                ? 'border border-expense/30 bg-expense/10 text-expense'
                : 'border border-income/30 bg-income/10 text-income'
            }`}
          >
            {importMessage.text}
          </div>
        )}
      </Card>

      {/* 3. Recycle Bin Link */}
      <Card class="flex items-center justify-between p-4 sm:p-5">
        <div class="flex items-center gap-3">
          <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-surface-hover text-ink-muted">
            <TrashIcon class="w-5 h-5" />
          </div>
          <div>
            <h3 class="text-sm font-semibold text-ink">Recycle Bin</h3>
            <p class="text-xs text-ink-muted">
              {deletedTransactions.value.length} archived transaction{deletedTransactions.value.length === 1 ? '' : 's'}
            </p>
          </div>
        </div>

        <Button
          title="Open Bin"
          class="border-border bg-transparent text-xs hover:bg-surface-hover"
          onClick={() => route('/bin')}
        />
      </Card>
    </div>
  );
}
