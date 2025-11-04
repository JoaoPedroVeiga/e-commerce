// src/cart/types/cart-with-items.type.ts
import { Cart, CartItem, Product } from '@prisma/client';

export type CartWithItems = Cart & {
  items: (CartItem & {
    product: Product;
  })[];
};
