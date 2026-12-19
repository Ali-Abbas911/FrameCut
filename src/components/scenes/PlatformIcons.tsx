import React from 'react';

interface IconProps {
  className?: string;
}

export const TikTokBadgeIcon: React.FC<IconProps> = ({ className }) => (
  <svg
    viewBox="0 0 36 36"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect x="2" y="2" width="32" height="32" rx="7" fill="#0d0d0d" />
    <path
      d="M21.4 8.8c.45 2.05 1.85 3.6 3.9 4.08v3.18c-1.45-.05-2.75-.48-3.9-1.22v5.4c0 3.7-2.95 6.46-6.6 6.46-3.35 0-6.1-2.72-6.1-6.08 0-3.52 2.95-6.32 6.55-6.05v3.32c-1.78-.26-3.3 1.05-3.3 2.75 0 1.54 1.26 2.8 2.82 2.8 1.66 0 2.98-1.32 2.98-3.15V8.8h3.65z"
      fill="#f5f5f4"
    />
  </svg>
);

export const YouTubeShortsIcon: React.FC<IconProps> = ({ className }) => (
  <svg
    viewBox="0 0 36 36"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M24.85 5.4c2.42 1.4 3.24 4.52 1.82 6.95l-2.08 3.55 1.15.66c2.44 1.4 3.26 4.5 1.86 6.92l-5.7 9.6c-1.42 2.4-4.52 3.2-6.94 1.78-2.42-1.42-3.22-4.54-1.8-6.94l2.06-3.52-1.15-.66c-2.42-1.4-3.25-4.5-1.85-6.92l5.7-9.6c1.42-2.42 4.52-3.24 6.93-1.82z"
      fill="#0d0d0d"
    />
    <path d="M16.2 14.3v9.2l7.9-4.6-7.9-4.6z" fill="#f5f5f4" />
  </svg>
);

export const InstagramOutlineIcon: React.FC<IconProps> = ({ className }) => (
  <svg
    viewBox="0 0 36 36"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect
      x="3.5"
      y="3.5"
      width="29"
      height="29"
      rx="7.5"
      stroke="#0d0d0d"
      strokeWidth="3.2"
    />
    <circle cx="18" cy="18" r="6.4" stroke="#0d0d0d" strokeWidth="3.1" />
    <circle cx="26" cy="10" r="1.9" fill="#0d0d0d" />
  </svg>
);
