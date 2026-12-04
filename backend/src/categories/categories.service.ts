import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CategoriesService {

  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.category.findMany({
      include: {
        _count: {
          select: { products: true }
        }
      },
      orderBy: {
        name: 'asc'
      }
    });
  }

  async create(data: { name: string; slug: string }) {
    const existing = await this.prisma.category.findUnique({ where: { slug: data.slug } });
    if (existing) {
      throw new BadRequestException(`Slug "${data.slug}" is already taken`);
    }
    return this.prisma.category.create({ data });
  }

  async delete(id: number) {
    const category = await this.prisma.category.findUnique({
      where: { id },
      include: { _count: { select: { products: true } } },
    });
    if (!category) {
      throw new NotFoundException(`Category id ${id} not found`);
    }
    if (category._count.products > 0) {
      throw new BadRequestException(
        `Cannot delete category "${category.name}" — it has ${category._count.products} product(s). Delete products first.`,
      );
    }
    return this.prisma.category.delete({ where: { id } });
  }
}
