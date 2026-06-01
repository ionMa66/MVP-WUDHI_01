import type { ReactNode } from 'react';
import Navbar from '@/features/landing/components/Navbar';
import Footer from '@/features/landing/components/Footer';

interface AppLayoutProps {
  children: ReactNode;
  hideFooter?: boolean;
}

export default function AppLayout({ children, hideFooter = false }: AppLayoutProps) {
  return (
    <div className="min-h-screen bg-[#f7f8fa] flex flex-col">
      <Navbar />
      <main className="flex-1">
        {children}
      </main>
      {!hideFooter && <Footer />}
    </div>
  );
}
