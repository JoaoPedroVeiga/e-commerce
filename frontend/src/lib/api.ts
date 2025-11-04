import {
  LoginData,
  RegisterData,
  AuthResponse,
  User,
  Product,
  CategoryData,
  FavoriteItem,
} from "@/types";
import { cartAPI } from "./cart";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export const authAPI = {
  login: async (credentials: LoginData): Promise<AuthResponse> => {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify(credentials),
    });

    // Verifica o content-type antes de tentar parsear
    const contentType = response.headers.get("content-type");

    if (!response.ok) {
      // Se for HTML, trata de forma diferente
      if (contentType?.includes("text/html")) {
        const errorHtml = await response.text();
        console.error("Server returned HTML error:", errorHtml);
        throw new Error("Authentication server error - please try again later");
      } else {
        const error = await response.text();
        console.error("Login error:", error);
        throw new Error(error || "Login failed");
      }
    }

    // Verifica se a resposta é JSON válido
    if (!contentType?.includes("application/json")) {
      const rawResponse = await response.text();
      console.error("Expected JSON but got:", rawResponse.substring(0, 200));
      throw new Error("Invalid response format from server");
    }

    return response.json();
  },

  register: async (userData: RegisterData): Promise<AuthResponse> => {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify(userData),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Registration failed");
    }

    return response.json();
  },

  logout: async (): Promise<void> => {
    const response = await fetch(`${API_BASE_URL}/auth/logout`, {
      method: "POST",
      credentials: "include",
    });

    if (!response.ok) {
      throw new Error("Logout failed");
    }
  },

  getProfile: async (): Promise<User> => {
    const response = await fetch(`${API_BASE_URL}/users/profile/me`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include", // Importante para enviar cookies
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(error || "Failed to fetch user profile");
    }

    return response.json();
  },

  updateProfile: async (profileData: { name: string }): Promise<User> => {
    const response = await fetch(`${API_BASE_URL}/users/profile/me`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify(profileData),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(error || "Failed to update profile");
    }

    return response.json();
  },

    deleteAccount: async (): Promise<{ message: string }> => {
    const response = await fetch(`${API_BASE_URL}/users/profile/me`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
    });

    if (!response.ok) {
      // Para DELETE, 204 não tem conteúdo, então só tratamos erros
      const errorText = await response.text();
      let errorMessage = 'Failed to delete account';
      
      try {
        const errorJson = JSON.parse(errorText);
        errorMessage = errorJson.message || errorMessage;
      } catch {
        errorMessage = errorText || errorMessage;
      }
      
      throw new Error(errorMessage);
    }

    // Para sucesso (204 No Content), retornamos uma mensagem padrão
    return { message: 'Account deleted successfully' };
  },
};

export const productsAPI = {
  // Buscar todas as categorias com contagem de produtos
  getCategories: async (): Promise<CategoryData[]> => {
    const response = await fetch(`${API_BASE_URL}/products/categories/list`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(error || "Failed to fetch categories");
    }

    const data = await response.json();
    return data.categories || [];
  },

  // Buscar produtos por categoria
  getProductsByCategory: async (category: string): Promise<Product[]> => {
    const response = await fetch(
      `${API_BASE_URL}/products/category/${encodeURIComponent(category)}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    if (!response.ok) {
      const error = await response.text();
      throw new Error(
        error || `Failed to fetch products for category: ${category}`
      );
    }

    const data = await response.json();
    return data.products || [];
  },

  // Buscar todos os produtos
  getAllProducts: async (): Promise<Product[]> => {
    const response = await fetch(`${API_BASE_URL}/products`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(error || "Failed to fetch products");
    }

    const data = await response.json();
    return data.products || [];
  },

  // Buscar um produto específico por ID
  getProduct: async (id: string): Promise<Product> => {
    const response = await fetch(`${API_BASE_URL}/products/${id}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(error || `Failed to fetch product: ${id}`);
    }

    const data = await response.json();
    return data.product;
  },

  // Buscar produtos por termo de pesquisa
  searchProducts: async (query: string): Promise<Product[]> => {
    const response = await fetch(
      `${API_BASE_URL}/products/search?q=${encodeURIComponent(query)}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    if (!response.ok) {
      const error = await response.text();
      throw new Error(error || `Failed to search products: ${query}`);
    }

    const data = await response.json();
    return data.products || [];
  },

  // Criar um novo produto (requer autenticação)
  createProduct: async (productData: any, token: string): Promise<Product> => {
    const response = await fetch(`${API_BASE_URL}/products`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(productData),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(error || "Failed to create product");
    }

    const data = await response.json();
    return data.product;
  },

  // Atualizar um produto (requer autenticação)
  updateProduct: async (
    id: string,
    productData: any,
    token: string
  ): Promise<Product> => {
    const response = await fetch(`${API_BASE_URL}/products/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(productData),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(error || `Failed to update product: ${id}`);
    }

    const data = await response.json();
    return data.product;
  },

  // Deletar um produto (requer autenticação)
  deleteProduct: async (id: string, token: string): Promise<void> => {
    const response = await fetch(`${API_BASE_URL}/products/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(error || `Failed to delete product: ${id}`);
    }
  },
};

export const favoritesAPI = {
  // Adicionar produto aos favoritos
  addToFavorites: async (productId: string): Promise<any> => {
    const response = await fetch(`${API_BASE_URL}/favorites`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify({ productId }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(error || 'Failed to add to favorites');
    }

    return response.json();
  },

  // Remover produto dos favoritos
  removeFromFavorites: async (productId: string): Promise<{ message: string }> => {
    const response = await fetch(`${API_BASE_URL}/favorites/${productId}`, {
      method: 'DELETE',
      credentials: 'include',
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(error || 'Failed to remove from favorites');
    }

    return response.json();
  },

  // Buscar favoritos do usuário
  getUserFavorites: async (): Promise<{ favorites: any[], total: number }> => {
    const response = await fetch(`${API_BASE_URL}/favorites`, {
      method: 'GET',
      credentials: 'include',
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(error || 'Failed to fetch favorites');
    }

    return response.json();
  },

  // Buscar produtos favoritos
  getFavoriteProducts: async (): Promise<{ products: Product[], total: number }> => {
    const response = await fetch(`${API_BASE_URL}/favorites/products`, {
      method: 'GET',
      credentials: 'include',
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(error || 'Failed to fetch favorite products');
    }

    return response.json();
  },

  // Verificar se produto é favorito
  checkIfFavorite: async (productId: string): Promise<{ isFavorite: boolean }> => {
    const response = await fetch(`${API_BASE_URL}/favorites/check/${productId}`, {
      method: 'GET',
      credentials: 'include',
    });

    if (!response.ok) {
      // Se der erro, assume que não é favorito
      return { isFavorite: false };
    }

    return response.json();
  },
};

export { cartAPI, API_BASE_URL };
