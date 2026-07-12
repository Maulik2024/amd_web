import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';
import { buildPaginationMeta } from '../../common/dto/pagination-query.dto';
import { generateUniqueSlug } from '../../common/utils/slug.util';
import { PrismaService } from '../../prisma/prisma.service';
import { UploadsService } from '../uploads/uploads.service';
import { CreateProductDto } from './dto/create-product.dto';
import { QueryProductDto } from './dto/query-product.dto';
import { ReorderImagesDto } from './dto/reorder-images.dto';
import { UpdateProductDto } from './dto/update-product.dto';

const PUBLIC_PRODUCT_SELECT = {
  id: true,
  name: true,
  slug: true,
  sku: true,
  shortDescription: true,
  description: true,
  benefits: true,
  ingredients: true,
  howToUse: true,
  price: true,
  compareAtPrice: true,
  stock: true,
  unit: true,
  weight: true,
  isFeatured: true,
  isTrending: true,
  isBestSeller: true,
  isNewArrival: true,
  seoTitle: true,
  seoDescription: true,
  metaKeywords: true,
  createdAt: true,
  category: { select: { id: true, name: true, slug: true } },
  images: { orderBy: { sortOrder: Prisma.SortOrder.asc } as const },
} satisfies Prisma.ProductSelect;

