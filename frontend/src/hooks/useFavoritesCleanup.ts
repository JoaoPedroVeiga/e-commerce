// hooks/useFavoritesCleanup.ts
import { useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { favoritesAPI } from '@/lib/api';
import { ordersAPI } from '@/lib/orders';


// Interface para o evento personalizado
interface PurchaseCompleteEvent extends CustomEvent {
  detail: {
    sessionId: string;
  };
}

export function useFavoritesCleanup() {
  const { isLoggedIn } = useAuth();

  useEffect(() => {
    const handlePurchaseComplete = async (event: Event) => {
      if (!isLoggedIn) return;

      const customEvent = event as PurchaseCompleteEvent;
      const { sessionId } = customEvent.detail;
      
      try {
        console.log('Iniciando limpeza de favoritos para sessão:', sessionId);
        
        // Obter detalhes do pedido usando a API existente
        const orderDetails = await ordersAPI.getOrder(sessionId);
        
        if (orderDetails && orderDetails.items) {
          const purchasedProductIds = orderDetails.items.map((item: any) => item.productId);
          
          console.log('Produtos comprados encontrados:', purchasedProductIds);
          
          if (purchasedProductIds.length > 0) {
            // Remover cada produto comprado dos favoritos
            const removePromises = purchasedProductIds.map((productId: string) =>
              favoritesAPI.removeFromFavorites(productId).catch(err => {
                console.warn(`Erro ao remover produto ${productId} dos favoritos:`, err);
                return null;
              })
            );
            
            await Promise.allSettled(removePromises);
            console.log('Produtos comprados removidos dos favoritos com sucesso');
            
            // Disparar evento para atualizar a lista de favoritos
            window.dispatchEvent(new CustomEvent('favoritesUpdated'));
          } else {
            console.log('Nenhum produto encontrado para remover dos favoritos');
          }
        }
      } catch (error) {
        console.error('Erro ao limpar favoritos após compra:', error);
      }
    };

    // Adicionar listener para o evento de compra concluída
    window.addEventListener('purchaseComplete', handlePurchaseComplete);

    return () => {
      window.removeEventListener('purchaseComplete', handlePurchaseComplete);
    };
  }, [isLoggedIn]);
}