import {
  Injectable,
  NotFoundException,
  InternalServerErrorException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { QueryProductsDto } from './dto/query-products.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaService) {}

  async findAll(query: QueryProductsDto) {
    try {
      const { page = 1, limit = 10, category, search } = query;

      // Input validation
      if (page < 1 || limit < 1 || limit > 100) {
        throw new BadRequestException('Invalid pagination parameters');
      }

      const skip = (page - 1) * limit;

      // Build where clause
      const where: Prisma.ProductWhereInput = {};

      if (category) {
        where.category = {
          slug: category,
        };
      }

      if (search) {
        where.OR = [
          { title: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
        ];
      }

      // Execute queries in parallel for performance
      const [products, total] = await Promise.all([
        this.prisma.product.findMany({
          where,
          skip,
          take: limit,
          include: {
            images: true,
            category: true,
          },
          orderBy: {
            createdAt: 'desc',
          },
        }),
        this.prisma.product.count({ where }),
      ]);

      return {
        data: products,
        meta: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }

      // Log error for debugging (use proper logger in production)
      console.error('Error fetching products:', error);

      throw new InternalServerErrorException(
        'Failed to fetch products. Please try again later.',
      );
    }
  }

  async updateModelUrl(slug: string, modelUrl: string) {
    const product = await this.prisma.product.findUnique({ where: { slug } });
    if (!product) {
      throw new NotFoundException(`Product with slug "${slug}" not found`);
    }
    return this.prisma.product.update({
      where: { slug },
      data: { modelUrl },
      include: { images: true, category: true },
    });
  }

  async createProduct(data: {
    title: string;
    slug: string;
    description: string;
    priceILS: number;
    categoryId: number;
  }) {
    const existing = await this.prisma.product.findUnique({ where: { slug: data.slug } });
    if (existing) {
      throw new BadRequestException(`Slug "${data.slug}" is already taken`);
    }
    const category = await this.prisma.category.findUnique({ where: { id: data.categoryId } });
    if (!category) {
      throw new BadRequestException(`Category id ${data.categoryId} does not exist`);
    }
    return this.prisma.product.create({
      data,
      include: { images: true, category: true },
    });
  }

  /**
   * Atomic create: validates → writes files → DB transaction.
   * Any failure cleans up everything that was written.
   */
  async createProductWithFiles(
    data: {
      title: string;
      slug: string;
      description: string;
      priceILS: number;
      categoryId: number;
    },
    imageFile?: Express.Multer.File,
    modelFile?: Express.Multer.File,
  ) {
    // 1. Validate uniqueness & references BEFORE touching disk
    const existing = await this.prisma.product.findUnique({ where: { slug: data.slug } });
    if (existing) {
      throw new BadRequestException(`Slug "${data.slug}" is already taken`);
    }
    const category = await this.prisma.category.findUnique({ where: { id: data.categoryId } });
    if (!category) {
      throw new BadRequestException(`Category id ${data.categoryId} does not exist`);
    }

    const fs = await import('fs/promises');
    const path = await import('path');
    const { extname } = path;

    // 2. Plan file paths and validate types
    const writtenFiles: string[] = [];

    const buildPath = (file: Express.Multer.File, allowed: string[], kind: string) => {
      const ext = extname(file.originalname).toLowerCase();
      if (!allowed.includes(ext)) {
        throw new BadRequestException(`Invalid ${kind} file type: ${ext}`);
      }
      const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
      const filename = `${unique}${ext}`;
      return {
        filename,
        url: `/uploads/${filename}`,
        diskPath: path.join('/app/uploads', filename),
      };
    };

    const imageInfo = imageFile
      ? buildPath(imageFile, ['.jpg', '.jpeg', '.png', '.webp', '.gif'], 'image')
      : null;
    const modelInfo = modelFile
      ? buildPath(modelFile, ['.glb', '.gltf'], 'model')
      : null;

    try {
      // 3. Write files to disk
      if (imageFile && imageInfo) {
        await fs.writeFile(imageInfo.diskPath, imageFile.buffer);
        writtenFiles.push(imageInfo.diskPath);
      }
      if (modelFile && modelInfo) {
        await fs.writeFile(modelInfo.diskPath, modelFile.buffer);
        writtenFiles.push(modelInfo.diskPath);
      }

      // 4. DB transaction
      const product = await this.prisma.$transaction(async (tx) => {
        const created = await tx.product.create({
          data: {
            ...data,
            modelUrl: modelInfo?.url ?? null,
          },
        });
        if (imageInfo) {
          await tx.productImage.create({
            data: { url: imageInfo.url, productId: created.id },
          });
        }
        return tx.product.findUnique({
          where: { id: created.id },
          include: { images: true, category: true },
        });
      });

      return product;
    } catch (error) {
      // Rollback: delete any files we wrote
      for (const filePath of writtenFiles) {
        await fs.unlink(filePath).catch(() => {});
      }
      throw error;
    }
  }

  async updateProduct(slug: string, data: Partial<{
    title: string;
    description: string;
    priceILS: number;
    categoryId: number;
  }>) {
    const product = await this.prisma.product.findUnique({ where: { slug } });
    if (!product) {
      throw new NotFoundException(`Product with slug "${slug}" not found`);
    }
    if (data.categoryId !== undefined) {
      const category = await this.prisma.category.findUnique({ where: { id: data.categoryId } });
      if (!category) {
        throw new BadRequestException(`Category id ${data.categoryId} does not exist`);
      }
    }
    return this.prisma.product.update({
      where: { slug },
      data,
      include: { images: true, category: true },
    });
  }

  async deleteProduct(slug: string) {
    const product = await this.prisma.product.findUnique({
      where: { slug },
      include: { images: true },
    });
    if (!product) {
      throw new NotFoundException(`Product with slug "${slug}" not found`);
    }

    // Collect file paths to remove from disk
    const fs = await import('fs/promises');
    const path = await import('path');
    const filesToDelete: string[] = [];

    if (product.modelUrl) {
      filesToDelete.push(product.modelUrl);
    }
    for (const img of product.images) {
      if (img.url.startsWith('/uploads/')) {
        filesToDelete.push(img.url);
      }
    }

    // Transactional DB delete
    await this.prisma.$transaction([
      this.prisma.productImage.deleteMany({ where: { productId: product.id } }),
      this.prisma.product.delete({ where: { id: product.id } }),
    ]);

    // Best-effort disk cleanup
    for (const url of filesToDelete) {
      const filename = url.replace(/^\/uploads\//, '');
      const filePath = path.join('/app/uploads', filename);
      try {
        await fs.unlink(filePath);
      } catch (e) {
        console.warn(`Could not delete file ${filePath}:`, (e as Error).message);
      }
    }

    return { deleted: true, slug };
  }

  async deleteModel(slug: string) {
    const product = await this.prisma.product.findUnique({ where: { slug } });
    if (!product) {
      throw new NotFoundException(`Product with slug "${slug}" not found`);
    }
    if (!product.modelUrl) {
      throw new BadRequestException(`Product "${slug}" has no model attached`);
    }

    // Delete physical file from /app/uploads
    const fs = await import('fs/promises');
    const path = await import('path');
    const filename = product.modelUrl.replace(/^\/uploads\//, '');
    const filePath = path.join('/app/uploads', filename);
    try {
      await fs.unlink(filePath);
    } catch (e) {
      // File might not exist on disk — still clear the DB reference
      console.warn(`Could not delete file ${filePath}:`, (e as Error).message);
    }

    return this.prisma.product.update({
      where: { slug },
      data: { modelUrl: null },
      include: { images: true, category: true },
    });
  }

  async addProductImage(slug: string, imageUrl: string) {
    const product = await this.prisma.product.findUnique({ where: { slug } });
    if (!product) {
      throw new NotFoundException(`Product with slug "${slug}" not found`);
    }
    return this.prisma.productImage.create({
      data: { url: imageUrl, productId: product.id },
    });
  }

  async deleteProductImage(imageId: number) {
    const image = await this.prisma.productImage.findUnique({ where: { id: imageId } });
    if (!image) {
      throw new NotFoundException(`Image with id ${imageId} not found`);
    }
    return this.prisma.productImage.delete({ where: { id: imageId } });
  }

  async findOne(slug: string) {
    try {
      // Input sanitization
      if (!slug || typeof slug !== 'string') {
        throw new BadRequestException('Invalid product slug');
      }

      const product = await this.prisma.product.findUnique({
        where: { slug },
        include: {
          images: true,
          category: true,
        },
      });

      if (!product) {
        throw new NotFoundException(`Product with slug "${slug}" not found`);
      }

      return product;
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }

      console.error('Error fetching product:', error);

      throw new InternalServerErrorException(
        'Failed to fetch product. Please try again later.',
      );
    }
  }
}