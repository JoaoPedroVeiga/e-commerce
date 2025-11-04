import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from 'prisma/prisma.service';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.user.findMany();
  }

  async findOne(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        name: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async update(id: string, updateData: UpdateUserDto) {
    console.log('🔄 Update service called with:', { id, updateData });

    try {
      const dataToUpdate: any = {};

      console.log('📊 Update data received:', updateData);
      console.log('📊 Name value:', updateData.name);
      console.log('📊 Name is undefined?', updateData.name === undefined);

      if (updateData.name !== undefined) {
        dataToUpdate.name = updateData.name;
        console.log('✅ Name will be updated to:', updateData.name);
      }

      console.log('📦 Data to update:', dataToUpdate);

      if (Object.keys(dataToUpdate).length === 0) {
        console.log('⚠️  No data to update, returning current user');
        return this.findOne(id);
      }

      const user = await this.prisma.user.update({
        where: { id },
        data: dataToUpdate,
        select: {
          id: true,
          email: true,
          name: true,
          createdAt: true,
          updatedAt: true,
        },
      });

      console.log('✅ User updated successfully:', user);
      return user;
    } catch (error) {
      console.error('❌ Update error:', error);
      if (error.code === 'P2025') {
        throw new NotFoundException('User not found');
      }
      throw error;
    }
  }

  // NOVO MÉTODO - Delete user
  async remove(id: string) {
    console.log('🗑️  Delete service called for user:', id);

    try {
      // Verifica se o usuário existe
      const user = await this.prisma.user.findUnique({
        where: { id },
      });

      if (!user) {
        throw new NotFoundException('User not found');
      }

      // Deleta o usuário
      await this.prisma.user.delete({
        where: { id },
      });

      console.log('✅ User deleted successfully:', id);
    } catch (error) {
      console.error('❌ Delete error:', error);

      if (error.code === 'P2025') {
        throw new NotFoundException('User not found');
      }

      // Erro de violação de chave estrangeira (se houver relacionamentos)
      if (error.code === 'P2003') {
        throw new BadRequestException(
          'Cannot delete user because it has related records. Please delete related records first.',
        );
      }

      throw error;
    }
  }
}
