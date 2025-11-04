"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { authAPI } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { removeAuthToken } from "@/lib/auth";
import {
  Search,
  ShoppingCart,
  User,
  MapPin,
  Heart,
  Menu,
  X,
} from "lucide-react";
import CartIcon from "./CartIcon";
import { addressAPI } from "@/lib/address";

interface LocationData {
  cep: string;
  city: string;
  state: string;
}

export default function Navigation() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [location, setLocation] = useState<LocationData | null>(null);
  const [loadingLocation, setLoadingLocation] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchExpanded, setIsSearchExpanded] = useState(false);
  const { isLoggedIn, userName, isLoading, logout } = useAuth();

  // Buscar localização do usuário
  useEffect(() => {
    const fetchLocation = async () => {
      if (!isLoggedIn) {
        setLoadingLocation(false);
        return;
      }

      try {
        setLoadingLocation(true);
        const address = await addressAPI.getAddress().catch((err) => {
          if (err.message === "ADDRESS_NOT_FOUND") {
            return null;
          }
          throw err;
        });

        if (address) {
          setLocation({
            cep: address.cep,
            city: address.city,
            state: address.state,
          });
        }
      } catch (error) {
        console.error("Error fetching location:", error);
      } finally {
        setLoadingLocation(false);
      }
    };

    fetchLocation();
  }, [isLoggedIn]);

  // Fechar menu mobile ao mudar de rota
  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsSearchExpanded(false);
  }, [router]);

  // Prevenir scroll quando menu mobile está aberto
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isMobileMenuOpen]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (search.trim()) {
      router.push(`/search?q=${encodeURIComponent(search.trim())}`);
      setSearch("");
      setIsSearchExpanded(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSearch(e);
    }
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await authAPI.logout();
      await removeAuthToken();
      logout();
      router.push("/");
      router.refresh();
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      setIsLoggingOut(false);
    }
  };

  if (isLoading) {
    return (
      <header className="fixed top-0 left-0 right-0 bg-white shadow-md z-50">
        <div className="max-w-7xl mx-auto flex items-center justify-between p-4 lg:px-6">
          <div className="text-2xl font-bold text-indigo-600">ShopNow</div>
          <div className="flex items-center gap-4">
            <div className="h-9 w-20 bg-gray-200 rounded-md animate-pulse"></div>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="fixed top-0 left-0 right-0 bg-white shadow-md z-50">
      {/* Top Bar - Mobile */}
      <div className="lg:hidden flex items-center justify-between p-4">
        {/* Menu Hambúrguer */}
        <button
          className="p-2 rounded-md hover:bg-gray-100 transition-colors"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          aria-label="Abrir menu"
        >
          {isMobileMenuOpen ? (
            <X className="w-6 h-6 text-gray-700" />
          ) : (
            <Menu className="w-6 h-6 text-gray-700" />
          )}
        </button>

        {/* Logo Centralizado */}
        <Link
          href="/"
          className="text-xl font-bold text-indigo-600 absolute left-1/2 transform -translate-x-1/2"
        >
          ShopNow
        </Link>

        {/* Ícones da direita */}
        <div className="flex items-center gap-2">
          {/* Botão de busca móvel */}
          {!isSearchExpanded && (
            <button
              className="p-2 rounded-full hover:bg-gray-100 transition-colors"
              onClick={() => setIsSearchExpanded(true)}
              aria-label="Buscar produtos"
            >
              <Search className="w-5 h-5 text-gray-700" />
            </button>
          )}

          <CartIcon />
        </div>
      </div>

      {/* Barra de Busca Expandida - Mobile */}
      {isSearchExpanded && (
        <div className="lg:hidden bg-white border-b border-gray-200 p-4">
          <form className="flex items-center gap-2" onSubmit={handleSearch}>
            <button
              type="button"
              className="p-2 rounded-full hover:bg-gray-100 transition-colors"
              onClick={() => setIsSearchExpanded(false)}
              aria-label="Fechar busca"
            >
              <X className="w-5 h-5 text-gray-700" />
            </button>
            <div className="flex-1 flex items-center bg-gray-100 rounded-lg px-3 py-2">
              <Search className="w-5 h-5 text-gray-500 mr-2" />
              <input
                type="text"
                placeholder="Buscar produtos..."
                className="bg-transparent outline-none flex-1 text-base"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyPress={handleKeyPress}
                autoFocus
              />
            </div>
            <button
              type="submit"
              className="bg-indigo-600 text-white px-4 py-2 rounded-md text-sm font-medium min-h-[44px] min-w-[44px]"
            >
              Buscar
            </button>
          </form>
        </div>
      )}

      {/* Layout Desktop */}
      <div className="hidden lg:flex max-w-7xl mx-auto items-center justify-between p-4 lg:px-6">
        {/* Logo */}
        <Link href="/" className="text-2xl font-bold text-indigo-600">
          ShopNow
        </Link>

        {/* Search Bar */}
        <form
          className="flex items-center bg-gray-100 rounded-lg px-3 py-2 w-1/2"
          onSubmit={handleSearch}
        >
          <Search
            className="w-5 h-5 text-gray-500 mr-2 cursor-pointer"
            onClick={handleSearch}
          />
          <input
            type="text"
            placeholder="Buscar produtos..."
            className="bg-transparent outline-none flex-1"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyPress={handleKeyPress}
          />
        </form>

        <div className="flex items-center gap-4">
          {/* Localização - CEP e Cidade */}
          <div className="flex items-center gap-2 text-sm text-gray-700">
            <MapPin className="w-6 h-6 text-indigo-600" />
            {loadingLocation ? (
              <div className="flex items-center gap-2">
                <div className="h-4 w-20 bg-gray-200 rounded animate-pulse"></div>
              </div>
            ) : location ? (
              <div className="flex flex-col">
                <span className="font-medium">
                  {location.city} - {location.state}
                </span>
                <span className="text-xs text-gray-500">
                  CEP: {location.cep}
                </span>
              </div>
            ) : (
              <button
                onClick={() => router.push("/checkout/address")}
                className="text-indigo-600 hover:text-indigo-700 text-sm font-medium min-h-[44px] px-2"
              >
                Informar localização
              </button>
            )}
          </div>

          <Link
            href="/favorites"
            className="text-gray-700 hover:text-indigo-600 hidden md:block p-2 rounded-full hover:bg-gray-100 transition-colors"
            title="Favoritos"
          >
            <Heart className="w-6 h-6" />
          </Link>
          {/* Botões de Ação */}
          <CartIcon />

          {/* Componente de Usuário Condicional */}
          {isLoggedIn ? (
            <div className="relative group">
              <button className="flex items-center gap-2 p-2 rounded-full hover:bg-gray-100 min-h-[44px]">
                <User className="w-6 h-6 text-gray-700" />
                <span className="text-sm text-gray-700">{userName}</span>
              </button>

              <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 z-50 border border-gray-200">
                <Link
                  href="/profile"
                  className="block px-4 py-3 text-gray-700 hover:bg-gray-100 text-sm"
                >
                  Meu Perfil
                </Link>
                <Link
                  href="/orders"
                  className="block px-4 py-3 text-gray-700 hover:bg-gray-100 text-sm"
                >
                  Meus Pedidos
                </Link>
                <button
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                  className="w-full text-left px-4 py-3 text-gray-700 hover:bg-gray-100 disabled:opacity-50 text-sm"
                >
                  {isLoggingOut ? "Saindo..." : "Sair"}
                </button>
              </div>
            </div>
          ) : (
            <Link
              href="/auth/login"
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md transition-colors text-sm font-medium min-h-[44px] flex items-center"
            >
              Entrar
            </Link>
          )}
        </div>
      </div>

      {/* Menu Mobile Overlay */}
      {isMobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40 mt-[73px]">
          <div className="bg-white h-full overflow-y-auto">
            {/* Seção do Usuário */}
            <div className="border-b border-gray-200 p-4">
              {isLoggedIn ? (
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
                    <User className="w-5 h-5 text-indigo-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">Olá, {userName}</p>
                    <p className="text-sm text-gray-500">Bem-vindo de volta!</p>
                  </div>
                </div>
              ) : (
                <div className="mb-4">
                  <p className="text-gray-700 mb-3">
                    Faça login para uma experiência personalizada
                  </p>
                  <Link
                    href="/auth/login"
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-3 rounded-md transition-colors text-base font-medium w-full block text-center"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Entrar
                  </Link>
                </div>
              )}

              {/* Localização Mobile */}
              <div className="flex items-center gap-2 text-gray-700 pt-3 border-t border-gray-100">
                <MapPin className="w-5 h-5 text-indigo-600" />
                {loadingLocation ? (
                  <div className="h-4 w-32 bg-gray-200 rounded animate-pulse"></div>
                ) : location ? (
                  <div className="flex flex-col">
                    <span className="font-medium text-sm">
                      {location.city} - {location.state}
                    </span>
                    <span className="text-xs text-gray-500">
                      CEP: {location.cep}
                    </span>
                  </div>
                ) : (
                  <button
                    onClick={() => {
                      router.push("/checkout/address");
                      setIsMobileMenuOpen(false);
                    }}
                    className="text-indigo-600 hover:text-indigo-700 text-sm font-medium"
                  >
                    Informar localização
                  </button>
                )}
              </div>
            </div>

            {/* Menu Links */}
            <nav className="p-4">
              <ul className="space-y-2">
                <li>
                  <Link
                    href="/"
                    className="block py-3 px-4 text-gray-700 hover:bg-gray-100 rounded-md text-base font-medium"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Início
                  </Link>
                </li>
                {isLoggedIn && (
                  <>
                    <li>
                      <Link
                        href="/profile"
                        className="block py-3 px-4 text-gray-700 hover:bg-gray-100 rounded-md text-base font-medium"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        Meu Perfil
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/orders"
                        className="block py-3 px-4 text-gray-700 hover:bg-gray-100 rounded-md text-base font-medium"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        Meus Pedidos
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/favorites"
                        className="block py-3 px-4 text-gray-700 hover:bg-gray-100 rounded-md text-base font-medium"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        Favoritos
                      </Link>
                    </li>
                  </>
                )}
              </ul>
            </nav>

            {/* Logout Mobile */}
            {isLoggedIn && (
              <div className="p-4 border-t border-gray-200">
                <button
                  onClick={() => {
                    handleLogout();
                    setIsMobileMenuOpen(false);
                  }}
                  disabled={isLoggingOut}
                  className="w-full text-left py-3 px-4 text-gray-700 hover:bg-gray-100 rounded-md text-base font-medium disabled:opacity-50"
                >
                  {isLoggingOut ? "Saindo..." : "Sair"}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
