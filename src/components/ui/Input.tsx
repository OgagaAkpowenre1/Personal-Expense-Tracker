import type { ComponentProps } from 'preact';

type InputProps = ComponentProps<'input'> & {
  label?: string;
  error?: string;
};

function Input({ label, error, id, class: className, ...props }: InputProps) {
  const inputId = id ?? (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

  return (
    <div class="flex w-full flex-col gap-1.5">
      {label && (
        <label htmlFor={inputId} class="text-xs font-semibold uppercase tracking-wider text-ink-muted">
          {label}
        </label>
      )}

      <input
        id={inputId}
        class={`focus:border-accent focus:ring-2 focus:ring-accent/20 outline-none w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/60 transition-colors focus:border-accent focus:outline-none ${
          error ? 'border-expense' : ''
        } ${className ?? ''}`}
        {...props}
      />

      {error && <span class="text-xs text-expense">{error}</span>}
    </div>
  );
}

export default Input;