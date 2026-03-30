'use client';

import { useState, useEffect } from 'react';
import { productsAPI, cartAPI, favoritesAPI } from '@/lib/api';
import { Product, CartResponseDto } from '@/types';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';

export default function Products() {
  const { isLoggedIn } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartResponseDto | null>(null);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingFavorites, setUpdatingFavorites] = useState<Set<string>>(new Set());
  const [favoritesError, setFavoritesError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const productsData = await productsAPI.getAllProducts();
        setProducts(productsData);
      } catch (err) {
        console.error('Error fetching products:', err);
        setError(err instanceof Error ? err.message : 'Failed to load products');
      } finally {
        setLoading(false);
      }
    };

    const fetchCart = async () => {
      try {
        console.log('🛒 Fetching cart...');
        const cartData = await cartAPI.getCart();
        
        // Se cartData for null, usuário não está logado - isso é normal
        if (cartData === null) {
          console.log('👤 User not logged in - no cart data');
          setCart(null);
          return;
        }
        
        setCart(cartData);
        console.log('✅ Cart loaded successfully');
      } catch (err) {
        console.error('❌ Error fetching cart:', err);
        // Não define erro para não quebrar a UI
        setCart(null);
      }
    };

    const fetchFavorites = async () => {
      if (!isLoggedIn) {
        console.log('👤 User not logged in - skipping favorites fetch');
        setFavorites(new Set());
        return;
      }
      
      try {
        console.log('❤️ Fetching favorites...');
        const favoritesData = await favoritesAPI.getFavoriteProducts();
        const favoriteIds = new Set(favoritesData.products.map(p => p.id));
        setFavorites(favoriteIds);
        console.log('✅ Favorites loaded successfully');
      } catch (err) {
        console.error('❌ Error fetching favorites:', err);
        // Não bloqueia a exibição dos produtos se os favoritos falharem
        setFavorites(new Set());
      }
    };

    fetchProducts();
    fetchCart();
    fetchFavorites();

    const handleCartUpdate = () => {
      fetchCart();
    };

    window.addEventListener('cartUpdated', handleCartUpdate);

    return () => {
      window.removeEventListener('cartUpdated', handleCartUpdate);
    };
  }, [isLoggedIn]);

  const isProductInCart = (productId: string) => {
    return cart?.items?.some(item => item.productId === productId) || false;
  };

  const getProductQuantityInCart = (productId: string) => {
    const cartItem = cart?.items?.find(item => item.productId === productId);
    return cartItem ? cartItem.quantity : 0;
  };

  const isProductFavorite = (productId: string) => {
    return favorites.has(productId);
  };

  const toggleFavorite = async (productId: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    console.log('🔍 DEBUG - Iniciando toggleFavorite');
    console.log('📦 Product ID:', productId);
    console.log('👤 Is logged in:', isLoggedIn);
    console.log('❤️ Current favorite status:', isProductFavorite(productId));

    // Se não estiver logado, redireciona para login
    if (!isLoggedIn) {
      console.log('🚫 User not logged in, redirecting to login');
      if (confirm('Você precisa estar logado para adicionar favoritos. Deseja fazer login?')) {
        window.location.href = '/auth/login';
      }
      return;
    }

    try {
      setFavoritesError(null);
      setUpdatingFavorites(prev => new Set(prev).add(productId));

      console.log('🔄 Making API call...');

      if (isProductFavorite(productId)) {
        // Remover dos favoritos
        console.log('🗑️ Removing from favorites...');
        const response = await favoritesAPI.removeFromFavorites(productId);
        console.log('✅ Remove response:', response);
        
        setFavorites(prev => {
          const newFavorites = new Set(prev);
          newFavorites.delete(productId);
          console.log('🔄 Local state updated: removed from favorites');
          return newFavorites;
        });
      } else {
        // Adicionar aos favoritos
        console.log('❤️ Adding to favorites...');
        const response = await favoritesAPI.addToFavorites(productId);
        console.log('✅ Add response:', response);
        
        setFavorites(prev => {
          const newFavorites = new Set(prev);
          newFavorites.add(productId);
          console.log('🔄 Local state updated: added to favorites');
          return newFavorites;
        });
      }
      
      console.log('🎉 Toggle favorite completed successfully');

    } catch (err: any) {
      console.error('❌ FULL ERROR OBJECT:', err);
      console.error('❌ Error message:', err.message);
      console.error('❌ Error name:', err.name);
      console.error('❌ Error stack:', err.stack);
      
      if (err.response) {
        console.error('❌ Response status:', err.response.status);
        console.error('❌ Response data:', err.response.data);
      }
      
      setFavoritesError(err.message || 'Erro ao atualizar favoritos');
      
      // Reverte a mudança visual em caso de erro
      setFavorites(prev => {
        const newFavorites = new Set(prev);
        if (newFavorites.has(productId)) {
          newFavorites.delete(productId);
          console.log('🔄 Reverted: removed from local state');
        } else {
          newFavorites.add(productId);
          console.log('🔄 Reverted: added to local state');
        }
        return newFavorites;
      });
    } finally {
      setUpdatingFavorites(prev => {
        const newSet = new Set(prev);
        newSet.delete(productId);
        console.log('🧹 Cleaning up loading state');
        return newSet;
      });
    }
  };

  if (loading) {
    return (
      <section className="max-w-7xl mx-auto py-12 px-6">
        <h3 className="text-2xl font-bold mb-6">Produtos em Destaque</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((p) => (
            <div
              key={p}
              className="bg-white shadow rounded-2xl overflow-hidden hover:shadow-lg transition cursor-pointer animate-pulse"
            >
              <div className="h-40 bg-gray-200" />
              <div className="p-4">
                <div className="h-4 bg-gray-200 rounded mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="max-w-7xl mx-auto py-12 px-6">
        <h3 className="text-2xl font-bold mb-6">Produtos em Destaque</h3>
        <div className="text-center py-12">
          <p className="text-red-500 mb-4">Erro ao carregar produtos: {error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
          >
            Tentar Novamente
          </button>
        </div>
      </section>
    );
  }

  // Pegar apenas os primeiros 8 produtos
  const displayedProducts = products.slice(0, 8);

  return (
    <section className="max-w-7xl mx-auto py-12 px-6">
      <h3 className="text-2xl font-bold mb-6">Produtos em Destaque</h3>
      
      {/* Alert de erro dos favoritos */}
      {favoritesError && (
        <div className="mb-6 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          <div className="flex justify-between items-center">
            <span>{favoritesError}</span>
            <button 
              onClick={() => setFavoritesError(null)}
              className="text-red-700 hover:text-red-900"
            >
              ×
            </button>
          </div>
        </div>
      )}

      {displayedProducts.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500">Nenhum produto disponível no momento.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {displayedProducts.map((product) => {
            const inCart = isProductInCart(product.id);
            const quantityInCart = getProductQuantityInCart(product.id);
            const isFavorite = isProductFavorite(product.id);
            const isUpdating = updatingFavorites.has(product.id);
            
            return (
              <Link href={`/product/${product.id}`} key={product.id}>
                <div className="bg-white shadow rounded-2xl overflow-hidden hover:shadow-lg transition cursor-pointer relative group">
                  {/* Badge do carrinho - só mostra se usuário estiver logado e tiver item no carrinho */}
                  {isLoggedIn && inCart && (
                    <div className="absolute top-2 left-2 bg-green-500 text-white text-xs font-bold px-2 py-1 rounded-full z-10">
                      No carrinho {quantityInCart > 1 && `(${quantityInCart})`}
                    </div>
                  )}
                  
                  {/* Botão de Favorito */}
                  <button
                    onClick={(e) => toggleFavorite(product.id, e)}
                    disabled={isUpdating}
                    className={`absolute top-2 right-2 w-8 h-8 rounded-full flex items-center justify-center transition-all z-10 ${
                      isFavorite 
                        ? 'bg-red-500 text-white shadow-lg' 
                        : 'bg-white/80 text-gray-400 hover:bg-white hover:text-red-500 shadow-md'
                    } ${isUpdating ? 'opacity-50 cursor-not-allowed' : 'hover:scale-110'}`}
                    title={isFavorite ? "Remover dos favoritos" : "Adicionar aos favoritos"}
                  >
                    {isUpdating ? (
                      <div className={`w-4 h-4 border-2 ${
                        isFavorite ? 'border-white' : 'border-red-500'
                      } border-t-transparent rounded-full animate-spin`}></div>
                    ) : (
                      <svg 
                        className={`w-4 h-4 ${isFavorite ? 'fill-current' : 'group-hover:fill-current'}`} 
                        viewBox="0 0 20 20"
                      >
                        <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
                      </svg>
                    )}
                  </button>
                  
                  <div className="h-40 bg-gray-200 flex items-center justify-center">
                    {product.imageUrl ? (
                      <img 
                        src={product.imageUrl} 
                        alt={product.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="text-gray-400">Sem imagem</span>
                    )}
                  </div>
                  <div className="p-4">
                    <h4 className="font-semibold text-gray-800 mb-2 truncate">
                      {product.name}
                    </h4>
                    <p className="text-indigo-600 font-bold">
                      R$ {product.price.toFixed(2).replace('.', ',')}
                    </p>
                    {product.description && (
                      <p className="text-sm text-gray-600 mt-2 line-clamp-2">
                        {product.description}
                      </p>
                    )}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}