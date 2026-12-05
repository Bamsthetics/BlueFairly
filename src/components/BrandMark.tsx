import React, { useState } from 'react';

export const BLUEFAIRLY_LOGO_URL =
  'https://assets.bluefairly.com/brand/Bluefairly%20logo.png';

export const BrandMark: React.FC<{ variant?: 'light' | 'dark'; className?: string }> = ({
  variant = 'dark',
  className = 'w-10 h-10',
}) => {
  const [imgError, setImgError] = useState(false);
  const strokeColor = variant === 'light' ? '#FFFFFF' : '#1B3B96';
  const fillBg = variant === 'light' ? 'rgba(255,255,255,0.12)' : '#FFFFFF';
  const ringColor = variant === 'light' ? 'rgba(255,255,255,0.35)' : '#1B3B96';

  if (!imgError) {
    return (
      <img
        src={BLUEFAIRLY_LOGO_URL}
        alt="BlueFairly"
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`${className} object-contain shrink-0`}
      />
    );
  }

  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="24" cy="24" r="22" fill={fillBg} stroke={ringColor} strokeWidth="2" />
      <circle cx="24" cy="24" r="18" stroke={ringColor} strokeWidth="1" strokeDasharray="2 2" opacity="0.6" />
      {/* Open book + crest wing motif */}
      <path
        d="M13 28.5C15.8 27 19.6 27 24 29.2C28.4 27 32.2 27 35 28.5V17.5C32.2 16 28.4 16 24 18.2C19.6 16 15.8 16 13 17.5V28.5Z"
        stroke={strokeColor}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M24 18.2V29.2" stroke={strokeColor} strokeWidth="1.6" strokeLinecap="round" />
      <path
        d="M24 13L25.1 15.2L27.5 15.5L25.7 17.1L26.2 19.5L24 18.3L21.8 19.5L22.3 17.1L20.5 15.5L22.9 15.2L24 13Z"
        fill={strokeColor}
        opacity="0.85"
      />
    </svg>
  );
};
