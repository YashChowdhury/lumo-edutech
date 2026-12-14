import React from 'react';
import type { GlowBuddyConfig } from '../types/lumo';

interface LumiMascotProps {
  size?: number;
  buddy?: Partial<GlowBuddyConfig>;
  animate?: boolean;
  mood?: 'happy' | 'thinking' | 'cheering';
  className?: string;
}

export const LumiMascot: React.FC<LumiMascotProps> = ({
  size = 64,
  buddy,
  animate = true,
  mood = 'happy',
  className = '',
}) => {
  const bodyColor = buddy?.color || '#F5A623';
  const hat = buddy?.hat || 'None';
  const glasses = buddy?.glasses || 'None';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      className={`${animate ? 'animate-float-slow' : ''} ${className}`}
      aria-label="Lumi the Glowwood Firefly"
    >
      {/* Ambient glow */}
      <circle cx="50" cy="54" r="42" fill={bodyColor} fillOpacity="0.16" />
      {/* Wings */}
      <ellipse
        cx="27"
        cy="38"
        rx="18"
        ry="11"
        transform="rotate(-24 27 38)"
        fill="#BAE6FD"
        fillOpacity="0.82"
      />
      <ellipse
        cx="73"
        cy="38"
        rx="18"
        ry="11"
        transform="rotate(24 73 38)"
        fill="#BAE6FD"
        fillOpacity="0.82"
      />
      {/* Firefly body */}
      <circle cx="50" cy="54" r="24" fill={bodyColor} />
      <ellipse cx="50" cy="64" rx="16" ry="12" fill="#FEF08A" fillOpacity="0.7" />
      {/* Eyes */}
      <circle cx="42" cy="49" r="3.4" fill="#151B3B" />
      <circle cx="58" cy="49" r="3.4" fill="#151B3B" />
      <circle cx="43" cy="47.8" r="1.1" fill="#FFFFFF" />
      <circle cx="59" cy="47.8" r="1.1" fill="#FFFFFF" />
      {/* Smile */}
      {mood === 'cheering' ? (
        <path d="M42 57 Q50 65 58 57" stroke="#151B3B" strokeWidth="2.8" strokeLinecap="round" fill="none" />
      ) : mood === 'thinking' ? (
        <circle cx="50" cy="58" r="2.6" fill="#151B3B" />
      ) : (
        <path d="M44 57 Q50 62 56 57" stroke="#151B3B" strokeWidth="2.6" strokeLinecap="round" fill="none" />
      )}
      {/* Optional Glasses */}
      {glasses === 'Round' && (
        <g stroke="#151B3B" strokeWidth="2">
          <circle cx="42" cy="49" r="6.5" fill="none" />
          <circle cx="58" cy="49" r="6.5" fill="none" />
          <line x1="48.5" y1="49" x2="51.5" y2="49" />
        </g>
      )}
      {/* Optional Hats */}
      {hat === 'Crown' && (
        <path d="M36 31 L40 20 L50 26 L60 20 L64 31 Z" fill="#FDE047" stroke="#D97706" strokeWidth="1.5" />
      )}
      {hat === 'Wizard' && (
        <g>
          <path d="M32 32 L50 8 L68 32 Z" fill="#6366F1" />
          <ellipse cx="50" cy="32" rx="22" ry="4.5" fill="#4F46E5" />
          <circle cx="50" cy="21" r="2.5" fill="#FDE047" />
        </g>
      )}
      {hat === 'Cap' && (
        <g>
          <path d="M32 33 Q50 18 68 33 Z" fill="#0EA5E9" />
          <rect x="46" y="30" width="24" height="4" rx="2" fill="#0284C7" />
        </g>
      )}
    </svg>
  );
};
