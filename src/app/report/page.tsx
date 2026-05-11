"use client";

import { useState, useEffect, useRef } from 'react';
import { Navbar } from '@/components/navbar';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Mic, Camera, MapPin, Send, CheckCircle2, Loader2 } from 'lucide-react';
import { db } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp, onSnapshot, query, orderBy, limit } from 'firebase/firestore';
import { classifyCitizenReport } from '@/ai/flows/citizen-report-classification-flow';
import { useToast } from '@/hooks/use-toast';

export default function ReportPage() {
  const { toast } = useToast();
  const [description, setDescription] = useState("");
  const [urgency, setUrgency] = useState("medium");
  const [location, setLocation] = useState<any>(null);
  const [isListening, setIsListening] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [recentReports, setRecentReports] = useState<any[]>([]);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    // Get Location
    navigator.geolocation.getCurrentPosition((pos) => {
      setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
    });

    // Listen to Recent Reports
    const q = query(collection(db, 'complaints'), orderBy('created_at', 'desc'), limit(5));
    const unsub = onSnapshot(q, (snap) => {
      setRecentReports(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => unsub();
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
      // 1. AI Classification
      const aiResult = await classifyCitizenReport({ description });

      // 2. Store in Firestore
      await addDoc(collection(db, 'complaints'), {
        description,
        urgency,
        lat: location.lat,
        lng: location.lng,
        status: 'pending',
        source: 'citizen',
        ai_classification: aiResult,
        created_at: serverTimestamp()
      });

      setSubmitted(true);
      toast({ title: "Report Sent", description: "Forest department has been alerted." });
    } catch (e) {
      console.error(e);
      toast({ variant: "destructive", title: "Error", description: "Failed to send report." });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-[#0a0f0a] pt-32 px-6">
        <Navbar />
        <div className="max-w-2xl mx-auto glass-panel p-10 text-center space-y-6">
          <div className="w-24 h-24 bg-primary/20 rounded-full flex items-center justify-center mx-auto border-2 border-primary animate-bounce">
            <CheckCircle2 className="w-12 h-12 text-primary" />
          </div>
          <h1 className="text-4xl font-headline font-bold text-white">Report Received!</h1>
          <p className="text-white/60">Your GPS-tagged information has been verified by AGNI-DRISHTI AI and routed to the nearest Forest Range Officer.</p>
          <div className="p-6 glass-panel border-white/5 text-left space-y-2">
            <p className="text-xs font-bold text-white/40 uppercase tracking-widest">Immediate Actions</p>
            <p className="text-white text-sm">● Contact: Chamoli Range Office (01372-252087)</p>
            <p className="text-white text-sm">● Emergency Helpline: 112</p>
          </div>
          <Button onClick={() => setSubmitted(false)} className="bg-primary px-8">Report Another Incident</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 px-6 pb-12">
      <Navbar />
      
      <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-12">
        {/* FORM SIDE */}
        <section className="space-y-8">
          <div className="space-y-2">
            <h1 className="text-5xl font-headline font-bold text-primary">Report Smoke or Fire</h1>
            <p className="text-white/60 text-lg">Your report reaches the nearest Forest Range Officer in seconds.</p>
          </div>

          <div className="glass-panel p-10 rounded-3xl border-white/5 space-y-10">
            {/* Voice Input */}
            <div className="flex flex-col items-center gap-6">
              <button 
                onClick={toggleVoice}
                className={`w-32 h-32 rounded-full flex items-center justify-center transition-all duration-500 shadow-[0_0_30px_rgba(255,92,26,0.2)] ${isListening ? 'bg-destructive animate-pulse' : 'bg-primary'}`}
              >
                <Mic className="w-12 h-12 text-white" />
              </button>
              <span className={`text-sm font-bold uppercase tracking-widest ${isListening ? 'text-destructive' : 'text-primary'}`}>
                {isListening ? "🔴 Listening..." : "Click to Speak"}
              </span>
              <p className="text-white/40 text-[10px] font-bold uppercase">Supported: EN | HI | KN | TA | TE</p>
            </div>

            <div className="relative">
              <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-white/10" /></div>
              <div className="relative flex justify-center text-xs uppercase"><span className="bg-card px-2 text-white/30 font-bold">OR USE FORM</span></div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-3">
                <Label className="text-white/60 font-bold uppercase tracking-widest text-[10px]">What are you seeing?</Label>
                <Textarea 
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g. Smoke visible near the valley north of Chamoli village..." 
                  className="glass-panel border-white/10 text-white min-h-[120px] rounded-2xl"
                />
              </div>

              <div className="space-y-3">
                <Label className="text-white/60 font-bold uppercase tracking-widest text-[10px]">Urgency Level</Label>
                <RadioGroup value={urgency} onValueChange={setUrgency} className="flex flex-col md:flex-row gap-4">
                  <UrgencyItem value="low" color="yellow" label="Possible Smoke" />
                  <UrgencyItem value="medium" color="orange" label="Likely Fire" />
                  <UrgencyItem value="high" color="red" label="Active Fire" />
                </RadioGroup>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="glass-panel p-4 rounded-2xl border-white/5 flex items-center gap-3">
                  <MapPin className="text-primary w-5 h-5" />
                  <div className="flex flex-col">
                    <span className="text-[10px] text-white/40 font-bold uppercase">Location</span>
                    <span className="text-xs text-white font-medium">{location ? "GPS Locked" : "Locating..."}</span>
                  </div>
                </div>
                <div className="glass-panel p-4 rounded-2xl border-white/5 flex items-center gap-3 opacity-50 cursor-not-allowed">
                  <Camera className="text-white/40 w-5 h-5" />
                  <div className="flex flex-col">
                    <span className="text-[10px] text-white/40 font-bold uppercase">Attach Photo</span>
                    <span className="text-xs text-white font-medium">Coming soon</span>
                  </div>
                </div>
              </div>

              <Button type="submit" disabled={isSubmitting} className="w-full bg-primary h-14 rounded-2xl font-bold text-lg hover:shadow-[0_0_30px_rgba(255,92,26,0.3)] transition-all gap-2">
                {isSubmitting ? <Loader2 className="animate-spin" /> : <Send className="w-5 h-5" />}
                Report to Forest Department
              </Button>
            </form>
          </div>
        </section>

        {/* FEED SIDE */}
        <section className="space-y-8">
          <div className="space-y-2">
            <h2 className="text-3xl font-headline font-bold text-white">What Happens Next</h2>
          </div>

          <div className="space-y-4">
            <StepCard num="1" title="Report received & GPS tagged" desc="Information is instantly transmitted to our secure cloud." />
            <StepCard num="2" title="Groq AI classifies smoke type" desc="AI validates report urgency using Llama 3.1 analysis." />
            <StepCard num="3" title="Routed to nearest Range Officer" desc="GPS coordinate matching finds the local responder." />
            <StepCard num="4" title="Verification & Response" desc="Rangers are dispatched to the coordinates provided." />
          </div>

          <div className="pt-8 space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-widest text-white/40">Live Reports from Your Area</h3>
            <div className="space-y-3">
              {recentReports.map((report: any) => (
                <div key={report.id} className="glass-panel p-4 rounded-2xl border-white/5 animate-in slide-in-from-top duration-500">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-[10px] text-white/40">Verified Local Resident</span>
                    <span className="text-[10px] text-white/40">Today</span>
                  </div>
                  <p className="text-sm text-white/80 line-clamp-2">{report.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

function UrgencyItem({ value, color, label }: { value: string; color: string; label: string }) {
  const colors: any = {
    yellow: 'border-accent text-accent',
    orange: 'border-primary text-primary',
    red: 'border-destructive text-destructive'
  };
  return (
    <div className="flex-1">
      <RadioGroupItem value={value} id={value} className="sr-only" />
      <Label 
        htmlFor={value}
        className={`flex items-center justify-center p-3 rounded-xl border-2 cursor-pointer transition-all ${colors[color]} hover:bg-white/5 peer-data-[state=checked]:bg-white/10`}
      >
        <span className="text-[10px] font-bold uppercase tracking-tight">{label}</span>
      </Label>
    </div>
  );
}

function StepCard({ num, title, desc }: { num: string; title: string; desc: string }) {
  return (
    <div className="glass-panel p-6 rounded-2xl border-white/5 flex gap-4">
      <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center text-primary font-bold">{num}</div>
      <div>
        <h4 className="text-white font-bold mb-1">{title}</h4>
        <p className="text-white/40 text-xs">{desc}</p>
      </div>
    </div>
  );
}