@Injectable()
export class ProductsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly uploads: UploadsService,
  ) {}

  private async generateSku(): Promise<string> {
    let sku = '';
    let exists = true;
    while (exists) {
      sku = `BP-${uuidv4().slice(0, 8).toUpperCase()}`;
      const found = await this.prisma.product.findUnique({ where: { sku } });
      exists = !!found;
    }
    return sku;
  }

  async create(dto: CreateProductDto, files: Express.Multer.File[]) {
    const category = await this.prisma.category.findUnique({ where: { id: dto.categoryId } });
    if (!category) throw new BadRequestException('Selected category does not exist');

    const slug = await generateUniqueSlug(dto.name, async (candidate) => {
      const found = await this.prisma.product.findUnique({ where: { slug: candidate } });
      return !!found;
    });

    const sku = dto.sku?.trim() || (await this.generateSku());
    const existingSku = await this.prisma.product.findUnique({ where: { sku } });
    if (existingSku) throw new BadRequestException(`SKU "${sku}" is already in use`);

    const imageUrls = files?.length ? await this.uploads.saveImages(files, 'products') : [];

    return this.prisma.product.create({
      data: {
        ...dto,
        slug,
        sku,
        images: {
          create: imageUrls.map((url, index) => ({
            url,
            sortOrder: index,
            isPrimary: index === 0,
          })),
        },
      },
      include: { category: true, images: true },
    });
  }

  async findAllAdmin(query: {
    page?: number;
    limit?: number;
    search?: string;
    categoryId?: string;
    isActive?: string;
  }) {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 20;

    const where: Prisma.ProductWhereInput = {
      ...(query.search && {
        OR: [
          { name: { contains: query.search, mode: 'insensitive' } },
          { sku: { contains: query.search, mode: 'insensitive' } },
        ],
      }),
      ...(query.categoryId && { categoryId: query.categoryId }),
      ...(query.isActive !== undefined && { isActive: query.isActive === 'true' }),
    };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.product.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          category: { select: { id: true, name: true } },
          images: { orderBy: { sortOrder: 'asc' }, take: 1 },
        },
      }),
      this.prisma.product.count({ where }),
    ]);

    return { data: items, meta: buildPaginationMeta(total, page, limit) };
  }

  async findAllPublic(query: QueryProductDto) {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 12;

    const where: Prisma.ProductWhereInput = {
      isActive: true,
      ...(query.search && {
        OR: [
          { name: { contains: query.search, mode: 'insensitive' } },
          { shortDescription: { contains: query.search, mode: 'insensitive' } },
        ],
      }),
      ...(query.categoryId && { categoryId: query.categoryId }),
      ...(query.categorySlug && { category: { slug: query.categorySlug } }),
      ...(query.isFeatured !== undefined && { isFeatured: query.isFeatured }),
      ...(query.isTrending !== undefined && { isTrending: query.isTrending }),
      ...(query.isBestSeller !== undefined && { isBestSeller: query.isBestSeller }),
      ...(query.isNewArrival !== undefined && { isNewArrival: query.isNewArrival }),
      ...((query.minPrice !== undefined || query.maxPrice !== undefined) && {
        price: {
          ...(query.minPrice !== undefined && { gte: query.minPrice }),
          ...(query.maxPrice !== undefined && { lte: query.maxPrice }),
        },
      }),
    };

    const orderBy: Prisma.ProductOrderByWithRelationInput =
      query.sort === 'price_asc'
        ? { price: 'asc' }
        : query.sort === 'price_desc'
          ? { price: 'desc' }
          : query.sort === 'name_asc'
            ? { name: 'asc' }
            : query.sort === 'name_desc'
              ? { name: 'desc' }
              : { createdAt: 'desc' };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.product.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy,
        select: PUBLIC_PRODUCT_SELECT,
      }),
      this.prisma.product.count({ where }),
    ]);

    return { data: items, meta: buildPaginationMeta(total, page, limit) };
  }

  async findBySlug(slug: string) {
    const product = await this.prisma.product.findFirst({
      where: { slug, isActive: true },
      select: PUBLIC_PRODUCT_SELECT,
    });
    if (!product) throw new NotFoundException('Product not found');
    return product;
  }

  async findRelated(productId: string, categoryId: string, limit = 4) {
    return this.prisma.product.findMany({
      where: { categoryId, isActive: true, id: { not: productId } },
      take: limit,
      orderBy: { createdAt: 'desc' },
      select: PUBLIC_PRODUCT_SELECT,
    });
  }

  async findOneAdmin(id: string) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: { category: true, images: { orderBy: { sortOrder: 'asc' } } },
    });
    if (!product) throw new NotFoundException('Product not found');
    return product;
  }

  async update(id: string, dto: UpdateProductDto, files?: Express.Multer.File[]) {
    const existing = await this.findOneAdmin(id);

    if (dto.categoryId) {
      const category = await this.prisma.category.findUnique({ where: { id: dto.categoryId } });
      if (!category) throw new BadRequestException('Selected category does not exist');
    }

    let slug = existing.slug;
    if (dto.name && dto.name !== existing.name) {
      slug = await generateUniqueSlug(dto.name, async (candidate) => {
        const found = await this.prisma.product.findUnique({ where: { slug: candidate } });
        return !!found && found.id !== id;
      });
    }

    if (dto.sku && dto.sku !== existing.sku) {
      const skuTaken = await this.prisma.product.findUnique({ where: { sku: dto.sku } });
      if (skuTaken) throw new BadRequestException(`SKU "${dto.sku}" is already in use`);
    }

    let newImagesCreate: Prisma.ProductImageCreateWithoutProductInput[] = [];
    if (files?.length) {
      const urls = await this.uploads.saveImages(files, 'products');
      const startIndex = existing.images.length;
      newImagesCreate = urls.map((url, i) => ({
        url,
        sortOrder: startIndex + i,
        isPrimary: startIndex === 0 && i === 0,
      }));
    }

    return this.prisma.product.update({
      where: { id },
      data: {
        ...dto,
        slug,
        images: newImagesCreate.length ? { create: newImagesCreate } : undefined,
      },
      include: { category: true, images: { orderBy: { sortOrder: 'asc' } } },
    });
  }

  async duplicate(id: string) {
    const existing = await this.findOneAdmin(id);
    const newName = `${existing.name} (Copy)`;
    const slug = await generateUniqueSlug(newName, async (candidate) => {
      const found = await this.prisma.product.findUnique({ where: { slug: candidate } });
      return !!found;
    });
    const sku = await this.generateSku();

    return this.prisma.product.create({
      data: {
        name: newName,
        slug,
        sku,
        shortDescription: existing.shortDescription,
        description: existing.description,
        benefits: existing.benefits,
        ingredients: existing.ingredients,
        howToUse: existing.howToUse,
        price: existing.price,
        compareAtPrice: existing.compareAtPrice,
        stock: existing.stock,
        lowStockAlert: existing.lowStockAlert,
        unit: existing.unit,
        weight: existing.weight,
        categoryId: existing.categoryId,
        isActive: false,
        seoTitle: existing.seoTitle,
        seoDescription: existing.seoDescription,
        metaKeywords: existing.metaKeywords,
        images: {
          create: existing.images.map((img) => ({
            url: img.url,
            altText: img.altText,
            sortOrder: img.sortOrder,
            isPrimary: img.isPrimary,
          })),
        },
      },
      include: { category: true, images: true },
    });
  }

  async remove(id: string) {
    const existing = await this.findOneAdmin(id);
    const orderItemCount = await this.prisma.orderItem.count({ where: { productId: id } });
    if (orderItemCount > 0) {
      throw new BadRequestException(
        'This product has existing orders and cannot be deleted. Deactivate it instead.',
      );
    }
    await this.uploads.deleteImages(existing.images.map((img) => img.url));
    return this.prisma.product.delete({ where: { id } });
  }

  async removeImage(productId: string, imageId: string) {
    const image = await this.prisma.productImage.findFirst({
      where: { id: imageId, productId },
    });
    if (!image) throw new NotFoundException('Image not found');
    await this.uploads.deleteImage(image.url);
    await this.prisma.productImage.delete({ where: { id: imageId } });

    // Ensure a primary image still exists
    const remaining = await this.prisma.productImage.findFirst({
      where: { productId },
      orderBy: { sortOrder: 'asc' },
    });
    if (remaining && image.isPrimary) {
      await this.prisma.productImage.update({
        where: { id: remaining.id },
        data: { isPrimary: true },
      });
    }
    return { message: 'Image deleted' };
  }

  async setPrimaryImage(productId: string, imageId: string) {
    const image = await this.prisma.productImage.findFirst({
      where: { id: imageId, productId },
    });
    if (!image) throw new NotFoundException('Image not found');

    await this.prisma.$transaction([
      this.prisma.productImage.updateMany({
        where: { productId },
        data: { isPrimary: false },
      }),
      this.prisma.productImage.update({
        where: { id: imageId },
        data: { isPrimary: true },
      }),
    ]);
    return { message: 'Primary image updated' };
  }

  async reorderImages(productId: string, dto: ReorderImagesDto) {
    await this.prisma.$transaction(
      dto.images.map((img) =>
        this.prisma.productImage.update({
          where: { id: img.id },
          data: { sortOrder: img.sortOrder },
        }),
      ),
    );
    return { message: 'Image order updated' };
  }

  async lowStock(threshold?: number) {
    // Each product may define its own lowStockAlert, so filter in application code
    // when no explicit threshold override is provided.
    const products = await this.prisma.product.findMany({
      where: { isActive: true },
      include: { category: { select: { name: true } } },
      orderBy: { stock: 'asc' },
    });
    return products
      .filter((p) => p.stock <= (threshold ?? p.lowStockAlert))
      .sort((a, b) => a.stock - b.stock);
  }
}
