'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { authAPI } from '@/lib/api';

export default function LogoutPage() {
  const router = useRouter();

  useEffect(() => {
    const performLogout = async () => {
      try {
        await authAPI.logout();
        router.push('/');
        router.refresh();
      } catch (error) {
        console.error('Logout failed:', error);
        router.push('/');
      }
    };

    performLogout();
  }, [router]);

  return (
    <div className="max-w-md mx-auto mt-10 p-6 bg-white rounded-lg shadow-md text-center">
      <p>Logging out...</p>
    </div>
  );
}