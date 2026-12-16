import * as React from 'react';
import { Separator as UiSeparator } from '@ui-sdk/react/separator';
import { cn } from '@/lib/utils';

export type SeparatorProps = React.ComponentProps<typeof UiSeparator>;

const Separator = React.forwardRef<HTMLDivElement, SeparatorProps>(
  ({ className, orientation = 'horizontal', ...props }, ref) => (
    <UiSeparator
      ref={ref}
      orientation={orientation}
      className={cn(
        'shrink-0 bg-border',
        orientation === 'horizontal' ? 'h-[1px] w-full' : 'h-full w-[1px]',
        className
      )}
      {...props}
    />
  )
);
Separator.displayName = 'Separator';

export { Separator };
