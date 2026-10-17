import React from 'react';
import { Image as ImageIcon } from 'lucide-react';

interface PlaceholderImageProps {
  label: string;
  sublabel?: string;
  aspect?: '16:9' | '4:3' | '1:1' | '3:2' | 'portrait';
  accent?: 'orange' | 'green' | 'neutral';
  className?: string;
}

export const PlaceholderImage: React.FC<PlaceholderImageProps> = ({
  label,
  sublabel,
  aspect = '16:9',
  accent = 'neutral',
  className = '',
}) => {
  const aspectClasses = {
    '16:9': 'aspect-video',
    '4:3': 'aspect-[4/3]',
    '1:1': 'aspect-square',
    '3:2': 'aspect-[3/2]',
    portrait: 'aspect-[3/4]',
  }[aspect];

  const accentStyles = {
    orange: 'border-[#ea580c]/30 bg-gradient-to-br from-[#1c202a] to-[#261912] text-[#ea580c]',
    green: 'border-[#10b981]/30 bg-gradient-to-br from-[#1c202a] to-[#12241d] text-[#10b981]',
    neutral: 'border-[#262b37] bg-gradient-to-br from-[#161920] to-[#1c202a] text-[#9ca3af]',
  }[accent];

  return (
    <div
      className={`w-full ${aspectClasses} rounded-xl border border-dashed flex flex-col items-center justify-center p-6 text-center select-none relative overflow-hidden group transition-all duration-300 ${accentStyles} ${className}`}
    >
      {/* Decorative grid pattern in background */}
      <div className="absolute inset-0 opacity-[0.04] bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px]"></div>

      <div className="relative z-10 flex flex-col items-center max-w-sm space-y-2">
        <div className="w-10 h-10 rounded-lg bg-[#0f1115]/60 flex items-center justify-center border border-current/20 shadow-sm">
          <ImageIcon className="w-5 h-5" />
        </div>
        <p className="font-condensed text-base sm:text-lg font-bold tracking-wide uppercase text-[#f3f4f6]">
          {label}
        </p>
        {sublabel && (
          <p className="text-xs text-[#9ca3af] leading-tight">
            {sublabel}
          </p>
        )}
        <span className="text-[10px] uppercase tracking-wider font-mono px-2 py-0.5 rounded bg-[#0f1115]/70 text-[#9ca3af] border border-[#262b37]">
          Placeholder
        </span>
      </div>
    </div>
  );
};
