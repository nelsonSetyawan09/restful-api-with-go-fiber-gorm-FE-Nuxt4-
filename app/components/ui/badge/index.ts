// components/ui/badge/index.ts
import type { VariantProps } from "class-variance-authority";
import { cva } from "class-variance-authority";

export { default as Badge } from "./Badge.vue";

export const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-md border px-2 py-0.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&>svg]:size-3 [&>svg]:pointer-events-none",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary text-primary-foreground",
        secondary: "border-transparent bg-secondary text-secondary-foreground",
        destructive:
          "border-red-600/20 bg-red-50 text-red-700 dark:border-red-400/20 dark:bg-red-950 dark:text-red-300",
        outline: "text-foreground",
        active:
          "border-green-600/20 bg-green-50 text-green-700 dark:border-green-400/20 dark:bg-green-950 dark:text-green-300",
        inactive:
          "border-gray-500/20 bg-gray-100 text-gray-600 dark:border-gray-400/20 dark:bg-gray-800 dark:text-gray-300",
        pending:
          "border-amber-600/20 bg-amber-50 text-amber-800 dark:border-amber-400/20 dark:bg-amber-950 dark:text-amber-300",
        draft:
          "border-dashed border-slate-400 bg-transparent text-slate-600 dark:border-slate-500 dark:text-slate-300",
        suspend:
          "border-red-600/20 bg-red-50 text-red-700 dark:border-red-400/20 dark:bg-red-950 dark:text-red-300",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export type BadgeVariants = VariantProps<typeof badgeVariants>;
