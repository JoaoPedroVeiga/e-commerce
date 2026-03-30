'use client';

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { productsAPI, favoritesAPI } from "@/lib/api";
import { Product } from "@/types";
import { useAuth } from "@/contexts/AuthContext";

// Mude para função nomeada
function SearchContent() {
  const searchParams = useSearchParams();
  const query = searchParams.get("q") || "";
  const { isLoggedIn } = useAuth();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [updatingFavorites, setUpdatingFavorites] = useState<Set<string>>(
    new Set()
  );
  const [favoritesError, setFavoritesError] = useState<string | null>(null);

  useEffect(() => {
    const searchProducts = async () => {
      if (!query) {
        setProducts([]);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const results = await productsAPI.searchProducts(query);
        setProducts(results);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Erro ao buscar produtos"
        );
      } finally {
        setLoading(false);
      }
    };

    const fetchFavorites = async () => {
      if (!isLoggedIn) return;

      try {
        const favoritesData = await favoritesAPI.getFavoriteProducts();
        const favoriteIds = new Set(favoritesData.products.map((p) => p.id));
        setFavorites(favoriteIds);
      } catch (err) {
        console.error("Error fetching favorites:", err);
      }
    };

    searchProducts();
    fetchFavorites();
  }, [query, isLoggedIn]);

  const isProductFavorite = (productId: string) => {
    return favorites.has(productId);
  };

  const toggleFavorite = async (productId: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isLoggedIn) {
      if (
        confirm(
          "Você precisa estar logado para adicionar favoritos. Deseja fazer login?"
        )
      ) {
        window.location.href = "/auth/login";
      }
      return;
    }

    try {
      setFavoritesError(null);
      setUpdatingFavorites((prev) => new Set(prev).add(productId));

      if (isProductFavorite(productId)) {
        await favoritesAPI.removeFromFavorites(productId);
        setFavorites((prev) => {
          const newFavorites = new Set(prev);
          newFavorites.delete(productId);
          return newFavorites;
        });
      } else {
        await favoritesAPI.addToFavorites(productId);
        setFavorites((prev) => {
          const newFavorites = new Set(prev);
          newFavorites.add(productId);
          return newFavorites;
        });
      }
    } catch (err: any) {
      console.error("Error updating favorites:", err);
      setFavoritesError(err.message || "Erro ao atualizar favoritos");

      setFavorites((prev) => {
        const newFavorites = new Set(prev);
        if (newFavorites.has(productId)) {
          newFavorites.delete(productId);
        } else {
          newFavorites.add(productId);
        }
        return newFavorites;
      });
    } finally {
      setUpdatingFavorites((prev) => {
        const newSet = new Set(prev);
        newSet.delete(productId);
        return newSet;
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-16 md:pt-20 px-3 sm:px-4">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6">Buscando produtos...</h1>
          <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="bg-gray-200 rounded-lg h-64 sm:h-80 animate-pulse"
              ></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-16 md:pt-20 px-3 sm:px-4">
      <div className="max-w-7xl mx-auto">
        {/* Alert de erro dos favoritos */}
        {favoritesError && (
          <div className="mb-4 sm:mb-6 bg-red-100 border border-red-400 text-red-700 px-3 sm:px-4 py-2 sm:py-3 rounded text-sm sm:text-base">
            <div className="flex justify-between items-center">
              <span className="break-words pr-2">{favoritesError}</span>
              <button
                onClick={() => setFavoritesError(null)}
                className="flex-shrink-0 w-6 h-6 sm:w-8 sm:h-8 flex items-center justify-center text-red-700 hover:text-red-900 text-lg font-bold"
                aria-label="Fechar alerta"
              >
                ×
              </button>
            </div>
          </div>
        )}

        <h1 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6 break-words">
          {query ? `Resultados para: "${query}"` : "Digite algo para buscar"}
        </h1>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-3 sm:px-4 py-2 sm:py-3 rounded mb-4 sm:mb-6 text-sm sm:text-base">
            {error}
          </div>
        )}

        {products.length === 0 && query && !loading && (
          <div className="text-center py-8 sm:py-12">
            <p className="text-gray-500 text-base sm:text-lg mb-4">
              Nenhum produto encontrado para "{query}"
            </p>
            <Link
              href="/"
              className="inline-block px-5 sm:px-6 py-2 sm:py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 text-sm sm:text-base min-h-[44px] flex items-center justify-center"
            >
              Voltar para a página inicial
            </Link>
          </div>
        )}

        {products.length > 0 && (
          <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {products.map((product) => {
              const isFavorite = isProductFavorite(product.id);
              const isUpdating = updatingFavorites.has(product.id);
              return (
                <Link
                  key={product.id}
                  href={`/product/${product.id}`}
                  className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow relative group block"
                >
                  {/* Botão de Favorito - Aumentado para mobile */}
                  <button
                    onClick={(e) => toggleFavorite(product.id, e)}
                    disabled={isUpdating}
                    className={`absolute top-2 right-2 w-10 h-10 sm:w-8 sm:h-8 rounded-full flex items-center justify-center transition-all z-10 ${
                      isFavorite
                        ? "bg-red-500 text-white shadow-lg"
                        : "bg-white/80 text-gray-400 hover:bg-white hover:text-red-500 shadow-md"
                    } ${
                      isUpdating
                        ? "opacity-50 cursor-not-allowed"
                        : "hover:scale-110"
                    }`}
                    title={
                      isFavorite
                        ? "Remover dos favoritos"
                        : "Adicionar aos favoritos"
                    }
                    aria-label={
                      isFavorite
                        ? "Remover dos favoritos"
                        : "Adicionar aos favoritos"
                    }
                  >
                    {isUpdating ? (
                      <div
                        className={`w-5 h-5 sm:w-4 sm:h-4 border-2 ${
                          isFavorite ? "border-white" : "border-red-500"
                        } border-t-transparent rounded-full animate-spin`}
                      ></div>
                    ) : (
                      <svg
                        className={`w-5 h-5 sm:w-4 sm:h-4 ${
                          isFavorite
                            ? "fill-current"
                            : "group-hover:fill-current"
                        }`}
                        viewBox="0 0 20 20"
                        aria-hidden="true"
                      >
                        <path
                          fillRule="evenodd"
                          d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z"
                          clipRule="evenodd"
                        />
                      </svg>
                    )}
                  </button>

                  {/* Imagem do produto */}
                  <div className="h-40 sm:h-48 bg-gray-200 flex items-center justify-center">
                    {product.imageUrl ? (
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <span className="text-gray-400 text-sm">Sem imagem</span>
                    )}
                  </div>
                  
                  {/* Informações do produto */}
                  <div className="p-3 sm:p-4">
                    <h3 className="font-semibold text-base sm:text-lg mb-1 sm:mb-2 line-clamp-2 min-h-[2.5rem] sm:min-h-[3rem]">
                      {product.name}
                    </h3>
                    <p className="text-gray-600 text-xs sm:text-sm mb-2 line-clamp-2">
                      {product.description}
                    </p>
                    <div className="flex items-center justify-between flex-wrap gap-1 sm:gap-2">
                      <span className="text-lg sm:text-2xl font-bold text-indigo-600 whitespace-nowrap">
                        R$ {product.price.toFixed(2).replace(".", ",")}
                      </span>
                      <span className="text-xs sm:text-sm text-gray-500 bg-gray-100 px-2 py-1 rounded">
                        {product.category}
                      </span>
                    </div>
                    {/* Badge de estoque */}
                    {product.stock === 0 && (
                      <div className="mt-2">
                        <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded">
                          Esgotado
                        </span>
                      </div>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// Export nomeado
export { SearchContent };