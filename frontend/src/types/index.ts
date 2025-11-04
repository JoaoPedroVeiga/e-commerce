export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  address?: Address;
}

export interface AuthResponse {
  user: User;
  message: string;
  token?: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

// Interface para os dados da categoria
export interface CategoryData {
  name: string;
  count: number;
}

// Interface para os dados do produto
export interface Product {
  id: string;
  name: string;
  description?: string;
  price: number;
  stock: number;
  imageUrl?: string;
  category: string;
  createdAt: string;
  updatedAt: string;
}

// src/types/index.ts (adicione estas interfaces)
export interface CartItemDto {
  id: string;
  productId: string;
  productName: string;
  productPrice: number;
  productImage?: string;
  quantity: number;
  subtotal: number;
}

export interface CartResponseDto {
  id: string;
  userId: string;
  items: CartItemDto[];
  total: number;
  totalItems: number;
}

export interface UpdateCartItemDto {
  quantity: number;
}

export interface AddToCartDto {
  productId: string;
  quantity: number;
}

export interface Address {
  id: string;
  userId: string;
  cep: string;
  street: string;
  neighborhood: string;
  city: string;
  state: string;
  number: string;
  complement?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAddressDto {
  cep: string;
  number: string;
  complement?: string;
}

export interface UpdateAddressDto {
  cep?: string;
  number?: string;
  complement?: string;
}

export interface FavoriteItem {
  id: string;
  userId: string;
  productId: string;
  createdAt: string;
  updatedAt: string;
  product: Product;
}

// Adicione estas interfaces ao seu arquivo types/index.ts

export interface Order {
  id: string;
  userId: string;
  total: number;
  status: string;
  paymentSessionId: string;
  createdAt: string;
  updatedAt: string;
  items?: OrderItem[];
  user?: {
    id: string;
    name: string;
    email: string;
  };
  paymentSession?: {
    id: string;
    status: string;
    amount: number;
    paidAt?: string;
  };
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  quantity: number;
  price: number;
  product?: Product;
}

export interface OrderWithDetails {
  id: string;
  userId: string;
  total: number;
  status: string;
  paymentSessionId: string;
  createdAt: string;
  updatedAt: string;
  items: Array<{
    id: string;
    quantity: number;
    price: number;
    product: {
      id: string;
      name: string;
      imageUrl?: string;
      price: number;
      description?: string;
      category: string;
    };
  }>;
  user?: {
    id: string;
    name: string;
    email: string;
  };
  paymentSession?: {
    id: string;
    status: string;
    amount: number;
    paidAt?: string;
  };
}

export interface CreateOrderDto {
  paymentSessionId: string;
}

export interface UpdateOrderStatusDto {
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
}