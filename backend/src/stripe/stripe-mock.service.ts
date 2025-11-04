// src/stripe/stripe-mock.service.ts - VERSÃO CORRIGIDA
import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { CartService } from '../cart/cart.service';
import { OrderService } from '../order/order.service'; // ✅ Importar OrderService
import { PrismaService } from 'prisma/prisma.service';

@Injectable()
export class StripeMockService {
  private readonly logger = new Logger(StripeMockService.name);

  constructor(
    private readonly cartService: CartService,
    private readonly prisma: PrismaService,
    private readonly orderService: OrderService, // ✅ Injeta OrderService
  ) {}

  async createCheckoutSession(userId: string) {
    this.logger.log(`[MOCK] Creating checkout session for user: ${userId}`);

    try {
      // Obter carrinho do usuário
      const cart = await this.cartService.getOrCreateCart(userId);
      this.logger.log(`[MOCK] Cart found with ${cart.items.length} items`);

      if (cart.items.length === 0) {
        throw new BadRequestException('Cart is empty');
      }

      // Simular delay de rede
      await new Promise((resolve) => setTimeout(resolve, 500));

      // Gerar sessionId mock
      const sessionId = `mock_session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      // URL mock do checkout
      const url = `http://localhost:3000/checkout/mock-payment?session_id=${sessionId}`;

      // ✅ CORREÇÃO: Salvar paymentSession com amount correto
      const paymentSession = await this.prisma.paymentSession.create({
        data: {
          id: sessionId, // ✅ Usar sessionId como ID primário
          sessionId, // ✅ Manter sessionId como campo separado também
          userId,
          cartId: cart.id,
          status: 'pending',
          amount: cart.total,
        },
      });

      this.logger.log(`[MOCK] Checkout session created: ${sessionId}`);

      return {
        sessionId,
        url,
      };
    } catch (error) {
      this.logger.error('[MOCK] Error creating checkout session:', error);
      throw error;
    }
  }

  async handleMockPayment(sessionId: string, success: boolean = true) {
    this.logger.log(
      `[MOCK] Processing payment for session: ${sessionId}, success: ${success}`,
    );

    try {
      // Simular processamento de pagamento
      await new Promise((resolve) => setTimeout(resolve, 1000));

      const paymentSession = await this.prisma.paymentSession.findUnique({
        where: { id: sessionId },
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
        throw new BadRequestException('Session not found');
      }

      if (success) {
        // ✅ CORREÇÃO: Usar OrderService para criar o pedido
        const updatedSession = await this.prisma.paymentSession.update({
          where: { id: sessionId },
          data: {
            status: 'paid', // ✅ Mudar para 'paid' (conforme OrderService espera)
            stripePaymentIntentId: `mock_pi_${Date.now()}`,
            paidAt: new Date(),
          },
        });

        // ✅ USAR ORDER SERVICE (que já atualiza estoque automaticamente)
        const createOrderDto = {
          paymentSessionId: updatedSession.id,
        };

        const order = await this.orderService.create(
          createOrderDto,
          paymentSession.userId,
        );

        // ✅ VERIFICAÇÃO DE NULL
        if (!order) {
          throw new BadRequestException('Failed to create order');
        }

        // Limpar carrinho
        await this.cartService.clearCart(paymentSession.userId);

        this.logger.log(
          `[MOCK] Payment completed for session: ${sessionId}, Order created: ${order.id}`,
        );

        return {
          success: true,
          sessionId,
          status: 'completed',
          message: 'Payment processed successfully',
          orderId: order.id, // ✅ Agora order não é null
        };
      } else {
        // Pagamento falhou
        await this.prisma.paymentSession.update({
          where: { id: sessionId },
          data: {
            status: 'failed',
          },
        });

        this.logger.log(`[MOCK] Payment failed for session: ${sessionId}`);

        return {
          success: false,
          sessionId,
          status: 'failed',
          message: 'Payment failed',
        };
      }
    } catch (error) {
      this.logger.error('[MOCK] Error processing mock payment:', error);
      throw error;
    }
  }

  async getSessionStatus(sessionId: string) {
    this.logger.log(`[MOCK] Getting status for session: ${sessionId}`);

    try {
      const paymentSession = await this.prisma.paymentSession.findUnique({
        where: { id: sessionId },
      });

      if (!paymentSession) {
        throw new BadRequestException('Session not found');
      }

      return {
        sessionId: paymentSession.sessionId,
        paymentStatus: paymentSession.status === 'paid' ? 'paid' : 'pending',
        status: paymentSession.status,
        databaseStatus: paymentSession.status,
        amount: paymentSession.amount,
      };
    } catch (error) {
      this.logger.error('[MOCK] Error getting session status:', error);
      throw error;
    }
  }
}
