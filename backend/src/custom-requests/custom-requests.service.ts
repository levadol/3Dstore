import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CustomRequestStatus } from '@prisma/client';

@Injectable()
export class CustomRequestsService {
  constructor(private prisma: PrismaService) {}

  create(data: {
    customerName: string;
    email: string;
    phone?: string;
    description: string;
    fileUrl?: string;
  }) {
    return this.prisma.customRequest.create({ data });
  }

  findAll() {
    return this.prisma.customRequest.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateStatus(id: number, status: CustomRequestStatus) {
    const req = await this.prisma.customRequest.findUnique({ where: { id } });
    if (!req) {
      throw new NotFoundException(`Custom request ${id} not found`);
    }
    return this.prisma.customRequest.update({
      where: { id },
      data: { status },
    });
  }
}
