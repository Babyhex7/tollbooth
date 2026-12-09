import React from "react";
import { cn } from "@/lib/utils";

/**
 * Tollbooth mark: two gate pillars and a raised toll bar.
 * Drawn in the current text color so it inverts with the theme.
 * The bar uses the --paid accent: it is the one place the brand shows "paid".
 */
export function TollboothMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("h-6 w-6 shrink-0 text-foreground", className)}
      aria-hidden="true"
    >
      <rect width="24" height="24" rx="6" fill="currentColor" />
      <rect x="5.5" y="7" width="2.5" height="11" rx="1" fill="var(--bg)" />
      <rect x="16" y="12" width="2.5" height="6" rx="1" fill="var(--bg)" />
      <path d="M8 9.25L17.25 6.75" stroke="var(--paid)" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function TollboothLogo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <TollboothMark />
      <span className="text-[15px] font-semibold tracking-[-0.02em] text-foreground">Tollbooth</span>
    </span>
  );
}
