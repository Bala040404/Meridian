/*
 * Meridian — Geography Game & Study Atlas
 * Copyright (C) 2026 Balakumar
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program. If not, see <https://www.gnu.org/licenses/>.
 */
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
