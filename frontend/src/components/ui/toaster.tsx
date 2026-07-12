'use client';

import { CheckCircle2, X, XCircle } from 'lucide-react';
import { useToastStore } from '@/store/toast-store';
import { cn } from '@/lib/utils';

export function Toaster() {
  const { toasts, dismiss } = useToastStore();

  if (!toasts.length) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 w-full max-w-sm">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={cn(
            'flex items-start gap-3 rounded-xl border bg-white p-4 shadow-soft animate-fade-up',
            t.variant === 'error' && 'border-red-200',
            t.variant === 'success' && 'border-emerald-200',
            (!t.variant || t.variant === 'default') && 'border-ink/10',
          )}
        >
          {t.variant === 'success' && <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />}
          {t.variant === 'error' && <XCircle className="h-5 w-5 text-red-600 shrink-0" />}
          <div className="flex-1">
            <p className="text-sm font-medium text-ink">{t.title}</p>
            {t.description && <p className="text-xs text-ink-muted mt-0.5">{t.description}</p>}
          </div>
          <button onClick={() => dismiss(t.id)} className="text-ink-muted hover:text-ink">
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
