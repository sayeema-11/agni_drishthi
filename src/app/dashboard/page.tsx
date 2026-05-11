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
  CheckCircle2, AlertOctagon, Navigation, Info, Clock, ExternalLink, X, MapPin, Search, Sparkles
} from 'lucide-react';
import { rangerFireRiskAnalysis } from '@/ai/flows/ranger-fire-risk-analysis';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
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
    setCurrentTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    const timer = setInterval(() => setCurrentTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })), 1000);
    
    fetch('/api/firms-hotspots')
      .then(res => res.json())
      .then(data => setHotspots(data.slice(0, 100)));

    return () => clearInterval(timer);
  }, []);

  const fuse = useMemo(() => {
    return new Fuse(zones, {
      keys: ['name', 'state', 'type'],
      threshold: 0.35,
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

  return (
    <div className="h-screen flex flex-col bg-[#0a0f0a] font-body selection:bg-primary/30 overflow-hidden">
      <Navbar />

      <div className="flex-1 relative mt-14 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <MapClient 
            zones={zones} 
            hotspots={hotspots} 
            complaints={complaints} 
            onZoneSelect={handleZoneSelect}
            selectedZoneCenter={selectedZone ? [selectedZone.lat, selectedZone.lng] : null}
          />
        </div>

        {/* Floating Top HUD - Compact & Transparent */}
        <div className="absolute top-4 left-4 right-4 z-40 flex justify-center">
          <div className="liquid-glass border-white/5 h-12 rounded-full px-6 flex items-center gap-6 shadow-xl backdrop-blur-md bg-black/20 max-w-4xl w-full">
            <div className="flex items-center gap-3 shrink-0">
              <span className="flex items-center gap-2 text-primary font-bold text-[7px] uppercase tracking-[0.2em]">
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" /> Telemetry
              </span>
              <div className="h-3 w-px bg-white/10" />
              <span className="text-white/40 text-[7px] font-bold uppercase tracking-widest flex items-center gap-1.5">
                <Clock className="w-2.5 h-2.5" /> {currentTime}
              </span>
            </div>

            <div className="flex-1 relative group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-3 h-3 text-white/20 group-focus-within:text-primary transition-colors" />
              <Input 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Forest Grid..." 
                className="bg-white/5 border-white/5 rounded-full pl-9 h-8 text-[10px] focus:ring-primary/40 transition-all w-full placeholder:text-white/20"
              />
              {searchQuery && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-[#0a0f0a]/90 backdrop-blur-3xl border border-white/5 rounded-2xl overflow-hidden shadow-2xl z-50">
                  <ScrollArea className="max-h-60">
                    {filteredZones.map((z: any) => (
                      <div key={z.id} className="p-2.5 hover:bg-white/5 cursor-pointer border-b border-white/5 last:border-0" onClick={() => handleZoneSelect(z)}>
                        <p className="text-white text-[10px] font-bold">{z.name}</p>
                        <p className="text-[8px] text-white/30 uppercase tracking-widest">{z.state}</p>
                      </div>
                    ))}
                  </ScrollArea>
                </div>
              )}
            </div>

            <div className="hidden md:flex items-center gap-3 shrink-0">
              <Badge variant="outline" className="border-primary/10 text-primary bg-primary/5 text-[7px] uppercase tracking-widest px-2 py-0.5 rounded-full font-bold">NASA ACTIVE</Badge>
              <Badge variant="outline" className="border-accent/10 text-accent bg-accent/5 text-[7px] uppercase tracking-widest px-2 py-0.5 rounded-full font-bold">METEO OK</Badge>
            </div>
          </div>
        </div>

        {/* Left Sidebar - High Transparency */}
        <aside className="absolute top-20 left-4 bottom-24 w-60 z-30 flex flex-col pointer-events-none">
          <div className="flex-1 liquid-glass border-white/5 rounded-[1.5rem] p-3 backdrop-blur-lg pointer-events-auto flex flex-col shadow-2xl bg-black/10">
            <Tabs defaultValue="alerts" className="w-full flex-1 flex flex-col">
              <TabsList className="w-full grid grid-cols-2 bg-white/5 p-1 rounded-lg mb-3">
                <TabsTrigger value="alerts" className="rounded-md text-[8px] uppercase font-bold tracking-widest py-1.5">Alerts</TabsTrigger>
                <TabsTrigger value="zones" className="rounded-md text-[8px] uppercase font-bold tracking-widest py-1.5">Grid</TabsTrigger>
              </TabsList>

              <TabsContent value="alerts" className="flex-1 overflow-hidden mt-0">
                <ScrollArea className="h-full pr-2">
                  <div className="space-y-2">
                    {complaints.length > 0 ? complaints.map((c: any) => (
                      <div key={c.id} className={cn(
                        "bg-white/5 p-2.5 rounded-xl border-l-2 transition-all hover:bg-white/10 cursor-pointer border-white/5",
                        c.status === 'resolved' ? 'opacity-40 border-l-green-500' : 'border-l-destructive'
                      )}>
                        <div className="flex justify-between items-start mb-0.5">
                          <span className="text-[6px] font-bold uppercase tracking-widest text-white/30">{c.source}</span>
                          <span className={cn("text-[6px] font-bold uppercase", c.status === 'resolved' ? 'text-green-400' : 'text-primary')}>{c.status}</span>
                        </div>
                        <h3 className="text-[9px] font-bold text-white line-clamp-1 uppercase tracking-tight">{c.description}</h3>
                      </div>
                    )) : (
                      <div className="text-center py-10 opacity-20">
                        <MapIcon className="w-8 h-8 mx-auto mb-2" />
                        <p className="text-[8px] font-bold uppercase tracking-widest">Scanning Grid...</p>
                      </div>
                    )}
                  </div>
                </ScrollArea>
              </TabsContent>

              <TabsContent value="zones" className="flex-1 overflow-hidden mt-0">
                <ScrollArea className="h-full pr-2">
                  <div className="space-y-1.5">
                    {zones.map((z: any) => (
                      <div 
                        key={z.id} 
                        className={cn(
                          "p-2.5 rounded-xl border transition-all cursor-pointer",
                          selectedZone?.id === z.id ? 'border-primary/40 bg-primary/10' : 'border-white/5 bg-white/5 hover:bg-white/10'
                        )}
                        onClick={() => handleZoneSelect(z)}
                      >
                        <h3 className="text-[9px] font-bold text-white leading-tight">{z.name}</h3>
                        <p className="text-[7px] text-white/30 uppercase tracking-widest mt-0.5">{z.state}</p>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </TabsContent>
            </Tabs>
          </div>
        </aside>

        {/* Right Sidebar Intelligence - High Transparency */}
        <aside className={cn(
          "absolute z-30 flex flex-col pointer-events-none transition-all duration-500 ease-in-out",
          selectedZone ? "top-20 right-4 bottom-4 w-80" : "bottom-4 right-4 w-48 h-16"
        )}>
          <div className="flex-1 liquid-glass border-white/5 rounded-[1.5rem] backdrop-blur-lg pointer-events-auto flex flex-col shadow-2xl overflow-hidden bg-black/10">
            {selectedZone ? (
              <div className="flex flex-col h-full space-y-4 p-4">
                <header className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Badge className="bg-primary/20 text-primary border-none text-[7px] px-2 py-0 font-bold tracking-widest rounded-full uppercase">Tactical Node</Badge>
                    <h2 className="text-lg font-headline font-bold text-white tracking-tight leading-none">{selectedZone.name}</h2>
                  </div>
                  <Button variant="ghost" size="icon" className="text-white/20 hover:text-white h-7 w-7" onClick={() => setSelectedZone(null)}><X className="w-3.5 h-3.5" /></Button>
                </header>

                {zoneData ? (
                  <ScrollArea className="flex-1 -mx-2 px-2">
                    <div className="space-y-3 pb-4">
                      <div className="grid grid-cols-2 gap-2">
                        <MetricCard icon={<Thermometer className="w-3 h-3"/>} label="Surface" value={`${zoneData.weather.temp}°C`} />
                        <MetricCard icon={<Droplets className="w-3 h-3"/>} label="Humid" value={`${zoneData.weather.humidity}%`} />
                        <MetricCard icon={<Wind className="w-3 h-3"/>} label="Wind" value={`${zoneData.weather.wind} km/h`} />
                        <MetricCard icon={<AlertTriangle className="w-3 h-3"/>} label="Hotspots" value={zoneData.nearby_hotspots} highlight={zoneData.nearby_hotspots > 0} />
                      </div>

                      <Button 
                        className="w-full bg-primary h-10 rounded-xl font-bold shadow-lg gap-2 text-xs"
                        onClick={generateAIAlert}
                        disabled={loadingAnalysis}
                      >
                        {loadingAnalysis ? <Loader2 className="w-3 h-3 animate-spin" /> : <Shield className="w-3 h-3" />}
                        Run Risk Engine
                      </Button>

                      {analysis && (
                        <div className="bg-white/5 p-3.5 rounded-xl border border-primary/10 space-y-3 animate-in zoom-in-95">
                          <div className="flex items-center justify-between">
                            <span className="text-[8px] font-bold uppercase tracking-widest text-primary">AI Interdiction</span>
                            <Badge className={cn("text-white font-bold py-0 px-2 text-[7px] uppercase rounded-full", analysis.risk_score > 70 ? 'bg-destructive' : 'bg-accent')}>
                              {analysis.risk_level}
                            </Badge>
                          </div>
                          <p className="text-[10px] text-white/70 leading-relaxed italic">
                            {analysis.primary_factors}
                          </p>
                          <div className="grid grid-cols-2 gap-2">
                            <div className="bg-white/5 p-2 rounded-lg border border-white/5 text-center">
                              <p className="text-[7px] text-white/30 uppercase mb-0.5">Spread</p>
                              <p className="text-[10px] font-bold text-white flex justify-center items-center gap-1.5"><Navigation className="w-2.5 h-2.5 text-primary" /> {analysis.spread_direction}</p>
                            </div>
                            <div className="bg-white/5 p-2 rounded-lg border border-white/5 text-center">
                              <p className="text-[7px] text-white/30 uppercase mb-0.5">Radius</p>
                              <p className="text-[10px] font-bold text-white">{analysis.spread_radius_km} km</p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </ScrollArea>
                ) : (
                  <div className="flex flex-col items-center justify-center flex-1 space-y-3 opacity-30">
                    <Loader2 className="w-6 h-6 text-primary animate-spin" />
                    <p className="text-[8px] text-white/50 uppercase tracking-[0.3em]">Processing Telemetry...</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-3 p-3 h-full opacity-60">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4 text-primary animate-pulse" />
                </div>
                <div>
                  <h3 className="text-[8px] font-bold text-white uppercase tracking-widest">Tactical Standby</h3>
                  <p className="text-[7px] text-white/40 uppercase">Select zone for analysis</p>
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

function MetricCard({ icon, label, value, highlight }: { icon: any, label: string, value: string | number, highlight?: boolean }) {
  return (
    <div className={cn(
      "p-2.5 rounded-xl border transition-all text-center",
      highlight ? 'border-primary/20 bg-primary/5' : 'bg-white/5 border-white/5'
    )}>
      <div className="flex justify-center items-center gap-1 text-white/20 mb-0.5">
        {icon}
        <span className="text-[6px] font-bold uppercase tracking-widest">{label}</span>
      </div>
      <span className={cn("text-sm font-headline font-bold", highlight ? 'text-primary' : 'text-white')}>{value}</span>
    </div>
  );
}
