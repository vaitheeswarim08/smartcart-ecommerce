import { Check, Heart, Scale } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCompare } from '../context/CompareContext';
import { useWishlist } from '../context/WishlistContext';
import type { Product } from '../types';
import {
  calculateSavingsPercent,
  formatPrice,
  getAvailabilityClass,
  getAvailabilityLabel,
} from '../utils/format';
import { ProductImage } from './ProductImage';
import { RatingStars } from './RatingStars';

interface ProductCardProps {
  product: Product;
  showReasons?: boolean;
}

export function ProductCard({ product, showReasons = false }: ProductCardProps) {
  const { isSelected, toggleCompare } = useCompare();
  const { isSaved, toggleWishlist } = useWishlist();

  const comparing = isSelected(product.id);
  const saved = isSaved(product.id);
  const savings = calculateSavingsPercent(product.price, product.originalPrice);

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-[#e2e4e8] bg-white transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <Link to={`/products/${product.id}`} className="block focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8]">
        <ProductImage
          src={product.image}
          alt={product.name}
          categoryLabel={product.categoryName}
          aspectClass="aspect-[4/3]"
        />
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-xs text-[#686e7a]">
          <span className="truncate font-medium text-[#4a4f5a]">{product.brand}</span>
          <span className="whitespace-nowrap shrink-0">{product.categoryName}</span>
        </div>

        <Link
          to={`/products/${product.id}`}
          className="mt-1.5 font-display text-[16px] font-semibold leading-snug text-[#111317] hover:text-[#1d4ed8] line-clamp-2"
        >
          {product.name}
        </Link>

        <div className="mt-2 flex items-center gap-2 text-xs">
          <RatingStars rating={product.rating} reviewCount={product.reviewCount} showCount />
          <span aria-hidden="true" className="text-[#c9cdd4]">·</span>
          <span className={`font-medium whitespace-nowrap ${getAvailabilityClass(product.availability)}`}>
            {getAvailabilityLabel(product.availability)}
          </span>
        </div>

        {showReasons && product.matchReasons && product.matchReasons.length > 0 && (
          <p className="mt-2 text-xs text-[#4a4f5a] line-clamp-1">
            {product.matchReasons.join(' · ')}
          </p>
        )}

        <div className="mt-auto pt-4">
          <div className="flex items-baseline justify-between gap-2 border-t border-[#efefe9] pt-3">
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-[15px] font-medium tabular-nums text-[#111317]">
                {formatPrice(product.price)}
              </span>
              {product.originalPrice && (
                <span className="font-mono text-xs tabular-nums text-[#686e7a] line-through">
                  {formatPrice(product.originalPrice)}
                </span>
              )}
              {savings && (
                <span className="text-xs font-medium text-[#047857] tabular-nums">
                  −{savings}%
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => void toggleWishlist(product.id, product.name)}
                aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
                aria-pressed={saved}
                className={`flex h-9 w-9 items-center justify-center rounded-lg border transition-colors ${
                  saved
                    ? 'border-[#111317] bg-[#111317] text-white'
                    : 'border-[#e2e4e8] bg-white text-[#4a4f5a] hover:border-[#111317] hover:text-[#111317]'
                }`}
              >
                <Heart className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => toggleCompare(product)}
                aria-label={comparing ? `Remove ${product.name} from comparison` : `Add ${product.name} to comparison`}
                aria-pressed={comparing}
                className={`flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  comparing
                    ? 'border-[#1d4ed8] bg-[#1d4ed8] text-white'
                    : 'border-[#e2e4e8] bg-white text-[#111317] hover:border-[#1d4ed8] hover:text-[#1d4ed8]'
                }`}
              >
                {comparing ? (
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Scale className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{comparing ? 'Added' : 'Compare'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
