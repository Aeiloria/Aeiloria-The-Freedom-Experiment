import React, { useState } from 'react';
import { MythReport, SimulationSnapshot } from '../types/simulation.ts';
import { Scroll, Sparkles, X, Cpu, Compass, BookOpen, AlertCircle } from 'lucide-react';
import { cosmicAudio } from '../utils/audio.ts';

interface MythEngineModalProps {
  isOpen: boolean;
  onClose: () => void;
  snapshot: SimulationSnapshot;
  initialReport: MythReport;
  onRunLiveAIMyth: () => Promise<MythReport | null>;
}

export const MythEngineModal: React.FC<MythEngineModalProps> = ({
  isOpen,
  onClose,
  snapshot,
  initialReport,
  onRunLiveAIMyth,
}) => {
  const [report, setReport] = useState<MythReport>(initialReport);
  const [isLoadingAI, setIsLoadingAI] = useState(false);

  if (!isOpen) return null;

  const handleRunAI = async () => {
    cosmicAudio.playStepChime(750);
    setIsLoadingAI(true);
    try {
      const res = await onRunLiveAIMyth();
      if (res) {
        cosmicAudio.playSuccessChime();
        setReport(res);
      }
    } finally {
      setIsLoadingAI(false);
    }
  };

  const isDormant = !snapshot.sentience_threshold_met;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 font-mono select-none">
      <div className="bg-slate-900 border border-slate-700/80 w-full max-w-4xl max-h-[90vh] rounded-2xl flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex justify-between items-center bg-slate-950/90 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-purple-950/70 border border-purple-500/60 flex items-center justify-center text-purple-400 shadow-inner">
              <Scroll className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-slate-100 tracking-wide uppercase">
                  ENGINE 12: HISTORY → MYTH ENGINE
                </h2>
                <span className={`text-[10px] px-2 py-0.2 rounded-full font-bold border ${
                  isDormant
                    ? 'bg-amber-950 border-amber-800 text-amber-300'
                    : 'bg-emerald-950 border-emerald-800 text-emerald-300'
                }`}>
                  {isDormant ? 'PRE-SENTIENT' : 'SENTIENT COMPLEXITY'}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Receives physical history + sensory observational horizons to generate emergent cultural cosmologies
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleRunAI}
              disabled={isLoadingAI}
              className="px-3.5 py-1.5 text-xs font-bold rounded-lg bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white transition-all flex items-center gap-1.5 shadow-md shadow-purple-950/40 active:scale-95"
            >
              <Cpu className="w-3.5 h-3.5" />
              <span>{isLoadingAI ? 'INDUCING VIA GEMINI...' : 'GENERATE VIA GEMINI MYTH ENGINE'}</span>
            </button>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-slate-100 p-1.5 rounded-lg hover:bg-slate-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-xs">
          {/* Status Banner */}
          <div className={`p-4 rounded-xl border flex items-start gap-3 shadow-inner ${
            isDormant
              ? 'bg-amber-950/30 border-amber-800/80 text-amber-200'
              : 'bg-emerald-950/30 border-emerald-800/80 text-emerald-200'
          }`}>
            <AlertCircle className={`w-5 h-5 shrink-0 mt-0.5 ${isDormant ? 'text-amber-400' : 'text-emerald-400'}`} />
            <div>
              <span className="font-bold text-xs block mb-0.5">
                {isDormant ? 'PRE-SENTIENT THRESHOLD PROTOCOL' : 'SENTIENT COMPLEXITY THRESHOLD ACTIVE'}
              </span>
              <p className="text-[11px] leading-relaxed text-slate-300">
                {isDormant
                  ? 'Sentience threshold requires complexity index > 0.75, minimum 3 active biomes, and DoF ratio > 0.75. Currently in preview simulation mode.'
                  : 'Planetary self-organizing biomes have breached sentience threshold. Cultural myth-making active.'}
              </p>
            </div>
          </div>

          {/* Interpretations List */}
          <div className="space-y-4">
            {report.interpretations.map((interp, idx) => (
              <div key={idx} className="bg-slate-950/80 p-5 rounded-xl border border-slate-800/80 space-y-3.5 shadow-md">
                <div className="flex justify-between items-start border-b border-slate-900 pb-2.5">
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-purple-400" />
                    <span className="text-sm font-bold text-purple-300">
                      {interp.culture_identifier}
                    </span>
                  </div>
                  <span className="text-[10px] bg-slate-900 text-slate-300 font-bold px-2.5 py-0.5 rounded-full border border-slate-800">
                    Ground Truth Alignment: {(interp.ground_truth_alignment_accuracy * 100).toFixed(0)}%
                  </span>
                </div>

                <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800/80">
                  <span className="text-slate-500 text-[10px] block font-bold mb-1 flex items-center gap-1">
                    <Compass className="w-3 h-3 text-sky-400" />
                    <span>SENSORY OBSERVATIONAL HORIZON:</span>
                  </span>
                  <span className="text-slate-300 text-[11px] leading-relaxed">{interp.sensory_horizon}</span>
                </div>

                <div>
                  <span className="text-purple-400 text-[10px] block font-bold mb-1">MYTHIC COSMOLOGY:</span>
                  <p className="text-slate-200 text-xs italic bg-slate-900/40 p-3 rounded-lg border border-slate-800/60 leading-relaxed">
                    &quot;{interp.mythic_cosmology}&quot;
                  </p>
                </div>

                <div>
                  <span className="text-sky-400 text-[10px] block font-bold mb-1">ORIGIN ALLEGORY:</span>
                  <p className="text-slate-300 text-xs bg-slate-900/40 p-3 rounded-lg border border-slate-800/60 leading-relaxed">
                    {interp.origin_allegory}
                  </p>
                </div>

                <div>
                  <span className="text-amber-400/90 text-[10px] block font-bold mb-1">DIVERGENT SUPERSTITIONS:</span>
                  <ul className="list-disc list-inside text-slate-300 space-y-1 text-[11px]">
                    {interp.divergent_superstitions.map((sup, sIdx) => (
                      <li key={sIdx}>{sup}</li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-800 text-[11px] text-slate-500 shadow-inner">
            <span className="text-slate-400 font-bold block mb-0.5">GROUND TRUTH INVARIANCE:</span>
            Rule: &quot;The Myth Engine receives physical history plus each culture&apos;s actual observation access and generates
            interpretations, NEVER rewriting ground truth.&quot;
          </div>
        </div>
      </div>
    </div>
  );
};
