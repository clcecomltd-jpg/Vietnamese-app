import { ButtonHTMLAttributes, forwardRef } from 'react';
import { cn } from '@/lib/utils';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'success';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      fullWidth = false,
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    const baseStyles =
      'inline-flex items-center justify-center rounded-xl font-bold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed';

    const variants = {
      primary:
        'bg-[--primary] hover:bg-[--primary-dark] text-white focus:ring-[--primary] shadow-md hover:shadow-lg active:scale-95',
      secondary:
        'bg-[--secondary] hover:bg-blue-600 text-white focus:ring-[--secondary] shadow-md hover:shadow-lg active:scale-95',
      outline:
        'bg-white border-2 border-[--gray-200] hover:border-[--gray-300] text-[--foreground] focus:ring-[--primary] hover:bg-[--gray-100] active:scale-95',
      danger:
        'bg-[--error] hover:bg-red-700 text-white focus:ring-[--error] shadow-md hover:shadow-lg active:scale-95',
      success:
        'bg-[--success] hover:bg-green-600 text-white focus:ring-[--success] shadow-md hover:shadow-lg active:scale-95',
    };

    const sizes = {
      sm: 'text-sm px-4 py-2',
      md: 'text-base px-6 py-3',
      lg: 'text-lg px-8 py-4',
    };

    return (
      <button
        ref={ref}
        className={cn(
          baseStyles,
          variants[variant],
          sizes[size],
          fullWidth && 'w-full',
          className
        )}
        disabled={disabled}
        {...props}
      >
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';
