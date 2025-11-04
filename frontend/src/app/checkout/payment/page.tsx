// src/app/checkout/payment/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

import { CartResponseDto } from "@/types";
import { cartAPI } from "@/lib/cart";
import { stripeMockAPI } from "@/lib/stripe-mock";

export default function PaymentPage() {
  const router = useRouter();
  const [cart, setCart] = useState<CartResponseDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCart = async () => {
      try {
        setLoading(true);
        const cartData = await cartAPI.getCart();
        setCart(cartData);

        if (cartData.items.length === 0) {
          router.push("/cart");
        }
      } catch (err) {
        console.error("Error fetching cart:", err);
        setError("Erro ao carregar carrinho");
      } finally {
        setLoading(false);
      }
    };

    fetchCart();
  }, [router]);

  const handleStripeCheckout = async () => {
    try {
      setProcessing(true);
      setError(null);

      console.log("Creating mock checkout session...");

      // Use o mock em vez do Stripe real
      const { sessionId, url } = await stripeMockAPI.createCheckoutSession();

      console.log("Session created:", sessionId);
      console.log("Redirect URL:", url);

      // Redireciona para a página de pagamento mock
      window.location.href = url;
    } catch (err) {
      console.error("Error creating checkout session:", err);
      setError(
        err instanceof Error ? err.message : "Erro ao processar pagamento"
      );
    } finally {
      setProcessing(false);
    }
  };

  const handleBack = () => {
    router.push("/checkout/address");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-4 sm:py-8 md:py-12">
        <div className="max-w-2xl mx-auto px-4 sm:px-6">
          <div className="bg-white rounded-lg shadow-sm sm:shadow-md p-4 sm:p-6 md:p-8">
            <div className="animate-pulse">
              <div className="h-6 sm:h-8 bg-gray-200 rounded w-1/2 sm:w-1/3 mb-4 sm:mb-6"></div>
              <div className="space-y-3 sm:space-y-4">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="h-10 sm:h-12 bg-gray-200 rounded"
                  ></div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-4 sm:py-8 md:py-12">
      <div className="max-w-2xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="text-center mb-6 sm:mb-8">
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 mb-2">
            Pagamento
          </h1>
          <p className="text-sm sm:text-base text-gray-600">
            Escolha a forma de pagamento
          </p>
        </div>
        {/* Progress Steps - Mobile Optimized */}
       
        <div className="flex justify-center mb-8 sm:mb-12">
          <div className="flex items-center justify-between w-full max-w-xs sm:max-w-none">
            {/* Step 1 */}
            <div className="flex flex-col items-center text-center">
              <div className="w-8 h-8 bg-gray-300 text-gray-500 rounded-full flex items-center justify-center text-sm font-bold mb-1">
                1
              </div>
              <span className="text-xs font-medium text-gray-500">
                Endereço
              </span>
            </div>

            {/* Connector */}
            <div className="flex-1 h-0.5 bg-gray-300 mx-2"></div>

            {/* Step 2 */}
            <div className="flex flex-col items-center text-center">
              <div className="w-8 h-8 bg-indigo-600 text-white rounded-full flex items-center justify-center text-sm font-bold mb-1">
                2
              </div>
              <span className="text-xs font-medium text-indigo-600">
                Pagamento
              </span>
            </div>

            {/* Connector */}
            <div className="flex-1 h-0.5 bg-gray-300 mx-2"></div>

            {/* Step 3 */}
            <div className="flex flex-col items-center text-center">
              <div className="w-8 h-8 bg-gray-300 text-gray-500 rounded-full flex items-center justify-center text-sm font-bold mb-1">
                3
              </div>
              <span className="text-xs font-medium text-gray-500">
                Confirmação
              </span>
            </div>
          </div>
        </div>
        {/* Payment Methods */}
        <div className="bg-white rounded-lg shadow-sm sm:shadow-md p-4 sm:p-6 md:p-8">
          {error && (
            <div className="mb-4 sm:mb-6 p-3 sm:p-4 bg-red-50 border border-red-200 rounded-md">
              <p className="text-red-700 text-xs sm:text-sm">{error}</p>
            </div>
          )}

          {/* Order Summary */}
          {cart && (
            <div className="mb-6 sm:mb-8 p-4 sm:p-6 bg-gray-50 rounded-lg">
              <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-3 sm:mb-4">
                Resumo do Pedido
              </h3>
              <div className="space-y-2 text-sm sm:text-base">
                {cart.items.map((item) => (
                  <div key={item.id} className="flex justify-between">
                    <span className="text-gray-600 flex-1 pr-2 truncate">
                      {item.productName} x {item.quantity}
                    </span>
                    <span className="text-gray-900 font-medium whitespace-nowrap">
                      R$ {item.subtotal.toFixed(2)}
                    </span>
                  </div>
                ))}
                <div className="border-t pt-2 mt-2">
                  <div className="flex justify-between font-semibold">
                    <span>Total</span>
                    <span>R$ {cart.total.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Payment Options */}
          <div className="space-y-3 sm:space-y-4">
            <button
              onClick={handleStripeCheckout}
              disabled={processing}
              className="w-full bg-indigo-600 text-white py-3 sm:py-4 px-4 sm:px-6 rounded-md hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center min-h-[44px] sm:min-h-0"
            >
              {processing ? (
                <>
                  <svg
                    className="animate-spin -ml-1 mr-2 sm:mr-3 h-4 w-4 sm:h-5 sm:w-5 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  <span className="text-sm sm:text-base">Processando...</span>
                </>
              ) : (
                <span className="text-sm sm:text-base">
                  Pagar com Cartão (Simulação)
                </span>
              )}
            </button>

            {/* Outras opções de pagamento podem ser adicionadas aqui */}
            <button
              disabled
              className="w-full bg-gray-200 text-gray-500 py-3 sm:py-4 px-4 sm:px-6 rounded-md cursor-not-allowed opacity-50 min-h-[44px] sm:min-h-0"
            >
              <span className="text-sm sm:text-base">Pix (Em breve)</span>
            </button>

            <button
              disabled
              className="w-full bg-gray-200 text-gray-500 py-3 sm:py-4 px-4 sm:px-6 rounded-md cursor-not-allowed opacity-50 min-h-[44px] sm:min-h-0"
            >
              <span className="text-sm sm:text-base">
                Boleto Bancário (Em breve)
              </span>
            </button>
          </div>

          {/* Action Buttons - Stacked on mobile */}
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 pt-4 sm:pt-6 mt-4 sm:mt-6 border-t">
            <button
              onClick={handleBack}
              className="bg-gray-200 text-gray-700 py-3 px-6 rounded-md hover:bg-gray-300 focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition min-h-[44px] sm:min-h-0 flex-1"
            >
              <span className="text-sm sm:text-base">Voltar</span>
            </button>
          </div>
        </div>
        {/* Mobile Bottom Spacing for Safe Area */}
        <div className="h-4 sm:h-0"></div>
      </div>
    </div>
  );
}
