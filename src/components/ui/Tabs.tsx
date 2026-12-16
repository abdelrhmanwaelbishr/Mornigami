import * as React from 'react';
import {
  Tabs as UiTabs,
  TabsList as UiTabsList,
  TabsPanel,
  TabsTab,
} from '@ui-sdk/react/tabs';
import { cn } from '@/lib/utils';

const Tabs = UiTabs;

const TabsList = React.forwardRef<
  HTMLDivElement,
  React.ComponentProps<typeof UiTabsList>
>(({ className, ...props }, ref) => (
  <UiTabsList
    ref={ref}
    className={cn(
      'inline-flex h-10 items-center justify-center rounded-lg border border-border bg-background p-1 text-text-secondary',
      className
    )}
    {...props}
  />
));
TabsList.displayName = 'TabsList';

const TabsTrigger = React.forwardRef<
  HTMLButtonElement,
  React.ComponentProps<typeof TabsTab>
>(({ className, ...props }, ref) => (
  <TabsTab
    ref={ref}
    className={cn(
      'inline-flex cursor-pointer items-center justify-center whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold ring-offset-background transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-selected:bg-surface data-selected:text-text-primary data-selected:shadow-sm',
      className
    )}
    {...props}
  />
));
TabsTrigger.displayName = 'TabsTrigger';

const TabsContent = React.forwardRef<
  HTMLDivElement,
  React.ComponentProps<typeof TabsPanel>
>(({ className, ...props }, ref) => (
  <TabsPanel
    ref={ref}
    className={cn(
      'mt-2 ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2',
      className
    )}
    {...props}
  />
));
TabsContent.displayName = 'TabsContent';

export { Tabs, TabsList, TabsTrigger, TabsContent };
