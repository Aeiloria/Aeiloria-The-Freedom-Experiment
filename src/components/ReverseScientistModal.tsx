import React, { useState } from 'react';
import { ReverseInferenceReport, SimulationSnapshot } from '../types/simulation.ts';
import { Sparkles, EyeOff, X, ShieldAlert, Cpu, AlertTriangle, Layers } from 'lucide-react';
import { cosmicAudio } from '../utils/audio.ts';

interface ReverseScientistModalProps {
  isOpen: boolean;
  onClose: () => void;
  snapshot: SimulationSnapshot;
  initialReport: ReverseInferenceReport;
  onRunLiveAIInference: () => Promise<ReverseInferenceReport | null>;
}

export const ReverseScientistModal: React.FC<ReverseScientistModalProps> = ({
  isOpen,
  onClose,
  snapshot,
  initialReport,
  onRunLiveAIInference,
}) => {
  const [report, setReport] = useState<ReverseInferenceReport>(initialReport);
  const [isLoadingAI, setIsLoadingAI] = useState(false);

  if (!isOpen) return null;

  const handleRunAI = async () => {
    cosmicAudio.playStepChime(700);
    setIsLoadingAI(true);
    try {
      const newReport = await onRunLiveAIInference();
      if (newReport) {
        cosmicAudio.playSuccessChime();
        setReport(newReport);
      }
    } finally {
      setIsLoadingAI(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 font-mono select-none">
      <div className="bg-slate-900 border border-slate-700/80 w-full max-w-4xl max-h-[90vh] rounded-2xl flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex justify-between items-center bg-slate-950/90 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-sky-950/70 border border-sky-500/50 flex items-center justify-center text-sky-400 shadow-inner">
              <EyeOff className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-slate-100 tracking-wide uppercase">
                  ENGINE 10: BLIND REVERSE-INFERENCE ENGINE
                </h2>
                <span className="text-[10px] px-2 py-0.2 rounded-full bg-sky-950 border border-sky-800 text-sky-300 font-bold">
                  STRICT ISOLATION
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Role: Blind Reverse Scientist · Evaluates planetary data with reference strictly SEALED
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleRunAI}
              disabled={isLoadingAI}
              className="px-3.5 py-1.5 text-xs font-bold rounded-lg bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white transition-all flex items-center gap-1.5 shadow-md shadow-sky-950/40 active:scale-95"
            >
              <Cpu className="w-3.5 h-3.5" />
              <span>{isLoadingAI ? 'QUERYING GEMINI BLIND SCIENTIST...' : 'RUN GEMINI BLIND SCIENTIST'}</span>
            </button>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-slate-100 p-1.5 rounded-lg hover:bg-slate-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-xs">
          {/* Isolation Guarantee Banner */}
          <div className="bg-sky-950/40 border border-sky-800/80 p-3.5 rounded-xl text-sky-200 flex items-start gap-3 shadow-inner">
            <ShieldAlert className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" />
            <div>
              <div className="font-bold text-sky-300 mb-0.5">STRICT BLIND PROTOCOL ENFORCED</div>
              <div className="text-slate-300 text-[11px] leading-relaxed">
                This engine has NO access to the generating virtue&apos;s sealed reference properties.
                Inferences are derived exclusively from observed measurements, spectral frequencies, and phase-space trajectories.
              </div>
            </div>
          </div>

          {/* Core Telemetry Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800/80 shadow-md">
              <span className="text-slate-500 block text-[10px] font-bold">CHARACTERISTIC SPECTRUM:</span>
              <span className="text-sky-400 font-extrabold text-base">
                {report.characteristic_spectrum.peak_wavelength_nm} nm
              </span>
              <span className="block text-[11px] text-slate-300 mt-1 font-medium">
                {report.characteristic_spectrum.color_description}
              </span>
            </div>

            <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800/80 shadow-md">
              <span className="text-slate-500 block text-[10px] font-bold">FIELD TOPOLOGY:</span>
              <span className="text-emerald-400 font-bold text-sm">
                {report.field_topology}
              </span>
              <span className="block text-[10px] text-slate-400 mt-1">
                Bow shock standoff: <strong className="text-slate-200">{snapshot.atmosphere.bow_shock_standoff_km.toLocaleString()} km</strong>
              </span>
            </div>

            <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800/80 shadow-md">
              <span className="text-slate-500 block text-[10px] font-bold">EFFECTIVE DIMENSION / DOF:</span>
              <span className="text-indigo-400 font-bold text-sm">
                {report.degrees_of_freedom_mathematical}
              </span>
              <span className="block text-[10px] text-slate-400 mt-1 truncate">
                Accessibility: {report.state_accessibility_profile}
              </span>
            </div>
          </div>

          {/* Inferences Breakdown with Falsification Criteria */}
          <div>
            <h3 className="text-slate-200 font-bold mb-3 border-b border-slate-800 pb-2 flex items-center gap-2">
              <Layers className="w-4 h-4 text-sky-400" />
              <span>OBSERVATIONAL INFERENCES &amp; FALSIFICATION CRITERIA</span>
            </h3>

            <div className="space-y-3">
              {report.inferences.map((inf, idx) => (
                <div key={idx} className="bg-slate-950/70 p-4 rounded-xl border border-slate-800/80 space-y-2.5 shadow-sm">
                  <div className="flex justify-between items-start">
                    <span className="font-bold text-slate-200 text-xs">{inf.property}</span>
                    <span className="text-[10px] bg-slate-800 text-sky-400 font-bold px-2 py-0.5 rounded-full border border-slate-700">
                      Confidence: {(inf.confidence * 100).toFixed(0)}%
                    </span>
                  </div>

                  <div>
                    <span className="text-slate-500 text-[10px] block font-semibold">MEASUREMENTS:</span>
                    <span className="text-slate-400 text-[11px]">{inf.observed_measurements}</span>
                  </div>

                  <div className="bg-slate-900/50 p-2.5 rounded-lg border border-slate-800/60">
                    <span className="text-slate-500 text-[10px] block font-semibold mb-0.5">INFERENCE:</span>
                    <span className="text-slate-200 font-medium text-[11px]">{inf.inference}</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-slate-900">
                    <div className="bg-amber-950/20 p-2 rounded-lg border border-amber-900/30">
                      <span className="text-amber-400 text-[10px] block font-bold mb-0.5">COMPETING INTERPRETATIONS:</span>
                      <ul className="list-disc list-inside text-slate-400 text-[11px] space-y-0.5">
                        {inf.competing_interpretations.map((c, i) => (
                          <li key={i}>{c}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="bg-rose-950/20 p-2 rounded-lg border border-rose-900/30">
                      <span className="text-rose-400 text-[10px] block font-bold mb-0.5">FALSIFICATION CRITERIA:</span>
                      <span className="text-slate-300 text-[11px] leading-relaxed">{inf.falsification_criteria}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Dominant Resonances & Anomalies */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800/80 shadow-md">
              <span className="text-slate-200 font-bold block mb-2 text-xs">RESONANCE STRUCTURES</span>
              <ul className="space-y-1.5 text-slate-400 text-[11px]">
                {report.dominant_oscillatory_frequencies.map((freq, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-sky-400" />
                    <span>{freq}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800/80 shadow-md">
              <span className="text-slate-200 font-bold block mb-2 text-xs">PRESERVED ANOMALIES</span>
              <ul className="space-y-1.5 text-slate-400 text-[11px]">
                {report.detected_anomalies.map((anom, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>{anom}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
