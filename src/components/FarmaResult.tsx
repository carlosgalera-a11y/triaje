import React from 'react';
import { motion } from 'motion/react';
import { Pill, PhoneCall, AlertTriangle, RefreshCcw, MapPin, Video, QrCode } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { cn } from '../lib/utils';

interface FarmaResultProps {
  level: string;
  recommendation: string;
  system: string;
  transcriptions: { text: string, isUser: boolean }[];
  onReset: () => void;
}

export const FarmaResult: React.FC<FarmaResultProps> = ({ level, recommendation, system, transcriptions, onReset }) => {
  const isUrgencias = level === 'urgencias';
  const isTeleconsulta = level === 'teleconsulta';
  const isFarmacia = level === 'farmacia';

  const qrData = JSON.stringify({
    type: 'FARMA_CRIBADO',
    level,
    recommendation,
    system,
    timestamp: new Date().toISOString(),
    transcriptions: transcriptions.slice(-3)
  });

  const config = {
    urgencias: {
      title: "Derivación a Urgencias",
      color: "text-red-600",
      bgColor: "bg-red-50",
      borderColor: "border-red-200",
      headerBg: "bg-red-600",
      icon: <AlertTriangle className="w-10 h-10" />,
      action: "Acuda a urgencias inmediatamente."
    },
    teleconsulta: {
      title: "Teleconsulta Médica",
      color: "text-orange-600",
      bgColor: "bg-orange-50",
      borderColor: "border-orange-200",
      headerBg: "bg-orange-500",
      icon: <Video className="w-10 h-10" />,
      action: "Se recomienda videoconsulta para diagnóstico y prescripción."
    },
    farmacia: {
      title: "Tratamiento en Farmacia",
      color: "text-emerald-700",
      bgColor: "bg-emerald-50",
      borderColor: "border-emerald-200",
      headerBg: "bg-emerald-600",
      icon: <Pill className="w-10 h-10" />,
      action: "Puede ser tratado por el farmacéutico con medicamentos sin receta."
    }
  }[level] || {
    title: "Resultado de Cribado",
    color: "text-slate-600",
    bgColor: "bg-slate-50",
    borderColor: "border-slate-200",
    headerBg: "bg-slate-600",
    icon: <AlertTriangle className="w-10 h-10" />,
    action: ""
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-white rounded-3xl shadow-xl border border-black/5 overflow-hidden max-w-2xl mx-auto"
    >
      <div className={cn("p-8 text-white text-center space-y-4", config.headerBg)}>
        <div className="inline-flex p-3 bg-white/20 rounded-2xl backdrop-blur-sm">
          {config.icon}
        </div>
        <div className="space-y-1">
          <h2 className="text-3xl font-bold tracking-tight">{config.title}</h2>
          <p className="text-white/80 font-medium uppercase tracking-widest text-xs">FarmaCribado — {system}</p>
        </div>
      </div>

      <div className="p-8 space-y-8">
        <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100 space-y-3 text-center">
          <div className="flex items-center justify-center gap-2 text-slate-500 font-bold text-[10px] uppercase tracking-wider">
            <MapPin className="w-4 h-4" />
            Recomendación Principal
          </div>
          <p className="text-xl font-bold text-slate-900 leading-tight">{config.action}</p>
        </div>

        <div className="flex flex-col items-center gap-4 p-6 bg-slate-50 rounded-3xl border border-slate-100">
          <div className="flex items-center gap-2 text-slate-500 font-bold text-[10px] uppercase tracking-widest mb-2">
            <QrCode className="w-4 h-4" />
            Código QR para Farmacia/Consulta
          </div>
          <div className="p-4 bg-white rounded-2xl shadow-sm border border-slate-200">
            <QRCodeSVG value={qrData} size={160} level="M" includeMargin={false} />
          </div>
          <p className="text-[10px] text-slate-400 text-center max-w-[200px]">
            Muestre este código al profesional sanitario para agilizar su atención.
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
            "{recommendation}"
          </div>
        </div>

        <div className="space-y-4">
          {isUrgencias && (
            <a
              href="tel:112"
              className="flex items-center justify-center gap-3 w-full py-4 bg-red-600 text-white rounded-2xl font-bold text-lg shadow-lg shadow-red-100 hover:bg-red-700 transition-all active:scale-[0.98]"
            >
              <PhoneCall className="w-6 h-6" />
              Llamar al 112
            </a>
          )}
          
          {isTeleconsulta && (
            <button
              className="flex items-center justify-center gap-3 w-full py-4 bg-orange-500 text-white rounded-2xl font-bold text-lg shadow-lg shadow-orange-100 hover:bg-orange-600 transition-all active:scale-[0.98]"
            >
              <Video className="w-6 h-6" />
              Iniciar Teleconsulta
            </button>
          )}

          <button
            onClick={onReset}
            className="flex items-center justify-center gap-2 w-full py-4 bg-white text-slate-600 border border-slate-200 rounded-2xl font-semibold hover:bg-slate-50 transition-all"
          >
            <RefreshCcw className="w-5 h-5" />
            Nuevo Cribado
          </button>
        </div>
      </div>
    </motion.div>
  );
};
