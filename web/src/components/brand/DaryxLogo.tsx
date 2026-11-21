import React from "react";

interface DaryxLogoProps {
  variant?: "light" | "reversed";
  size?: "sm" | "md" | "lg";
  showSubtext?: boolean;
  className?: string;
}

/**
 * Official Daryx (داريكس) Brandmark & Bilingual Lockup
 * Replicates Specification Sheet 01:
 * - Geometric outer "D" frame
 * - Inner architectural archway
 * - Precision location pin centered inside archway
 * - Light colorway: Dark Charcoal (#12191B) + Deep Teal (#0B4A3A)
 * - Reversed colorway: Warm Gold (#C59F53) + Optic White (#FFFFFF)
 */
export function DaryxLogo({
  variant = "reversed",
  size = "md",
  showSubtext = true,
  className = "",
}: DaryxLogoProps) {
  const isReversed = variant === "reversed";
  const outerColor = isReversed ? "#C59F53" : "#12191B";
  const innerArchColor = isReversed ? "#C59F53" : "#0B4A3A";
  const wordmarkLatinColor = isReversed ? "#FFFFFF" : "#12191B";
  const wordmarkArabicColor = isReversed ? "#C59F53" : "#12191B";
  const subtitleColor = isReversed ? "#C59F53" : "#12191B";

  const iconSize = size === "sm" ? 34 : size === "lg" ? 52 : 42;

  return (
    <div
      className={`inline-flex items-center gap-3 select-none ${className}`}
      dir="ltr"
    >
      {/* Geometric D + Archway + Location Pin Monogram */}
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="Daryx Architectural Monogram"
        className="shrink-0"
      >
        {/* Outer Geometric "D" Frame with negative-space bottom-right gap */}
        <path
          d="M8 8H33C46.8071 8 58 18.7452 58 32C58 43.2558 49.9412 52.699 39 55.28V48.8C46.5125 46.4257 51.8 39.8112 51.8 32C51.8 22.0589 43.383 14.2 33 14.2H14.2V49.8H33.5V56H8V8Z"
          fill={outerColor}
        />
        {/* Inner Architectural Corner Frame */}
        <path
          d="M19 19H27.5L22.5 23.5V45H19V19Z"
          fill={innerArchColor}
        />
        {/* Inner Architectural Archway */}
        <path
          d="M19 31.5C19 24.5964 24.5964 19 31.5 19C38.4036 19 44 24.5964 44 31.5V55.2H38.2V31.5C38.2 27.7997 35.2003 24.8 31.5 24.8C27.7997 24.8 24.8 27.7997 24.8 31.5V45.5H19V31.5Z"
          fill={innerArchColor}
        />
        {/* Centered Precision Location Pin inside the Archway */}
        <path
          d="M31.5 29.2C28.9595 29.2 26.9 31.2595 26.9 33.8C26.9 37.15 31.5 42.4 31.5 42.4C31.5 42.4 36.1 37.15 36.1 33.8C36.1 31.2595 34.0405 29.2 31.5 29.2ZM31.5 35.5C30.5611 35.5 29.8 34.7389 29.8 33.8C29.8 32.8611 30.5611 32.1 31.5 32.1C32.4389 32.1 33.2 32.8611 33.2 33.8C33.2 34.7389 32.4389 35.5 31.5 35.5Z"
          fill={innerArchColor}
        />
      </svg>

      {/* Bilingual Wordmark Lockup: DARYX | داريكس */}
      <div className="flex flex-col justify-center leading-none">
        <div className="flex items-baseline gap-2.5">
          <span
            style={{ color: wordmarkLatinColor }}
            className={`font-extrabold tracking-[0.12em] ${
              size === "sm"
                ? "text-lg"
                : size === "lg"
                ? "text-2xl"
                : "text-xl"
            }`}
          >
            DARYX
          </span>
          <span
            style={{ color: wordmarkArabicColor }}
            className={`font-bold tracking-normal ${
              size === "sm"
                ? "text-lg"
                : size === "lg"
                ? "text-2xl"
                : "text-xl"
            }`}
            dir="rtl"
          >
            داريكس
          </span>
        </div>
        {showSubtext && (
          <span
            style={{ color: subtitleColor }}
            className="text-[9px] font-semibold tracking-[0.26em] uppercase mt-1 opacity-90"
          >
            PROPTECH PLATFORM
          </span>
        )}
      </div>
    </div>
  );
}
