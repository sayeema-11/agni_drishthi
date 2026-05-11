
"use client";

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { collection, query, orderBy } from 'firebase/firestore';
import { Navbar } from '@/components/navbar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Flame, Wind, Droplets, Thermometer, Radio, AlertTriangle, ChevronRight, Share2, Loader2, Map as MapIcon } from 'lucide-react';
import { rangerFireRiskAnalysis } from '@/ai/flows/ranger-fire-risk-analysis';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';

const MapClient = dynamic(() => import('@/components/dashboard/map-client'), { 
  ssr: false,
  loading: () => <div className="w-full h-full bg-[#0a0f0a] flex items-center justify-center"><Loader2 className="w-10 h-10 text-primary animate-spin" /></div>
});

export default function Dashboard() {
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
  const [isSeeding, setIsSeeding] = useState(false);

  useEffect(() => {
    fetch('/api/firms-hotspots')
      .then(res => res.json())
      .then(data => setHotspots(data.slice(0, 300)));

    if (zones.length === 0 && !isSeeding) {
      setIsSeeding(true);
      fetch('/api/zones').finally(() => setIsSeeding(false));
    }
  }, [zones.length]);

  const handleZoneSelect = async (zone: any) => {
    // Immediate UI Switch
    setSelectedZone(zone);
    setAnalysis(null);
    setZoneData(null); // Show loading state in right panel
    
    try {
      const res = await fetch(`/api/zones/${zone.id}/data`);
      if (!res.ok) throw new Error("API error");
      const data = await res.json();
      setZoneData(data);
    } catch (e) {
      console.error("Failed to fetch zone data", e);
      // Fail gracefully - zone info still visible from selectedZone state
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
      console.error(e);
    } finally {
      setLoadingAnalysis(false);
    }
  };

  return (
    <div className="h-screen flex flex-col pt-16 bg-[#0a0f0a]">
      <Navbar />

      <div className="flex-1 flex overflow-hidden">
        {/* LEFT COLUMN: ACTIVE ALERTS */}
        <aside className="w-80 glass-panel border-l-0 border-y-0 p-4 overflow-hidden flex flex-col hidden lg:flex">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-headline font-bold text-white">Active Alerts</h2>
            <Badge variant="destructive" className={complaints.length > 0 ? "animate-pulse" : ""}>{complaints.length}</Badge>
          </div>

          <ScrollArea className="flex-1">
            <div className="space-y-4 pr-3">
              {complaints.length === 0 && (
                <p className="text-white/20 text-xs text-center py-10">No active citizen reports</p>
              )}
              {complaints.map((c: any) => (
                <div key={c.id} className="glass-panel p-4 border-l-4 border-l-destructive cursor-pointer hover:bg-white/5 transition-colors">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-[10px] font-bold text-primary uppercase">{c.status}</span>
                    <span className="text-[10px] text-white/40">Live</span>
                  </div>
                  <h3 className="text-sm font-bold text-white mb-1 line-clamp-2">{c.description}</h3>
                  <div className="flex items-center gap-2">
                    <Badge className="bg-destructive/20 text-destructive text-[9px] border-none">CRITICAL</Badge>
                  </div>
                </div>
              ))}
              <div className="h-px bg-white/5 my-6" />
              <h4 className="text-[10px] font-bold uppercase tracking-widest text-white/40 mb-4 px-1">Protected Zones</h4>
              {zones.map((z: any) => (
                <div 
                  key={z.id} 
                  className={`glass-panel p-4 border-l-4 transition-colors cursor-pointer hover:bg-white/5 ${selectedZone?.id === z.id ? 'border-l-primary bg-white/10' : 'border-l-accent'}`} 
                  onClick={() => handleZoneSelect(z)}
                >
                  <h3 className="text-sm font-bold text-white mb-1">{z.name}</h3>
                  <p className="text-[10px] text-white/40">{z.state}</p>
                </div>
              ))}
            </div>
          </ScrollArea>
        </aside>

        {/* CENTER COLUMN: MAP */}
        <main className="flex-1 relative">
          <MapClient 
            zones={zones} 
            hotspots={hotspots} 
            complaints={complaints} 
            onZoneSelect={handleZoneSelect}
            selectedZoneCenter={selectedZone ? [selectedZone.lat, selectedZone.lng] : null}
          />
        </main>

        {/* RIGHT COLUMN: ZONE DETAILS */}
        <aside className="w-96 glass-panel border-r-0 border-y-0 p-6 overflow-hidden flex flex-col">
          {selectedZone ? (
            <div className="flex flex-col h-full space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
              <div>
                <Badge className="bg-primary/20 text-primary border-none mb-2">ZONE PROFILE</Badge>
                <h2 className="text-3xl font-headline font-bold text-white mb-1">{selectedZone.name}</h2>
                <p className="text-white/40 text-sm font-medium">{selectedZone.state}</p>
              </div>

              {zoneData ? (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <MetricCard icon={<Thermometer className="w-4 h-4" />} label="Temp" value={`${zoneData.weather.temp}°C`} />
                    <MetricCard icon={<Droplets className="w-4 h-4" />} label="Humidity" value={`${zoneData.weather.humidity}%`} />
                    <MetricCard icon={<Wind className="w-4 h-4" />} label="Wind" value={`${zoneData.weather.wind} km/h`} />
                    <MetricCard icon={<AlertTriangle className="w-4 h-4" />} label="Hotspots" value={zoneData.nearby_hotspots} />
                  </div>

                  <div className="space-y-3">
                    <Button variant="outline" className="w-full justify-between glass-panel border-white/10 text-white font-bold h-12" onClick={generateAIAlert} disabled={loadingAnalysis}>
                      {loadingAnalysis ? <span className="flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin" /> Analyzing Risk...</span> : "Generate Risk Assessment"}
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                    <div className="flex gap-2">
                      <Button className="flex-1 bg-primary font-bold h-12">Alert Range Office</Button>
                      <Button variant="secondary" className="bg-white/10 hover:bg-white/20 text-white w-12 h-12 p-0"><Share2 className="w-4 h-4" /></Button>
                    </div>
                  </div>

                  {analysis && (
                    <ScrollArea className="flex-1 -mx-2 px-2">
                      <div className="glass-panel p-5 border-primary/20 bg-primary/5 rounded-3xl mb-4 space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold uppercase tracking-widest text-primary">AI Inference</span>
                          <Badge className="bg-primary text-white font-bold">{analysis.risk_level}</Badge>
                        </div>
                        <p className="text-sm text-white/80 leading-relaxed italic border-l-2 border-primary/40 pl-4">
                          {analysis.primary_factors}
                        </p>
                        <div className="space-y-3">
                          <h4 className="text-[10px] font-bold uppercase tracking-widest text-white/40">Response Plan</h4>
                          <ul className="space-y-2">
                            {analysis.action_plan.map((a: string, i: number) => (
                              <li key={i} className="flex gap-3 text-xs text-white/70">
                                <span className="w-5 h-5 rounded bg-white/5 flex items-center justify-center text-primary font-bold shrink-0">{i+1}</span>
                                <span>{a}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </ScrollArea>
                  )}
                </>
              ) : (
                <div className="flex flex-col items-center justify-center flex-1 space-y-4">
                  <div className="relative">
                    <div className="w-16 h-16 rounded-full border-4 border-primary/20 border-t-primary animate-spin"></div>
                    <Radio className="w-6 h-6 text-primary absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                  </div>
                  <div className="text-center">
                    <p className="text-white font-bold">Connecting to Intelligence Mesh</p>
                    <p className="text-white/20 text-xs mt-1 uppercase tracking-widest font-bold">Satellites & Weather Ingestion...</p>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center space-y-6">
              <div className="w-24 h-24 rounded-full glass-panel flex items-center justify-center border-white/5 relative">
                <div className="absolute inset-0 bg-primary/10 rounded-full animate-ping"></div>
                <MapIcon className="w-10 h-10 text-white/20 relative z-10" />
              </div>
              <div>
                <h3 className="text-xl font-headline font-bold text-white mb-2">Tactical Map Idle</h3>
                <p className="text-white/40 text-sm max-w-[200px] mx-auto leading-relaxed">Select a protected forest zone on the map to begin risk analysis</p>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

function MetricCard({ icon, label, value }: { icon: React.ReactNode, label: string, value: string | number }) {
  return (
    <div className="glass-panel p-4 rounded-2xl border-white/5 transition-all hover:border-primary/20 group">
      <div className="flex items-center gap-2 text-white/30 mb-1 group-hover:text-primary transition-colors">
        {icon}
        <span className="text-[10px] font-bold uppercase tracking-widest">{label}</span>
      </div>
      <span className="text-xl font-bold text-white">{value}</span>
    </div>
  );
}
