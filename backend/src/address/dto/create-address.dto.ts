// src/address/dto/create-address.dto.ts
import { IsNotEmpty, IsString, IsOptional, Matches } from 'class-validator';

export class CreateAddressDto {
  @IsNotEmpty()
  @IsString()
  @Matches(/^\d{5}-?\d{3}$/, {
    message: 'CEP must be in format 00000-000 or 00000000',
  })
  cep: string;

  @IsNotEmpty()
  @IsString()
  number: string;

  @IsOptional()
  @IsString()
  complement?: string;
}
