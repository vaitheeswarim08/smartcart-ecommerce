import { Star } from 'lucide-react';

interface RatingStarsProps {
  rating: number;
  reviewCount?: number;
  size?: 'sm' | 'md';
  showCount?: boolean;
}

export function RatingStars({
  rating,
  reviewCount,
  size = 'sm',
  showCount = false,
}: RatingStarsProps) {
  const iconSize = size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4';
  const rounded = Math.round(rating);

  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
      <span className="inline-flex items-center gap-0.5" aria-label={`Rated ${rating.toFixed(1)} out of 5`}>
        {[1, 2, 3, 4, 5].map((index) => (
          <Star
            key={index}
            className={`${iconSize} ${
              index <= rounded ? 'fill-[#111317] text-[#111317]' : 'text-[#c9cdd4]'
            }`}
            aria-hidden="true"
          />
        ))}
      </span>
      <span className="font-mono text-xs font-medium tabular-nums text-[#111317]">
        {rating > 0 ? rating.toFixed(1) : 'New'}
      </span>
      {showCount && typeof reviewCount === 'number' && (
        <span className="text-xs text-[#686e7a] tabular-nums">({reviewCount})</span>
      )}
    </span>
  );
}
