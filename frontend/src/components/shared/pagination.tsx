'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { PaginationMeta } from '@/types';

export function Pagination({ meta, basePath }: { meta: PaginationMeta; basePath: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  if (meta.totalPages <= 1) return null;

  const goToPage = (page: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', String(page));
    router.push(`${basePath}?${params.toString()}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const pages = Array.from({ length: meta.totalPages }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === meta.totalPages || Math.abs(p - meta.page) <= 1,
  );

  return (
    <div className="flex items-center justify-center gap-2 mt-12">
      <button
        onClick={() => goToPage(meta.page - 1)}
        disabled={!meta.hasPrevPage}
        className="h-9 w-9 flex items-center justify-center rounded-full border border-ink/15 disabled:opacity-30"
        aria-label="Previous page"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>

      {pages.map((p, i) => (
        <div key={p} className="flex items-center gap-2">
          {i > 0 && pages[i - 1] !== p - 1 && <span className="text-ink-muted">…</span>}
          <button
            onClick={() => goToPage(p)}
            className={`h-9 w-9 rounded-full text-sm font-medium ${
              p === meta.page ? 'bg-ink text-cream' : 'text-ink hover:bg-ink/5'
            }`}
          >
            {p}
          </button>
        </div>
      ))}

      <button
        onClick={() => goToPage(meta.page + 1)}
        disabled={!meta.hasNextPage}
        className="h-9 w-9 flex items-center justify-center rounded-full border border-ink/15 disabled:opacity-30"
        aria-label="Next page"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  );
}
