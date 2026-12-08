import type { ComponentProps } from 'preact';

type CardProps = ComponentProps<'div'>;

function Card({ children, class: className, ...props }: CardProps) {
  return (
    // In Card.tsx
<div class={`rounded-2xl border border-border bg-surface text-ink transition-colors hover:border-border/80 shadow-sm ${className ?? ''}`}

      {...props}
    >
      {children}
    </div>
  );
}

export default Card;