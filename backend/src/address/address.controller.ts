// src/address/address.controller.ts
import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  UseGuards,
  Req,
  Param,
  BadRequestException,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AddressService } from './address.service';
import { CreateAddressDto } from './dto/create-address.dto';
import { UpdateAddressDto } from './dto/update-address.dto';

interface AuthenticatedRequest extends Request {
  user: {
    id: string;
    email: string;
    name: string;
  };
}

@Controller('address')
export class AddressController {
  // Remove o UseGuards aqui para aplicar apenas nos métodos específicos
  constructor(private addressService: AddressService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  create(
    @Req() req: AuthenticatedRequest,
    @Body() createAddressDto: CreateAddressDto,
  ) {
    return this.addressService.create(req.user.id, createAddressDto);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  findOne(@Req() req: AuthenticatedRequest) {
    return this.addressService.findOne(req.user.id);
  }

  @Patch()
  @UseGuards(JwtAuthGuard)
  update(
    @Req() req: AuthenticatedRequest,
    @Body() updateAddressDto: UpdateAddressDto,
  ) {
    return this.addressService.update(req.user.id, updateAddressDto);
  }

  @Delete()
  @UseGuards(JwtAuthGuard)
  remove(@Req() req: AuthenticatedRequest) {
    return this.addressService.remove(req.user.id);
  }

  @Get('search/:cep')
  @UseGuards(JwtAuthGuard) // Mantém protegido para uso normal
  searchCep(@Param('cep') cep: string) {
    const cleanCep = cep.replace(/\D/g, '');
    if (cleanCep.length !== 8) {
      throw new BadRequestException('Invalid CEP format. Must have 8 digits.');
    }

    return this.addressService.searchCep(cleanCep);
  }

  // ✅ NOVO ENDPOINT PÚBLICO APENAS PARA TESTE
  @Get('public/test-cep/:cep')
  async testCep(@Param('cep') cep: string) {
    try {
      const cleanCep = cep.replace(/\D/g, '');

      if (cleanCep.length !== 8) {
        return {
          success: false,
          error: 'CEP must have exactly 8 digits',
          input: cep,
          cleanCep: cleanCep,
        };
      }

      console.log('🔍 Testing ViaCEP for:', cleanCep);
      const result = await this.addressService.searchCep(cleanCep);

      return {
        success: true,
        data: result,
        message: 'CEP found successfully',
      };
    } catch (error) {
      console.error('❌ Error in testCep:', error);

      return {
        success: false,
        error: error.message,
        status: error.getStatus ? error.getStatus() : 500,
        input: cep,
      };
    }
  }
}
