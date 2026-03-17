import React from "react";
import { ArrowLeft, MoreHorizontal, HelpCircle } from "lucide-react";
import { Link, useLocation } from "wouter";

interface LayoutWrapperProps {
  children: React.ReactNode;
  title: string;
  showHelp?: boolean;
  showMenu?: boolean;
  onBack?: () => void;
  bgWhite?: boolean;
}

export function LayoutWrapper({ 
  children, 
  title, 
  showHelp, 
  showMenu, 
  onBack,
  bgWhite = false 
}: LayoutWrapperProps) {
  const [, setLocation] = useLocation();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      setLocation("/");
    }
  };

  return (
    <div className="min-h-screen w-full flex justify-center bg-zinc-100 sm:p-4 md:p-8">
      {/* Mobile App Container Simulation for Desktop */}
      <div className={`w-full max-w-[420px] shadow-2xl relative overflow-hidden flex flex-col ${bgWhite ? 'bg-background' : 'bg-[#F8F8F8]'} sm:rounded-[2.5rem] sm:border-[8px] sm:border-zinc-800`}>
        
        {/* iOS Status Bar Placeholder (Visual only) */}
        <div className="h-12 w-full flex items-center justify-between px-6 shrink-0 bg-transparent z-50">
          <span className="text-xs font-medium">9:41</span>
          <div className="flex items-center gap-1.5">
            <div className="w-4 h-3 bg-foreground rounded-sm" />
            <div className="w-4 h-3 bg-foreground rounded-sm" />
            <div className="w-6 h-3 bg-foreground rounded-sm" />
          </div>
        </div>

        {/* Header */}
        <header className="h-14 px-4 flex items-center justify-between shrink-0 bg-transparent relative z-40">
          <button 
            onClick={handleBack}
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-black/5 active:bg-black/10 transition-colors"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          
          <h1 className="text-lg font-bold font-sans tracking-normal">{title}</h1>
          
          <div className="w-10 h-10 flex items-center justify-center">
            {showMenu && (
              <button className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-black/5 active:bg-black/10 transition-colors">
                <MoreHorizontal className="w-6 h-6" />
              </button>
            )}
            {showHelp && (
              <button className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-black/5 active:bg-black/10 transition-colors">
                <HelpCircle className="w-6 h-6" />
              </button>
            )}
          </div>
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 overflow-y-auto hide-scrollbar relative z-10">
          {children}
        </main>

        {/* Safe area padding for bottom */}
        <div className="h-8 shrink-0 bg-transparent w-full" />
      </div>
    </div>
  );
}
