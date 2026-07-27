import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { generateUniqueSlug } from '../../common/utils/slug.util';
import { PrismaService } from '../../prisma/prisma.service';
import { UploadsService } from '../uploads/uploads.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Injectable()
export class CategoriesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly uploads: UploadsService,
  ) {}

  async create(dto: CreateCategoryDto, imageFile?: Express.Multer.File) {
    if (!imageFile) {
      throw new BadRequestException('Category image is required');
    }

    const slug = await generateUniqueSlug(dto.name, async (candidate) => {
      const found = await this.prisma.category.findUnique({ where: { slug: candidate } });
      return !!found;
    });

    const image = await this.uploads.saveImage(imageFile, 'categories');

    return this.prisma.category.create({
      data: { ...dto, slug, image },
    });
  }

  async findAllAdmin(search?: string) {
    return this.prisma.category.findMany({
      where: search
        ? { name: { contains: search, mode: 'insensitive' } }
        : undefined,
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
      include: { _count: { select: { products: true } } },
    });
  }

  async findAllPublic() {
    return this.prisma.category.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        image: true,
        _count: { select: { products: { where: { isActive: true } } } },
      },
    });
  }

  async findOne(id: string) {
    const category = await this.prisma.category.findUnique({ where: { id } });
    if (!category) throw new NotFoundException('Category not found');
    return category;
  }

  async findBySlug(slug: string) {
    const category = await this.prisma.category.findFirst({ where: { slug, isActive: true } });
    if (!category) throw new NotFoundException('Category not found');
    return category;
  }

  async update(id: string, dto: UpdateCategoryDto, imageFile?: Express.Multer.File) {
    const existing = await this.findOne(id);

    let slug = existing.slug;
    if (dto.name && dto.name !== existing.name) {
      slug = await generateUniqueSlug(dto.name, async (candidate) => {
        const found = await this.prisma.category.findUnique({ where: { slug: candidate } });
        return !!found && found.id !== id;
      });
    }

    let image = existing.image;
    if (imageFile) {
      image = await this.uploads.saveImage(imageFile, 'categories');
      await this.uploads.deleteImage(existing.image);
    }

    return this.prisma.category.update({
      where: { id },
      data: { ...dto, slug, image },
    });
  }

  async remove(id: string) {
    const existing = await this.findOne(id);
    const productCount = await this.prisma.product.count({ where: { categoryId: id } });
    if (productCount > 0) {
      throw new BadRequestException(
        `Cannot delete category with ${productCount} product(s) assigned. Reassign or delete them first.`,
      );
    }
    await this.uploads.deleteImage(existing.image);
    return this.prisma.category.delete({ where: { id } });
  }
}
