"use client";

import { useState, useEffect, useRef, useCallback } from 'react';
import { Navbar } from '@/components/navbar';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Mic, Camera, Send, CheckCircle2, Loader2, Map as MapIcon, X, Navigation, MapPin, Sparkles } from 'lucide-react';
import { collection, addDoc, serverTimestamp, query, orderBy, limit } from 'firebase/firestore';
import { classifyCitizenReport } from '@/ai/flows/citizen-report-classification-flow';
import { useToast } from '@/hooks/use-toast';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/components/language-provider';

/**
 * AGNI-DRISHTI Reporting Hub.
 * Optimized for real-time GPS locking, multilingual support, and evidence persistence.
 */
export default function ReportPage() {
  const { toast } = useToast();
  const firestore = useFirestore();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { t, language } = useLanguage();
  
  const [description, setDescription] = useState("");
  const [urgency, setUrgency] = useState("medium");
  const [location, setLocation] = useState<{lat: number, lng: number} | null>(null);
  const [nearestZone, setNearestZone] = useState<string>("");
  const [isListening, setIsListening] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [photo, setPhoto] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);

  // Live grid synchronization
  const zonesQuery = useMemoFirebase(() => collection(firestore, 'zones'), [firestore]);
  const { data: zones } = useCollection(zonesQuery);

  const recentReportsQuery = useMemoFirebase(() => 
    query(collection(firestore, 'complaints'), orderBy('created_at', 'desc'), limit(15)),
  [firestore]);
  const { data: recentReports } = useCollection(recentReportsQuery);

  /**
   * Adaptive GPS Locking Engine.
   * Uses multi-stage acquisition to avoid "LOCKED" flickering.
   */
  const fetchLocation = useCallback(() => {
    if (locating) return;
    setLocating(true);
    
    if (!navigator.geolocation) {
      setLocating(false);
      toast({ variant: "destructive", title: "GPS Error", description: "Browser sensor not available." });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocating(false);
      },
      (err) => {
        // Fallback to baseline grid if GPS is interdicted
        console.warn("GPS Grid Sync failed:", err.message);
        setLocation({ lat: 12.8000, lng: 77.5700 });
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
    );
  }, [locating, toast]);

  useEffect(() => {
    fetchLocation();
  }, []);

  /**
   * Fast Geospatial Resolution.
   * Resolves coordinates to Forest Zones instantly from cached grid.
   */
  useEffect(() => {
    if (location && zones && zones.length > 0) {
      let nearest = { name: "Primary Forest Grid", dist: Infinity };
      zones.forEach((z: any) => {
        const d = Math.sqrt(Math.pow(z.lat - location.lat, 2) + Math.pow(z.lng - location.lng, 2));
        if (d < nearest.dist) {
          nearest = { name: z.name, dist: d };
        }
      });
      setNearestZone(nearest.name);
    } else if (location && !nearestZone) {
      setNearestZone("Primary Forest Grid");
    }
  }, [location, zones, nearestZone]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        toast({ variant: "destructive", title: "Evidence Too Large", description: "Max 2MB per photo." });
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhoto(reader.result as string);
        toast({ title: "Evidence Locked", description: "Visual data attached." });
      };
      reader.readAsDataURL(file);
    }
  };

  const toggleVoice = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      toast({ variant: "destructive", title: "Voice Error", description: "Browser link failed." });
      return;
    }
    if (isListening) return;
    const recognition = new SpeechRecognition();
    recognition.lang = language === 'hi' ? 'hi-IN' : language === 'kn' ? 'kn-IN' : 'en-IN';
    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setDescription(prev => prev + (prev ? " " : "") + transcript);
    };
    recognition.start();
  };

  const resetForm = () => {
    setDescription("");
    setPhoto(null);
    setUrgency("medium");
    setNearestZone("");
    setSubmitted(false);
    fetchLocation();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || !location || isSubmitting) return;

    setIsSubmitting(true);
    const finalizedZone = nearestZone || "Primary Forest Grid";
    
    try {
      const aiResult = await classifyCitizenReport({ 
        description, 
        photo_base64: photo || undefined 
      });

      const reportData = {
        description,
        urgency,
        lat: location.lat,
        lng: location.lng,
        zone_name: finalizedZone,
        status: 'pending',
        source: 'citizen',
        photo_url: photo,
        ai_classification: aiResult,
        created_at: serverTimestamp()
      };

      await addDoc(collection(firestore, 'complaints'), reportData);
      
      // Strict state cleanup before success screen
      setPhoto(null);
      setDescription("");
      setSubmitted(true);
      toast({ title: "SITREP Logged", description: "Intelligence routed to nearest Range Officer." });
    } catch (e) {
      toast({ variant: "destructive", title: "Sync Failure", description: "Grid interference detected." });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-[#0a0f0a] flex items-center justify-center p-6">
        <Navbar />
        <div className="max-w-2xl w-full liquid-glass p-12 text-center space-y-8 rounded-[3rem] animate-in zoom-in-95 duration-700">
          <div className="w-24 h-24 bg-primary/20 rounded-full flex items-center justify-center mx-auto border-4 border-primary shadow-[0_0_40px_rgba(255,92,26,0.3)]">
            <CheckCircle2 className="w-12 h-12 text-primary" />
          </div>
          <div className="space-y-4">
            <h1 className="text-5xl font-headline font-bold text-white tracking-tighter uppercase">{t('report.success_title')}</h1>
            <p className="text-white/60 text-lg leading-relaxed">{t('report.success_desc')}</p>
          </div>
          <Button onClick={resetForm} className="bg-primary hover:bg-primary/90 px-12 h-14 rounded-2xl font-bold uppercase tracking-widest shadow-2xl transition-all">New Transmission</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-28 px-6 pb-20 bg-[#0a0f0a]">
      <Navbar />
      
      <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16">
        <section className="space-y-12">
          <div className="space-y-4">
            <Badge className="bg-primary/20 text-primary border-none text-[10px] tracking-widest px-4 py-1 font-bold uppercase">Ground Intel</Badge>
            <h1 className="text-7xl font-headline font-bold text-white tracking-tighter leading-none uppercase">{t('report.heading')}</h1>
            <p className="text-white/50 text-xl font-light">{t('report.subheading')}</p>
          </div>

          <div className="liquid-glass p-10 rounded-[3rem] border-white/5 space-y-12 relative overflow-hidden shadow-2xl">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 blur-[100px] -mr-32 -mt-32" />
            
            <div className="flex flex-col items-center gap-6">
              <button 
                type="button"
                onClick={toggleVoice}
                className={cn(
                  "w-32 h-32 rounded-full flex items-center justify-center transition-all duration-700 shadow-[0_0_40px_rgba(255,92,26,0.3)] hover:scale-105 active:scale-95",
                  isListening ? 'bg-destructive animate-pulse ring-8 ring-destructive/20' : 'bg-primary'
                )}
              >
                <Mic className="w-12 h-12 text-white" />
              </button>
              <div className="text-center space-y-2">
                <span className={cn("text-[10px] font-bold uppercase tracking-[0.3em]", isListening ? 'text-destructive' : 'text-primary')}>
                  {isListening ? "SYNCING VOICE..." : "INITIATE AUDIO LINK"}
                </span>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8 relative z-10">
              <div className="space-y-3">
                <Label className="text-white/40 font-bold uppercase tracking-[0.2em] text-[10px]">{t('report.description_label')}</Label>
                <Textarea 
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe smoke, flames, or hazards..." 
                  className="glass-panel border-white/10 text-white min-h-[120px] rounded-3xl p-6 focus:border-primary/50 transition-colors text-sm placeholder:text-white/10"
                />
              </div>

              <div className="space-y-4">
                <Label className="text-white/40 font-bold uppercase tracking-[0.2em] text-[10px]">{t('report.urgency_label')}</Label>
                <RadioGroup value={urgency} onValueChange={setUrgency} className="grid grid-cols-3 gap-3">
                  <UrgencyItem value="low" color="yellow" label={t('report.urgency_low')} />
                  <UrgencyItem value="medium" color="orange" label={t('report.urgency_medium')} />
                  <UrgencyItem value="high" color="red" label={t('report.urgency_high')} />
                </RadioGroup>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div 
                  onClick={() => fetchLocation()}
                  className={cn(
                    "glass-panel p-5 rounded-3xl border-white/5 flex items-center gap-4 group hover:border-primary/20 transition-all cursor-pointer min-h-[80px]",
                    location ? "border-primary/40 bg-primary/5 shadow-inner" : ""
                  )}
                >
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform shrink-0">
                    {locating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Navigation className="w-5 h-5" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="text-[9px] text-white/40 font-bold uppercase block tracking-widest">{t('report.gps_label')}</span>
                    <span className={cn("text-xs font-bold truncate block tracking-tighter uppercase", location ? "text-primary" : "text-white")}>
                      {location ? t('report.gps_locked') : locating ? "SYNCING..." : "FETCH POSITION"}
                    </span>
                  </div>
                </div>
                
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className={cn(
                    "glass-panel p-5 rounded-3xl border-white/5 flex items-center gap-4 group hover:border-primary/20 transition-all cursor-pointer relative min-h-[80px]",
                    photo && "border-primary/40 bg-primary/5 shadow-inner"
                  )}
                >
                  <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleFileChange} />
                  {photo ? (
                    <div className="flex items-center gap-3 w-full">
                      <div className="w-10 h-10 rounded-lg overflow-hidden border border-white/10 relative shrink-0">
                        <Image src={photo} alt="Preview" fill className="object-cover" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="text-[9px] text-primary font-bold uppercase block tracking-widest">Evidence</span>
                        <button type="button" onClick={(e) => { e.stopPropagation(); setPhoto(null); }} className="text-[8px] text-white/40 hover:text-destructive flex items-center gap-1 mt-0.5 font-bold uppercase">
                          <X className="w-2 h-2" /> Purge
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform shrink-0">
                        <Camera className="w-5 h-5" />
                      </div>
                      <div className="flex-1">
                        <span className="text-[9px] text-white/40 font-bold uppercase block tracking-widest">{t('report.photo_label')}</span>
                        <span className="text-xs text-white font-bold uppercase tracking-tighter">Attach Photo</span>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {location && nearestZone && (
                <div className="flex items-center gap-2 text-primary font-bold animate-in fade-in slide-in-from-top-2 p-3 bg-primary/5 rounded-2xl border border-primary/20 shadow-lg">
                  <MapPin className="w-4 h-4" />
                  <span className="text-[10px] uppercase tracking-[0.2em] truncate">Locked: {nearestZone}</span>
                </div>
              )}

              <Button type="submit" disabled={isSubmitting || !description || !location} className="w-full bg-primary h-14 rounded-3xl font-bold text-lg hover:shadow-[0_0_50px_rgba(255,92,26,0.4)] transition-all gap-3 group uppercase tracking-widest">
                {isSubmitting ? <Loader2 className="w-6 h-6 animate-spin" /> : <Send className="w-6 h-6 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />}
                {t('report.submit')}
              </Button>
            </form>
          </div>
        </section>

        <section className="space-y-12">
          <div className="flex items-center justify-between">
            <h2 className="text-3xl font-headline font-bold text-white tracking-tight uppercase">Live Intelligence Feed</h2>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              <span className="text-[9px] font-bold text-primary uppercase tracking-widest">{t('grid.sync')}</span>
            </div>
          </div>

          <div className="space-y-4">
            {recentReports.length > 0 ? recentReports.map((report: any) => (
              <div key={report.id} className="liquid-glass p-6 rounded-3xl border-white/5 scan-line group transition-all hover:bg-white/10 hover:border-primary/20">
                <div className="flex justify-between items-start mb-4">
                  <Badge className="bg-primary/10 text-primary border-none text-[8px] font-bold uppercase tracking-widest px-3 py-0.5">
                    {report.zone_name || "Primary Grid Node"}
                  </Badge>
                  <span className="text-[8px] text-white/20 font-bold uppercase tracking-widest">SITREP DETECTED</span>
                </div>
                
                <div className="flex gap-5">
                  {report.photo_url && (
                    <div className="w-20 h-20 rounded-2xl overflow-hidden shrink-0 border border-white/10 relative shadow-xl group-hover:scale-105 transition-transform">
                      <Image src={report.photo_url} alt="Evidence" fill className="object-cover" />
                    </div>
                  )}
                  <div className="flex-1 space-y-3">
                    <p className="text-sm text-white/80 leading-relaxed font-medium group-hover:text-white transition-colors">
                      {report.description}
                    </p>
                    <div className="flex flex-wrap gap-4 text-[9px] font-bold uppercase tracking-widest">
                      <span className="flex items-center gap-1.5 text-primary">
                        <MapPin className="w-3 h-3" /> {report.zone_name}
                      </span>
                      <span className={cn("flex items-center gap-1.5", report.status === 'resolved' ? 'text-green-500' : 'text-white/30')}>
                        {report.status.toUpperCase()}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )) : (
              <div className="text-center py-20 opacity-20 flex flex-col items-center gap-4">
                <MapIcon className="w-12 h-12 animate-pulse text-primary" />
                <p className="text-[10px] font-bold uppercase tracking-[0.5em]">{t('grid.scanning')}</p>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

function UrgencyItem({ value, color, label }: { value: string; color: string; label: string }) {
  const colors: any = {
    yellow: 'border-accent text-accent peer-data-[state=checked]:bg-accent/10',
    orange: 'border-primary text-primary peer-data-[state=checked]:bg-primary/10',
    red: 'border-destructive text-destructive peer-data-[state=checked]:bg-destructive/10'
  };
  return (
    <div className="relative">
      <RadioGroupItem value={value} id={value} className="sr-only peer" />
      <Label htmlFor={value} className={cn("flex flex-col items-center justify-center h-20 rounded-2xl border-2 cursor-pointer transition-all hover:bg-white/5 font-bold uppercase text-[8px] tracking-tighter text-center px-1 leading-tight", colors[color])}>
        {label}
      </Label>
    </div>
  );
}
