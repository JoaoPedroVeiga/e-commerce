'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { productsAPI } from '@/lib/api';
import { CategoryData } from '@/types';

export default function CategoriesSection() {
  const [categories, setCategories] = useState<CategoryData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setIsLoading(true);
        const categoriesData = await productsAPI.getCategories();
        setCategories(categoriesData);
      } catch (err) {
        console.error('Erro ao buscar categorias:', err);
        setError('Não foi possível carregar as categorias');
      } finally {
        setIsLoading(false);
      }
    };

    fetchCategories();
  }, []);

  const handleCategoryClick = (category: string) => {
    router.push(`/category?name=${encodeURIComponent(category)}`);
  };

  // Estados de loading
  if (isLoading) {
    return (
      <section className="max-w-7xl mx-auto py-6 sm:py-8 lg:py-12 px-4 sm:px-6">
        <h3 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6">Categorias</h3>
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="bg-white shadow rounded-xl sm:rounded-2xl p-4 sm:p-6 h-20 sm:h-24 flex items-center justify-center animate-pulse"
            >
              <div className="h-3 sm:h-4 bg-gray-200 rounded w-3/4"></div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  // Estados de erro
  if (error) {
    return (
      <section className="max-w-7xl mx-auto py-6 sm:py-8 lg:py-12 px-4 sm:px-6">
        <h3 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6">Categorias</h3>
        <div className="text-center text-red-500 py-6 sm:py-8">
          <p className="text-sm sm:text-base mb-4">{error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="px-4 py-2 sm:px-4 sm:py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 text-sm sm:text-base min-h-[44px] min-w-[44px]"
          >
            Tentar Novamente
          </button>
        </div>
      </section>
    );
  }

  // Estado vazio
  if (categories.length === 0) {
    return (
      <section className="max-w-7xl mx-auto py-6 sm:py-8 lg:py-12 px-4 sm:px-6">
        <h3 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6">Categorias</h3>
        <div className="text-center text-gray-500 py-6 sm:py-8 text-sm sm:text-base">
          Nenhuma categoria disponível no momento.
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-7xl mx-auto py-6 sm:py-8 lg:py-12 px-4 sm:px-6">
      <h3 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6">Categorias</h3>
      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
        {categories.map((category) => (
          <div
            key={category.name}
            onClick={() => handleCategoryClick(category.name)}
            className="bg-white shadow rounded-xl sm:rounded-2xl p-4 sm:p-6 flex flex-col items-center justify-center font-semibold hover:shadow-lg transition cursor-pointer group min-h-[80px] sm:min-h-[96px] active:scale-95 active:bg-gray-50"
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                handleCategoryClick(category.name);
              }
            }}
          >
            <span className="text-base sm:text-lg text-center group-hover:text-indigo-600 transition-colors break-words text-ellipsis overflow-hidden max-w-full">
              {category.name}
            </span>
            <span className="text-xs sm:text-sm text-gray-500 mt-1 sm:mt-2">
              ({category.count} {category.count === 1 ? 'produto' : 'produtos'})
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}