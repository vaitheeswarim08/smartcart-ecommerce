import { Package } from 'lucide-react';
import { useState } from 'react';
import { resolveAssetUrl } from '../utils/format';

interface ProductImageProps {
  src: string;
  alt: string;
  aspectClass?: string;
  className?: string;
  categoryLabel?: string;
}

export function ProductImage({
  src,
  alt,
  aspectClass = 'aspect-[4/3]',
  className = '',
  categoryLabel,
}: ProductImageProps) {
  const [failed, setFailed] = useState(false);
  const resolvedSrc = resolveAssetUrl(src);

  return (
    <div
      className={`relative overflow-hidden bg-[#ecece8] ${aspectClass} ${className}`}
    >
      {!failed && resolvedSrc ? (
        <img
          src={resolvedSrc}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          loading="lazy"
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#efefe9] to-[#e2e4e8] px-4 text-center text-[#686e7a]">
          <Package className="h-7 w-7 stroke-[1.5]" aria-hidden="true" />
          <span className="text-xs font-medium text-[#4a4f5a] line-clamp-2">
            {categoryLabel || alt}
          </span>
        </div>
      )}
    </div>
  );
}
