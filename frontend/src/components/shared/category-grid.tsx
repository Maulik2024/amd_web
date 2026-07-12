import Image from 'next/image';
import Link from 'next/link';
import { assetUrl } from '@/lib/api';
import type { Category } from '@/types';

export function CategoryGrid({ categories }: { categories: Category[] }) {
  if (!categories.length) return null;

  return (
    <section className="container-px py-16 md:py-24">
      <div className="text-center mb-10">
        <p className="eyebrow mb-3">Shop by Category</p>
        <h2 className="font-display text-3xl md:text-4xl text-ink">Find your everyday ritual</h2>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
        {categories.slice(0, 10).map((category) => (
          <Link
            key={category.id}
            href={`/products?category=${category.slug}`}
            className="group text-center"
          >
            <div className="relative aspect-square rounded-2xl overflow-hidden bg-beige-light mb-3">
              <Image
                src={assetUrl(category.image)}
                alt={category.name}
                fill
                sizes="200px"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <p className="text-sm font-medium text-ink group-hover:text-rose-600 transition-colors">
              {category.name}
            </p>
            {category._count && (
              <p className="text-xs text-ink-muted">{category._count.products} products</p>
            )}
          </Link>
        ))}
      </div>
    </section>
  );
}
