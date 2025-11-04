// order/order.service.ts
import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from 'prisma/prisma.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';

@Injectable()
export class OrderService {
  constructor(private prisma: PrismaService) {}

  /**
   * Criar um novo pedido a partir de uma sessão de pagamento
   */
  async create(createOrderDto: CreateOrderDto, userId: string) {
    // userId como parâmetro separado
    const { paymentSessionId } = createOrderDto;

    // Verificar se a sessão de pagamento existe e está paga
    const paymentSession = await this.prisma.paymentSession.findUnique({
      where: { id: paymentSessionId },
      include: {
        cart: {
          include: {
            items: {
              include: {
                product: true,
              },
            },
          },
        },
      },
    });

    if (!paymentSession) {
      throw new NotFoundException('Payment session not found');
    }

    if (paymentSession.status !== 'paid') {
      throw new BadRequestException('Payment session is not paid');
    }

    if (paymentSession.userId !== userId) {
      throw new ForbiddenException('Payment session does not belong to user');
    }

    // Verificar se já existe um pedido para esta sessão
    const existingOrder = await this.prisma.order.findUnique({
      where: { paymentSessionId },
    });

    if (existingOrder) {
      throw new BadRequestException(
        'Order already exists for this payment session',
      );
    }

    // Criar o pedido usando transaction para garantir consistência
    return await this.prisma.$transaction(async (tx) => {
      // 1. Criar o pedido
      const order = await tx.order.create({
        data: {
          userId,
          total: paymentSession.amount,
          status: 'processing',
          paymentSessionId,
        },
      });

      // 2. Criar os itens do pedido a partir do carrinho
      const orderItems = paymentSession.cart.items.map((item) => ({
        orderId: order.id,
        productId: item.productId,
        quantity: item.quantity,
        price: item.product.price,
      }));

      await tx.orderItem.createMany({
        data: orderItems,
      });

      // 3. Atualizar estoque dos produtos
      for (const item of paymentSession.cart.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: {
              decrement: item.quantity,
            },
          },
        });
      }

      // 4. Limpar o carrinho
      await tx.cartItem.deleteMany({
        where: { cartId: paymentSession.cartId },
      });

      // 5. Retornar o pedido completo
      return await tx.order.findUnique({
        where: { id: order.id },
        include: {
          items: {
            include: {
              product: {
                select: {
                  id: true,
                  name: true,
                  price: true,
                  imageUrl: true,
                },
              },
            },
          },
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          paymentSession: true,
        },
      });
    });
  }

  // ... os outros métodos permanecem iguais ...
  async findOne(id: string, userId?: string) {
    const where: any = { id };

    if (userId) {
      where.userId = userId;
    }

    const order = await this.prisma.order.findFirst({
      where,
      include: {
        items: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                description: true,
                price: true,
                imageUrl: true,
                category: true,
              },
            },
          },
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        paymentSession: true,
      },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    return order;
  }

  async findByUser(userId: string) {
    return await this.prisma.order.findMany({
      where: { userId },
      include: {
        items: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                price: true,
                imageUrl: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async cancelOrder(id: string, userId: string) {
    const order = await this.prisma.order.findUnique({
      where: { id },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    if (order.userId !== userId) {
      throw new ForbiddenException('You can only cancel your own orders');
    }

    if (!['pending', 'processing'].includes(order.status)) {
      throw new BadRequestException('Order cannot be cancelled at this stage');
    }

    return await this.prisma.$transaction(async (tx) => {
      const updatedOrder = await tx.order.update({
        where: { id },
        data: { status: 'cancelled' },
        include: {
          items: {
            include: {
              product: true,
            },
          },
        },
      });

      for (const item of updatedOrder.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: {
              increment: item.quantity,
            },
          },
        });
      }

      return updatedOrder;
    });
  }

  async updateStatus(
    id: string,
    updateOrderStatusDto: UpdateOrderStatusDto,
    userId: string,
  ) {
    const order = await this.findOne(id, userId);

    if (updateOrderStatusDto.status === 'cancelled') {
      return await this.cancelOrder(id, userId);
    }

    throw new ForbiddenException(
      'Only cancellation is allowed for regular users',
    );
  }
}
