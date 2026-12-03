import { useState } from 'react';
import { Sun } from 'lucide-react';

interface PortalImageProps {
  src: string;
  alt: string;
  className?: string;
}

export function PortalImage({ src, alt, className = '' }: PortalImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-emerald-50 via-slate-100 to-emerald-100 text-emerald-800 p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Sun className="w-8 h-8 mb-2 text-emerald-700" strokeWidth={1.5} />
        <span className="text-xs font-medium text-slate-700 max-w-[22ch]">{alt}</span>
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
