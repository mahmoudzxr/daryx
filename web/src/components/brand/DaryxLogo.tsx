import React from "react";

interface DaryxLogoProps {
  variant?: "light" | "dark";
  size?: "sm" | "md" | "lg";
  symbolOnly?: boolean;
  showSubtext?: boolean;
  className?: string;
}

/**
 * Official DARYX (داريكس) Primary Brandmark — Specification Sheet 01 & 02
 * - brand.dark:  #0C1014
 * - brand.teal:  #054C4B
 * - brand.cream: #F7F4EC
 */
export function DaryxLogo({
  variant = "light",
  size = "md",
  symbolOnly = false,
  showSubtext = true,
  className = "",
}: DaryxLogoProps) {
  const isDarkSurface = variant === "dark";
  const outerColor = isDarkSurface ? "#F7F4EC" : "#0C1014";
  const innerTealColor = isDarkSurface ? "#1A8C89" : "#054C4B";
  const wordmarkColor = isDarkSurface ? "#FFFFFF" : "#0C1014";
  const subtextColor = isDarkSurface ? "#A3AEAC" : "#626A68";

  const iconSize = size === "sm" ? 32 : size === "lg" ? 48 : 38;

  return (
    <div
      className={`inline-flex items-center gap-2.5 select-none ${className}`}
      dir="ltr"
    >
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="DARYX Monogram"
        className="shrink-0"
      >
        <path
          d="M8 8H33C46.8071 8 58 18.7452 58 32C58 43.2558 49.9412 52.699 39 55.28V48.8C46.5125 46.4257 51.8 39.8112 51.8 32C51.8 22.0589 43.383 14.2 33 14.2H14.2V49.8H33.5V56H8V8Z"
          fill={outerColor}
        />
        <path
          d="M19 19H27.5L22.5 23.5V45H19V19Z"
          fill={innerTealColor}
        />
        <path
          d="M19 31.5C19 24.5964 24.5964 19 31.5 19C38.4036 19 44 24.5964 44 31.5V55.2H38.2V31.5C38.2 27.7997 35.2003 24.8 31.5 24.8C27.7997 24.8 24.8 27.7997 24.8 31.5V45.5H19V31.5Z"
          fill={innerTealColor}
        />
        <path
          d="M31.5 29.2C28.9595 29.2 26.9 31.2595 26.9 33.8C26.9 37.15 31.5 42.4 31.5 42.4C31.5 42.4 36.1 37.15 36.1 33.8C36.1 31.2595 34.0405 29.2 31.5 29.2ZM31.5 35.5C30.5611 35.5 29.8 34.7389 29.8 33.8C29.8 32.8611 30.5611 32.1 31.5 32.1C32.4389 32.1 33.2 32.8611 33.2 33.8C33.2 34.7389 32.4389 35.5 31.5 35.5Z"
          fill={innerTealColor}
        />
      </svg>

      {!symbolOnly && (
        <div className="flex flex-col justify-center leading-none">
          <div className="flex items-baseline gap-2">
            <span
              style={{ color: wordmarkColor }}
              className={`font-extrabold tracking-[0.12em] ${
                size === "sm"
                  ? "text-base"
                  : size === "lg"
                  ? "text-2xl"
                  : "text-lg"
              }`}
            >
              DARYX
            </span>
            <span
              style={{ color: wordmarkColor }}
              className={`font-bold ${
                size === "sm"
                  ? "text-base"
                  : size === "lg"
                  ? "text-2xl"
                  : "text-lg"
              }`}
              dir="rtl"
            >
              داريكس
            </span>
          </div>
          {showSubtext && (
            <span
              style={{ color: subtextColor }}
              className="text-[9px] font-semibold tracking-[0.22em] uppercase mt-1"
            >
              PROPTECH PLATFORM
            </span>
          )}
        </div>
      )}
    </div>
  );
}
