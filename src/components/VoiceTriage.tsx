import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mic, MicOff, Volume2, VolumeX, AlertCircle, CheckCircle2, PhoneCall, Languages } from 'lucide-react';
import { GeminiLiveService, LiveSessionCallbacks } from '../services/geminiService';
import { cn } from '../lib/utils';
import { TRIAGE_LEVELS, TriageLevel } from '../constants';

interface VoiceTriageProps {
  onResult: (level: TriageLevel, reason: string) => void;
  onFarmaResult?: (level: string, recommendation: string, system: string) => void;
  mode?: 'set' | 'farma';
  transcriptions: { text: string, isUser: boolean }[];
  setTranscriptions: React.Dispatch<React.SetStateAction<{ text: string, isUser: boolean }[]>>;
}

export const VoiceTriage: React.FC<VoiceTriageProps> = ({ 
  onResult, 
  onFarmaResult, 
  mode = 'set',
  transcriptions,
  setTranscriptions
}) => {
  const [isConnecting, setIsConnecting] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const serviceRef = useRef<GeminiLiveService | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const audioQueueRef = useRef<string[]>([]);
  const isPlayingRef = useRef(false);

  // Audio Playback
  const playNextInQueue = async () => {
    if (audioQueueRef.current.length === 0 || isPlayingRef.current) return;

    isPlayingRef.current = true;
    const base64Data = audioQueueRef.current.shift()!;
    
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      }
      
      if (audioContextRef.current.state === 'suspended') {
        await audioContextRef.current.resume();
      }
      
      const binaryString = atob(base64Data);
      const len = binaryString.length;
      const bytes = new Int16Array(len / 2);
      for (let i = 0; i < len; i += 2) {
        bytes[i / 2] = (binaryString.charCodeAt(i + 1) << 8) | binaryString.charCodeAt(i);
      }
      
      const float32Data = new Float32Array(bytes.length);
      for (let i = 0; i < bytes.length; i++) {
        float32Data[i] = bytes[i] / 32768.0;
      }
      
      const audioBuffer = audioContextRef.current.createBuffer(1, float32Data.length, 24000);
      audioBuffer.getChannelData(0).set(float32Data);
      
      const source = audioContextRef.current.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(audioContextRef.current.destination);
      source.onended = () => {
        isPlayingRef.current = false;
        playNextInQueue();
      };
      source.start();
    } catch (err) {
      console.error("Playback error:", err);
      isPlayingRef.current = false;
      playNextInQueue();
    }
  };

  const startSession = async () => {
    setError(null);
    setIsConnecting(true);
    // Transcriptions are cleared in startVoiceTriage/startFarmaVoiceTriage in App.tsx
    // but we can also clear them here if we want to be extra sure or if they click the mic again.
    // However, the requirement says "clearing it only when a new session starts".
    // If they click the mic again after it stopped, it's a new session.
    setTranscriptions([]);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        } 
      });
      
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      }

      if (audioContextRef.current.state === 'suspended') {
        await audioContextRef.current.resume();
      }

      const service = new GeminiLiveService();
      serviceRef.current = service;

      const callbacks: any = {
        onAudioData: (base64Audio: string) => {
          audioQueueRef.current.push(base64Audio);
          playNextInQueue();
        },
        onTranscription: (text: string, isUser: boolean) => {
          setTranscriptions(prev => {
            if (prev.length > 0 && prev[prev.length - 1].isUser === isUser) {
              const updated = [...prev];
              updated[updated.length - 1] = { text, isUser };
              return updated.slice(-5);
            }
            return [...prev, { text, isUser }].slice(-5);
          });
        },
        onInterrupted: () => {
          audioQueueRef.current = [];
          isPlayingRef.current = false;
        },
        onTriageResult: (level: number, reason: string) => {
          onResult(level as TriageLevel, reason);
          stopSession();
        },
        onFarmaResult: (level: string, recommendation: string, system: string) => {
          if (onFarmaResult) {
            onFarmaResult(level, recommendation, system);
          }
          stopSession();
        },
        onClose: () => {
          setIsConnected(false);
        },
        onError: (err: any) => {
          setError("Error de conexión con la IA. Por favor, inténtelo de nuevo.");
          console.error(err);
          setTranscriptions([]);
          stopSession();
        }
      };

      await service.connect(callbacks, mode as 'set' | 'farma');
      setIsConnected(true);

      // Audio Capture
      sourceRef.current = audioContextRef.current.createMediaStreamSource(stream);
      // Use a ScriptProcessorNode to capture audio
      // We connect it to a gain node with 0 volume to ensure it keeps running without echo
      processorRef.current = audioContextRef.current.createScriptProcessor(4096, 1, 1);
      const gainNode = audioContextRef.current.createGain();
      gainNode.gain.value = 0;
      
      processorRef.current.onaudioprocess = (e) => {
        if (!serviceRef.current) return;
        
        const inputData = e.inputBuffer.getChannelData(0);
        // Convert Float32 to Int16 PCM
        const pcmData = new Int16Array(inputData.length);
        for (let i = 0; i < inputData.length; i++) {
          pcmData[i] = Math.max(-1, Math.min(1, inputData[i])) * 0x7FFF;
        }
        
        // Convert to Base64
        const buffer = pcmData.buffer;
        const bytes = new Uint8Array(buffer);
        let binary = '';
        for (let i = 0; i < bytes.byteLength; i++) {
          binary += String.fromCharCode(bytes[i]);
        }
        const base64 = btoa(binary);
        service.sendAudio(base64);
      };

      sourceRef.current.connect(processorRef.current);
      processorRef.current.connect(gainNode);
      gainNode.connect(audioContextRef.current.destination);

    } catch (err) {
      setError("No se pudo acceder al micrófono. Por favor, verifique los permisos.");
      console.error(err);
    } finally {
      setIsConnecting(false);
    }
  };

  const stopSession = () => {
    if (serviceRef.current) {
      serviceRef.current.close();
      serviceRef.current = null;
    }
    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current = null;
    }
    if (sourceRef.current) {
      sourceRef.current.disconnect();
      sourceRef.current = null;
    }
    setIsConnected(false);
    audioQueueRef.current = [];
    isPlayingRef.current = false;
  };

  useEffect(() => {
    return () => {
      stopSession();
      if (audioContextRef.current) {
        audioContextRef.current.close();
        audioContextRef.current = null;
      }
    };
  }, []);

  return (
    <div className="flex flex-col items-center justify-center p-6 space-y-8 bg-white rounded-3xl shadow-sm border border-black/5">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-semibold tracking-tight text-slate-900">Triaje por Voz</h2>
        <p className="text-sm text-slate-500 max-w-xs mx-auto">
          Hable con nuestra IA en cualquier idioma para evaluar su urgencia.
        </p>
      </div>

      <div className="relative">
        <AnimatePresence mode="wait">
          {!isConnected ? (
            <motion.button
              key="start"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={startSession}
              disabled={isConnecting}
              className={cn(
                "w-32 h-32 rounded-full flex items-center justify-center transition-all duration-300",
                "bg-blue-600 text-white shadow-lg shadow-blue-200 hover:bg-blue-700 active:scale-95",
                isConnecting && "opacity-50 cursor-not-allowed"
              )}
            >
              {isConnecting ? (
                <div className="w-8 h-8 border-4 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <Mic className="w-12 h-12" />
              )}
            </motion.button>
          ) : (
            <motion.button
              key="stop"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={stopSession}
              className="w-32 h-32 rounded-full flex items-center justify-center bg-red-50 text-red-600 border-4 border-red-100 shadow-inner group transition-all duration-300"
            >
              <div className="absolute inset-0 rounded-full bg-red-400/10 animate-ping" />
              <MicOff className="w-12 h-12 relative z-10 group-hover:scale-110 transition-transform" />
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      <div className="w-full max-w-md space-y-4">
        {error && (
          <div className="p-4 bg-red-50 border border-red-100 rounded-2xl flex items-start gap-3 text-red-700 text-sm">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        <div className="min-h-[120px] p-4 bg-slate-50 rounded-2xl border border-slate-100 flex flex-col justify-end gap-2 overflow-hidden">
          {transcriptions.length === 0 && !isConnected && !isConnecting && (
            <p className="text-slate-400 text-center italic text-sm py-8">
              Pulse el micrófono para empezar a hablar...
            </p>
          )}
          {transcriptions.map((t, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn(
                "text-sm px-3 py-2 rounded-xl max-w-[85%]",
                t.isUser 
                  ? "bg-blue-100 text-blue-900 self-end rounded-tr-none" 
                  : "bg-white text-slate-700 self-start rounded-tl-none border border-slate-200 shadow-sm"
              )}
            >
              {t.text}
            </motion.div>
          ))}
          {isConnected && transcriptions.length > 0 && transcriptions[transcriptions.length-1].isUser && (
             <div className="flex gap-1 p-2 self-start">
                <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" />
                <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.4s]" />
             </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 text-xs text-slate-400 font-medium uppercase tracking-widest">
        <Languages className="w-3 h-3" />
        <span>Soporte Multiidioma</span>
      </div>
    </div>
  );
};
