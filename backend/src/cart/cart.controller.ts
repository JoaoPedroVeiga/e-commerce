// src/cart/cart.controller.ts
import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  HttpStatus,
} from '@nestjs/common';
import { CartService } from './cart.service';
import { AddToCartDto } from './dto/add-to-cart.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetUser } from 'src/common/decorators/get-user.decorator';
import { UserFromJwt } from './types/user-from-jwt.type';

@Controller('cart')
@UseGuards(JwtAuthGuard)
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Get()
  async getCart(@GetUser() user: UserFromJwt) {
    const cart = await this.cartService.getOrCreateCart(user.id);
    return {
      statusCode: HttpStatus.OK,
      message: 'Cart retrieved successfully',
      cart,
    };
  }

  @Post('add')
  async addToCart(
    @GetUser() user: UserFromJwt,
    @Body() addToCartDto: AddToCartDto,
  ) {
    const cart = await this.cartService.addToCart(user.id, addToCartDto);
    return {
      statusCode: HttpStatus.OK,
      message: 'Item added to cart successfully',
      cart,
    };
  }

  @Put('item/:id')
  async updateCartItem(
    @GetUser() user: UserFromJwt,
    @Param('id') itemId: string,
    @Body() updateCartItemDto: UpdateCartItemDto,
  ) {
    const cart = await this.cartService.updateCartItem(
      user.id,
      itemId,
      updateCartItemDto,
    );
    return {
      statusCode: HttpStatus.OK,
      message: 'Cart item updated successfully',
      cart,
    };
  }

  @Delete('item/:id')
  async removeFromCart(
    @GetUser() user: UserFromJwt,
    @Param('id') itemId: string,
  ) {
    const cart = await this.cartService.removeFromCart(user.id, itemId);
    return {
      statusCode: HttpStatus.OK,
      message: 'Item removed from cart successfully',
      cart,
    };
  }

  @Delete('clear')
  async clearCart(@GetUser() user: UserFromJwt) {
    const cart = await this.cartService.clearCart(user.id);
    return {
      statusCode: HttpStatus.OK,
      message: 'Cart cleared successfully',
      cart,
    };
  }
}
