import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { BannerPosition } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { UploadsService } from '../uploads/uploads.service';
import { CreateBannerDto } from './dto/create-banner.dto';
import { UpdateBannerDto } from './dto/update-banner.dto';

@Injectable()
export class BannersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly uploads: UploadsService,
  ) {}

  async create(dto: CreateBannerDto, imageFile?: Express.Multer.File) {
    if (!imageFile) throw new BadRequestException('Banner image is required');
    const image = await this.uploads.saveImage(imageFile, 'banners');
    return this.prisma.banner.create({ data: { ...dto, image } });
  }

  findAllAdmin() {
    return this.prisma.banner.findMany({ orderBy: [{ position: 'asc' }, { sortOrder: 'asc' }] });
  }

  findAllPublic(position?: BannerPosition) {
    return this.prisma.banner.findMany({
      where: { isActive: true, ...(position && { position }) },
      orderBy: { sortOrder: 'asc' },
    });
  }

  async findOne(id: string) {
    const banner = await this.prisma.banner.findUnique({ where: { id } });
    if (!banner) throw new NotFoundException('Banner not found');
    return banner;
  }

  async update(id: string, dto: UpdateBannerDto, imageFile?: Express.Multer.File) {
    const existing = await this.findOne(id);
    let image = existing.image;
    if (imageFile) {
      image = await this.uploads.saveImage(imageFile, 'banners');
      await this.uploads.deleteImage(existing.image);
    }
    return this.prisma.banner.update({ where: { id }, data: { ...dto, image } });
  }

  async remove(id: string) {
    const existing = await this.findOne(id);
    await this.uploads.deleteImage(existing.image);
    return this.prisma.banner.delete({ where: { id } });
  }
}
