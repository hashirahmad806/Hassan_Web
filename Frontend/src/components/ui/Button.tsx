import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

/** The one button style of the website. Use the class names directly for links. */
const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded text-center font-body-md text-base font-semibold transition duration-200 active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        /** Main action on a light background */
        primary: 'bg-gold-deep text-white hover:bg-gold-deeper focus-visible:outline-gold-deep',
        /** Main action on a dark background */
        gold: 'bg-gold-accent text-night hover:bg-gold-light focus-visible:outline-gold-accent',
        /** Second action on a light background */
        secondary:
          'border border-outline text-on-surface hover:border-gold-deep hover:text-gold-deep focus-visible:outline-gold-deep',
        /** Second action on a dark background */
        outlineDark:
          'border border-cream/40 text-cream hover:border-gold-accent focus-visible:outline-gold-accent',
        whatsapp:
          'bg-emerald-700 text-white hover:bg-emerald-800 focus-visible:outline-emerald-700',
        link: 'text-gold-deep underline-offset-4 hover:underline focus-visible:outline-gold-deep',
      },
      size: {
        default: 'min-h-[52px] px-7 py-3',
        sm: 'min-h-11 px-4 py-2',
        text: 'min-h-11',
      },
    },
    defaultVariants: { variant: 'primary', size: 'default' },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />;
  },
);
Button.displayName = 'Button';

export { Button, buttonVariants };
