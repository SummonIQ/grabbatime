'use client';

import * as React from 'react';
import * as TabsPrimitive from '@radix-ui/react-tabs';
import { cva, type VariantProps } from 'class-variance-authority';
import { motion } from 'framer-motion';

import { cn } from '@/lib/utils';

const tabsListVariants = cva('inline-flex items-center', {
  variants: {
    variant: {
      default: 'h-10 rounded-md bg-muted p-1 text-muted-foreground',
      underline:
        'relative mb-4 flex h-auto w-full flex-wrap gap-0 px-4 text-muted-foreground before:absolute before:bottom-0 before:left-2 before:right-2 before:h-px before:bg-gradient-to-r before:from-transparent before:via-border/30 before:to-transparent',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
});

const tabsTriggerVariants = cva(
  'inline-flex items-center justify-center whitespace-nowrap text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default:
          'rounded-sm px-3 py-1.5 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm',
        underline:
          'relative min-h-9 flex-1 px-5 py-2.5 text-[13px] data-[state=active]:text-foreground data-[state=inactive]:text-muted-foreground md:flex-none',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

function Tabs({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.Root>) {
  return <TabsPrimitive.Root className={cn('space-y-6', className)} {...props} />;
}

type TabsListProps = React.ComponentProps<typeof TabsPrimitive.List> &
  VariantProps<typeof tabsListVariants>;

function TabsList({ className, variant, ...props }: TabsListProps) {
  const listRef = React.useRef<HTMLDivElement | null>(null);
  const [indicator, setIndicator] = React.useState<{ left: number; width: number } | null>(null);

  React.useLayoutEffect(() => {
    if (variant !== 'underline') return;

    const list = listRef.current;
    if (!list) return;

    const updateIndicator = () => {
      const activeTrigger = list.querySelector<HTMLElement>('[data-state="active"]');
      if (!activeTrigger) {
        setIndicator(null);
        return;
      }

      const listRect = list.getBoundingClientRect();
      const targetRect = activeTrigger.getBoundingClientRect();

      setIndicator({
        left: targetRect.left - listRect.left,
        width: targetRect.width,
      });
    };

    updateIndicator();

    const resizeObserver = new ResizeObserver(() => updateIndicator());
    resizeObserver.observe(list);

    Array.from(list.querySelectorAll<HTMLElement>('[role="tab"]')).forEach((trigger) => {
      resizeObserver.observe(trigger);
    });

    const mutationObserver = new MutationObserver(() => updateIndicator());
    mutationObserver.observe(list, {
      subtree: true,
      attributes: true,
      attributeFilter: ['data-state'],
    });

    window.addEventListener('resize', updateIndicator);

    return () => {
      resizeObserver.disconnect();
      mutationObserver.disconnect();
      window.removeEventListener('resize', updateIndicator);
    };
  }, [variant, props.children]);

  return (
    <TabsPrimitive.List
      ref={listRef}
      className={cn(tabsListVariants({ variant }), className)}
      {...props}
    >
      {props.children}
      {variant === 'underline' && indicator ? (
        <motion.span
          aria-hidden="true"
          data-tabs-active-indicator
          className="pointer-events-none absolute bottom-0 left-0 h-[2px] rounded-full bg-gradient-to-r from-fuchsia-500/0 via-violet-500 to-fuchsia-500/0"
          animate={{ left: indicator.left, width: indicator.width, opacity: 1 }}
          initial={false}
          transition={{ type: 'spring', stiffness: 300, damping: 20, mass: 0.8, bounce: 0.2 }}
        />
      ) : null}
    </TabsPrimitive.List>
  );
}

type TabsTriggerProps = React.ComponentProps<typeof TabsPrimitive.Trigger> &
  VariantProps<typeof tabsTriggerVariants>;

function TabsTrigger({ className, variant, ...props }: TabsTriggerProps) {
  return (
    <TabsPrimitive.Trigger
      className={cn(tabsTriggerVariants({ variant }), className)}
      {...props}
    />
  );
}

function TabsContent({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      className={cn('focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring', className)}
      {...props}
    />
  );
}

export { Tabs, TabsContent, TabsList, TabsTrigger };