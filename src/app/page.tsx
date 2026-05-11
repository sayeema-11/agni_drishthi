
import { Navbar } from '@/components/navbar';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Flame, Radio, ShieldCheck, Users, ArrowRight } from 'lucide-react';

async function getStats() {
  try {
    // In production, this would hit the actual internal API
    const res = await fetch('http://localhost:9002/api/stats', { next: { revalidate: 60 } });
    if (!res.ok) throw new Error();
    return res.json();
  } catch (e) {
    return { fires_detected_today: 14, alerts_sent: 242, ranger_responses: 189, citizens_protected: 15200 };
  }
}

export default async function Home() {
  const stats = await getStats();

  return (
    <div className="min-h-screen bg-[#0a0f0a]">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative h-screen flex flex-col items-center justify-center pt-20 overflow-hidden">
        {/* India Silhouette Background */}
        <div className="absolute inset-0 z-0 flex items-center justify-center opacity-10 pointer-events-none">
          <svg viewBox="0 0 800 900" className="w-[85%] h-[85%] fill-transparent stroke-primary stroke-[0.8] india-silhouette">
            <path d="M400 100 L450 150 L420 200 L460 250 L440 300 L480 350 L420 400 L440 450 L400 500 L380 550 L350 520 L300 550 L250 500 L200 450 L220 400 L180 350 L220 300 L200 250 L240 200 L210 150 Z" />
            <circle cx="200" cy="400" r="12" className="fill-primary marker-pulse" />
            <circle cx="450" cy="300" r="10" className="fill-accent marker-pulse" />
            <circle cx="350" cy="500" r="14" className="fill-destructive marker-pulse" />
          </svg>
        </div>

        {/* Ember Particles Overlay */}
        <div className="absolute inset-0 z-1 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(10,15,10,1)_80%)]" />

        <div className="relative z-10 text-center px-6 max-w-5xl mx-auto space-y-8">
          <div className="space-y-2">
            <h1 className="text-8xl md:text-9xl font-headline font-bold text-primary drop-shadow-[0_0_50px_rgba(255,92,26,0.4)] tracking-tighter">जंगल की आँख</h1>
            <p className="text-white/40 font-bold uppercase tracking-[1em] text-xs">Agni-Drishti Intelligence Mesh</p>
          </div>
          
          <p className="text-xl md:text-2xl text-white/80 max-w-3xl mx-auto leading-relaxed font-light">
            AI-powered forest fire early-warning system combining thermal satellite intelligence with ground-truth citizen reporting to protect Bharat's forests.
          </p>
          
          <div className="flex flex-col md:flex-row items-center justify-center gap-6 pt-4">
            <Button className="bg-primary hover:bg-primary/90 text-white text-lg px-12 py-8 rounded-full shadow-[0_0_30px_rgba(255,92,26,0.3)] font-bold gap-3" asChild>
              <Link href="/dashboard"><Flame className="w-6 h-6" /> Ranger Command</Link>
            </Button>
            <Button variant="outline" className="border-primary/50 text-primary hover:bg-primary/10 text-lg px-12 py-8 rounded-full border-2 font-bold gap-3 flame-flicker group" asChild>
              <Link href="/report"><Radio className="w-6 h-6 group-hover:animate-pulse" /> Report Smoke</Link>
            </Button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto pt-12">
            <StatCard label="Fires Detected Today" value={stats.fires_detected_today} />
            <StatCard label="Alerts Sent" value={stats.alerts_sent} />
            <StatCard label="Ranger Responses" value={stats.ranger_responses} />
            <StatCard label="Citizens Protected" value={stats.citizens_protected} />
          </div>
        </div>
      </section>

      {/* Feature Section */}
      <section className="py-32 px-6 max-w-7xl mx-auto grid md:grid-cols-3 gap-8">
        <FeatureCard 
          icon={<Radio className="text-primary w-12 h-12" />}
          title="Satellite Ingestion"
          desc="Real-time monitoring via NASA FIRMS (MODIS/VIIRS) with sub-hour updates for early detection."
        />
        <FeatureCard 
          icon={<Users className="text-primary w-12 h-12" />}
          title="Citizen Verification"
          desc="Multilingual voice reporting from frontline residents, verified by Groq-AI classification engines."
        />
        <FeatureCard 
          icon={<ShieldCheck className="text-primary w-12 h-12" />}
          title="Rapid Interdiction"
          desc="Direct GPS-tagged alerts routed to the nearest Forest Range Officer for immediate intervention."
        />
      </section>

      <footer className="py-12 border-t border-white/10 glass-panel rounded-none text-center">
        <p className="text-white/40 text-[10px] font-bold uppercase tracking-[0.5em] mb-4">
          SOFTWARE-ONLY, FREE-API SOLUTION | Powered by Groq + NASA FIRMS + Open-Meteo + Firebase
        </p>
        <div className="flex justify-center gap-8 opacity-20">
          <img src="https://picsum.photos/seed/nasa/100/40" alt="NASA" className="h-6 grayscale brightness-0 invert" />
          <img src="https://picsum.photos/seed/isro/100/40" alt="ISRO" className="h-6 grayscale brightness-0 invert" />
          <img src="https://picsum.photos/seed/google/100/40" alt="Google Cloud" className="h-6 grayscale brightness-0 invert" />
        </div>
      </footer>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="glass-panel p-8 rounded-3xl border-white/5 flex flex-col items-center justify-center scan-line group hover:-translate-y-2 transition-all duration-500">
      <span className="text-4xl font-headline font-bold text-white mb-2 group-hover:text-primary transition-colors">{value.toLocaleString()}+</span>
      <span className="text-[10px] text-white/40 font-bold uppercase tracking-widest text-center">{label}</span>
    </div>
  );
}

function FeatureCard({ icon, title, desc }: { icon: React.ReactNode; title: string; desc: string }) {
  return (
    <div className="liquid-glass p-12 rounded-[3rem] border-white/5 hover:border-primary/30 transition-all duration-700 group relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 blur-[60px] group-hover:bg-primary/10 transition-colors" />
      <div className="mb-8 transform group-hover:scale-110 transition-transform duration-500">{icon}</div>
      <h3 className="text-3xl font-headline font-bold text-white mb-6 group-hover:text-primary transition-colors tracking-tight">{title}</h3>
      <p className="text-white/50 leading-relaxed text-lg">{desc}</p>
      <div className="mt-8 flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">
        Learn More <ArrowRight className="w-4 h-4" />
      </div>
    </div>
  );
}
