import React from 'react';

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';
  pulse?: boolean;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'neutral',
  pulse = false,
  className = '',
  ...props
}) => {
  const baseStyle = 'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold';
  
  const variants = {
    primary: 'bg-primary/10 text-primary border border-primary/20',
    success: 'bg-success/10 text-success border border-success/20',
    warning: 'bg-warning/10 text-warning border border-warning/20',
    danger: 'bg-danger/10 text-danger border border-danger/20',
    info: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300 border border-blue-200 dark:border-blue-800/50',
    neutral: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
  };

  const pulseClass = pulse ? 'relative after:absolute after:inset-0 after:rounded-full after:animate-ping after:bg-current after:opacity-20' : '';

  return (
    <span
      className={`${baseStyle} ${variants[variant]} ${pulseClass} ${className}`}
      {...props}
    >
      {pulse && (
        <span className={`h-1.5 w-1.5 rounded-full bg-current ${variant === 'warning' ? 'pulse-amber' : ''}`} />
      )}
      {children}
    </span>
  );
};
