// src/app/cart/page.tsx
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { cartAPI } from '@/lib/api';
import { CartResponseDto } from '@/types';

export default function CartPage() {
  const [cart, setCart] = useState<CartResponseDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingItems, setUpdatingItems] = useState<Set<string>>(new Set());
  const [removingItems, setRemovingItems] = useState<Set<string>>(new Set());

  // Função para emitir evento quando o carrinho é atualizado
  const emitCartUpdate = () => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('cartUpdated'));
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  const fetchCart = async () => {
    try {
      setLoading(true);
      const cartData = await cartAPI.getCart();
      setCart(cartData);
    } catch (err) {
      console.error('Error fetching cart:', err);
      setError(err instanceof Error ? err.message : 'Failed to load cart');
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (itemId: string, newQuantity: number) => {
    if (newQuantity < 1) return;

    try {
      setUpdatingItems(prev => new Set(prev).add(itemId));
      await cartAPI.updateItem(itemId, { quantity: newQuantity });
      await fetchCart();
      emitCartUpdate(); // Notificar sobre a atualização
    } catch (err) {
      console.error('Error updating item:', err);
      setError(err instanceof Error ? err.message : 'Failed to update item');
    } finally {
      setUpdatingItems(prev => {
        const newSet = new Set(prev);
        newSet.delete(itemId);
        return newSet;
      });
    }
  };

  const removeItem = async (itemId: string) => {
    try {
      setRemovingItems(prev => new Set(prev).add(itemId));
      await cartAPI.removeItem(itemId);
      await fetchCart();
      emitCartUpdate(); // Notificar sobre a atualização
    } catch (err) {
      console.error('Error removing item:', err);
      setError(err instanceof Error ? err.message : 'Failed to remove item');
    } finally {
      setRemovingItems(prev => {
        const newSet = new Set(prev);
        newSet.delete(itemId);
        return newSet;
      });
    }
  };

  const clearCart = async () => {
    try {
      setLoading(true);
      await cartAPI.clearCart();
      await fetchCart();
      emitCartUpdate(); // Notificar sobre a atualização
    } catch (err) {
      console.error('Error clearing cart:', err);
      setError(err instanceof Error ? err.message : 'Failed to clear cart');
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto py-6 md:py-12 px-4 sm:px-6">
        <h1 className="text-2xl md:text-3xl font-bold mb-6 md:mb-8">Meu Carrinho</h1>
        <div className="animate-pulse">
          {[1, 2, 3].map(item => (
            <div key={item} className="bg-white shadow rounded-lg p-4 md:p-6 mb-4">
              <div className="flex flex-col sm:flex-row sm:items-center space-y-4 sm:space-y-0 sm:space-x-4">
                <div className="w-16 h-16 md:w-20 md:h-20 bg-gray-200 rounded mx-auto sm:mx-0"></div>
                <div className="flex-1 text-center sm:text-left">
                  <div className="h-4 bg-gray-200 rounded w-3/4 md:w-2/3 mx-auto sm:mx-0 mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2 md:w-1/3 mx-auto sm:mx-0"></div>
                </div>
                <div className="flex justify-center sm:justify-start items-center space-x-4">
                  <div className="w-20 md:w-24 h-8 bg-gray-200 rounded"></div>
                  <div className="w-16 md:w-20 h-4 bg-gray-200 rounded"></div>
                  <div className="w-6 h-6 bg-gray-200 rounded"></div>
                </div>
              </div>
            </div>
          ))}
          <div className="bg-white shadow rounded-lg p-4 md:p-6 mt-6 md:mt-8">
            <div className="h-6 md:h-8 bg-gray-200 rounded w-1/3 md:w-1/4 mb-4"></div>
            <div className="h-10 md:h-12 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto py-6 md:py-12 px-4 sm:px-6">
        <h1 className="text-2xl md:text-3xl font-bold mb-6 md:mb-8">Meu Carrinho</h1>
        <div className="text-center py-8 md:py-12">
          <p className="text-red-500 mb-4 text-sm md:text-base">Erro ao carregar carrinho: {error}</p>
          <button 
            onClick={fetchCart}
            className="px-4 py-3 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 min-h-[44px] text-sm md:text-base"
          >
            Tentar Novamente
          </button>
        </div>
      </div>
    );
  }

  // Verifica se o carrinho está vazio de forma segura
  const isEmpty = !cart || !cart.items || cart.items.length === 0;

  return (
    <div className="max-w-4xl mx-auto py-6 md:py-12 px-4 sm:px-6">
      <h1 className="text-2xl md:text-3xl font-bold mb-6 md:mb-8">Meu Carrinho</h1>

      {isEmpty ? (
        <div className="text-center py-8 md:py-12">
          <div className="text-gray-400 mb-4">
            <svg className="w-16 h-16 md:w-24 md:h-24 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
          <p className="text-gray-500 mb-6 text-base md:text-lg">Seu carrinho está vazio</p>
          <Link
            href="/products"
            className="inline-block px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors min-h-[44px] text-sm md:text-base"
          >
            Continuar Comprando
          </Link>
        </div>
      ) : (
        <>
          <div className="bg-white shadow rounded-lg overflow-hidden">
            {cart.items.map(item => (
              <div key={item.id} className="border-b last:border-b-0 p-4 md:p-6">
                <div className="flex flex-col sm:flex-row sm:items-center space-y-4 sm:space-y-0 sm:space-x-4">
                  {/* Product Image */}
                  <div className="w-16 h-16 md:w-20 md:h-20 bg-gray-200 rounded flex items-center justify-center mx-auto sm:mx-0">
                    {item.productImage ? (
                      <img
                        src={item.productImage}
                        alt={item.productName}
                        className="w-full h-full object-cover rounded"
                        loading="lazy"
                      />
                    ) : (
                      <span className="text-gray-400 text-xs">Sem imagem</span>
                    )}
                  </div>

                  {/* Product Info */}
                  <div className="flex-1 min-w-0 text-center sm:text-left">
                    <h3 className="font-semibold text-gray-800 text-sm md:text-base line-clamp-2">
                      {item.productName}
                    </h3>
                    <p className="text-indigo-600 font-bold text-sm md:text-base mt-1">
                      R$ {item.productPrice.toFixed(2).replace('.', ',')}
                    </p>
                  </div>

                  {/* Quantity Controls and Subtotal - Mobile Stacked */}
                  <div className="flex flex-col items-center space-y-3 sm:space-y-0 sm:flex-row sm:items-center sm:space-x-4">
                    {/* Quantity Controls */}
                    <div className="flex items-center space-x-3">
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        disabled={updatingItems.has(item.id) || item.quantity <= 1}
                        className="w-10 h-10 md:w-8 md:h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed min-h-[44px] min-w-[44px]"
                        aria-label="Diminuir quantidade"
                      >
                        {updatingItems.has(item.id) ? (
                          <div className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                        ) : (
                          <span className="text-lg md:text-base">-</span>
                        )}
                      </button>
                      
                      <span className="w-8 text-center font-medium text-sm md:text-base min-w-[32px]">
                        {item.quantity}
                      </span>
                      
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        disabled={updatingItems.has(item.id)}
                        className="w-10 h-10 md:w-8 md:h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed min-h-[44px] min-w-[44px]"
                        aria-label="Aumentar quantidade"
                      >
                        {updatingItems.has(item.id) ? (
                          <div className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                        ) : (
                          <span className="text-lg md:text-base">+</span>
                        )}
                      </button>
                    </div>

                    {/* Subtotal and Remove - Side by side on mobile */}
                    <div className="flex items-center justify-between w-full sm:w-auto sm:space-x-4">
                      {/* Subtotal */}
                      <div className="text-center sm:text-right">
                        <p className="text-xs text-gray-600 sm:hidden">Subtotal</p>
                        <p className="font-bold text-gray-800 text-sm md:text-base">
                          R$ {item.subtotal.toFixed(2).replace('.', ',')}
                        </p>
                      </div>

                      {/* Remove Button */}
                      <button
                        onClick={() => removeItem(item.id)}
                        disabled={removingItems.has(item.id)}
                        className="text-red-500 hover:text-red-700 disabled:opacity-50 disabled:cursor-not-allowed min-h-[44px] min-w-[44px] flex items-center justify-center"
                        aria-label="Remover item"
                      >
                        {removingItems.has(item.id) ? (
                          <div className="w-5 h-5 border-2 border-red-500 border-t-transparent rounded-full animate-spin"></div>
                        ) : (
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Cart Summary */}
          <div className="bg-white shadow rounded-lg p-4 md:p-6 mt-6 md:mt-8">
            <div className="flex justify-between items-center mb-4">
              <span className="text-base md:text-lg font-semibold">Total de itens:</span>
              <span className="text-base md:text-lg font-bold">{cart.totalItems}</span>
            </div>
            
            <div className="flex justify-between items-center mb-6">
              <span className="text-lg md:text-xl font-semibold">Total:</span>
              <span className="text-xl md:text-2xl font-bold text-indigo-600">
                R$ {cart.total.toFixed(2).replace('.', ',')}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4">
              <button
                onClick={clearCart}
                disabled={loading}
                className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed min-h-[44px] text-sm md:text-base"
              >
                Limpar Carrinho
              </button>
              
              <Link
                href="/checkout/address"
                className="px-6 py-3 bg-indigo-600 text-white text-center rounded-lg hover:bg-indigo-700 transition-colors min-h-[44px] text-sm md:text-base flex items-center justify-center"
              >
                Finalizar Compra
              </Link>
            </div>
          </div>

          <div className="mt-6">
            <Link
              href="/"
              className="text-indigo-600 hover:text-indigo-800 flex items-center justify-center sm:justify-start text-sm md:text-base min-h-[44px]"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Continuar Comprando
            </Link>
          </div>
        </>
      )}
    </div>
  );
}