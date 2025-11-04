// src/lib/stripe-mock.ts - ARQUIVO CORRETO
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export const stripeMockAPI = {
  // Criar sessão de checkout mock
  createCheckoutSession: async (): Promise<{ sessionId: string; url: string }> => {
    console.log('Creating mock checkout session...');
    
    const response = await fetch(`${API_BASE_URL}/stripe-mock/create-checkout-session`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(errorText || 'Failed to create mock checkout session');
    }

    const data = await response.json();
    return data.data;
  },

  // Processar pagamento mock
  processPayment: async (sessionId: string, success: boolean = true): Promise<any> => {
    console.log(`Processing mock payment for session: ${sessionId}`);
    
    const response = await fetch(`${API_BASE_URL}/stripe-mock/process-payment/${sessionId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ success }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(errorText || 'Failed to process mock payment');
    }

    const data = await response.json();
    return data.data;
  },

  // Verificar status da sessão mock
  getSessionStatus: async (sessionId: string): Promise<any> => {
    const response = await fetch(`${API_BASE_URL}/stripe-mock/session-status/${sessionId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(error || 'Failed to get mock session status');
    }

    const data = await response.json();
    return data.data;
  },
};