import React from 'react';
import { Link, useLocation } from 'wouter';
import { Home, Briefcase, PlusCircle } from 'lucide-react';

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  return (
    <div className="flex flex-col min-h-[100dvh] bg-background max-w-md mx-auto shadow-2xl relative">
      <main className="flex-1 pb-24 overflow-y-auto">
        {children}
      </main>
      
      <nav className="fixed bottom-0 w-full max-w-md bg-card border-t border-border shadow-[0_-4px_20px_rgba(0,0,0,0.05)] z-50 rounded-t-2xl pb-safe">
        <div className="flex justify-around items-center p-3">
          <NavItem 
            href="/" 
            active={location === "/"} 
            icon={<Home size={28} />} 
            en="Home" 
            hi="होम" 
          />
          <NavItem 
            href="/jobs" 
            active={location === "/jobs" || location.startsWith("/jobs/")} 
            icon={<Briefcase size={28} />} 
            en="Find Work" 
            hi="काम ढूँढो" 
          />
          <NavItem 
            href="/post" 
            active={location === "/post"} 
            icon={<PlusCircle size={32} />} 
            en="Post Work" 
            hi="काम बताओ" 
            primary
          />
        </div>
      </nav>
    </div>
  );
}

function NavItem({ 
  href, 
  active, 
  icon, 
  en, 
  hi,
  primary
}: { 
  href: string; 
  active: boolean; 
  icon: React.ReactNode; 
  en: string; 
  hi: string;
  primary?: boolean;
}) {
  if (primary) {
    return (
      <Link href={href} className="flex flex-col items-center justify-center -mt-6">
        <div className={`bg-primary text-primary-foreground p-4 rounded-full shadow-lg transition-transform ${active ? 'scale-105' : ''}`}>
          {icon}
        </div>
        <div className="text-center mt-1">
          <div className="text-xs font-bold text-primary leading-tight">{hi}</div>
          <div className="text-[10px] font-semibold text-primary leading-tight">{en}</div>
        </div>
      </Link>
    );
  }

  return (
    <Link href={href} className={`flex flex-col items-center justify-center px-4 py-1 transition-colors ${active ? 'text-accent' : 'text-muted-foreground'}`}>
      <div className="mb-1">{icon}</div>
      <div className="text-center">
        <div className={`text-sm font-bold leading-tight ${active ? 'text-accent' : 'text-foreground'}`}>{hi}</div>
        <div className={`text-[10px] font-semibold leading-tight ${active ? 'text-accent' : 'text-muted-foreground'}`}>{en}</div>
      </div>
    </Link>
  );
}
