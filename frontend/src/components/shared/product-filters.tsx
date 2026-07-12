'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { SlidersHorizontal, X } from 'lucide-react';
import { useState } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { Category } from '@/types';

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'name_asc', label: 'Name: A-Z' },
  { value: 'name_desc', label: 'Name: Z-A' },
];

export function ProductFilters({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');

  const updateParams = (updates: Record<string, string | undefined>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([key, value]) => {
      if (value) params.set(key, value);
      else params.delete(key);
    });
    params.delete('page');
    router.push(`/products?${params.toString()}`);
  };

  const activeCategory = searchParams.get('category') || '';
  const activeSort = searchParams.get('sort') || 'newest';
  const hasFilters = searchParams.toString().length > 0;

  const filterContent = (
    <div className="flex flex-col gap-6">
      <div>
        <p className="text-sm font-semibold text-ink mb-3">Category</p>
        <div className="flex flex-col gap-1.5">
          <button
            onClick={() => updateParams({ category: undefined })}
            className={`text-left text-sm py-1.5 ${!activeCategory ? 'text-rose-600 font-medium' : 'text-ink-light'}`}
          >
            All Categories
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => updateParams({ category: c.slug })}
              className={`text-left text-sm py-1.5 ${activeCategory === c.slug ? 'text-rose-600 font-medium' : 'text-ink-light'}`}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="text-sm font-semibold text-ink mb-3">Price Range</p>
        <div className="flex items-center gap-2">
          <Input
            type="number"
            placeholder="Min"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            className="h-9 text-sm"
          />
          <span className="text-ink-muted">-</span>
          <Input
            type="number"
            placeholder="Max"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="h-9 text-sm"
          />
        </div>
        <Button
          size="sm"
          variant="outline"
          className="mt-2 w-full"
          onClick={() => updateParams({ minPrice: minPrice || undefined, maxPrice: maxPrice || undefined })}
        >
          Apply
        </Button>
      </div>

      {hasFilters && (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            setMinPrice('');
            setMaxPrice('');
            router.push('/products');
          }}
          className="text-rose-600"
        >
          <X className="h-3.5 w-3.5 mr-1" /> Clear all filters
        </Button>
      )}
    </div>
  );

  return (
    <>
      <div className="flex items-center justify-between mb-6 lg:hidden">
        <Button variant="outline" size="sm" onClick={() => setMobileOpen(true)}>
          <SlidersHorizontal className="h-4 w-4 mr-2" /> Filters
        </Button>
        <SortSelect activeSort={activeSort} onChange={(v) => updateParams({ sort: v })} />
      </div>

      <div className="hidden lg:block">
        <div className="flex justify-end mb-6">
          <SortSelect activeSort={activeSort} onChange={(v) => updateParams({ sort: v })} />
        </div>
        {filterContent}
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-ink/40" onClick={() => setMobileOpen(false)} />
          <div className="absolute right-0 top-0 h-full w-80 max-w-[85vw] bg-white p-6 overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <p className="font-display text-lg">Filters</p>
              <button onClick={() => setMobileOpen(false)} aria-label="Close filters">
                <X className="h-5 w-5" />
              </button>
            </div>
            {filterContent}
          </div>
        </div>
      )}
    </>
  );
}

function SortSelect({ activeSort, onChange }: { activeSort: string; onChange: (v: string) => void }) {
  return (
    <Select value={activeSort} onValueChange={onChange}>
      <SelectTrigger className="w-48">
        <SelectValue placeholder="Sort by" />
      </SelectTrigger>
      <SelectContent>
        {SORT_OPTIONS.map((opt) => (
          <SelectItem key={opt.value} value={opt.value}>
            {opt.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
