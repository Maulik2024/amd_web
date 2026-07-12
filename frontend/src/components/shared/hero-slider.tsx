'use client';

import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';
import Image from 'next/image';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { assetUrl } from '@/lib/api';
import type { Banner } from '@/types';
import { Button } from '../ui/button';

export function HeroSlider({ banners }: { banners: Banner[] }) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true }, [
    Autoplay({ delay: 5500, stopOnInteraction: false }),
  ]);
  const [selected, setSelected] = useState(0);

  const onSelect = useCallback(() => {
    if (emblaApi) setSelected(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on('select', onSelect);
  }, [emblaApi, onSelect]);

  if (!banners.length) {
    return (
      <section className="relative overflow-hidden bg-beige-light">
        <div className="glow-blob w-80 h-80 -top-10 -left-10 animate-glow" />
        <div className="glow-blob w-96 h-96 -bottom-20 -right-10 animate-glow" />
        <div className="container-px py-24 md:py-36 relative text-center max-w-2xl mx-auto">
          <p className="eyebrow mb-4">Personal Care &amp; Beauty</p>
          <h1 className="font-display text-4xl md:text-6xl leading-tight text-ink mb-6">
            Radiance, sourced <em className="text-rose-600">responsibly.</em>
          </h1>
          <p className="text-ink-light mb-8">
            Discover premium skincare, haircare and wellness essentials — curated for your business.
          </p>
          <Button asChild variant="primary" size="lg">
            <Link href="/products">Shop the Collection</Link>
          </Button>
        </div>
      </section>
    );
  }

  return (
    <section className="relative">
      <div className="overflow-hidden" ref={emblaRef}>
        <div className="flex">
          {banners.map((banner) => (
            <div key={banner.id} className="relative flex-[0_0_100%] min-w-0">
              <Link href={banner.link || '/products'} className="block relative h-[420px] md:h-[560px] bg-beige-light">
                <Image
                  src={assetUrl(banner.image)}
                  alt={banner.title}
                  fill
                  priority
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/50 via-ink/10 to-transparent" />
                <div className="absolute inset-0 flex flex-col justify-end pb-16 container-px">
                  <p className="eyebrow !text-rose-200 mb-3">Featured</p>
                  <h2 className="font-display text-3xl md:text-5xl text-white max-w-xl mb-2">
                    {banner.title}
                  </h2>
                  {banner.subtitle && <p className="text-white/85 max-w-md">{banner.subtitle}</p>}
                </div>
              </Link>
            </div>
          ))}
        </div>
      </div>

      {banners.length > 1 && (
        <>
          <button
            onClick={() => emblaApi?.scrollPrev()}
            className="hidden md:flex absolute left-4 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-white/90 items-center justify-center shadow-soft"
            aria-label="Previous slide"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            onClick={() => emblaApi?.scrollNext()}
            className="hidden md:flex absolute right-4 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-white/90 items-center justify-center shadow-soft"
            aria-label="Next slide"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
          <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex gap-2">
            {banners.map((_, i) => (
              <button
                key={i}
                onClick={() => emblaApi?.scrollTo(i)}
                aria-label={`Go to slide ${i + 1}`}
                className={`h-1.5 rounded-full transition-all ${i === selected ? 'w-6 bg-white' : 'w-1.5 bg-white/50'}`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
