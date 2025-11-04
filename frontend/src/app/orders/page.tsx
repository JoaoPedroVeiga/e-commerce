// app/orders/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { OrderWithDetails } from '@/types';
import { ordersAPI } from '@/lib/orders';

export default function OrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<OrderWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancellingOrder, setCancellingOrder] = useState<string | null>(null);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        const ordersData = await ordersAPI.getMyOrders();
        setOrders(ordersData);
      } catch (err) {
        console.error('Error fetching orders:', err);
        setError(err instanceof Error ? err.message : 'Failed to load orders');
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const handleCancelOrder = async (orderId: string) => {
    if (!window.confirm('Tem certeza que deseja cancelar este pedido?')) {
      return;
    }

    try {
      setCancellingOrder(orderId);
      await ordersAPI.cancelOrder(orderId);
      
      setOrders(prev => prev.map(order => 
        order.id === orderId 
          ? { ...order, status: 'cancelled' }
          : order
      ));
      
      alert('Pedido cancelado com sucesso!');
    } catch (err) {
      console.error('Error cancelling order:', err);
      alert(err instanceof Error ? err.message : 'Erro ao cancelar pedido');
    } finally {
      setCancellingOrder(null);
    }
  };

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
      <div className="min-h-screen bg-gray-50 py-4 sm:py-8">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8">
          <div className="mb-6 sm:mb-8">
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Meus Pedidos</h1>
            <p className="text-gray-600 mt-1 sm:mt-2 text-sm sm:text-base">Acompanhe seus pedidos</p>
          </div>
          
          <div className="animate-pulse space-y-4 sm:space-y-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-white rounded-lg shadow-sm sm:shadow-md p-4 sm:p-6">
                <div className="h-5 sm:h-6 bg-gray-200 rounded w-1/2 sm:w-1/4 mb-3 sm:mb-4"></div>
                <div className="h-4 bg-gray-200 rounded w-2/3 sm:w-1/3 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2 sm:w-1/4 mb-3 sm:mb-4"></div>
                <div className="h-16 sm:h-20 bg-gray-200 rounded mb-3 sm:mb-4"></div>
                <div className="h-9 sm:h-10 bg-gray-200 rounded w-28 sm:w-32"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 py-4 sm:py-8">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8">
          <div className="text-center py-8 sm:py-12">
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900 mb-3 sm:mb-4">Erro ao carregar pedidos</h1>
            <p className="text-gray-600 mb-6 sm:mb-8 text-sm sm:text-base">{error}</p>
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-0 justify-center">
              <button
                onClick={() => window.location.reload()}
                className="px-5 py-2.5 sm:px-6 sm:py-3 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 text-sm sm:text-base min-h-[44px]"
              >
                Tentar Novamente
              </button>
              <Link 
                href="/"
                className="px-5 py-2.5 sm:px-6 sm:py-3 bg-gray-600 text-white rounded-md hover:bg-gray-700 text-sm sm:text-base min-h-[44px] text-center"
              >
                Continuar Comprando
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-4 sm:py-8">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8">
        {/* Header */}
        <div className="mb-6 sm:mb-8">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 sm:gap-0">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Meus Pedidos</h1>
              <p className="text-gray-600 mt-1 sm:mt-2 text-sm sm:text-base">
                {orders.length === 0 
                  ? 'Você ainda não fez nenhum pedido' 
                  : `Você tem ${orders.length} pedido(s)`}
              </p>
            </div>
            <Link
              href="/"
              className="px-5 py-2.5 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 text-sm sm:text-base text-center min-h-[44px] flex items-center justify-center w-full sm:w-auto"
            >
              Continuar Comprando
            </Link>
          </div>
        </div>

        {orders.length === 0 ? (
          <div className="text-center py-8 sm:py-12">
            <div className="bg-white rounded-lg shadow-sm sm:shadow-md p-6 sm:p-8 max-w-md mx-auto">
              <h2 className="text-lg sm:text-xl font-semibold text-gray-900 mb-3 sm:mb-4">
                Nenhum pedido encontrado
              </h2>
              <p className="text-gray-600 mb-5 sm:mb-6 text-sm sm:text-base">
                Você ainda não realizou nenhum pedido. Comece a explorar nossos produtos!
              </p>
              <Link
                href="/"
                className="px-5 py-2.5 sm:px-6 sm:py-3 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 text-sm sm:text-base min-h-[44px] inline-flex items-center justify-center w-full sm:w-auto"
              >
                Explorar Produtos
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-4 sm:space-y-6">
            {orders.map((order) => (
              <div key={order.id} className="bg-white rounded-lg shadow-sm sm:shadow-md overflow-hidden">
                {/* Order Header */}
                <div className="border-b border-gray-200 px-4 sm:px-6 py-3 sm:py-4">
                  <div className="flex flex-col gap-2 sm:gap-0">
                    <div className="flex justify-between items-start sm:items-center">
                      <div className="flex-1">
                        <h3 className="text-base sm:text-lg font-semibold text-gray-900">
                          Pedido #{order.id.slice(-8).toUpperCase()}
                        </h3>
                        <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                          {formatDate(order.createdAt)}
                        </p>
                      </div>
                      <div className="text-right sm:text-left">
                        <span className="text-lg font-bold text-gray-900 block sm:inline">
                          R$ {order.total.toFixed(2).replace('.', ',')}
                        </span>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className={`px-2 py-1 sm:px-3 sm:py-1 rounded-full text-xs sm:text-sm font-medium ${getStatusColor(order.status)}`}>
                        {getStatusText(order.status)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Order Items */}
                <div className="p-4 sm:p-6">
                  <h4 className="text-sm sm:text-md font-semibold text-gray-900 mb-3 sm:mb-4">Itens do Pedido</h4>
                  <div className="space-y-3 sm:space-y-4">
                    {order.items.map((item) => (
                      <div key={item.id} className="flex items-start sm:items-center gap-3 sm:gap-4">
                        <img
                          src={item.product.imageUrl || '/placeholder-product.jpg'}
                          alt={item.product.name}
                          className="w-12 h-12 sm:w-16 sm:h-16 object-cover rounded-md flex-shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <h5 className="font-medium text-gray-900 text-sm sm:text-base truncate">
                            {item.product.name}
                          </h5>
                          <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                            {item.quantity} × R$ {item.price.toFixed(2).replace('.', ',')}
                          </p>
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

                {/* Order Actions */}
                <div className="border-t border-gray-200 px-4 sm:px-6 py-3 sm:py-4 bg-gray-50">
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 sm:gap-0">
                    <div className="text-xs sm:text-sm text-gray-500 text-center sm:text-left">
                      Atualizado: {formatDate(order.updatedAt)}
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2 sm:space-x-3">
                      <button
                        onClick={() => router.push(`/orders/${order.id}`)}
                        className="px-4 py-2.5 text-indigo-600 border border-indigo-600 rounded-md hover:bg-indigo-50 text-sm sm:text-base min-h-[44px]"
                      >
                        Ver Detalhes
                      </button>
                      
                      {(order.status === 'pending' || order.status === 'processing') && (
                        <button
                          onClick={() => handleCancelOrder(order.id)}
                          disabled={cancellingOrder === order.id}
                          className="px-4 py-2.5 text-red-600 border border-red-600 rounded-md hover:bg-red-50 disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base min-h-[44px]"
                        >
                          {cancellingOrder === order.id ? (
                            <div className="flex items-center justify-center">
                              <div className="w-4 h-4 border-2 border-red-600 border-t-transparent rounded-full animate-spin mr-2"></div>
                              Cancelando...
                            </div>
                          ) : (
                            'Cancelar Pedido'
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}