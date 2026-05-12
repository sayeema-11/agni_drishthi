"use client";

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Flame, ShieldCheck, Menu, X, Languages } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useUser } from '@/firebase';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useState } from 'react';
import { useLanguage, type Language } from '@/components/language-provider';

export function Navbar() {
  const pathname = usePathname();
  const { user } = useUser();
  const [open, setOpen] = useState(false);
  const { language, setLanguage, t } = useLanguage();

  const navLinks = [
    { href: '/', label: t('nav.home') },
    { href: '/dashboard', label: t('nav.grid') },
    { href: '/report', label: t('nav.report') },
    { href: '/alerts', label: t('nav.alerts') },
    { href: '/about', label: t('nav.about') },
  ];

  const LanguageSelector = () => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button 
          variant="ghost" 
          size="icon" 
          className="text-white/40 hover:text-primary hover:bg-white/5 transition-colors focus:ring-0 focus:outline-none focus-visible:ring-0"
        >
          <Languages className="w-5 h-5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent 
        align="end" 
        sideOffset={8}
        className="liquid-glass border-white/5 bg-black/90 backdrop-blur-2xl p-1 min-w-[140px] shadow-2xl"
      >
        <DropdownMenuItem 
          onClick={() => setLanguage('en')} 
          className={cn(
            "text-[10px] font-bold uppercase tracking-widest cursor-pointer px-4 py-2 transition-colors",
            language === 'en' ? "text-primary bg-primary/10" : "text-white/60 hover:text-white hover:bg-white/5"
          )}
        >
          English
        </DropdownMenuItem>
        <DropdownMenuItem 
          onClick={() => setLanguage('hi')} 
          className={cn(
            "text-[10px] font-bold uppercase tracking-widest cursor-pointer px-4 py-2 transition-colors",
            language === 'hi' ? "text-primary bg-primary/10" : "text-white/60 hover:text-white hover:bg-white/5"
          )}
        >
          हिन्दी (Hindi)
        </DropdownMenuItem>
        <DropdownMenuItem 
          onClick={() => setLanguage('kn')} 
          className={cn(
            "text-[10px] font-bold uppercase tracking-widest cursor-pointer px-4 py-2 transition-colors",
            language === 'kn' ? "text-primary bg-primary/10" : "text-white/60 hover:text-white hover:bg-white/5"
          )}
        >
          ಕನ್ನಡ (Kannada)
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  const NavItems = ({ className }: { className?: string }) => (
    <div className={cn("flex items-center gap-8", className)}>
      {navLinks.map((link) => (
        <Link 
          key={link.href} 
          href={link.href} 
          onClick={() => setOpen(false)}
          className={cn(
            "hover:text-primary transition-all relative py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-white/60",
            pathname === link.href && "text-white after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-primary"
          )}
        >
          {link.label}
        </Link>
      ))}
    </div>
  );

  return (
    <nav className="fixed top-0 left-0 right-0 z-[100] px-4 md:px-6 py-4 bg-black/40 backdrop-blur-md border-b border-white/5">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="relative">
            <div className="absolute inset-0 bg-primary/20 blur-xl group-hover:bg-primary/40 transition-all rounded-full" />
            <Flame className="text-primary w-7 h-7 md:w-9 md:h-9 relative z-10 group-hover:scale-110 transition-transform duration-500" />
          </div>
          <div className="flex flex-col">
            <span className="font-headline font-bold text-primary text-lg md:text-2xl tracking-tighter leading-none uppercase">AGNI-DRISHTI</span>
            <span className="text-[8px] md:text-[10px] text-white/40 tracking-[0.4em] font-bold uppercase leading-tight">जंगल की आँख</span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-8">
          <NavItems />
        </div>

        <div className="flex items-center gap-3 md:gap-6">
          <LanguageSelector />
          
          <div className="hidden sm:flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-destructive animate-pulse" />
            <span className="text-[9px] font-bold text-destructive uppercase tracking-widest hidden lg:inline">LIVE GRID</span>
          </div>
          
          <Button 
            variant="outline" 
            className={cn(
              "border-primary/50 text-primary hover:bg-primary hover:text-white rounded-full font-bold px-4 md:px-6 h-8 md:h-9 transition-all text-[9px] uppercase tracking-[0.2em] gap-2",
              user && "bg-primary/10 border-primary"
            )} 
            asChild
          >
            <Link href={user ? "/ranger/dashboard" : "/ranger/login"}>
              <ShieldCheck className="w-3.5 h-3.5" />
              <span className="hidden xs:inline">{user ? t('nav.ranger_command') : t('nav.ranger_login')}</span>
              {!user && <span className="xs:hidden">Login</span>}
            </Link>
          </Button>

          {/* Mobile Menu Trigger */}
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden text-white hover:bg-white/5">
                <Menu className="w-6 h-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="bg-[#0a0f0a]/95 border-white/10 text-white p-0">
              <SheetHeader className="p-6 text-left border-b border-white/5">
                <SheetTitle className="text-primary font-headline font-bold tracking-tighter uppercase">Command Hub</SheetTitle>
              </SheetHeader>
              <div className="flex flex-col p-6 gap-6">
                {navLinks.map((link) => (
                  <Link 
                    key={link.href} 
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "text-xl font-headline font-bold uppercase tracking-tight transition-colors",
                      pathname === link.href ? "text-primary" : "text-white/60 hover:text-white"
                    )}
                  >
                    {link.label}
                  </Link>
                ))}
                <div className="mt-8 pt-8 border-t border-white/5 space-y-4">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-destructive animate-pulse" />
                    <span className="text-[10px] font-bold text-destructive uppercase tracking-widest">Live Telemetry Active</span>
                  </div>
                  <p className="text-[10px] text-white/30 font-bold uppercase tracking-[0.2em] leading-relaxed">
                    Connecting to NASA FIRMS & Citizen Intelligence Grid
                  </p>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </nav>
  );
}