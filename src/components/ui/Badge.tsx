import type { ComponentProps } from 'preact';

interface BadgeProps extends ComponentProps<'span'> {
  text: string;
}

function Badge({ text, class: className, ...props }: BadgeProps) {
  return (
    <span
      class={`inline-flex items-center justify-center min-w-8 min-h-8 px-2.5 py-1 rounded-full bg-yellow-500 text-xs font-medium leading-none whitespace-nowrap ${className ?? ''}`}
      {...props}
    >
      {text}
    </span>
  );
}

export default Badge;