import * as React from "react"

import { cn } from "@/lib/utils"

type CardProps = React.HTMLAttributes<HTMLDivElement> & {
  glow?: 'default' | 'green';
};

const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, children, glow = 'default', ...props }, ref) => {
    const isGreen = glow === 'green';
    return (
      <div
        ref={ref}
        className={cn(
          "group/card relative overflow-hidden rounded-2xl border border-border/50 bg-card text-card-foreground shadow-lg",
          className
        )}
        {...props}
      >
        <div
          className={cn(
            "pointer-events-none absolute -top-10 -right-10 h-24 w-24 rounded-full blur-3xl transition-opacity duration-300 lg:h-32 lg:w-32",
            isGreen
              ? "bg-emerald-500/20 group-hover/card:bg-emerald-500/30"
              : "bg-violet-500/10 group-hover/card:bg-violet-500/20"
          )}
        />
        <div
          className={cn(
            "pointer-events-none absolute -bottom-10 -left-10 h-20 w-20 rounded-full blur-3xl transition-opacity duration-300 lg:h-28 lg:w-28",
            isGreen
              ? "bg-emerald-500/10 group-hover/card:bg-emerald-500/20"
              : "bg-fuchsia-500/8 group-hover/card:bg-fuchsia-500/15"
          )}
        />
        <div className="relative">{children}</div>
      </div>
    );
  }
)
Card.displayName = "Card"

const CardHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex flex-col space-y-1.5 p-6", className)}
    {...props}
  />
))
CardHeader.displayName = "CardHeader"

const CardTitle = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "text-2xl font-semibold leading-none tracking-tight",
      className
    )}
    {...props}
  />
))
CardTitle.displayName = "CardTitle"

const CardDescription = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("text-sm text-muted-foreground", className)}
    {...props}
  />
))
CardDescription.displayName = "CardDescription"

const CardContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("p-6 pt-0", className)} {...props} />
))
CardContent.displayName = "CardContent"

const CardFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex items-center p-6 pt-0", className)}
    {...props}
  />
))
CardFooter.displayName = "CardFooter"

export { Card, CardHeader, CardFooter, CardTitle, CardDescription, CardContent }
