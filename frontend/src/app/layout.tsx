import type { Metadata } from 'next';
import '@/styles/globals.css';
import { Providers } from './providers';

export const metadata: Metadata = {
  title: 'Custom Craft PMT — Project Management Tool',
  description: 'Internal project management system for Custom Craft. Manage projects, customers, documents, and finances.',
  robots: 'noindex, nofollow', // Internal app — no indexing
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
