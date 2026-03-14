/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Stethoscope, Mic, ListChecks, ShieldCheck, HeartPulse, AlertCircle, Pill, ChevronRight } from 'lucide-react';
import { VoiceTriage } from './components/VoiceTriage';
import { ManualTriage } from './components/ManualTriage';
import { TriageResult } from './components/TriageResult';
import { FarmaResult } from './components/FarmaResult';
import { TriageLevel } from './constants';
import { cn } from './lib/utils';

type View = 'home' | 'voice' | 'manual' | 'result' | 'farmaVoice' | 'farmaResult';

export default function App() {
  const [view, setView] = useState<View>('home');
  const [result, setResult] = useState<{ level: TriageLevel; reason: string } | null>(null);
  const [farmaResult, setFarmaResult] = useState<{ level: string; recommendation: string; system: string } | null>(null);
  const [transcriptions, setTranscriptions] = useState<{ text: string, isUser: boolean }[]>([]);

  const handleResult = (level: TriageLevel, reason: string) => {
    setResult({ level, reason });
    setView('result');
  };

  const handleFarmaResult = (level: string, recommendation: string, system: string) => {
    setFarmaResult({ level, recommendation, system });
    setView('farmaResult');
  };

  const startVoiceTriage = () => {
    setTranscriptions([]);
    setView('voice');
  };

  const startFarmaVoiceTriage = () => {
    setTranscriptions([]);
    setView('farmaVoice');
  };

  const reset = () => {
    setResult(null);
    setFarmaResult(null);
    setTranscriptions([]);
    setView('home');
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] font-sans text-slate-900 selection:bg-blue-100 selection:text-blue-900">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={reset}>
            <div className="w-8 h-8 bg-[#023E8A] rounded-lg flex items-center justify-center text-white">
              <HeartPulse className="w-5 h-5" />
            </div>
            <span className="font-bold text-lg tracking-tight text-[#023E8A]">TriajeSalud <span className="text-blue-600">AI</span></span>
          </div>
          <div className="hidden sm:flex items-center gap-6 text-sm font-medium text-slate-500">
            <span className="hover:text-blue-600 transition-colors cursor-pointer">Protocolo SET</span>
            <span className="hover:text-blue-600 transition-colors cursor-pointer">FarmaCribado</span>
            <div className="flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full text-xs font-bold border border-emerald-100">
              <ShieldCheck className="w-3.5 h-3.5" />
              SISTEMA SEGURO
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-12">
        <AnimatePresence mode="wait">
          {view === 'home' && (
            <motion.div
              key="home"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-12"
            >
              <div className="text-center space-y-4 max-w-2xl mx-auto">
                <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[#0c4a6e] leading-[1.1]">
                  Autotriaje Digital <br />
                  <span className="text-[#023E8A]">Inteligente y Multiidioma</span>
                </h1>
                <p className="text-lg text-slate-500 leading-relaxed">
                  Sistema basado en el SET del Servicio Murciano de Salud. Evaluación inmediata mediante IA conversacional o cuestionario clínico.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* SET Voice */}
                <button
                  onClick={startVoiceTriage}
                  className="group relative p-8 bg-white rounded-[2rem] border border-slate-200 shadow-sm hover:shadow-xl hover:border-blue-200 transition-all duration-300 text-left overflow-hidden"
                >
                  <div className="absolute top-0 right-0 p-8 text-blue-50 group-hover:text-blue-100 transition-colors">
                    <Mic className="w-32 h-32 -mr-8 -mt-8" />
                  </div>
                  <div className="relative z-10 space-y-6">
                    <div className="w-14 h-14 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-blue-100">
                      <Mic className="w-7 h-7" />
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-2xl font-bold text-slate-900">Triaje por Voz SET</h3>
                      <p className="text-slate-500 leading-relaxed">
                        Hable en cualquier idioma. La IA analizará sus síntomas y clasificará según el protocolo SET.
                      </p>
                    </div>
                    <div className="flex items-center gap-2 text-blue-600 font-bold text-sm">
                      Comenzar triaje IA
                      <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </button>

                {/* Farma Voice */}
                <button
                  onClick={startFarmaVoiceTriage}
                  className="group relative p-8 bg-white rounded-[2rem] border border-slate-200 shadow-sm hover:shadow-xl hover:border-emerald-200 transition-all duration-300 text-left overflow-hidden"
                >
                  <div className="absolute top-0 right-0 p-8 text-emerald-50 group-hover:text-emerald-100 transition-colors">
                    <Pill className="w-32 h-32 -mr-8 -mt-8" />
                  </div>
                  <div className="relative z-10 space-y-6">
                    <div className="w-14 h-14 bg-emerald-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-emerald-100">
                      <Pill className="w-7 h-7" />
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-2xl font-bold text-slate-900">FarmaCribado Voz</h3>
                      <p className="text-slate-500 leading-relaxed">
                        Cribado farmacéutico por voz. Determine si necesita farmacia, teleconsulta o urgencias.
                      </p>
                    </div>
                    <div className="flex items-center gap-2 text-emerald-600 font-bold text-sm">
                      Iniciar cribado IA
                      <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </button>

                {/* Manual Triage */}
                <button
                  onClick={() => setView('manual')}
                  className="group relative p-8 bg-white rounded-[2rem] border border-slate-200 shadow-sm hover:shadow-xl hover:border-slate-300 transition-all duration-300 text-left overflow-hidden md:col-span-2"
                >
                  <div className="absolute top-0 right-0 p-8 text-slate-50 group-hover:text-slate-100 transition-colors">
                    <ListChecks className="w-32 h-32 -mr-8 -mt-8" />
                  </div>
                  <div className="relative z-10 flex flex-col md:flex-row md:items-center gap-6">
                    <div className="w-14 h-14 bg-slate-900 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-slate-100 shrink-0">
                      <ListChecks className="w-7 h-7" />
                    </div>
                    <div className="space-y-1 flex-1">
                      <h3 className="text-2xl font-bold text-slate-900">Cuestionario Manual SET</h3>
                      <p className="text-slate-500 leading-relaxed">
                        Selección estructurada de síntomas y escala de dolor para una clasificación precisa.
                      </p>
                    </div>
                    <div className="flex items-center gap-2 text-slate-900 font-bold text-sm shrink-0">
                      Iniciar cuestionario
                      <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </button>
              </div>

              <div className="p-6 bg-amber-50 border border-amber-100 rounded-3xl flex items-start gap-4 max-w-3xl mx-auto">
                <AlertCircle className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h4 className="font-bold text-amber-900 text-sm italic">Aviso Importante</h4>
                  <p className="text-amber-800/80 text-xs leading-relaxed">
                    Esta herramienta es orientativa y NO sustituye la valoración de un profesional sanitario. Ante una emergencia vital, llame inmediatamente al 112.
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {view === 'voice' && (
            <motion.div
              key="voice"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="max-w-2xl mx-auto"
            >
              <button onClick={() => setView('home')} className="mb-6 text-slate-400 hover:text-slate-600 flex items-center gap-2 text-sm font-medium transition-colors">
                ← Volver al inicio
              </button>
              <VoiceTriage 
                onResult={handleResult} 
                mode="set" 
                transcriptions={transcriptions}
                setTranscriptions={setTranscriptions}
              />
            </motion.div>
          )}

          {view === 'farmaVoice' && (
            <motion.div
              key="farmaVoice"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="max-w-2xl mx-auto"
            >
              <button onClick={() => setView('home')} className="mb-6 text-slate-400 hover:text-slate-600 flex items-center gap-2 text-sm font-medium transition-colors">
                ← Volver al inicio
              </button>
              <VoiceTriage 
                onResult={handleResult} 
                onFarmaResult={handleFarmaResult} 
                mode="farma" 
                transcriptions={transcriptions}
                setTranscriptions={setTranscriptions}
              />
            </motion.div>
          )}

          {view === 'manual' && (
            <motion.div
              key="manual"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="max-w-2xl mx-auto"
            >
              <button onClick={() => setView('home')} className="mb-6 text-slate-400 hover:text-slate-600 flex items-center gap-2 text-sm font-medium transition-colors">
                ← Volver al inicio
              </button>
              <ManualTriage onResult={handleResult} />
            </motion.div>
          )}

          {view === 'result' && result && (
            <TriageResult 
              level={result.level} 
              reason={result.reason} 
              transcriptions={transcriptions}
              onReset={reset} 
            />
          )}

          {view === 'farmaResult' && farmaResult && (
            <FarmaResult
              level={farmaResult.level}
              recommendation={farmaResult.recommendation}
              system={farmaResult.system}
              transcriptions={transcriptions}
              onReset={reset}
            />
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="mt-auto py-12 border-t border-slate-200 bg-white">
        <div className="max-w-5xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-2 opacity-50">
            <Stethoscope className="w-5 h-5" />
            <span className="font-bold text-sm uppercase tracking-widest">TriajeSalud AI</span>
          </div>
          <div className="flex gap-8 text-xs font-bold text-slate-400 uppercase tracking-widest">
            <span className="hover:text-slate-600 cursor-pointer">Privacidad</span>
            <span className="hover:text-slate-600 cursor-pointer">Términos</span>
            <span className="hover:text-slate-600 cursor-pointer">Contacto</span>
          </div>
          <p className="text-xs text-slate-400">© 2026 TriajeSalud. Area II Cartagena — SMS.</p>
        </div>
      </footer>
    </div>
  );
}
