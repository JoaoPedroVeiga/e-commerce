'use client';

import { Suspense } from 'react';
import { CategoryContent } from './CategoryContent';

export default function CategoryPage() {
  return (
    <Suspense fallback={
      <div className="max-w-7xl mx-auto py-6 px-4 sm:py-8 sm:px-6 lg:py-12">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="grid grid-cols-1 gap-4 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="bg-white shadow rounded-lg p-3 sm:p-4">
                <div className="h-40 bg-gray-200 rounded mb-3 sm:h-48 sm:mb-4"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    }>
      <CategoryContent />
    </Suspense>
  );
}