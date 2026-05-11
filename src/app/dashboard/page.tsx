
"use client";

import { useEffect, useState, useMemo } from 'react';
import dynamic from 'next/dynamic';
import { collection, query, orderBy, doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { Navbar } from '@/components/navbar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Flame, Wind, Droplets, Thermometer, Radio, AlertTriangle, 
  ChevronRight, Share2, Loader2, Map as MapIcon, Shield, 
  CheckCircle2, AlertOctagon, Navigation, Info, Clock, ExternalLink
} from 'lucide-react';
import { rangerFireRiskAnalysis } from '@/ai/flows/ranger-fire-risk-analysis';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { useToast } from '@/hooks/use-toast';

const MapClient = dynamic(() => import('@/components/dashboard/map-client'), { 
  ssr: false,
  loading: () => <div className="w-full h-full bg-[#0a0f0a] flex items-center justify-center"><Loader2 className="w-10 h-10 text-primary animate-spin" /></div>
});

export default function Dashboard() {
  const { toast } = useToast();
  const firestore = useFirestore();
  
  const zonesQuery = useMemoFirebase(() => collection(firestore, 'zones'), [firestore]);
  const { data: zones } = useCollection(zonesQuery);

  const complaintsQuery = useMemoFirebase(() => 
    query(collection(firestore, 'complaints'), orderBy('created_at', 'desc')), 
  [firestore]);
  const { data: complaints } = useCollection(complaintsQuery);

  const [hotspots, setHotspots] = useState<any[]>([]);
  const [selectedZone, setSelectedZone] = useState<any>(null);
  const [zoneData, setZoneData] = useState<any>(null);
  const [analysis, setAnalysis] = useState<any>(null);
  const [loadingAnalysis, setLoadingAnalysis] = useState(false);
  const [currentTime, setCurrentTime] = useState("");

  useEffect(() => {
    setCurrentTime(new Date().toLocaleTimeString());
    const timer = setInterval(() => setCurrentTime(new Date().toLocaleTimeString()), 1000);
    
    fetch('/api/firms-hotspots')
      .then(res => res.json())
      .then(data => setHotspots(data.slice(0, 200)));

    return () => clearInterval(timer);
  }, []);

  const handleZoneSelect = async (zone: any) => {
    setSelectedZone(zone);
    setAnalysis(null);
    setZoneData(null);
    
    try {
      const res = await fetch(`/api/zones/${zone.id}/data`);
      const data = await res.json();
      setZoneData(data);
    } catch (e) {
      console.error(e);
    }
  };

  const generateAIAlert = async () => {
    if (!zoneData) return;
    setLoadingAnalysis(true);
    try {
      const result = await rangerFireRiskAnalysis({
        name: zoneData.zone.name,
        state: zoneData.zone.state,
        temp: zoneData.weather.temp,
        humidity: zoneData.weather.humidity,
        wind: zoneData.weather.wind,
        direction: "North-West", 
        hotspots: zoneData.nearby_hotspots,
        month: zoneData.current_month
      });
      setAnalysis(result);
    } catch (e) {
      toast({ variant: "destructive", title: "AI Error", description: "Failed to process tactical analysis." });
    } finally {
      setLoadingAnalysis(false);
    }
  };

  const handleAction = (complaintId: string, status: string) => {
    updateDoc(doc(firestore, 'complaints', complaintId), {
      status,
      updated_at: serverTimestamp()
    });
    toast({ title: "Status Updated", description: `Report marked as ${status}.` });
  };

  const shareWhatsApp = (msg: string) => {
    const url = `https://wa.me/?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="h-screen flex flex-col pt-16 bg-[#0a0f0a] font-body">
      <Navbar />

      {/* Tactical Top Bar */}
      <div className="h-14 glass-panel border-x-0 border-t-0 flex items-center justify-between px-6 z-40">
        <div className="flex items-center gap-6">
          <span className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-widest">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" /> Live Tactical Feed
          </span>
          <div className="h-4 w-px bg-white/10" />
          <span className="text-white/40 text-[10px] font-bold uppercase tracking-widest flex items-center gap-2">
            <Clock className="w-3 h-3" /> {currentTime}
          </span>
        </div>
        <div className="flex items-center gap-4">
          <Badge variant="outline" className="border-primary/20 text-primary">NASA FIRMS Active</Badge>
          <Badge variant="outline" className="border-accent/20 text-accent">Open-Meteo Synced</Badge>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* LEFT: ALERTS & ZONES */}
        <aside className="w-80 glass-panel border-l-0 border-y-0 p-4 overflow-hidden flex flex-col">
          <Tabs defaultValue="alerts" className="w-full flex-1 flex flex-col">
            <TabsList className="w-full grid grid-cols-2 bg-white/5 p-1 rounded-xl mb-6">
              <TabsTrigger value="alerts" className="rounded-lg data-[state=active]:bg-primary">Alerts</TabsTrigger>
              <TabsTrigger value="zones" className="rounded-lg data-[state=active]:bg-primary">Zones</TabsTrigger>
            </TabsList>

            <TabsContent value="alerts" className="flex-1 overflow-hidden">
              <ScrollArea className="h-full pr-3">
                <div className="space-y-3">
                  {complaints.map((c: any) => (
                    <div 
                      key={c.id} 
                      className={`glass-panel p-4 border-l-4 transition-all hover:bg-white/5 cursor-pointer ${c.status === 'resolved' ? 'border-l-green-500 opacity-60' : 'border-l-destructive'}`}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <Badge className="text-[9px] font-bold uppercase py-0 px-1 bg-white/10">{c.source}</Badge>
                        <span className="text-[9px] text-white/40">{c.status}</span>
                      </div>
                      <h3 className="text-sm font-bold text-white mb-1 line-clamp-2">{c.description}</h3>
                      <div className="flex items-center gap-2 mt-3">
                        {c.status === 'pending' && (
                          <Button size="sm" variant="outline" className="h-7 text-[9px] flex-1 bg-primary/20 border-primary/40" onClick={() => handleAction(c.id, 'dispatched')}>Dispatch</Button>
                        )}
                        <Button size="sm" variant="outline" className="h-7 text-[9px] flex-1" onClick={() => handleAction(c.id, 'resolved')}>Resolve</Button>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="zones" className="flex-1 overflow-hidden">
              <ScrollArea className="h-full pr-3">
                <div className="space-y-2">
                  {zones.map((z: any) => (
                    <div 
                      key={z.id} 
                      className={`p-4 rounded-2xl border-2 transition-all cursor-pointer ${selectedZone?.id === z.id ? 'border-primary bg-primary/5' : 'border-white/5 hover:bg-white/5'}`} 
                      onClick={() => handleZoneSelect(z)}
                    >
                      <h3 className="text-sm font-bold text-white">{z.name}</h3>
                      <p className="text-[10px] text-white/40 font-bold uppercase">{z.state}</p>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </TabsContent>
          </Tabs>
        </aside>

        {/* CENTER: MAP */}
        <main className="flex-1 relative">
          <MapClient 
            zones={zones} 
            hotspots={hotspots} 
            complaints={complaints} 
            onZoneSelect={handleZoneSelect}
            selectedZoneCenter={selectedZone ? [selectedZone.lat, selectedZone.lng] : null}
          />
        </main>

        {/* RIGHT: TACTICAL INTEL */}
        <aside className="w-96 glass-panel border-r-0 border-y-0 p-6 overflow-hidden flex flex-col scan-line">
          {selectedZone ? (
            <div className="flex flex-col h-full space-y-6">
              <header>
                <div className="flex items-center justify-between mb-4">
                  <Badge className="bg-primary/20 text-primary border-none text-[10px] px-3 py-1">COMMAND PROFILE</Badge>
                  <Button variant="ghost" size="icon" className="text-white/40" onClick={() => setSelectedZone(null)}><X className="w-4 h-4" /></Button>
                </div>
                <h2 className="text-4xl font-headline font-bold text-white leading-tight">{selectedZone.name}</h2>
                <div className="flex items-center gap-2 text-white/40 text-sm mt-1">
                  <Navigation className="w-3 h-3" /> {selectedZone.lat.toFixed(4)}, {selectedZone.lng.toFixed(4)}
                </div>
              </header>

              {zoneData ? (
                <ScrollArea className="flex-1 -mx-2 px-2">
                  <div className="space-y-6 pb-6">
                    {/* Metrics Grid */}
                    <div className="grid grid-cols-2 gap-3">
                      <MetricCard icon={<Thermometer />} label="Temp" value={`${zoneData.weather.temp}°C`} />
                      <MetricCard icon={<Droplets />} label="Humidity" value={`${zoneData.weather.humidity}%`} />
                      <MetricCard icon={<Wind />} label="Wind" value={`${zoneData.weather.wind} km/h`} />
                      <MetricCard icon={<AlertTriangle />} label="Hotspots" value={zoneData.nearby_hotspots} highlight={zoneData.nearby_hotspots > 0} />
                    </div>

                    {/* AI Triggers */}
                    <Button 
                      className="w-full bg-primary h-14 rounded-2xl font-bold shadow-[0_0_20px_rgba(255,92,26,0.3)] gap-2 group"
                      onClick={generateAIAlert}
                      disabled={loadingAnalysis}
                    >
                      {loadingAnalysis ? <Loader2 className="w-5 h-5 animate-spin" /> : <Shield className="w-5 h-5 group-hover:animate-pulse" />}
                      Generate Risk Assessment
                    </Button>

                    {/* AI Analysis Panel */}
                    {analysis && (
                      <div className="liquid-glass p-6 rounded-[2rem] border-primary/20 space-y-6 animate-in zoom-in-95">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold uppercase tracking-widest text-primary">Groq AI Inference</span>
                          <Badge className={`${analysis.risk_score > 70 ? 'bg-destructive' : 'bg-accent'} text-white font-bold`}>{analysis.risk_level}</Badge>
                        </div>

                        <div className="space-y-4">
                          <div className="space-y-1">
                            <p className="text-[10px] font-bold uppercase text-white/40 tracking-widest">Primary Factors</p>
                            <p className="text-sm text-white/90 leading-relaxed font-medium italic border-l-2 border-primary/40 pl-4">
                              {analysis.primary_factors}
                            </p>
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div className="bg-white/5 p-3 rounded-xl">
                              <p className="text-[8px] font-bold text-white/40 uppercase">Spread Direction</p>
                              <p className="text-lg font-bold text-white flex items-center gap-2">
                                <Navigation className="w-4 h-4 text-primary" style={{ transform: `rotate(${Math.floor(Math.random() * 360)}deg)` }} />
                                {analysis.spread_direction}
                              </p>
                            </div>
                            <div className="bg-white/5 p-3 rounded-xl">
                              <p className="text-[8px] font-bold text-white/40 uppercase">Radius Estimate</p>
                              <p className="text-lg font-bold text-white">{analysis.spread_radius_km} km</p>
                            </div>
                          </div>

                          <div className="space-y-3">
                            <p className="text-[10px] font-bold uppercase text-white/40 tracking-widest">Tactical Action Plan</p>
                            <ul className="space-y-2">
                              {analysis.action_plan.map((a: string, i: number) => (
                                <li key={i} className="flex gap-3 text-xs text-white/70">
                                  <span className="w-5 h-5 rounded-lg bg-primary/20 flex items-center justify-center text-primary font-bold shrink-0">{i+1}</span>
                                  <span>{a}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="pt-4 border-t border-white/10 flex gap-2">
                            <Button 
                              variant="outline" 
                              className="flex-1 h-10 text-[10px] font-bold gap-2"
                              onClick={() => shareWhatsApp(`${analysis.alert_english}\n\n${analysis.alert_hindi}`)}
                            >
                              <Share2 className="w-3 h-3" /> WhatsApp Alert
                            </Button>
                            <Button 
                              variant="outline" 
                              size="icon" 
                              className="h-10 w-10"
                              onClick={() => {
                                navigator.clipboard.writeText(analysis.alert_english);
                                toast({ title: "Copied", description: "Alert copied to clipboard." });
                              }}
                            >
                              <ExternalLink className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Status Timeline */}
                    <div className="space-y-4">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-white/40">Zone Status Timeline</p>
                      <div className="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-px before:bg-white/10">
                        <TimelineItem label="System Online" time="08:00 AM" active />
                        <TimelineItem label="Hotspot Detected" time="09:12 AM" />
                        <TimelineItem label="AI Analysis Completed" time="09:15 AM" />
                      </div>
                    </div>
                  </div>
                </ScrollArea>
              ) : (
                <div className="flex flex-col items-center justify-center flex-1 space-y-6">
                  <div className="relative">
                    <div className="w-20 h-20 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
                    <Radio className="w-8 h-8 text-primary absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" />
                  </div>
                  <div className="text-center">
                    <p className="text-white font-bold tracking-tight">Syncing Intelligence</p>
                    <p className="text-white/20 text-[10px] uppercase font-bold tracking-widest mt-2">NASA + Open-Meteo Ingestion</p>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center p-8">
              <div className="w-32 h-32 rounded-full glass-panel flex items-center justify-center mb-8 group overflow-hidden">
                <div className="absolute inset-0 bg-primary/10 group-hover:animate-ping opacity-0 group-hover:opacity-100 transition-all" />
                <MapIcon className="w-12 h-12 text-white/10 group-hover:text-primary transition-colors" />
              </div>
              <h3 className="text-2xl font-headline font-bold text-white mb-3">Tactical Grid Idle</h3>
              <p className="text-white/30 text-sm leading-relaxed max-w-[240px]">Select a protected forest zone or active hotspot on the map to begin risk interdiction</p>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

function MetricCard({ icon, label, value, highlight }: { icon: any, label: string, value: string | number, highlight?: boolean }) {
  return (
    <div className={`glass-panel p-4 rounded-2xl border-white/5 transition-all hover:border-primary/20 group ${highlight ? 'border-primary/40 bg-primary/5' : ''}`}>
      <div className="flex items-center gap-2 text-white/30 mb-2 group-hover:text-primary transition-colors">
        {icon}
        <span className="text-[10px] font-bold uppercase tracking-widest">{label}</span>
      </div>
      <span className={`text-2xl font-bold ${highlight ? 'text-primary' : 'text-white'}`}>{value}</span>
    </div>
  );
}

function TimelineItem({ label, time, active }: { label: string, time: string, active?: boolean }) {
  return (
    <div className="relative">
      <div className={`absolute -left-[21px] top-1.5 w-2 h-2 rounded-full border-2 border-[#0a0f0a] ${active ? 'bg-primary shadow-[0_0_8px_rgba(255,92,26,0.6)]' : 'bg-white/20'}`} />
      <div className="flex justify-between items-start">
        <p className={`text-xs font-bold ${active ? 'text-white' : 'text-white/40'}`}>{label}</p>
        <span className="text-[9px] text-white/20 font-bold">{time}</span>
      </div>
    </div>
  );
}

function X({ className }: { className: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
  );
}
