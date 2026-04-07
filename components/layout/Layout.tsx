
import React from 'react';
import { Header } from './Header';
import { BottomNav } from './BottomNav';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  // Estimated header heights (content only, without GlobalSearch bar):
  // Smallest (base): ~5.5rem
  // SM breakpoint: ~7rem
  // MD breakpoint: ~8rem
  // The pt values should clear these heights. The main element's own 'p-4' will provide spacing.
  return (
    <div className="flex flex-col min-h-[calc(var(--vh,1vh)*100)] w-full bg-primary text-text_main">
      <Header />
      <main className="flex-grow container mx-auto p-4 pb-20 pt-[5.5rem] sm:pt-[7rem] md:pt-[8rem] overflow-y-auto">
        {/* pb-20 to ensure content isn't hidden by BottomNav */}
        {/* pt values are now set to estimated header heights. */}
        {/* The main 'p-4' provides 1rem top spacing between header and page content. */}
        {children}
      </main>
      <BottomNav />
    </div>
  );
};
