'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { productsAPI, cartAPI, favoritesAPI } from '@/lib/api';
import { Product } from '@/types';

export default function ProductDetail() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [addingToCart, setAddingToCart] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [isFavorite, setIsFavorite] = useState(false);
  const [updatingFavorite, setUpdatingFavorite] = useState(false);

  useEffect(() => {
    if (id) {
      const fetchProduct = async () => {
        try {
          setLoading(true);
          const productData = await productsAPI.getProduct(id);
          setProduct(productData);
          
          try {
            const favoriteStatus = await favoritesAPI.checkIfFavorite(id);
            setIsFavorite(favoriteStatus.isFavorite);
          } catch (favoriteError) {
            console.error('Error checking favorite status:', favoriteError);
          }
        } catch (err) {
          console.error('Error fetching product:', err);
          setError(err instanceof Error ? err.message : 'Failed to load product');
        } finally {
          setLoading(false);
        }
      };

      fetchProduct();
    }
  }, [id]);

  const handleAddToCart = async () => {
    if (!product) return;

    try {
      setAddingToCart(true);
      const response = await cartAPI.addToCart(product.id, quantity);
      
      window.dispatchEvent(new CustomEvent('cartUpdated'));
      
      if (window.confirm('Produto adicionado ao carrinho! Deseja ver o carrinho?')) {
        router.push('/cart');
      }
    } catch (err) {
      console.error('Error adding to cart:', err);
      alert(err instanceof Error ? err.message : 'Erro ao adicionar ao carrinho');
    } finally {
      setAddingToCart(false);
    }
  };

  const toggleFavorite = async () => {
    if (!product) return;

    try {
      setUpdatingFavorite(true);
      
      if (isFavorite) {
        await favoritesAPI.removeFromFavorites(product.id);
        setIsFavorite(false);
      } else {
        await favoritesAPI.addToFavorites(product.id);
        setIsFavorite(true);
      }
      
      window.dispatchEvent(new CustomEvent('favoritesUpdated'));
      
    } catch (err) {
      console.error('Error updating favorite:', err);
      alert(err instanceof Error ? err.message : 'Erro ao atualizar favoritos');
    } finally {
      setUpdatingFavorite(false);
    }
  };

  const incrementQuantity = () => {
    if (product && quantity < product.stock) {
      setQuantity(prev => prev + 1);
    }
  };

  const decrementQuantity = () => {
    if (quantity > 1) {
      setQuantity(prev => prev - 1);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-4 sm:py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="animate-pulse">
            <div className="h-4 sm:h-6 bg-gray-200 rounded w-1/3 sm:w-1/4 mb-4"></div>
            <div className="flex flex-col lg:flex-row gap-6 sm:gap-8">
              <div className="lg:w-1/2">
                <div className="h-64 sm:h-80 lg:h-96 bg-gray-200 rounded-lg"></div>
              </div>
              <div className="lg:w-1/2 space-y-3 sm:space-y-4">
                <div className="h-6 sm:h-8 bg-gray-200 rounded w-3/4"></div>
                <div className="h-5 sm:h-6 bg-gray-200 rounded w-1/4"></div>
                <div className="h-3 sm:h-4 bg-gray-200 rounded w-full"></div>
                <div className="h-3 sm:h-4 bg-gray-200 rounded w-2/3"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-gray-50 py-4 sm:py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link href="/" className="text-indigo-600 hover:text-indigo-800 mb-4 inline-block text-sm sm:text-base">
            &larr; Voltar para a loja
          </Link>
          <div className="text-center py-8 sm:py-12">
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900 mb-3 sm:mb-4">Produto não encontrado</h1>
            <p className="text-gray-600 mb-6 sm:mb-8 text-sm sm:text-base">{error || "O produto que você está procurando não existe."}</p>
            <Link 
              href="/"
              className="px-4 sm:px-6 py-2 sm:py-3 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors duration-200 text-sm sm:text-base min-h-[44px] flex items-center justify-center"
            >
              Continuar Comprando
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-4 sm:py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Navegação - melhorada para mobile */}
        <nav className="mb-4 sm:mb-6">
          <Link 
            href="/" 
            className="text-indigo-600 hover:text-indigo-800 transition-colors duration-200 text-sm sm:text-base inline-flex items-center min-h-[44px]"
          >
            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Voltar para a loja
          </Link>
        </nav>

        <div className="flex flex-col lg:flex-row gap-6 sm:gap-8">
          {/* Imagem do produto - responsiva */}
          <div className="lg:w-1/2">
            <div className="bg-white rounded-lg shadow-sm sm:shadow-md overflow-hidden">
              <img 
                src={product.imageUrl || '/placeholder-product.jpg'} 
                alt={product.name}
                className="w-full h-48 sm:h-64 md:h-80 lg:h-96 object-cover"
                loading="lazy"
              />
            </div>
          </div>

          {/* Informações do produto - layout empilhado no mobile */}
          <div className="lg:w-1/2">
            <div className="flex items-start justify-between mb-3 sm:mb-2">
              <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 leading-tight">
                {product.name}
              </h1>
            </div>
            
            {/* Preço com destaque */}
            <p className="text-2xl sm:text-3xl font-bold text-indigo-600 mb-4 sm:mb-6">
              R$ {product.price.toFixed(2).replace('.', ',')}
            </p>

            {/* Controle de quantidade - adaptado para touch */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Quantidade
              </label>
              <div className="flex items-center space-x-3">
                <button
                  onClick={decrementQuantity}
                  disabled={quantity <= 1}
                  className="w-10 h-10 sm:w-8 sm:h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 bg-white text-lg sm:text-base min-w-[44px] min-h-[44px]"
                  aria-label="Diminuir quantidade"
                >
                  -
                </button>
                <span className="w-8 text-center font-medium text-base sm:text-lg">{quantity}</span>
                <button
                  onClick={incrementQuantity}
                  disabled={product.stock <= quantity}
                  className="w-10 h-10 sm:w-8 sm:h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 bg-white text-lg sm:text-base min-w-[44px] min-h-[44px]"
                  aria-label="Aumentar quantidade"
                >
                  +
                </button>
                <span className="text-xs sm:text-sm text-gray-500 ml-2">
                  {product.stock} disponíveis
                </span>
              </div>
            </div>

            {/* Descrição com accordion no mobile */}
            {product.description && (
              <div className="mb-6">
                <details className="group">
                  <summary className="flex justify-between items-center cursor-pointer list-none">
                    <h2 className="text-base sm:text-lg font-semibold text-gray-900">Descrição</h2>
                    <svg className="w-5 h-5 text-gray-500 group-open:rotate-180 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </summary>
                  <p className="text-gray-700 mt-2 text-sm sm:text-base">{product.description}</p>
                </details>
              </div>
            )}

            {/* Detalhes do produto */}
            <div className="mb-6">
              <h2 className="text-base sm:text-lg font-semibold text-gray-900 mb-3">Detalhes</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm sm:text-base">
                <div className="flex justify-between sm:block">
                  <span className="text-gray-600 sm:text-gray-700">Categoria:</span>
                  <span className="text-gray-900 font-medium sm:font-normal">{product.category || 'Não especificada'}</span>
                </div>
                <div className="flex justify-between sm:block">
                  <span className="text-gray-600 sm:text-gray-700">Estoque:</span>
                  <span className="text-gray-900 font-medium sm:font-normal">{product.stock} unidades</span>
                </div>
                <div className="flex justify-between sm:block">
                  <span className="text-gray-600 sm:text-gray-700">Disponibilidade:</span>
                  <span className={`font-medium ${product.stock > 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {product.stock > 0 ? 'Em estoque' : 'Esgotado'}
                  </span>
                </div>
                <div className="flex justify-between sm:block">
                  <span className="text-gray-600 sm:text-gray-700">Favorito:</span>
                  <span className="flex items-center">
                    {isFavorite ? (
                      <span className="text-green-600 flex items-center font-medium sm:font-normal">
                        <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                        Sim
                      </span>
                    ) : (
                      <span className="text-gray-500 font-medium sm:font-normal">Não</span>
                    )}
                  </span>
                </div>
              </div>
            </div>

            {/* Botões de ação - layout vertical no mobile */}
            <div className="flex flex-col space-y-3 sm:space-y-0 sm:flex-row gap-3 sm:gap-4">
              <button
                onClick={handleAddToCart}
                disabled={addingToCart || product.stock === 0}
                className="flex-1 bg-indigo-600 text-white py-3 px-4 sm:px-6 rounded-md hover:bg-indigo-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105 active:scale-95 shadow-md hover:shadow-lg min-h-[44px] text-sm sm:text-base font-medium"
              >
                {addingToCart ? (
                  <div className="flex items-center justify-center">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                    Adicionando...
                  </div>
                ) : (
                  product.stock === 0 ? 'Produto Esgotado' : 'Adicionar ao Carrinho'
                )}
              </button>

              {/* Botão de Favoritos */}
              <button
                onClick={toggleFavorite}
                disabled={updatingFavorite}
                className="px-4 sm:px-6 py-3 border border-gray-300 text-gray-700 rounded-md hover:bg-red-50 hover:border-red-300 hover:text-red-700 transition-all duration-200 disabled:opacity-50 flex items-center justify-center space-x-2 transform hover:scale-105 active:scale-95 shadow-md hover:shadow-lg min-h-[44px] text-sm sm:text-base font-medium bg-white"
              >
                {updatingFavorite ? (
                  <div className="w-5 h-5 border-2 border-red-600 border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <svg 
                      className={`w-5 h-5 transition-colors duration-200 ${
                        isFavorite 
                          ? 'text-red-600 fill-current' 
                          : 'text-gray-400'
                      }`} 
                      fill={isFavorite ? "currentColor" : "none"} 
                      stroke="currentColor" 
                      viewBox="0 0 24 24"
                    >
                      <path 
                        strokeLinecap="round" 
                        strokeLinejoin="round" 
                        strokeWidth={2} 
                        d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" 
                      />
                    </svg>
                    <span className="transition-colors duration-200 hidden xs:inline">
                      {isFavorite ? 'Remover' : 'Favoritar'}
                    </span>
                  </>
                )}
              </button>
            </div>

            {/* Status de disponibilidade */}
            {product.stock > 0 && (
              <div className="mt-3 sm:mt-4 p-3 bg-green-50 border border-green-200 rounded-md">
                <p className="text-green-700 text-sm sm:text-base flex items-center">
                  <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  ✓ Pronto para envio imediato
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}