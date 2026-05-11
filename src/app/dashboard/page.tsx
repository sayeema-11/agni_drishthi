
"use client";

import { useEffect, useState, useMemo } from 'react';
import dynamic from 'next/dynamic';
import { collection, query, orderBy, doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { Navbar } from '@/components/navbar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from '@/components/ui/input';
import { 
  Flame, Wind, Droplets, Thermometer, Radio, AlertTriangle, 
  ChevronRight, Share2, Loader2, Map as MapIcon, Shield, 
  CheckCircle2, AlertOctagon, Navigation, Info, Clock, ExternalLink, X, MapPin, Search
} from 'lucide-react';
import { rangerFireRiskAnalysis } from '@/ai/flows/ranger-fire-risk-analysis';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import Fuse from 'fuse.js';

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
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    setCurrentTime(new Date().toLocaleTimeString());
    const timer = setInterval(() => setCurrentTime(new Date().toLocaleTimeString()), 1000);
    
    fetch('/api/firms-hotspots')
      .then(res => res.json())
      .then(data => setHotspots(data));

    return () => clearInterval(timer);
  }, []);

  const fuse = useMemo(() => {
    return new Fuse(zones, {
      keys: ['name', 'state', 'type'],
      threshold: 0.4, // Typos tolerance
    });
  }, [zones]);

  const filteredZones = useMemo(() => {
    if (!searchQuery) return zones;
    return fuse.search(searchQuery).map(result => result.item);
  }, [searchQuery, zones, fuse]);

  const handleZoneSelect = async (zone: any) => {
    setSelectedZone(zone);
    setAnalysis(null);
    setZoneData(null);
    setSearchQuery("");
    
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
        direction: `${zoneData.weather.wind_direction}°`, 
        hotspots: zoneData.nearby_hotspots,
        month: zoneData.current_month
      });
      setAnalysis(result);
    } catch (e) {
      toast({ variant: "destructive", title: "AI Error", description: "Tactical inference engine timed out." });
    } finally {
      setLoadingAnalysis(false);
    }
  };

  const handleAction = (complaintId: string, status: string) => {
    updateDoc(doc(firestore, 'complaints', complaintId), {
      status,
      updated_at: serverTimestamp()
    });
    toast({ title: "Grid Update", description: `Report status: ${status.toUpperCase()}` });
  };

  const shareWhatsApp = (msg: string) => {
    const url = `https://wa.me/?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="h-screen flex flex-col pt-16 bg-[#0a0f0a] font-body selection:bg-primary/30">
      <Navbar />

      {/* Tactical HUD Top Bar */}
      <div className="h-14 glass-panel border-x-0 border-t-0 flex items-center justify-between px-6 z-40 relative">
        <div className="flex items-center gap-6">
          <span className="flex items-center gap-2 text-primary font-bold text-[10px] uppercase tracking-[0.3em]">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" /> Live Tactical Feed
          </span>
          <div className="h-4 w-px bg-white/10" />
          <span className="text-white/40 text-[10px] font-bold uppercase tracking-widest flex items-center gap-2">
            <Clock className="w-3 h-3" /> {currentTime}
          </span>
        </div>
        <div className="flex-1 max-w-md px-8">
           <div className="relative group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20 group-focus-within:text-primary transition-colors" />
              <Input 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Forest or National Park (Typo tolerant)..." 
                className="bg-white/5 border-white/10 rounded-full pl-12 h-9 text-xs focus:ring-primary focus:border-primary transition-all w-full"
              />
              {searchQuery && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-[#0a0f0a]/95 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden shadow-2xl z-50">
                  <ScrollArea className="max-h-60">
                    {filteredZones.length > 0 ? filteredZones.map((z: any) => (
                      <div 
                        key={z.id} 
                        className="p-3 hover:bg-white/5 cursor-pointer border-b border-white/5 last:border-0"
                        onClick={() => handleZoneSelect(z)}
                      >
                        <p className="text-white text-xs font-bold">{z.name}</p>
                        <p className="text-[9px] text-white/40 uppercase tracking-widest">{z.state} • {z.type}</p>
                      </div>
                    )) : (
                      <div className="p-4 text-center text-white/20 text-[10px] uppercase font-bold">No forest found</div>
                    )}
                  </ScrollArea>
                </div>
              )}
           </div>
        </div>
        <div className="flex items-center gap-4">
          <Badge variant="outline" className="border-primary/20 text-primary bg-primary/5 text-[9px] uppercase tracking-widest font-bold">NASA MODIS Active</Badge>
          <Badge variant="outline" className="border-accent/20 text-accent bg-accent/5 text-[9px] uppercase tracking-widest font-bold">Open-Meteo Synced</Badge>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* LEFT: LIVE GRID ALERTS */}
        <aside className="w-80 glass-panel border-l-0 border-y-0 p-4 overflow-hidden flex flex-col">
          <Tabs defaultValue="alerts" className="w-full flex-1 flex flex-col">
            <TabsList className="w-full grid grid-cols-2 bg-white/5 p-1 rounded-xl mb-4 border border-white/5">
              <TabsTrigger value="alerts" className="rounded-lg data-[state=active]:bg-primary text-[10px] uppercase font-bold tracking-widest transition-all">Alerts</TabsTrigger>
              <TabsTrigger value="zones" className="rounded-lg data-[state=active]:bg-primary text-[10px] uppercase font-bold tracking-widest transition-all">Zones</TabsTrigger>
            </TabsList>

            <TabsContent value="alerts" className="flex-1 overflow-hidden">
              <ScrollArea className="h-full pr-3">
                <div className="space-y-3">
                  {complaints.map((c: any) => (
                    <div 
                      key={c.id} 
                      className={`glass-panel p-4 border-l-4 transition-all hover:bg-white/5 cursor-pointer scan-line group relative ${c.status === 'resolved' ? 'border-l-green-500 opacity-60' : 'border-l-destructive shadow-[0_0_15px_rgba(255,0,0,0.1)]'}`}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <Badge className="text-[8px] font-bold uppercase py-0 px-1 bg-white/10 border-none">{c.source}</Badge>
                        <span className="text-[8px] text-white/40 font-bold uppercase tracking-tighter">{c.status}</span>
                      </div>
                      <h3 className="text-xs font-bold text-white mb-2 line-clamp-2 leading-tight uppercase tracking-tight">{c.description}</h3>
                      <div className="flex items-center gap-2 mt-4 opacity-0 group-hover:opacity-100 transition-opacity">
                        {c.status === 'pending' && (
                          <Button size="sm" className="h-7 text-[8px] flex-1 bg-primary/20 border border-primary/40 text-primary font-bold hover:bg-primary hover:text-white" onClick={() => handleAction(c.id, 'dispatched')}>Dispatch</Button>
                        )}
                        <Button size="sm" variant="outline" className="h-7 text-[8px] flex-1 font-bold border-white/10 hover:bg-green-500 hover:text-white" onClick={() => handleAction(c.id, 'resolved')}>Resolve</Button>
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
                      className={`p-4 rounded-2xl border-2 transition-all cursor-pointer group ${selectedZone?.id === z.id ? 'border-primary bg-primary/5' : 'border-white/5 hover:bg-white/5'}`} 
                      onClick={() => handleZoneSelect(z)}
                    >
                      <h3 className="text-sm font-bold text-white group-hover:text-primary transition-colors">{z.name}</h3>
                      <p className="text-[9px] text-white/40 font-bold uppercase tracking-widest">{z.state} • {z.type}</p>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </TabsContent>
          </Tabs>
        </aside>

        {/* CENTER: INTERACTIVE BATTLE MAP */}
        <main className="flex-1 relative">
          <MapClient 
            zones={zones} 
            hotspots={hotspots} 
            complaints={complaints} 
            onZoneSelect={handleZoneSelect}
            selectedZoneCenter={selectedZone ? [selectedZone.lat, selectedZone.lng] : null}
          />
        </main>

        {/* RIGHT: TACTICAL INTELLIGENCE OVERLAY */}
        <aside className="w-[420px] glass-panel border-r-0 border-y-0 p-6 overflow-hidden flex flex-col scan-line">
          {selectedZone ? (
            <div className="flex flex-col h-full space-y-6">
              <header>
                <div className="flex items-center justify-between mb-4">
                  <Badge className="bg-primary/20 text-primary border-none text-[9px] px-3 py-1 font-bold uppercase tracking-[0.2em]">COMMAND PROFILE</Badge>
                  <Button variant="ghost" size="icon" className="text-white/40 hover:text-white" onClick={() => setSelectedZone(null)}><X className="w-4 h-4" /></Button>
                </div>
                <h2 className="text-4xl font-headline font-bold text-white tracking-tighter leading-none">{selectedZone.name}</h2>
                <div className="flex items-center gap-3 text-white/40 text-xs mt-3 font-bold uppercase tracking-widest">
                  <MapPin className="w-3 h-3 text-primary" /> {selectedZone.lat.toFixed(4)}, {selectedZone.lng.toFixed(4)}
                </div>
              </header>

              {zoneData ? (
                <ScrollArea className="flex-1 -mx-2 px-2">
                  <div className="space-y-6 pb-6">
                    {/* Real-time Metrics Grid */}
                    <div className="grid grid-cols-2 gap-3">
                      <MetricCard icon={<Thermometer />} label="Surface Temp" value={`${zoneData.weather.temp}°C`} />
                      <MetricCard icon={<Droplets />} label="Rel. Humidity" value={`${zoneData.weather.humidity}%`} />
                      <MetricCard 
                        icon={<Wind />} 
                        label="Wind Speed" 
                        value={`${zoneData.weather.wind} km/h`} 
                        subLabel={`Dir: ${zoneData.weather.wind_direction}°`}
                      />
                      <MetricCard 
                        icon={<AlertTriangle />} 
                        label="Thermal Hotspots" 
                        value={zoneData.nearby_hotspots} 
                        highlight={zoneData.nearby_hotspots > 0} 
                      />
                    </div>

                    {/* AI Risk Engine Control */}
                    <Button 
                      className="w-full bg-primary h-16 rounded-[2rem] font-bold shadow-[0_0_30px_rgba(255,92,26,0.4)] gap-3 group active:scale-95 transition-all text-lg"
                      onClick={generateAIAlert}
                      disabled={loadingAnalysis}
                    >
                      {loadingAnalysis ? <Loader2 className="w-6 h-6 animate-spin" /> : <Shield className="w-6 h-6 group-hover:animate-pulse" />}
                      Compute Intelligence Risk
                    </Button>

                    {/* Trilingual Tactical Analysis */}
                    {analysis && (
                      <div className="liquid-glass p-8 rounded-[3rem] border-primary/30 space-y-8 animate-in zoom-in-95 duration-500 shadow-[inset_0_0_50px_rgba(255,92,26,0.05)]">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold uppercase tracking-[0.4em] text-primary">Gemini 1.5 Inference</span>
                          <Badge className={`${analysis.risk_score > 70 ? 'bg-destructive shadow-[0_0_15px_rgba(255,0,0,0.5)]' : 'bg-accent'} text-white font-bold py-1 px-4 text-[10px] uppercase`}>{analysis.risk_level}</Badge>
                        </div>

                        <div className="space-y-6">
                          <div className="space-y-2">
                            <p className="text-[10px] font-bold uppercase text-white/30 tracking-widest">Primary Risk Factors</p>
                            <p className="text-base text-white/90 leading-relaxed font-medium italic border-l-2 border-primary/40 pl-6 py-1">
                              {analysis.primary_factors}
                            </p>
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
                              <p className="text-[9px] font-bold text-white/30 uppercase tracking-widest mb-1">Spread Bearing</p>
                              <p className="text-xl font-bold text-white flex items-center gap-3">
                                <Navigation className="w-5 h-5 text-primary" style={{ transform: `rotate(${zoneData.weather.wind_direction}deg)` }} />
                                {analysis.spread_direction}
                              </p>
                            </div>
                            <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
                              <p className="text-[9px] font-bold text-white/30 uppercase tracking-widest mb-1">Est. Radius</p>
                              <p className="text-xl font-bold text-white tracking-tight">{analysis.spread_radius_km} km</p>
                            </div>
                          </div>

                          {/* Multi-language Alerts */}
                          <div className="space-y-4 pt-4 border-t border-white/10">
                            <p className="text-[10px] font-bold uppercase text-white/30 tracking-[0.3em]">Broadcast Alerts</p>
                            <AlertBox label="हिन्दी (Hindi)" content={analysis.alert_hindi} />
                            <AlertBox label="ಕನ್ನಡ (Kannada)" content={analysis.alert_kannada} />
                          </div>

                          <div className="space-y-4">
                            <p className="text-[10px] font-bold uppercase text-white/30 tracking-widest">Strategic Action Plan</p>
                            <ul className="space-y-3">
                              {analysis.action_plan.map((a: string, i: number) => (
                                <li key={i} className="flex gap-4 text-sm text-white/70 group/item">
                                  <span className="w-6 h-6 rounded-xl bg-primary/20 flex items-center justify-center text-primary font-bold shrink-0 text-xs border border-primary/20 group-hover/item:bg-primary group-hover/item:text-white transition-all">{i+1}</span>
                                  <span className="leading-snug">{a}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="pt-6 border-t border-white/10 flex gap-3">
                            <Button 
                              variant="outline" 
                              className="flex-1 h-12 text-[10px] font-bold gap-3 rounded-2xl border-white/10 hover:bg-primary hover:text-white transition-all"
                              onClick={() => shareWhatsApp(`${analysis.alert_english}\n\n${analysis.alert_hindi}\n\n${analysis.alert_kannada}`)}
                            >
                              <Share2 className="w-4 h-4" /> WhatsApp Grid
                            </Button>
                            <Button 
                              variant="outline" 
                              size="icon" 
                              className="h-12 w-12 rounded-2xl border-white/10"
                              onClick={() => {
                                navigator.clipboard.writeText(analysis.alert_english);
                                toast({ title: "Grid Copied", description: "Alert template synced to clipboard." });
                              }}
                            >
                              <ExternalLink className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Operational Timeline */}
                    <div className="space-y-4 pt-4">
                      <p className="text-[10px] font-bold uppercase tracking-[0.4em] text-white/20">Operational Grid Status</p>
                      <div className="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-px before:bg-white/10">
                        <TimelineItem label="Satellite Telemetry Lock" time="T-0:00" active />
                        <TimelineItem label="Atmospheric Data Ingested" time="T-0:02" />
                        <TimelineItem label="Inference Engine Complete" time="T-0:05" />
                      </div>
                    </div>
                  </div>
                </ScrollArea>
              ) : (
                <div className="flex flex-col items-center justify-center flex-1 space-y-8 animate-pulse">
                  <div className="relative">
                    <div className="w-24 h-24 rounded-full border-2 border-primary/20 border-t-primary animate-spin" />
                    <Radio className="w-10 h-10 text-primary absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                  </div>
                  <div className="text-center space-y-3">
                    <p className="text-white text-xl font-headline font-bold tracking-tight">Syncing Grid Intel</p>
                    <p className="text-white/20 text-[10px] uppercase font-bold tracking-[0.5em]">MODIS + OPEN-METEO</p>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center p-12">
              <div className="w-40 h-40 rounded-full glass-panel flex items-center justify-center mb-10 group overflow-hidden relative">
                <div className="absolute inset-0 bg-primary/5 group-hover:scale-150 transition-transform duration-1000" />
                <MapIcon className="w-16 h-16 text-white/5 group-hover:text-primary group-hover:scale-110 transition-all duration-500" />
              </div>
              <h3 className="text-4xl font-headline font-bold text-white mb-4 tracking-tighter uppercase">Tactical Grid Idle</h3>
              <p className="text-white/30 text-sm leading-relaxed max-w-[280px] font-medium">Select a protected forest zone or active hotspot on the primary battle-map to begin intelligence interdiction</p>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

function MetricCard({ icon, label, value, subLabel, highlight }: { icon: any, label: string, value: string | number, subLabel?: string, highlight?: boolean }) {
  return (
    <div className={`glass-panel p-5 rounded-[2rem] border-white/5 transition-all hover:border-primary/30 group relative overflow-hidden ${highlight ? 'border-primary/40 bg-primary/5' : ''}`}>
      <div className="flex items-center gap-3 text-white/20 mb-3 group-hover:text-primary transition-colors">
        {icon}
        <span className="text-[10px] font-bold uppercase tracking-widest">{label}</span>
      </div>
      <div className="space-y-1">
        <span className={`text-3xl font-headline font-bold ${highlight ? 'text-primary drop-shadow-[0_0_10px_rgba(255,92,26,0.3)]' : 'text-white'}`}>{value}</span>
        {subLabel && <p className="text-[9px] text-white/40 font-bold uppercase">{subLabel}</p>}
      </div>
    </div>
  );
}

function AlertBox({ label, content }: { label: string, content: string }) {
  return (
    <div className="bg-white/5 p-4 rounded-2xl border border-white/10 space-y-1">
      <p className="text-[9px] font-bold text-primary uppercase tracking-widest">{label}</p>
      <p className="text-sm text-white/80 leading-snug">{content}</p>
    </div>
  );
}

function TimelineItem({ label, time, active }: { label: string, time: string, active?: boolean }) {
  return (
    <div className="relative">
      <div className={`absolute -left-[21px] top-1.5 w-2.5 h-2.5 rounded-full border-2 border-[#0a0f0a] ${active ? 'bg-primary shadow-[0_0_12px_rgba(255,92,26,0.8)]' : 'bg-white/10'}`} />
      <div className="flex justify-between items-start">
        <p className={`text-xs font-bold uppercase tracking-tight ${active ? 'text-white' : 'text-white/20'}`}>{label}</p>
        <span className="text-[9px] text-white/20 font-bold uppercase">{time}</span>
      </div>
    </div>
  );
}
