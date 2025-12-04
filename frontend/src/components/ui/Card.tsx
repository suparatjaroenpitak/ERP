import React from 'react';
import { cn } from '@/lib/utils';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  variant?: 'default' | 'bordered' | 'elevated';
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const Card: React.FC<CardProps> & {
  Header: typeof CardHeader;
  Body: typeof CardBody;
  Footer: typeof CardFooter;
} = ({ children, className, variant = 'default', padding = 'md', ...props }) => {
  const variants = {
    default: 'bg-white dark:bg-secondary-800 border border-secondary-200 dark:border-secondary-700',
    bordered: 'bg-transparent border-2 border-secondary-200 dark:border-secondary-700',
    elevated: 'bg-white dark:bg-secondary-800 shadow-lg',
  };

  const paddings = {
    none: '',
    sm: 'p-4',
    md: 'p-5',
    lg: 'p-6',
  };

  return (
    <div
      className={cn(
        'rounded-xl transition-shadow',
        variants[variant],
        padding !== 'none' && paddings[padding],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};

interface CardSectionProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

const CardHeader: React.FC<CardSectionProps> = ({ children, className, ...props }) => (
  <div
    className={cn(
      'px-5 py-4 border-b border-secondary-200 dark:border-secondary-700',
      className
    )}
    {...props}
  >
    {children}
  </div>
);

const CardBody: React.FC<CardSectionProps> = ({ children, className, ...props }) => (
  <div className={cn('p-5', className)} {...props}>
    {children}
  </div>
);

const CardFooter: React.FC<CardSectionProps> = ({ children, className, ...props }) => (
  <div
    className={cn(
      'px-5 py-4 border-t border-secondary-200 dark:border-secondary-700',
      className
    )}
    {...props}
  >
    {children}
  </div>
);

Card.Header = CardHeader;
Card.Body = CardBody;
Card.Footer = CardFooter;

export default Card;
