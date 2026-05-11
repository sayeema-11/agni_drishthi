
'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Mic, X, Sparkles, Volume2, Loader2, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { voiceAssistant } from '@/ai/flows/voice-assistant-flow';
import { cn } from '@/lib/utils';

export function VoiceAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [response, setResponse] = useState("");
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const toggleAssistant = () => {
    setIsOpen(!isOpen);
    if (isOpen) {
      stopListening();
    }
  };

  const startListening = () => {
    if (!('webkitSpeechRecognition' in window)) {
      alert("Speech recognition not supported in this browser.");
      return;
    }

    const recognition = new (window as any).webkitSpeechRecognition();
    recognition.continuous = false;
    recognition.lang = 'en-IN';
    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    
    recognition.onresult = async (event: any) => {
      const text = event.results[0][0].transcript;
      setTranscript(text);
      handleVoiceQuery(text);
    };

    recognition.start();
  };

  const stopListening = () => {
    setIsListening(false);
  };

  const handleVoiceQuery = async (query: string) => {
    setIsThinking(true);
    try {
      const result = await voiceAssistant({ query });
      setResponse(result.text);
      
      if (audioRef.current) {
        audioRef.current.src = result.audio;
        audioRef.current.play();
      }
    } catch (error) {
      console.error("Voice Assistant Error:", error);
      setResponse("I encountered an error while processing your request.");
    } finally {
      setIsThinking(false);
    }
  };

  return (
    <>
      {/* Floating Pill Trigger */}
      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[100]">
        <button
          onClick={toggleAssistant}
          className={cn(
            "h-14 px-6 rounded-full glass-panel border-primary/40 flex items-center gap-3 transition-all duration-500 shadow-2xl hover:scale-105",
            isOpen ? "bg-primary text-white" : "text-primary bg-black/40"
          )}
        >
          <Sparkles className={cn("w-5 h-5", isOpen && "animate-pulse")} />
          <span className="font-bold text-sm tracking-wide uppercase">
            {isOpen ? "Close Assistant" : "Agni Assistant"}
          </span>
        </button>
      </div>

      {/* Assistant Overlay */}
      {isOpen && (
        <div className="fixed inset-0 bg-[#0a0f0a]/90 backdrop-blur-xl z-[90] flex flex-col items-center justify-center p-6 animate-in fade-in duration-500">
          <button 
            onClick={toggleAssistant}
            className="absolute top-8 right-8 text-white/40 hover:text-white transition-colors"
          >
            <X className="w-8 h-8" />
          </button>

          <div className="max-w-2xl w-full space-y-12 text-center">
            <div className="space-y-4">
              <div className="flex justify-center">
                <div className={cn(
                  "w-32 h-32 rounded-full flex items-center justify-center relative",
                  isListening ? "animate-pulse shadow-[0_0_60px_rgba(255,92,26,0.6)]" : "shadow-[0_0_30px_rgba(255,92,26,0.2)]"
                )}>
                  <div className="absolute inset-0 bg-primary/10 rounded-full animate-ping" />
                  <Mic className={cn("w-12 h-12 relative z-10", isListening ? "text-white" : "text-primary")} />
                </div>
              </div>
              <p className="text-white/60 font-bold uppercase tracking-widest text-xs">
                {isListening ? "Listening to your voice..." : isThinking ? "Agni AI is thinking..." : "Click below to talk to Agni"}
              </p>
            </div>

            <div className="space-y-8">
              {transcript && (
                <div className="glass-panel p-6 rounded-3xl border-white/5 animate-in slide-in-from-bottom-4">
                  <p className="text-white/40 text-[10px] font-bold uppercase mb-2">You said</p>
                  <p className="text-xl text-white font-medium italic">"{transcript}"</p>
                </div>
              )}

              {response && (
                <div className="glass-panel p-8 rounded-[2rem] border-primary/20 bg-primary/5 animate-in zoom-in-95 duration-500">
                  <div className="flex items-center gap-2 mb-4 justify-center">
                    <Volume2 className="text-primary w-5 h-5" />
                    <span className="text-primary font-bold text-xs uppercase tracking-widest">Assistant Response</span>
                  </div>
                  <p className="text-2xl text-white font-headline font-bold leading-tight">
                    {response}
                  </p>
                </div>
              )}
            </div>

            <div className="flex justify-center gap-6">
              {!isListening && !isThinking && (
                <Button 
                  onClick={startListening}
                  className="bg-primary hover:bg-primary/90 text-white font-bold rounded-full px-12 h-16 text-lg gap-2 shadow-2xl"
                >
                  <Mic className="w-5 h-5" /> Speak Now
                </Button>
              )}
              {isThinking && (
                <div className="flex items-center gap-3 text-primary font-bold">
                  <Loader2 className="w-6 h-6 animate-spin" />
                  ANALYZING SATELLITE DATA...
                </div>
              )}
            </div>
          </div>
          <audio ref={audioRef} className="hidden" />
        </div>
      )}
    </>
  );
}
