// src/lib/api/cart.ts
import { CartResponseDto, UpdateCartItemDto } from '@/types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export const cartAPI = {
  // Obter carrinho do usuário - CORRIGIDO
  getCart: async (): Promise<CartResponseDto> => {
    const response = await fetch(`${API_BASE_URL}/cart`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(error || 'Failed to fetch cart');
    }

    const data = await response.json();
    // Verifica a estrutura da resposta e ajusta conforme necessário
    return data.cart || data; // Tenta acessar data.cart, se não existir, retorna data
  },

  // Adicionar item ao carrinho
  addToCart: async (productId: string, quantity: number): Promise<CartResponseDto> => {
    const response = await fetch(`${API_BASE_URL}/cart/add`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify({ productId, quantity }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(error || 'Failed to add item to cart');
    }

    const data = await response.json();
    return data.cart || data; // Tenta acessar data.cart, se não existir, retorna data
  },

  // Atualizar item do carrinho
  updateItem: async (itemId: string, data: UpdateCartItemDto): Promise<CartResponseDto> => {
    const response = await fetch(`${API_BASE_URL}/cart/item/${itemId}`, { // Note: 'item' singular
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(error || 'Failed to update cart item');
    }

    const responseData = await response.json();
    return responseData.cart || responseData;
  },

  // Remover item do carrinho - CORRIGIDO
  removeItem: async (itemId: string): Promise<CartResponseDto> => {
    const response = await fetch(`${API_BASE_URL}/cart/item/${itemId}`, { // Note: 'item' singular
      method: 'DELETE',
      credentials: 'include',
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(error || 'Failed to remove cart item');
    }

    const responseData = await response.json();
    return responseData.cart || responseData;
  },

  // Limpar carrinho - CORRIGIDO
  clearCart: async (): Promise<CartResponseDto> => {
    const response = await fetch(`${API_BASE_URL}/cart/clear`, { // Note: '/clear'
      method: 'DELETE',
      credentials: 'include',
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(error || 'Failed to clear cart');
    }

    const responseData = await response.json();
    return responseData.cart || responseData;
  },
};