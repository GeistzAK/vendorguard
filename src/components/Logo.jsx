import React from 'react';

const Logo = ({ className = "w-6 h-6 text-neon" }) => (
  <svg 
    viewBox="0 0 120 120" 
    fill="none" 
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    <path 
      fill="currentColor"
      fillRule="evenodd" 
      clipRule="evenodd" 
      d="M20 20 H50 L60 40 L70 20 H100 V40 H60 V60 H80 L60 100 L20 40 V20 Z M40 40 L60 75 L75 50 H60 V40 H40 Z" 
    />
    <path 
      fill="currentColor"
      d="M25 20 H45 L60 45 L95 20 H95 V35 H55 Z"
      opacity="0"
    />
    {/* Highly geometric stylized VG logo matching the provided image */}
    <path
      fill="currentColor"
      d="M20 20h22.5l5.5 8h22l-10 15h15v-23h25v35h-15l-10-15h-15l15 25h-15l-25-35h15l10 15-20 30-20-30v-25z"
      style={{display: 'none'}}
    />
    <path
      fill="currentColor"
      d="M25 15 L 45 15 L 60 40 L 95 15 L 95 35 L 75 35 L 75 45 L 95 45 L 95 80 L 60 110 L 25 80 Z"
      style={{display: 'none'}}
    />
    <path
      fill="currentColor"
      d="M20 20 h22 l10 15 c0 0, 10 -15, 10 -15 h38 v20 h-30 v15 h15 l-25 45 l-40 -60 v-20 z m20 20 v25 l20 30 l15 -25 h-15 v-15 h30 v-15 h-30 l-10 -15 l-10 15 z"
      fillRule="evenodd"
    />
  </svg>
);

export default Logo;
