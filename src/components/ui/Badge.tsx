// import type { ComponentProps } from 'preact';

// interface BadgeProps extends ComponentProps<'span'> {
//   text: string;
// }

// function Badge({ text, class: className, ...props }: BadgeProps) {
//   return (
//     <span
//       class={`inline-flex items-center justify-center min-w-8 min-h-8 px-2.5 py-1 rounded-full bg-yellow-500 text-xs font-medium leading-none whitespace-nowrap ${className ?? ''}`}
//       {...props}
//     >
//       {text}
//     </span>
//   );
// }

// export default Badge;

interface BadgeProps {
  text: string;
  class?: string;
}

export default function Badge({ text, class: className = '' }: BadgeProps) {
  const isIncome = text.toLowerCase() === 'income';

  return (
    <span
      class={`inline-flex items-center justify-center shrink-0 whitespace-nowrap rounded-lg px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider ${
        isIncome
          ? 'bg-income/10 text-income'
          : 'bg-surface-hover text-ink-muted'
      } ${className}`}
    >
      {text}
    </span>
  );
}
