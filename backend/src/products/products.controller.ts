import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  HttpStatus,
} from '@nestjs/common';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  async create(@Body() createProductDto: CreateProductDto) {
    const product = await this.productsService.create(createProductDto);
    return {
      statusCode: HttpStatus.CREATED,
      message: 'Product created successfully',
      product,
    };
  }

  @Get()
  async findAll() {
    const products = await this.productsService.findAll();
    return {
      statusCode: HttpStatus.OK,
      message: 'Products retrieved successfully',
      products,
    };
  }

  @Get('search')
  async search(@Query('q') query: string) {
    const products = await this.productsService.searchProducts(query);
    return {
      statusCode: HttpStatus.OK,
      message: 'Products search completed',
      products,
    };
  }

  @Get('category/:category')
  async findByCategory(@Param('category') category: string) {
    const products = await this.productsService.findByCategory(category);
    return {
      statusCode: HttpStatus.OK,
      message: 'Products retrieved by category',
      products,
    };
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const product = await this.productsService.findOne(id);
    return {
      statusCode: HttpStatus.OK,
      message: 'Product retrieved successfully',
      product,
    };
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  async update(
    @Param('id') id: string,
    @Body() updateProductDto: UpdateProductDto,
  ) {
    const product = await this.productsService.update(id, updateProductDto);
    return {
      statusCode: HttpStatus.OK,
      message: 'Product updated successfully',
      product,
    };
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async remove(@Param('id') id: string) {
    const result = await this.productsService.remove(id);
    return {
      statusCode: HttpStatus.OK,
      message: result.message,
    };
  }

  @Get('categories/list')
  async getCategories() {
    // Use o service em vez de acessar o prisma diretamente
    const categories = await this.productsService.getCategories();

    return {
      statusCode: HttpStatus.OK,
      message: 'Categories retrieved successfully',
      categories, // Já está formatado pelo service
    };
  }
}
