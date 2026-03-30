"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LoginData, RegisterData } from "@/types";
import { authAPI } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";

interface AuthFormProps {
  mode: "login" | "register";
}

export default function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const { login } = useAuth();

  const [formData, setFormData] = useState<LoginData | RegisterData>(
    mode === "login"
      ? { email: "", password: "" }
      : { name: "", email: "", password: "" }
  );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    // Limpar erro quando o usuário começar a digitar
    if (error) setError("");
  };

  const validateForm = (): boolean => {
    // Validação básica
    if (!formData.email || !formData.password) {
      setError("Email e senha são obrigatórios");
      return false;
    }

    // Validação de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setError("Por favor, insira um endereço de email válido");
      return false;
    }

    // Validação de senha
    if (formData.password.length < 6) {
      setError("A senha deve ter pelo menos 6 caracteres");
      return false;
    }

    // Validação específica para registro
    if (mode === "register") {
      const registerData = formData as RegisterData;
      if (!registerData.name?.trim()) {
        setError("Nome é obrigatório");
        return false;
      }
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      console.log(`🔄 Iniciando processo de ${mode === "login" ? "login" : "cadastro"}...`);

      // Validação do formulário
      if (!validateForm()) {
        setIsLoading(false);
        return;
      }

      // Preparar dados com trim
      const preparedData = {
        ...formData,
        email: formData.email.trim(),
        ...(mode === "register" && {
          name: (formData as RegisterData).name?.trim(),
        }),
      };

      if (mode === "login") {
        console.log("🔐 Tentando login com:", {
          email: preparedData.email,
          passwordLength: preparedData.password.length,
        });

        await authAPI.login(preparedData as LoginData);
        login(); // Atualiza o contexto de autenticação
        console.log("✅ Login realizado com sucesso, redirecionando...");
        router.push("/");
        router.refresh();
      } else {
        console.log("👤 Tentando cadastro com:", {
          name: (preparedData as RegisterData).name,
          email: preparedData.email,
          passwordLength: preparedData.password.length,
        });

        await authAPI.register(preparedData as RegisterData);
        login(); // Atualiza o contexto de autenticação
        console.log("✅ Cadastro realizado com sucesso, redirecionando...");
        router.push("/dashboard");
        router.refresh();
      }
    } catch (err: any) {
      console.error(`🔴 Erro no ${mode === "login" ? "login" : "cadastro"}:`, err);

      const errorMessage = err.message || "Ocorreu um erro inesperado";

      // Mensagens mais amigáveis para o usuário
      if (
        errorMessage.includes("Invalid credentials") ||
        errorMessage.includes("401") ||
        errorMessage.includes("Invalid email or password")
      ) {
        setError("Email ou senha inválidos. Por favor, verifique suas credenciais.");
      } else if (
        errorMessage.includes("Email already exists") ||
        errorMessage.includes("User already exists")
      ) {
        setError("Já existe uma conta com este email.");
      } else if (errorMessage.includes("required")) {
        setError(errorMessage);
      } else if (errorMessage.includes("valid email")) {
        setError("Por favor, insira um endereço de email válido.");
      } else if (
        errorMessage.includes("network") ||
        errorMessage.includes("fetch")
      ) {
        setError("Erro de conexão. Por favor, verifique sua conexão e tente novamente.");
      } else if (errorMessage.includes("Password must be")) {
        setError(errorMessage);
      } else {
        setError(
          `${
            mode === "login" ? "Login" : "Cadastro"
          } falhou: ${errorMessage}`
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10 p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-6 text-center">
        {mode === "login" ? "Entrar" : "Cadastrar"}
      </h2>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {mode === "register" && (
          <div>
            <label
              htmlFor="name"
              className="block text-sm font-medium text-gray-700"
            >
              Nome
            </label>
            <input
              type="text"
              id="name"
              name="name"
              required
              value={(formData as RegisterData).name || ""}
              onChange={handleChange}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="Digite seu nome"
            />
          </div>
        )}

        <div>
          <label
            htmlFor="email"
            className="block text-sm font-medium text-gray-700"
          >
            Email
          </label>
          <input
            type="email"
            id="email"
            name="email"
            required
            value={formData.email}
            onChange={handleChange}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            placeholder="Digite seu e-mail"
          />
        </div>

        <div>
          <label
            htmlFor="password"
            className="block text-sm font-medium text-gray-700"
          >
            Senha
          </label>
          <input
            type="password"
            id="password"
            name="password"
            required
            value={formData.password}
            onChange={handleChange}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            placeholder="Digite sua senha"
            minLength={6}
          />
          {mode === "register" && (
            <p className="mt-1 text-xs text-gray-500">
              A senha deve ter pelo menos 6 caracteres
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <span className="flex items-center">
              <svg
                className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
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
              {mode === "login" ? "Entrando..." : "Criando Conta..."}
            </span>
          ) : mode === "login" ? (
            "Entrar"
          ) : (
            "Cadastrar"
          )}
        </button>
      </form>

      <div className="mt-4 text-center">
        {mode === "login" ? (
          <p>
            Não tem uma conta?{" "}
            <a
              href="/auth/register"
              className="text-indigo-600 hover:text-indigo-500 font-medium"
            >
              Cadastre-se aqui
            </a>
          </p>
        ) : (
          <p>
            Já tem uma conta?{" "}
            <a
              href="/auth/login"
              className="text-indigo-600 hover:text-indigo-500 font-medium"
            >
              Entre aqui
            </a>
          </p>
        )}
      </div>
    </div>
  );
}