// src/app/checkout/success/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle, Package, Mail, Heart } from 'lucide-react';
import { useFavoritesCleanup } from '@/hooks/useFavoritesCleanup';

export default function SuccessPage() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get('session_id');
  const [favoritesCleaned, setFavoritesCleaned] = useState(false);
  
  // Usar o hook de limpeza
  useFavoritesCleanup();

  useEffect(() => {
    if (!sessionId) return;

    // Disparar eventos para limpar carrinho
    window.dispatchEvent(new CustomEvent('cartCleared'));
    window.dispatchEvent(new CustomEvent('cartUpdated'));
    
    // Disparar evento de compra concluída
    window.dispatchEvent(new CustomEvent('purchaseComplete', { 
      detail: { sessionId } 
    }));
    
    setFavoritesCleaned(true);
  }, [sessionId]);

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-2xl mx-auto px-6">
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <div className="flex justify-center mb-6">
            <CheckCircle className="w-16 h-16 text-green-500" />
          </div>
          
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Pagamento Confirmado!
          </h1>
          
          <p className="text-gray-600 mb-6">
            Seu pedido foi processado com sucesso. Você receberá um e-mail de confirmação em breve.
            Obrigado por comprar conosco!
          </p>

          {sessionId && (
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <p className="text-sm text-gray-600">
                <strong>ID do Pedido:</strong> {sessionId}
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <div className="flex flex-col items-center p-4 bg-blue-50 rounded-lg">
              <Mail className="w-8 h-8 text-blue-600 mb-2" />
              <p className="text-sm text-gray-700">Confirmação por e-mail</p>
            </div>
            
            <div className="flex flex-col items-center p-4 bg-green-50 rounded-lg">
              <Package className="w-8 h-8 text-green-600 mb-2" />
              <p className="text-sm text-gray-700">Preparando seu pedido</p>
            </div>
            
            <div className="flex flex-col items-center p-4 bg-purple-50 rounded-lg">
              <CheckCircle className="w-8 h-8 text-purple-600 mb-2" />
              <p className="text-sm text-gray-700">Pagamento aprovado</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/orders"
              className="bg-indigo-600 text-white px-6 py-3 rounded-md hover:bg-indigo-700 transition-colors"
            >
              Acompanhar Pedido
            </Link>
            
            <Link
              href="/"
              className="bg-gray-200 text-gray-700 px-6 py-3 rounded-md hover:bg-gray-300 transition-colors"
            >
              Continuar Comprando
            </Link>

            <Link
              href="/favorites"
              className="bg-pink-600 text-white px-6 py-3 rounded-md hover:bg-pink-700 transition-colors"
            >
              Ver Favoritos
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}