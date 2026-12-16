import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from '@ui-sdk/react/alert-dialog';
import { buttonVariants } from '@/components/ui/Button';
import { AlertTriangle, AlertCircle, Info, HelpCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

export type ConfirmVariant = 'danger' | 'warning' | 'info' | 'primary';

export interface ConfirmOptions {
  title?: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: ConfirmVariant;
}

export type ConfirmFunction = (optionsOrMessage: string | ConfirmOptions) => Promise<boolean>;

const ConfirmContext = createContext<ConfirmFunction | undefined>(undefined);

export const ConfirmProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [config, setConfig] = useState<ConfirmOptions>({
    title: 'Confirm Action',
    message: '',
    confirmText: 'Confirm',
    cancelText: 'Cancel',
    variant: 'danger',
  });

  const resolverRef = useRef<((value: boolean) => void) | null>(null);

  const confirm: ConfirmFunction = useCallback((optionsOrMessage) => {
    return new Promise<boolean>((resolve) => {
      resolverRef.current = resolve;

      if (typeof optionsOrMessage === 'string') {
        const isDelete =
          optionsOrMessage.toLowerCase().includes('delete') ||
          optionsOrMessage.toLowerCase().includes('remove') ||
          optionsOrMessage.toLowerCase().includes('clear');

        setConfig({
          title: isDelete ? 'Confirm Deletion' : 'Confirmation',
          message: optionsOrMessage,
          confirmText: isDelete ? 'Delete' : 'Confirm',
          cancelText: 'Cancel',
          variant: isDelete ? 'danger' : 'primary',
        });
      } else {
        const isDelete =
          (optionsOrMessage.message || '').toLowerCase().includes('delete') ||
          (optionsOrMessage.message || '').toLowerCase().includes('remove') ||
          (optionsOrMessage.message || '').toLowerCase().includes('clear');

        setConfig({
          title: optionsOrMessage.title || (isDelete ? 'Confirm Deletion' : 'Confirmation'),
          message: optionsOrMessage.message,
          confirmText: optionsOrMessage.confirmText || (isDelete ? 'Delete' : 'Confirm'),
          cancelText: optionsOrMessage.cancelText || 'Cancel',
          variant: optionsOrMessage.variant || (isDelete ? 'danger' : 'primary'),
        });
      }

      setIsOpen(true);
    });
  }, []);

  const handleClose = (result: boolean) => {
    setIsOpen(false);
    if (resolverRef.current) {
      resolverRef.current(result);
      resolverRef.current = null;
    }
  };

  const getVariantStyles = () => {
    switch (config.variant) {
      case 'danger':
        return {
          icon: <AlertTriangle className="w-5 h-5 text-danger" />,
          iconBg: 'bg-rose-500/10 text-danger border border-rose-500/20',
          confirmBtn: 'bg-danger hover:bg-danger/90 text-white shadow-xs border-transparent',
        };
      case 'warning':
        return {
          icon: <AlertCircle className="w-5 h-5 text-warning" />,
          iconBg: 'bg-amber-500/10 text-warning border border-amber-500/20',
          confirmBtn: 'bg-warning hover:bg-warning/90 text-slate-900 shadow-xs border-transparent',
        };
      case 'info':
        return {
          icon: <Info className="w-5 h-5 text-secondary" />,
          iconBg: 'bg-sky-500/10 text-secondary border border-sky-500/20',
          confirmBtn: 'bg-secondary hover:bg-secondary/90 text-white shadow-xs border-transparent',
        };
      default:
        return {
          icon: <HelpCircle className="w-5 h-5 text-primary" />,
          iconBg: 'bg-primary/10 text-primary border border-primary/20',
          confirmBtn: 'bg-primary text-primary-contrast shadow-xs border-transparent',
        };
    }
  };

  const styles = getVariantStyles();

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}

      <AlertDialog
        open={isOpen}
        onOpenChange={(open, details) => {
          if (!open) handleClose(details.returnValue === 'confirm');
        }}
      >
        <AlertDialogBackdrop className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm transition-opacity duration-200 data-starting-style:opacity-0 data-ending-style:opacity-0" />
        <AlertDialogContent className="z-50 grid w-[min(28rem,calc(100vw-28px))] max-h-[88vh] overflow-y-auto gap-4 rounded-2xl border border-border bg-surface p-5 sm:p-6 text-text-primary shadow-2xl transition-[opacity,scale] duration-200 data-starting-style:opacity-0 data-starting-style:scale-95 data-ending-style:opacity-0 data-ending-style:scale-95">
          <div className="flex items-start gap-4">
            <div className={cn('p-3 rounded-2xl shrink-0 flex items-center justify-center', styles.iconBg)}>
              {styles.icon}
            </div>
            <div className="space-y-1 flex-1 min-w-0 pt-0.5">
              <AlertDialogTitle className="text-base sm:text-lg font-display font-bold text-text-primary tracking-tight">
                {config.title}
              </AlertDialogTitle>
              <AlertDialogDescription className="text-xs sm:text-sm text-text-secondary leading-relaxed break-words">
                {config.message}
              </AlertDialogDescription>
            </div>
          </div>

          <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2 pt-4 border-t border-border mt-2">
            <AlertDialogClose
              className={cn(
                buttonVariants({ variant: 'secondary' }),
                'h-9 px-4 text-xs font-bold rounded-xl'
              )}
            >
              {config.cancelText || 'Cancel'}
            </AlertDialogClose>
            <AlertDialogClose
              value="confirm"
              className={cn(
                buttonVariants(),
                'h-9 px-4 text-xs font-bold rounded-xl transition-all',
                styles.confirmBtn
              )}
              autoFocus
            >
              {config.confirmText || 'Confirm'}
            </AlertDialogClose>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </ConfirmContext.Provider>
  );
};

export const useConfirm = (): ConfirmFunction => {
  const context = useContext(ConfirmContext);
  if (!context) {
    throw new Error('useConfirm must be used within a ConfirmProvider');
  }
  return context;
};
