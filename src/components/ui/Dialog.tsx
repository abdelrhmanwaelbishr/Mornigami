import * as React from 'react';
import {
  Dialog as UiDialog,
  DialogBackdrop,
  DialogClose as UiDialogClose,
  DialogContent as UiDialogContent,
  DialogDescription as UiDialogDescription,
  DialogTitle as UiDialogTitle,
  DialogTrigger as UiDialogTrigger,
} from '@ui-sdk/react/dialog';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

const Dialog = UiDialog;

const DialogTrigger = React.forwardRef<
  HTMLButtonElement,
  React.ComponentProps<typeof UiDialogTrigger>
>(({ className, ...props }, ref) => (
  <UiDialogTrigger
    ref={ref}
    className={cn(
      'cursor-pointer transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2',
      className
    )}
    {...props}
  />
));
DialogTrigger.displayName = 'DialogTrigger';

const DialogClose = React.forwardRef<
  HTMLButtonElement,
  React.ComponentProps<typeof UiDialogClose>
>(({ className, ...props }, ref) => (
  <UiDialogClose
    ref={ref}
    className={cn(
      'cursor-pointer transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2',
      className
    )}
    {...props}
  />
));
DialogClose.displayName = 'DialogClose';

const DialogOverlay = React.forwardRef<
  HTMLDivElement,
  React.ComponentProps<typeof DialogBackdrop>
>(({ className, ...props }, ref) => (
  <DialogBackdrop
    ref={ref}
    className={cn(
      'fixed inset-0 z-50 bg-black/60 backdrop-blur-sm transition-opacity duration-200 data-starting-style:opacity-0 data-ending-style:opacity-0',
      className
    )}
    {...props}
  />
));
DialogOverlay.displayName = 'DialogOverlay';

const DialogContent = React.forwardRef<
  HTMLDivElement,
  Omit<React.ComponentProps<typeof UiDialogContent>, 'children'> & { children?: React.ReactNode }
>(({ className, children, ...props }, ref) => (
  <>
    <DialogOverlay />
    <UiDialogContent
      ref={ref}
      className={cn(
        'z-50 grid w-[min(32rem,calc(100vw-28px))] max-h-[88vh] overflow-y-auto gap-4 rounded-2xl border border-border bg-surface p-4 sm:p-6 text-text-primary shadow-xl transition-[opacity,scale] duration-200 data-starting-style:opacity-0 data-starting-style:scale-95 data-ending-style:opacity-0 data-ending-style:scale-95',
        className
      )}
      {...props}
    >
      {children}
      <UiDialogClose
        aria-label="Close"
        className="absolute right-4 top-4 flex h-7 w-7 cursor-pointer items-center justify-center rounded-sm border-0 bg-transparent p-0 text-text-secondary opacity-70 transition-opacity duration-200 hover:bg-background hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:pointer-events-none"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </UiDialogClose>
    </UiDialogContent>
  </>
));
DialogContent.displayName = 'DialogContent';

const DialogHeader = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      'flex flex-col space-y-1.5 text-center sm:text-left',
      className
    )}
    {...props}
  />
);
DialogHeader.displayName = 'DialogHeader';

const DialogFooter = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      'flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2',
      className
    )}
    {...props}
  />
);
DialogFooter.displayName = 'DialogFooter';

const DialogTitle = React.forwardRef<
  HTMLHeadingElement,
  React.ComponentProps<typeof UiDialogTitle>
>(({ className, ...props }, ref) => (
  <UiDialogTitle
    ref={ref}
    className={cn(
      'font-display text-lg font-bold leading-none tracking-tight',
      className
    )}
    {...props}
  />
));
DialogTitle.displayName = 'DialogTitle';

const DialogDescription = React.forwardRef<
  HTMLParagraphElement,
  React.ComponentProps<typeof UiDialogDescription>
>(({ className, ...props }, ref) => (
  <UiDialogDescription
    ref={ref}
    className={cn('text-sm text-text-secondary', className)}
    {...props}
  />
));
DialogDescription.displayName = 'DialogDescription';

export {
  Dialog,
  DialogOverlay,
  DialogClose,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
};
