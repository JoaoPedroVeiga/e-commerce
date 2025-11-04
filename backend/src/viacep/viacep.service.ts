// src/viacep/viacep.service.ts
import { Injectable, BadRequestException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

export interface ViaCepResponse {
  cep: string;
  logradouro: string;
  complemento: string;
  bairro: string;
  localidade: string;
  uf: string;
  erro?: boolean;
}

// Nova interface para o endereço formatado
export interface FormattedAddress {
  cep: string;
  street: string;
  neighborhood: string;
  city: string;
  state: string;
}

@Injectable()
export class ViaCepService {
  private readonly BASE_URL = 'https://viacep.com.br/ws';

  constructor(private httpService: HttpService) {}

  async searchCep(cep: string): Promise<ViaCepResponse> {
    const cleanCep = cep.replace(/\D/g, '');

    if (cleanCep.length !== 8) {
      throw new BadRequestException('CEP must have 8 digits');
    }

    try {
      const response = await firstValueFrom(
        this.httpService.get<ViaCepResponse>(
          `${this.BASE_URL}/${cleanCep}/json`,
        ),
      );

      if (response.data.erro) {
        throw new BadRequestException('CEP not found');
      }

      return response.data;
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException('Error consulting ViaCEP');
    }
  }

  // Tipo explícito no retorno
  formatAddress(viaCepData: ViaCepResponse): FormattedAddress {
    return {
      cep: viaCepData.cep,
      street: viaCepData.logradouro,
      neighborhood: viaCepData.bairro,
      city: viaCepData.localidade,
      state: viaCepData.uf,
    };
  }
}
