import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-colors disabled:pointer-events-none disabled:opacity-50 min-h-12 min-w-[48px] px-5 text-base whitespace-normal sm:whitespace-nowrap',
  {
    variants: {
      variant: {
        primary: 'bg-gold text-navy hover:bg-gold-hover',
        secondary: 'bg-navy text-white hover:bg-blue',
        outline: 'border-2 border-white/80 bg-transparent text-white hover:bg-white/10',
        ghost: 'border border-line bg-white text-navy hover:bg-cream',
        soft: 'bg-white text-navy shadow-sm hover:bg-cream',
      },
      size: {
        default: 'min-h-12 px-5',
        lg: 'min-h-14 px-7 text-lg',
        sm: 'min-h-10 px-4 text-sm',
      },
    },
    defaultVariants: { variant: 'primary', size: 'default' },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props} />
  )
);
Button.displayName = 'Button';
