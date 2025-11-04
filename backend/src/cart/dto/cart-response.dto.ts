// src/cart/dto/cart-response.dto.ts
export class CartResponseDto {
  id: string;
  userId: string;
  items: CartItemDto[];
  total: number;
  totalItems: number;
}

export class CartItemDto {
  id: string;
  productId: string;
  productName: string;
  productPrice: number;
  productImage?: string;
  quantity: number;
  subtotal: number;
}
