import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ChevronRight, ChevronLeft, AlertCircle, Info } from 'lucide-react';
import { CATS, FLOWS, TriageLevel } from '../constants';
import { cn } from '../lib/utils';

interface ManualTriageProps {
  onResult: (level: TriageLevel, reason: string) => void;
}

export const ManualTriage: React.FC<ManualTriageProps> = ({ onResult }) => {
  const [step, setStep] = useState(1);
  const [selectedCatId, setSelectedCatId] = useState<string | null>(null);
  const [painLevel, setPainLevel] = useState(0);

  const handleNext = () => {
    if (step === 1 && selectedCatId) {
      setStep(2);
    } else if (step === 2) {
      const cat = CATS.find(c => c.id === selectedCatId);
      const flow = FLOWS[selectedCatId] || { painScale: true };
      
      let level = TriageLevel.LEVEL_4;
      let reason = `Motivo: ${cat?.es}. Dolor: ${painLevel}/10.`;

      if (painLevel >= 9) {
        level = TriageLevel.LEVEL_2;
        reason += " Dolor extremo detectado.";
      } else if (painLevel >= 7) {
        level = TriageLevel.LEVEL_3;
        reason += " Dolor severo detectado.";
      } else if (selectedCatId === "dolor_toracico" || selectedCatId === "disnea" || selectedCatId === "sincope") {
        level = TriageLevel.LEVEL_2;
        reason += " Síntoma de alta prioridad (Riesgo vital potencial).";
      } else if (selectedCatId === "dolor_abdominal" || selectedCatId === "cefalea" || selectedCatId === "palpitaciones") {
        level = TriageLevel.LEVEL_3;
        reason += " Síntoma que requiere evaluación urgente.";
      } else if (selectedCatId === "fiebre" || selectedCatId === "vomitos" || selectedCatId === "traumatismo_ext") {
        level = TriageLevel.LEVEL_4;
        reason += " Síntoma de complejidad moderada.";
      } else {
        level = TriageLevel.LEVEL_5;
        reason += " Síntoma leve o no urgente.";
      }

      onResult(level, reason);
    }
  };

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-black/5 overflow-hidden">
      <div className="p-6 border-b border-slate-100 flex items-center justify-between">
        <h2 className="text-xl font-semibold text-slate-900">Triaje Manual</h2>
        <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded-full uppercase tracking-wider">
          Paso {step} de 2
        </span>
      </div>

      <div className="p-6">
        {step === 1 ? (
          <div className="space-y-4">
            <div className="flex items-start gap-3 p-4 bg-blue-50 rounded-2xl text-blue-800 text-sm">
              <Info className="w-5 h-5 shrink-0 mt-0.5" />
              <p>Seleccione el motivo de consulta que mejor describa su problema principal.</p>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
              {CATS.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCatId(cat.id)}
                  className={cn(
                    "flex items-center justify-between p-4 rounded-2xl border transition-all duration-200 text-left",
                    selectedCatId === cat.id
                      ? "bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-100"
                      : "bg-white border-slate-200 text-slate-700 hover:border-blue-300 hover:bg-slate-50"
                  )}
                >
                  <span className="font-medium text-sm">{cat.es}</span>
                  {selectedCatId === cat.id && <ChevronRight className="w-4 h-4" />}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-8 py-4">
            <div className="text-center space-y-2">
              <h3 className="text-lg font-medium text-slate-900">¿Cuál es su nivel de dolor?</h3>
              <p className="text-sm text-slate-500">Siendo 0 nada de dolor y 10 el máximo imaginable.</p>
            </div>

            <div className="space-y-6">
              <div className="flex justify-between px-2 text-2xl font-bold">
                <span className={cn(painLevel === 0 ? "text-slate-900" : "text-slate-300")}>0</span>
                <span className={cn(painLevel > 0 && painLevel < 10 ? "text-blue-600 scale-125 transition-transform" : "text-slate-300")}>
                  {painLevel}
                </span>
                <span className={cn(painLevel === 10 ? "text-red-600" : "text-slate-300")}>10</span>
              </div>
              
              <input
                type="range"
                min="0"
                max="10"
                value={painLevel}
                onChange={(e) => setPainLevel(parseInt(e.target.value))}
                className="w-full h-3 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
              
              <div className="flex justify-between text-[10px] uppercase tracking-widest font-bold text-slate-400">
                <span>Sin dolor</span>
                <span>Moderado</span>
                <span>Insoportable</span>
              </div>
            </div>

            <div className="p-4 bg-orange-50 border border-orange-100 rounded-2xl flex items-start gap-3 text-orange-800 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <p>Si siente dolor opresivo en el pecho que se irradia al brazo o mandíbula, llame al 112.</p>
            </div>
          </div>
        )}
      </div>

      <div className="p-6 bg-slate-50 border-t border-slate-100 flex gap-3">
        {step === 2 && (
          <button
            onClick={() => setStep(1)}
            className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl border border-slate-200 bg-white text-slate-600 font-medium hover:bg-slate-50 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            Atrás
          </button>
        )}
        <button
          onClick={handleNext}
          disabled={step === 1 && !selectedCatId}
          className={cn(
            "flex-[2] flex items-center justify-center gap-2 py-3 rounded-2xl font-semibold transition-all shadow-sm",
            step === 1 && !selectedCatId
              ? "bg-slate-200 text-slate-400 cursor-not-allowed"
              : "bg-blue-600 text-white hover:bg-blue-700 active:scale-[0.98]"
          )}
        >
          {step === 1 ? "Siguiente" : "Finalizar Triaje"}
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
