import React from 'react';
import { PublicSidebar } from './PublicSidebar';
import { Footer } from '@/components/Footer';

interface PublicLayoutProps {
  children: React.ReactNode;
  /** Set false for pages that render their own Footer. */
  withFooter?: boolean;
}

export function PublicLayout({ children, withFooter = true }: PublicLayoutProps) {
  return (
    <div className="min-h-screen bg-background text-foreground lg:flex">
      <PublicSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <main className="flex-1">{children}</main>
        {withFooter && <Footer />}
      </div>
    </div>
  );
}

export default PublicLayout;
