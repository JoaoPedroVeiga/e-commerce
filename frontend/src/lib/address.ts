// src/lib/api/address.ts
import { Address, CreateAddressDto, UpdateAddressDto } from '@/types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export const addressAPI = {
  // Buscar endereço do usuário
  getAddress: async (): Promise<Address> => {
    const response = await fetch(`${API_BASE_URL}/address`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include', // ← Isso envia os cookies
    });

    if (!response.ok) {
      if (response.status === 404) {
        throw new Error('ADDRESS_NOT_FOUND');
      }
      const error = await response.text();
      throw new Error(error || 'Failed to fetch address');
    }

    return response.json();
  },

  // Criar endereço
  createAddress: async (addressData: CreateAddressDto): Promise<Address> => {
    const response = await fetch(`${API_BASE_URL}/address`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include', // ← Isso envia os cookies
      body: JSON.stringify(addressData),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to create address');
    }

    return response.json();
  },

  // Atualizar endereço
  updateAddress: async (addressData: UpdateAddressDto): Promise<Address> => {
    const response = await fetch(`${API_BASE_URL}/address`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include', // ← Isso envia os cookies
      body: JSON.stringify(addressData),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to update address');
    }

    return response.json();
  },

  // Buscar informações do CEP
  searchCEP: async (cep: string): Promise<any> => {
    const response = await fetch(`${API_BASE_URL}/address/search/${cep}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include', // ← Isso envia os cookies
    });

    if (!response.ok) {
      let errorMessage = 'Failed to search CEP';

      try {
        const error = await response.json();
        errorMessage = error.message || errorMessage;
      } catch {
        const errorText = await response.text();
        errorMessage = errorText || errorMessage;
      }

      throw new Error(errorMessage);
    }

    return response.json();
  },
};