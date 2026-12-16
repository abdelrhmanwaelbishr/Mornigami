import * as React from 'react';
import { Switch as UiSwitch, SwitchThumb } from '@ui-sdk/react/switch';
import { cn } from '@/lib/utils';

export type SwitchProps = React.ComponentProps<typeof UiSwitch>;

const Switch = React.forwardRef<HTMLButtonElement, SwitchProps>(
  ({ className, ...props }, ref) => (
    <UiSwitch
      ref={ref}
      className={cn(
        'peer inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent bg-border p-0.5 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 data-checked:border-transparent data-checked:bg-primary',
        className
      )}
      {...props}
    >
      <SwitchThumb
        className={cn(
          'pointer-events-none ms-0 block h-5 w-5 translate-x-0 rounded-full bg-surface shadow-lg ring-0 transition-transform duration-200 data-checked:ms-0 data-checked:translate-x-5 data-checked:bg-surface'
        )}
      />
    </UiSwitch>
  )
);
Switch.displayName = 'Switch';

export { Switch };
