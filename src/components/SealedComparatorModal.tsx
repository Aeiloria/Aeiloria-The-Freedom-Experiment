import React, { useState } from 'react';
import { TargetComparisonReport, SimulationSnapshot, ReverseInferenceReport } from '../types/simulation.ts';
import { SEALED_FREEDOM_REFERENCE } from '../engines/sealedReference.ts';
import { KeyRound, Lock, Unlock, X, Cpu, ShieldCheck, CheckCircle2, AlertCircle } from 'lucide-react';
import { cosmicAudio } from '../utils/audio.ts';

interface SealedComparatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  snapshot: SimulationSnapshot;
  reverseReport: ReverseInferenceReport;
  initialReport: TargetComparisonReport;
  onRunLiveAIComparison: () => Promise<TargetComparisonReport | null>;
}

export const SealedComparatorModal: React.FC<SealedComparatorModalProps> = ({
  isOpen,
  onClose,
  snapshot,
  reverseReport,
  initialReport,
  onRunLiveAIComparison,
}) => {
  const [report, setReport] = useState<TargetComparisonReport>(initialReport);
  const [isSealBroken, setIsSealBroken] = useState(false);
  const [isLoadingAI, setIsLoadingAI] = useState(false);

  if (!isOpen) return null;

  const handleBreakSeal = () => {
    cosmicAudio.playSealBreakChime();
    setIsSealBroken(true);
  };

  const handleRunAI = async () => {
    cosmicAudio.playStepChime(800);
    setIsLoadingAI(true);
    try {
      const newReport = await onRunLiveAIComparison();
      if (newReport) {
        cosmicAudio.playSuccessChime();
        setReport(newReport);
      }
    } finally {
      setIsLoadingAI(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 font-mono select-none">
      <div className="bg-slate-900 border border-slate-700/80 w-full max-w-5xl max-h-[92vh] rounded-2xl flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex justify-between items-center bg-slate-950/90 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className={`w-9 h-9 rounded-xl border flex items-center justify-center shadow-inner ${
              isSealBroken
                ? 'bg-amber-950/70 border-amber-500/60 text-amber-400'
                : 'bg-rose-950/70 border-rose-500/60 text-rose-400'
            }`}>
              {isSealBroken ? <Unlock className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-slate-100 tracking-wide uppercase">
                  ENGINE 11: SEALED TARGET COMPARATOR // THE ENVELOPE OPENER
                </h2>
                <span className={`text-[10px] px-2 py-0.2 rounded-full font-bold border ${
                  isSealBroken
                    ? 'bg-amber-950 border-amber-800 text-amber-300'
                    : 'bg-rose-950 border-rose-800 text-rose-300 animate-pulse'
                }`}>
                  {isSealBroken ? 'SEAL BROKEN' : 'CRYPTO SEALED'}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                The ONLY module permitted to view both blind inferences and the sealed Keylontic reference
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {isSealBroken && (
              <button
                onClick={handleRunAI}
                disabled={isLoadingAI}
                className="px-3.5 py-1.5 text-xs font-bold rounded-lg bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white transition-all flex items-center gap-1.5 shadow-md shadow-amber-950/40 active:scale-95"
              >
                <Cpu className="w-3.5 h-3.5" />
                <span>{isLoadingAI ? 'ANALYZING VIA GEMINI COMPARATOR...' : 'RUN GEMINI TARGET COMPARATOR'}</span>
              </button>
            )}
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
          {!isSealBroken ? (
            /* Sealed Envelope Chamber State */
            <div className="p-8 text-center space-y-5 max-w-xl mx-auto my-10 bg-slate-950/90 rounded-2xl border border-slate-800 shadow-2xl">
              <div className="w-20 h-20 mx-auto rounded-2xl bg-amber-950/40 border border-amber-600/70 flex items-center justify-center text-amber-400 shadow-lg shadow-amber-950/30">
                <KeyRound className="w-10 h-10" />
              </div>

              <div>
                <h3 className="text-base font-bold text-slate-100 uppercase tracking-wider">
                  SEALED VALIDATION TARGET ENVELOPE
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Target Virtue: <span className="text-slate-200 font-bold">{SEALED_FREEDOM_REFERENCE.virtue_name}</span>
                </p>
                <div className="mt-2 inline-block bg-slate-900 px-3 py-1 rounded-lg border border-slate-800">
                  <span className="text-[10px] text-slate-500 mr-2 font-semibold">CRYPTO SEAL:</span>
                  <span className="font-mono text-sky-400 font-bold text-[11px]">{SEALED_FREEDOM_REFERENCE.sealed_hash}</span>
                </div>
              </div>

              <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 text-[11px] text-slate-400 text-left space-y-1.5 shadow-inner">
                <span className="text-slate-300 font-bold flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-amber-400" />
                  <span>ARCHITECTURAL RULE:</span>
                </span>
                <p className="leading-relaxed">
                  &quot;No engine receives information it would not yet be capable of knowing. The known reference code for Freedom
                  has been strictly sealed throughout generation to prevent bias.&quot;
                </p>
              </div>

              <button
                onClick={handleBreakSeal}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider transition-all shadow-xl shadow-amber-950/50 active:scale-98 flex items-center justify-center gap-2 cursor-pointer"
              >
                <Unlock className="w-4 h-4 fill-current" />
                <span>UNSEAL ENVELOPE &amp; COMPUTE CONVERGENCE</span>
              </button>
            </div>
          ) : (
            /* Unsealed Comparison Analysis View */
            <>
              {/* Verdict Banner */}
              <div className="bg-slate-950/90 p-5 rounded-2xl border border-slate-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-xl">
                <div>
                  <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                    TARGET COMPARATOR CONCLUSION
                  </div>
                  <div className="text-xl font-black tracking-tight mt-1 flex items-center gap-3">
                    <span
                      className={
                        report.verdict === 'CONVERGENT'
                          ? 'text-emerald-400'
                          : report.verdict === 'PARTIALLY CONVERGENT'
                          ? 'text-sky-400'
                          : 'text-amber-400'
                      }
                    >
                      {report.verdict}
                    </span>
                    <span className="text-sm text-slate-400 font-normal">
                      ({report.overall_convergence_score}% Structural Match)
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-2 max-w-2xl leading-relaxed">
                    {report.scientific_critique}
                  </p>
                </div>

                {/* Scale Convergence Badges */}
                <div className="grid grid-cols-2 gap-2 text-[10px] w-full md:w-auto">
                  <div className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800">
                    <span className="text-slate-500 block font-semibold">Quantum Spark:</span>
                    <span className="text-sky-400 font-bold text-xs">{report.convergence_by_scale.quantum_spark}%</span>
                  </div>
                  <div className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800">
                    <span className="text-slate-500 block font-semibold">Chemical / Mineral:</span>
                    <span className="text-emerald-400 font-bold text-xs">{report.convergence_by_scale.chemical_mineral}%</span>
                  </div>
                  <div className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800">
                    <span className="text-slate-500 block font-semibold">Planetary Field:</span>
                    <span className="text-indigo-400 font-bold text-xs">{report.convergence_by_scale.planetary_field}%</span>
                  </div>
                  <div className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800">
                    <span className="text-slate-500 block font-semibold">Biosphere:</span>
                    <span className="text-teal-400 font-bold text-xs">{report.convergence_by_scale.systemic_biosphere}%</span>
                  </div>
                </div>
              </div>

              {/* Side-by-Side Property Comparison Matrix */}
              <div>
                <h3 className="text-slate-200 font-bold mb-3 border-b border-slate-800 pb-2 flex justify-between items-center">
                  <span>STRUCTURAL CORRESPONDENCE AUDIT (SEALED REFERENCE VS BLIND INFERENCE)</span>
                  <span className="text-[11px] text-slate-500 font-normal">
                    Earliest Detection: Timestep {report.earliest_timestep_detectable} · Trajectory: {report.trajectory_over_time}
                  </span>
                </h3>

                <div className="space-y-3">
                  {report.property_comparisons.map((item, idx) => (
                    <div key={idx} className="bg-slate-950/80 p-4 rounded-xl border border-slate-800/80 space-y-2.5 shadow-sm">
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="font-bold text-slate-200 text-xs">{item.reference_property}</span>
                          <span className="text-[10px] text-slate-500 ml-2 font-mono">
                            ({item.category.replace('_', ' ')})
                          </span>
                        </div>

                        <span
                          className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold border ${
                            item.match_type === 'exact'
                              ? 'bg-emerald-950/80 text-emerald-300 border-emerald-700'
                              : item.match_type === 'strong'
                              ? 'bg-sky-950/80 text-sky-300 border-sky-700'
                              : item.match_type === 'partial'
                              ? 'bg-amber-950/80 text-amber-300 border-amber-700'
                              : 'bg-rose-950/80 text-rose-300 border-rose-700'
                          }`}
                        >
                          {item.match_type.toUpperCase()} MATCH
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                        <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800">
                          <span className="text-amber-400/90 text-[10px] font-bold block mb-1">
                            SEALED KEYLONTIC TARGET VALUE:
                          </span>
                          <span className="text-slate-300 leading-snug">{item.reference_value}</span>
                        </div>

                        <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800">
                          <span className="text-sky-400/90 text-[10px] font-bold block mb-1">
                            BLIND SIMULATION EVIDENCE:
                          </span>
                          <span className="text-slate-300 leading-snug">{item.blind_inference}</span>
                        </div>
                      </div>

                      <div className="text-[11px] text-slate-400 bg-slate-950 p-2.5 rounded-lg border border-slate-900">
                        <span className="text-slate-500 font-semibold">Measurable Ground Truth:</span> {item.evidence_from_simulation}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Strict Audit Footnote */}
              <div className="bg-slate-900/40 p-4 rounded-xl border border-slate-800 text-[11px] text-slate-400 shadow-md">
                <span className="text-slate-300 font-bold block mb-1">METRIC PURITY AUDIT</span>
                &quot;Do not award similarity based on poetic interpretation. Prefer measurable structural correspondence.
                Separate direct convergence and derived convergence from metaphorical resemblance. Only direct and derived
                count toward the primary convergence score.&quot;
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
