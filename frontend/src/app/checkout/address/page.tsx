// src/app/checkout/address/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { authAPI } from '@/lib/api';
import { Address, User } from '@/types';
import { addressAPI } from '@/lib/address';

type AddressFormData = {
  cep: string;
  street: string;
  number: string;
  complement: string;
  neighborhood: string;
  city: string;
  state: string;
};

export default function AddressConfirmationPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [address, setAddress] = useState<Address | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchingCep, setSearchingCep] = useState(false);

  const [formData, setFormData] = useState<AddressFormData>({
    cep: '',
    street: '',
    number: '',
    complement: '',
    neighborhood: '',
    city: '',
    state: '',
  });

  // Buscar dados do usuário e endereço
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [userData, addressData] = await Promise.all([
          authAPI.getProfile(),
          addressAPI.getAddress().catch(err => {
            if (err.message === 'ADDRESS_NOT_FOUND') {
              return null;
            }
            throw err;
          })
        ]);

        setUser(userData);
        
        if (addressData) {
          setAddress(addressData);
          setFormData({
            cep: addressData.cep,
            street: addressData.street,
            number: addressData.number,
            complement: addressData.complement || '',
            neighborhood: addressData.neighborhood,
            city: addressData.city,
            state: addressData.state,
          });
        }
      } catch (err) {
        console.error('Error fetching data:', err);
        setError('Erro ao carregar dados. Tente novamente.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Buscar CEP automaticamente
  const handleCepSearch = async (cep: string) => {
    const cleanCep = cep.replace(/\D/g, '');
    
    if (cleanCep.length === 8) {
      try {
        setSearchingCep(true);
        const cepData = await addressAPI.searchCEP(cleanCep);
        
        setFormData(prev => ({
          ...prev,
          street: cepData.logradouro || '',
          neighborhood: cepData.bairro || '',
          city: cepData.localidade || '',
          state: cepData.uf || '',
        }));
      } catch (err) {
        console.error('Error searching CEP:', err);
        // Não mostrar erro para o usuário, apenas limpar campos
        setFormData(prev => ({
          ...prev,
          street: '',
          neighborhood: '',
          city: '',
          state: '',
        }));
      } finally {
        setSearchingCep(false);
      }
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    
    setFormData(prev => {
      const newData = { ...prev, [name]: value };
      
      // Se o CEP foi alterado e tem 8 dígitos, busca automaticamente
      if (name === 'cep') {
        const cleanCep = value.replace(/\D/g, '');
        if (cleanCep.length === 8) {
          handleCepSearch(cleanCep);
        }
      }
      
      return newData;
    });
  };

  const validateForm = (): boolean => {
    const requiredFields: (keyof AddressFormData)[] = [
      'cep', 'street', 'number', 'neighborhood', 'city', 'state'
    ];

    for (const field of requiredFields) {
      if (!formData[field]?.trim()) {
        setError(`O campo ${getFieldLabel(field)} é obrigatório`);
        return false;
      }
    }

    if (formData.cep.replace(/\D/g, '').length !== 8) {
      setError('CEP inválido');
      return false;
    }

    return true;
  };

  const getFieldLabel = (field: string): string => {
    const labels: { [key: string]: string } = {
      cep: 'CEP',
      street: 'Rua',
      number: 'Número',
      neighborhood: 'Bairro',
      city: 'Cidade',
      state: 'Estado',
    };
    return labels[field] || field;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!validateForm()) return;

    try {
      setSaving(true);

      if (address) {
        // Atualizar endereço existente
        await addressAPI.updateAddress({
          cep: formData.cep,
          number: formData.number,
          complement: formData.complement,
        });
      } else {
        // Criar novo endereço
        await addressAPI.createAddress({
          cep: formData.cep,
          number: formData.number,
          complement: formData.complement,
        });
      }

      // Redirecionar para próxima etapa do checkout
      router.push('/checkout/payment');
    } catch (err) {
      console.error('Error saving address:', err);
      setError(err instanceof Error ? err.message : 'Erro ao salvar endereço');
    } finally {
      setSaving(false);
    }
  };

  const handleSkip = () => {
    router.push('/checkout/payment');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8 px-4 sm:py-12 sm:px-6">
        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-lg shadow-sm sm:shadow-md p-6 sm:p-8">
            <div className="animate-pulse">
              <div className="h-7 sm:h-8 bg-gray-200 rounded w-1/2 sm:w-1/3 mb-4 sm:mb-6"></div>
              <div className="space-y-3 sm:space-y-4">
                {[1, 2, 3, 4, 5].map(i => (
                  <div key={i} className="h-12 sm:h-14 bg-gray-200 rounded"></div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:py-12 sm:px-6">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2 sm:mb-3">
            Confirmação de Endereço
          </h1>
          <p className="text-sm sm:text-base text-gray-600 px-2 sm:px-0">
            {address 
              ? 'Verifique e confirme seu endereço de entrega' 
              : 'Cadastre seu endereço para entrega'
            }
          </p>
        </div>

        {/* Progress Steps - Mobile Optimized */}
        <div className="flex justify-center mb-8 sm:mb-12">
          <div className="flex items-center justify-between w-full max-w-xs sm:max-w-none">
            {/* Step 1 */}
            <div className="flex flex-col items-center text-center">
              <div className="w-8 h-8 bg-indigo-600 text-white rounded-full flex items-center justify-center text-sm font-bold mb-1">
                1
              </div>
              <span className="text-xs font-medium  text-indigo-600">
                Endereço
              </span>
            </div>

            {/* Connector */}
            <div className="flex-1 h-0.5 bg-gray-300 mx-2"></div>

            {/* Step 2 */}
            <div className="flex flex-col items-center text-center">
              <div className="w-8 h-8 bg-gray-300 text-gray-500 rounded-full flex items-center justify-center text-sm font-bold mb-1">
                2
              </div>
              <span className="text-xs font-medium text-gray-500">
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

        {/* Form */}
        <div className="bg-white rounded-lg shadow-sm sm:shadow-md p-4 sm:p-6 lg:p-8">
          {error && (
            <div className="mb-4 sm:mb-6 p-3 sm:p-4 bg-red-50 border border-red-200 rounded-md">
              <p className="text-red-700 text-sm sm:text-base">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
            {/* CEP */}
            <div>
              <label htmlFor="cep" className="block text-sm font-medium text-gray-700 mb-1 sm:mb-2">
                CEP *
              </label>
              <input
                type="text"
                id="cep"
                name="cep"
                value={formData.cep}
                onChange={handleInputChange}
                placeholder="00000-000"
                className="w-full px-3 sm:px-4 py-3 text-base sm:text-lg border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition min-h-[44px]"
                maxLength={9}
              />
              {searchingCep && (
                <p className="mt-1 text-xs sm:text-sm text-gray-500">Buscando CEP...</p>
              )}
            </div>

            {/* Street */}
            <div>
              <label htmlFor="street" className="block text-sm font-medium text-gray-700 mb-1 sm:mb-2">
                Rua *
              </label>
              <input
                type="text"
                id="street"
                name="street"
                value={formData.street}
                onChange={handleInputChange}
                placeholder="Nome da rua"
                className="w-full px-3 sm:px-4 py-3 text-base sm:text-lg border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition min-h-[44px]"
              />
            </div>

            {/* Number and Complement - Stack on mobile */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              {/* Number */}
              <div>
                <label htmlFor="number" className="block text-sm font-medium text-gray-700 mb-1 sm:mb-2">
                  Número *
                </label>
                <input
                  type="text"
                  id="number"
                  name="number"
                  value={formData.number}
                  onChange={handleInputChange}
                  placeholder="123"
                  className="w-full px-3 sm:px-4 py-3 text-base sm:text-lg border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition min-h-[44px]"
                />
              </div>

              {/* Complement */}
              <div>
                <label htmlFor="complement" className="block text-sm font-medium text-gray-700 mb-1 sm:mb-2">
                  Complemento
                </label>
                <input
                  type="text"
                  id="complement"
                  name="complement"
                  value={formData.complement}
                  onChange={handleInputChange}
                  placeholder="Apto 123, Bloco A"
                  className="w-full px-3 sm:px-4 py-3 text-base sm:text-lg border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition min-h-[44px]"
                />
              </div>
            </div>

            {/* Neighborhood */}
            <div>
              <label htmlFor="neighborhood" className="block text-sm font-medium text-gray-700 mb-1 sm:mb-2">
                Bairro *
              </label>
              <input
                type="text"
                id="neighborhood"
                name="neighborhood"
                value={formData.neighborhood}
                onChange={handleInputChange}
                placeholder="Nome do bairro"
                className="w-full px-3 sm:px-4 py-3 text-base sm:text-lg border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition min-h-[44px]"
              />
            </div>

            {/* City and State - Stack on mobile */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              {/* City */}
              <div>
                <label htmlFor="city" className="block text-sm font-medium text-gray-700 mb-1 sm:mb-2">
                  Cidade *
                </label>
                <input
                  type="text"
                  id="city"
                  name="city"
                  value={formData.city}
                  onChange={handleInputChange}
                  placeholder="Nome da cidade"
                  className="w-full px-3 sm:px-4 py-3 text-base sm:text-lg border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition min-h-[44px]"
                />
              </div>

              {/* State */}
              <div>
                <label htmlFor="state" className="block text-sm font-medium text-gray-700 mb-1 sm:mb-2">
                  Estado *
                </label>
                <input
                  type="text"
                  id="state"
                  name="state"
                  value={formData.state}
                  onChange={handleInputChange}
                  placeholder="UF"
                  className="w-full px-3 sm:px-4 py-3 text-base sm:text-lg border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition min-h-[44px]"
                  maxLength={2}
                />
              </div>
            </div>

            {/* Action Buttons - Stack on mobile */}
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 pt-4 sm:pt-6">
              <button
                type="submit"
                disabled={saving}
                className="flex-1 bg-indigo-600 text-white py-3 sm:py-3 px-4 sm:px-6 rounded-md hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition disabled:opacity-50 disabled:cursor-not-allowed text-base sm:text-lg font-medium min-h-[44px]"
              >
                {saving ? 'Salvando...' : address ? 'Confirmar Endereço' : 'Salvar Endereço'}
              </button>
              
              <button
                type="button"
                onClick={handleSkip}
                className="flex-1 bg-gray-200 text-gray-700 py-3 sm:py-3 px-4 sm:px-6 rounded-md hover:bg-gray-300 focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition text-base sm:text-lg font-medium min-h-[44px]"
              >
                {address ? 'Usar Este Endereço' : 'Pular Esta Etapa'}
              </button>
            </div>
          </form>

          {/* Address Preview */}
          {address && (
            <div className="mt-6 sm:mt-8 p-4 sm:p-6 bg-gray-50 rounded-lg border">
              <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-3 sm:mb-4">
                Endereço Atual
              </h3>
              <div className="text-sm sm:text-base text-gray-700 space-y-1 sm:space-y-2">
                <p>{address.street}, {address.number}</p>
                {address.complement && <p>{address.complement}</p>}
                <p>{address.neighborhood}</p>
                <p>
                  {address.city} - {address.state}
                </p>
                <p>CEP: {address.cep}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}