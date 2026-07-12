import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { Public } from '../../common/decorators/public.decorator';
import { imageMulterOptions } from '../uploads/multer.config';
import { CreateProductDto } from './dto/create-product.dto';
import { QueryProductDto } from './dto/query-product.dto';
import { ReorderImagesDto } from './dto/reorder-images.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductsService } from './products.service';

@ApiTags('Products')
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @ApiBearerAuth()
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FilesInterceptor('images', 10, imageMulterOptions))
  @Post()
  create(@Body() dto: CreateProductDto, @UploadedFiles() images: Express.Multer.File[]) {
    return this.productsService.create(dto, images ?? []);
  }

  @ApiBearerAuth()
  @Get('admin/all')
  findAllAdmin(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('search') search?: string,
    @Query('categoryId') categoryId?: string,
    @Query('isActive') isActive?: string,
  ) {
    return this.productsService.findAllAdmin({ page, limit, search, categoryId, isActive });
  }

  @ApiBearerAuth()
  @Get('admin/low-stock')
  lowStock(@Query('threshold') threshold?: number) {
    return this.productsService.lowStock(threshold ? Number(threshold) : undefined);
  }

  @Public()
  @Get()
  findAllPublic(@Query() query: QueryProductDto) {
    return this.productsService.findAllPublic(query);
  }

  @Public()
  @Get('slug/:slug')
  findBySlug(@Param('slug') slug: string) {
    return this.productsService.findBySlug(slug);
  }

  @Public()
  @Get(':id/related')
  async findRelated(@Param('id') id: string) {
    const product = await this.productsService.findOneAdmin(id);
    return this.productsService.findRelated(id, product.categoryId);
  }

  @ApiBearerAuth()
  @Get(':id')
  findOneAdmin(@Param('id') id: string) {
    return this.productsService.findOneAdmin(id);
  }

  @ApiBearerAuth()
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FilesInterceptor('images', 10, imageMulterOptions))
  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateProductDto,
    @UploadedFiles() images?: Express.Multer.File[],
  ) {
    return this.productsService.update(id, dto, images);
  }

  @ApiBearerAuth()
  @Post(':id/duplicate')
  duplicate(@Param('id') id: string) {
    return this.productsService.duplicate(id);
  }

  @ApiBearerAuth()
  @Patch(':id/images/reorder')
  reorderImages(@Param('id') id: string, @Body() dto: ReorderImagesDto) {
    return this.productsService.reorderImages(id, dto);
  }

  @ApiBearerAuth()
  @Patch(':id/images/:imageId/primary')
  setPrimaryImage(@Param('id') id: string, @Param('imageId') imageId: string) {
    return this.productsService.setPrimaryImage(id, imageId);
  }

  @ApiBearerAuth()
  @Delete(':id/images/:imageId')
  removeImage(@Param('id') id: string, @Param('imageId') imageId: string) {
    return this.productsService.removeImage(id, imageId);
  }

  @ApiBearerAuth()
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.productsService.remove(id);
  }
}
