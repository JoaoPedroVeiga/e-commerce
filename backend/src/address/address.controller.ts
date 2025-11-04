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
@UseGuards(JwtAuthGuard)
export class AddressController {
  constructor(private addressService: AddressService) {}

  @Post()
  create(
    @Req() req: AuthenticatedRequest,
    @Body() createAddressDto: CreateAddressDto,
  ) {
    return this.addressService.create(req.user.id, createAddressDto);
  }

  @Get()
  findOne(@Req() req: AuthenticatedRequest) {
    return this.addressService.findOne(req.user.id);
  }

  @Patch()
  update(
    @Req() req: AuthenticatedRequest,
    @Body() updateAddressDto: UpdateAddressDto,
  ) {
    return this.addressService.update(req.user.id, updateAddressDto);
  }

  @Delete()
  remove(@Req() req: AuthenticatedRequest) {
    return this.addressService.remove(req.user.id);
  }

  // Rota pública para consultar CEP
  @Get('search/:cep')
  searchCep(@Param('cep') cep: string) {
    return this.addressService.searchCep(cep);
  }
}
