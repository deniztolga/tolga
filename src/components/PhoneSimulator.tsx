import React, { useState, useEffect, useRef } from "react";
import { Mic, MicOff, Play, Pause, Volume2, Send, Sparkles, BookOpen, Clock, Users, ArrowUpRight, Check, History, Layers } from "lucide-react";
import { MeetingNote, RecordingSegment } from "../types";
import { SPEAKER_CONFIGS } from "../data";

interface PhoneSimulatorProps {
  meetingNotes: MeetingNote[];
  isRecording: boolean;
  recordingTime: number;
  onStartRecording: () => void;
  onStopRecording: () => void;
  onQuery: (text: string) => Promise<{ answer: string; spokenText: string; playSegmentId?: string }>;
  chatHistory: { sender: "user" | "brain"; text: string; segmentId?: string }[];
  onPlaySegment: (segment: RecordingSegment) => void;
  playingSegmentId: string | null;
  onLoadDemo: () => void;
  onSelectMeeting: (id: string) => void;
  selectedMeetingId: string;
}

export default function PhoneSimulator({
  meetingNotes,
  isRecording,
  recordingTime,
  onStartRecording,
  onStopRecording,
  onQuery,
  chatHistory,
  onPlaySegment,
  playingSegmentId,
  onLoadDemo,
  onSelectMeeting,
  selectedMeetingId
}: PhoneSimulatorProps) {
  const [activeTab, setActiveTab] = useState<"record" | "assistant" | "history">("record");
  const [queryText, setQueryText] = useState("");
  const [isQuerying, setIsQuerying] = useState(false);
  const [selectedRole, setSelectedRole] = useState<"ceo" | "engineer" | "pm">("ceo");
  const [syncedJira, setSyncedJira] = useState<{ [key: string]: boolean }>({});
  const [syncedAsana, setSyncedAsana] = useState<{ [key: string]: boolean }>({});
  const chatEndRef = useRef<HTMLDivElement>(null);
  const selectedNote = meetingNotes.find(m => m.id === selectedMeetingId) || meetingNotes[0];

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory]);

  const handleQuerySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!queryText.trim()) return;
    
    const userMsg = queryText;
    setQueryText("");
    setIsQuerying(true);
    await onQuery(userMsg);
    setIsQuerying(false);
  };

  const handleQuickQuestion = async (qt: string) => {
    setIsQuerying(true);
    await onQuery(qt);
    setIsQuerying(false);
  };

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remaining = secs % 60;
    return `${mins.toString().padStart(2, "0")}:${remaining.toString().padStart(2, "0")}`;
  };

  // Waveform heights for simulation
  const waveHeights = [12, 24, 48, 32, 16, 40, 56, 42, 28, 14, 30, 50, 60, 44, 20, 36, 48, 16];

  return (
    <div id="phone-container" className="relative w-[370px] h-[780px] bg-[#1E293B] rounded-[48px] p-3 shadow-2xl border-4 border-slate-700/50 flex flex-col overflow-hidden select-none">
      
      {/* Phone Notch/Island */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 w-32 h-6 bg-[#0F172A] rounded-2xl flex items-center justify-center z-50">
        <div className="w-3 h-3 rounded-full bg-slate-800 absolute left-4" />
        <div className="w-12 h-1 bg-slate-800 rounded-full" />
      </div>

      {/* Screen Container */}
      <div className="w-full h-full bg-[#0F172A] rounded-[38px] overflow-hidden flex flex-col relative pt-8 pb-4 text-slate-100">
        
        {/* Status Bar */}
        <div className="px-6 py-2 flex justify-between items-center text-[11px] font-medium text-slate-400 z-10">
          <span>10:54</span>
          <div className="flex gap-2">
            <span>5G</span>
            <span>%88</span>
          </div>
        </div>

        {/* Dynamic header depending on the active mode */}
        <div className="px-5 pt-2 pb-3 border-b border-slate-700/50 shrink-0 bg-[#1E293B]">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-[10px] text-slate-400 uppercase tracking-widest font-mono">MOBİL KONTROL</p>
              <h1 className="text-lg font-bold tracking-tight text-white flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-sky-400" />
                BrainAsistan
              </h1>
            </div>
            {isRecording && (
              <div className="flex flex-col items-end gap-1">
                <span className="flex items-center gap-1.5 bg-red-950 text-red-400 text-[10px] px-2 py-0.5 rounded-full border border-red-800/60 animate-pulse animate-duration-1000">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                  DİNLİYOR
                </span>
                <span className="text-[7.5px] font-mono text-emerald-400 bg-emerald-950/40 px-1 rounded border border-emerald-900/40">
                  Foreground Active
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 overflow-y-auto px-4 py-3 bg-[#0F172A]/40">
          
          {/* TAB 1: RECORD AREA */}
          {activeTab === "record" && (
            <div className="flex flex-col h-full justify-between gap-4">
              
              {/* Voice Visualizer Area */}
              <div className="bg-slate-900 border border-slate-700/50 rounded-2xl p-5 flex flex-col items-center justify-center text-center flex-1 relative overflow-hidden group shadow-inner">
                <div className="absolute top-2 left-2 text-[8px] uppercase tracking-wide font-mono text-sky-400/80">Ses Algılayıcı v2.5</div>
                
                {isRecording ? (
                  <div className="flex flex-col items-center justify-center gap-4">
                    {/* Pulsing Outer Rings */}
                    <div className="relative flex items-center justify-center">
                      <div className="absolute w-24 h-24 rounded-full bg-red-500/20 animate-ping" />
                      <div className="absolute w-20 h-20 rounded-full bg-red-500/30 animate-pulse" />
                      <div className="w-16 h-16 rounded-full bg-red-600 flex items-center justify-center shadow-lg shadow-red-950">
                        <Mic className="w-8 h-8 text-white" />
                      </div>
                    </div>
                    
                    <div>
                      <p className="text-sm font-semibold tracking-wide">Ortam Dinleniyor</p>
                      <p className="text-[11px] text-slate-400 mt-1">Kim konuşursa ismi otomatik eşleşecek.</p>
                      <p className="text-2xl font-mono font-bold text-red-500 tracking-wider mt-2 bg-red-950/30 px-3 py-1 rounded-lg inline-block border border-red-900/40">
                        {formatTime(recordingTime)}
                      </p>
                    </div>

                    {/* Dynamic Sound Wave Elements */}
                    <div className="flex items-center gap-1.5 h-16 px-4 mt-2">
                      {waveHeights.map((h, i) => (
                        <div
                          key={i}
                          className="w-1 bg-gradient-to-t from-sky-500 to-indigo-400 rounded-full transition-all duration-150"
                          style={{
                            height: isRecording 
                              ? `${Math.max(4, h * (0.4 + Math.random() * 0.8))}px` 
                              : "4px"
                          }}
                        />
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center gap-3">
                    <div className="w-14 h-14 rounded-full bg-[#0F172A] border border-slate-700/50 flex items-center justify-center text-slate-400 group-hover:text-white transition-colors">
                      <MicOff className="w-6 h-6 " />
                    </div>
                    <div>
                      <p className="text-sm font-medium">Asistan Beklemede</p>
                      <p className="text-xs text-slate-400 mt-1 max-w-[220px] mx-auto leading-relaxed">
                        Toplantıyı veya ortamı dinletmek için aşağıdaki dev "Kaydı Başlat" mekanizmasını çalıştırın.
                      </p>
                    </div>

                    {/* Pre-recorded Loader (Ahmet vs Elif) */}
                    <div className="mt-4 p-2.5 bg-[#0F172A]/80 rounded-xl border border-slate-700/50 max-w-[240px]">
                      <p className="text-[10px] text-slate-500 font-mono text-left mb-1.5 uppercase font-semibold">Test için hazır toplantı:</p>
                      <p className="text-xs text-slate-300 font-semibold text-left truncate">Nova-X Tasarım Entegrasyonu</p>
                      <button 
                        onClick={onLoadDemo} 
                        className="mt-2 text-[10px] bg-sky-600 hover:bg-sky-500 text-white font-bold px-3 py-1.5 rounded-md flex items-center justify-center gap-1 w-full transition-colors cursor-pointer"
                      >
                        <Layers className="w-3 h-3 text-sky-200" /> Hazır Verileri Yükle
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Record Toggle Button */}
              <div className="flex flex-col gap-2 shrink-0">
                {isRecording ? (
                  <button
                    onClick={onStopRecording}
                    className="w-full bg-red-600 hover:bg-red-700 active:scale-[0.98] text-white font-bold py-3.5 rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-red-950/40 transition-all cursor-pointer"
                  >
                    <span className="w-2.5 h-2.5 rounded-full bg-white animate-ping" />
                    Kaydı Tamamla ve Derle
                  </button>
                ) : (
                  <button
                    onClick={onStartRecording}
                    className="w-full bg-sky-600 hover:bg-sky-500 active:scale-[0.98] text-white font-bold py-3.5 rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-sky-600/30 transition-all cursor-pointer"
                  >
                    <Mic className="w-5 h-5" />
                    Ortamı Dinlemeye Başla
                  </button>
                )}
                
                <p className="text-[9px] text-slate-500 text-center leading-relaxed font-mono">
                  *PyAudio yerine modern web tarayıcısı ses kartı ve server-side Gemini 3.5 entegrasyonu kuruludur.
                </p>
              </div>
            </div>
          )}

          {/* TAB 2: AI ASSISTANT CHATROOM */}
          {activeTab === "assistant" && (
            <div className="flex flex-col h-full bg-[#0F172A]/40 rounded-2xl p-2 pb-0 flex-1 relative gap-3">
              
              {/* Scrollable messages */}
              <div className="flex-1 overflow-y-auto space-y-3 p-2 h-[340px]">
                {chatHistory.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-center p-4">
                    <div className="w-12 h-12 bg-sky-950/30 border border-sky-800/50 rounded-full flex items-center justify-center mb-3">
                      <Sparkles className="w-6 h-6 text-sky-400 animate-pulse" />
                    </div>
                    <p className="text-xs font-semibold text-white">Yapay Zeka Hazır • "Hey Brain"</p>
                    <p className="text-[10px] text-slate-400 mt-2 max-w-[200px] leading-relaxed">
                      "Ahmet Nova-X hakkında ne dedi?" veya "Hani şuradaki proje neydi?" gibi sorular sorun.
                    </p>
                  </div>
                ) : (
                  chatHistory.map((chat, idx) => (
                    <div
                      key={idx}
                      className={`flex ${chat.sender === "user" ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                          chat.sender === "user"
                            ? "bg-slate-800 text-white rounded-br-none"
                            : "bg-gradient-to-br from-slate-950 to-slate-900 text-slate-100 border border-slate-800 rounded-bl-none shadow-md"
                        }`}
                      >
                        {chat.sender === "brain" && (
                          <div className="flex items-center gap-2 text-[9px] font-bold text-sky-400 tracking-wider uppercase mb-1">
                            <Sparkles className="w-3 h-3 text-sky-400" /> BRAIN ASİSTAN
                          </div>
                        )}
                        <p>{chat.text}</p>
                        
                        {/* Audio Segment play button trigger inside chat */}
                        {chat.segmentId && (
                          <button
                            onClick={() => {
                              // Find segment and play
                              const seg = meetingNotes
                                .flatMap(n => n.segments)
                                .find(s => s.id === chat.segmentId);
                              if (seg) onPlaySegment(seg);
                            }}
                            className={`mt-2 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-bold bg-sky-600 hover:bg-sky-500 text-white transition-colors cursor-pointer w-fit ${
                              playingSegmentId === chat.segmentId ? "border border-sky-400 animate-pulse" : ""
                            }`}
                          >
                            {playingSegmentId === chat.segmentId ? (
                              <>
                                <Volume2 className="w-3.5 h-3.5 animate-bounce" /> Ahmet'in İtirazını Çalıyor...
                              </>
                            ) : (
                              <>
                                <Play className="w-3 h-3 fill-current text-white" /> Ahmet'in Ses Kaydını Dinlet
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
                {isQuerying && (
                  <div className="flex justify-start">
                    <div className="bg-[#1E293B] rounded-2xl rounded-bl-none p-3 text-xs text-slate-400 border border-slate-700/50 flex items-center gap-2">
                      <div className="flex gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-sky-500 animate-bounce" style={{ animationDelay: "0ms" }} />
                        <span className="w-1.5 h-1.5 rounded-full bg-sky-500 animate-bounce" style={{ animationDelay: "150ms" }} />
                        <span className="w-1.5 h-1.5 rounded-full bg-sky-500 animate-bounce" style={{ animationDelay: "300ms" }} />
                      </div>
                      <span>Bulut işlemcisi düşünüyor...</span>
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Sample Prompt Shortcuts */}
              <div className="px-1 py-1 flex flex-col gap-1.5 max-h-24 overflow-y-auto border-t border-slate-700/50 shrink-0">
                <p className="text-[8px] text-slate-500 font-bold uppercase tracking-wider">Hızlı Sorular:</p>
                <div className="flex flex-wrap gap-1">
                  <button
                    onClick={() => handleQuickQuestion("Hani şuradaki proje vardı ya, neydi onun adı?")}
                    className="text-[9px] bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 px-2 py-1 rounded-full cursor-pointer hover:border-slate-600"
                  >
                    🔍 Hani şuradaki proje varya adı neydi?
                  </button>
                  <button
                    onClick={() => handleQuickQuestion("Ahmet bu proje hakkında ne demişti?")}
                    className="text-[9px] bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 px-2 py-1 rounded-full cursor-pointer hover:border-slate-600"
                  >
                    👤 Ahmet bu konuda ne dedi?
                  </button>
                  <button
                    onClick={() => handleQuickQuestion("Lütfen Ahmet'in bu konuyla ilgili ses kaydını sesli dinletir misin?")}
                    className="text-[9px] bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 px-2 py-1 rounded-full cursor-pointer hover:border-slate-600"
                  >
                    🎙️ Ahmet'in ses kaydını dinlet
                  </button>
                </div>
              </div>

              {/* Chat Input form */}
              <form onSubmit={handleQuerySubmit} className="flex gap-2 p-1.5 border-t border-slate-700/50 items-center shrink-0">
                <input
                  type="text"
                  value={queryText}
                  onChange={(e) => setQueryText(e.target.value)}
                  placeholder="Asistana mırıldanın..."
                  disabled={isQuerying}
                  className="flex-1 bg-[#0F172A] border border-slate-700 focus:outline-none focus:border-sky-500/80 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500"
                />
                <button
                  type="submit"
                  disabled={isQuerying || !queryText.trim()}
                  className="bg-sky-600 disabled:opacity-40 hover:bg-sky-500 text-white font-bold p-2 rounded-xl transition-all cursor-pointer flex items-center justify-center animate-duration-300"
                >
                  <Send className="w-4 h-4 text-white" />
                </button>
              </form>
            </div>
          )}

          {/* TAB 3: MEETING HISTORY LIST */}
          {activeTab === "history" && (
            <div className="flex flex-col h-full gap-3">
              <p className="text-[10px] text-slate-400 font-mono font-bold uppercase tracking-wider mb-1">Mevcut Toplantılar ({meetingNotes.length})</p>
              
              {/* Meeting Selectors */}
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {meetingNotes.map((note) => (
                  <div
                    key={note.id}
                    onClick={() => onSelectMeeting(note.id)}
                    className={`p-3 rounded-xl border transition-all cursor-pointer ${
                      selectedMeetingId === note.id
                        ? "bg-slate-800/80 border-sky-500/50 shadow-md"
                        : "bg-slate-900/60 border-slate-800 hover:bg-slate-850"
                    }`}
                  >
                    <div className="flex justify-between items-start gap-1">
                      <h4 className="text-xs font-semibold text-white line-clamp-1">{note.title}</h4>
                      {selectedMeetingId === note.id && <Check className="w-3.5 h-3.5 text-sky-400 shrink-0 mt-0.5" />}
                    </div>
                    
                    <div className="flex items-center gap-2 mt-1.5 text-[10px] text-slate-400">
                      <Clock className="w-3 h-3 shrink-0 text-sky-400" />
                      <span>{note.date}</span>
                    </div>

                    <div className="flex flex-wrap gap-1 mt-2">
                      {note.projects.map((p, pIdx) => (
                        <span key={pIdx} className="text-[8px] bg-sky-500/10 text-sky-400 px-1.5 py-0.5 rounded border border-sky-500/20">
                          {p}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Display details of active note */}
              {selectedNote && (
                <div className="flex-1 bg-[#0F172A]/70 rounded-xl p-3 border border-slate-700/50 flex flex-col gap-3 overflow-y-auto">
                  <p className="text-[8px] tracking-wide text-sky-400 font-bold uppercase">SEÇİLİ NOT DETAYI VE SES PARÇALARI</p>
                  
                  {/* Summary card with Role Switcher & Sentiment */}
                  <div className="bg-[#1E293B]/60 p-3 rounded-lg border border-slate-700/50 space-y-2">
                    <div className="flex justify-between items-center border-b border-slate-705 pb-1.5">
                      <p className="text-[9px] font-bold text-sky-400 uppercase tracking-widest flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-sky-400 font-bold" /> Özet Kişiselleştirme
                      </p>
                      
                      <div className="flex bg-[#0F172A] p-0.5 rounded border border-slate-805 shrink-0">
                        {(["ceo", "engineer", "pm"] as const).map((r) => (
                          <button
                            key={r}
                            onClick={() => setSelectedRole(r)}
                            className={`px-1.5 py-0.5 rounded-[3px] text-[8px] font-bold uppercase transition-all cursor-pointer ${
                              selectedRole === r
                                ? "bg-sky-600 text-white"
                                : "text-slate-400 hover:text-slate-200"
                            }`}
                          >
                            {r === "ceo" ? "CEO" : r === "engineer" ? "Müh" : "PM"}
                          </button>
                        ))}
                      </div>
                    </div>

                    <p className="text-[10px] text-slate-300 leading-relaxed text-justify">
                      {selectedNote.roleSummaries ? selectedNote.roleSummaries[selectedRole] : (
                        selectedRole === "ceo" ? `[CEO] ${selectedNote.summary}` :
                        selectedRole === "engineer" ? `[Teknik] Toplantı kapsamında sistem mimarisi ve teknik sözlük entegrasyonu doğrulandı.` :
                        `[PM] ${selectedNote.summary} Aksiyonlar sprint listesine atanmıştır.`
                      )}
                    </p>

                    {selectedNote.sentiment && (
                      <div className="flex items-center gap-1.5 text-[9px] bg-[#0F172A] border border-slate-800 p-1 rounded-lg text-slate-400 mt-1">
                        <span className={`w-1.5 h-1.5 rounded-full ${
                          selectedNote.sentiment === "positive" ? "bg-emerald-400" :
                          selectedNote.sentiment === "negative" ? "bg-red-400" :
                          selectedNote.sentiment === "mixed" ? "bg-amber-400" : "bg-blue-400"
                        }`} />
                        <span className="font-semibold text-slate-405">Duygu:</span> 
                        <span className="uppercase text-sky-400 font-extrabold font-mono">
                          {selectedNote.sentiment === "positive" ? "Pozitif 😊" :
                           selectedNote.sentiment === "negative" ? "Kritik / Çatışmalı 😡" :
                           selectedNote.sentiment === "mixed" ? "Kararsız 🤝" : "Nötr / Odaklanmış 😐"}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Action Items integration on mobile */}
                  <div className="p-2.5 bg-slate-900/60 border border-slate-800 rounded-xl space-y-2">
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest font-mono">AKSİYON ENTEGRASYONLARI</p>
                    <div className="flex flex-col gap-1.5">
                      {(selectedNote.id === "meeting_nova_x" ? [
                        { id: "act_m_1", text: "Elif'in saat bento grid tasarımı için A/B prototipi çıkarılacak." },
                        { id: "act_m_2", text: "Can liderliğinde bütçe planlaması sonlandırılacak." }
                      ] : selectedNote.id === "meeting_smart_city" ? [
                        { id: "act_m_3", text: "AI kameraları için Edge AI birimi seçilecek." },
                        { id: "act_m_4", text: "WebSocket hatları tasarlanacak." }
                      ] : [
                        { id: "act_m_gen", text: "Asistan toplantı çıktılarını Jira/Asana'ya aktar." }
                      ]).map((item) => (
                        <div key={item.id} className="p-2 bg-slate-950/40 rounded-lg border border-slate-800/60 flex flex-col gap-1">
                          <p className="text-[10px] text-slate-300 leading-tight">✓ {item.text}</p>
                          <div className="flex gap-1 pt-0.5">
                            <button
                              onClick={() => setSyncedJira(prev => ({ ...prev, [item.id]: true }))}
                              disabled={syncedJira[item.id]}
                              className={`px-2 py-0.5 rounded text-[8px] font-bold cursor-pointer transition-colors ${
                                syncedJira[item.id] ? "bg-sky-950/40 text-sky-400 border border-sky-900/60" : "bg-slate-800 text-slate-400 hover:text-white"
                              }`}
                            >
                              {syncedJira[item.id] ? "Jira'da ✓" : "Jira Push"}
                            </button>
                            <button
                              onClick={() => setSyncedAsana(prev => ({ ...prev, [item.id]: true }))}
                              disabled={syncedAsana[item.id]}
                              className={`px-2 py-0.5 rounded text-[8px] font-bold cursor-pointer transition-colors ${
                                syncedAsana[item.id] ? "bg-rose-950/40 text-rose-400 border border-rose-900/60" : "bg-slate-800 text-slate-400 hover:text-white"
                              }`}
                            >
                              {syncedAsana[item.id] ? "Asana'da ✓" : "Asana Push"}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Speaker audio segment player */}
                  <div className="space-y-1.5">
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest flex items-center justify-between">
                      <span>Bölüm Sesleri</span>
                      <Users className="w-3 h-3 text-sky-400" />
                    </p>
                    
                    <div className="space-y-1 max-h-[140px] overflow-y-auto select-none">
                      {selectedNote.segments.map((seg) => {
                        const styleConfig = SPEAKER_CONFIGS[seg.speakerName as keyof typeof SPEAKER_CONFIGS] || SPEAKER_CONFIGS["Bilinmeyen Konuşmacı"];
                        const isCurrentPlaying = playingSegmentId === seg.id;
                        
                        return (
                          <div 
                            key={seg.id} 
                            className={`p-2 rounded-lg border text-left flex items-start gap-2 select-none hover:bg-[#1E293B]/55 transition-colors ${
                              isCurrentPlaying ? "border-sky-500 bg-sky-950/20" : "border-slate-700/50 bg-[#0F172A]/35"
                            }`}
                          >
                            <button
                              onClick={() => onPlaySegment(seg)}
                              className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 border transition-all cursor-pointer ${
                                isCurrentPlaying ? "bg-sky-600 border-sky-400 text-white animate-pulse" : "bg-[#0F172A] border-slate-700 text-slate-350 hover:bg-[#1E293B]"
                              }`}
                            >
                              {isCurrentPlaying ? (
                                <Volume2 className="w-3.5 h-3.5 text-white" />
                              ) : (
                                <Play className="w-3 h-3 fill-current ml-0.5 text-sky-400" />
                              )}
                            </button>

                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between">
                                <span className={`text-[10px] font-bold ${styleConfig.text}`}>{seg.speakerName}</span>
                                <span className="text-[9px] font-mono text-slate-500">{seg.timestamp}</span>
                              </div>
                              <p className="text-[11px] text-slate-300 mt-0.5 line-clamp-1">{seg.transcript}</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

        </div>

        {/* Dynamic Navigation Bar at bottom */}
        <div className="h-14 border-t border-slate-700/50 bg-[#1E293B] px-6 py-2 flex justify-between items-center z-10 select-none shrink-0">
          <button
            onClick={() => setActiveTab("record")}
            className={`flex flex-col items-center justify-center gap-1 cursor-pointer ${activeTab === "record" ? "text-sky-400" : "text-slate-500 hover:text-slate-300"}`}
          >
            <Mic className="w-5 h-5" />
            <span className="text-[9px] font-medium font-mono">DİNLEYİCİ</span>
          </button>

          <button
            onClick={() => setActiveTab("assistant")}
            className={`flex flex-col items-center justify-center gap-1 cursor-pointer ${activeTab === "assistant" ? "text-sky-400" : "text-slate-500 hover:text-slate-300"}`}
          >
            <div className="relative">
              <Sparkles className="w-5 h-5" />
              <div className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-sky-500 animate-ping" />
            </div>
            <span className="text-[9px] font-medium font-mono">HEY BRAIN</span>
          </button>

          <button
            onClick={() => setActiveTab("history")}
            className={`flex flex-col items-center justify-center gap-1 cursor-pointer ${activeTab === "history" ? "text-sky-400" : "text-slate-500 hover:text-slate-300"}`}
          >
            <History className="w-5 h-5" />
            <span className="text-[9px] font-medium font-mono">DERLEME</span>
          </button>
        </div>

        {/* Simulated Home Indicator Bar */}
        <div className="w-28 h-1 bg-slate-700 mx-auto mt-2 rounded-full shrink-0" />
      </div>
    </div>
  );
}
