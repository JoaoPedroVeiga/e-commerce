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

// Função de validação de credenciais
const validateCredentials = (credentials: LoginData): void => {
  if (!credentials.email || !credentials.password) {
    throw new Error("Email and password are required");
  }
  
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(credentials.email)) {
    throw new Error("Please enter a valid email address");
  }
  
  if (credentials.password.length < 6) {
    throw new Error("Password must be at least 6 characters long");
  }
};

export const authAPI = {
  login: async (credentials: LoginData): Promise<AuthResponse> => {
    console.log("🔐 Attempting login with:", { 
      email: credentials.email,
      passwordLength: credentials.password?.length || 0,
      apiUrl: API_BASE_URL
    });

    try {
      // Validação antes de enviar
      validateCredentials(credentials);

      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          email: credentials.email.trim(),
          password: credentials.password
        }),
      });

      console.log("📡 Login response:", {
        status: response.status,
        statusText: response.statusText,
        ok: response.ok,
        contentType: response.headers.get("content-type")
      });

      const contentType = response.headers.get("content-type");

      if (!response.ok) {
        let errorMessage = "Login failed";
        
        try {
          if (contentType?.includes("application/json")) {
            const errorData = await response.json();
            errorMessage = errorData.message || errorData.error || errorMessage;
          } else {
            const errorText = await response.text();
            errorMessage = errorText || errorMessage;
          }
        } catch (parseError) {
          console.error("Error parsing error response:", parseError);
          errorMessage = `HTTP ${response.status}: Login failed`;
        }
        
        console.error("❌ Login error details:", {
          status: response.status,
          statusText: response.statusText,
          message: errorMessage
        });
        
        throw new Error(errorMessage);
      }

      // Verifica se a resposta é JSON válido
      if (!contentType?.includes("application/json")) {
        const rawResponse = await response.text();
        console.error("❌ Non-JSON response:", rawResponse.substring(0, 500));
        throw new Error("Invalid response format from server");
      }

      const data = await response.json();
      console.log("✅ Login successful:", { 
        user: data.user?.email,
        hasToken: !!data.token 
      });
      
      return data;

    } catch (error) {
      console.error("💥 Login process error:", error);
      throw error;
    }
  },

  register: async (userData: RegisterData): Promise<AuthResponse> => {
    console.log("👤 Attempting registration:", {
      email: userData.email,
      name: userData.name,
      apiUrl: API_BASE_URL
    });

    try {
      // Validação para registro
      if (!userData.email || !userData.password || !userData.name) {
        throw new Error("Name, email and password are required");
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(userData.email)) {
        throw new Error("Please enter a valid email address");
      }

      if (userData.password.length < 6) {
        throw new Error("Password must be at least 6 characters long");
      }

      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          name: userData.name.trim(),
          email: userData.email.trim(),
          password: userData.password
        }),
      });

      console.log("📡 Registration response:", {
        status: response.status,
        statusText: response.statusText,
        ok: response.ok
      });

      if (!response.ok) {
        let errorMessage = "Registration failed";
        
        try {
          const contentType = response.headers.get("content-type");
          if (contentType?.includes("application/json")) {
            const errorData = await response.json();
            errorMessage = errorData.message || errorData.error || errorMessage;
          } else {
            const errorText = await response.text();
            errorMessage = errorText || errorMessage;
          }
        } catch (parseError) {
          console.error("Error parsing error response:", parseError);
          errorMessage = `HTTP ${response.status}: Registration failed`;
        }
        
        throw new Error(errorMessage);
      }

      const data = await response.json();
      console.log("✅ Registration successful:", { 
        user: data.user?.email 
      });
      
      return data;

    } catch (error) {
      console.error("💥 Registration process error:", error);
      throw error;
    }
  },

  logout: async (): Promise<void> => {
    console.log("🚪 Attempting logout");
    
    try {
      const response = await fetch(`${API_BASE_URL}/auth/logout`, {
        method: "POST",
        credentials: "include",
      });

      console.log("📡 Logout response:", {
        status: response.status,
        statusText: response.statusText,
        ok: response.ok
      });

      if (!response.ok) {
        throw new Error("Logout failed");
      }

      console.log("✅ Logout successful");
      
    } catch (error) {
      console.error("💥 Logout process error:", error);
      throw error;
    }
  },

  getProfile: async (): Promise<User> => {
    console.log("👤 Fetching user profile");
    
    try {
      const response = await fetch(`${API_BASE_URL}/users/profile/me`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
      });

      console.log("📡 Profile response:", {
        status: response.status,
        statusText: response.statusText,
        ok: response.ok
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(error || "Failed to fetch user profile");
      }

      const data = await response.json();
      console.log("✅ Profile fetched successfully:", { 
        user: data.email 
      });
      
      return data;

    } catch (error) {
      console.error("💥 Profile fetch error:", error);
      throw error;
    }
  },

  updateProfile: async (profileData: { name: string }): Promise<User> => {
    console.log("✏️ Updating profile:", profileData);
    
    try {
      const response = await fetch(`${API_BASE_URL}/users/profile/me`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(profileData),
      });

      console.log("📡 Profile update response:", {
        status: response.status,
        statusText: response.statusText,
        ok: response.ok
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(error || "Failed to update profile");
      }

      const data = await response.json();
      console.log("✅ Profile updated successfully");
      
      return data;

    } catch (error) {
      console.error("💥 Profile update error:", error);
      throw error;
    }
  },

  deleteAccount: async (): Promise<{ message: string }> => {
    console.log("🗑️ Deleting account");
    
    try {
      const response = await fetch(`${API_BASE_URL}/users/profile/me`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });

      console.log("📡 Delete account response:", {
        status: response.status,
        statusText: response.statusText,
        ok: response.ok
      });

      if (!response.ok) {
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

      console.log("✅ Account deleted successfully");
      
      return { message: 'Account deleted successfully' };

    } catch (error) {
      console.error("💥 Account deletion error:", error);
      throw error;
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
