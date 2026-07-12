'use client';

import Image from 'next/image';
import { useState } from 'react';
import { assetUrl } from '@/lib/api';
import { cn } from '@/lib/utils';
import type { ProductImage } from '@/types';

export function ProductGallery({ images, productName }: { images: ProductImage[]; productName: string }) {
  const sorted = [...images].sort((a, b) => a.sortOrder - b.sortOrder);
  const [active, setActive] = useState(sorted[0]?.id || '');
  const [zoomStyle, setZoomStyle] = useState<React.CSSProperties>({});
  const [zooming, setZooming] = useState(false);

  const activeImage = sorted.find((i) => i.id === active) || sorted[0];

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomStyle({ transformOrigin: `${x}% ${y}%` });
  };

  if (!sorted.length) {
    return <div className="aspect-square rounded-2xl bg-beige-light" />;
  }

  return (
    <div className="flex flex-col-reverse md:flex-row gap-4">
      <div className="flex md:flex-col gap-3">
        {sorted.map((img) => (
          <button
            key={img.id}
            onClick={() => setActive(img.id)}
            className={cn(
              'relative h-16 w-16 md:h-20 md:w-20 shrink-0 rounded-lg overflow-hidden border-2 transition-colors',
              active === img.id ? 'border-rose-500' : 'border-transparent',
            )}
          >
            <Image src={assetUrl(img.url)} alt={img.altText || productName} fill className="object-cover" />
          </button>
        ))}
      </div>

      <div
        className="relative flex-1 aspect-square rounded-2xl overflow-hidden bg-beige-light cursor-zoom-in"
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setZooming(true)}
        onMouseLeave={() => setZooming(false)}
      >
        {activeImage && (
          <Image
            src={assetUrl(activeImage.url)}
            alt={activeImage.altText || productName}
            fill
            priority
            className={cn('object-cover transition-transform duration-200', zooming && 'scale-[1.8]')}
            style={zooming ? zoomStyle : undefined}
          />
        )}
      </div>
    </div>
  );
}
