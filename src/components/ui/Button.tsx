import type { ComponentProps } from 'preact';

interface ButtonProps extends ComponentProps<'button'> {
  title?: string;
}

function Button({ title, children, class: className, ...props }: ButtonProps) {
  return (
    <button
      class={`px-4 py-2 border border-border rounded-xl text-ink text-sm sm:text-base cursor-pointer transition-colors ${className ?? ''}`}
      {...props}
    >
      {children ? children : title}
    </button>
  );
}

export default Button;