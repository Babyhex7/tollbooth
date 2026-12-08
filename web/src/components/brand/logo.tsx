import React from "react";
import { cn } from "@/lib/utils";

/**
 * Timeless geometric Tollbooth mark:
 * Two architectural pillars with an angled metered gate bar —
 * reads cleanly from 16px favicons up to hero headers.
 */
export function TollboothMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("h-7 w-7 shrink-0", className)}
      aria-hidden="true"
    >
      <rect width="28" height="28" rx="7" fill="currentColor" className="text-primary" />
      {/* Left & right gate pillars */}
      <rect x="6.5" y="8" width="2.75" height="12.5" rx="1.2" fill="#FFFFFF" />
      <rect x="18.75" y="13.5" width="2.75" height="7" rx="1.2" fill="#FFFFFF" fillOpacity="0.88" />
      {/* Metered toll barrier */}
      <path
        d="M9.25 10.5L20.5 7.5"
        stroke="#A7F3D0"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      {/* Settlement node */}
      <circle cx="20.125" cy="7.6" r="1.6" fill="#FFFFFF" />
    </svg>
  );
}

export function TollboothLogo({
  className,
  showTag = false,
}: {
  className?: string;
  showTag?: boolean;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <TollboothMark />
      <span className="font-semibold tracking-[-0.02em] text-foreground text-[15px]">
        Tollbooth
      </span>
      {showTag && (
        <span className="rounded border border-border bg-surface-subtle px-1.5 py-0.5 font-mono text-[10px] font-medium text-muted">
          GNO
        </span>
      )}
    </span>
  );
}
