import {
  Controller,
  Get,
  Param,
  Query,
  ValidationPipe,
  UsePipes,
  HttpCode,
  HttpStatus,
  Post,
  Patch,
  Delete,
  Body,
  UploadedFile,
  UploadedFiles,
  UseInterceptors,
  UseGuards,
  BadRequestException,
  ParseIntPipe,
} from '@nestjs/common';
import { FileFieldsInterceptor, FileInterceptor } from '@nestjs/platform-express';
import { diskStorage, memoryStorage } from 'multer';
import { extname } from 'path';
import { ProductsService } from './products.service';
import { QueryProductsDto } from './dto/query-products.dto';
import { CreateProductDto, UpdateProductDto } from './dto/create-product.dto';
import { AuthGuard } from '../auth/auth.guard';

@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  // ─── Public endpoints ──────────────────────────────────────────

  @Get()
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true }))
  async getAll(@Query() query: QueryProductsDto) {
    return this.productsService.findAll(query);
  }

  @Get(':slug')
  @HttpCode(HttpStatus.OK)
  async getOne(@Param('slug') slug: string) {
    return this.productsService.findOne(slug);
  }

  // ─── Admin: CRUD ───────────────────────────────────────────────

  @Post()
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.CREATED)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async createProduct(@Body() dto: CreateProductDto) {
    return this.productsService.createProduct(dto);
  }

  /**
   * Atomic create with optional cover image and 3D model.
   * On any failure, both DB and disk are rolled back.
   */
  @Post('with-files')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.CREATED)
  @UseInterceptors(
    FileFieldsInterceptor(
      [
        { name: 'image', maxCount: 1 },
        { name: 'model', maxCount: 1 },
      ],
      {
        storage: memoryStorage(), // keep files in RAM until DB is happy
        limits: { fileSize: 100 * 1024 * 1024 }, // 100MB max per file
        fileFilter: (_req, file, cb) => {
          const ext = extname(file.originalname).toLowerCase();
          if (file.fieldname === 'image') {
            const allowed = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];
            if (!allowed.includes(ext)) {
              return cb(new BadRequestException(`Image must be jpg/png/webp/gif, got ${ext}`), false);
            }
          } else if (file.fieldname === 'model') {
            const allowed = ['.glb', '.gltf'];
            if (!allowed.includes(ext)) {
              return cb(new BadRequestException(`Model must be .glb or .gltf, got ${ext}`), false);
            }
          }
          cb(null, true);
        },
      },
    ),
  )
  async createProductWithFiles(
    @Body() body: Record<string, string>,
    @UploadedFiles() files: { image?: Express.Multer.File[]; model?: Express.Multer.File[] },
  ) {
    // Manual validation/transform: multipart fields arrive as strings.
    const title = (body.title ?? '').trim();
    const slug = (body.slug ?? '').trim();
    const description = body.description ?? '';
    const priceILS = Number(body.priceILS);
    const categoryId = Number(body.categoryId);

    if (!title || title.length > 200) {
      throw new BadRequestException('Title is required (max 200 chars)');
    }
    if (!slug || slug.length > 200 || !/^[a-z0-9-]+$/.test(slug)) {
      throw new BadRequestException('Slug is required, lowercase letters/digits/hyphens only');
    }
    if (description.length > 2000) {
      throw new BadRequestException('Description must be ≤ 2000 chars');
    }
    if (!Number.isFinite(priceILS) || priceILS < 0) {
      throw new BadRequestException('priceILS must be a non-negative number');
    }
    if (!Number.isInteger(categoryId)) {
      throw new BadRequestException('categoryId must be an integer');
    }

    return this.productsService.createProductWithFiles(
      { title, slug, description, priceILS, categoryId },
      files.image?.[0],
      files.model?.[0],
    );
  }

  @Patch(':slug')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async updateProduct(@Param('slug') slug: string, @Body() dto: UpdateProductDto) {
    return this.productsService.updateProduct(slug, dto);
  }

  @Delete(':slug')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  async deleteProduct(@Param('slug') slug: string) {
    return this.productsService.deleteProduct(slug);
  }

  // ─── Admin: file uploads ───────────────────────────────────────

  @Post(':slug/image')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.CREATED)
  @UseInterceptors(
    FileInterceptor('image', {
      storage: diskStorage({
        destination: '/app/uploads',
        filename: (_req, file, cb) => {
          const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
          cb(null, `${unique}${extname(file.originalname)}`);
        },
      }),
      fileFilter: (_req, file, cb) => {
        const allowed = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];
        if (!allowed.includes(extname(file.originalname).toLowerCase())) {
          return cb(new BadRequestException('Only image files are allowed (jpg, png, webp, gif)'), false);
        }
        cb(null, true);
      },
      limits: { fileSize: 20 * 1024 * 1024 }, // 20MB
    }),
  )
  async uploadImage(
    @Param('slug') slug: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }
    const imageUrl = `/uploads/${file.filename}`;
    return this.productsService.addProductImage(slug, imageUrl);
  }

  @Delete('images/:id')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  async deleteImage(@Param('id', ParseIntPipe) id: number) {
    return this.productsService.deleteProductImage(id);
  }

  @Delete(':slug/model')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  async deleteModel(@Param('slug') slug: string) {
    return this.productsService.deleteModel(slug);
  }

  @Post(':slug/model')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  @UseInterceptors(
    FileInterceptor('model', {
      storage: diskStorage({
        destination: '/app/uploads',
        filename: (_req, file, cb) => {
          const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
          cb(null, `${unique}${extname(file.originalname)}`);
        },
      }),
      fileFilter: (_req, file, cb) => {
        const allowed = ['.glb', '.gltf'];
        if (!allowed.includes(extname(file.originalname).toLowerCase())) {
          return cb(new BadRequestException('Only .glb and .gltf files are allowed'), false);
        }
        cb(null, true);
      },
      limits: { fileSize: 100 * 1024 * 1024 }, // 100MB
    }),
  )
  async uploadModel(
    @Param('slug') slug: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }
    const modelUrl = `/uploads/${file.filename}`;
    return this.productsService.updateModelUrl(slug, modelUrl);
  }
}
