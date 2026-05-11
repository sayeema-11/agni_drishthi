import { Navbar } from '@/components/navbar';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Flame, Radio, ShieldCheck, Users, ArrowRight } from 'lucide-react';

async function getStats() {
  try {
    const res = await fetch('http://localhost:9002/api/stats', { next: { revalidate: 30 } });
    if (!res.ok) throw new Error();
    return res.json();
  } catch (e) {
    return { fires_detected_today: 18, alerts_sent: 412, ranger_responses: 189, citizens_protected: 15200 };
  }
}

export default async function Home() {
  const stats = await getStats();

  return (
    <div className="min-h-screen bg-[#0a0f0a] selection:bg-primary/40">
      <Navbar />
      
      {/* Cinematic Hero Section */}
      <section className="relative h-screen flex flex-col items-center justify-center pt-20 overflow-hidden">
        {/* Animated India Background */}
        <div className="absolute inset-0 z-0 flex items-center justify-center opacity-10 pointer-events-none scale-110">
          <svg viewBox="0 0 800 900" className="w-[90%] h-[90%] fill-transparent stroke-primary stroke-[0.5] india-silhouette">
            <path d="M400 100 L450 150 L420 200 L460 250 L440 300 L480 350 L420 400 L440 450 L400 500 L380 550 L350 520 L300 550 L250 500 L200 450 L220 400 L180 350 L220 300 L200 250 L240 200 L210 150 Z" />
            <circle cx="200" cy="400" r="15" className="fill-primary marker-pulse" />
            <circle cx="450" cy="300" r="12" className="fill-accent marker-pulse" />
            <circle cx="350" cy="500" r="18" className="fill-destructive marker-pulse" />
            <circle cx="600" cy="200" r="10" className="fill-primary marker-pulse" />
          </svg>
        </div>

        {/* Tactical Overlay Elements */}
        <div className="absolute inset-0 z-1 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(10,15,10,1)_85%)]" />
        <div className="absolute top-0 left-0 w-full h-full scan-line pointer-events-none opacity-20" />

        <div className="relative z-10 text-center px-6 max-w-6xl mx-auto space-y-12">
          <div className="space-y-4">
            <div className="flex items-center justify-center gap-4 mb-4">
              <span className="h-px w-20 bg-gradient-to-r from-transparent to-primary/50" />
              <p className="text-white/40 font-bold uppercase tracking-[1em] text-[10px]">Agni-Drishti Tactical Grid</p>
              <span className="h-px w-20 bg-gradient-to-l from-transparent to-primary/50" />
            </div>
            <h1 className="text-9xl md:text-[12rem] font-headline font-bold text-primary drop-shadow-[0_0_80px_rgba(255,92,26,0.6)] tracking-tighter leading-none">जंगल की आँख</h1>
          </div>
          
          <p className="text-xl md:text-3xl text-white/80 max-w-4xl mx-auto leading-relaxed font-light tracking-tight italic">
            Next-generation forest fire early-warning system powered by Gemini 1.5, synchronizing real-time satellite telemetry with multi-language citizen reporting.
          </p>
          
          <div className="flex flex-col md:flex-row items-center justify-center gap-8 pt-8">
            <Button className="bg-primary hover:bg-primary/90 text-white text-xl px-16 py-10 rounded-full shadow-[0_0_50px_rgba(255,92,26,0.4)] font-bold gap-4 transition-all hover:scale-105 active:scale-95" asChild>
              <Link href="/dashboard"><Flame className="w-8 h-8" /> Ranger Command</Link>
            </Button>
            <Button variant="outline" className="border-primary/40 text-primary hover:bg-primary/5 text-xl px-16 py-10 rounded-full border-2 font-bold gap-4 transition-all hover:scale-105 group overflow-hidden relative" asChild>
              <Link href="/report">
                <span className="absolute inset-0 bg-primary/10 translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
                <Radio className="w-8 h-8 group-hover:animate-pulse relative z-10" /> <span className="relative z-10">Report Smoke</span>
              </Link>
            </Button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-5xl mx-auto pt-16">
            <StatCard label="Fires Detected Today" value={stats.fires_detected_today} unit="+" />
            <StatCard label="Alerts Broadcasted" value={stats.alerts_sent} unit="+" />
            <StatCard label="Verified Responses" value={stats.ranger_responses} unit="+" />
            <StatCard label="Citizens Protected" value={stats.citizens_protected} unit="+" />
          </div>
        </div>
      </section>

      {/* Deep Feature Grid */}
      <section className="py-40 px-6 max-w-7xl mx-auto grid md:grid-cols-3 gap-12">
        <FeatureCard 
          icon={<Radio className="text-primary w-14 h-14" />}
          title="Satellite Mesh"
          desc="Sub-hour ingestion of NASA FIRMS active fire products (VIIRS/MODIS) mapped to local biodiversity zones."
        />
        <FeatureCard 
          icon={<Users className="text-primary w-14 h-14" />}
          title="AI Ground Truth"
          desc="Multilingual voice verification processed through Gemini classification, bridging the gap to remote forest residents."
        />
        <FeatureCard 
          icon={<ShieldCheck className="text-primary w-14 h-14" />}
          title="Tactical Interdiction"
          desc="Automated GPS-tagged situational reports routed to local Range Officers with AI-generated multilingual action plans."
        />
      </section>

      <footer className="py-20 border-t border-white/5 glass-panel rounded-none text-center bg-black/40">
        <p className="text-white/30 text-[10px] font-bold uppercase tracking-[0.6em] mb-8">
          SOFTWARE-ONLY, FREE-API SOLUTION | POWERED BY GEMINI 1.5 + NASA FIRMS + OPEN-METEO
        </p>
        <div className="flex flex-wrap justify-center gap-12 opacity-30 grayscale invert">
          <img src="https://picsum.photos/seed/nasa/120/40" alt="NASA" className="h-8" />
          <img src="https://picsum.photos/seed/isro/120/40" alt="ISRO" className="h-8" />
          <img src="https://picsum.photos/seed/google/120/40" alt="Gemini" className="h-8" />
          <img src="https://picsum.photos/seed/un/120/40" alt="SDG" className="h-8" />
        </div>
      </footer>
    </div>
  );
}

