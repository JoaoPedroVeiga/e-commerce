'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { authAPI,  } from '@/lib/api';
import { useRouter } from 'next/navigation';
import { addressAPI } from '@/lib/address';

interface UserProfile {
  id: string;
  email: string;
  name?: string;
  createdAt: string;
  updatedAt: string;
}

interface Address {
  id: string;
  userId: string;
  cep: string;
  street: string;
  number: string;
  complement?: string;
  neighborhood: string;
  city: string;
  state: string;
  createdAt: string;
  updatedAt: string;
}

interface AddressFormData {
  cep: string;
  street: string;
  number: string;
  complement: string;
  neighborhood: string;
  city: string;
  state: string;
}

export default function ProfilePage() {
  const { userName, isLoggedIn, login, logout } = useAuth();
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [address, setAddress] = useState<Address | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isEditingAddress, setIsEditingAddress] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingAddress, setIsLoadingAddress] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [formData, setFormData] = useState({
    name: '',
  });
  const [addressFormData, setAddressFormData] = useState<AddressFormData>({
    cep: '',
    street: '',
    number: '',
    complement: '',
    neighborhood: '',
    city: '',
    state: '',
  });
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [searchingCep, setSearchingCep] = useState(false);

  useEffect(() => {
    if (isLoggedIn) {
      fetchProfile();
      fetchAddress();
    }
  }, [isLoggedIn]);

  const fetchProfile = async () => {
    try {
      setIsLoading(true);
      setError('');
      const userData = await authAPI.getProfile();
      setProfile(userData);
      setFormData({ name: userData.name || '' });
    } catch (err) {
      setError('Erro ao carregar perfil. Tente novamente.');
      console.error('Erro ao buscar perfil:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchAddress = async () => {
    try {
      const addressData = await addressAPI.getAddress();
      setAddress(addressData);
      setAddressFormData({
        cep: addressData.cep,
        street: addressData.street,
        number: addressData.number,
        complement: addressData.complement || '',
        neighborhood: addressData.neighborhood,
        city: addressData.city,
        state: addressData.state,
      });
    } catch (err: any) {
      if (err.message === 'ADDRESS_NOT_FOUND') {
        setAddress(null);
        resetAddressForm();
      } else {
        console.error('Erro ao buscar endereço:', err);
      }
    }
  };

  const resetAddressForm = () => {
    setAddressFormData({
      cep: '',
      street: '',
      number: '',
      complement: '',
      neighborhood: '',
      city: '',
      state: '',
    });
  };

const handleCepSearch = async (cepToSearch?: string) => {
  try {
    // Usa o cep passado como parâmetro OU do addressFormData
    const cepValue = cepToSearch || addressFormData.cep;
    const cleanCep = cepValue.replace(/\D/g, '');
    
    if (cleanCep.length !== 8) {
      alert('Digite um CEP válido com 8 dígitos.');
      return;
    }

    setSearchingCep(true);
    console.log('🔍 Buscando CEP:', cleanCep);
    
    const data = await addressAPI.searchCEP(cleanCep);
    console.log('📦 Dados retornados da API:', data);

    setAddressFormData((prev) => ({
      ...prev,
      street: data.logradouro || '',
      neighborhood: data.bairro || '',
      city: data.localidade || '',
      state: data.uf || '',
    }));
    
    setSuccess('CEP encontrado com sucesso!');
  } catch (error: any) {
    console.error('❌ Erro ao buscar CEP:', error);

    // Tenta pegar a mensagem do backend
    if (error.message.includes('CEP not found')) {
      alert('CEP não encontrado. Verifique e tente novamente.');
    } else if (error.message.includes('Invalid CEP format')) {
      alert('Formato de CEP inválido.');
    } else {
      alert('Erro ao buscar CEP. Tente novamente mais tarde.');
    }
  } finally {
    setSearchingCep(false);
  }
};


  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

const handleAddressInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  const { name, value } = e.target;
  
  setAddressFormData(prev => {
    const newData = { ...prev, [name]: value };
    
    // Se o CEP foi alterado e tem 8 dígitos, busca automaticamente
    if (name === 'cep') {
      const cleanCep = value.replace(/\D/g, '');
      
      // Formata o CEP (adiciona hífen)
      if (cleanCep.length === 8) {
        const formattedCep = `${cleanCep.slice(0, 5)}-${cleanCep.slice(5)}`;
        newData.cep = formattedCep;
        
        // Busca o CEP após um pequeno delay
        setTimeout(() => {
          handleCepSearch(cleanCep);
        }, 500);
      }
    }
    
    return newData;
  });
};

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsLoading(true);
      setError('');
      setSuccess('');
      
      const updatedUser = await authAPI.updateProfile(formData);
      
      setProfile(updatedUser);
      setSuccess('Perfil atualizado com sucesso!');
      setIsEditing(false);
      
      login(); // Atualizar contexto de autenticação
    } catch (err) {
      console.error('❌ Update error:', err);
      setError('Erro ao atualizar perfil. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddressSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsLoadingAddress(true);
      setError('');
      setSuccess('');

      if (!validateAddressForm()) return;

      let updatedAddress;
      if (address) {
        // Atualizar endereço existente
        updatedAddress = await addressAPI.updateAddress({
          cep: addressFormData.cep,
          number: addressFormData.number,
          complement: addressFormData.complement,
        });
      } else {
        // Criar novo endereço
        updatedAddress = await addressAPI.createAddress({
          cep: addressFormData.cep,
          number: addressFormData.number,
          complement: addressFormData.complement,
        });
      }

      setAddress(updatedAddress);
      setSuccess('Endereço salvo com sucesso!');
      setIsEditingAddress(false);
    } catch (err: any) {
      console.error('❌ Address update error:', err);
      setError(err.message || 'Erro ao salvar endereço. Tente novamente.');
    } finally {
      setIsLoadingAddress(false);
    }
  };

  const validateAddressForm = (): boolean => {
    const requiredFields: (keyof AddressFormData)[] = [
      'cep', 'street', 'number', 'neighborhood', 'city', 'state'
    ];

    for (const field of requiredFields) {
      if (!addressFormData[field]?.trim()) {
        setError(`O campo ${getFieldLabel(field)} é obrigatório`);
        return false;
      }
    }

    if (addressFormData.cep.replace(/\D/g, '').length !== 8) {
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

  const handleDeleteAddress = async () => {
    try {
      setIsLoadingAddress(true);
      await addressAPI.deleteAddress();
      setAddress(null);
      resetAddressForm();
      setSuccess('Endereço removido com sucesso!');
    } catch (err: any) {
      console.error('❌ Address delete error:', err);
      setError(err.message || 'Erro ao remover endereço. Tente novamente.');
    } finally {
      setIsLoadingAddress(false);
    }
  };

  const handleDeleteAccount = async () => {
    try {
      setIsDeleting(true);
      setError('');
      await authAPI.deleteAccount();
      logout();
      router.push('/');
    } catch (err: any) {
      console.error('❌ Delete account error:', err);
      setError(err.message || 'Erro ao deletar conta. Tente novamente.');
      setShowDeleteConfirm(false);
    } finally {
      setIsDeleting(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8">
          <div className="bg-white p-8 rounded-lg shadow-md">
            <h2 className="text-center text-2xl font-bold text-gray-900">
              Acesso não autorizado
            </h2>
            <p className="mt-4 text-center text-gray-600">
              Você precisa estar logado para acessar esta página.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (isLoading && !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-4 sm:py-8">
      <div className="max-w-4xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8">
        {/* Modal de Confirmação de Exclusão - Responsivo */}
        {showDeleteConfirm && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50 flex items-center justify-center p-4">
            <div className="relative bg-white rounded-lg shadow-lg w-full max-w-sm sm:max-w-md mx-auto">
              <div className="p-4 sm:p-6 text-center">
                <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100">
                  <svg className="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                  </svg>
                </div>
                <h3 className="text-lg leading-6 font-medium text-gray-900 mt-2">
                  Confirmar Exclusão de Conta
                </h3>
                <div className="mt-2 px-2 py-3">
                  <p className="text-sm text-gray-500">
                    Tem certeza que deseja deletar sua conta? Esta ação não pode ser desfeita e todos os seus dados serão permanentemente removidos.
                  </p>
                  <p className="text-sm text-red-600 font-medium mt-2">
                    Esta ação é irreversível!
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row justify-center gap-2 sm:space-x-3 mt-4">
                  <button
                    onClick={() => setShowDeleteConfirm(false)}
                    disabled={isDeleting}
                    className="px-4 py-3 bg-gray-300 text-gray-700 text-sm font-medium rounded-md hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 disabled:opacity-50 flex-1 min-h-[44px]"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={handleDeleteAccount}
                    disabled={isDeleting}
                    className="px-4 py-3 bg-red-600 text-white text-sm font-medium rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 flex-1 min-h-[44px]"
                  >
                    {isDeleting ? 'Deletando...' : 'Sim, Deletar Conta'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="space-y-4 sm:space-y-6">
          {/* Seção de Perfil */}
          <div className="bg-white shadow overflow-hidden rounded-lg sm:rounded-lg">
            <div className="px-4 py-4 sm:px-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <div>
                <h3 className="text-lg leading-6 font-medium text-gray-900">
                  Informações do Perfil
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  Detalhes pessoais e informações da conta.
                </p>
              </div>
              {!isEditing && (
                <button
                  onClick={() => setIsEditing(true)}
                  className="inline-flex items-center justify-center px-4 py-3 w-full sm:w-auto border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 min-h-[44px]"
                >
                  Editar Perfil
                </button>
              )}
            </div>

            {(error || success) && (
              <div className={`mx-4 my-2 p-3 rounded-md ${error ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                {error || success}
              </div>
            )}

            {isEditing ? (
              <form onSubmit={handleSubmit} className="border-t border-gray-200">
                <div className="px-4 py-5 sm:p-6">
                  <div className="grid grid-cols-1 gap-4 sm:gap-6">
                    <div>
                      <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                        Nome
                      </label>
                      <input
                        type="text"
                        name="name"
                        id="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-3 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-base"
                        placeholder="Seu nome"
                        maxLength={100}
                      />
                      <p className="mt-1 text-xs text-gray-500">
                        {formData.name.length}/100 caracteres
                      </p>
                    </div>

                    <div>
                      <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                        Email
                      </label>
                      <input
                        type="email"
                        name="email"
                        id="email"
                        value={profile?.email || ''}
                        disabled
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-3 px-3 bg-gray-100 focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-base"
                      />
                      <p className="mt-1 text-xs text-gray-500">
                        O email não pode ser alterado.
                      </p>
                    </div>
                  </div>
                </div>
                <div className="px-4 py-3 bg-gray-50 sm:px-6 flex flex-col-reverse sm:flex-row justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditing(false);
                      setFormData({ name: profile?.name || '' });
                      setError('');
                      setSuccess('');
                    }}
                    className="inline-flex items-center justify-center px-4 py-3 w-full sm:w-auto border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 min-h-[44px]"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="inline-flex items-center justify-center px-4 py-3 w-full sm:w-auto border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 min-h-[44px]"
                  >
                    {isLoading ? 'Salvando...' : 'Salvar'}
                  </button>
                </div>
              </form>
            ) : (
              <div className="border-t border-gray-200">
                <dl>
                  <div className="bg-gray-50 px-4 py-4 grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-4">
                    <dt className="text-sm font-medium text-gray-500">Nome completo</dt>
                    <dd className="text-sm text-gray-900 sm:col-span-2">
                      {profile?.name || 'Não informado'}
                    </dd>
                  </div>
                  <div className="bg-white px-4 py-4 grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-4">
                    <dt className="text-sm font-medium text-gray-500">Endereço de email</dt>
                    <dd className="text-sm text-gray-900 sm:col-span-2">
                      {profile?.email}
                    </dd>
                  </div>
                  <div className="bg-gray-50 px-4 py-4 grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-4">
                    <dt className="text-sm font-medium text-gray-500">Membro desde</dt>
                    <dd className="text-sm text-gray-900 sm:col-span-2">
                      {profile?.createdAt ? formatDate(profile.createdAt) : 'N/A'}
                    </dd>
                  </div>
                  <div className="bg-white px-4 py-4 grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-4">
                    <dt className="text-sm font-medium text-gray-500">Última atualização</dt>
                    <dd className="text-sm text-gray-900 sm:col-span-2">
                      {profile?.updatedAt ? formatDate(profile.updatedAt) : 'N/A'}
                    </dd>
                  </div>
                </dl>
              </div>
            )}
          </div>

          {/* Seção de Endereço */}
          <div className="bg-white shadow overflow-hidden rounded-lg sm:rounded-lg">
            <div className="px-4 py-4 sm:px-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <div>
                <h3 className="text-lg leading-6 font-medium text-gray-900">
                  Endereço de Entrega
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  Seu endereço cadastrado para entregas.
                </p>
              </div>
              {!isEditingAddress && (
                <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                  <button
                    onClick={() => setIsEditingAddress(true)}
                    className="inline-flex items-center justify-center px-4 py-3 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 min-h-[44px]"
                  >
                    {address ? 'Editar Endereço' : 'Adicionar Endereço'}
                  </button>
                  {address && (
                    <button
                      onClick={handleDeleteAddress}
                      disabled={isLoadingAddress}
                      className="inline-flex items-center justify-center px-4 py-3 border border-red-300 text-sm font-medium rounded-md text-red-700 bg-white hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 min-h-[44px]"
                    >
                      Remover
                    </button>
                  )}
                </div>
              )}
            </div>

            {isEditingAddress ? (
              <form onSubmit={handleAddressSubmit} className="border-t border-gray-200">
                <div className="px-4 py-5 sm:p-6">
                  <div className="grid grid-cols-1 gap-4 sm:gap-6">
                    {/* CEP */}
                    <div>
                      <label htmlFor="cep" className="block text-sm font-medium text-gray-700">
                        CEP *
                      </label>
                      <input
                        type="text"
                        name="cep"
                        id="cep"
                        value={addressFormData.cep}
                        onChange={handleAddressInputChange}
                        placeholder="00000-000"
                        className="w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition text-base"
                        maxLength={9}
                      />
                      {searchingCep && (
                        <p className="mt-1 text-sm text-gray-500">Buscando CEP...</p>
                      )}
                    </div>

                    {/* Street */}
                    <div>
                      <label htmlFor="street" className="block text-sm font-medium text-gray-700">
                        Rua *
                      </label>
                      <input
                        type="text"
                        name="street"
                        id="street"
                        value={addressFormData.street}
                        onChange={handleAddressInputChange}
                        placeholder="Nome da rua"
                        className="w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition text-base"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Number */}
                      <div>
                        <label htmlFor="number" className="block text-sm font-medium text-gray-700">
                          Número *
                        </label>
                        <input
                          type="text"
                          name="number"
                          id="number"
                          value={addressFormData.number}
                          onChange={handleAddressInputChange}
                          placeholder="123"
                          className="w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition text-base"
                        />
                      </div>

                      {/* Complement */}
                      <div>
                        <label htmlFor="complement" className="block text-sm font-medium text-gray-700">
                          Complemento
                        </label>
                        <input
                          type="text"
                          name="complement"
                          id="complement"
                          value={addressFormData.complement}
                          onChange={handleAddressInputChange}
                          placeholder="Apto 123, Bloco A"
                          className="w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition text-base"
                        />
                      </div>
                    </div>

                    {/* Neighborhood */}
                    <div>
                      <label htmlFor="neighborhood" className="block text-sm font-medium text-gray-700">
                        Bairro *
                      </label>
                      <input
                        type="text"
                        name="neighborhood"
                        id="neighborhood"
                        value={addressFormData.neighborhood}
                        onChange={handleAddressInputChange}
                        placeholder="Nome do bairro"
                        className="w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition text-base"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* City */}
                      <div>
                        <label htmlFor="city" className="block text-sm font-medium text-gray-700">
                          Cidade *
                        </label>
                        <input
                          type="text"
                          name="city"
                          id="city"
                          value={addressFormData.city}
                          onChange={handleAddressInputChange}
                          placeholder="Nome da cidade"
                          className="w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition text-base"
                        />
                      </div>

                      {/* State */}
                      <div>
                        <label htmlFor="state" className="block text-sm font-medium text-gray-700">
                          Estado *
                        </label>
                        <input
                          type="text"
                          name="state"
                          id="state"
                          value={addressFormData.state}
                          onChange={handleAddressInputChange}
                          placeholder="UF"
                          className="w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition text-base"
                          maxLength={2}
                        />
                      </div>
                    </div>
                  </div>
                </div>
                <div className="px-4 py-3 bg-gray-50 sm:px-6 flex flex-col-reverse sm:flex-row justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditingAddress(false);
                      if (address) {
                        setAddressFormData({
                          cep: address.cep,
                          street: address.street,
                          number: address.number,
                          complement: address.complement || '',
                          neighborhood: address.neighborhood,
                          city: address.city,
                          state: address.state,
                        });
                      } else {
                        resetAddressForm();
                      }
                      setError('');
                      setSuccess('');
                    }}
                    className="inline-flex items-center justify-center px-4 py-3 w-full sm:w-auto border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 min-h-[44px]"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={isLoadingAddress}
                    className="inline-flex items-center justify-center px-4 py-3 w-full sm:w-auto border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 min-h-[44px]"
                  >
                    {isLoadingAddress ? 'Salvando...' : 'Salvar Endereço'}
                  </button>
                </div>
              </form>
            ) : (
              <div className="border-t border-gray-200">
                {address ? (
                  <dl>
                    <div className="bg-gray-50 px-4 py-4 grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-4">
                      <dt className="text-sm font-medium text-gray-500">CEP</dt>
                      <dd className="text-sm text-gray-900 sm:col-span-2">
                        {address.cep}
                      </dd>
                    </div>
                    <div className="bg-white px-4 py-4 grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-4">
                      <dt className="text-sm font-medium text-gray-500">Endereço</dt>
                      <dd className="text-sm text-gray-900 sm:col-span-2">
                        {address.street}, {address.number}
                        {address.complement && `, ${address.complement}`}
                      </dd>
                    </div>
                    <div className="bg-gray-50 px-4 py-4 grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-4">
                      <dt className="text-sm font-medium text-gray-500">Bairro</dt>
                      <dd className="text-sm text-gray-900 sm:col-span-2">
                        {address.neighborhood}
                      </dd>
                    </div>
                    <div className="bg-white px-4 py-4 grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-4">
                      <dt className="text-sm font-medium text-gray-500">Cidade/Estado</dt>
                      <dd className="text-sm text-gray-900 sm:col-span-2">
                        {address.city} - {address.state}
                      </dd>
                    </div>
                    <div className="bg-gray-50 px-4 py-4 grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-4">
                      <dt className="text-sm font-medium text-gray-500">Cadastrado em</dt>
                      <dd className="text-sm text-gray-900 sm:col-span-2">
                        {formatDate(address.createdAt)}
                      </dd>
                    </div>
                  </dl>
                ) : (
                  <div className="px-4 py-5 sm:p-6 text-center">
                    <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <h3 className="mt-2 text-sm font-medium text-gray-900">Nenhum endereço cadastrado</h3>
                    <p className="mt-1 text-sm text-gray-500">
                      Comece cadastrando seu endereço para entregas.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Seção de Deletar Conta */}
          <div className="bg-white shadow overflow-hidden rounded-lg sm:rounded-lg">
            <div className="px-4 py-4 sm:px-6">
              <div className="bg-red-50 border border-red-200 rounded-md p-4">
                <div className="flex flex-col sm:flex-row sm:items-start">
                  <div className="flex-shrink-0 mx-auto sm:mx-0 sm:mr-3">
                    <svg className="h-5 w-5 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                    </svg>
                  </div>
                  <div className="mt-3 sm:mt-0 text-center sm:text-left">
                    <h3 className="text-sm font-medium text-red-800">
                      Zona de Perigo
                    </h3>
                    <div className="mt-2 text-sm text-red-700">
                      <p>
                        Uma vez que você deletar sua conta, não há como voltar atrás. Por favor, tenha certeza.
                      </p>
                    </div>
                    <div className="mt-4">
                      <button
                        type="button"
                        onClick={() => setShowDeleteConfirm(true)}
                        className="inline-flex items-center justify-center px-4 py-3 w-full sm:w-auto border border-transparent text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 min-h-[44px]"
                      >
                        Deletar Minha Conta
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}