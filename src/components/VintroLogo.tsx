import React from 'react';

const VintroLogo: React.FC<{ className?: string }> = ({ className = "h-12" }) => (
  <svg 
    viewBox="0 0 400 160" 
    className={className} 
    xmlns="http://www.w3.org/2000/svg" 
    fill="none"
    role="img"
    aria-label="Vintro Logo"
  >
    {/* Stars/Sparkles - Black */}
    <path d="M 30,105 L 35,90 L 40,105 L 55,110 L 40,115 L 35,130 L 30,115 L 15,110 Z" fill="#0A1A22" />
    <path d="M 360,50 L 365,35 L 370,50 L 385,55 L 370,60 L 365,75 L 360,60 L 345,55 Z" fill="#0A1A22" />
    <path d="M 60,45 L 63,38 L 66,45 L 73,48 L 66,51 L 63,58 L 60,51 L 53,48 Z" fill="#0A1A22" />

    {/* Orbit Ring - Tilted Ellipse */}
    <ellipse 
      cx="200" cy="80" 
      rx="175" ry="55" 
      stroke="#0A1A22" 
      strokeWidth="8" 
      transform="rotate(-5 200 80)"
    />

    {/* Text - Shadow Layer (Offset for 3D effect) */}
    <text 
      x="200" y="115" 
      textAnchor="middle" 
      fontFamily="Arial, Helvetica, sans-serif" 
      fontWeight="900" 
      fontSize="100" 
      fill="#0A1A22"
      letterSpacing="-3"
      transform="translate(8, 8)"
      style={{ userSelect: 'none' }}
    >
      vintro
    </text>

    {/* Text - Main Layer (Yellow Face) */}
    <text 
      x="200" y="115" 
      textAnchor="middle" 
      fontFamily="Arial, Helvetica, sans-serif" 
      fontWeight="900" 
      fontSize="100" 
      fill="#F5C518" 
      stroke="#0A1A22"
      strokeWidth="3"
      letterSpacing="-3"
      style={{ userSelect: 'none' }}
    >
      vintro
    </text>
  </svg>
);

export default VintroLogo;