import {
  Controller,
  Get,
  UseGuards,
  Req,
  Param,
  Patch,
  Body,
  BadRequestException,
  Delete,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Request } from 'express';
import { UpdateUserDto } from './dto/update-user.dto';

// Interface para tipagem
interface AuthenticatedRequest extends Request {
  user: {
    id: string;
    email: string;
    name: string;
  };
}

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get()
  async findAll() {
    return this.usersService.findAll();
  }

  @Get('profile/me')
  async getProfile(@Req() req: AuthenticatedRequest) {
    console.log('✅ ROTA GET /users/profile/me ACESSADA');
    console.log('User from request:', req.user);
    return this.usersService.findOne(req.user.id);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }

  @Patch('profile/me')
  async updateProfile(
    @Req() req: AuthenticatedRequest,
    @Body() updateData: UpdateUserDto,
  ) {
    console.log('✅ ROTA PATCH /users/profile/me ACESSADA');
    console.log('Updating profile for user:', req.user.id);
    console.log('Update data:', updateData);

    if (!updateData.name || updateData.name.trim() === '') {
      throw new BadRequestException('Name cannot be empty');
    }

    return this.usersService.update(req.user.id, updateData);
  }

  // NOVO ENDPOINT - Delete user profile (próprio usuário)
  @Delete('profile/me')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteProfile(@Req() req: AuthenticatedRequest) {
    console.log('✅ ROTA DELETE /users/profile/me ACESSADA');
    console.log('Deleting profile for user:', req.user.id);

    await this.usersService.remove(req.user.id);
  }

  // ENDPOINT para administradores deletarem outros usuários (opcional)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string) {
    console.log(`✅ ROTA DELETE /users/${id} ACESSADA`);

    await this.usersService.remove(id);
  }
}
