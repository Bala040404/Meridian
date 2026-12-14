import React, { useEffect, useState } from 'react';
import { Globe } from 'lucide-react';

interface FlagGraphicProps {
  isoAlpha2: string;
  alt: string;
  className?: string;
  compact?: boolean;
}

export const FlagGraphic: React.FC<FlagGraphicProps> = ({
  isoAlpha2,
  alt,
  className = '',
  compact = false,
}) => {
  const [hasError, setHasError] = useState(false);
  const src = `/flags/${isoAlpha2.toLowerCase()}.svg`;

  useEffect(() => {
    setHasError(false);
  }, [isoAlpha2]);

  if (hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#121C3E] text-blue-200/70 border border-blue-300/15 ${className}`}
        role="img"
        aria-label={alt}
      >
        <Globe className={compact ? 'w-4 h-4' : 'w-8 h-8 mb-1'} />
        {!compact && <span className="text-xs font-mono uppercase">{isoAlpha2}</span>}
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden bg-[#0E1633] border border-blue-200/15 ${className}`}
    >
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading={compact ? 'lazy' : 'eager'}
        onError={() => setHasError(true)}
        className="w-full h-full object-cover block select-none"
      />
    </div>
  );
};
