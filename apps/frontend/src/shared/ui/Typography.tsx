import { ElementType, ReactNode } from 'react';
import { cn } from '../lib/utils';

interface TypographyProps {
  as?: ElementType;
  variant?: 'h1' | 'h2' | 'h3' | 'h4' | 'body' | 'small';
  className?: string;
  children?: ReactNode;
}

export const Typography = ({
  as,
  variant = 'body',
  className,
  children,
  ...props
}: TypographyProps) => {
  const Component = as || (
    variant === 'h1' ? 'h1' :
    variant === 'h2' ? 'h2' :
    variant === 'h3' ? 'h3' :
    variant === 'h4' ? 'h4' :
    variant === 'small' ? 'small' : 'p'
  );

  return (
    <Component
      className={cn(
        {
          'text-4xl font-bold font-serif mb-4': variant === 'h1',
          'text-3xl font-semibold font-serif mb-3': variant === 'h2',
          'text-2xl font-medium font-serif mb-2': variant === 'h3',
          'text-xl font-medium font-serif mb-2': variant === 'h4',
          'text-base font-sans': variant === 'body',
          'text-sm text-secondary-500': variant === 'small',
        },
        className
      )}
      {...props}
    >
      {children}
    </Component>
  );
};
