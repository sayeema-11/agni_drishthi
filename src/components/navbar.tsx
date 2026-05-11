"use client";

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Flame } from 'lucide-react';

export function Navbar() {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 px-6 py-4 glass-panel border-t-0 border-x-0 rounded-none bg-opacity-80">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <Flame className="text-primary w-8 h-8 group-hover:scale-110 transition-transform" />
          <div className="flex flex-col">
            <span className="font-headline font-bold text-primary text-xl tracking-tight">AGNI-DRISHTI</span>
            <span className="text-[10px] text-white/60 tracking-widest font-bold">जंगल की आँख</span>
          </div>
        </Link>

        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-white/80">
          <Link href="/" className="hover:text-primary transition-colors">Home</Link>
          <Link href="/dashboard" className="hover:text-primary transition-colors">Dashboard</Link>
          <Link href="/report" className="hover:text-primary transition-colors">Report Smoke</Link>
          <Link href="/alerts" className="hover:text-primary transition-colors">Live Alerts</Link>
          <Link href="/about" className="hover:text-primary transition-colors">About</Link>
        </div>

        <div className="flex items-center gap-4">
          <button className="text-xs font-bold glass-panel px-3 py-1 rounded-full border-white/20 hover:border-primary transition-all">EN/हिं</button>
          <Button variant="outline" className="border-primary text-primary hover:bg-primary/10 rounded-full font-bold px-6" asChild>
            <Link href="/dashboard">Ranger Login</Link>
          </Button>
        </div>
      </div>
    </nav>
  );
}