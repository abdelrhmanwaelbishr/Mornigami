import React from 'react';
import { Toggle, ToggleIcon } from '@ui-sdk/react/toggle';
import { Check } from 'lucide-react';

interface TaskTickProps {
  onToggle: (source?: string) => void;
  /** Accessible name, e.g. `Mark "Clear the inbox" done`. */
  label: string;
  /** Already done: filled instead of empty, so one control covers both states. */
  done?: boolean;
}

/** The 44px check affordance that closes a task. */
export const TaskTick: React.FC<TaskTickProps> = ({ onToggle, label, done = false }) => (
  <Toggle
    pressed={done}
    onPressedChange={(_pressed, details) => onToggle(details?.source)}
    aria-label={label}
    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[6px] border border-border bg-transparent p-0 text-transparent transition-colors duration-200 hover:border-success hover:bg-success-bg hover:text-success focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 data-pressed:border-success data-pressed:bg-success data-pressed:text-white data-pressed:hover:bg-success"
  >
    <ToggleIcon>
      <Check className="h-4 w-4" aria-hidden="true" />
    </ToggleIcon>
  </Toggle>
);
