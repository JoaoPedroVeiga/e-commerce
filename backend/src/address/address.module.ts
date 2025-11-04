// src/address/address.module.ts
import { Module } from '@nestjs/common';
import { AddressService } from './address.service';
import { AddressController } from './address.controller';
import { PrismaModule } from 'prisma/prisma.module';
import { ViaCepModule } from '../viacep/viacep.module';

@Module({
  imports: [PrismaModule, ViaCepModule],
  controllers: [AddressController],
  providers: [AddressService],
  exports: [AddressService],
})
export class AddressModule {}
