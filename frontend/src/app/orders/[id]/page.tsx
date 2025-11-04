// app/orders/[id]/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';

import { OrderWithDetails } from '@/types';
import { ordersAPI } from '@/lib/orders';

export default function OrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  
  const [order, setOrder] = useState<OrderWithDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      const fetchOrder = async () => {
        try {
          setLoading(true);
          const orderData = await ordersAPI.getOrder(id);
          setOrder(orderData);
        } catch (err) {
          console.error('Error fetching order:', err);
          setError(err instanceof Error ? err.message : 'Failed to load order');
        } finally {
          setLoading(false);
        }
      };

      fetchOrder();
    }
  }, [id]);

  const getStatusColor = (status: string) => {
    const statusColors = {
      pending: 'bg-yellow-100 text-yellow-800',
      processing: 'bg-blue-100 text-blue-800',
      shipped: 'bg-purple-100 text-purple-800',
      delivered: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
    };
    return statusColors[status as keyof typeof statusColors] || 'bg-gray-100 text-gray-800';
  };

  const getStatusText = (status: string) => {
    const statusTexts = {
      pending: 'Pendente',
      processing: 'Processando',
      shipped: 'Enviado',
      delivered: 'Entregue',
      cancelled: 'Cancelado',
    };
    return statusTexts[status as keyof typeof statusTexts] || status;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-4 px-4 sm:py-8">
        <div className="max-w-4xl mx-auto">
          <div className="flex justify-center items-center min-h-[200px] sm:min-h-[400px]">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Carregando pedido...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-gray-50 py-4 px-4 sm:py-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center py-8 sm:py-12">
            <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
              <span className="text-2xl">⚠️</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900 mb-3 sm:mb-4">
              Pedido não encontrado
            </h1>
            <p className="text-gray-600 mb-6 sm:mb-8 px-4">
              {error || "O pedido que você está procurando não existe."}
            </p>
            <Link 
              href="/orders"
              className="inline-flex items-center justify-center px-6 py-3 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 min-h-[44px] text-base font-medium"
            >
              Voltar para Meus Pedidos
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-4 px-4 sm:py-8">
      <div className="max-w-4xl mx-auto">
        {/* Navigation - Mobile Optimized */}
        <nav className="mb-4 sm:mb-6">
          <Link 
            href="/orders" 
            className="inline-flex items-center text-indigo-600 hover:text-indigo-800 min-h-[44px] px-2 -ml-2"
          >
            <span className="mr-1">←</span>
            Voltar para Meus Pedidos
          </Link>
        </nav>

        <div className="bg-white rounded-lg shadow-sm sm:shadow-md overflow-hidden">
          {/* Order Header - Mobile Optimized */}
          <div className="bg-gray-50 px-4 sm:px-6 py-4 border-b border-gray-200">
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900 break-words">
              Pedido #{order.id.slice(-8).toUpperCase()}
            </h1>
            <div className="flex flex-col mt-3 space-y-2 sm:space-y-0 sm:flex-row sm:justify-between sm:items-center">
              <p className="text-sm sm:text-base text-gray-600">
                Realizado em {formatDate(order.createdAt)}
              </p>
              <span className={`px-3 py-2 sm:py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)} self-start sm:self-auto`}>
                {getStatusText(order.status)}
              </span>
            </div>
          </div>

          {/* Order Details - Mobile Optimized */}
          <div className="p-4 sm:p-6">
            <div className="space-y-6 sm:space-y-8">
              {/* Order Items - Mobile Optimized */}
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-3 sm:mb-4">
                  Itens do Pedido
                </h2>
                <div className="space-y-3">
                  {order.items.map((item) => (
                    <div 
                      key={item.id} 
                      className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg border border-gray-100"
                    >
                      <img
                        src={item.product.imageUrl || '/placeholder-product.jpg'}
                        alt={item.product.name}
                        className="w-12 h-12 sm:w-16 sm:h-16 object-cover rounded-md flex-shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium text-gray-900 text-sm sm:text-base break-words">
                          {item.product.name}
                        </h3>
                        <div className="mt-1 space-y-1">
                          <p className="text-xs sm:text-sm text-gray-500">
                            Quantidade: {item.quantity}
                          </p>
                          <p className="text-xs sm:text-sm text-gray-500">
                            Preço unitário: R$ {item.price.toFixed(2).replace('.', ',')}
                          </p>
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="font-semibold text-gray-900 text-sm sm:text-base">
                          R$ {(item.quantity * item.price).toFixed(2).replace('.', ',')}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Order Summary - Mobile Optimized */}
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-3 sm:mb-4">
                  Resumo do Pedido
                </h2>
                <div className="bg-gray-50 rounded-lg p-4 space-y-3 border border-gray-100">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600 text-sm sm:text-base">Subtotal:</span>
                    <span className="text-gray-900 text-sm sm:text-base">
                      R$ {order.total.toFixed(2).replace('.', ',')}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600 text-sm sm:text-base">Frete:</span>
                    <span className="text-gray-900 text-sm sm:text-base">Grátis</span>
                  </div>
                  <div className="border-t border-gray-200 pt-3">
                    <div className="flex justify-between items-center text-base sm:text-lg font-bold">
                      <span>Total:</span>
                      <span className="text-indigo-600">
                        R$ {order.total.toFixed(2).replace('.', ',')}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Order Timeline - Mobile Optimized */}
                <div className="mt-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-3 sm:mb-4">
                    Status do Pedido
                  </h3>
                  <div className="space-y-3">
                    <div className="flex items-center">
                      <div className="w-3 h-3 bg-green-500 rounded-full mr-3 flex-shrink-0"></div>
                      <span className="text-gray-700 text-sm sm:text-base flex-1">
                        Pedido realizado
                      </span>
                      <span className="text-gray-500 text-xs sm:text-sm ml-2 flex-shrink-0">
                        {formatDate(order.createdAt)}
                      </span>
                    </div>
                    {/* Adicionar mais etapas conforme o status */}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}