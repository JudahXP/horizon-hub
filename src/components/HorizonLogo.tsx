import React from "react";

export function HorizonLogo({ className = "w-8 h-8" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Horizon Hub Logo"
    >
      <defs>
        <linearGradient id="horizonGrad" x1="6" y1="8" x2="34" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#F97316" />
        </linearGradient>
      </defs>
      {/* Geometric Rust gear-ring */}
      <path
        d="M20 3L23.2 5.4L27.1 4.5L28.8 8.1L32.7 9.1L32.5 13.1L35.5 15.8L33.6 19.3L35 23H5L6.4 19.3L4.5 15.8L7.5 13.1L7.3 9.1L11.2 8.1L12.9 4.5L16.8 5.4L20 3Z"
        stroke="url(#horizonGrad)"
        strokeWidth="2.2"
        strokeLinejoin="round"
        fill="none"
      />
      {/* Rising sun core */}
      <path
        d="M11 23C11 18.0294 15.0294 14 20 14C24.9706 14 29 18.0294 29 23H11Z"
        fill="url(#horizonGrad)"
      />
      {/* Horizon lines */}
      <rect x="4" y="26" width="32" height="2.6" rx="1.3" fill="#F97316" />
      <rect x="9" y="31.5" width="22" height="2.4" rx="1.2" fill="#F59E0B" opacity="0.75" />
    </svg>
  );
}
