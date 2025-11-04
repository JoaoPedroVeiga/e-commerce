'use client';

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LoginData, RegisterData } from "@/types";
import { authAPI } from "@/lib/api";
import { useAuth } from '@/contexts/AuthContext';

interface AuthFormProps {
  mode: "login" | "register";
}

export default function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const { login } = useAuth(); // Use o hook do contexto

  const [formData, setFormData] = useState<LoginData | RegisterData>(
    mode === "login"
      ? { email: "", password: "" }
      : { name: "", email: "", password: "" }
  );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      if (mode === "login") {
        await authAPI.login(formData as LoginData);
        login(); // Atualiza o contexto de autenticação
        router.push("/");
        router.refresh();
      } else {
        await authAPI.register(formData as RegisterData);
        login(); // Atualiza o contexto de autenticação
        router.push("/dashboard");
        router.refresh();
      }
    } catch (err: any) {
      setError(err.message || "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };


  return (
    <div className="max-w-md mx-auto mt-10 p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-6 text-center">
        {mode === "login" ? "Login" : "Register"}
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
              Name
            </label>
            <input
              type="text"
              id="name"
              name="name"
              required
              value={(formData as RegisterData).name || ""}
              onChange={handleChange}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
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
          />
        </div>

        <div>
          <label
            htmlFor="password"
            className="block text-sm font-medium text-gray-700"
          >
            Password
          </label>
          <input
            type="password"
            id="password"
            name="password"
            required
            value={formData.password}
            onChange={handleChange}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
        >
          {isLoading
            ? "Processing..."
            : mode === "login"
            ? "Sign in"
            : "Register"}
        </button>
      </form>

      <div className="mt-4 text-center">
        {mode === "login" ? (
          <p>
            Dont have an account?{" "}
            <a
              href="/auth/register"
              className="text-indigo-600 hover:text-indigo-500"
            >
              Register here
            </a>
          </p>
        ) : (
          <p>
            Already have an account?{" "}
            <a
              href="/auth/login"
              className="text-indigo-600 hover:text-indigo-500"
            >
              Sign in here
            </a>
          </p>
        )}
      </div>
    </div>
  );
}
