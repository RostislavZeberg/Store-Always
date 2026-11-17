// src\components\Logo\Logo.tsx
import React from "react";
import styles from "./logo.module.scss";

export const Logo = () => {
  return (
    <div className={styles.logoWrapper}>
      <svg
        className={styles.logoIcon}
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 80 55"
      >
        <g transform="translate(0, -13)">
          <rect
            x="10"
            y="22"
            width="44"
            height="10"
            rx="2"
            fill="#DBEAFE"
            stroke="#2563EB"
            strokeWidth="2.5"
          />
          <rect
            x="14"
            y="32"
            width="36"
            height="22"
            rx="2"
            fill="#EFF6FF"
            stroke="#2563EB"
            strokeWidth="2.5"
          />
          <rect x="28" y="22" width="8" height="32" fill="#F59E0B" />
          <line
            x1="28"
            y1="22"
            x2="28"
            y2="54"
            stroke="#D97706"
            strokeWidth="1"
          />
          <line
            x1="36"
            y1="22"
            x2="36"
            y2="54"
            stroke="#D97706"
            strokeWidth="1"
          />
          <rect x="10" y="24" width="44" height="6" fill="#F59E0B" />
          <path
            d="M32 22 Q22 14 22 20 Q22 24 32 22"
            fill="#F59E0B"
            stroke="#D97706"
            strokeWidth="1.5"
          />
          <path
            d="M32 22 Q42 14 42 20 Q42 24 32 22"
            fill="#F59E0B"
            stroke="#D97706"
            strokeWidth="1.5"
          />
          <circle cx="32" cy="22" r="2.5" fill="#D97706" />
        </g>
      </svg>

      <svg
        className={styles.logoText}
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 250 80"
      >
        <text
          x="5"
          y="50"
          fontFamily="'Segoe UI', Arial, sans-serif"
          fontSize="40"
          fontWeight="700"
          fill="#6f8dd7"
          letterSpacing="-0.5"
        >
          Store<tspan fill="#2563EB">Always</tspan>
        </text>
      </svg>
    </div>
  );
};
