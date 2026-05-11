
"use client";

import { useState, useEffect } from 'react';
import { Navbar } from '@/components/navbar';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Mic, Camera, MapPin, Send, CheckCircle2, Loader2, Map as MapIcon, HelpCircle } from 'lucide-react';
import { collection, addDoc, serverTimestamp, query, orderBy, limit } from 'firebase/firestore';
import { classifyCitizenReport } from '@/ai/flows/citizen-report-classification-flow';
import { useToast } from '@/hooks/use-toast';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export default function ReportPage() {
  const { toast } = useToast();
  const firestore = useFirestore();
  
  const [description, setDescription] = useState("");
  const [urgency, setUrgency] = useState("medium");
  const [location, setLocation] = useState<any>(null);
  const [isListening, setIsListening] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const recentReportsQuery = useMemoFirebase(() => 
    query(collection(firestore, 'complaints'), orderBy('created_at', 'desc'), limit(5)),
  [firestore]);
  const { data: recentReports } = useCollection(recentReportsQuery);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      }, (err) => {
        toast({ variant: "destructive", title: "Location Denied", description: "Using fallback GPS." });
        setLocation({ lat: 30.0668, lng: 79.0193 }); // Fallback to Uttarakhand
      });
    }
  }, []);

  const toggleVoice = () => {
    if (!('webkitSpeechRecognition' in window)) {
      alert("Voice recognition not supported");
      return;
    }
    if (isListening) {
      setIsListening(false);
      return;
    }
    const recognition = new (window as any).webkitSpeechRecognition();
    recognition.continuous = false;
    recognition.lang = 'en-IN';
    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setDescription(prev => prev + " " + transcript);
    };
    recognition.start();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || !location) return;

    setIsSubmitting(true);
    try {
      const aiResult = await classifyCitizenReport({ description });

      const reportData = {
        description,
        urgency,
        lat: location.lat,
        lng: location.lng,
        status: 'pending',
        source: 'citizen',
        ai_classification: aiResult,
        created_at: serverTimestamp()
      };

      addDoc(collection(firestore, 'complaints'), reportData)
        .catch(async (serverError) => {
          const permissionError = new FirestorePermissionError({
            path: 'complaints',
            operation: 'create',
            requestResourceData: reportData,
          });
          errorEmitter.emit('permission-error', permissionError);
        });

      setSubmitted(true);
      toast({ title: "Report Sent", description: "Forest department has been alerted." });
    } catch (e) {
      toast({ variant: "destructive", title: "Error", description: "Failed to send report." });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-[#0a0f0a] pt-32 px-6">
        <Navbar />
        <div className="max-w-2xl mx-auto liquid-glass p-12 text-center space-y-8 rounded-[3rem]">
          <div className="w-24 h-24 bg-primary/20 rounded-full flex items-center justify-center mx-auto border-4 border-primary animate-bounce">
            <CheckCircle2 className="w-12 h-12 text-primary" />
          </div>
          <div className="space-y-4">
            <h1 className="text-5xl font-headline font-bold text-white tracking-tighter">जंगल रक्षित!</h1>
            <p className="text-white/60 text-lg leading-relaxed">Your GPS-tagged information has been verified by AGNI-DRISHTI AI and routed to the nearest Forest Range Officer.</p>
          </div>
          <div className="p-8 glass-panel border-white/5 text-left space-y-4 rounded-3xl">
            <p className="text-xs font-bold text-primary uppercase tracking-[0.3em]">Immediate Response Info</p>
            <div className="space-y-2">
              <p className="text-white font-medium flex items-center gap-2"><Shield className="w-4 h-4 text-primary" /> Region: Western Himalayas</p>
              <p className="text-white font-medium flex items-center gap-2"><HelpCircle className="w-4 h-4 text-primary" /> Helpline: 112 / 101</p>
            </div>
          </div>
          <Button onClick={() => setSubmitted(false)} className="bg-primary px-12 h-14 rounded-2xl font-bold">Report Another Incident</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-28 px-6 pb-20 bg-[#0a0f0a]">
      <Navbar />
      
      <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-16">
        <section className="space-y-12">
          <div className="space-y-4">
            <Badge className="bg-primary/20 text-primary border-none text-[10px] tracking-widest px-4 py-1">CITIZEN FRONT-LINE</Badge>
            <h1 className="text-7xl font-headline font-bold text-white tracking-tighter leading-none">Report Smoke or Fire</h1>
            <p className="text-white/50 text-xl font-light">Your intelligence reaches the nearest Forest Range Officer in real-time. Multi-language AI enabled.</p>
          </div>

          <div className="liquid-glass p-10 rounded-[3rem] border-white/5 space-y-12 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 blur-[100px] -mr-32 -mt-32" />
            
            <div className="flex flex-col items-center gap-6">
              <button 
                onClick={toggleVoice}
                className={`w-40 h-40 rounded-full flex items-center justify-center transition-all duration-700 shadow-[0_0_60px_rgba(255,92,26,0.3)] hover:scale-105 ${isListening ? 'bg-destructive animate-pulse' : 'bg-primary'}`}
              >
                <Mic className="w-16 h-16 text-white" />
              </button>
              <div className="text-center space-y-2">
                <span className={`text-sm font-bold uppercase tracking-[0.3em] ${isListening ? 'text-destructive' : 'text-primary'}`}>
                  {isListening ? "🔴 Listening..." : "Tap to Speak"}
                </span>
                <p className="text-white/30 text-[10px] font-bold uppercase tracking-widest">Supported: EN | HI | KN | TA | TE</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8 relative z-10">
              <div className="space-y-3">
                <Label className="text-white/40 font-bold uppercase tracking-[0.2em] text-[10px]">Incident Description</Label>
                <Textarea 
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g. Smoke visible near the valley north of Chamoli village..." 
                  className="glass-panel border-white/10 text-white min-h-[160px] rounded-3xl p-6 focus:border-primary/50 transition-colors"
                />
              </div>

              <div className="space-y-4">
                <Label className="text-white/40 font-bold uppercase tracking-[0.2em] text-[10px]">Urgency Level</Label>
                <RadioGroup value={urgency} onValueChange={setUrgency} className="grid grid-cols-3 gap-3">
                  <UrgencyItem value="low" color="yellow" label="Smoke" />
                  <UrgencyItem value="medium" color="orange" label="Likely Fire" />
                  <UrgencyItem value="high" color="red" label="Active Fire" />
                </RadioGroup>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="glass-panel p-6 rounded-3xl border-white/5 flex items-center gap-4 group hover:border-primary/20 transition-all">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] text-white/40 font-bold uppercase block">Location</span>
                    <span className="text-xs text-white font-bold">{location ? "GPS LOCKED" : "LOCKING..."}</span>
                  </div>
                </div>
                <div className="glass-panel p-6 rounded-3xl border-white/5 flex items-center gap-4 opacity-50 cursor-not-allowed">
                  <Camera className="text-white/40 w-5 h-5" />
                  <div>
                    <span className="text-[10px] text-white/40 font-bold uppercase block">Photo Proof</span>
                    <span className="text-xs text-white/40 font-bold uppercase">SECURE UPLOAD</span>
                  </div>
                </div>
              </div>

              <Button type="submit" disabled={isSubmitting || !description} className="w-full bg-primary h-16 rounded-3xl font-bold text-xl hover:shadow-[0_0_50px_rgba(255,92,26,0.4)] transition-all gap-3 group">
                {isSubmitting ? <Loader2 className="w-6 h-6 animate-spin" /> : <Send className="w-6 h-6 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />}
                Report Incident
              </Button>
            </form>
          </div>
        </section>

        <section className="space-y-16">
          <div className="space-y-6">
            <h2 className="text-4xl font-headline font-bold text-white tracking-tight">Mission Execution</h2>
            <div className="grid gap-6">
              <StepCard num="01" title="Telemetry Lock" desc="Your report is instantly GPS-tagged and encrypted." />
              <StepCard num="02" title="AI Validation" desc="Gemini classifies smoke type and urgency using vision-logic." />
              <StepCard num="03" title="Tactical Routing" desc="Matched to the exact Range Officer covering your coordinates." />
              <StepCard num="04" title="Verified Response" desc="Rangers are dispatched via Agni Command dashboard." />
            </div>
          </div>

          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold uppercase tracking-[0.3em] text-white/40">Verified Local Intel</h3>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                <span className="text-[10px] font-bold text-primary uppercase">Live Feed</span>
              </div>
            </div>
            <div className="space-y-4">
              {recentReports.length > 0 ? recentReports.map((report: any) => (
                <div key={report.id} className="liquid-glass p-6 rounded-3xl border-white/5 animate-in slide-in-from-top duration-700 scan-line group">
                  <div className="flex justify-between items-start mb-4">
                    <Badge className="bg-white/10 text-white/60 border-none text-[8px]">SOURCE: CITIZEN</Badge>
                    <span className="text-[9px] text-white/20 font-bold">RECENT</span>
                  </div>
                  <p className="text-sm text-white/70 leading-relaxed italic group-hover:text-white transition-colors">"{report.description}"</p>
                </div>
              )) : (
                <div className="text-center py-20 opacity-20">
                  <MapIcon className="w-16 h-16 mx-auto mb-4" />
                  <p className="text-xs font-bold uppercase tracking-widest">Awaiting Grid Intel</p>
                </div>
              )}
            </div>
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
      <Label 
        htmlFor={value}
        className={`flex flex-col items-center justify-center h-24 rounded-2xl border-2 cursor-pointer transition-all ${colors[color]} hover:bg-white/5 font-bold uppercase text-[9px] tracking-tighter text-center px-2`}
      >
        {label}
      </Label>
    </div>
  );
}

function StepCard({ num, title, desc }: { num: string; title: string; desc: string }) {
  return (
    <div className="glass-panel p-8 rounded-3xl border-white/5 flex gap-6 group hover:border-primary/20 transition-all">
      <div className="text-3xl font-headline font-bold text-primary/20 group-hover:text-primary transition-colors">{num}</div>
      <div className="space-y-2">
        <h4 className="text-white font-bold text-lg">{title}</h4>
        <p className="text-white/40 text-sm leading-relaxed">{desc}</p>
      </div>
    </div>
  );
}

function Shield({ className, ...props }: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} {...props}><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/></svg>
  );
}
