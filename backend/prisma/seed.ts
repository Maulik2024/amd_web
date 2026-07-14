import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import slugify from 'slugify';

const prisma = new PrismaClient();

function slug(text: string) {
  return slugify(text, { lower: true, strict: true });
}

async function main() {
  console.log('Seeding database...');

  // ---- Admin ----
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@example.com';
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@123';
  const hashedPassword = await bcrypt.hash(adminPassword, 10);

  await prisma.admin.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      name: process.env.ADMIN_NAME || 'Store Admin',
      email: adminEmail,
      password: hashedPassword,
      role: 'SUPER_ADMIN',
    },
  });
  console.log(`Admin ready: ${adminEmail} / ${adminPassword}`);

  // ---- Settings ----
  const existingSettings = await prisma.settings.findFirst();
  if (!existingSettings) {
    await prisma.settings.create({
      data: {
        siteName: process.env.NEXT_PUBLIC_SITE_NAME || 'Amd Marketing',
        whatsappNumber: process.env.SELLER_WHATSAPP_NUMBER || '919999999999',
        contactPhone: process.env.SELLER_WHATSAPP_NUMBER || '919999999999',
        contactEmail: 'orders@beautystore.com',
        address: '123 Beauty Lane, Mumbai, Maharashtra, India',
        seoTitle: 'Amd Marketing - Premium Personal Care & Beauty Products',
        seoDescription:
          'Shop premium skincare, haircare and personal care products at wholesale prices for your business.',
        freeShippingText: 'Free shipping on bulk orders above Rs. 5000',
      },
    });
  }
  console.log('Settings ready');

  // ---- Categories ----
  const categoriesData = [
    { name: 'Face Care', description: 'Cleansers, serums, moisturizers and more for radiant skin' },
    { name: 'Skin Care', description: 'Complete skincare essentials for every skin type' },
    { name: 'Hair Care', description: 'Shampoos, conditioners, oils and hair treatments' },
    { name: 'Beard Care', description: 'Grooming essentials for beard and mustache care' },
    { name: 'Body Care', description: 'Lotions, scrubs and body care essentials' },
    { name: 'Bath Essentials', description: 'Soaps, shower gels and bath accessories' },
    { name: 'Oral Care', description: 'Toothpaste, mouthwash and dental hygiene products' },
    { name: 'Beauty Accessories', description: 'Brushes, applicators and beauty tools' },
    { name: 'Wellness', description: 'Health and wellness supplements and essentials' },
    { name: 'Personal Hygiene', description: 'Everyday hygiene essentials' },
  ];

  const categories = [];
  for (let i = 0; i < categoriesData.length; i++) {
    const c = categoriesData[i];
    const category = await prisma.category.upsert({
      where: { slug: slug(c.name) },
      update: {},
      create: {
        name: c.name,
        slug: slug(c.name),
        description: c.description,
        image: '/uploads/categories/placeholder.webp',
        sortOrder: i,
        isActive: true,
        seoTitle: `${c.name} - Amd Marketing`,
        seoDescription: c.description,
      },
    });
    categories.push(category);
  }
  console.log(`Seeded ${categories.length} categories`);

  // ---- Products ----
  const productTemplates = [
    { name: 'Vitamin C Brightening Serum', price: 599, stock: 120, category: 'Face Care', featured: true },
    { name: 'Hyaluronic Acid Moisturizer', price: 449, stock: 90, category: 'Face Care', trending: true },
    { name: 'Charcoal Deep Cleansing Face Wash', price: 249, stock: 200, category: 'Face Care', bestSeller: true },
    { name: 'Niacinamide 10% Serum', price: 399, stock: 150, category: 'Skin Care', newArrival: true },
    { name: 'Aloe Vera Soothing Gel', price: 199, stock: 180, category: 'Skin Care', bestSeller: true },
    { name: 'Sunscreen SPF 50 PA+++', price: 349, stock: 160, category: 'Skin Care', featured: true },
    { name: 'Argan Oil Hair Shampoo', price: 299, stock: 140, category: 'Hair Care', trending: true },
    { name: 'Keratin Smoothening Conditioner', price: 329, stock: 130, category: 'Hair Care' },
    { name: 'Onion Hair Growth Oil', price: 279, stock: 170, category: 'Hair Care', bestSeller: true },
    { name: 'Anti-Dandruff Hair Serum', price: 359, stock: 110, category: 'Hair Care', newArrival: true },
    { name: 'Beard Growth Oil', price: 299, stock: 95, category: 'Beard Care', trending: true },
    { name: 'Beard Wash Shampoo', price: 249, stock: 100, category: 'Beard Care' },
    { name: 'Beard Wax Styling Balm', price: 279, stock: 85, category: 'Beard Care', newArrival: true },
    { name: 'Shea Butter Body Lotion', price: 329, stock: 150, category: 'Body Care', featured: true },
    { name: 'Coffee Body Scrub', price: 299, stock: 120, category: 'Body Care', bestSeller: true },
    { name: 'Cocoa Butter Body Butter', price: 399, stock: 90, category: 'Body Care' },
    { name: 'Lavender Shower Gel', price: 249, stock: 200, category: 'Bath Essentials', trending: true },
    { name: 'Handmade Herbal Soap Pack of 3', price: 199, stock: 220, category: 'Bath Essentials' },
    { name: 'Bath Salts Relaxation Pack', price: 349, stock: 80, category: 'Bath Essentials', newArrival: true },
    { name: 'Activated Charcoal Toothpaste', price: 149, stock: 250, category: 'Oral Care', bestSeller: true },
    { name: 'Herbal Mouthwash', price: 179, stock: 160, category: 'Oral Care' },
    { name: 'Bamboo Toothbrush Set of 4', price: 199, stock: 140, category: 'Oral Care', trending: true },
    { name: 'Professional Makeup Brush Set', price: 799, stock: 60, category: 'Beauty Accessories', featured: true },
    { name: 'Silicone Beauty Blender', price: 149, stock: 180, category: 'Beauty Accessories' },
    { name: 'Facial Cleansing Brush', price: 349, stock: 90, category: 'Beauty Accessories', newArrival: true },
    { name: 'Multivitamin Gummies', price: 599, stock: 100, category: 'Wellness', trending: true },
    { name: 'Biotin Hair & Skin Supplement', price: 649, stock: 85, category: 'Wellness' },
    { name: 'Herbal Immunity Booster Tablets', price: 449, stock: 110, category: 'Wellness', bestSeller: true },
    { name: 'Antibacterial Hand Sanitizer 500ml', price: 129, stock: 300, category: 'Personal Hygiene', bestSeller: true },
    { name: 'Intimate Wash for Women', price: 219, stock: 140, category: 'Personal Hygiene' },
    { name: 'Deodorant Roll-On Pack of 2', price: 249, stock: 190, category: 'Personal Hygiene', trending: true },
    { name: 'Facial Tissue Box Pack of 6', price: 299, stock: 160, category: 'Personal Hygiene' },
  ];

  let skuCounter = 1000;
  for (const t of productTemplates) {
    const category = categories.find((c) => c.name === t.category)!;
    const productSlug = slug(t.name);
    const sku = `BP-${skuCounter++}`;

    const existing = await prisma.product.findUnique({ where: { slug: productSlug } });
    if (existing) continue;

    await prisma.product.create({
      data: {
        name: t.name,
        slug: productSlug,
        sku,
        shortDescription: `Premium quality ${t.name.toLowerCase()} for everyday personal care.`,
        description: `${t.name} is formulated with high-quality ingredients to deliver visible results. Suitable for regular use and safe for all skin and hair types. Ideal for retail and business bulk ordering.`,
        benefits: 'Deeply nourishes • Gentle on skin • Long-lasting effect • Dermatologically tested',
        ingredients: 'Aqua, Glycerin, Natural Extracts, Essential Oils, Vitamin E',
        howToUse: 'Apply the recommended amount as needed. For best results, use daily as part of your routine.',
        price: t.price,
        compareAtPrice: Math.round(t.price * 1.25),
        stock: t.stock,
        lowStockAlert: 20,
        unit: 'piece',
        weight: '100ml',
        categoryId: category.id,
        isFeatured: !!t.featured,
        isTrending: !!t.trending,
        isBestSeller: !!t.bestSeller,
        isNewArrival: !!t.newArrival,
        isActive: true,
        seoTitle: `${t.name} - Buy Online | Amd Marketing`,
        seoDescription: `Shop ${t.name} at the best wholesale price. Fast delivery for business orders.`,
        images: {
          create: [
            {
              url: '/uploads/products/placeholder.webp',
              altText: t.name,
              sortOrder: 0,
              isPrimary: true,
            },
          ],
        },
      },
    });
  }
  console.log(`Seeded ${productTemplates.length} products`);

  // ---- Banners ----
  const bannersData = [
    { title: 'Glow Naturally', subtitle: 'Up to 30% off on Skin Care essentials', position: 'HOME_DESKTOP' as const },
    { title: 'New Season, New You', subtitle: 'Discover the latest arrivals', position: 'HOME_DESKTOP' as const },
    { title: 'Bulk Orders Welcome', subtitle: 'Best wholesale prices for your business', position: 'HOME_MOBILE' as const },
  ];

  for (let i = 0; i < bannersData.length; i++) {
    const b = bannersData[i];
    const existing = await prisma.banner.findFirst({ where: { title: b.title } });
    if (existing) continue;
    await prisma.banner.create({
      data: {
        title: b.title,
        subtitle: b.subtitle,
        image: '/uploads/banners/placeholder.webp',
        position: b.position,
        sortOrder: i,
        isActive: true,
      },
    });
  }
  console.log(`Seeded ${bannersData.length} banners`);

  console.log('Seeding complete!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
