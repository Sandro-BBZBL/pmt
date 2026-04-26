'use client';

import { Toaster } from 'react-hot-toast';
import { AuthProvider } from '@/lib/auth';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      {children}
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#1C1F3E',
            color: '#fff',
            borderRadius: '12px',
            padding: '12px 16px',
            fontSize: '14px',
          },
          success: {
            iconTheme: { primary: '#00CA72', secondary: '#fff' },
          },
          error: {
            iconTheme: { primary: '#E44258', secondary: '#fff' },
          },
        }}
      />
    </AuthProvider>
  );
}
