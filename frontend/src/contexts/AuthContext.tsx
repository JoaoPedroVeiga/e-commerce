'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { getAuthToken } from '@/lib/auth';
import { authAPI } from '@/lib/api';

interface AuthContextType {
  isLoggedIn: boolean;
  userName: string;
  isLoading: boolean;
  login: () => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const checkAuthStatus = async () => {
    try {
      setIsLoading(true);
      const token = await getAuthToken();
      
      if (token) {
        setIsLoggedIn(true);
        try {
          const userData = await authAPI.getProfile();
          setUserName(userData.name);
        } catch (error) {
          console.error('Erro ao buscar dados do usuário:', error);
          setUserName('Usuário');
        }
      } else {
        setIsLoggedIn(false);
        setUserName('');
      }
    } catch (error) {
      console.error('Erro ao verificar autenticação:', error);
      setIsLoggedIn(false);
    } finally {
      setIsLoading(false);
    }
  };

  const login = () => {
    checkAuthStatus(); // Re-verifica o status após login
  };

  const logout = () => {
    setIsLoggedIn(false);
    setUserName('');
  };

  useEffect(() => {
    checkAuthStatus();
  }, []);

  return (
    <AuthContext.Provider value={{ isLoggedIn, userName, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}