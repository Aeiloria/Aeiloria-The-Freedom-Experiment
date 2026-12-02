import React, { useState } from 'react';
import { MythReport, SimulationSnapshot } from '../types/simulation.ts';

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
    setIsLoadingAI(true);
    try {
      const res = await onRunLiveAIMyth();
      if (res) setReport(res);
    } finally {
      setIsLoadingAI(false);
    }
  };

  const isDormant = !snapshot.sentience_threshold_met;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 font-mono">
      <div className="bg-white border border-slate-300 w-full max-w-4xl max-h-[90vh] rounded-lg flex flex-col shadow-xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
          <div>
            <h2 className="text-sm font-bold text-slate-900 tracking-wide uppercase">
              ENGINE 12: HISTORY → MYTH ENGINE
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Receives physical history + sensory observational horizons to generate emergent cultural cosmologies
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleRunAI}
              disabled={isLoadingAI}
              className="px-3 py-1.5 text-xs font-semibold rounded bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white transition-colors cursor-pointer"
            >
              {isLoadingAI ? 'INDUCING VIA GEMINI...' : 'GENERATE VIA GEMINI MYTH ENGINE'}
            </button>
            <button
              onClick={onClose}
              className="text-slate-500 hover:text-slate-900 text-sm px-2 py-1 cursor-pointer"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-xs bg-white">
          {/* Status Banner */}
          <div
            className={`p-3.5 rounded border ${
              isDormant
                ? 'bg-amber-50 border-amber-200 text-amber-900'
                : 'bg-emerald-50 border-emerald-200 text-emerald-900'
            }`}
          >
            <span className="font-semibold block mb-0.5">
              {isDormant ? '▲ PRE-SENTIENT THRESHOLD PROTOCOL' : '● SENTIENT COMPLEXITY THRESHOLD ACTIVE'}
            </span>
            <p>
              {isDormant
                ? 'Sentience threshold requires complexity index > 0.75, minimum 3 active biomes, and DoF ratio > 0.75. Currently in preview simulation mode.'
                : 'Planetary self-organizing biomes have breached sentience threshold. Cultural myth-making active.'}
            </p>
          </div>

          {/* Interpretations List */}
          <div className="space-y-4">
            {report.interpretations.map((interp, idx) => (
              <div key={idx} className="bg-slate-50 p-4 rounded-lg border border-slate-200 space-y-3">
                <div className="flex justify-between items-start border-b border-slate-200 pb-2">
                  <span className="text-sm font-bold text-purple-800">{interp.culture_identifier}</span>
                  <span className="text-[10px] text-slate-600 font-semibold tabular-nums">
                    Ground Truth Alignment: {(interp.ground_truth_alignment_accuracy * 100).toFixed(0)}%
                  </span>
                </div>

                <div className="bg-white p-2.5 rounded border border-slate-200">
                  <span className="text-slate-500 text-[10px] block mb-0.5">SENSORY OBSERVATIONAL HORIZON:</span>
                  <span className="text-slate-800">{interp.sensory_horizon}</span>
                </div>

                <div>
                  <span className="text-purple-700 text-[10px] font-semibold block mb-0.5">MYTHIC COSMOLOGY:</span>
                  <p className="text-slate-900 text-xs italic bg-white p-2.5 rounded border border-slate-200">
                    "{interp.mythic_cosmology}"
                  </p>
                </div>

                <div>
                  <span className="text-sky-700 text-[10px] font-semibold block mb-0.5">ORIGIN ALLEGORY:</span>
                  <p className="text-slate-800 text-xs bg-white p-2.5 rounded border border-slate-200">
                    {interp.origin_allegory}
                  </p>
                </div>

                <div>
                  <span className="text-amber-700 text-[10px] font-semibold block mb-1">DIVERGENT SUPERSTITIONS:</span>
                  <ul className="list-disc list-inside text-slate-600 space-y-0.5">
                    {interp.divergent_superstitions.map((sup, sIdx) => (
                      <li key={sIdx}>{sup}</li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-slate-50 p-3 rounded border border-slate-200 text-[11px] text-slate-600">
            Rule: "The Myth Engine receives physical history plus each culture's actual observation access and generates
            interpretations, NEVER rewriting ground truth."
          </div>
        </div>
      </div>
    </div>
  );
};
