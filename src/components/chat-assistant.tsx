'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Send, X, Sparkles, Volume2, Loader2, MessageSquare, Bot, User, Trash2, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { voiceAssistant } from '@/ai/flows/voice-assistant-flow';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';

type Message = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  audio?: string;
  redirectTo?: string;
};

export function ChatAssistant() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [isThinking, setIsThinking] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      const scrollContainer = scrollRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (scrollContainer) {
        scrollContainer.scrollTop = scrollContainer.scrollHeight;
      }
    }
  }, [messages, isThinking]);

  const toggleAssistant = () => setIsOpen(!isOpen);

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!input.trim() || isThinking) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMsg]);
    const currentInput = input;
    setInput("");
    setIsThinking(true);

    try {
      const result = await voiceAssistant({ query: currentInput });
      
      const assistantMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: result.text,
        timestamp: new Date(),
        audio: result.audio,
        redirectTo: result.redirectTo
      };

      setMessages(prev => [...prev, assistantMsg]);
      
      // Auto-play audio if returned
      if (assistantMsg.audio && audioRef.current) {
        audioRef.current.src = assistantMsg.audio;
        audioRef.current.play().catch(err => console.warn("Audio play blocked:", err));
      }

      // Handle auto-navigation if the AI suggests it
      if (assistantMsg.redirectTo) {
        setTimeout(() => {
          router.push(assistantMsg.redirectTo!);
          // Optional: Close assistant on navigation
          // setIsOpen(false);
        }, 1500);
      }

    } catch (error) {
      console.error("Assistant error:", error);
      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: "I'm having trouble connecting to the intelligence grid. Please check your signal.",
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsThinking(false);
    }
  };

  const clearChat = () => setMessages([]);

  const playAudio = (audio: string) => {
    if (audioRef.current) {
      audioRef.current.src = audio;
      audioRef.current.play();
    }
  };

  return (
    <>
      {/* Floating Toggle Button */}
      <div className="fixed bottom-8 right-8 z-[100]">
        <button
          onClick={toggleAssistant}
          className={cn(
            "w-16 h-16 rounded-full flex items-center justify-center transition-all duration-500 shadow-2xl hover:scale-110 border border-white/10",
            isOpen ? "bg-destructive text-white" : "bg-primary text-white"
          )}
        >
          {isOpen ? <X className="w-8 h-8" /> : <MessageSquare className="w-8 h-8" />}
          {!isOpen && <span className="absolute -top-1 -right-1 w-4 h-4 bg-accent rounded-full animate-ping" />}
        </button>
      </div>

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-28 right-8 w-[90vw] max-w-[400px] h-[600px] z-[90] flex flex-col liquid-glass rounded-[2.5rem] border-primary/20 shadow-2xl animate-in slide-in-from-bottom-10 fade-in duration-500 overflow-hidden">
          {/* Header */}
          <header className="p-6 border-b border-white/5 bg-primary/10 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center border border-primary/30">
                <Sparkles className="w-5 h-5 text-primary animate-pulse" />
              </div>
              <div>
                <h3 className="text-white font-headline font-bold text-sm tracking-tight leading-none">AGNI AI</h3>
                <p className="text-[8px] text-primary font-bold uppercase tracking-[0.3em] mt-1">Tactical Agent</p>
              </div>
            </div>
            <button onClick={clearChat} className="text-white/20 hover:text-destructive transition-colors p-2"><Trash2 className="w-4 h-4" /></button>
          </header>

          {/* Messages Area */}
          <ScrollArea className="flex-1 p-6" ref={scrollRef}>
            <div className="space-y-6">
              {messages.length === 0 && (
                <div className="text-center py-20 space-y-4 opacity-30">
                  <Bot className="w-12 h-12 mx-auto text-primary" />
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] max-w-[200px] mx-auto">
                    Command established. Ask about fire risk or say "I want to report smoke."
                  </p>
                </div>
              )}
              {messages.map((msg) => (
                <div key={msg.id} className={cn(
                  "flex flex-col max-w-[85%] gap-2",
                  msg.role === 'user' ? "ml-auto items-end" : "items-start"
                )}>
                  <div className={cn(
                    "p-4 rounded-2xl text-[11px] leading-relaxed",
                    msg.role === 'user' 
                      ? "bg-primary text-white rounded-tr-none shadow-lg" 
                      : "glass-panel border-white/5 text-white/90 rounded-tl-none"
                  )}>
                    {msg.content}
                    
                    {msg.redirectTo && (
                      <div className="mt-3 p-2 bg-white/5 rounded-lg border border-white/10 flex items-center justify-between">
                        <span className="text-[9px] font-bold text-primary uppercase">Redirecting...</span>
                        <ArrowRight className="w-3 h-3 text-primary animate-pulse" />
                      </div>
                    )}

                    {msg.audio && (
                      <button 
                        onClick={() => playAudio(msg.audio!)} 
                        className="mt-3 flex items-center gap-2 text-[8px] font-bold uppercase tracking-widest text-primary hover:text-white transition-colors"
                      >
                        <Volume2 className="w-3 h-3" /> Replay Audio
                      </button>
                    )}
                  </div>
                  <span className="text-[6px] text-white/20 font-bold uppercase tracking-widest px-1">
                    {msg.role === 'user' ? 'Transmission' : 'Agni Intel'} • {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              ))}
              {isThinking && (
                <div className="flex items-start gap-3">
                  <div className="glass-panel p-4 rounded-2xl rounded-tl-none flex items-center gap-2">
                    <Loader2 className="w-3 h-3 text-primary animate-spin" />
                    <span className="text-[8px] font-bold text-primary uppercase tracking-widest animate-pulse">Analyzing Telemetry...</span>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>

          {/* Input Area */}
          <form onSubmit={handleSend} className="p-6 bg-black/40 border-t border-white/5 shrink-0">
            <div className="relative group">
              <Input 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type command (e.g. 'I want to report fire')"
                className="glass-panel border-white/10 text-white rounded-full pr-12 h-12 text-[10px] font-medium placeholder:text-white/20 focus:ring-primary/30 transition-all border-none bg-white/5"
                disabled={isThinking}
              />
              <button 
                type="submit"
                disabled={!input.trim() || isThinking}
                className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center disabled:opacity-30 disabled:grayscale transition-all hover:scale-110 active:scale-95 shadow-lg"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="text-[6px] text-white/10 font-bold uppercase tracking-[0.5em] text-center mt-3">
              Encrypted AI Link • Gemini 1.5 PRO
            </p>
          </form>
          <audio ref={audioRef} className="hidden" />
        </div>
      )}
    </>
  );
}