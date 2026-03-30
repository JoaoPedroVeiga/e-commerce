// src/address/address.service.ts
import {
  Injectable,
  ConflictException,
  NotFoundException,
  BadRequestException,
  ServiceUnavailableException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from 'prisma/prisma.service';
import { ViaCepService, FormattedAddress } from '../viacep/viacep.service';
import { UpdateAddressDto } from './dto/update-address.dto';
import { CreateAddressDto } from './dto/create-address.dto';

@Injectable()
export class AddressService {
  private readonly logger = new Logger(AddressService.name);

  constructor(
    private prisma: PrismaService,
    private viaCepService: ViaCepService,
  ) {}

  async create(userId: string, createAddressDto: CreateAddressDto) {
    const existingAddress = await this.prisma.address.findUnique({
      where: { userId },
    });

    if (existingAddress) {
      throw new ConflictException('User already has an address');
    }

    try {
      const viaCepData = await this.viaCepService.searchCep(
        createAddressDto.cep,
      );
      const formattedAddress: FormattedAddress =
        this.viaCepService.formatAddress(viaCepData);

      return this.prisma.address.create({
        data: {
          userId,
          ...formattedAddress,
          number: createAddressDto.number,
          complement: createAddressDto.complement,
        },
      });
    } catch (error) {
      this.logger.error(`Error creating address for user ${userId}:`, error);

      if (error instanceof BadRequestException) {
        throw error; // Propaga erros de CEP inválido/não encontrado
      }

      throw new ServiceUnavailableException(
        'Error creating address. Please try again.',
      );
    }
  }

  async findOne(userId: string) {
    const address = await this.prisma.address.findUnique({
      where: { userId },
    });

    if (!address) {
      throw new NotFoundException('Address not found');
    }

    return address;
  }

  async update(userId: string, updateAddressDto: UpdateAddressDto) {
    const existingAddress = await this.findOne(userId);

    // Tipo explícito para updateData
    const updateData: {
      number?: string;
      complement?: string;
      cep?: string;
      street?: string;
      neighborhood?: string;
      city?: string;
      state?: string;
    } = { ...updateAddressDto };

    if (updateAddressDto.cep && updateAddressDto.cep !== existingAddress.cep) {
      const viaCepData = await this.viaCepService.searchCep(
        updateAddressDto.cep,
      );
      const formattedAddress: FormattedAddress =
        this.viaCepService.formatAddress(viaCepData); // ← Tipo explícito

      Object.assign(updateData, formattedAddress);
    }

    return this.prisma.address.update({
      where: { userId },
      data: updateData,
    });
  }

  async remove(userId: string) {
    await this.findOne(userId);

    return this.prisma.address.delete({
      where: { userId },
    });
  }

  async searchCep(cep: string) {
    this.logger.log(`Searching CEP: ${cep}`);

    try {
      const result = await this.viaCepService.searchCep(cep);
      this.logger.log(`CEP found: ${result.cep}`);
      return result;
    } catch (error) {
      this.logger.error(`Error searching CEP ${cep}:`, error);
      throw error; // Propaga a exceção original
    }
  }
}