function StatCard({ label, value, unit }: { label: string; value: number; unit?: string }) {
  return (
    <div className="glass-panel p-10 rounded-[2.5rem] border-white/5 flex flex-col items-center justify-center scan-line group hover:border-primary/30 transition-all duration-700 hover:-translate-y-3">
      <span className="text-5xl font-headline font-bold text-white mb-3 group-hover:text-primary transition-all duration-500 tracking-tighter">
        {value.toLocaleString()}{unit}
      </span>
      <span className="text-[10px] text-white/40 font-bold uppercase tracking-[0.2em] text-center leading-tight">{label}</span>
    </div>
  );
}

function FeatureCard({ icon, title, desc }: { icon: React.ReactNode; title: string; desc: string }) {
  return (
    <div className="liquid-glass p-14 rounded-[4rem] border-white/5 hover:border-primary/40 transition-all duration-700 group relative overflow-hidden shadow-2xl">
      <div className="absolute top-0 right-0 w-48 h-48 bg-primary/10 blur-[80px] group-hover:bg-primary/20 transition-all duration-1000" />
      <div className="mb-10 transform group-hover:scale-125 transition-transform duration-700 text-primary">{icon}</div>
      <h3 className="text-4xl font-headline font-bold text-white mb-6 group-hover:text-primary transition-colors tracking-tighter leading-none">{title}</h3>
      <p className="text-white/40 leading-relaxed text-xl font-medium">{desc}</p>
      <div className="mt-10 flex items-center gap-3 text-primary font-bold text-[10px] uppercase tracking-[0.3em] opacity-0 group-hover:opacity-100 translate-x-[-20px] group-hover:translate-x-0 transition-all duration-500">
        Tactical Specs <ArrowRight className="w-4 h-4" />
      </div>
    </div>
  );
}
