import { CategoryGrid } from '@/components/shared/category-grid';
import { ContactInfoStrip } from '@/components/shared/contact-info-strip';
import { FaqSection } from '@/components/shared/faq-section';
import { HeroSlider } from '@/components/shared/hero-slider';
import { InstagramGallery } from '@/components/shared/instagram-gallery';
import { NewsletterBanner } from '@/components/shared/newsletter-banner';
import { ProductSection } from '@/components/shared/product-section';
import { Testimonials } from '@/components/shared/testimonials';
import { WhyChooseUs } from '@/components/shared/why-choose-us';
import { apiFetch } from '@/lib/api';
import type { ApiListResponse, ApiResponse, Banner, Category, Product, Settings } from '@/types';

export const revalidate = 60;

async function getHomeData() {
  const [banners, categories, trending, bestSellers, newArrivals, featured, settings] =
    await Promise.all([
      apiFetch<ApiResponse<Banner[]>>('/banners', { params: { position: 'HOME_DESKTOP' } }).catch(
        () => ({ data: [] }),
      ),
      apiFetch<ApiResponse<Category[]>>('/categories').catch(() => ({ data: [] })),
      apiFetch<ApiListResponse<Product>>('/products', { params: { isTrending: true, limit: 8 } }).catch(
        () => ({ data: [] }),
      ),
      apiFetch<ApiListResponse<Product>>('/products', { params: { isBestSeller: true, limit: 8 } }).catch(
        () => ({ data: [] }),
      ),
      apiFetch<ApiListResponse<Product>>('/products', { params: { isNewArrival: true, limit: 8 } }).catch(
        () => ({ data: [] }),
      ),
      apiFetch<ApiListResponse<Product>>('/products', { params: { isFeatured: true, limit: 8 } }).catch(
        () => ({ data: [] }),
      ),
      apiFetch<ApiResponse<Settings>>('/settings').catch(() => ({ data: null })),
    ]);

  return {
    banners: banners.data,
    categories: categories.data,
    trending: trending.data,
    bestSellers: bestSellers.data,
    newArrivals: newArrivals.data,
    featured: featured.data,
    settings: settings.data,
  };
}

export default async function HomePage() {
  const { banners, categories, trending, bestSellers, newArrivals, featured, settings } =
    await getHomeData();

  return (
    <>
      <HeroSlider banners={banners} />
      <CategoryGrid categories={categories} />
      <ProductSection
        eyebrow="Trending Now"
        title="What everyone's adding to cart"
        products={trending}
        viewAllHref="/products?isTrending=true"
      />
      <ProductSection
        eyebrow="Customer Favourites"
        title="Best Sellers"
        products={bestSellers}
        viewAllHref="/products?isBestSeller=true"
      />
      <ProductSection
        eyebrow="Just Landed"
        title="New Arrivals"
        products={newArrivals}
        viewAllHref="/products?isNewArrival=true"
      />
      <ProductSection
        eyebrow="Featured Collection"
        title="Editor's Picks"
        products={featured}
        viewAllHref="/products?isFeatured=true"
      />
      <WhyChooseUs />
      <Testimonials />
      <FaqSection />
      <NewsletterBanner />
      <InstagramGallery handle={`@${(settings?.siteName || 'beautystore').toLowerCase().replace(/\s+/g, '')}`} />
      <ContactInfoStrip settings={settings} />
    </>
  );
}
