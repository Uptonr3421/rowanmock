export enum VoiceState {
  IDLE = 'IDLE',
  LISTENING = 'LISTENING',
  THINKING = 'THINKING',
  SPEAKING = 'SPEAKING',
}

export interface Message {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: Date;
  confidence?: number;
  isRepaired?: boolean;
  rawText?: string;
}

export enum ActivityState {
  IDLE = 'IDLE',
  TOOL_CALL = 'TOOL_CALL',
  MEMORY_READ = 'MEMORY_READ',
  MEMORY_WRITE = 'MEMORY_WRITE',
  EXTERNAL = 'EXTERNAL', // Amber - reaching off-device
  ERROR = 'ERROR',
}

export interface Appointment {
  id: string;
  title: string;
  time: string;
  location?: string;
  type: 'medical' | 'general' | 'legislative';
}

export interface WebSearch {
  title: string;
  url: string;
  source: string;
  snippet: string;
  relevance: number;
}

export interface ContextCard {
  id: string;
  type: 'appointment' | 'search' | 'medical' | 'legislative' | 'memory';
  title: string;
  subtitle?: string;
  content: string;
  metadata?: any;
}
