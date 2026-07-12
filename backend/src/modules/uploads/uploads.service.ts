import { Injectable, Logger } from '@nestjs/common';
import * as fs from 'fs/promises';
import * as path from 'path';
import sharp from 'sharp';
import { v4 as uuidv4 } from 'uuid';

export type UploadCategory = 'products' | 'categories' | 'banners';

const UPLOAD_ROOT = path.resolve(process.cwd(), 'uploads');

@Injectable()
export class UploadsService {
  private readonly logger = new Logger(UploadsService.name);

  async saveImage(file: Express.Multer.File, category: UploadCategory): Promise<string> {
    const dir = path.join(UPLOAD_ROOT, category);
    await fs.mkdir(dir, { recursive: true });

    const filename = `${uuidv4()}.webp`;
    const destination = path.join(dir, filename);

    // Compress and normalize to webp for consistent, small file sizes
    await sharp(file.buffer)
      .resize({ width: 1600, withoutEnlargement: true })
      .webp({ quality: 82 })
      .toFile(destination);

    return `/uploads/${category}/${filename}`;
  }

  async saveImages(files: Express.Multer.File[], category: UploadCategory): Promise<string[]> {
    return Promise.all(files.map((file) => this.saveImage(file, category)));
  }

  async deleteImage(relativeUrl: string | null | undefined): Promise<void> {
    if (!relativeUrl) return;
    try {
      const safePath = relativeUrl.replace(/^\/+/, '');
      const fullPath = path.resolve(process.cwd(), safePath);
      // Guard against path traversal outside the uploads directory
      if (!fullPath.startsWith(UPLOAD_ROOT)) {
        this.logger.warn(`Refused to delete file outside uploads dir: ${relativeUrl}`);
        return;
      }
      await fs.unlink(fullPath);
    } catch (err) {
      this.logger.warn(`Could not delete file ${relativeUrl}: ${(err as Error).message}`);
    }
  }

  async deleteImages(urls: (string | null | undefined)[]): Promise<void> {
    await Promise.all(urls.map((url) => this.deleteImage(url)));
  }
}
