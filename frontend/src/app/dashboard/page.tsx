import { getAuthToken } from '@/lib/auth';
import { redirect } from 'next/navigation';

export default async function DashboardPage() {
  const token = await getAuthToken();
  
  if (!token) {
    redirect('/auth/login');
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-2xl mx-auto bg-white p-6 rounded-lg shadow-md">
        <h1 className="text-2xl font-bold mb-6">Dashboard</h1>
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-6">
          O usuário foi logado com sucesso!
        </div>
        <p>Welcome to your dashboard. Here you can manage your account and orders.</p>
      </div>
    </div>
  );
}