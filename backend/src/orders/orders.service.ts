import { BadRequestException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { OrderStatus } from '@prisma/client';
import { MailService } from '../mail/mail.service';
import { orderConfirmationEmail, adminNewOrderEmail } from '../mail/templates';

@Injectable()
export class OrdersService {
  private readonly logger = new Logger(OrdersService.name);

  constructor(
    private prisma: PrismaService,
    private mail: MailService,
  ) {}

  async create(dto: CreateOrderDto) {
    // Load all referenced products to snapshot price/title
    const productIds = [...new Set(dto.items.map((i) => i.productId))];
    const products = await this.prisma.product.findMany({
      where: { id: { in: productIds } },
    });

    if (products.length !== productIds.length) {
      throw new BadRequestException('אחד או יותר מהמוצרים בסל כבר אינו זמין');
    }

    const productMap = new Map(products.map((p) => [p.id, p]));

    let total = 0;
    const itemsData = dto.items.map((item) => {
      const product = productMap.get(item.productId)!;
      const lineTotal = product.priceILS * item.quantity;
      total += lineTotal;
      return {
        productId: product.id,
        titleAtBuy: product.title,
        priceAtBuy: product.priceILS,
        quantity: item.quantity,
      };
    });

    const order = await this.prisma.order.create({
      data: {
        customerName: dto.customerName,
        email: dto.email,
        phone: dto.phone,
        note: dto.note,
        totalILS: Math.round(total * 100) / 100,
        items: { create: itemsData },
      },
      include: { items: { include: { product: true } } },
    });

    // Fire-and-forget emails — must NOT block or fail the order
    void this.sendOrderEmails(order);

    return order;
  }

  private async sendOrderEmails(order: {
    id: number;
    customerName: string;
    email: string;
    phone: string | null;
    note: string | null;
    totalILS: number;
    createdAt: Date;
    items: { titleAtBuy: string; priceAtBuy: number; quantity: number }[];
  }) {
    try {
      const customer = orderConfirmationEmail(order);
      await this.mail.send({
        to: order.email,
        subject: customer.subject,
        html: customer.html,
      });

      const adminEmail = this.mail.getAdminEmail();
      if (adminEmail) {
        const admin = adminNewOrderEmail(order);
        await this.mail.send({
          to: adminEmail,
          subject: admin.subject,
          html: admin.html,
        });
      }
    } catch (e) {
      this.logger.error(`Order ${order.id} email dispatch failed: ${(e as Error).message}`);
    }
  }

  findAll() {
    return this.prisma.order.findMany({
      include: { items: { include: { product: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: number) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: { items: { include: { product: true } } },
    });
    if (!order) {
      throw new NotFoundException(`Order ${id} not found`);
    }
    return order;
  }

  async updateStatus(id: number, status: OrderStatus) {
    await this.findOne(id);
    return this.prisma.order.update({
      where: { id },
      data: { status },
      include: { items: { include: { product: true } } },
    });
  }
}
