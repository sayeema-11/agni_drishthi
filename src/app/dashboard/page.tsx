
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
      threshold: 0.4,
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
    <div className="h-screen flex flex-col bg-[#0a0f0a] font-body selection:bg-primary/30 overflow-hidden">
      <Navbar />

      {/* Main Tactical Container */}
      <div className="flex-1 relative mt-16 overflow-hidden">
        {/* FULLSCREEN BACKGROUND MAP */}
        <div className="absolute inset-0 z-0">
          <MapClient 
            zones={zones} 
            hotspots={hotspots} 
            complaints={complaints} 
            onZoneSelect={handleZoneSelect}
            selectedZoneCenter={selectedZone ? [selectedZone.lat, selectedZone.lng] : null}
          />
        </div>

        {/* TOP TACTICAL HUD - Separate Area Above */}
        <div className="absolute top-6 left-6 right-6 z-40">
          <div className="liquid-glass border-white/10 h-16 rounded-full px-8 flex items-center justify-between shadow-2xl backdrop-blur-2xl">
            <div className="flex items-center gap-6">
              <span className="flex items-center gap-2 text-primary font-bold text-[10px] uppercase tracking-[0.3em]">
                <span className="w-2 h-2 rounded-full bg-primary animate-pulse" /> Live Tactical Feed
              </span>
              <div className="h-6 w-px bg-white/10" />
              <span className="text-white/60 text-[10px] font-bold uppercase tracking-widest flex items-center gap-2">
                <Clock className="w-3 h-3 text-primary" /> {currentTime}
              </span>
            </div>

            <div className="flex-1 max-w-xl mx-12">
              <div className="relative group">
                <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30 group-focus-within:text-primary transition-colors" />
                <Input 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search 100+ Indian Forests & Protected Zones..." 
                  className="bg-white/5 border-white/10 rounded-full pl-14 h-11 text-xs focus:ring-primary/40 focus:border-primary/40 transition-all w-full backdrop-blur-md"
                />
                {searchQuery && (
                  <div className="absolute top-full left-0 right-0 mt-3 bg-[#0a0f0a]/95 backdrop-blur-3xl border border-white/10 rounded-[2rem] overflow-hidden shadow-2xl z-50">
                    <ScrollArea className="max-h-80">
                      {filteredZones.length > 0 ? filteredZones.map((z: any) => (
                        <div 
                          key={z.id} 
                          className="p-4 hover:bg-white/5 cursor-pointer border-b border-white/5 last:border-0 transition-colors"
                          onClick={() => handleZoneSelect(z)}
                        >
                          <p className="text-white text-sm font-bold">{z.name}</p>
                          <p className="text-[10px] text-white/40 uppercase tracking-widest">{z.state} • {z.type}</p>
                        </div>
                      )) : (
                        <div className="p-6 text-center text-white/20 text-[11px] uppercase font-bold tracking-[0.2em]">Zero Results in Grid</div>
                      )}
                    </ScrollArea>
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center gap-4">
              <Badge variant="outline" className="border-primary/20 text-primary bg-primary/5 text-[10px] uppercase tracking-widest font-bold px-4 py-1.5 rounded-full">NASA MODIS Active</Badge>
              <Badge variant="outline" className="border-accent/20 text-accent bg-accent/5 text-[10px] uppercase tracking-widest font-bold px-4 py-1.5 rounded-full">Open-Meteo Sync</Badge>
            </div>
          </div>
        </div>

        {/* LEFT PANEL: LIVE GRID ALERTS */}
        <aside className="absolute top-28 left-6 bottom-6 w-80 z-40 flex flex-col pointer-events-none">
          <div className="flex-1 liquid-glass border-white/10 rounded-[3rem] p-6 backdrop-blur-xl pointer-events-auto flex flex-col shadow-2xl overflow-hidden">
            <Tabs defaultValue="alerts" className="w-full flex-1 flex flex-col">
              <TabsList className="w-full grid grid-cols-2 bg-white/5 p-1.5 rounded-2xl mb-6 border border-white/5">
                <TabsTrigger value="alerts" className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-white text-[10px] uppercase font-bold tracking-widest transition-all">Alerts</TabsTrigger>
                <TabsTrigger value="zones" className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-white text-[10px] uppercase font-bold tracking-widest transition-all">Zones</TabsTrigger>
              </TabsList>

              <TabsContent value="alerts" className="flex-1 overflow-hidden mt-0">
                <ScrollArea className="h-full pr-4">
                  <div className="space-y-4">
                    {complaints.map((c: any) => (
                      <div 
                        key={c.id} 
                        className={`bg-white/5 p-5 rounded-[2rem] border-l-4 transition-all hover:bg-white/10 cursor-pointer scan-line group relative border-white/5 ${c.status === 'resolved' ? 'border-l-green-500 opacity-60' : 'border-l-destructive shadow-[0_0_20px_rgba(255,0,0,0.15)]'}`}
                      >
                        <div className="flex justify-between items-start mb-3">
                          <Badge className="text-[9px] font-bold uppercase py-0.5 px-2 bg-white/10 border-none rounded-full">{c.source}</Badge>
                          <span className={`text-[9px] font-bold uppercase tracking-widest ${c.status === 'resolved' ? 'text-green-400' : 'text-primary'}`}>{c.status}</span>
                        </div>
                        <h3 className="text-xs font-bold text-white mb-3 line-clamp-2 leading-tight uppercase tracking-tight">{c.description}</h3>
                        <div className="flex items-center gap-2 mt-4 opacity-0 group-hover:opacity-100 transition-opacity">
                          {c.status === 'pending' && (
                            <Button size="sm" className="h-8 text-[9px] flex-1 bg-primary/20 border border-primary/40 text-primary font-bold hover:bg-primary hover:text-white rounded-xl" onClick={() => handleAction(c.id, 'dispatched')}>Dispatch</Button>
                          )}
                          <Button size="sm" variant="outline" className="h-8 text-[9px] flex-1 font-bold border-white/10 hover:bg-green-500 hover:text-white rounded-xl" onClick={() => handleAction(c.id, 'resolved')}>Resolve</Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </TabsContent>

              <TabsContent value="zones" className="flex-1 overflow-hidden mt-0">
                <ScrollArea className="h-full pr-4">
                  <div className="space-y-3">
                    {zones.map((z: any) => (
                      <div 
                        key={z.id} 
                        className={`p-5 rounded-[2rem] border-2 transition-all cursor-pointer group backdrop-blur-md ${selectedZone?.id === z.id ? 'border-primary bg-primary/10 shadow-[0_0_30px_rgba(255,92,26,0.2)]' : 'border-white/5 bg-white/5 hover:bg-white/10'}`} 
                        onClick={() => handleZoneSelect(z)}
                      >
                        <h3 className="text-sm font-bold text-white group-hover:text-primary transition-colors leading-tight">{z.name}</h3>
                        <p className="text-[10px] text-white/40 font-bold uppercase tracking-widest mt-1">{z.state} • {z.type}</p>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </TabsContent>
            </Tabs>
          </div>
        </aside>

        {/* RIGHT PANEL: TACTICAL INTELLIGENCE OVERLAY */}
        <aside className="absolute top-28 right-6 bottom-6 w-[450px] z-40 flex flex-col pointer-events-none">
          <div className="flex-1 liquid-glass border-white/10 rounded-[3.5rem] p-8 backdrop-blur-2xl pointer-events-auto flex flex-col shadow-[0_0_100px_rgba(0,0,0,0.5)] overflow-hidden">
            {selectedZone ? (
              <div className="flex flex-col h-full space-y-8">
                <header>
                  <div className="flex items-center justify-between mb-6">
                    <Badge className="bg-primary/20 text-primary border-none text-[10px] px-4 py-1.5 font-bold uppercase tracking-[0.3em] rounded-full">TACTICAL COMMAND PROFILE</Badge>
                    <Button variant="ghost" size="icon" className="text-white/40 hover:text-white hover:bg-white/5 rounded-full" onClick={() => setSelectedZone(null)}><X className="w-5 h-5" /></Button>
                  </div>
                  <h2 className="text-5xl font-headline font-bold text-white tracking-tighter leading-none">{selectedZone.name}</h2>
                  <div className="flex items-center gap-4 text-white/40 text-xs mt-4 font-bold uppercase tracking-widest">
                    <MapPin className="w-4 h-4 text-primary" /> {selectedZone.lat.toFixed(4)}, {selectedZone.lng.toFixed(4)}
                  </div>
                </header>

                {zoneData ? (
                  <ScrollArea className="flex-1 -mx-4 px-4">
                    <div className="space-y-8 pb-8">
                      {/* Real-time Metrics Grid */}
                      <div className="grid grid-cols-2 gap-4">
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

                      <Button 
                        className="w-full bg-primary h-20 rounded-full font-bold shadow-[0_0_50px_rgba(255,92,26,0.5)] gap-4 group active:scale-95 transition-all text-xl"
                        onClick={generateAIAlert}
                        disabled={loadingAnalysis}
                      >
                        {loadingAnalysis ? <Loader2 className="w-7 h-7 animate-spin" /> : <Shield className="w-7 h-7 group-hover:animate-pulse" />}
                        Compute Intelligence Risk
                      </Button>

                      {analysis && (
                        <div className="bg-white/5 p-8 rounded-[3rem] border border-primary/30 space-y-8 animate-in zoom-in-95 duration-700 shadow-[inset_0_0_80px_rgba(255,92,26,0.05)]">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-bold uppercase tracking-[0.4em] text-primary">Gemini Tactical Inference</span>
                            <Badge className={`${analysis.risk_score > 70 ? 'bg-destructive shadow-[0_0_25px_rgba(255,0,0,0.6)]' : 'bg-accent'} text-white font-bold py-1.5 px-5 text-[10px] uppercase rounded-full`}>{analysis.risk_level}</Badge>
                          </div>

                          <div className="space-y-8">
                            <div className="space-y-3">
                              <p className="text-[10px] font-bold uppercase text-white/30 tracking-[0.3em]">Risk Profile factors</p>
                              <p className="text-lg text-white/90 leading-relaxed font-medium italic border-l-3 border-primary/50 pl-6 py-2">
                                {analysis.primary_factors}
                              </p>
                            </div>

                            <div className="grid grid-cols-2 gap-5">
                              <div className="bg-white/5 p-5 rounded-[2rem] border border-white/5">
                                <p className="text-[10px] font-bold text-white/30 uppercase tracking-widest mb-2">Spread Bearing</p>
                                <p className="text-2xl font-bold text-white flex items-center gap-4">
                                  <Navigation className="w-6 h-6 text-primary" style={{ transform: `rotate(${zoneData.weather.wind_direction}deg)` }} />
                                  {analysis.spread_direction}
                                </p>
                              </div>
                              <div className="bg-white/5 p-5 rounded-[2rem] border border-white/5">
                                <p className="text-[10px] font-bold text-white/30 uppercase tracking-widest mb-2">Impact Radius</p>
                                <p className="text-2xl font-bold text-white tracking-tight">{analysis.spread_radius_km} km</p>
                              </div>
                            </div>

                            <div className="space-y-5 pt-6 border-t border-white/10">
                              <p className="text-[10px] font-bold uppercase text-white/30 tracking-[0.4em]">Broadcast Alerts (TRILINGUAL)</p>
                              <AlertBox label="हिन्दी (Hindi)" content={analysis.alert_hindi} />
                              <AlertBox label="ಕನ್ನಡ (Kannada)" content={analysis.alert_kannada} />
                            </div>

                            <div className="space-y-5">
                              <p className="text-[10px] font-bold uppercase text-white/30 tracking-widest">Ranger Tactical Protocol</p>
                              <ul className="space-y-4">
                                {analysis.action_plan.map((a: string, i: number) => (
                                  <li key={i} className="flex gap-5 text-base text-white/80 group/item items-start">
                                    <span className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold shrink-0 text-xs border border-primary/30 group-hover/item:bg-primary group-hover/item:text-white transition-all shadow-lg">{i+1}</span>
                                    <span className="leading-snug pt-1">{a}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            <div className="pt-8 border-t border-white/10 flex gap-4">
                              <Button 
                                variant="outline" 
                                className="flex-1 h-14 text-[11px] font-bold gap-4 rounded-full border-white/10 hover:bg-primary hover:text-white transition-all backdrop-blur-md"
                                onClick={() => shareWhatsApp(`${analysis.alert_english}\n\n${analysis.alert_hindi}\n\n${analysis.alert_kannada}`)}
                              >
                                <Share2 className="w-5 h-5" /> Share Tactical Grid
                              </Button>
                              <Button 
                                variant="outline" 
                                size="icon" 
                                className="h-14 w-14 rounded-full border-white/10 backdrop-blur-md"
                                onClick={() => {
                                  navigator.clipboard.writeText(analysis.alert_english);
                                  toast({ title: "Grid Copied", description: "Alert template synced to clipboard." });
                                }}
                              >
                                <ExternalLink className="w-5 h-5" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Operational Timeline */}
                      <div className="space-y-5 pt-6">
                        <p className="text-[11px] font-bold uppercase tracking-[0.5em] text-white/20">Telemetry Lock Timeline</p>
                        <div className="relative pl-8 space-y-8 before:absolute before:left-3 before:top-2 before:bottom-2 before:w-px before:bg-white/10">
                          <TimelineItem label="Satellite Grid Locked" time="T-0:00" active />
                          <TimelineItem label="Weather Synthesis Complete" time="T-0:03" />
                          <TimelineItem label="Inference Engine Ready" time="T-0:06" />
                        </div>
                      </div>
                    </div>
                  </ScrollArea>
                ) : (
                  <div className="flex flex-col items-center justify-center flex-1 space-y-10 animate-pulse">
                    <div className="relative">
                      <div className="w-32 h-32 rounded-full border-2 border-primary/20 border-t-primary animate-spin" />
                      <Radio className="w-14 h-14 text-primary absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                    </div>
                    <div className="text-center space-y-4">
                      <p className="text-white text-2xl font-headline font-bold tracking-tight">Syncing Tactical Grid</p>
                      <p className="text-white/20 text-[11px] uppercase font-bold tracking-[0.6em]">NASA MODIS + OPEN-METEO</p>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center p-12">
                <div className="w-52 h-52 rounded-full liquid-glass flex items-center justify-center mb-12 group overflow-hidden relative border-white/10 shadow-[0_0_80px_rgba(255,92,26,0.1)]">
                  <div className="absolute inset-0 bg-primary/5 group-hover:scale-150 transition-transform duration-1000" />
                  <MapIcon className="w-20 h-20 text-white/10 group-hover:text-primary group-hover:scale-110 transition-all duration-700" />
                </div>
                <h3 className="text-5xl font-headline font-bold text-white mb-6 tracking-tighter uppercase leading-none">Intelligence Hub Offline</h3>
                <p className="text-white/40 text-base leading-relaxed max-w-[320px] font-medium italic">Select a protected forest zone or active thermal hotspot on the primary battle-map to begin intelligence interdiction</p>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

function MetricCard({ icon, label, value, subLabel, highlight }: { icon: any, label: string, value: string | number, subLabel?: string, highlight?: boolean }) {
  return (
    <div className={`liquid-glass p-6 rounded-[2.5rem] border-white/5 transition-all hover:border-primary/40 group relative overflow-hidden backdrop-blur-md ${highlight ? 'border-primary/50 bg-primary/10' : 'bg-white/5'}`}>
      <div className="flex items-center gap-4 text-white/30 mb-4 group-hover:text-primary transition-colors">
        <div className="p-2 bg-white/5 rounded-xl">{icon}</div>
        <span className="text-[10px] font-bold uppercase tracking-[0.2em]">{label}</span>
      </div>
      <div className="space-y-1">
        <span className={`text-4xl font-headline font-bold ${highlight ? 'text-primary drop-shadow-[0_0_20px_rgba(255,92,26,0.4)]' : 'text-white'}`}>{value}</span>
        {subLabel && <p className="text-[10px] text-white/40 font-bold uppercase tracking-widest">{subLabel}</p>}
      </div>
    </div>
  );
}

function AlertBox({ label, content }: { label: string, content: string }) {
  return (
    <div className="bg-white/5 p-6 rounded-[2rem] border border-white/10 space-y-2 backdrop-blur-md">
      <p className="text-[10px] font-bold text-primary uppercase tracking-[0.3em]">{label}</p>
      <p className="text-base text-white/90 leading-snug">{content}</p>
    </div>
  );
}

function TimelineItem({ label, time, active }: { label: string, time: string, active?: boolean }) {
  return (
    <div className="relative">
      <div className={`absolute -left-[31px] top-2 w-3.5 h-3.5 rounded-full border-3 border-[#0a0f0a] ${active ? 'bg-primary shadow-[0_0_20px_rgba(255,92,26,1)]' : 'bg-white/20'}`} />
      <div className="flex justify-between items-start">
        <p className={`text-sm font-bold uppercase tracking-tight ${active ? 'text-white' : 'text-white/30'}`}>{label}</p>
        <span className="text-[10px] text-white/30 font-bold uppercase">{time}</span>
      </div>
    </div>
  );
}
