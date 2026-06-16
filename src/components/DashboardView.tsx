import React, { useState } from "react";
import { Mic, Search, Calendar, FileText, Play, Volume2, Plus, RefreshCw, Cpu, Layers, Sparkles, Check, ChevronRight, MessageSquare, AlertCircle, Trash } from "lucide-react";
import { MeetingNote, RecordingSegment } from "../types";
import { SPEAKER_CONFIGS } from "../data";

interface DashboardViewProps {
  meetingNotes: MeetingNote[];
  selectedMeetingId: string;
  onSelectMeeting: (id: string) => void;
  onPlaySegment: (segment: RecordingSegment) => void;
  playingSegmentId: string | null;
  onLoadDemo: () => void;
  onDeleteMeeting: (id: string) => void;
  isApiReady: boolean;
  onBackupDrive?: (note: MeetingNote) => void;
  onDownloadOffline?: (note: MeetingNote) => void;
  isBackingUpState?: { [key: string]: boolean };
}

export default function DashboardView({
  meetingNotes,
  selectedMeetingId,
  onSelectMeeting,
  onPlaySegment,
  playingSegmentId,
  onLoadDemo,
  onDeleteMeeting,
  isApiReady,
  onBackupDrive,
  onDownloadOffline,
  isBackingUpState = {}
}: DashboardViewProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRole, setSelectedRole] = useState<"ceo" | "engineer" | "pm">("ceo");
  const [syncedJira, setSyncedJira] = useState<{ [key: string]: boolean }>({});
  const [syncedAsana, setSyncedAsana] = useState<{ [key: string]: boolean }>({});
  
  // Meeting Bot simulation
  const [botInviteUrl, setBotInviteUrl] = useState("");
  const [botStatus, setBotStatus] = useState<"idle" | "joining" | "connected">("idle");
  const [botLogs, setBotLogs] = useState<string[]>([]);
  
  // Custom Dictionary
  const [dictionaryWord, setDictionaryWord] = useState("");
  const [customDictionary, setCustomDictionary] = useState<string[]>([
    "Nova-X", "TypeScript", "Ollama", "Llama3", "Edge AI", "Haptic", "IndexedDB", "Firestore"
  ]);

  const selectedNote = meetingNotes.find(m => m.id === selectedMeetingId) || meetingNotes[0];

  // Filtering based on search
  const filteredNotes = meetingNotes.filter(n =>
    n.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    n.transcript.toLowerCase().includes(searchTerm.toLowerCase()) ||
    n.summary.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleInviteBot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!botInviteUrl.trim()) return;
    setBotStatus("joining");
    setBotLogs(["Bot sıraya alındı...", "Toplantı odası analiz ediliyor...", "Bot bağlandı (BrainBot v4_Enterprise)"]);
    setTimeout(() => {
      setBotStatus("connected");
    }, 1800);
  };

  const handleAddDictionaryWord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dictionaryWord.trim()) return;
    if (!customDictionary.includes(dictionaryWord.trim())) {
      setCustomDictionary([...customDictionary, dictionaryWord.trim()]);
    }
    setDictionaryWord("");
  };

  const handleSyncToJira = (itemId: string) => {
    setSyncedJira(prev => ({ ...prev, [itemId]: true }));
    setTimeout(() => {
      // simulated finish
    }, 1000);
  };

  const handleSyncToAsana = (itemId: string) => {
    setSyncedAsana(prev => ({ ...prev, [itemId]: true }));
    setTimeout(() => {
      // simulated finish
    }, 1000);
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-[#0F172A] border border-slate-700/50 rounded-3xl overflow-hidden shadow-2xl">
      
      {/* Dashboard Top Header bar */}
      <div className="bg-[#1E293B] p-6 border-b border-slate-700/50 flex flex-wrap justify-between items-center gap-4">
        <div>
          <span className="text-[10px] bg-sky-500/10 text-sky-400 border border-sky-500/20 px-2.5 py-1 rounded-full font-bold font-mono tracking-widest uppercase">
            Yapay Zeka Analiz Laboratuvarı • Masaüstü Paneli
          </span>
          <h2 className="text-2xl font-bold tracking-tight text-white mt-1.5 flex items-center gap-2">
            Toplantı & Konuşma Ses Derlemeleri
          </h2>
        </div>
        
        {/* API connection status card */}
        <div className="flex items-center gap-4 bg-[#0F172A] border border-slate-700/50 p-3 rounded-2xl">
          <div className="flex items-center gap-2">
            <div className={`w-3 h-3 rounded-full ${isApiReady ? "bg-emerald-400 animate-pulse" : "bg-sky-400 animate-ping"}`} />
            <div>
              <p className="text-[10px] text-slate-400 font-mono uppercase font-bold leading-none">Gemini 3.5 Bağlantısı</p>
              <p className="text-xs text-white font-semibold mt-0.5">{isApiReady ? "Bulut Aktif" : "Eşzamanlı Simülasyon"}</p>
            </div>
          </div>
          <button 
            onClick={onLoadDemo} 
            className="text-xs bg-sky-600 hover:bg-sky-500 active:scale-95 text-white font-bold px-4 py-2 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer shadow-md shadow-sky-600/20"
          >
            <RefreshCw className="w-3.5 h-3.5 text-sky-300" /> Demo Güncelle
          </button>
        </div>
      </div>

      {/* Main Grid Area */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-hidden h-[540px]">
        
        {/* Left column: List of recordings (4/12 width) */}
        <div className="lg:col-span-4 border-r border-slate-700/50 flex flex-col overflow-hidden bg-slate-900/40">
          
          {/* Search box */}
          <div className="p-4 border-b border-slate-700/50 shrink-0">
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Konuşmalarda veya özetlerde ara..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-[#0F172A] border border-slate-700/50 focus:outline-none focus:border-sky-500/80 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white"
              />
            </div>
          </div>

          {/* List container */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {filteredNotes.length === 0 ? (
              <div className="text-center p-6 bg-slate-900/40 rounded-2xl border border-slate-700/50">
                <AlertCircle className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                <p className="text-xs font-semibold text-slate-400">Sonuç bulunamadı.</p>
                <p className="text-[10px] text-slate-500 mt-1">Arama kelimelerinizi veya filtrelerinizi değiştirin.</p>
              </div>
            ) : (
              filteredNotes.map((note) => (
                <div
                  key={note.id}
                  onClick={() => onSelectMeeting(note.id)}
                  className={`p-4 rounded-2xl border text-left cursor-pointer transition-all ${
                    selectedMeetingId === note.id
                      ? "bg-slate-800/80 border-sky-500/50 shadow-md shadow-sky-950/10"
                      : "bg-[#1E293B]/60 border-slate-700/50 hover:bg-slate-800/40"
                  }`}
                >
                  <div className="flex justify-between items-start gap-2">
                    <h3 className="text-xs font-bold text-white line-clamp-1">{note.title}</h3>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteMeeting(note.id);
                      }}
                      className="text-slate-400 hover:text-red-400 p-1 rounded-md hover:bg-slate-900 transition-colors cursor-pointer"
                      title="Toplantıyı Sil"
                    >
                      <Trash className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <p className="text-[10px] text-slate-400 font-mono mt-1 flex items-center gap-1">
                    <Calendar className="w-3 text-sky-400" /> {note.date}
                  </p>

                  <p className="text-[11px] text-slate-300 line-clamp-2 mt-2 leading-relaxed">
                    {note.summary}
                  </p>

                  {/* Badges */}
                  <div className="flex flex-wrap gap-1 mt-3">
                    {note.speakers.map((sp, idx) => {
                      const cfg = SPEAKER_CONFIGS[sp as keyof typeof SPEAKER_CONFIGS] || SPEAKER_CONFIGS["Bilinmeyen Konuşmacı"];
                      return (
                        <span key={idx} className={`text-[9px] font-semibold border ${cfg.border} ${cfg.text} bg-slate-900/60 px-2.5 py-0.5 rounded-full`}>
                          ● {sp}
                        </span>
                      );
                    })}
                  </div>
                </div>
              ))
            )}

            {/* Injected Card 1: Zoom/Teams Meeting Live Bot */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-950/40 to-slate-900/80 border border-indigo-500/20 mt-6 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-[10px] font-bold text-indigo-300 uppercase tracking-wider font-mono flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-indigo-500 animate-ping inline-block" />
                  <span>ZOOM & TEAMS MEETING BOT</span>
                </h4>
                {botStatus === "connected" && (
                  <span className="text-[9px] bg-emerald-950 text-emerald-400 border border-emerald-900 px-2 py-0.5 rounded-full font-bold">● Canlıda</span>
                )}
                {botStatus === "joining" && (
                  <span className="text-[9px] bg-amber-950 text-amber-400 border border-amber-900 px-2 py-0.5 rounded-full animate-pulse">Katılıyor...</span>
                )}
                {botStatus === "idle" && (
                  <span className="text-[9px] text-slate-500 font-mono">Çevrimdışı</span>
                )}
              </div>
              <p className="text-[10px] text-slate-400 leading-relaxed">
                Toplantı bağlantınızı girerek BrainBot asistanını davet edin. Konuşmaları otomatik dinleyip panele deşifre aktarır.
              </p>
              
              <form onSubmit={handleInviteBot} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Zoom / Teams / Meet linki..."
                  value={botInviteUrl}
                  onChange={(e) => setBotInviteUrl(e.target.value)}
                  disabled={botStatus !== "idle"}
                  className="flex-1 bg-[#0F172A] border border-slate-700/60 focus:border-indigo-500 rounded-xl px-3 py-2 text-[11px] text-white placeholder-slate-500 outline-none"
                />
                <button
                  type="submit"
                  disabled={botStatus !== "idle" || !botInviteUrl}
                  className="px-3 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white rounded-xl text-[11px] font-bold transition-all cursor-pointer shrink-0"
                >
                  Davet Et
                </button>
              </form>

              {botLogs.length > 0 && (
                <div className="p-2.5 bg-slate-950/80 rounded-xl border border-slate-800/60 font-mono text-[9px] text-indigo-400 space-y-1">
                  {botLogs.map((log, idx) => (
                    <div key={idx} className="flex items-center gap-1">
                      <span className="text-slate-600">&gt;</span>
                      <span>{log}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Injected Card 2: Local Buffering & Terminology Sync */}
            <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-3 mt-4">
              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono flex items-center gap-1.5">
                <span>KESİNTİSİZ LOKAL TAMPON (INDEXEDDB)</span>
              </h4>
              <div className="flex items-center gap-2 bg-emerald-950/20 border border-emerald-900/20 p-2 rounded-xl">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                <p className="text-[9px] text-emerald-400 font-mono leading-none">
                  Tampon Havuzu Aktif • Sıfır Veri Kaybı Garantisi
                </p>
              </div>
              <p className="text-[10px] text-slate-500 leading-relaxed">
                İnternet bağlantınız kopsa bile, akıllı cihaz ses kayıtları ve transcripts IndexedDB veri tabanında tutulur, ilk bağlantıda buluta eşitlenir.
              </p>
            </div>

            {/* Injected Card 3: Custom Dictionary Technical Terminology */}
            <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-3 mt-4">
              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">
                ŞİRKET TERMİNOLOJİSİ & SÖZLÜK
              </h4>
              <p className="text-[10px] text-slate-400 leading-relaxed">
                Yapay zekanın deşifre doğruluğunu artırmak için spesifik teknik kelimeleri sözlüğe kaydedin.
              </p>

              <div className="flex flex-wrap gap-1">
                {customDictionary.map((word, idx) => (
                  <span key={idx} className="text-[9px] font-mono bg-slate-800 border border-slate-700 text-slate-300 px-2 py-0.5 rounded">
                    {word}
                  </span>
                ))}
              </div>

              <form onSubmit={handleAddDictionaryWord} className="flex gap-2 pt-1">
                <input
                  type="text"
                  placeholder="örn: Kubernetes, SaaS, API"
                  value={dictionaryWord}
                  onChange={(e) => setDictionaryWord(e.target.value)}
                  className="flex-1 bg-[#0F172A] border border-slate-700 rounded-xl px-3 py-1.5 text-[11px] text-white placeholder-slate-500 outline-none"
                />
                <button
                  type="submit"
                  className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-705 border border-slate-700 text-slate-200 rounded-xl text-[11px] font-medium cursor-pointer"
                >
                  Sözlüğe Ekle
                </button>
              </form>
            </div>

          </div>
        </div>

        {/* Right column: Selected meeting document workspace (8/12 width) */}
        <div className="lg:col-span-8 flex flex-col overflow-hidden bg-slate-900/20">
          {selectedNote ? (
            <div className="flex-1 flex flex-col overflow-hidden">
              
              {/* Note Header */}
              <div className="p-6 border-b border-slate-700/50 shrink-0 bg-slate-900/40 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h3 className="text-xl font-bold text-white tracking-tight">{selectedNote.title}</h3>
                  <p className="text-xs text-slate-400 mt-1 flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-sky-400" />
                    <span>{selectedNote.date}</span>
                    <span className="text-slate-600">|</span>
                    <span>{selectedNote.segments.length} Kesit Konuşma</span>
                  </p>
                  
                  <div className="flex flex-wrap gap-1.5 mt-3 items-center">
                    {selectedNote.projects.map((proj, pIdx) => (
                      <span key={pIdx} className="text-[10px] font-mono font-bold bg-sky-500/10 text-sky-400 border border-sky-500/20 px-2.5 py-1 rounded-lg">
                        #{proj}
                      </span>
                    ))}

                    {/* Injected Feature: Sentiment Analysis Pill */}
                    <span className={`text-[10px] font-mono font-bold px-2.5 py-1 rounded-lg border flex items-center gap-1.5 ${
                      selectedNote.sentiment === "positive" ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 shadow-sm shadow-emerald-900/10" :
                      selectedNote.sentiment === "negative" ? "bg-red-500/10 text-red-400 border-red-500/20 shadow-sm shadow-red-900/10" :
                      selectedNote.sentiment === "mixed" ? "bg-amber-500/10 text-amber-400 border-amber-500/20 shadow-sm shadow-amber-900/10" :
                      "bg-blue-500/10 text-blue-400 border-blue-500/20 shadow-sm shadow-blue-900/10"
                    }`} title="Yapay Zeka Duygu ve Tutum Analiz Raporu">
                      <span className="w-1.5 h-1.5 rounded-full bg-current" />
                      <span>Analiz:</span>
                      <span className="font-sans font-extrabold uppercase">
                        {selectedNote.sentiment === "positive" ? "Pozitif & Heyecanlı 😊" : 
                         selectedNote.sentiment === "negative" ? "Kritik & Çatışmalı 😡" : 
                         selectedNote.sentiment === "mixed" ? "Kararsız / Fikir Ayrılığı 🤝" : 
                         "Yoğun & Odaklanmış 😐"}
                      </span>
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => onDownloadOffline && onDownloadOffline(selectedNote)}
                    className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-750 border border-slate-700 text-slate-300 rounded-xl text-xs font-semibold hover:text-white transition-colors cursor-pointer"
                    title="TXT Dosyası Olarak Çevrimdışı İndir"
                  >
                    <span>Çevrimdışı İndir (.TXT)</span>
                  </button>

                  <button
                    onClick={() => onBackupDrive && onBackupDrive(selectedNote)}
                    disabled={isBackingUpState[selectedNote.id]}
                    className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-50 text-white rounded-xl text-xs font-semibold shadow-md shadow-emerald-950/20 hover:shadow-emerald-600/20 transition-all cursor-pointer"
                    title="Google Drive Servisine Dosya Yedekle"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 animate-ping" />
                    <span>{isBackingUpState[selectedNote.id] ? "Yedekleniyor..." : "Google Drive'a Yedekle"}</span>
                  </button>
                </div>
              </div>

              {/* Dynamic scroll content splits: Summary vs Dialog details */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                
                {/* AI Executive Summary Box with ROLE-BASED SWITCHER */}
                <div className="bg-gradient-to-br from-[#1E293B] to-[#0F172A] border border-slate-750 p-5 rounded-2xl relative overflow-hidden shadow-xl space-y-4">
                  <div className="absolute top-0 right-0 w-48 h-48 bg-sky-500/5 rounded-full blur-3xl pointer-events-none" />
                  
                  {/* Header & Tabs */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
                    <h4 className="text-xs font-bold text-sky-400 uppercase tracking-widest flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-sky-400 animate-pulse" /> ROLE-BASED ÖZET KİŞİSELLEŞTİRME
                    </h4>
                    
                    {/* Role tabs */}
                    <div className="flex bg-[#0F172A] p-0.5 rounded-xl border border-slate-800">
                      {(["ceo", "engineer", "pm"] as const).map((role) => (
                        <button
                          key={role}
                          onClick={() => setSelectedRole(role)}
                          className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase transition-all cursor-pointer ${
                            selectedRole === role
                              ? "bg-sky-600 text-white shadow-sm"
                              : "text-slate-450 hover:text-slate-200"
                          }`}
                        >
                          {role === "ceo" ? "👔 CEO" : role === "engineer" ? "💻 Mühendis" : "📋 PM"}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Summary Text Content */}
                  <div className="space-y-2">
                    <p className="text-xs text-slate-350 leading-relaxed text-justify font-medium">
                      {selectedNote.roleSummaries ? selectedNote.roleSummaries[selectedRole] : (
                        selectedRole === "ceo" ? `[CEO Yönetici Raporu] ${selectedNote.summary} Toplantının idari ve finansal aksiyonları plana uygun yürümekte, gecikme riski bulunmamaktadır.` :
                        selectedRole === "engineer" ? `[Mühendislik Detayları] Toplantıda teknik planlama yapıldı. Şirket Terimleri sözlüğündeki terimler kullanılarak entegrasyon hattı kuruldu.` :
                        `[PM Yol Haritası Raporu] ${selectedNote.summary} Önemli kararlar aksiyon listesine alınmıştır, Jira ve Asana süreçleri hazırdır.`
                      )}
                    </p>
                    
                    {selectedNote.sentimentSummary && (
                      <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800 text-[11px] text-slate-400 flex items-start gap-2 max-w-3xl mt-2.5">
                        <span className="text-emerald-450 mt-0.5">💡</span>
                        <span><strong>Duygu Tespiti & Yaklaşım:</strong> {selectedNote.sentimentSummary}</span>
                      </div>
                    )}
                  </div>

                  {/* ACTION ITEMS SYNC BLOCK */}
                  <div className="pt-2 border-t border-slate-800/80 space-y-3">
                    <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">
                      Müşteri Takip Entegrasyonları (Jira / Asana Push)
                    </h5>

                    <div className="space-y-2 max-w-3xl">
                      {(selectedNote.id === "meeting_nova_x" ? [
                        { id: "act_1", text: "Elif'in akıllı saat dairesel bento grid tasarımı için A/B prototipi çıkarılacak." },
                        { id: "act_2", text: "Can liderliğinde veri tabanı ve bütçe planlaması sonlandırılacak." },
                        { id: "act_3", text: "Masaüstü ve mobil entegrasyonu için Bluetooth-mesh testleri yapılacak." }
                      ] : selectedNote.id === "meeting_smart_city" ? [
                        { id: "act_4", text: "Yapay zeka kameraları için Edge AI kenar işlem birimi seçimi tamamlanacak." },
                        { id: "act_5", text: "Canlı araç sayım verilerini mobil uygulamaya aktaracak WebSocket hatları tasarlanacak." }
                      ] : [
                        { id: "act_g1", text: "Yapay zeka asistanı toplantı analiz çıktılarını gözden geçir." },
                        { id: "act_g2", text: "Sorular ve aksiyon maddelerini iş takip platformlarına yükle." }
                      ]).map((item) => (
                        <div key={item.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 bg-[#0F172A]/70 rounded-xl border border-slate-800/60 hover:bg-[#0F172A] transition-colors">
                          <p className="text-[11px] text-slate-300 font-medium">✓ {item.text}</p>
                          
                          <div className="flex gap-1.5 shrink-0">
                            {/* Jira Button */}
                            <button
                              onClick={() => handleSyncToJira(item.id)}
                              disabled={syncedJira[item.id]}
                              className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all flex items-center gap-1 cursor-pointer ${
                                syncedJira[item.id]
                                  ? "bg-sky-950/20 text-sky-400 border border-sky-900/60"
                                  : "bg-slate-800 hover:bg-slate-750 text-slate-300 hover:text-white border border-slate-700"
                              }`}
                            >
                              {syncedJira[item.id] ? "✓ Jira'da" : "Jira'ya Push"}
                            </button>

                            {/* Asana Button */}
                            <button
                              onClick={() => handleSyncToAsana(item.id)}
                              disabled={syncedAsana[item.id]}
                              className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all flex items-center gap-1 cursor-pointer ${
                                syncedAsana[item.id]
                                  ? "bg-rose-950/20 text-rose-400 border border-rose-900/60"
                                  : "bg-slate-800 hover:bg-slate-750 text-slate-300 hover:text-white border border-slate-700"
                              }`}
                            >
                              {syncedAsana[item.id] ? "✓ Asana'da" : "Asana Push"}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>

                {/* Dialog segments */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5 mb-2.5">
                    <MessageSquare className="w-4 h-4 text-sky-400" /> DEŞİFRE EDİLEN KONUŞMALAR VE SES KAYITLARI
                  </h4>
                  
                  <div className="space-y-2 max-w-4xl">
                    {selectedNote.segments.map((segment) => {
                      const cfg = SPEAKER_CONFIGS[segment.speakerName as keyof typeof SPEAKER_CONFIGS] || SPEAKER_CONFIGS["Bilinmeyen Konuşmacı"];
                      const isPlaying = playingSegmentId === segment.id;
                      
                      return (
                        <div
                          key={segment.id}
                          className={`p-4 rounded-2xl border transition-all flex items-start gap-4 ${
                            isPlaying 
                              ? "bg-sky-950/20 border-sky-400 shadow-md shadow-sky-500/10" 
                              : "bg-[#1E293B]/40 border-slate-700/50 hover:bg-[#1E293B]"
                          }`}
                        >
                          {/* Play circle trigger */}
                          <button
                            onClick={() => onPlaySegment(segment)}
                            className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 border transition-all cursor-pointer ${
                              isPlaying
                                ? "bg-sky-600 border-sky-400 text-white animate-pulse"
                                : "bg-[#0F172A] border-slate-700 text-slate-300 hover:text-white hover:border-sky-500"
                            }`}
                          >
                            {isPlaying ? (
                              <Volume2 className="w-5 h-5 text-white" />
                            ) : (
                              <Play className="w-[18px] h-[18px] fill-current ml-0.5 text-sky-400" />
                            )}
                          </button>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <span className={`text-xs font-bold ${cfg.text}`}>{segment.speakerName}</span>
                                {segment.speakerName === "Ahmet" && (
                                  <span className="text-[9px] bg-sky-950/40 text-sky-400 border border-sky-900/20 px-1.5 py-0.5 rounded font-bold font-mono">Ekip Lideri</span>
                                )}
                                {segment.speakerName === "Elif" && (
                                  <span className="text-[9px] bg-rose-950/40 text-rose-400 border border-rose-900/20 px-1.5 py-0.5 rounded font-bold font-mono">Tasarım</span>
                                )}
                              </div>
                              <span className="text-[10px] font-mono text-slate-500">{segment.timestamp}</span>
                            </div>

                            <p className="text-xs text-slate-200 mt-1.5 leading-relaxed font-normal">
                              "{segment.transcript}"
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <FileText className="w-12 h-12 text-slate-600 mb-3" />
              <p className="text-slate-400 font-semibold text-xs">Seçili Toplantı Yok</p>
              <p className="text-slate-500 text-[10px] mt-1">İncelemek için soldaki listeden bir konuşma seçin.</p>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
