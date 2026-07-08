import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'elevated' | 'glass' | 'interactive';
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

export const Card: React.FC<CardProps> = ({
  children,
  variant = 'default',
  padding = 'md',
  className = '',
  ...props
}) => {
  const baseStyle = 'rounded-2xl border transition-all duration-300';
  
  const paddings = {
    none: '',
    sm: 'p-3 md:p-4',
    md: 'p-5 md:p-6',
    lg: 'p-6 md:p-8'
  };

  const variants = {
    default: 'bg-white border-slate-200 dark:bg-slate-800 dark:border-slate-700 shadow-sm',
    elevated: 'bg-white border-slate-100 dark:bg-slate-800 dark:border-slate-700 shadow-md hover:shadow-lg',
    glass: 'glass-panel',
    interactive: 'bg-white border-slate-200 hover:border-primary hover:shadow-md dark:bg-slate-800 dark:border-slate-700 dark:hover:border-primary cursor-pointer'
  };

  return (
    <div
      className={`${baseStyle} ${paddings[padding]} ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
