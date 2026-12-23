import { useState } from 'react';
import { Scissors, User } from 'lucide-react';

interface SmartImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackType?: 'salon' | 'avatar' | 'haircut';
  fallbackLabel?: string;
}

export function SmartImage({
  src,
  alt,
  className = '',
  fallbackType = 'salon',
  fallbackLabel,
}: SmartImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#242424] via-[#1B1B1B] to-[#141414] text-[#C9A45C] select-none ${className}`}
        role="img"
        aria-label={alt}
      >
        {fallbackType === 'avatar' ? (
          <User className="w-5 h-5 opacity-80" />
        ) : (
          <Scissors className="w-6 h-6 opacity-70" />
        )}
        {fallbackLabel && fallbackType !== 'avatar' && (
          <span className="mt-1.5 px-2 text-center text-[11px] font-medium text-[#B5B5B5] truncate max-w-full">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
