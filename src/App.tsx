import React, { useState, useEffect, useRef } from "react";
import { 
  Smartphone, 
  Watch, 
  Layout, 
  Cpu, 
  Sparkles, 
  BookOpen, 
  Mic, 
  Play, 
  Volume2, 
  Check, 
  AlertCircle, 
  HelpCircle,
  Undo,
  Lock,
  User,
  LogOut,
  Settings,
  CloudLightning,
  ShieldCheck,
  Share2,
  FileDown,
  ChevronRight,
  Info
} from "lucide-react";
import { MeetingNote, RecordingSegment, QueryResponse } from "./types";
import { INITIAL_MEETING_NOTES, SPEAKER_CONFIGS } from "./data";
import PhoneSimulator from "./components/PhoneSimulator";
import WatchSimulator from "./components/WatchSimulator";
import DashboardView from "./components/DashboardView";

// Import Firebase Authentication and Database operations
import { 
  auth, 
  db, 
  isFirebaseConfigured, 
  googleProvider,
  GoogleAuthProvider,
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  signInWithPopup,
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  query, 
  where, 
  orderBy, 
  deleteDoc,
  serverTimestamp,
  addDoc
} from "./lib/firebase";
import type { FirebaseUser } from "./lib/firebase";

export default function App() {
  const [meetingNotes, setMeetingNotes] = useState<MeetingNote[]>([]);
  const [selectedMeetingId, setSelectedMeetingId] = useState("");
  const [activeLayout, setActiveLayout] = useState<"desktop" | "mobile" | "watch">("desktop");
  const [isApiReady, setIsApiReady] = useState(false);
  
  // Recording states
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [isMockRecordingActive, setIsMockRecordingActive] = useState(false);
  
  // Q&A / Assist history
  const [chatHistory, setChatHistory] = useState<{ sender: "user" | "brain"; text: string; segmentId?: string }[]>([]);
  const [lastBrainAnswer, setLastBrainAnswer] = useState<{ text: string; spokenText: string } | null>(null);
  
  // Speech playback management
  const [playingSegmentId, setPlayingSegmentId] = useState<string | null>(null);
  
  // Firebase Authentication & Custom configuration states
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showGuideModal, setShowGuideModal] = useState(false);
  
  // Form states
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authIsRegister, setAuthIsRegister] = useState(false);
  const [authError, setAuthError] = useState("");
  const [authSuccessMsg, setAuthSuccessMsg] = useState("");
  
  // Google Drive scopes / backup parameters
  const [googleAccessToken, setGoogleAccessToken] = useState("");
  const [isBackingUpState, setIsBackingUpState] = useState<{ [key: string]: boolean }>({});
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  // Firebase Auth Listener
  useEffect(() => {
    if (!auth) {
      setAuthLoading(false);
      return;
    }
    
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setCurrentUser(user as FirebaseUser);
        console.log("Firebase current user is authenticated:", user.email);
        await loadUserMeetings(user.uid);
      } else {
        setCurrentUser(null);
        // Fallback to localStorage if guest
        loadLocalMeetings();
      }
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Check backend health on mount
  useEffect(() => {
    document.title = "Yapay Zeka Sesli Not Asistanı";

    const checkHealth = async () => {
      try {
        const res = await fetch("/api/health");
        const data = await res.json();
        setIsApiReady(data.apiReady);
      } catch (e) {
        console.warn("Backend not ready yet, falling back to local simulation.", e);
        setIsApiReady(false);
      }
    };
    checkHealth();
  }, []);

  // Fetch meetings from Firestore
  const loadUserMeetings = async (uid: string) => {
    if (!db) return;
    setIsSyncing(true);
    try {
      const q = query(collection(db, "meetings"), where("userId", "==", uid));
      const querySnapshot = await getDocs(q);
      const fetched: MeetingNote[] = [];
      
      querySnapshot.forEach((docSnap) => {
        const d = docSnap.data();
        fetched.push({
          id: d.meetingId || docSnap.id,
          title: d.title || "İsimsiz Konuşma",
          date: d.date || "15 Haziran 2026",
          transcript: d.transcript || "",
          summary: d.summary || "",
          projects: d.projects || [],
          speakers: d.speakers || [],
          segments: d.segments || []
        });
      });

      // Sort descending by ID or creation parameter
      fetched.sort((a, b) => b.id.localeCompare(a.id));

      if (fetched.length > 0) {
        setMeetingNotes(fetched);
        setSelectedMeetingId(fetched[0].id);
      } else {
        // Seed with demo notes in Firestore on first registration for immediate content
        const seeded = INITIAL_MEETING_NOTES.map(m => ({
          ...m,
          userId: uid
        }));
        
        for (const note of seeded) {
          await setDoc(doc(db, "meetings", note.id), {
            ...note,
            createdAt: new Date().toISOString()
          });
        }
        
        setMeetingNotes(INITIAL_MEETING_NOTES);
        setSelectedMeetingId(INITIAL_MEETING_NOTES[0].id);
      }
    } catch (err) {
      console.error("Failed to load meetings from Firestore:", err);
      loadLocalMeetings(); // fallback elegantly
    } finally {
      setIsSyncing(false);
    }
  };

  // Fallback direct storage loading
  const loadLocalMeetings = () => {
    const stored = localStorage.getItem("voice_notes_v1");
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setMeetingNotes(parsed);
        if (parsed.length > 0) {
          setSelectedMeetingId(parsed[0].id);
        }
      } catch (err) {
        setMeetingNotes(INITIAL_MEETING_NOTES);
        setSelectedMeetingId(INITIAL_MEETING_NOTES[0].id);
      }
    } else {
      setMeetingNotes(INITIAL_MEETING_NOTES);
      setSelectedMeetingId(INITIAL_MEETING_NOTES[0].id);
      localStorage.setItem("voice_notes_v1", JSON.stringify(INITIAL_MEETING_NOTES));
    }
  };

  // Synchronized Storage updater
  const updateMeetingNotes = async (newNotes: MeetingNote[]) => {
    setMeetingNotes(newNotes);
    localStorage.setItem("voice_notes_v1", JSON.stringify(newNotes));
    
    // Save to Firestore if signed in
    if (currentUser && db) {
      setIsSyncing(true);
      try {
        const newest = newNotes[0]; // If newly recorded
        if (newest) {
          const docRef = doc(db, "meetings", newest.id);
          await setDoc(docRef, {
            meetingId: newest.id,
            userId: currentUser.uid,
            title: newest.title,
            date: newest.date,
            transcript: newest.transcript,
            summary: newest.summary,
            projects: newest.projects,
            speakers: newest.speakers,
            segments: newest.segments,
            createdAt: new Date().toISOString()
          });
        }
      } catch (err) {
        console.error("Firestore synchronizer write failure:", err);
      } finally {
        setIsSyncing(false);
      }
    }
  };

  // Heartbeat timer for recordings
  useEffect(() => {
    if (isRecording) {
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRecording]);

  // Text-To-Speech playback in Turkish
  const speakText = (text: string, speakerName?: string) => {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();

    // Cancel current playing state after timeout or utterance stop
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "tr-TR";

    // Set voice parameters based on the speaker name to simulate multiple voices
    if (speakerName) {
      const cfg = SPEAKER_CONFIGS[speakerName as keyof typeof SPEAKER_CONFIGS] || SPEAKER_CONFIGS["Bilinmeyen Konuşmacı"];
      utterance.pitch = cfg.pitch;
      utterance.rate = cfg.rate;
    } else {
      // Brain default voice
      utterance.pitch = 1.15;
      utterance.rate = 1.05;
    }

    utterance.onend = () => {
      setPlayingSegmentId(null);
    };

    utterance.onerror = () => {
      setPlayingSegmentId(null);
    };

    // Try finding exact turkish gender model if available
    const voices = window.speechSynthesis.getVoices();
    const trVoice = voices.find(v => v.lang.startsWith("tr") || v.lang.includes("TR"));
    if (trVoice) {
      utterance.voice = trVoice;
    }

    window.speechSynthesis.speak(utterance);
  };

  // Plays a specific segment's audio or simulates it via voice synthesis
  const handlePlaySegment = (segment: RecordingSegment) => {
    if (playingSegmentId === segment.id) {
      window.speechSynthesis.cancel();
      setPlayingSegmentId(null);
      return;
    }

    setPlayingSegmentId(segment.id);
    
    // Play with speaker voice pitch customization
    speakText(segment.transcript, segment.speakerName);
  };

  // Handle direct audio recording using MediaRecorder
  const handleStartRecording = async () => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error("Navigator mediaDevices not supported in this frame.");
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream, { mimeType: "audio/webm;codecs=opus" });
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        
        // Convert to base64
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = async () => {
          const base64Data = (reader.result as string).split(",")[1];
          await processVoiceWithBackend(base64Data, "audio/webm");
        };

        // Stop micro tracks
        stream.getTracks().forEach(track => track.stop());
      };

      recorder.start();
      setIsRecording(true);
      setRecordingTime(0);
      setIsMockRecordingActive(false);
    } catch (err) {
      console.warn("Real microphone access was blocked or not supported. Loading simulated safe voice recording mode...", err);
      // Fallback: Safe Mock Recording (Works everywhere, including security restricted browser iframe previews!)
      startMockRecording();
    }
  };

  const handleStopRecording = () => {
    if (isMockRecordingActive) {
      stopMockRecording();
    } else if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  // Simulated Voice record fallback
  const startMockRecording = () => {
    setIsRecording(true);
    setRecordingTime(0);
    setIsMockRecordingActive(true);
  };

  const stopMockRecording = async () => {
    setIsRecording(false);
    setIsMockRecordingActive(false);

    // Call backend without audio, which forces fallback mock processing
    await processVoiceWithBackend("", "");
  };

  // Transmit voice file to Express server
  const processVoiceWithBackend = async (base64Audio: string, mimeType: string) => {
    try {
      const response = await fetch("/api/transcribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ audio: base64Audio, mimeType })
      });

      const data = await response.json();

      // Create a unique id for the new note
      const newNoteId = `meeting_${Date.now()}`;
      
      // Inject random ID mapping to each segment so we can play them back individually
      const segmentsWithIds = (data.segments || []).map((seg: any, index: number) => ({
        id: `seg_dyn_${Date.now()}_${index}`,
        speakerName: seg.speakerName || "Bilinmeyen Konuşmacı",
        transcript: seg.transcript || "",
        timestamp: seg.timestamp || "00:00"
      }));

      const newNote: MeetingNote = {
        id: newNoteId,
        title: data.title || "Yeni Sesli Toplantı Raporu",
        date: new Date().toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric", weekday: "long" }),
        transcript: data.transcript || "",
        segments: segmentsWithIds,
        summary: data.summary || "Toplantı özeti başarıyla oluşturuldu.",
        projects: data.projects || ["ORTAK PROJE"],
        speakers: data.speakers || ["Konuşmacı 1"]
      };

      const updated = [newNote, ...meetingNotes];
      updateMeetingNotes(updated);
      setSelectedMeetingId(newNoteId);

      // Speak confirmation
      speakText(`Sesi aldım. ${newNote.title} isimli kaydı başarıyla derledim.`);
    } catch (err) {
      console.error("Transcribing failed:", err);
    }
  };

  // Ask AI Assistant Question helper
  const handleQuery = async (queryText: string): Promise<{ answer: string; spokenText: string; playSegmentId?: string }> => {
    // Add user question to history
    const historyUpdate = [...chatHistory, { sender: "user" as const, text: queryText }];
    setChatHistory(historyUpdate);

    try {
      const response = await fetch("/api/query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: queryText, meetingNotes })
      });

      const data: QueryResponse = await response.json();

      // Update chat history with backend result
      setChatHistory(prev => [
        ...prev,
        { 
          sender: "brain" as const, 
          text: data.answer, 
          segmentId: data.playSegmentId || undefined
        }
      ]);

      // Speak back using browser TTS engine
      speakText(data.spokenText);
      setLastBrainAnswer({ text: data.answer, spokenText: data.spokenText });

      // Automatically play associated voice clip if user explicitly asked for it
      if (data.playSegmentId) {
        const seg = meetingNotes.flatMap(n => n.segments).find(s => s.id === data.playSegmentId);
        if (seg) {
          setTimeout(() => {
            handlePlaySegment(seg);
          }, 4500); // Wait for the main response to finish speaking
        }
      }

      return {
        answer: data.answer,
        spokenText: data.spokenText,
        playSegmentId: data.playSegmentId || undefined
      };
    } catch (err) {
      console.error("Query failed:", err);
      return { answer: "Üzgünüm, soruyu işlerken bir hata oluştu.", spokenText: "Hata oluştu." };
    }
  };

  const handleResetDemoData = async () => {
    // If logged in, let's reset firestore list or allow them to seed
    if (currentUser && db) {
      setIsSyncing(true);
      try {
        // Clear owned docs
        const q = query(collection(db, "meetings"), where("userId", "==", currentUser.uid));
        const querySnapshot = await getDocs(q);
        for (const docSnap of querySnapshot.docs) {
          await deleteDoc(doc(db, "meetings", docSnap.id));
        }
        
        // Re-seed in Firestore
        const seeded = INITIAL_MEETING_NOTES.map(m => ({
          ...m,
          userId: currentUser.uid,
          createdAt: new Date().toISOString()
        }));
        for (const note of seeded) {
          await setDoc(doc(db, "meetings", note.id), note);
        }
      } catch (err) {
        console.error("Firestore reset error:", err);
      } finally {
        setIsSyncing(false);
      }
    }
    setMeetingNotes(INITIAL_MEETING_NOTES);
    setSelectedMeetingId(INITIAL_MEETING_NOTES[0].id);
    setChatHistory([]);
    setLastBrainAnswer(null);
    window.speechSynthesis.cancel();
  };

  const handleDeleteMeeting = async (id: string) => {
    const updated = meetingNotes.filter(n => n.id !== id);
    setMeetingNotes(updated);
    localStorage.setItem("voice_notes_v1", JSON.stringify(updated));
    
    if (currentUser && db) {
      setIsSyncing(true);
      try {
        await deleteDoc(doc(db, "meetings", id));
      } catch (err) {
        console.error("Failed to delete from Firestore:", err);
      } finally {
        setIsSyncing(false);
      }
    }
    
    if (selectedMeetingId === id && updated.length > 0) {
      setSelectedMeetingId(updated[0].id);
    }
  };

  // Firebase Authentication Actions
  const handleEmailPasswordAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthSuccessMsg("");
    
    if (!auth) {
      setAuthError("Firebase Authentication henüz başlatılmadı. Lütfen Ayarlar kısmından Firebase projenizi yapılandırın.");
      return;
    }
    
    if (!authEmail || !authPassword) {
      setAuthError("Lütfen e-posta ve şifrenizi girin.");
      return;
    }

    try {
      if (authIsRegister) {
        // Sign-up
        const credential = await createUserWithEmailAndPassword(auth, authEmail, authPassword);
        // Save user record
        if (db) {
          await setDoc(doc(db, "users", credential.user.uid), {
            userId: credential.user.uid,
            email: credential.user.email,
            createdAt: new Date().toISOString()
          });
        }
        setAuthSuccessMsg("Hesabınız başarıyla oluşturuldu! Otomatik giriş yapıldı.");
        setShowAuthModal(false);
      } else {
        // Sign-in
        await signInWithEmailAndPassword(auth, authEmail, authPassword);
        setAuthSuccessMsg("Başarıyla giriş yaptınız!");
        setShowAuthModal(false);
      }
      setAuthEmail("");
      setAuthPassword("");
    } catch (err: any) {
      console.error("Authentication action failed:", err);
      let localizedMsg = "Giriş işlemi başarısız oldu. Bilgilerinizi kontrol edin.";
      if (err.code === "auth/weak-password") {
        localizedMsg = "Şifreniz çok zayıf. Şifre en az 6 karakter olmalıdır.";
      } else if (err.code === "auth/email-already-in-use") {
        localizedMsg = "Bu e-posta adresi zaten kullanımda.";
      } else if (err.code === "auth/invalid-credential" || err.code === "auth/wrong-password" || err.code === "auth/user-not-found") {
        localizedMsg = "E-posta adresi veya şifre hatalı.";
      }
      setAuthError(localizedMsg);
    }
  };

  const handleGoogleAuth = async () => {
    setAuthError("");
    setAuthSuccessMsg("");
    
    if (!auth) {
      setAuthError("Firebase Authentication mevcut değil.");
      return;
    }

    try {
      const result = await signInWithPopup(auth, googleProvider);
      
      // Extract Google single sign-on access token for direct Google Drive operations if applicable
      const credential = GoogleAuthProvider.credentialFromResult(result);
      if (credential && credential.accessToken) {
        setGoogleAccessToken(credential.accessToken);
        console.log("Logged in with Google, retrieved Drive accessToken");
      }
      
      if (db) {
        await setDoc(doc(db, "users", result.user.uid), {
          userId: result.user.uid,
          email: result.user.email,
          createdAt: new Date().toISOString()
        });
      }
      
      setAuthSuccessMsg("Google ile başarıyla giriş yapıldı!");
      setShowAuthModal(false);
    } catch (err: any) {
      console.error("Google Auth failed:", err);
      setAuthError("Google ile oturum açma başarısız oldu.");
    }
  };

  const handleSignOut = async () => {
    if (!auth) return;
    try {
      await signOut(auth);
      setMeetingNotes([]);
      setGoogleAccessToken("");
      loadLocalMeetings();
    } catch (err) {
      console.error("Sign out fail:", err);
    }
  };

  const handleSaveCustomConfig = (config: any) => {
    localStorage.setItem("custom_firebase_settings", JSON.stringify(config));
    // Alert nicely and trigger page reload to initialize the custom engine
    alert("Firebase credential ayarlarınız tarayıcıya güvenle kaydedilmiştir! Firebase modüllerinin yüklenmesi için sayfa yeniden yükleniyor.");
    window.location.reload();
  };

  // Google Drive Backup File trigger (Text formatting)
  const handleGoogleDriveBackup = async (note: MeetingNote) => {
    setIsBackingUpState(prev => ({ ...prev, [note.id]: true }));
    
    try {
      // Build a well-formatted string summarizing meeting
      const contentLines = [
        `==================================================`,
        `🧠 BRAIN.AI YAPAY ZEKA TOPLANTI RAPORU VE YEDEKLEME`,
        `==================================================`,
        `Toplantı Başlığı: ${note.title}`,
        `Tarih: ${note.date}`,
        `Proje Referansları: ${note.projects.join(", ")}`,
        `Katılımcılar: ${note.speakers.join(", ")}`,
        `==================================================`,
        ``,
        `--- YAPAY ZEKA ÖZET VE YAPILACAKLAR LİSTESİ ---`,
        note.summary,
        ``,
        `--- DEŞİFRE EDİLEN TÜM YAZILI KONUŞMALAR ---`,
        ...note.segments.map(seg => `[${seg.timestamp}] ${seg.speakerName}: "${seg.transcript}"`),
        ``,
        `==================================================`,
        `Yedeklenme Zamanı: ${new Date().toLocaleString("tr-TR")}`,
        `Sistem: Brain.ai Yapay Zeka Sesli Not Asistanı`
      ];

      const contentString = contentLines.join("\n");

      const response = await fetch("/api/backup-drive", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: `BrainAI_${note.title.replace(/\s+/g, '_')}`,
          content: contentString,
          accessToken: googleAccessToken || "null" // passed in from Google login credential if present
        })
      });

      const resBody = await response.json();
      if (response.ok) {
        alert(resBody.message || "Google Drive'a başarıyla yedeklendi!");
      } else {
        throw new Error(resBody.error || "Sunucu yedekleme hatası");
      }
    } catch (err: any) {
      console.error("Backup failed:", err);
      // Fallback: suggest file download right away so data is never lost!
      alert(`Doğrudan Google Drive Api Yetkilendirmesi bekleme durumunda. Toplantınızın kaybolmaması için şimdi çevrimdışı yedek (.TXT) dosyasını indiriyoruz!`);
      handleDownloadOfflineBackup(note);
    } finally {
      setIsBackingUpState(prev => ({ ...prev, [note.id]: false }));
    }
  };

  const handleDownloadOfflineBackup = (note: MeetingNote) => {
    const contentLines = [
      `==================================================`,
      `🧠 BRAIN.AI ÇEVRİMDIŞI TOPLANTI YEDEĞİ`,
      `==================================================`,
      `Toplantı Başlığı: ${note.title}`,
      `Tarih: ${note.date}`,
      `Proje Referansları: ${note.projects.join(", ")}`,
      `Katılımcılar: ${note.speakers.join(", ")}`,
      `==================================================`,
      ``,
      `--- YAPAY ZEKA ÖZET VE YAPILACAKLAR LİSTESİ ---`,
      note.summary,
      ``,
      `--- DEŞİFRE EDİLEN TÜM YAZILI KONUŞMALAR ---`,
      ...note.segments.map(seg => `[${seg.timestamp}] ${seg.speakerName}: "${seg.transcript}"`),
      ``,
      `==================================================`
    ];

    const element = document.createElement("a");
    const file = new Blob([contentLines.join("\n")], { type: "text/plain;charset=utf-8" });
    element.href = URL.createObjectURL(file);
    element.download = `BrainAI_Yedek_${note.title.replace(/\s+/g, '_')}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="min-h-screen bg-[#0F172A] text-slate-100 font-sans flex flex-col antialiased">
      
      {/* Absolute Header banner */}
      <header className="bg-[#1E293B] border-b border-slate-700/50 py-3 px-6 shrink-0 flex flex-col md:flex-row items-center justify-between gap-3 select-none">
        <div className="flex items-center justify-between w-full md:w-auto">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-500 to-indigo-500 flex items-center justify-center text-slate-900 font-black shadow-lg shadow-sky-500/20">
              🧠
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-white flex items-center gap-1.5">
                Brain.ai
                <span className="text-[9px] bg-sky-500/10 text-sky-400 border border-sky-500/20 px-2 py-0.5 rounded-full font-bold font-mono">PRO</span>
              </h1>
              <p className="text-[10px] font-mono text-slate-400 uppercase tracking-widest leading-none mt-0.5">Yapay Zeka Sesli Not Asistanı</p>
            </div>
          </div>
          
          {/* Mobile indicator layout */}
          <div className="flex md:hidden items-center gap-2">
            <button 
              onClick={() => setShowGuideModal(true)}
              className="p-2 bg-[#0F172A] border border-slate-700/50 rounded-xl text-xs text-sky-400 hover:text-white"
            >
              <Info className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Auth / Settings / Guide Action Cluster */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto justify-end">
          
          {/* Status indicators */}
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-[#0F172A]/80 border border-slate-700/50 rounded-xl text-xs">
            {currentUser ? (
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-slate-300 font-mono text-[11px] max-w-[150px] truncate">{currentUser.email}</span>
                {isSyncing && <CloudLightning className="w-3.5 h-3.5 text-sky-400 animate-bounce" />}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                <span className="text-slate-400 font-mono text-[11px]">Misafir (Yedeksiz)</span>
              </div>
            )}
          </div>

          <button
            onClick={() => setShowGuideModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#0F172A] hover:bg-slate-850 text-slate-300 border border-slate-700/60 hover:border-slate-600 rounded-xl text-xs transition-colors cursor-pointer"
          >
            <Smartphone className="w-3.5 h-3.5 text-sky-400" />
            <span>Cihaz Kurulum Kılavuzu</span>
          </button>

          {currentUser ? (
            <button
              onClick={handleSignOut}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-red-950/40 hover:bg-red-900/30 text-red-400 border border-red-800/40 hover:border-red-700/50 rounded-xl text-xs transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Çıkış Yap</span>
            </button>
          ) : (
            <button
              onClick={() => {
                setAuthIsRegister(false);
                setShowAuthModal(true);
              }}
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-sky-600 hover:bg-sky-500 text-white rounded-xl text-xs shadow-md shadow-sky-600/10 hover:shadow-sky-500/20 transition-all font-semibold cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5 text-sky-200" />
              <span>Kayıt Ol / Giriş Yap</span>
            </button>
          )}

          <button
            onClick={() => setShowSettingsModal(true)}
            className="p-2 bg-[#0F172A] hover:bg-slate-850 text-slate-400 hover:text-white border border-slate-700/50 rounded-xl transition-colors cursor-pointer"
            title="Sistem Ayarları"
          >
            <Settings className="w-4 h-4" />
          </button>

          {/* Global Active device switcher */}
          <div className="flex items-center bg-[#0F172A] rounded-xl border border-slate-700/50 p-1">
            <button
              onClick={() => setActiveLayout("desktop")}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                activeLayout === "desktop" ? "bg-sky-600 text-white shadow shadow-sky-600/30" : "text-slate-400 hover:text-white"
              }`}
            >
              <Layout className="w-4 h-4" />
              <span className="hidden lg:inline">Masaüstü Paneli</span>
            </button>

            <button
              onClick={() => setActiveLayout("mobile")}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                activeLayout === "mobile" ? "bg-sky-600 text-white shadow shadow-sky-600/30" : "text-slate-400 hover:text-white"
              }`}
            >
              <Smartphone className="w-4 h-4" />
              <span className="hidden lg:inline">Mobil</span>
            </button>

            <button
              onClick={() => setActiveLayout("watch")}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                activeLayout === "watch" ? "bg-sky-600 text-white shadow shadow-sky-600/30" : "text-slate-400 hover:text-white"
              }`}
            >
              <Watch className="w-4 h-4" />
              <span className="hidden lg:inline">Saat</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Sandbox Workspace Grid */}
      <main className="flex-1 max-w-[1450px] w-full mx-auto p-4 md:p-6 grid grid-cols-1 xl:grid-cols-12 gap-6 overflow-hidden">
        
        {/* Left Side: Child instruction panel ("Çocuğa Anlatır Gibi") (Visible everywhere, very informative) */}
        <section className="xl:col-span-3 flex flex-col gap-4 bg-[#1E293B] border border-slate-700/50 p-6 rounded-3xl h-full overflow-y-auto select-none shadow-xl">
          <div className="flex items-center gap-2 border-b border-slate-700/50 pb-3">
            <HelpCircle className="w-5 h-5 text-sky-400 animate-pulse" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Nasıl Çalışır? (Çocuğa Anlatıcı!)</h3>
          </div>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <h4 className="text-xs font-bold text-sky-400 flex items-center gap-1">
                <span>1. Kulaklarımızı Açıyoruz 🎙️</span>
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed font-medium">
                Mobil veya akıllı saatteki mavi <strong>Mikrofon</strong> tuşuna dokunduğumuzda etraftaki sesleri ve arkadaşların seninle konuşmalarını dikkatle dinlemeye başlarız.
              </p>
            </div>

            <div className="space-y-1.5">
              <h4 className="text-xs font-bold text-sky-400 flex items-center gap-1">
                <span>2. Bulut Beyni Konuşur 🧠</span>
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed font-medium">
                Ses kaydı tamamlanınca, sesleri internetteki <strong>Gemini Yapay Zeka Bulut Beynine</strong> fırlatırız. Gemini ses kutusundaki ses dalgalarını kelimelere ve metinlere dönüştürür.
              </p>
            </div>

            <div className="space-y-1.5">
              <h4 className="text-xs font-bold text-sky-400 flex items-center gap-1">
                <span>3. Konuşanı Tanıma Sihri 👤</span>
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed font-medium">
                Birisi "Merhaba ben Ahmet" derse, Yapay Zeka anında onun Ahmet olduğunu kaydeder. Bir dahaki sefere ses tonundan, konuşmalarından bu kişinin Ahmet olduğunu anlar ve onun ismiyle sesleri dosyalar!
              </p>
            </div>

            <div className="space-y-1.5">
              <h4 className="text-xs font-bold text-sky-400 flex items-center gap-1">
                <span>4. Soru-Cevap Odası 💬</span>
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed font-medium">
                Asistana gidip <strong>"Ahmet şuradaki proje hakkında ne dedi?"</strong> veya <strong>"Hani şuradaki proje varya"</strong> dediğinde, zeka o dökümanları tarayıp Nova-X veya diğer projeyi otomatik bulup sana <strong>sesli konuşarak</strong> ve ekrana yazarak anlatır!
              </p>
            </div>

            <div className="space-y-1.5 border-t border-slate-700/50 pt-3">
              <h4 className="text-xs font-bold text-sky-400 flex items-center gap-1">
                <span>5. Sesleri Geri Çalma 🔊</span>
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed font-medium">
                Ahmet "Ben öyle demedim!" diye itiraz ederse, asistanımızdan Ahmet'in o konuşmasını sesli çalmasını istersen, o günkü Ahmet'in ses kesitini hoparlörden anında dinleyebilirsin!
              </p>
            </div>
          </div>

          <div className="mt-auto pt-4 border-t border-slate-700/50">
            <button 
              onClick={handleResetDemoData}
              className="w-full text-[10px] text-slate-400 hover:text-white font-bold tracking-wider py-2.5 bg-slate-900 hover:bg-slate-850 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer border border-slate-700/50"
            >
              <Undo className="w-3.5 h-3.5 text-sky-400" /> Tüm Verileri Sıfırla
            </button>
          </div>
        </section>

        {/* Center/Right Dynamic Presentation Area based on Active Layout Toggle (9/12 width) */}
        <section className="xl:col-span-9 flex items-center justify-center h-full">
          
          {/* DESKTOP INTEGRATED DASHBOARD LAB VIEW */}
          {activeLayout === "desktop" && (
            <div className="w-full h-full flex flex-col">
              <DashboardView
                meetingNotes={meetingNotes}
                selectedMeetingId={selectedMeetingId}
                onSelectMeeting={setSelectedMeetingId}
                onPlaySegment={handlePlaySegment}
                playingSegmentId={playingSegmentId}
                onLoadDemo={handleResetDemoData}
                onDeleteMeeting={handleDeleteMeeting}
                isApiReady={isApiReady}
                onBackupDrive={handleGoogleDriveBackup}
                onDownloadOffline={handleDownloadOfflineBackup}
                isBackingUpState={isBackingUpState}
              />
            </div>
          )}

          {/* MOBILE PHONE SIMULATOR VIEW OVERLAY */}
          {activeLayout === "mobile" && (
            <div className="flex flex-col items-center justify-center p-4">
              <PhoneSimulator
                meetingNotes={meetingNotes}
                isRecording={isRecording}
                recordingTime={recordingTime}
                onStartRecording={handleStartRecording}
                onStopRecording={handleStopRecording}
                onQuery={handleQuery}
                chatHistory={chatHistory}
                onPlaySegment={handlePlaySegment}
                playingSegmentId={playingSegmentId}
                onLoadDemo={handleResetDemoData}
                onSelectMeeting={setSelectedMeetingId}
                selectedMeetingId={selectedMeetingId}
              />
            </div>
          )}

          {/* SMARTWATCH SIMULATOR VIEW OVERLAY */}
          {activeLayout === "watch" && (
            <div className="flex flex-col items-center justify-center p-4">
              <WatchSimulator
                isRecording={isRecording}
                onStartRecording={handleStartRecording}
                onStopRecording={handleStopRecording}
                activeMeeting={meetingNotes.find(m => m.id === selectedMeetingId) || null}
                lastBrainAnswer={lastBrainAnswer}
                recordingTime={recordingTime}
              />
            </div>
          )}

        </section>

      </main>

      {/* MODAL 1: AUTHENTICATION LOGIN / SIGN-UP MODAL */}
      {showAuthModal && (
        <div id="auth-modal" className="fixed inset-0 bg-[#020617]/85 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className="bg-[#1E293B] border border-slate-700 w-full max-w-md rounded-3xl p-6 md:p-8 shadow-2xl relative">
            <h3 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
              <Lock className="w-5 h-5 text-sky-400" />
              <span>{authIsRegister ? "Yeni Hesap Oluştur" : "Bulut Hesabına Giriş Yap"}</span>
            </h3>
            
            <p className="text-xs text-slate-300 mt-2 leading-relaxed">
              Multi-user hesabı açarak toplantı geçmişinizi yedekleyin, ses analizlerinize tüm mobil ve akıllı saat cihazlarınızdan güvenle erişin.
            </p>

            <form onSubmit={handleEmailPasswordAuth} className="mt-6 space-y-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider font-mono mb-1.5">E-posta Adresi</label>
                <input
                  type="email"
                  required
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder="isim@sirket.com"
                  className="w-full bg-[#0F172A] border border-slate-700 focus:border-sky-500 rounded-xl px-4 py-2.5 text-xs text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider font-mono mb-1.5">Şifre</label>
                <input
                  type="password"
                  required
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-[#0F172A] border border-slate-700 focus:border-sky-500 rounded-xl px-4 py-2.5 text-xs text-white outline-none"
                />
              </div>

              {authError && (
                <div className="p-3 bg-red-950/40 border border-red-800/40 text-red-400 rounded-xl text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{authError}</span>
                </div>
              )}

              {authSuccessMsg && (
                <div className="p-3 bg-emerald-950/40 border border-emerald-800/40 text-emerald-400 rounded-xl text-xs flex items-center gap-2">
                  <Check className="w-4 h-4 shrink-0" />
                  <span>{authSuccessMsg}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3 bg-sky-600 hover:bg-sky-500 text-white rounded-xl text-xs font-bold transition-all shadow-lg shadow-sky-600/10 hover:shadow-sky-500/20 cursor-pointer"
              >
                {authIsRegister ? "Üye Ol ve Giriş Yap" : "Hesabımla Giriş Yap"}
              </button>
            </form>

            {/* Google Single Sign-On */}
            <div className="mt-4">
              <div className="relative flex py-2 items-center">
                <div className="flex-grow border-t border-slate-700/50"></div>
                <span className="flex-shrink mx-4 text-[10px] uppercase font-mono tracking-widest text-slate-500 font-bold">Veya Google Drive İçin</span>
                <div className="flex-grow border-t border-slate-700/50"></div>
              </div>

              <button
                onClick={handleGoogleAuth}
                className="w-full mt-2 py-3 bg-slate-900 hover:bg-slate-850 border border-slate-750 text-slate-200 hover:text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span className="text-base">🌐</span>
                <span>Google Hesabı İle Giriş Yap</span>
              </button>
            </div>

            <div className="mt-6 flex justify-between items-center text-xs">
              <button
                onClick={() => setAuthIsRegister(!authIsRegister)}
                className="text-sky-400 hover:text-sky-350 cursor-pointer font-semibold underline"
              >
                {authIsRegister ? "Zaten bir hesabım var?" : "Yeni bir hesap oluştur?"}
              </button>

              <button
                onClick={() => setShowAuthModal(false)}
                className="text-slate-400 hover:text-slate-200 cursor-pointer font-medium"
              >
                Kapat
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: SYSTEM CUSTOM CONFIGURATIONS SETTINGS */}
      {showSettingsModal && (
        <div id="settings-modal" className="fixed inset-0 bg-[#020617]/85 backdrop-blur-md flex items-center justify-center p-4 z-40">
          <div className="bg-[#1E293B] border border-slate-700 w-full max-w-lg rounded-3xl p-6 md:p-8 shadow-2xl relative">
            <h3 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
              <Settings className="w-5 h-5 text-sky-400 animate-spin animate-duration-3000" />
              <span>Sistem Ayarları & Bulut Entegrasyonu</span>
            </h3>
            
            <p className="text-xs text-slate-300 mt-2 leading-relaxed">
              Bu uygulama, varsayılan olarak Google AI Studio Bulut platformu üzerinden tam otomatik ve güvenle çalışır. Dilerseniz kendi Firebase projenizi yapılandırabilirsiniz:
            </p>

            <div className="mt-5 space-y-4">
              <div className="p-4 bg-slate-900/60 rounded-2xl border border-slate-750 text-xs text-slate-300 space-y-1.5 leading-relaxed">
                <p className="text-white font-bold flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>Güvenlik ve Veri Politikası</span>
                </p>
                <p>
                  Ses dosyalarınız ve deşifre edilmiş asistan verileriniz Google Cloud Firestore altyapısı üzerinde sıfır-erişimli kural mimarisiyle korunur. Kimse verilerinizi göremez.
                </p>
              </div>

              <div className="space-y-3">
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider font-mono">Firebase Yapılandırması (Opsiyonel)</p>
                
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] text-slate-500 font-mono">Project ID</label>
                    <input
                      type="text"
                      placeholder="e.g. brain-assist-102"
                      id="custom-projectId"
                      className="w-full bg-[#0F172A] border border-slate-700/60 rounded-lg px-3 py-1.5 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-500 font-mono">API Key</label>
                    <input
                      type="password"
                      placeholder="AIzaSy..."
                      id="custom-apiKey"
                      className="w-full bg-[#0F172A] border border-slate-700/60 rounded-lg px-3 py-1.5 text-xs text-white"
                    />
                  </div>
                </div>
                
                <p className="text-[10px] text-slate-500 font-mono mt-1">
                  *Kendi bilgilerinizi girip Kaydet dediğinizde, tarayıcınız bu projeyle veri yollarına bağlanacaktır.
                </p>
              </div>
            </div>

            <div className="mt-8 flex justify-between items-center">
              <button
                onClick={() => {
                  const projectId = (document.getElementById("custom-projectId") as HTMLInputElement)?.value;
                  const apiKey = (document.getElementById("custom-apiKey") as HTMLInputElement)?.value;
                  if (projectId || apiKey) {
                    handleSaveCustomConfig({ projectId, apiKey, authDomain: `${projectId}.firebaseapp.com` });
                  } else {
                    alert("Lütfen ayar alanlarını doldurun veya kapat tuşuna basın.");
                  }
                }}
                className="px-5 py-2.5 bg-sky-600 hover:bg-sky-500 text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                Ayarları Kaydet
              </button>

              <button
                onClick={() => setShowSettingsModal(false)}
                className="text-xs text-slate-400 hover:text-slate-200 cursor-pointer font-medium"
              >
                Vazgeç ve Kapat
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: MOBILE & SMARTWATCH HARDWARE INSTALLATION BOOKLET */}
      {showGuideModal && (
        <div id="guide-modal" className="fixed inset-0 bg-[#020617]/85 backdrop-blur-md flex items-center justify-center p-4 z-40 overflow-y-auto">
          <div className="bg-[#1E293B] border border-slate-700 w-full max-w-2xl rounded-3xl p-6 md:p-8 shadow-2xl relative my-8">
            <h3 className="text-xl font-bold text-white tracking-tight flex items-center gap-2 border-b border-slate-750 pb-4">
              <Smartphone className="w-5 h-5 text-sky-400" />
              <span>Gerçek Mobil & Akıllı Saatte Kullanma Rehberi</span>
            </h3>
            
            <p className="text-xs text-slate-300 mt-3 leading-relaxed">
              Yazdığımız bu profesyonel uygulamayı birebir kendi cep telefonunuzda ve akıllı saatinizde (Apple Watch, WearOS) yükleyip gerçek zamanlı olarak tüm konuşmaları masanın ortasına bırakıp test etmek isterseniz şu adımları takip etmeniz yeterlidir:
            </p>

            <div className="mt-6 space-y-6 text-xs text-slate-350">
              
              {/* Step 1 */}
              <div className="space-y-1.5">
                <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                  <span className="w-5 h-5 bg-sky-500/10 text-sky-400 flex items-center justify-center rounded font-mono text-xs">1</span>
                  <span>Uygulamaya Telefondan Bağlanma (iOS & Android)</span>
                </h4>
                <p className="leading-relaxed pl-6">
                  Uygulama sunucusu Cloud Run üzerinde her an yayındadır. Üst barda yer alan <strong>"Mobil Arayüz"</strong> sekmesini telefonunuzun Safari veya Google Chrome tarayıcısına yazarak veya bu ekranı mobil tarayıcıda açarak anında çalıştırabilirsiniz.
                </p>
                <div className="pl-6 pt-1.5">
                  <span className="text-[10px] bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg font-mono text-emerald-400 inline-block">
                    Adres: {window.location.origin || "Uygulama Linki"}
                  </span>
                </div>
              </div>

              {/* Step 2 */}
              <div className="space-y-1.5">
                <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                  <span className="w-5 h-5 bg-sky-500/10 text-sky-400 flex items-center justify-center rounded font-mono text-xs">2</span>
                  <span>Ana Ekrana Ekleme (PWA Kurulumu)</span>
                </h4>
                <p className="leading-relaxed pl-6">
                  Telefonunuzda tarayıcıdan girince, Safari'de <strong>"Paylaş &gt; Ana Ekrana Ekle"</strong> veya Android Chrome'da <strong>"Seçenekler &gt; Uygulamayı Yükle"</strong> seçeneğine bastığınızda, bu uygulama telefonunuza yerel bir mobil uygulama gibi yüklenecek ve tam ekran modunda çalışacaktır!
                </p>
              </div>

              {/* Step 3 */}
              <div className="space-y-1.5">
                <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                  <span className="w-5 h-5 bg-sky-500/10 text-sky-400 flex items-center justify-center rounded font-mono text-xs">3</span>
                  <span>Akıllı Saat Uygulaması Eşleme (Apple Watch & WearOS)</span>
                </h4>
                <p className="leading-relaxed pl-6">
                  Akıllı saatinizin internet tarayıcı uygulamasından veya saat uygulamaları üzerinden yukarıdaki bağlantı adresi girildiğinde saat ekranına özel <strong>WatchSimulator</strong> kadranı otomatik algılanır.
                </p>
                <ul className="list-disc leading-relaxed pl-12 space-y-1 text-slate-400">
                  <li>Saatinizden tek tuşla dilediğiniz ortamı veya toplantıyı ses kartıyla doğrudan kaydedin.</li>
                  <li>Siz konuştuğunuzda "Hey Brain" arka planda toplantı detaylarınızı toparlayarak saatinizin ekranından özet ve yapılacakları pürüzsüzce seslendirir.</li>
                </ul>
              </div>

              {/* Step 4 */}
              <div className="space-y-1.5">
                <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                  <span className="w-5 h-5 bg-sky-500/10 text-sky-400 flex items-center justify-center rounded font-mono text-xs">4</span>
                  <span>Drive ve Veri Kaybını Tamamen Engelleme</span>
                </h4>
                <p className="leading-relaxed pl-6">
                  Yapay zeka ses derlemelerinizi isterseniz sağ kolondaki <strong>"Google Drive'a Yedekle"</strong> butonuna basarak Drive hesabınızdaki bulut klasörlerine TXT dosyası halinde tek tıkla arşivleyebilir, hiçbir verinizi kaybetmeden yıllarca bulutunuzda saklayabilirsiniz.
                </p>
              </div>

            </div>

            <div className="mt-8 pt-4 border-t border-slate-750 flex justify-end">
              <button
                onClick={() => setShowGuideModal(false)}
                className="px-6 py-2.5 bg-sky-600 hover:bg-sky-500 text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                Anladım, Kapat
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
