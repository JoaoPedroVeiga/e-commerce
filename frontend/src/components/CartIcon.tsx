// src/components/CartIcon.tsx
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ShoppingCart } from 'lucide-react';
import { cartAPI } from '@/lib/api';
import { CartResponseDto } from '@/types';

export default function CartIcon() {
  const [cart, setCart] = useState<CartResponseDto | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCart();

    const handleCartUpdate = () => {
      fetchCart();
    };

    const handleCartCleared = () => {
      // Força uma nova busca no servidor para verificar o estado real
      fetchCart();
    };

    window.addEventListener('cartUpdated', handleCartUpdate);
    window.addEventListener('cartCleared', handleCartCleared);
    
    return () => {
      window.removeEventListener('cartUpdated', handleCartUpdate);
      window.removeEventListener('cartCleared', handleCartCleared);
    };
  }, []);

  const fetchCart = async () => {
    try {
      const cartData = await cartAPI.getCart();
      setCart(cartData);
    } catch (err) {
      console.error('Error fetching cart:', err);
      // Se der erro, assume que o carrinho está vazio
      setCart(null);
    } finally {
      setLoading(false);
    }
  };

  const totalItems = cart?.items?.reduce((total, item) => total + item.quantity, 0) || 0;

  return (
    <Link 
      href="/cart" 
      className="relative p-2 rounded-full hover:bg-gray-100 transition-colors"
      title="Meu Carrinho"
    >
      <ShoppingCart className="w-6 h-6 text-gray-700" />
      
      {/* Badge vermelho quando há itens no carrinho */}
      {totalItems > 0 && (
        <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-medium animate-pulse">
          {totalItems > 99 ? '99+' : totalItems}
        </span>
      )}
    </Link>
  );
}