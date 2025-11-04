// app/favorites/page.tsx (versão responsiva)
'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { favoritesAPI } from '@/lib/api';
import { Product } from '@/types';
import { cartAPI } from '@/lib/api';

interface FavoriteItem {
  id: string;
  productId: string;
  createdAt: string;
  product: Product;
}

export default function FavoritesPage() {
  const { isLoggedIn } = useAuth();
  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [removingItems, setRemovingItems] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (isLoggedIn) {
      fetchFavorites();
    } else {
      setLoading(false);
    }
  }, [isLoggedIn]);

  // Adicionar listener para atualizações dos favoritos
  useEffect(() => {
    const handleFavoritesUpdated = () => {
      console.log('Favorites updated event received');
      if (isLoggedIn) {
        fetchFavorites();
      }
    };

    window.addEventListener('favoritesUpdated', handleFavoritesUpdated);

    return () => {
      window.removeEventListener('favoritesUpdated', handleFavoritesUpdated);
    };
  }, [isLoggedIn]);

  const fetchFavorites = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await favoritesAPI.getUserFavorites();
      setFavorites(response.favorites || []);
    } catch (err) {
      console.error('Error fetching favorites:', err);
      setError('Erro ao carregar favoritos. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const removeFromFavorites = async (productId: string) => {
    try {
      setRemovingItems(prev => new Set(prev).add(productId));
      setError(null);
      
      await favoritesAPI.removeFromFavorites(productId);
      
      // Remove o item da lista localmente
      setFavorites(prev => prev.filter(fav => fav.productId !== productId));
    } catch (err) {
      console.error('Error removing favorite:', err);
      setError('Erro ao remover dos favoritos. Tente novamente.');
    } finally {
      setRemovingItems(prev => {
        const newSet = new Set(prev);
        newSet.delete(productId);
        return newSet;
      });
    }
  };

  const addToCartFromFavorite = async (product: Product, event: React.MouseEvent) => {
    try {
      // Feedback visual imediato
      const addButton = event?.target as HTMLButtonElement;
      const originalText = addButton.textContent;
      addButton.textContent = 'Adicionando...';
      addButton.disabled = true;

      // Chamada real para a API
      await cartAPI.addToCart(product.id, 1);
      
      // Notificar outros componentes
      window.dispatchEvent(new Event('cartUpdated'));
      
      // Feedback de sucesso
      addButton.textContent = '✓ Adicionado!';
      setTimeout(() => {
        if (addButton) {
          addButton.textContent = originalText;
          addButton.disabled = false;
        }
      }, 2000);
      
    } catch (err) {
      console.error('Error adding to cart:', err);
      
      // Restaurar botão em caso de erro
      const addButton = event?.target as HTMLButtonElement;
      if (addButton) {
        addButton.textContent = 'Adicionar ao Carrinho';
        addButton.disabled = false;
      }
      
      alert('Erro ao adicionar ao carrinho. Tente novamente.');
    }
  };

  const clearAllFavorites = async () => {
    if (!favorites.length) return;

    if (!confirm('Tem certeza que deseja remover todos os favoritos?')) {
      return;
    }

    try {
      setLoading(true);
      // Remove cada favorito individualmente
      const removePromises = favorites.map(fav => 
        favoritesAPI.removeFromFavorites(fav.productId)
      );
      await Promise.all(removePromises);
      setFavorites([]);
    } catch (err) {
      console.error('Error clearing favorites:', err);
      setError('Erro ao limpar favoritos. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-gray-50 py-4 sm:py-8">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8">
          <div className="text-center py-8 sm:py-12">
            <div className="bg-white rounded-lg shadow-md p-6 sm:p-8 max-w-md mx-auto">
              <div className="w-14 h-14 sm:w-16 sm:h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-7 h-7 sm:w-8 sm:h-8 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                </svg>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-3 sm:mb-4">
                Acesso Restrito
              </h2>
              <p className="text-gray-600 mb-4 sm:mb-6 text-sm sm:text-base">
                Você precisa estar logado para ver seus produtos favoritos.
              </p>
              <Link
                href="/auth/login"
                className="inline-flex items-center px-5 py-2.5 sm:px-6 sm:py-3 border border-transparent text-sm sm:text-base font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 min-h-[44px] min-w-[44px] justify-center"
              >
                Fazer Login
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-4 sm:py-8">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8">
          <div className="animate-pulse">
            {/* Header skeleton */}
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
              <div className="space-y-3">
                <div className="h-7 sm:h-8 bg-gray-200 rounded w-48 sm:w-64"></div>
                <div className="h-4 bg-gray-200 rounded w-32"></div>
              </div>
              <div className="flex gap-3">
                <div className="h-10 bg-gray-200 rounded w-36 sm:w-40"></div>
                <div className="h-10 bg-gray-200 rounded w-24 sm:w-32"></div>
              </div>
            </div>

            {/* Grid skeleton */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="bg-white rounded-lg shadow-md p-3 sm:p-4">
                  <div className="h-40 sm:h-48 bg-gray-200 rounded-lg mb-3 sm:mb-4"></div>
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2 mb-3 sm:mb-4"></div>
                  <div className="h-10 bg-gray-200 rounded"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-4 sm:py-8">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8">
        {/* Header - Responsivo */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6 sm:mb-8">
          <div className="flex-1">
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Meus Favoritos</h1>
            <p className="text-gray-600 mt-1 sm:mt-2 text-sm sm:text-base">
              {favorites.length === 0 
                ? 'Nenhum produto favoritado ainda' 
                : `${favorites.length} produto${favorites.length !== 1 ? 's' : ''} favoritado${favorites.length !== 1 ? 's' : ''}`
              }
            </p>
          </div>
          
          {favorites.length > 0 && (
            <div className="flex flex-col xs:flex-row gap-3 sm:gap-4 sm:flex-nowrap">
              <Link
                href="/"
                className="px-4 py-3 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition text-center min-h-[44px] flex items-center justify-center text-sm sm:text-base"
              >
                Continuar Comprando
              </Link>
              <button
                onClick={clearAllFavorites}
                disabled={loading}
                className="px-4 py-3 bg-red-600 text-white rounded-md hover:bg-red-700 transition disabled:opacity-50 min-h-[44px] text-sm sm:text-base"
              >
                Limpar Todos
              </button>
            </div>
          )}
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4 sm:mb-6 text-sm sm:text-base">
            {error}
          </div>
        )}

        {/* Empty State */}
        {favorites.length === 0 && !loading && (
          <div className="text-center py-8 sm:py-12">
            <div className="bg-white rounded-lg shadow-md p-6 sm:p-8 max-w-md mx-auto">
              <div className="w-20 h-20 sm:w-24 sm:h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4 sm:mb-6">
                <svg className="w-10 h-10 sm:w-12 sm:h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </div>
              <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2">
                Nenhum favorito ainda
              </h3>
              <p className="text-gray-600 mb-4 sm:mb-6 text-sm sm:text-base">
                Sua lista de favoritos está vazia. Explore nossos produtos e adicione seus favoritos!
              </p>
              <Link
                href="/"
                className="inline-flex items-center px-5 py-2.5 sm:px-6 sm:py-3 border border-transparent text-sm sm:text-base font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 min-h-[44px] justify-center"
              >
                Explorar Produtos
              </Link>
            </div>
          </div>
        )}

        {/* Favorites Grid - Responsivo */}
        {favorites.length > 0 && (
          <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
            {favorites.map((favorite) => (
              <div
                key={favorite.id}
                className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition group"
              >
                {/* Product Image */}
                <Link href={`/products/${favorite.product.id}`}>
                  <div className="relative">
                    <img
                      src={favorite.product.imageUrl || '/placeholder-product.jpg'}
                      alt={favorite.product.name}
                      className="w-full h-36 sm:h-48 object-cover"
                      loading="lazy"
                    />
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        removeFromFavorites(favorite.productId);
                      }}
                      disabled={removingItems.has(favorite.productId)}
                      className="absolute top-2 right-2 w-9 h-9 sm:w-8 sm:h-8 bg-white rounded-full shadow-md flex items-center justify-center hover:bg-red-50 transition min-h-[36px] min-w-[36px] sm:min-h-[32px] sm:min-w-[32px]"
                      title="Remover dos favoritos"
                    >
                      {removingItems.has(favorite.productId) ? (
                        <div className="w-4 h-4 border-2 border-red-600 border-t-transparent rounded-full animate-spin"></div>
                      ) : (
                        <svg className="w-4 h-4 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
                        </svg>
                      )}
                    </button>
                  </div>
                </Link>

                {/* Product Info */}
                <div className="p-3 sm:p-4">
                  <Link href={`/products/${favorite.product.id}`}>
                    <h3 className="font-semibold text-gray-900 mb-2 hover:text-indigo-600 transition line-clamp-2 text-sm sm:text-base">
                      {favorite.product.name}
                    </h3>
                  </Link>
                  
                  {favorite.product.description && (
                    <p className="text-gray-600 text-xs sm:text-sm mb-2 sm:mb-3 line-clamp-2">
                      {favorite.product.description}
                    </p>
                  )}

                  <div className="flex flex-col xs:flex-row xs:items-center xs:justify-between gap-2 mb-3">
                    <span className="text-base sm:text-lg font-bold text-indigo-600">
                      R$ {favorite.product.price.toFixed(2).replace('.', ',')}
                    </span>
                    <span className={`text-xs sm:text-sm px-2 py-1 rounded-full self-start xs:self-auto ${
                      favorite.product.stock > 0 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {favorite.product.stock > 0 ? 'Em estoque' : 'Esgotado'}
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="flex space-x-2">
                    <button
                      onClick={(e) => addToCartFromFavorite(favorite.product, e)}
                      disabled={favorite.product.stock === 0}
                      className="flex-1 bg-indigo-600 text-white py-2.5 sm:py-2 px-3 sm:px-4 rounded-md hover:bg-indigo-700 transition disabled:opacity-50 disabled:cursor-not-allowed text-xs sm:text-sm min-h-[44px]"
                    >
                      Adicionar ao Carrinho
                    </button>
                  </div>

                  {/* Added Date */}
                  <div className="mt-2 sm:mt-3 pt-2 sm:pt-3 border-t border-gray-100">
                    <p className="text-xs text-gray-500">
                      Adicionado em {new Date(favorite.createdAt).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Back to Top - Mobile Friendly */}
        {favorites.length > 4 && (
          <div className="text-center mt-6 sm:mt-8">
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="inline-flex items-center px-4 py-3 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 min-h-[44px]"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
              </svg>
              Voltar ao Topo
            </button>
          </div>
        )}
      </div>
    </div>
  );
}