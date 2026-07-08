import React from 'react';
import { X } from 'lucide-react';
import { Card } from './Card';
import { Button } from './Button';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'fullscreen';
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  footer,
  size = 'md'
}) => {
  if (!isOpen) return null;

  const sizeClasses = {
    sm: 'max-w-md w-full',
    md: 'max-w-xl w-full',
    lg: 'max-w-3xl w-full',
    fullscreen: 'max-w-full w-full h-full rounded-none border-none'
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity duration-300"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div className={`relative z-10 transition-all transform duration-300 flex items-center justify-center ${size === 'fullscreen' ? 'w-full h-full' : 'w-full'}`}>
        <Card 
          variant="glass" 
          padding="none" 
          className={`${sizeClasses[size]} overflow-hidden flex flex-col ${
            size === 'fullscreen' ? 'h-full max-h-full' : 'max-h-[90vh]'
          }`}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4.5 border-b border-slate-100 dark:border-slate-800">
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {title}
            </h3>
            <Button 
              variant="ghost" 
              size="sm" 
              className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300"
              onClick={onClose}
              icon={<X className="h-5 w-5" />}
            />
          </div>

          {/* Content */}
          <div className="p-6 overflow-y-auto flex-grow text-left">
            {children}
          </div>

          {/* Footer */}
          {footer && (
            <div className="flex justify-end gap-3 px-6 py-4 bg-slate-50/50 dark:bg-slate-800/40 border-t border-slate-100 dark:border-slate-800">
              {footer}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};
