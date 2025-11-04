import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from 'prisma/prisma.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaService) {}
  async create(createProductDto: CreateProductDto) {
    // Criar o produto
    const product = await this.prisma.product.create({
      data: {
        ...createProductDto,
        price: parseFloat(createProductDto.price.toString()), // Garantir que é float
      },
    });

    return product;
  }

  async findAll() {
    return this.prisma.product.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const product = await this.prisma.product.findUnique({
      where: { id },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return product;
  }

  async update(id: string, updateProductDto: UpdateProductDto) {
    // Verificar se o produto existe
    const existingProduct = await this.prisma.product.findUnique({
      where: { id },
    });

    if (!existingProduct) {
      throw new NotFoundException('Product not found');
    }

    // Se o nome está sendo alterado, verificar se já existe outro com o mesmo nome
    if (
      updateProductDto.name &&
      updateProductDto.name !== existingProduct.name
    ) {
      const productWithSameName = await this.prisma.product.findFirst({
        where: { name: updateProductDto.name },
      });

      if (productWithSameName) {
        throw new ConflictException(
          'Another product with this name already exists',
        );
      }
    }

    // Atualizar o produto
    const updatedProduct = await this.prisma.product.update({
      where: { id },
      data: {
        ...updateProductDto,
        price: updateProductDto.price
          ? parseFloat(updateProductDto.price.toString())
          : undefined,
      },
    });

    return updatedProduct;
  }

  async remove(id: string) {
    // Verificar se o produto existe
    const product = await this.prisma.product.findUnique({
      where: { id },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    // Remover o produto
    await this.prisma.product.delete({
      where: { id },
    });

    return { message: 'Product deleted successfully' };
  }

  async findByCategory(category: string) {
    return this.prisma.product.findMany({
      where: { category },
      orderBy: { createdAt: 'desc' },
    });
  }

  async searchProducts(query: string) {
    return this.prisma.product.findMany({
      where: {
        OR: [
          { name: { contains: query, mode: 'insensitive' } },
          { description: { contains: query, mode: 'insensitive' } },
          { category: { contains: query, mode: 'insensitive' } },
        ],
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getCategories() {
    const categories = await this.prisma.product.groupBy({
      by: ['category'],
      _count: {
        id: true,
      },
      orderBy: {
        category: 'asc',
      },
    });

    return categories.map((cat) => ({
      name: cat.category,
      count: cat._count.id,
    }));
  }

  async findOneWithFavoriteStatus(id: string, userId?: string) {
    const product = await this.prisma.product.findUnique({
      where: { id },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    let isFavorite = false;

    if (userId) {
      const favorite = await this.prisma.favorite.findUnique({
        where: {
          userId_productId: {
            userId,
            productId: id,
          },
        },
      });
      isFavorite = !!favorite;
    }

    return {
      ...product,
      isFavorite,
    };
  }
}
