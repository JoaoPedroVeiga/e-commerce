// src/viacep/viacep.service.ts
import { Injectable, BadRequestException, InternalServerErrorException, ServiceUnavailableException, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { AxiosError } from 'axios';

// Atualize a interface para refletir a resposta real
export interface ViaCepResponse {
  cep: string;
  logradouro: string;
  complemento: string;
  unidade?: string;
  bairro: string;
  localidade: string;
  uf: string;
  estado?: string;
  regiao?: string;
  ibge?: string;
  gia?: string;
  ddd?: string;
  siafi?: string;
  erro?: boolean;
}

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
  private readonly logger = new Logger(ViaCepService.name);

  constructor(private httpService: HttpService) {}

  async searchCep(cep: string): Promise<ViaCepResponse> {
    const cleanCep = cep.replace(/\D/g, '');

    if (cleanCep.length !== 8) {
      throw new BadRequestException('CEP must have 8 digits');
    }

    try {
      this.logger.log(`Consulting ViaCEP for: ${cleanCep}`);

      const response = await firstValueFrom(
        this.httpService.get<ViaCepResponse>(
          `${this.BASE_URL}/${cleanCep}/json/`
        ),
      );

      this.logger.debug(`ViaCEP raw response: ${JSON.stringify(response.data)}`);

      // Verifica se é um objeto vazio ou se tem erro
      if (!response.data || response.data.erro === true) {
        throw new BadRequestException('CEP não encontrado');
      }

      // Verifica se tem campos mínimos
      if (!response.data.cep || !response.data.localidade || !response.data.uf) {
        throw new BadRequestException('Dados do CEP incompletos');
      }

      return response.data;
    } catch (error) {
      this.logger.error(`Error consulting ViaCEP for ${cleanCep}:`, error);

      if (error instanceof BadRequestException) {
        throw error;
      }

      if (error instanceof AxiosError) {
        this.logger.error(`Axios error: ${error.code} - ${error.message}`);
        throw new ServiceUnavailableException('Serviço de CEP indisponível');
      }

      throw new ServiceUnavailableException('Erro ao consultar CEP. Tente novamente.');
    }
  }

  formatAddress(viaCepData: ViaCepResponse): FormattedAddress {
    // Validação mais robusta
    if (!viaCepData.cep || !viaCepData.localidade || !viaCepData.uf) {
      throw new BadRequestException('Dados de endereço inválidos do ViaCEP');
    }

    return {
      cep: viaCepData.cep.replace(/\D/g, ''),
      street: viaCepData.logradouro || '',
      neighborhood: viaCepData.bairro || '',
      city: viaCepData.localidade,
      state: viaCepData.uf,
    };
  }
}