import React, { useState } from 'react';
import { Wallet } from 'lucide-react';

interface ResilientImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export const ResilientImage: React.FC<ResilientImageProps> = ({
  src,
  alt,
  className = '',
  fallbackLabel,
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 via-emerald-50/60 to-slate-200 text-slate-600 dark:from-slate-800 dark:via-emerald-950/30 dark:to-slate-900 dark:text-slate-300 ${className}`}
        role="img"
        aria-label={alt}
      >
        <Wallet className="h-7 w-7 text-emerald-600 dark:text-emerald-400" />
        {fallbackLabel && (
          <span className="mt-2 max-w-[85%] truncate text-xs font-medium">{fallbackLabel}</span>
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
};
