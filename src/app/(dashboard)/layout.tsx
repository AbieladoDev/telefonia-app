'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/lib/store';
import { TopHeader } from '@/components/top-header';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const isAuthenticated = useStore((state) => state.isAuthenticated);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, router]);

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="flex h-screen flex-col">
      <TopHeader />
      <main className="flex-1 min-h-0 overflow-auto">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:p-6">
          {children}
        </div>
      </main>
    </div>
  );
}
