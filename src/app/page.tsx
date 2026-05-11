import { Navbar } from '@/components/navbar';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Flame, Radio, ShieldCheck, Users } from 'lucide-react';

async function getStats() {
  try {
    const res = await fetch('http://localhost:9002/api/stats', { next: { revalidate: 60 } });
    return res.json();
  } catch (e) {
    return { fires_detected_today: 0, alerts_sent: 0, ranger_responses: 0, citizens_protected: 0 };
  }
}

export default async function Home() {
  const stats = await getStats();

  return (
    <div className="min-h-screen">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative h-screen flex flex-col items-center justify-center pt-20 overflow-hidden">
        {/* Animated Map Silhouette SVG */}
        <div className="absolute inset-0 z-0 flex items-center justify-center opacity-20 pointer-events-none">
          <svg viewBox="0 0 800 900" className="w-[80%] h-[80%] fill-transparent stroke-white/20 stroke-[0.5]">
            <path d="M400 100 L450 150 L420 200 L460 250 L440 300 L480 350 L420 400 L440 450 L400 500 L380 550 L350 520 L300 550 L250 500 L200 450 L220 400 L180 350 L220 300 L200 250 L240 200 L210 150 Z" />
            <circle cx="200" cy="400" r="10" className="fill-primary marker-pulse" />
            <circle cx="450" cy="300" r="10" className="fill-primary marker-pulse" />
            <circle cx="350" cy="500" r="10" className="fill-primary marker-pulse" />
          </svg>
        </div>

        <div className="relative z-10 text-center px-6 max-w-5xl mx-auto">
          <h1 className="text-8xl md:text-9xl font-headline font-bold text-primary mb-4 drop-shadow-[0_0_30px_rgba(255,92,26,0.3)]">जंगल की आँख</h1>
          <p className="text-xl md:text-2xl text-white/80 max-w-3xl mx-auto mb-10 leading-relaxed font-light">
            AI-powered forest fire early-warning system combining satellite intelligence with citizen reporting to protect India's forests and communities
          </p>
          
          <div className="flex flex-col md:flex-row items-center justify-center gap-6 mb-16">
            <Button className="bg-primary hover:bg-primary/90 text-white text-lg px-10 py-8 rounded-full shadow-[0_0_20px_rgba(255,92,26,0.2)] font-bold gap-3" asChild>
              <Link href="/dashboard"><Flame className="w-6 h-6" /> Ranger Login</Link>
            </Button>
            <Button variant="outline" className="border-primary text-primary hover:bg-primary/10 text-lg px-10 py-8 rounded-full border-2 font-bold gap-3 flame-flicker group" asChild>
              <Link href="/report"><Radio className="w-6 h-6 group-hover:animate-pulse" /> Report Smoke</Link>
            </Button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
            <StatCard label="Fires Detected Today" value={stats.fires_detected_today} />
            <StatCard label="Alerts Sent" value={stats.alerts_sent} />
            <StatCard label="Ranger Responses" value={stats.ranger_responses} />
            <StatCard label="Citizens Protected" value={stats.citizens_protected} />
          </div>
        </div>
      </section>

      {/* Feature Section */}
      <section className="py-24 px-6 max-w-7xl mx-auto grid md:grid-cols-3 gap-8">
        <FeatureCard 
          icon={<Radio className="text-primary w-10 h-10" />}
          title="Satellite Intelligence"
          desc="Real-time monitoring via MODIS, VIIRS, and Sentinel satellite clusters with sub-hour updates."
        />
        <FeatureCard 
          icon={<Users className="text-primary w-10 h-10" />}
          title="Citizen Reporting"
          desc="Multilingual voice and text reporting from the front lines, verified by our proprietary Groq-AI engine."
        />
        <FeatureCard 
          icon={<ShieldCheck className="text-primary w-10 h-10" />}
          title="Rapid Response"
          desc="Direct GPS-tagged alerts routed to the nearest Forest Range Officer for immediate intervention."
        />
      </section>

      <footer className="py-12 border-t border-white/10 glass-panel rounded-none text-center text-white/40 text-xs font-bold uppercase tracking-widest">
        SOFTWARE-ONLY, FREE-API SOLUTION | Powered by Groq + NASA FIRMS + Open-Meteo + Firebase
      </footer>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="glass-panel p-6 rounded-2xl border-white/5 flex flex-col items-center justify-center scan-line group hover:-translate-y-1 transition-all duration-300">
      <span className="text-3xl font-bold text-white mb-1 group-hover:text-primary transition-colors">{value.toLocaleString()}+</span>
      <span className="text-[10px] text-white/50 font-bold uppercase tracking-tighter text-center">{label}</span>
    </div>
  );
}

function FeatureCard({ icon, title, desc }: { icon: React.ReactNode; title: string; desc: string }) {
  return (
    <div className="glass-panel p-10 rounded-3xl border-white/5 hover:border-primary/20 transition-all duration-500 group">
      <div className="mb-6 transform group-hover:scale-110 transition-transform">{icon}</div>
      <h3 className="text-2xl font-headline font-bold text-white mb-4 group-hover:text-primary transition-colors">{title}</h3>
      <p className="text-white/60 leading-relaxed">{desc}</p>
    </div>
  );
}