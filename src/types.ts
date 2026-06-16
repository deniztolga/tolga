export interface Speaker {
  id: string;
  name: string;
  profileColor: string;
}

export interface RecordingSegment {
  id: string;
  speakerName: string;
  transcript: string;
  audioBlobUrl?: string; // Client-side playback
  audioBase64?: string;  // Persisted on backend/localStorage
  timestamp: string;
}

export interface MeetingNote {
  id: string;
  title: string;
  date: string;
  transcript: string; // The complete transcript
  segments: RecordingSegment[]; // Detailed segments labeled by speaker
  summary: string;
  projects: string[];
  speakers: string[]; // List of unique speakers in this meeting
  audioUrl?: string; // Main meeting audio if applicable
  sentiment?: "positive" | "neutral" | "negative" | "mixed"; // Sentiment analysis
  sentimentSummary?: string; // High-level sentiment bullet point
  roleSummaries?: {
    ceo: string;
    engineer: string;
    pm: string;
  };
}

export interface QueryResponse {
  answer: string;
  spokenText: string;
  playSegmentId?: string; // ID of the specific recording segment to play
  foundProject?: string;
  foundSpeaker?: string;
}
