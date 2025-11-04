// lib/api/ordersAPI.ts - VERSÃO CORRIGIDA

import { OrderWithDetails } from '@/types';
import { API_BASE_URL } from './api';

export const ordersAPI = {
  // Buscar pedidos do usuário - SEM Bearer token, usando cookies
  getMyOrders: async (): Promise<OrderWithDetails[]> => {
    const response = await fetch(`${API_BASE_URL}/orders/my-orders`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include', // ✅ Usa cookies
    });

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('Sessão expirada. Faça login novamente.');
      }
      const error = await response.text();
      throw new Error(error || 'Failed to fetch orders');
    }

    const data = await response.json();
    return data.orders || [];
  },

  getOrder: async (id: string): Promise<OrderWithDetails> => {
    const response = await fetch(`${API_BASE_URL}/orders/${id}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include', // ✅ Usa cookies
    });

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('Sessão expirada. Faça login novamente.');
      }
      const error = await response.text();
      throw new Error(error || `Failed to fetch order: ${id}`);
    }

    const data = await response.json();
    return data.order;
  },

  cancelOrder: async (id: string): Promise<void> => {
    const response = await fetch(`${API_BASE_URL}/orders/${id}/cancel`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include', // ✅ Usa cookies
    });

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('Sessão expirada. Faça login novamente.');
      }
      const error = await response.text();
      throw new Error(error || `Failed to cancel order: ${id}`);
    }
  },
};