import React from 'react';
import { motion } from 'motion/react';
import { PhoneCall, Clock, AlertTriangle, RefreshCcw, MapPin, QrCode } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { TRIAGE_LEVELS, TriageLevel } from '../constants';
import { cn } from '../lib/utils';

interface TriageResultProps {
  level: TriageLevel;
  reason: string;
  transcriptions: { text: string, isUser: boolean }[];
  onReset: () => void;
}

export const TriageResult: React.FC<TriageResultProps> = ({ level, reason, transcriptions, onReset }) => {
  const info = TRIAGE_LEVELS[level];

  const qrData = JSON.stringify({
    type: 'SET_TRIAGE',
    level,
    reason,
    timestamp: new Date().toISOString(),
    transcriptions: transcriptions.slice(-3) // Include last 3 for context
  });

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-white rounded-3xl shadow-xl border border-black/5 overflow-hidden max-w-2xl mx-auto"
    >
      <div className={cn("p-8 text-white text-center space-y-4", info.color.replace('text-', 'bg-'))}>
        <div className="inline-flex p-3 bg-white/20 rounded-2xl backdrop-blur-sm">
          <AlertTriangle className="w-10 h-10" />
        </div>
        <div className="space-y-1">
          <h2 className="text-3xl font-bold tracking-tight">{info.name}</h2>
          <p className="text-white/80 font-medium uppercase tracking-widest text-xs">Resultado del Triaje SET</p>
        </div>
      </div>

      <div className="p-8 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100 space-y-3">
            <div className="flex items-center gap-2 text-slate-500 font-bold text-[10px] uppercase tracking-wider">
              <Clock className="w-4 h-4" />
              Tiempo de espera estimado
            </div>
            <p className="text-2xl font-bold text-slate-900">{info.waitTime}</p>
          </div>

          <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100 space-y-3">
            <div className="flex items-center gap-2 text-slate-500 font-bold text-[10px] uppercase tracking-wider">
              <MapPin className="w-4 h-4" />
              Recomendación
            </div>
            <p className="text-lg font-semibold text-slate-900 leading-tight">{info.action}</p>
          </div>
        </div>

        <div className="flex flex-col items-center gap-4 p-6 bg-slate-50 rounded-3xl border border-slate-100">
          <div className="flex items-center gap-2 text-slate-500 font-bold text-[10px] uppercase tracking-widest mb-2">
            <QrCode className="w-4 h-4" />
            Código QR para Admisión
          </div>
          <div className="p-4 bg-white rounded-2xl shadow-sm border border-slate-200">
            <QRCodeSVG value={qrData} size={160} level="M" includeMargin={false} />
          </div>
          <p className="text-[10px] text-slate-400 text-center max-w-[200px]">
            Muestre este código al personal de triaje para agilizar su registro.
          </p>
        </div>

        {transcriptions.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest">Resumen de la Conversación</h3>
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex flex-col gap-2">
              {transcriptions.map((t, i) => (
                <div key={i} className={cn(
                  "text-xs px-3 py-1.5 rounded-lg max-w-[90%]",
                  t.isUser ? "bg-blue-50 text-blue-700 self-end" : "bg-white text-slate-600 self-start border border-slate-200"
                )}>
                  {t.text}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-3">
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest">Análisis Detallado</h3>
          <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100 italic text-slate-700 leading-relaxed">
            "{reason}"
          </div>
        </div>

        <div className="space-y-4">
          {level <= 2 && (
            <a
              href="tel:112"
              className="flex items-center justify-center gap-3 w-full py-4 bg-red-600 text-white rounded-2xl font-bold text-lg shadow-lg shadow-red-100 hover:bg-red-700 transition-all active:scale-[0.98]"
            >
              <PhoneCall className="w-6 h-6" />
              Llamar al 112
            </a>
          )}
          
          <button
            onClick={onReset}
            className="flex items-center justify-center gap-2 w-full py-4 bg-white text-slate-600 border border-slate-200 rounded-2xl font-semibold hover:bg-slate-50 transition-all"
          >
            <RefreshCcw className="w-5 h-5" />
            Nuevo Triaje
          </button>
        </div>

        <div className="pt-6 border-t border-slate-100">
          <div className="flex items-start gap-3 p-4 bg-slate-50 rounded-2xl text-[11px] text-slate-500 leading-normal">
            <AlertTriangle className="w-4 h-4 shrink-0 text-slate-400" />
            <p>
              <strong>AVISO MÉDICO:</strong> Este sistema es una herramienta de orientación basada en algoritmos de IA y no sustituye el juicio clínico de un profesional médico. Si siente que su vida corre peligro, llame inmediatamente a los servicios de emergencia.
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
