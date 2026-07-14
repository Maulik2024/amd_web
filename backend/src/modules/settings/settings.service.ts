import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
import { UploadsService } from '../uploads/uploads.service';
import { UpdateSettingsDto } from './dto/update-settings.dto';

@Injectable()
export class SettingsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly uploads: UploadsService,
  ) {}

  /** Ensures exactly one settings row exists, seeded from env vars on first access. */
  private async ensureSettings() {
    const existing = await this.prisma.settings.findFirst();
    if (existing) return existing;

    return this.prisma.settings.create({
      data: {
        siteName: this.config.get<string>('NEXT_PUBLIC_SITE_NAME') || 'Amd Marketing',
        whatsappNumber: this.config.get<string>('SELLER_WHATSAPP_NUMBER') || '919999999999',
      },
    });
  }

  async getSettings() {
    return this.ensureSettings();
  }

  /** Used internally by other modules (e.g. Orders) that just need the WhatsApp number etc. */
  async getSettingsInternal() {
    return this.ensureSettings();
  }

  async updateSettings(
    dto: UpdateSettingsDto,
    logoFile?: Express.Multer.File,
    faviconFile?: Express.Multer.File,
  ) {
    const existing = await this.ensureSettings();

    let logo = existing.logo;
    if (logoFile) {
      logo = await this.uploads.saveImage(logoFile, 'banners');
      await this.uploads.deleteImage(existing.logo);
    }

    let favicon = existing.favicon;
    if (faviconFile) {
      favicon = await this.uploads.saveImage(faviconFile, 'banners');
      await this.uploads.deleteImage(existing.favicon);
    }

    return this.prisma.settings.update({
      where: { id: existing.id },
      data: { ...dto, logo, favicon },
    });
  }
}
