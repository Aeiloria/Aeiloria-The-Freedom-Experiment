import React from 'react';
import { CounterfactualBranch, TargetComparisonReport } from '../types/simulation.ts';
import { BifurcationEventLogSidebar } from './BifurcationEventLogSidebar.tsx';
import {
  GitBranch,
  GitFork,
  Scale,
  Sparkles,
  AlertCircle,
  ShieldAlert,
  ArrowRight,
  CheckCircle2,
  TrendingUp,
  Cpu
} from 'lucide-react';
import { cosmicAudio } from '../utils/audio.ts';

interface CounterfactualTreeViewerProps {
  branches: CounterfactualBranch[];
  activeBranchId: string;
  onSelectBranch: (branchId: string) => void;
  onForkBranch: () => void;
  branchComparisons: Record<string, TargetComparisonReport | null>;
  onRunComparatorForAll: () => void;
}

export const CounterfactualTreeViewer: React.FC<CounterfactualTreeViewerProps> = ({
  branches,
  activeBranchId,
  onSelectBranch,
  onForkBranch,
  branchComparisons,
  onRunComparatorForAll,
}) => {
  const activeBranch = branches.find((b) => b.branch_id === activeBranchId) || branches[0];

  const handleSelect = (branchId: string) => {
    cosmicAudio.playClick();
    onSelectBranch(branchId);
  };

  const handleFork = () => {
    cosmicAudio.playBifurcationSweep();
    onForkBranch();
  };

  const handleCompareAll = () => {
    cosmicAudio.playSuccessChime();
    onRunComparatorForAll();
  };

  return (
    <div className="w-full h-full bg-slate-950 rounded-2xl p-5 border border-indigo-900/40 overflow-y-auto font-mono flex flex-col shadow-2xl select-none">
      {/* Header Deck */}
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 mb-5 pb-4 border-b border-slate-800/80">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-950/70 border border-indigo-500/50 flex items-center justify-center text-indigo-300 shadow-lg shadow-indigo-950/50">
            <GitBranch className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h3 className="text-sm font-black text-slate-100 uppercase tracking-wider flex items-center gap-2">
              <span>COUNTERFACTUAL MULTIVERSE</span>
              <span className="text-slate-600">/</span>
              <span className="text-indigo-400 text-xs font-semibold">BIFURCATION TREE &amp; CONTROL WORLDS</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Preserved divergent worldlines serving as rigorous experimental controls across phase space
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={handleFork}
            className="px-4 py-2 text-xs font-black rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white transition-all flex items-center gap-2 shadow-lg shadow-indigo-950/60 active:scale-95 cursor-pointer ring-1 ring-indigo-400/40"
          >
            <GitFork className="w-4 h-4" />
            <span>FORK NEW REALITY</span>
          </button>
          <button
            onClick={handleCompareAll}
            className="px-4 py-2 text-xs font-bold rounded-xl bg-slate-900/90 hover:bg-slate-800 text-slate-200 border border-slate-700/80 hover:border-amber-500/80 transition-all flex items-center gap-2 active:scale-95 cursor-pointer shadow-md"
          >
            <Scale className="w-4 h-4 text-amber-400" />
            <span>COMPARE ALL WORLDS</span>
          </button>
        </div>
      </div>

      {/* Main Body: Branch Cards Flow + Bifurcation Event Log Sidebar */}
      <div className="flex flex-col lg:flex-row gap-5 flex-1 min-h-0 mb-4">
        {/* Branch Cards Flow */}
        <div className="flex-1 overflow-y-auto pr-1">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {branches.map((branch) => {
              const isActive = branch.branch_id === activeBranchId;
              const comparison = branchComparisons[branch.branch_id];
              const dof = branch.freedom_metric_snapshot.degree_of_freedom_ratio;

              return (
                <div
                  key={branch.branch_id}
                  onClick={() => handleSelect(branch.branch_id)}
                  className={`p-4 rounded-2xl cursor-pointer transition-all border relative overflow-hidden group ${
                    isActive
                      ? 'bg-slate-900/95 border-sky-400 shadow-2xl shadow-sky-950/60 ring-2 ring-sky-400/30'
                      : 'bg-slate-900/50 border-slate-800/80 hover:border-slate-700 hover:bg-slate-900/80 shadow-lg'
                  }`}
                >
                  {isActive && (
                    <div className="absolute top-0 right-0 w-32 h-32 bg-sky-500/10 rounded-full blur-2xl pointer-events-none -mr-10 -mt-10" />
                  )}

                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <div className="text-xs font-bold text-slate-100 flex items-center gap-2">
                        <span>{branch.name}</span>
                        {isActive && (
                          <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-sky-950/90 border border-sky-500 text-sky-300 font-black flex items-center gap-1.5 shadow-[0_0_8px_rgba(56,189,248,0.4)]">
                            <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-pulse" />
                            <span>ACTIVE HEAD</span>
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-slate-500 mt-0.5 font-mono">
                        FORK: <span className="text-slate-400">T={branch.fork_timestep}</span> · CURRENT: <span className="text-sky-400 font-bold">T={branch.current_timestep}</span>
                      </div>
                    </div>

                    <span
                      className={`text-[10px] px-2.5 py-0.5 rounded-full font-black border uppercase tracking-wider ${
                        branch.status === 'active'
                          ? 'bg-emerald-950/80 text-emerald-300 border-emerald-700/60'
                          : branch.status === 'stabilized'
                          ? 'bg-sky-950/80 text-sky-300 border-sky-700/60'
                          : branch.status === 'hyper_locked'
                          ? 'bg-amber-950/80 text-amber-300 border-amber-700/60'
                          : 'bg-rose-950/80 text-rose-300 border-rose-700/60'
                      }`}
                    >
                      {branch.status}
                    </span>
                  </div>

                  <div className="text-xs text-slate-300 mb-3 bg-slate-950/70 p-2.5 rounded-xl border border-slate-800/80 leading-relaxed">
                    <span className="text-[10px] text-slate-500 block font-bold mb-0.5 uppercase tracking-wide">
                      BIFURCATION TRIGGER:
                    </span>
                    {branch.divergence_trigger}
                  </div>

                  {/* Telemetry Snapshot Grid */}
                  <div className="bg-slate-950/90 p-3 rounded-xl border border-slate-800/80 space-y-2 text-[11px] mb-3 shadow-inner">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500 text-[10px] uppercase">Degree of Freedom:</span>
                      <span className="text-sky-400 font-black font-mono">{dof.toFixed(3)}</span>
                    </div>
                    <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="bg-sky-400 h-full rounded-full transition-all"
                        style={{ width: `${Math.min(100, dof * 100)}%` }}
                      />
                    </div>
                    <div className="flex justify-between items-center pt-1">
                      <span className="text-slate-500 text-[10px] uppercase">Stability Score:</span>
                      <span className="text-emerald-400 font-bold font-mono">
                        {(branch.stability_score * 100).toFixed(1)}%
                      </span>
                    </div>
                  </div>

                  {/* Target Comparator Cross-Branch Assessment */}
                  <div className="border-t border-slate-800/80 pt-2.5 flex justify-between items-center text-[11px]">
                    <span className="text-slate-500 text-[10px] uppercase font-bold">SEALED TARGET CONVERGENCE:</span>
                    {comparison ? (
                      <span
                        className={`font-black px-2.5 py-0.5 rounded-full text-[10px] border ${
                          comparison.verdict === 'CONVERGENT'
                            ? 'bg-emerald-950/80 text-emerald-300 border-emerald-700 shadow-[0_0_8px_rgba(52,211,153,0.3)]'
                            : comparison.verdict === 'PARTIALLY CONVERGENT'
                            ? 'bg-sky-950/80 text-sky-300 border-sky-700'
                            : 'bg-amber-950/80 text-amber-300 border-amber-700'
                        }`}
                      >
                        {comparison.overall_convergence_score}% ({comparison.verdict})
                      </span>
                    ) : (
                      <span className="text-slate-500 text-[10px] font-mono">Pending Envelope Opening</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Chronologically Sorted Bifurcation Event Log Sidebar */}
        <BifurcationEventLogSidebar
          branches={branches}
          activeBranchId={activeBranchId}
          onSelectBranch={onSelectBranch}
        />
      </div>

      {/* Multiverse Control Philosophy Note */}
      <div className="bg-slate-900/40 p-4 rounded-xl border border-slate-800/80 text-xs text-slate-400 mt-auto shadow-md">
        <div className="text-slate-200 font-semibold flex items-center gap-2 mb-1">
          <ShieldAlert className="w-4 h-4 text-sky-400" />
          <span>EXPERIMENTAL CONTROL PROTOCOL</span>
        </div>
        <p className="text-[11px] text-slate-400 leading-relaxed">
          &quot;Maybe the surviving branch reaches the sealed code closely. Maybe some extinct branch gets closer.
          Maybe the code appears repeatedly across independently stabilizing branches. That giant pile of failed planets
          isn&apos;t garbage—it is the experimental control group.&quot;
        </p>
      </div>
    </div>
  );
};
