import { useState } from 'react';
import { Mountain } from 'lucide-react';

interface EditorialImageProps {
  src: string;
  alt: string;
  label?: string;
  aspectClass?: string;
  className?: string;
}

export function EditorialImage({
  src,
  alt,
  label,
  aspectClass = 'aspect-[4/3]',
  className = '',
}: EditorialImageProps) {
  const [hasError, setHasError] = useState(false);

  return (
    <figure className={`flex flex-col ${className}`}>
      <div
        className={`relative w-full overflow-hidden rounded-lg border border-[#E2E6E0] bg-[#EDF0EC] ${aspectClass}`}
      >
        {!hasError ? (
          <img
            src={src}
            alt={alt}
            referrerPolicy="no-referrer"
            onError={() => setHasError(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#EDF0EC] to-[#E2E8E1] p-6 text-center">
            <Mountain className="h-8 w-8 text-[#14532D]/50" strokeWidth={1.5} />
            <p className="max-w-xs text-sm font-medium text-[#374151]">{alt}</p>
          </div>
        )}
      </div>
      {label && (
        <figcaption className="mt-2.5 text-xs font-medium text-[#374151]">
          {label}
        </figcaption>
      )}
    </figure>
  );
}
