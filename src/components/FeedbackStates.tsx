import { AlertCircle, PackageOpen, X } from 'lucide-react';
import { useState } from 'react';
import { useAppMeta } from '../context/AppMetaContext';

export function DemoNotice() {
  const { meta } = useAppMeta();
  const [dismissed, setDismissed] = useState(false);

  if (!meta || meta.mode === 'mongodb' || dismissed) return null;

  return (
    <div className="border-b border-[#e2e4e8] bg-[#efefe9] text-[#4a4f5a]">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-4 py-2 text-xs sm:px-6">
        <p className="truncate">
          <strong className="font-semibold text-[#111317]">Demo Mode</strong>
          <span aria-hidden="true"> · </span>
          <span>
            {meta.detail ||
              'Exploring temporary in-memory sample data. Connect MongoDB Atlas (MONGODB_URI) for persistent cloud storage.'}
          </span>
        </p>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss demo notice"
          className="shrink-0 p-1 text-[#686e7a] hover:text-[#111317]"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

export function LoadingState({ label = 'Loading catalog...' }: { label?: string }) {
  return (
    <div className="flex min-h-[260px] flex-col items-center justify-center gap-3 py-12 text-center">
      <div
        className="h-7 w-7 animate-spin rounded-full border-2 border-[#d4d7de] border-t-[#1d4ed8]"
        role="status"
        aria-label={label}
      />
      <p className="text-sm text-[#686e7a]">{label}</p>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-[#e2e4e8] bg-white px-6 py-14 text-center">
      <PackageOpen className="mb-3 h-8 w-8 stroke-[1.4] text-[#686e7a]" aria-hidden="true" />
      <h3 className="font-display text-lg font-semibold text-[#111317]">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-[#686e7a]">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-xl border border-[#f1c4c4] bg-white px-6 py-10 text-center"
    >
      <AlertCircle className="mb-2.5 h-7 w-7 text-[#b91c1c]" aria-hidden="true" />
      <p className="text-sm font-medium text-[#111317]">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 rounded-lg border border-[#e2e4e8] bg-white px-4 py-2 text-xs font-medium text-[#111317] hover:bg-[#f6f6f4]"
        >
          Try again
        </button>
      )}
    </div>
  );
}
