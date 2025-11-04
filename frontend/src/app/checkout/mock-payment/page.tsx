// src/app/checkout/mock-payment/page.tsx (apenas a parte atualizada)
'use client';

import { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { stripeMockAPI } from '@/lib/stripe-mock';

export default function MockPaymentPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const sessionId = searchParams.get('session_id');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ... código anterior ...

  const handlePayment = async (success: boolean) => {
    if (!sessionId) return;

    try {
      setLoading(true);
      setError(null);

      console.log(`Processando pagamento: ${success ? 'SUCESSO' : 'FALHA'}`);
      
      await stripeMockAPI.processPayment(sessionId, success);

      // Disparar eventos para limpar o carrinho após pagamento bem-sucedido
      if (success) {
        window.dispatchEvent(new CustomEvent('cartCleared'));
        window.dispatchEvent(new CustomEvent('cartUpdated'));
        
        // Disparar evento para limpar favoritos (será processado na página de sucesso)
        window.dispatchEvent(new CustomEvent('purchaseComplete', { 
          detail: { sessionId } 
        }));
      }

      // Redirecionar para página de sucesso
      router.push(`/checkout/success?session_id=${sessionId}`);
    } catch (err) {
      console.error('Erro no pagamento:', err);
      setError(err instanceof Error ? err.message : 'Erro ao processar pagamento');
    } finally {
      setLoading(false);
    }
  };

  if (!sessionId) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600">Session ID não encontrado</p>
          <button 
            onClick={() => router.push('/cart')}
            className="mt-4 bg-indigo-600 text-white px-4 py-2 rounded"
          >
            Voltar ao Carrinho
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-md mx-auto px-6">
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            Simulação de Pagamento
          </h1>
          
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
            <p className="text-yellow-800 text-sm">
              <strong>AMBIENTE DE TESTE</strong> - Esta é uma simulação de pagamento
            </p>
            <p className="text-yellow-700 text-xs mt-2">
              Session ID: {sessionId}
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}

          <div className="space-y-4">
            <button
              onClick={() => handlePayment(true)}
              disabled={loading}
              className="w-full bg-green-600 text-white py-3 px-6 rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {loading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Processando...
                </>
              ) : (
                'Simular Pagamento com Sucesso'
              )}
            </button>

            <button
              onClick={() => handlePayment(false)}
              disabled={loading}
              className="w-full bg-red-600 text-white py-3 px-6 rounded-md hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Simular Pagamento com Falha
            </button>

            <button
              onClick={() => router.push('/cart')}
              className="w-full bg-gray-200 text-gray-700 py-3 px-6 rounded-md hover:bg-gray-300"
            >
              Cancelar e Voltar ao Carrinho
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}