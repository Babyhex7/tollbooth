import React from "react";

export const BrandMark: React.FC<{
  size?: number;
  dark?: boolean;
  maskId?: string;
}> = ({ size = 44, dark = false, maskId = "tb-video-mask" }) => {
  const strokeMain = dark ? "#E6EFEA" : "#122721";
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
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
          stroke={strokeMain}
          strokeWidth="9.5"
          strokeLinecap="round"
        />
      </g>
      <path
        d="M22 46V42.5L48.5 26"
        stroke={strokeMain}
        strokeWidth="9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="48.5" cy="26" r="2.7" fill="#16A085" />
    </svg>
  );
};
