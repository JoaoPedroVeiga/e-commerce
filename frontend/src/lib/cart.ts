// src/lib/api/cart.ts
import { CartResponseDto, UpdateCartItemDto } from '@/types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export const cartAPI = {
  // Obter carrinho do usuário - TRATA USUÁRIO NÃO LOGADO
  getCart: async (): Promise<CartResponseDto | null> => {
    try {
      const response = await fetch(`${API_BASE_URL}/cart`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });

      // Se o usuário não está autenticado, retorna null em vez de erro
      if (response.status === 401) {
        console.log('User not authenticated - returning empty cart');
        return null;
      }

      if (!response.ok) {
        const error = await response.text();
        throw new Error(error || 'Failed to fetch cart');
      }

      const data = await response.json();
      return data.cart || data;
    } catch (error) {
      console.error('Error fetching cart:', error);
      // Se for erro de rede ou outro, retorna null
      return null;
    }
  },

  // Adicionar item ao carrinho - TRATA USUÁRIO NÃO LOGADO
  addToCart: async (productId: string, quantity: number): Promise<CartResponseDto | null> => {
    try {
      const response = await fetch(`${API_BASE_URL}/cart/add`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ productId, quantity }),
      });

      // Se o usuário não está autenticado, retorna null
      if (response.status === 401) {
        console.log('User not authenticated - cannot add to cart');
        return null;
      }

      if (!response.ok) {
        const error = await response.text();
        throw new Error(error || 'Failed to add item to cart');
      }

      const data = await response.json();
      return data.cart || data;
    } catch (error) {
      console.error('Error adding to cart:', error);
      return null;
    }
  },

  // Atualizar item do carrinho - TRATA USUÁRIO NÃO LOGADO
  updateItem: async (itemId: string, data: UpdateCartItemDto): Promise<CartResponseDto | null> => {
    try {
      const response = await fetch(`${API_BASE_URL}/cart/item/${itemId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(data),
      });

      // Se o usuário não está autenticado, retorna null
      if (response.status === 401) {
        console.log('User not authenticated - cannot update cart');
        return null;
      }

      if (!response.ok) {
        const error = await response.text();
        throw new Error(error || 'Failed to update cart item');
      }

      const responseData = await response.json();
      return responseData.cart || responseData;
    } catch (error) {
      console.error('Error updating cart item:', error);
      return null;
    }
  },

  // Remover item do carrinho - TRATA USUÁRIO NÃO LOGADO
  removeItem: async (itemId: string): Promise<CartResponseDto | null> => {
    try {
      const response = await fetch(`${API_BASE_URL}/cart/item/${itemId}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      // Se o usuário não está autenticado, retorna null
      if (response.status === 401) {
        console.log('User not authenticated - cannot remove item');
        return null;
      }

      if (!response.ok) {
        const error = await response.text();
        throw new Error(error || 'Failed to remove cart item');
      }

      const responseData = await response.json();
      return responseData.cart || responseData;
    } catch (error) {
      console.error('Error removing cart item:', error);
      return null;
    }
  },

  // Limpar carrinho - TRATA USUÁRIO NÃO LOGADO
  clearCart: async (): Promise<CartResponseDto | null> => {
    try {
      const response = await fetch(`${API_BASE_URL}/cart/clear`, {
        method: 'DELETE',
        credentials: 'include',
      });

      // Se o usuário não está autenticado, retorna null
      if (response.status === 401) {
        console.log('User not authenticated - cannot clear cart');
        return null;
      }

      if (!response.ok) {
        const error = await response.text();
        throw new Error(error || 'Failed to clear cart');
      }

      const responseData = await response.json();
      return responseData.cart || responseData;
    } catch (error) {
      console.error('Error clearing cart:', error);
      return null;
    }
  },
};