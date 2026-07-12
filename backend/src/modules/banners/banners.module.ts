import { Module } from '@nestjs/common';
import { UploadsModule } from '../uploads/uploads.module';
import { BannersController } from './banners.controller';
import { BannersService } from './banners.service';

@Module({
  imports: [UploadsModule],
  controllers: [BannersController],
  providers: [BannersService],
})
export class BannersModule {}
