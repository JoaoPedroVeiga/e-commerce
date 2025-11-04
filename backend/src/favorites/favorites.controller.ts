import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Body,
  UseGuards,
  HttpStatus,
  Req,
} from '@nestjs/common';
import { FavoritesService } from './favorites.service';
import { AddFavoriteDto } from './dto/add-favorite.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Request } from 'express';

interface AuthenticatedRequest extends Request {
  user: {
    id: string;
    email: string;
    name?: string;
  };
}

@Controller('favorites')
@UseGuards(JwtAuthGuard)
export class FavoritesController {
  constructor(private readonly favoritesService: FavoritesService) {}

  @Post()
  async addToFavorites(
    @Req() req: AuthenticatedRequest,
    @Body() addFavoriteDto: AddFavoriteDto,
  ) {
    const userId = req.user.id; // Mude para id
    const favorite = await this.favoritesService.addToFavorites(
      userId,
      addFavoriteDto,
    );

    return {
      statusCode: HttpStatus.CREATED,
      message: 'Product added to favorites',
      favorite,
    };
  }

  @Delete(':productId')
  async removeFromFavorites(
    @Req() req: AuthenticatedRequest,
    @Param('productId') productId: string,
  ) {
    const userId = req.user.id;
    const result = await this.favoritesService.removeFromFavorites(
      userId,
      productId,
    );

    return {
      statusCode: HttpStatus.OK,
      message: result.message,
    };
  }

  @Get()
  async getUserFavorites(@Req() req: AuthenticatedRequest) {
    const userId = req.user.id;
    const { favorites, total } =
      await this.favoritesService.getUserFavorites(userId);

    return {
      statusCode: HttpStatus.OK,
      message: 'Favorites retrieved successfully',
      favorites,
      total,
    };
  }

  @Get('products')
  async getFavoriteProducts(@Req() req: AuthenticatedRequest) {
    const userId = req.user.id;
    const { products, total } =
      await this.favoritesService.getFavoriteProducts(userId);

    return {
      statusCode: HttpStatus.OK,
      message: 'Favorite products retrieved successfully',
      products,
      total,
    };
  }

  @Get('check/:productId')
  async checkIfFavorite(
    @Req() req: AuthenticatedRequest,
    @Param('productId') productId: string,
  ) {
    const userId = req.user.id;
    const { isFavorite } = await this.favoritesService.checkIfFavorite(
      userId,
      productId,
    );

    return {
      statusCode: HttpStatus.OK,
      message: 'Favorite status checked',
      isFavorite,
    };
  }
}
