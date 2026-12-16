import * as React from 'react';
import {
  Progress as UiProgress,
  ProgressIndicator,
  ProgressTrack,
} from '@ui-sdk/react/progress';
import { cn } from '@/lib/utils';

export type ProgressProps = React.ComponentProps<typeof UiProgress>;

const Progress = React.forwardRef<HTMLDivElement, ProgressProps>(
  ({ className, value, 'aria-label': ariaLabel, ...props }, ref) => (
    <UiProgress
      ref={ref}
      value={value ?? 0}
      aria-label={ariaLabel ?? 'Progress'}
      className={cn(
        'relative block h-2.5 w-full min-w-0 overflow-hidden rounded-full bg-border/40',
        className
      )}
      {...props}
    >
      <ProgressTrack className="relative h-full w-full overflow-hidden rounded-full bg-transparent">
        <ProgressIndicator className="h-full bg-primary motion-safe:transition-[width] motion-safe:duration-500 motion-safe:ease-out" />
      </ProgressTrack>
    </UiProgress>
  )
);
Progress.displayName = 'Progress';

export { Progress };
