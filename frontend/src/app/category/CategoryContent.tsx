'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { productsAPI, favoritesAPI } from '@/lib/api';
import { Product } from '@/types';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';

// Este é o seu componente original, mas sem o "export default"
function CategoryContent() {
  const searchParams = useSearchParams();
  const categoryName = searchParams.get('name');
  const { isLoggedIn } = useAuth();
  
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [updatingFavorites, setUpdatingFavorites] = useState<Set<string>>(new Set());
  const [favoritesError, setFavoritesError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProductsByCategory = async () => {
      if (!categoryName) return;

      try {
        setIsLoading(true);
        setError(null);
        
        const productsData = await productsAPI.getProductsByCategory(categoryName);
        setProducts(productsData);
      } catch (err) {
        console.error('Erro ao buscar produtos:', err);
        setError('Não foi possível carregar os produtos desta categoria');
      } finally {
        setIsLoading(false);
      }
    };

    const fetchFavorites = async () => {
      if (!isLoggedIn) return;
      
      try {
        const favoritesData = await favoritesAPI.getFavoriteProducts();
        const favoriteIds = new Set(favoritesData.products.map(p => p.id));
        setFavorites(favoriteIds);
      } catch (err) {
        console.error('Error fetching favorites:', err);
        // Não bloqueia a exibição dos produtos se os favoritos falharem
      }
    };

    fetchProductsByCategory();
    fetchFavorites();
  }, [categoryName, isLoggedIn]);

  const isProductFavorite = (productId: string) => {
    return favorites.has(productId);
  };

  const toggleFavorite = async (productId: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    // Se não estiver logado, redireciona para login
    if (!isLoggedIn) {
      if (confirm('Você precisa estar logado para adicionar favoritos. Deseja fazer login?')) {
        window.location.href = '/auth/login';
      }
      return;
    }

    try {
      setFavoritesError(null);
      setUpdatingFavorites(prev => new Set(prev).add(productId));

      if (isProductFavorite(productId)) {
        // Remover dos favoritos
        await favoritesAPI.removeFromFavorites(productId);
        setFavorites(prev => {
          const newFavorites = new Set(prev);
          newFavorites.delete(productId);
          return newFavorites;
        });
      } else {
        // Adicionar aos favoritos
        await favoritesAPI.addToFavorites(productId);
        setFavorites(prev => {
          const newFavorites = new Set(prev);
          newFavorites.add(productId);
          return newFavorites;
        });
      }

    } catch (err: any) {
      console.error('Error updating favorites:', err);
      setFavoritesError(err.message || 'Erro ao atualizar favoritos');
      
      // Reverte a mudança visual em caso de erro
      setFavorites(prev => {
        const newFavorites = new Set(prev);
        if (newFavorites.has(productId)) {
          newFavorites.delete(productId);
        } else {
          newFavorites.add(productId);
        }
        return newFavorites;
      });
    } finally {
      setUpdatingFavorites(prev => {
        const newSet = new Set(prev);
        newSet.delete(productId);
        return newSet;
      });
    }
  };

  if (!categoryName) {
    return (
      <div className="max-w-7xl mx-auto py-6 px-4 sm:py-8 sm:px-6 lg:py-12">
        <div className="text-center">
          <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">Categoria não especificada</h1>
          <Link href="/" className="text-indigo-600 hover:text-indigo-800 mt-3 sm:mt-4 inline-block text-sm sm:text-base">
            ← Voltar para a página inicial
          </Link>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto py-6 px-4 sm:py-8 sm:px-6 lg:py-12">
        <h1 className="text-xl font-bold mb-6 sm:text-2xl sm:mb-8">Carregando produtos de {categoryName}...</h1>
        <div className="grid grid-cols-1 gap-4 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="bg-white shadow rounded-lg p-3 sm:p-4 animate-pulse">
              <div className="h-40 bg-gray-200 rounded mb-3 sm:h-48 sm:mb-4"></div>
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto py-6 px-4 sm:py-8 sm:px-6 lg:py-12">
        <div className="text-center">
          <h1 className="text-xl font-bold text-gray-900 mb-3 sm:text-2xl sm:mb-4">Categoria: {categoryName}</h1>
          <p className="text-red-500 mb-4 text-sm sm:text-base">{error}</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button 
              onClick={() => window.location.reload()}
              className="px-4 py-3 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 text-sm sm:text-base min-h-[44px]"
            >
              Tentar Novamente
            </button>
            <Link 
              href="/" 
              className="px-4 py-3 bg-gray-600 text-white rounded-md hover:bg-gray-700 text-sm sm:text-base min-h-[44px] inline-flex items-center justify-center"
            >
              Voltar para Início
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto py-6 px-4 sm:py-8 sm:px-6 lg:py-12">
      {/* Alert de erro dos favoritos */}
      {favoritesError && (
        <div className="mb-4 sm:mb-6 bg-red-100 border border-red-400 text-red-700 px-3 py-2 sm:px-4 sm:py-3 rounded text-sm sm:text-base">
          <div className="flex justify-between items-center">
            <span>{favoritesError}</span>
            <button 
              onClick={() => setFavoritesError(null)}
              className="text-red-700 hover:text-red-900 text-lg sm:text-xl min-w-[44px] min-h-[44px] flex items-center justify-center"
            >
              ×
            </button>
          </div>
        </div>
      )}

      <div className="mb-6 sm:mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3 sm:mb-2">
          <h1 className="text-xl font-bold text-gray-900 sm:text-2xl lg:text-3xl">
            Categoria: {categoryName}
          </h1>
          <p className="text-gray-600 text-sm sm:text-base">
            {products.length} {products.length === 1 ? 'produto encontrado' : 'produtos encontrados'}
          </p>
        </div>
        <Link 
          href="/"
          className="text-indigo-600 hover:text-indigo-800 inline-block text-sm sm:text-base min-h-[44px] flex items-center"
        >
          ← Voltar para todas as categorias
        </Link>
      </div>

      {products.length === 0 ? (
        <div className="text-center py-8 sm:py-12">
          <p className="text-gray-500 text-base sm:text-lg">
            Nenhum produto encontrado na categoria "{categoryName}"
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => {
            const isFavorite = isProductFavorite(product.id);
            const isUpdating = updatingFavorites.has(product.id);
            
            return (
              <Link
                key={product.id}
                href={`/product/${product.id}`}
                className="bg-white shadow rounded-lg overflow-hidden hover:shadow-lg transition block group relative"
              >
                {/* Botão de Favorito */}
                <button
                  onClick={(e) => toggleFavorite(product.id, e)}
                  disabled={isUpdating}
                  className={`absolute top-2 right-2 w-10 h-10 sm:w-8 sm:h-8 rounded-full flex items-center justify-center transition-all z-10 ${
                    isFavorite 
                      ? 'bg-red-500 text-white shadow-lg' 
                      : 'bg-white/80 text-gray-400 hover:bg-white hover:text-red-500 shadow-md'
                  } ${isUpdating ? 'opacity-50 cursor-not-allowed' : 'hover:scale-110'}`}
                  title={isFavorite ? "Remover dos favoritos" : "Adicionar aos favoritos"}
                >
                  {isUpdating ? (
                    <div className={`w-5 h-5 sm:w-4 sm:h-4 border-2 ${
                      isFavorite ? 'border-white' : 'border-red-500'
                    } border-t-transparent rounded-full animate-spin`}></div>
                  ) : (
                    <svg 
                      className={`w-5 h-5 sm:w-4 sm:h-4 ${isFavorite ? 'fill-current' : 'group-hover:fill-current'}`} 
                      viewBox="0 0 20 20"
                    >
                      <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
                    </svg>
                  )}
                </button>

                {/* Container da imagem */}
                <div className="h-40 bg-gray-100 relative overflow-hidden sm:h-48">
                  {product.imageUrl ? (
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gray-200">
                      <span className="text-gray-400 text-xs sm:text-sm">Sem imagem</span>
                    </div>
                  )}
                  
                  {/* Badge de estoque */}
                  {product.stock === 0 && (
                    <div className="absolute top-2 left-2 bg-red-500 text-white text-xs px-2 py-1 rounded">
                      Esgotado
                    </div>
                  )}
                </div>
                
                <div className="p-3 sm:p-4">
                  <h3 className="font-semibold text-base mb-1 sm:text-lg sm:mb-2 line-clamp-1 group-hover:text-indigo-600 transition">
                    {product.name}
                  </h3>
                  <p className="text-gray-600 text-xs mb-2 sm:text-sm sm:mb-3 line-clamp-2">{product.description}</p>
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-bold text-indigo-600 sm:text-xl lg:text-2xl">
                      R$ {product.price.toFixed(2).replace('.', ',')}
                    </span>
                    <span className={`text-xs px-2 py-1 rounded sm:text-sm ${
                      product.stock > 0 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {product.stock > 0 ? `${product.stock} em estoque` : 'Esgotado'}
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

// Export como named export
export { CategoryContent };