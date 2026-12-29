import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-medium transition-all duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-40 active:scale-[0.97]',
  {
    variants: {
      variant: {
        default:
          'bg-gradient-to-br from-rose-400 via-pink-500 to-rose-600 text-white border border-rose-200/40 shadow-[0_10px_30px_rgba(255,76,136,0.36),inset_0_1px_0_rgba(255,255,255,0.35)] hover:shadow-[0_14px_40px_rgba(255,76,136,0.52)] hover:-translate-y-0.5 hover:brightness-105',
        roseGold:
          'bg-gradient-to-br from-[#d94d7e] via-[#c73452] to-[#b8823c] text-white border border-amber-200/50 shadow-[0_12px_36px_rgba(216,75,122,0.42),0_0_26px_rgba(244,201,119,0.2)] hover:shadow-[0_16px_44px_rgba(216,75,122,0.55)] hover:-translate-y-0.5 hover:brightness-105',
        goldCrimson:
          'bg-gradient-to-br from-[#8c1934] via-[#b82848] to-[#a8752e] text-amber-50 border border-amber-200/55 shadow-[0_10px_34px_rgba(224,40,76,0.36),0_0_28px_rgba(244,201,119,0.25)] hover:shadow-[0_14px_42px_rgba(224,40,76,0.5),0_0_32px_rgba(244,201,119,0.38)] hover:-translate-y-0.5 hover:brightness-110',
        glass:
          'bg-[#130c1d]/60 backdrop-blur-md text-rose-50/90 border border-white/20 hover:bg-rose-500/20 hover:border-rose-300/50 hover:-translate-y-0.5',
        glassGold:
          'bg-[#140a0e]/65 backdrop-blur-md text-amber-100 border border-amber-300/35 hover:bg-amber-500/15 hover:border-amber-200/60 hover:-translate-y-0.5',
        ghost: 'hover:bg-white/10 text-rose-50',
      },
      size: {
        default: 'h-11 px-6 py-2.5',
        sm: 'h-9 px-4 text-xs sm:text-sm',
        lg: 'h-12 px-8 text-base',
        icon: 'h-10 w-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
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
  }
);
Button.displayName = 'Button';

export { Button, buttonVariants };
