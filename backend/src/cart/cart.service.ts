// src/cart/cart.service.ts - VERSÃO CORRIGIDA
import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from 'prisma/prisma.service';
import { AddToCartDto } from './dto/add-to-cart.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';
import { CartResponseDto, CartItemDto } from './dto/cart-response.dto';
import { CartWithItems } from './types/cart-with-items.type';

@Injectable()
export class CartService {
  constructor(private readonly prisma: PrismaService) {}

  async getOrCreateCart(userId: string): Promise<CartResponseDto> {
    let cart: CartWithItems | null;

    try {
      cart = await this.prisma.cart.findUnique({
        where: { userId },
        include: {
          items: {
            include: {
              product: true,
            },
          },
        },
      });
    } catch (error) {
      throw new NotFoundException('Failed to retrieve cart');
    }

    if (!cart) {
      try {
        cart = await this.prisma.cart.create({
          data: {
            userId,
          },
          include: {
            items: {
              include: {
                product: true,
              },
            },
          },
        });
      } catch (error) {
        throw new ConflictException('Failed to create cart');
      }
    }

    return this.formatCartResponse(cart);
  }

  async addToCart(
    userId: string,
    addToCartDto: AddToCartDto,
  ): Promise<CartResponseDto> {
    const { productId, quantity } = addToCartDto;

    // Verificar se o produto existe e tem estoque suficiente
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    if (product.stock < quantity) {
      throw new ConflictException('Insufficient stock');
    }

    // ✅ CORREÇÃO: NÃO decrementar estoque aqui - apenas validar

    // Obter ou criar carrinho
    let cart = await this.prisma.cart.findUnique({
      where: { userId },
    });

    if (!cart) {
      cart = await this.prisma.cart.create({
        data: { userId },
      });
    }

    // Verificar se o item já está no carrinho
    const existingItem = await this.prisma.cartItem.findUnique({
      where: {
        cartId_productId: {
          cartId: cart.id,
          productId,
        },
      },
    });

    if (existingItem) {
      // Atualizar quantidade
      await this.prisma.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: existingItem.quantity + quantity },
      });
    } else {
      // Adicionar novo item
      await this.prisma.cartItem.create({
        data: {
          cartId: cart.id,
          productId,
          quantity,
        },
      });
    }

    // ✅ CORREÇÃO: REMOVIDA a atualização de estoque

    return this.getOrCreateCart(userId);
  }

  async updateCartItem(
    userId: string,
    itemId: string,
    updateCartItemDto: UpdateCartItemDto,
  ): Promise<CartResponseDto> {
    const { quantity } = updateCartItemDto;

    if (quantity < 1) {
      throw new ConflictException('Quantity must be at least 1');
    }

    // Encontrar o item do carrinho
    const cartItem = await this.prisma.cartItem.findUnique({
      where: { id: itemId },
      include: {
        product: true,
        cart: true,
      },
    });

    if (!cartItem || cartItem.cart.userId !== userId) {
      throw new NotFoundException('Cart item not found');
    }

    // ✅ CORREÇÃO: Apenas validar estoque, NÃO atualizar
    if (cartItem.product.stock < quantity) {
      throw new ConflictException('Insufficient stock');
    }

    // Atualizar item (apenas no carrinho)
    await this.prisma.cartItem.update({
      where: { id: itemId },
      data: { quantity },
    });

    // ✅ CORREÇÃO: REMOVIDA a atualização de estoque

    return this.getOrCreateCart(userId);
  }

  async removeFromCart(
    userId: string,
    itemId: string,
  ): Promise<CartResponseDto> {
    const cartItem = await this.prisma.cartItem.findUnique({
      where: { id: itemId },
      include: {
        product: true,
        cart: true,
      },
    });

    if (!cartItem || cartItem.cart.userId !== userId) {
      throw new NotFoundException('Cart item not found');
    }

    // Deletar item (apenas do carrinho)
    await this.prisma.cartItem.delete({
      where: { id: itemId },
    });

    // ✅ CORREÇÃO: REMOVIDA a restauração de estoque

    return this.getOrCreateCart(userId);
  }

  async clearCart(userId: string): Promise<CartResponseDto> {
    const cart = await this.prisma.cart.findUnique({
      where: { userId },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    if (!cart) {
      throw new NotFoundException('Cart not found');
    }

    // ✅ CORREÇÃO: REMOVIDA a restauração de estoque
    // O estoque só é atualizado quando o pedido é criado/cancelado

    // Limpar carrinho (apenas os itens)
    await this.prisma.cartItem.deleteMany({
      where: { cartId: cart.id },
    });

    return this.getOrCreateCart(userId);
  }

  private formatCartResponse(cart: CartWithItems): CartResponseDto {
    const items: CartItemDto[] = cart.items.map((item) => ({
      id: item.id,
      productId: item.product.id,
      productName: item.product.name,
      productPrice: item.product.price,
      productImage: item.product.imageUrl || undefined,
      quantity: item.quantity,
      subtotal: item.product.price * item.quantity,
    }));

    const total = items.reduce((sum, item) => sum + item.subtotal, 0);
    const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

    return {
      id: cart.id,
      userId: cart.userId,
      items,
      total,
      totalItems,
    };
  }

  async getCartForCheckout(userId: string): Promise<CartWithItems> {
    const cart = await this.prisma.cart.findUnique({
      where: { userId },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    if (!cart) {
      throw new NotFoundException('Cart not found');
    }

    return cart;
  }
}
