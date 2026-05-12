
"use client";

import { useEffect, useState, useMemo } from 'react';
import dynamic from 'next/dynamic';
import { collection, query, orderBy } from 'firebase/firestore';
import { Navbar } from '@/components/navbar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from '@/components/ui/input';
import { useSearchParams } from 'next/navigation';
import { 
  Wind, Droplets, Thermometer, AlertTriangle, 
  Loader2, Map as MapIcon, Shield, 
  Navigation, Clock, X, Search, Sparkles, ChevronRight
} from 'lucide-react';
import { rangerFireRiskAnalysis } from '@/ai/flows/ranger-fire-risk-analysis';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/components/language-provider';
import Fuse from 'fuse.js';

const MapClient = dynamic(() => import('@/components/dashboard/map-client'), { 
  ssr: false,
  loading: () => <div className="w-full h-full bg-[#0a0f0a] flex items-center justify-center"><Loader2 className="w-10 h-10 text-primary animate-spin" /></div>
});

export default function Dashboard() {
  const { toast } = useToast();
  const { t } = useLanguage();
  const firestore = useFirestore();
  const searchParams = useSearchParams();
  
  const zonesQuery = useMemoFirebase(() => collection(firestore, 'zones'), [firestore]);
  const { data: zones, loading: zonesLoading } = useCollection(zonesQuery);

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
  const [showLeftSidebar, setShowLeftSidebar] = useState(false);

  useEffect(() => {
    // Proactive grid synchronization
    fetch('/api/zones').catch(err => console.error("Grid Sync Error:", err));
    
    // Stable tactical clock
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }));
    };
    updateTime();
    const timer = setInterval(updateTime, 10000);
    
    fetch('/api/firms-hotspots')
      .then(res => res.json())
      .then(data => setHotspots(data.slice(0, 100)))
      .catch(e => console.error("Hotspot HUD Error:", e));

    return () => clearInterval(timer);
  }, []);

  const fuse = useMemo(() => {
    return new Fuse(zones || [], {
      keys: ['name', 'state', 'type'],
      threshold: 0.4,
      distance: 200,
      includeScore: true,
      minMatchCharLength: 2
    });
  }, [zones]);

  const filteredZones = useMemo(() => {
    if (!searchQuery || searchQuery.length < 2) return [];
    return fuse.search(searchQuery).map(result => result.item).slice(0, 5);
  }, [searchQuery, fuse]);

  const handleZoneSelect = async (zone: any) => {
    setSelectedZone(zone);
    setAnalysis(null);
    setZoneData(null);
    setSearchQuery("");
    setShowLeftSidebar(false);
    
    try {
      const res = await fetch(`/api/zones/${zone.id}/data`);
      const data = await res.json();
      setZoneData(data);
    } catch (e) {
      console.error("Intelligence Link Failure:", e);
    }
  };

  const handleSearchSubmit = (e?: React.FormEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    
    if (filteredZones.length > 0) {
      handleZoneSelect(filteredZones[0]);
    } else if (searchQuery.length >= 2) {
      toast({
        title: "Grid Search",
        description: "No specific forest node matched your query.",
      });
    }
  };

  useEffect(() => {
    const q = searchParams.get('search');
    if (q && zones && zones.length > 0) {
      const results = fuse.search(q);
      if (results.length > 0) {
        handleZoneSelect(results[0].item);
      }
    }
  }, [searchParams, zones, fuse]);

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
      toast({ variant: "destructive", title: "AI Error", description: "Interdiction engine timed out." });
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

        {/* Top Tactical HUD Bar - Explicitly interactive */}
        <div className="absolute top-4 left-0 right-0 z-[60] flex justify-center px-4 pointer-events-none">
          <div className="liquid-glass h-12 rounded-full px-4 md:px-6 flex items-center gap-3 md:gap-4 shadow-2xl max-w-xl w-full pointer-events-auto border-primary/20 bg-black/40 backdrop-blur-2xl">
            <div className="flex items-center gap-2 shrink-0">
              <span className="flex items-center gap-1.5 text-primary font-bold text-[9px] uppercase tracking-widest">
                <span className="w-2 h-2 rounded-full bg-primary animate-pulse" /> {t('grid.sync')}
              </span>
            </div>

            <form onSubmit={handleSearchSubmit} className="flex-1 relative group flex items-center gap-2 pointer-events-auto">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
                <Input 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search India's Forest Grid..." 
                  className="bg-transparent border-none rounded-full pl-10 h-8 text-[11px] focus:ring-0 transition-all w-full placeholder:text-white/20 text-white font-medium focus:bg-white/5"
                />
              </div>
              
              <Button 
                type="submit" 
                size="sm" 
                className="h-7 px-3 bg-primary/20 text-primary hover:bg-primary hover:text-white rounded-full text-[9px] font-bold uppercase tracking-widest border border-primary/30 transition-all shrink-0 active:scale-95"
              >
                Execute
              </Button>
              
              {/* Search Results Dropdown - High Z-index and explicit events */}
              {searchQuery.length >= 2 && (
                <div className="absolute top-full left-0 right-0 mt-3 liquid-glass rounded-2xl overflow-hidden shadow-2xl z-[80] border border-white/10 pointer-events-auto animate-in slide-in-from-top-2">
                  <ScrollArea className="max-h-64">
                    {filteredZones.length > 0 ? filteredZones.map((z: any) => (
                      <div 
                        key={z.id} 
                        className="p-4 hover:bg-white/10 cursor-pointer border-b border-white/5 last:border-0 transition-colors flex flex-col gap-0.5 pointer-events-auto" 
                        onClick={() => handleZoneSelect(z)}
                      >
                        <p className="text-white text-[11px] font-bold uppercase tracking-tight">{z.name}</p>
                        <div className="flex items-center justify-between">
                          <p className="text-[8px] text-white/30 uppercase tracking-[0.2em] font-medium">{z.state}</p>
                          <Badge variant="outline" className="text-[6px] py-0 border-white/10 text-white/40">{z.type}</Badge>
                        </div>
                      </div>
                    )) : (
                      <div className="p-6 text-center text-white/20 font-bold uppercase text-[9px] tracking-widest">
                        {zonesLoading ? "Indexing National Grid..." : "No forest nodes detected"}
                      </div>
                    )}
                  </ScrollArea>
                </div>
              )}
            </form>

            <span className="hidden sm:flex text-white/40 text-[9px] font-bold uppercase tracking-widest items-center gap-2 shrink-0 border-l border-white/10 pl-4">
              <Clock className="w-4 h-4 text-primary" /> {currentTime}
            </span>

            <Button 
              variant="ghost" 
              size="icon" 
              className="md:hidden h-8 w-8 text-white/40 hover:text-white transition-transform active:scale-90 pointer-events-auto"
              onClick={(e) => {
                e.stopPropagation();
                setShowLeftSidebar(!showLeftSidebar);
              }}
            >
              {showLeftSidebar ? <X className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
            </Button>
          </div>
        </div>

        {/* Dashboard Sidebars */}
        <aside className={cn(
          "absolute top-24 left-4 bottom-36 w-64 md:w-56 z-40 flex flex-col transition-all duration-500 ease-out pointer-events-none",
          showLeftSidebar ? "translate-x-0" : "-translate-x-[calc(100%+24px)] md:translate-x-0"
        )}>
          <div className="flex-1 liquid-glass rounded-[2rem] p-4 pointer-events-auto flex flex-col shadow-2xl border-white/5">
            <Tabs defaultValue="alerts" className="w-full flex-1 flex flex-col">
              <TabsList className="w-full grid grid-cols-2 bg-white/5 p-1 rounded-2xl mb-4 h-10">
                <TabsTrigger value="alerts" className="rounded-xl text-[9px] uppercase font-bold tracking-[0.2em] data-[state=active]:bg-primary">SITREPs</TabsTrigger>
                <TabsTrigger value="zones" className="rounded-xl text-[9px] uppercase font-bold tracking-[0.2em] data-[state=active]:bg-primary">Nodes</TabsTrigger>
              </TabsList>

              <TabsContent value="alerts" className="flex-1 overflow-hidden mt-0">
                <ScrollArea className="h-full pr-2">
                  <div className="space-y-3">
                    {complaints.length > 0 ? complaints.map((c: any) => (
                      <div key={c.id} className={cn(
                        "bg-white/5 p-4 rounded-2xl border-l-4 transition-all hover:bg-white/10 cursor-pointer border-white/5",
                        c.status === 'resolved' ? 'opacity-40 border-l-green-500' : 'border-l-destructive shadow-lg'
                      )}>
                        <div className="flex justify-between items-start mb-1.5">
                          <span className="text-[7px] font-bold uppercase tracking-[0.2em] text-white/30">{c.source}</span>
                        </div>
                        <h3 className="text-[11px] font-bold text-white line-clamp-1 uppercase tracking-tighter">{c.description}</h3>
                      </div>
                    )) : (
                      <div className="text-center py-24 opacity-20">
                        <Loader2 className="w-8 h-8 mx-auto mb-4 text-primary animate-spin" />
                        <p className="text-[10px] font-bold uppercase tracking-widest text-white/30">Monitoring Grid</p>
                      </div>
                    )}
                  </div>
                </ScrollArea>
              </TabsContent>

              <TabsContent value="zones" className="flex-1 overflow-hidden mt-0">
                <ScrollArea className="h-full pr-2">
                  <div className="space-y-2">
                    {zones.map((z: any) => (
                      <div 
                        key={z.id} 
                        className={cn(
                          "p-4 rounded-2xl border transition-all cursor-pointer",
                          selectedZone?.id === z.id ? 'border-primary/60 bg-primary/10' : 'border-white/5 bg-white/5 hover:bg-white/10'
                        )}
                        onClick={() => handleZoneSelect(z)}
                      >
                        <h3 className="text-[11px] font-bold text-white leading-tight uppercase tracking-tight">{z.name}</h3>
                        <div className="flex justify-between items-center mt-1.5">
                          <p className="text-[8px] text-white/30 uppercase tracking-widest font-medium">{z.state}</p>
                          <span className="text-[6px] text-primary/60 font-bold">{z.type}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </TabsContent>
            </Tabs>
          </div>
        </aside>

        <aside className={cn(
          "absolute z-40 flex flex-col pointer-events-none transition-all duration-500 ease-in-out",
          selectedZone 
            ? "top-24 right-4 bottom-4 md:bottom-24 w-[calc(100vw-32px)] md:w-80" 
            : "bottom-6 right-6 w-48 h-16"
        )}>
          <div className="flex-1 liquid-glass rounded-[2.5rem] pointer-events-auto flex flex-col shadow-2xl overflow-hidden border-white/10">
            {selectedZone ? (
              <div className="flex flex-col h-full space-y-5 p-7">
                <header className="flex items-center justify-between">
                  <div className="space-y-1.5">
                    <Badge className="bg-primary/20 text-primary border-none text-[8px] px-4 py-1 font-bold tracking-[0.2em] rounded-full uppercase">Tactical Node</Badge>
                    <h2 className="text-xl md:text-2xl font-headline font-bold text-white tracking-tighter leading-none uppercase">{selectedZone.name}</h2>
                  </div>
                  <Button variant="ghost" size="icon" className="text-white/20 hover:text-white h-10 w-10 transition-transform active:scale-75" onClick={() => setSelectedZone(null)}><X className="w-5 h-5" /></Button>
                </header>

                {zoneData ? (
                  <ScrollArea className="flex-1 -mx-2 px-2">
                    <div className="space-y-5 pb-6">
                      <div className="grid grid-cols-2 gap-3">
                        <MetricCard icon={<Wind className="w-4 h-4"/>} label="Surf" value={`${zoneData.weather.temp}°C`} />
                        <MetricCard icon={<Droplets className="w-4 h-4"/>} label="Humid" value={`${zoneData.weather.humidity}%`} />
                        <MetricCard icon={<Wind className="w-4 h-4"/>} label="Wind" value={`${zoneData.weather.wind}`} />
                        <MetricCard icon={<AlertTriangle className="w-4 h-4"/>} label="Spots" value={zoneData.nearby_hotspots} highlight={zoneData.nearby_hotspots > 0} />
                      </div>

                      <Button 
                        className="w-full bg-primary h-14 rounded-2xl font-bold shadow-2xl gap-3 text-[11px] uppercase tracking-[0.2em] transition-all hover:scale-[1.02] active:scale-95"
                        onClick={generateAIAlert}
                        disabled={loadingAnalysis}
                      >
                        {loadingAnalysis ? <Loader2 className="w-5 h-5 animate-spin" /> : <Shield className="w-5 h-5" />}
                        Risk Interdiction Engine
                      </Button>

                      {analysis && (
                        <div className="bg-primary/5 p-5 rounded-[2rem] border border-primary/20 space-y-4 animate-in zoom-in-95 duration-500 shadow-inner">
                          <div className="flex items-center justify-between">
                            <span className="text-[9px] font-bold uppercase tracking-[0.3em] text-primary">Deployment Plan</span>
                            <Badge className={cn("text-white font-bold py-1 px-4 text-[8px] uppercase rounded-full tracking-widest", analysis.risk_score > 70 ? 'bg-destructive shadow-[0_0_20px_rgba(255,0,0,0.3)]' : 'bg-accent')}>
                              {analysis.risk_level}
                            </Badge>
                          </div>
                          <p className="text-[12px] text-white/60 leading-relaxed italic font-medium">
                            {analysis.primary_factors}
                          </p>
                        </div>
                      )}
                    </div>
                  </ScrollArea>
                ) : (
                  <div className="flex flex-col items-center justify-center flex-1 space-y-5 opacity-30">
                    <Loader2 className="w-10 h-10 text-primary animate-spin" />
                    <p className="text-[10px] text-white/50 uppercase tracking-[0.5em] font-bold">Establishing Tactical Link</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-4 p-5 h-full bg-black/20">
                <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center shrink-0 border border-primary/30">
                  <Sparkles className="w-5 h-5 text-primary animate-pulse" />
                </div>
                <div>
                  <h3 className="text-[10px] font-bold text-white uppercase tracking-[0.2em]">{t('grid.sync')}</h3>
                  <p className="text-[8px] text-white/40 uppercase font-medium tracking-widest">Grid Standby</p>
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
      "p-4 rounded-2xl border transition-all text-center flex flex-col items-center justify-center",
      highlight ? 'border-primary/40 bg-primary/10 shadow-[0_0_20px_rgba(255,92,26,0.1)]' : 'bg-white/5 border-white/10'
    )}>
      <div className="flex justify-center items-center gap-2 text-white/30 mb-1.5">
        {icon}
        <span className="text-[7px] font-bold uppercase tracking-[0.3em]">{label}</span>
      </div>
      <span className={cn("text-base font-headline font-bold tracking-tight", highlight ? 'text-primary' : 'text-white')}>{value}</span>
    </div>
  );
}
