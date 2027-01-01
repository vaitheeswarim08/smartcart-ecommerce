import { ArrowRight, X } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useCompare } from '../context/CompareContext';
import { formatPrice } from '../utils/format';

export function CompareBar() {
  const { items, removeFromCompare, clearCompare } = useCompare();
  const location = useLocation();

  if (items.length === 0 || location.pathname === '/compare') return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-[#e2e4e8] bg-white/95 shadow-lg backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-4 py-2.5 sm:px-6">
        <div className="flex min-w-0 items-center gap-3 overflow-x-auto">
          <span className="hidden text-xs font-medium text-[#4a4f5a] whitespace-nowrap sm:inline">
            Selected ({items.length}/4):
          </span>
          {items.map((item) => (
            <div
              key={item.id}
              className="flex shrink-0 items-center gap-2 rounded-lg border border-[#e2e4e8] bg-[#f6f6f4] pl-2.5 pr-1.5 py-1 text-xs"
            >
              <span className="max-w-[110px] truncate font-medium text-[#111317] sm:max-w-[150px]">
                {item.name}
              </span>
              <span className="hidden font-mono text-[#686e7a] tabular-nums sm:inline">
                {formatPrice(item.price)}
              </span>
              <button
                type="button"
                onClick={() => removeFromCompare(item.id)}
                aria-label={`Remove ${item.name} from comparison`}
                className="rounded p-0.5 text-[#686e7a] hover:bg-white hover:text-[#111317]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={clearCompare}
            className="hidden rounded-lg px-3 py-2 text-xs font-medium text-[#686e7a] hover:text-[#111317] sm:inline"
          >
            Clear
          </button>
          <Link
            to="/compare"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1d4ed8] px-4 py-2 text-xs font-medium text-white hover:bg-[#1e40af] whitespace-nowrap shrink-0"
          >
            <span>Compare Now</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
