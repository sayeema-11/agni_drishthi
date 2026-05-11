"use client";

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { collection, query, orderBy } from 'firebase/firestore';
import { Navbar } from '@/components/navbar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Flame, Wind, Droplets, Thermometer, Radio, AlertTriangle, ChevronRight, Share2, Loader2 } from 'lucide-react';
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
    // Fetch hotspots
    fetch('/api/firms-hotspots')
      .then(res => res.json())
      .then(data => setHotspots(data.slice(0, 300)));

    // Ensure zones are seeded if empty
    if (zones.length === 0 && !isSeeding) {
      setIsSeeding(true);
      fetch('/api/zones').finally(() => setIsSeeding(false));
    }
  }, [zones.length]);

  const handleZoneSelect = async (zone: any) => {
    setSelectedZone(zone);
    setAnalysis(null);
    setZoneData(null);
    try {
      const res = await fetch(`/api/zones/${zone.id}/data`);
      const data = await res.json();
      setZoneData(data);
    } catch (e) {
      console.error("Failed to fetch zone data", e);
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
        <aside className="w-80 glass-panel border-l-0 border-y-0 p-4 overflow-hidden flex flex-col">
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
                    <span className="text-[9px] text-white/40">Confidence: {c.ai_classification?.confidence || 0}%</span>
                  </div>
                </div>
              ))}
              <div className="h-px bg-white/5 my-6" />
              <h4 className="text-[10px] font-bold uppercase tracking-widest text-white/40 mb-4 px-1">Monitored Zones</h4>
              {zones.map((z: any) => (
                <div key={z.id} className={`glass-panel p-4 border-l-4 transition-colors cursor-pointer hover:bg-white/5 ${selectedZone?.id === z.id ? 'border-l-primary bg-white/5' : 'border-l-accent'}`} onClick={() => handleZoneSelect(z)}>
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-[10px] font-bold text-accent uppercase">Operational</span>
                    <span className="text-[10px] text-white/40">Active</span>
                  </div>
                  <h3 className="text-sm font-bold text-white mb-1">{z.name}</h3>
                  <p className="text-[10px] text-white/40 mb-2">{z.state}</p>
                </div>
              ))}
            </div>
          </ScrollArea>
        </aside>

        {/* CENTER COLUMN: MAP */}
        <main className="flex-1 relative">
          <div className="absolute top-4 left-4 z-10 flex gap-2">
            <div className="glass-panel px-4 py-2 rounded-full flex items-center gap-4 text-xs font-bold">
              <span className="flex items-center gap-1 text-primary"><Flame className="w-3 h-3" /> {hotspots.length} Active Hotspots</span>
              <span className="flex items-center gap-1 text-white/60"><Radio className="w-3 h-3" /> {zones.length} Zones</span>
            </div>
            <div className="glass-panel px-4 py-2 rounded-full text-xs font-bold flex items-center gap-2 text-destructive animate-pulse">
              <span className="w-2 h-2 rounded-full bg-destructive" /> LIVE STREAM
            </div>
          </div>
          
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
            <div className="flex flex-col h-full space-y-6">
              <div>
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
                    <Button variant="outline" className="w-full justify-between glass-panel border-white/10 text-white font-bold" onClick={generateAIAlert} disabled={loadingAnalysis}>
                      {loadingAnalysis ? <span className="flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin" /> Analyzing Risk...</span> : "Generate AI Analysis"}
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                    <div className="flex gap-2">
                      <Button className="flex-1 bg-primary font-bold">Dispatch Ranger</Button>
                      <Button variant="secondary" className="bg-white/10 hover:bg-white/20 text-white"><Share2 className="w-4 h-4" /></Button>
                    </div>
                  </div>

                  {analysis && (
                    <ScrollArea className="flex-1 -mx-2 px-2">
                      <div className="glass-panel p-4 border-primary/20 bg-primary/5 rounded-2xl mb-4">
                        <div className="flex items-center justify-between mb-4">
                          <span className="text-sm font-bold">Risk Level</span>
                          <Badge className="bg-primary text-white">{analysis.risk_level}</Badge>
                        </div>
                        <div className="mb-4">
                          <p className="text-xs text-white/70 italic">"{analysis.primary_factors}"</p>
                        </div>
                        <div className="space-y-2">
                          <h4 className="text-xs font-bold uppercase tracking-widest text-white/50">Action Plan</h4>
                          <ul className="text-sm space-y-1">
                            {analysis.action_plan.map((a: string, i: number) => (
                              <li key={i} className="flex gap-2">
                                <span className="text-primary font-bold">{i+1}.</span>
                                <span className="text-white/80">{a}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </ScrollArea>
                  )}
                </>
              ) : (
                <div className="flex flex-col items-center justify-center flex-1 space-y-2">
                  <Loader2 className="w-8 h-8 text-primary animate-spin" />
                  <p className="text-white/20 text-xs">Fetching weather & hotspot data...</p>
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center space-y-4">
              <div className="w-20 h-20 rounded-full glass-panel flex items-center justify-center border-white/5">
                <Radio className="w-10 h-10 text-white/20" />
              </div>
              <p className="text-white/40 text-sm font-medium">Select a zone on the map to <br />view real-time intelligence</p>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

function MetricCard({ icon, label, value }: { icon: React.ReactNode, label: string, value: string | number }) {
  return (
    <div className="glass-panel p-4 rounded-2xl border-white/5">
      <div className="flex items-center gap-2 text-white/40 mb-1">
        {icon}
        <span className="text-[10px] font-bold uppercase tracking-widest">{label}</span>
      </div>
      <span className="text-xl font-bold text-white">{value}</span>
    </div>
  );
}
