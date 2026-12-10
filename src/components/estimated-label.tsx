"use client";

import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

export const ESTIMATED_NOTE = "Estimated from retailer listings — not the official ASUS price.";

/** Beside a price the backend marks as estimated. The reason shows on hover or tap.
 * `relative z-20` keeps it above a card's stretched link. */
export function EstimatedLabel({ className }: { className?: string }) {
  return (
    <Popover>
      <PopoverTrigger
        openOnHover
        aria-label={`Estimated price. ${ESTIMATED_NOTE}`}
        className={cn(
          "bg-brand-tint text-brand-text relative z-20 w-fit cursor-help rounded-full px-2.5 py-1 text-[11px] leading-none font-semibold tracking-wide whitespace-nowrap uppercase pointer-coarse:after:absolute pointer-coarse:after:-inset-2.5",
          className,
        )}
      >
        Estimated
      </PopoverTrigger>
      <PopoverContent className="w-60 text-xs">{ESTIMATED_NOTE}</PopoverContent>
    </Popover>
  );
}
