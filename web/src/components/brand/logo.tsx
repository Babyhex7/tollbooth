import React, { useId } from "react";
import { cn } from "@/lib/utils";

/**
 * Tollbooth mark: rounded emerald gate arch, dark diagonal barrier arm,
 * and a mint-emerald settlement node. Uses an SVG mask so it renders cleanly
 * on any light or dark surface.
 */
export function TollboothMark({ className }: { className?: string }) {
  const maskId = useId();
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("h-7 w-7 shrink-0 text-[#122721] dark:text-[#E6EFEA]", className)}
      aria-hidden="true"
    >
      <defs>
        <mask id={maskId}>
          <rect width="64" height="64" fill="white" />
          <path
            d="M18 46L48.5 26"
            stroke="black"
            strokeWidth="13.5"
            strokeLinecap="round"
          />
        </mask>
      </defs>

      <g mask={`url(#${maskId})`}>
        <path
          d="M22 40V25C22 18.925 26.477 14 32 14C37.523 14 42 18.925 42 25V33"
          stroke="#0D5E4C"
          strokeWidth="9.5"
          strokeLinecap="round"
        />
        <path
          d="M42 35V46"
          stroke="currentColor"
          strokeWidth="9.5"
          strokeLinecap="round"
        />
      </g>

      <path
        d="M22 46V42.5L48.5 26"
        stroke="currentColor"
        strokeWidth="9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="48.5" cy="26" r="2.7" fill="#16A085" />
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
