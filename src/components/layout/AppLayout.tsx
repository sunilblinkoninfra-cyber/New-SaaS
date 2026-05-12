import React from 'react';
import { cn } from '../../lib/utils';

interface AppLayoutProps {
  children: React.ReactNode;
  sidebar?: React.ReactNode;
  navbar?: React.ReactNode;
}

export function AppLayout({ children, sidebar, navbar }: AppLayoutProps) {
  return (
    <div className="min-h-screen bg-gray-50">
      {navbar && (
        <header className="fixed top-0 left-0 right-0 z-40 bg-white border-b border-gray-200">
          {navbar}
        </header>
      )}
      <div className="flex">
        {sidebar && (
          <aside className="fixed left-0 top-16 bottom-0 w-64 bg-white border-r border-gray-200 overflow-y-auto">
            {sidebar}
          </aside>
        )}
        <main className={cn(
          'flex-1 min-h-screen',
          sidebar ? 'ml-64 pt-16' : 'pt-16'
        )}>
          <div className="p-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}