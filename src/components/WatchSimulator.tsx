import React, { useState, useEffect } from "react";
import { Mic, Sparkles, Volume2, Clock, Check, Bell, Loader } from "lucide-react";
import { MeetingNote } from "../types";

interface WatchSimulatorProps {
  isRecording: boolean;
  onStartRecording: () => void;
  onStopRecording: () => void;
  activeMeeting: MeetingNote | null;
  lastBrainAnswer: { text: string; spokenText: string } | null;
  recordingTime: number;
}

export default function WatchSimulator({
  isRecording,
  onStartRecording,
  onStopRecording,
  activeMeeting,
  lastBrainAnswer,
  recordingTime
}: WatchSimulatorProps) {
  const [time, setTime] = useState("");
  const [bpm, setBpm] = useState(72);
  const [showHaptic, setShowHaptic] = useState(false);
  const [hapticType, setHapticType] = useState("");

  useEffect(() => {
    if (isRecording) {
      setHapticType("Haptic: Tık 📳");
      setShowHaptic(true);
      const timer = setTimeout(() => setShowHaptic(false), 2000);
      return () => clearTimeout(timer);
    } else if (recordingTime > 0) {
      setHapticType("Haptic: Çift Tık 📳📳");
      setShowHaptic(true);
      const timer = setTimeout(() => setShowHaptic(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [isRecording]);

  // Tick current time
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const hrs = now.getHours().toString().padStart(2, "0");
      const mins = now.getMinutes().toString().padStart(2, "0");
      setTime(`${hrs}:${mins}`);
    };
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, []);

  // Simulate heart rate
  useEffect(() => {
    const interval = setInterval(() => {
      setBpm(prev => {
        const delta = Math.random() > 0.5 ? 1 : -1;
        const newBpm = prev + delta;
        return Math.max(65, Math.min(110, newBpm));
      });
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remaining = secs % 60;
    return `${mins}:${remaining.toString().padStart(2, "0")}`;
  };

  return (
    <div id="watch-container" className="flex flex-col items-center select-none">
      
      {/* Smartwatch Outer Case frame */}
      <div className="relative w-[310px] h-[310px] bg-neutral-800 rounded-full border-[10px] border-neutral-700 p-2.5 shadow-2xl flex items-center justify-center outline outline-offset-[-2px] outline-[2px] outline-neutral-900 group">
        
        {/* Watch physical crown button */}
        <div className="absolute right-[-14px] top-[140px] w-4 h-8 bg-gradient-to-b from-neutral-600 to-neutral-800 border-r border-t border-b border-neutral-950 rounded-r-md shadow z-20 hover:scale-x-95 active:scale-95 cursor-pointer" />
        
        {/* Watch secondary buttons */}
        <div className="absolute right-[-8px] top-[80px] w-2.5 h-5 bg-neutral-700 border-r border-neutral-950 rounded-r-sm z-20 cursor-pointer active:translate-x-[-1px]" />
        <div className="absolute right-[-8px] top-[210px] w-2.5 h-5 bg-neutral-700 border-r border-neutral-950 rounded-r-sm z-20 cursor-pointer active:translate-x-[-1px]" />

        {/* Watch Screen bezel */}
        <div className="relative w-full h-full rounded-full bg-neutral-950 overflow-hidden flex flex-col items-center justify-between p-4 px-6 border-4 border-neutral-900 shadow-inner">
          
          {/* Dynamic Watch Face Elements */}
          <div className="w-full flex justify-between items-center text-[10px] text-slate-500 font-mono tracking-wide shrink-0">
            <span className="flex items-center gap-0.5 text-[9px] text-red-500 font-bold">
              ❤️ {bpm} <span className="text-[7px] text-slate-500 font-normal">BPM</span>
            </span>
            <span className="text-[11px] font-bold text-white tracking-widest">{time || "10:54"}</span>
            <span className="flex items-center gap-0.5 text-sky-400 font-mono text-[8px]">
              🔋 94%
            </span>
          </div>

          {/* Floated Haptic Vibration simulator toast */}
          {showHaptic && (
            <div className="absolute top-[40px] bg-[#0F172A] border border-sky-400 text-sky-400 font-mono text-[9px] font-bold px-3 py-1 rounded-full animate-bounce shadow-md shadow-sky-950/80 z-50 flex items-center justify-center gap-1">
              <span>{hapticType}</span>
            </div>
          )}

          {/* Core Watch UI View */}
          <div className="flex-1 w-full flex flex-col items-center justify-center text-center mt-1 mb-1 relative overflow-y-auto px-2">
            
            {isRecording ? (
              <div className="flex flex-col items-center justify-center gap-1">
                {/* Wave circle */}
                <div className="relative flex items-center justify-center my-1">
                  <div className="absolute w-12 h-12 rounded-full bg-red-650/30 animate-ping" />
                  <div className="w-8 h-8 rounded-full bg-red-500 flex items-center justify-center border-2 border-white shadow">
                    <Mic className="w-4 h-4 text-white animate-pulse" />
                  </div>
                </div>
                <h3 className="text-[11px] font-bold text-red-400 uppercase tracking-widest leading-none">DİNLİYOR</h3>
                <p className="text-[14px] font-mono font-black text-white mt-0.5">{formatTime(recordingTime)}</p>
                
                <p className="text-[8px] text-slate-400 leading-tight mt-1 max-w-[150px]">
                  Saat mikrofonu aktif, sesler derlenecek.
                </p>
              </div>
            ) : lastBrainAnswer ? (
              <div className="flex flex-col items-center justify-center gap-1 p-1">
                <div className="flex items-center gap-1 bg-sky-950/40 px-1.5 py-0.5 rounded-full border border-sky-900/20">
                  <Sparkles className="w-2.5 h-2.5 text-sky-450" />
                  <span className="text-[7px] font-bold text-sky-400 font-mono uppercase tracking-widest">Hey Brain Yanıtı</span>
                </div>
                <p className="text-[10px] text-slate-200 mt-1 line-clamp-3 font-medium leading-relaxed">
                  "{lastBrainAnswer.spokenText}"
                </p>
                <div className="flex items-center gap-0.5 mt-1 text-[8px] text-slate-500">
                  <Volume2 className="w-3 h-3 text-sky-400 animate-pulse" />
                  <span>Seslendirildi</span>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center gap-1.5 py-2">
                <p className="text-[8px] text-slate-500 font-bold uppercase tracking-widest">AKILLI SAAT MODU</p>
                
                <button
                  onClick={onStartRecording}
                  className="w-14 h-14 rounded-full bg-gradient-to-br from-sky-500 to-indigo-500 border-2 border-sky-400 hover:scale-105 active:scale-95 cursor-pointer shadow-lg shadow-sky-500/30 flex items-center justify-center text-slate-900 mx-auto transition-transform"
                >
                  <Mic className="w-6 h-6 text-slate-900" />
                </button>
                
                <p className="text-[9px] text-slate-300 font-bold">"Hey Brain" Hazır</p>
                <p className="text-[7px] text-slate-500 max-w-[140px] leading-snug">
                  Dokunarak kaydı başlatın, dinlediği konuşmaları telefona aktarır.
                </p>
              </div>
            )}

          </div>

          {/* Watch Status indicator / action */}
          <div className="w-full shrink-0 flex flex-col items-center select-none">
            {isRecording ? (
              <button
                onClick={onStopRecording}
                className="text-[9px] bg-red-950 hover:bg-red-900 text-red-400 border border-red-800/60 font-bold px-3 py-1 rounded-full cursor-pointer hover:scale-105 active:scale-95 transition-all"
              >
                🔴 Durdur
              </button>
            ) : (
              <div className="text-[8px] text-slate-500 uppercase font-mono tracking-widest mt-1 flex items-center gap-1">
                <Check className="w-2.5 h-2.5 text-emerald-400" /> Eşleşti: Telefon L1
              </div>
            )}
          </div>

        </div>

      </div>

      <div className="text-[11px] text-slate-400 font-mono mt-3 bg-slate-900/60 border border-slate-750 p-2 px-4 rounded-full flex items-center gap-1.5">
        <Bell className="w-3 h-3 text-sky-400" /> Akıllı saat arayüz simülasyonu
      </div>
    </div>
  );
}
