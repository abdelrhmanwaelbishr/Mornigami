import * as React from 'react';
import { Input as UiInput } from '@ui-sdk/react/input';
import { cn } from '@/lib/utils';

export type InputProps = Omit<React.ComponentProps<typeof UiInput>, 'value' | 'defaultValue'> & {
  value?: string | number | readonly string[];
  defaultValue?: string | number | readonly string[];
};

const toInputString = (val: string | number | readonly string[] | undefined) =>
  val === undefined ? undefined : Array.isArray(val) ? val.join(',') : String(val);

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, value, defaultValue, ...props }, ref) => (
    <UiInput
      ref={ref}
      value={toInputString(value)}
      defaultValue={toInputString(defaultValue)}
      className={cn(
        'flex h-10 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-text-primary placeholder:text-text-tertiary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 transition-colors duration-200',
        className
      )}
      {...props}
    />
  )
);
Input.displayName = 'Input';

export { Input };
