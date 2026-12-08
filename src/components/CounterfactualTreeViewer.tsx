import React from 'react';
import {
  BranchNarrativeReport,
  CounterfactualBranch,
  TargetComparisonReport,
} from '../types/simulation.ts';
import { BifurcationEventLogSidebar } from './BifurcationEventLogSidebar.tsx';
import { DivergenceVelocityChart } from './DivergenceVelocityChart.tsx';
import { BranchNarrativePanel } from './BranchNarrativePanel.tsx';
import {
  GitBranch,
  GitFork,
  Scale,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import { cosmicAudio } from '../utils/audio.ts';

const LOW_STABILITY_THRESHOLD = 0.75;

interface CounterfactualTreeViewerProps {
  branches: CounterfactualBranch[];
  activeBranchId: string;
  onSelectBranch: (branchId: string) => void;
  onForkBranch: () => void;
  onPruneBranch: (branchId: string) => void;
  onPruneLowStability: () => void;
  prunedStats: { branchesRemoved: number; snapshotsFreed: number };
  branchComparisons: Record<string, TargetComparisonReport | null>;
  onRunComparatorForAll: () => void;
  branchNarratives: Record<string, BranchNarrativeReport>;
  onNarrativeGenerated: (branchId: string, report: BranchNarrativeReport) => void;
}

export const CounterfactualTreeViewer: React.FC<CounterfactualTreeViewerProps> = ({
  branches,
  activeBranchId,
  onSelectBranch,
  onForkBranch,
  onPruneBranch,
  onPruneLowStability,
  prunedStats,
  branchComparisons,
  onRunComparatorForAll,
  branchNarratives,
  onNarrativeGenerated,
}) => {
  const activeBranch = branches.find((b) => b.branch_id === activeBranchId) || branches[0];

  // Calculate Bifurcation Intensity Index (BII)
  const totalForks = branches.filter((b) => b.parent_branch_id !== null).length;
  const maxElapsedSteps = Math.max(1, ...branches.map((b) => b.current_timestep));
  const bifurcationIntensityIndex = totalForks / maxElapsedSteps;
  const biiFormatted = bifurcationIntensityIndex.toFixed(3);
  const biiPercent = (bifurcationIntensityIndex * 100).toFixed(1);

  const lowStabilityBranches = branches.filter(
    (b) => b.parent_branch_id !== null && b.stability_score < LOW_STABILITY_THRESHOLD
  );

  // Qualitative regime classification
  let regimeLabel = 'Linear Monolithic (Zero Bifurcations)';
  let regimeColor = 'text-slate-400';
  let regimeMeterWidth = 5;

  if (totalForks > 0) {
    if (bifurcationIntensityIndex < 0.03) {
      regimeLabel = 'Conservative Branching (Linear Stability)';
      regimeColor = 'text-sky-400';
      regimeMeterWidth = Math.min(100, Math.round((bifurcationIntensityIndex / 0.1) * 100));
    } else if (bifurcationIntensityIndex < 0.075) {
      regimeLabel = 'Balanced Multiverse Exploration (Optimal Divergence)';
      regimeColor = 'text-emerald-400';
      regimeMeterWidth = Math.min(100, Math.round((bifurcationIntensityIndex / 0.1) * 100));
    } else {
      regimeLabel = 'Hyper-Bifurcating Regime (Turbulent Phase Fracturing)';
      regimeColor = 'text-amber-400';
      regimeMeterWidth = Math.min(100, Math.round((bifurcationIntensityIndex / 0.1) * 100));
    }
  }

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

  const handlePrune = (branchId: string) => {
    cosmicAudio.playAlertChime();
    onPruneBranch(branchId);
  };

  const handlePruneAllLowStability = () => {
    cosmicAudio.playAlertChime();
    onPruneLowStability();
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
            type="button"
            onClick={handleFork}
            className="px-4 py-2 text-xs font-black rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white transition-all flex items-center gap-2 shadow-lg shadow-indigo-950/60 active:scale-95 cursor-pointer ring-1 ring-indigo-400/40"
          >
            <GitFork className="w-4 h-4" />
            <span>FORK NEW REALITY</span>
          </button>
          {lowStabilityBranches.length > 0 && (
            <button
              type="button"
              onClick={handlePruneAllLowStability}
              className="px-4 py-2 text-xs font-bold rounded-xl bg-rose-950/80 hover:bg-rose-900 text-rose-200 border border-rose-600/60 transition-all flex items-center gap-2 active:scale-95 cursor-pointer shadow-md"
              title="Permanently prune all non-root branches with stability score below 0.75"
            >
              <Trash2 className="w-3.5 h-3.5 text-rose-400" />
              <span>PRUNE LOW-STABILITY ({lowStabilityBranches.length})</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleCompareAll}
            className="px-4 py-2 text-xs font-bold rounded-xl bg-slate-900/90 hover:bg-slate-800 text-slate-200 border border-slate-700/80 hover:border-amber-500/80 transition-all flex items-center gap-2 active:scale-95 cursor-pointer shadow-md"
          >
            <Scale className="w-4 h-4 text-amber-400" />
            <span>COMPARE ALL WORLDS</span>
          </button>
        </div>
      </div>

      {/* Bifurcation Intensity Index Telemetry Strip */}
      <div className="bg-slate-900/60 p-3.5 rounded-xl border border-slate-800/80 mb-5 tabular-nums">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-2.5">
          <div>
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-400 uppercase tracking-wider font-semibold">
                BIFURCATION INTENSITY INDEX:
              </span>
              <span className="text-sm font-black text-sky-400">{biiFormatted}</span>
              <span className="text-slate-500 text-[11px]">({biiPercent} forks / 100 steps)</span>
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5 flex flex-wrap items-center gap-2">
              <span>
                Regime: <strong className={regimeColor}>{regimeLabel}</strong>
              </span>
              <span className="text-slate-700">·</span>
              <span>
                Formula: <code className="text-sky-300 bg-slate-950 px-1.5 py-0.5 border border-slate-800 rounded">β = N_forks / max(1, T_steps)</code>
              </span>
              {prunedStats.branchesRemoved > 0 && (
                <>
                  <span className="text-slate-700">·</span>
                  <span className="text-emerald-400 font-medium">
                    Optimized: {prunedStats.branchesRemoved} pruned ({prunedStats.snapshotsFreed} snapshots freed)
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs text-slate-400">
            <div>
              <span className="text-slate-500 text-[10px] block">TOTAL FORKS</span>
              <span className="text-slate-100 font-bold">{totalForks}</span>
            </div>
            <div className="h-6 w-px bg-slate-800" />
            <div>
              <span className="text-slate-500 text-[10px] block">MAX TIMESTEP</span>
              <span className="text-slate-100 font-bold">T={maxElapsedSteps}</span>
            </div>
            <div className="h-6 w-px bg-slate-800" />
            <div>
              <span className="text-slate-500 text-[10px] block">LINEAGES</span>
              <span className="text-slate-100 font-bold">{branches.length}</span>
            </div>
          </div>
        </div>

        {/* Intensity Meter Bar */}
        <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-sky-500 via-emerald-500 to-amber-500 transition-all duration-500"
            style={{ width: `${Math.max(4, regimeMeterWidth)}%` }}
          />
        </div>
      </div>

      {/* Divergence Velocity Graph (Rate of Branch Creation Over Time per Active Trajectory) */}
      <DivergenceVelocityChart
        branches={branches}
        activeBranchId={activeBranchId}
        onSelectBranch={handleSelect}
      />

      {/* AI-Powered Branch Narrative Scientific Report for Selected Branch */}
      {activeBranch && (
        <BranchNarrativePanel
          branch={activeBranch}
          allBranches={branches}
          comparison={branchComparisons[activeBranch.branch_id]}
          cachedReport={branchNarratives[activeBranch.branch_id]}
          onReportGenerated={onNarrativeGenerated}
        />
      )}

      {/* Main Body: Branch Cards Flow + Bifurcation Event Log Sidebar */}
      <div className="flex flex-col lg:flex-row gap-5 flex-1 min-h-0 mb-4">
        {/* Branch Cards Flow */}
        <div className="flex-1 overflow-y-auto pr-1">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {branches.map((branch) => {
              const isActive = branch.branch_id === activeBranchId;
              const isRoot = branch.parent_branch_id === null;
              const isLowStability = !isRoot && branch.stability_score < LOW_STABILITY_THRESHOLD;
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
                        FORK: <span className="text-slate-400">T={branch.fork_timestep}</span> · CURRENT: <span className="text-sky-400 font-bold">T={branch.current_timestep}</span> · {branch.snapshots.length} snaps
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
                      <span className="flex items-center gap-1.5 font-mono">
                        {isLowStability && (
                          <span className="text-[9px] text-rose-400 font-semibold uppercase">
                            ▲ Low Stability
                          </span>
                        )}
                        <span className={`font-bold ${isLowStability ? 'text-rose-400' : 'text-emerald-400'}`}>
                          {(branch.stability_score * 100).toFixed(1)}%
                        </span>
                      </span>
                    </div>
                  </div>

                  {/* Target Comparator Cross-Branch Assessment + Permanent Prune Action */}
                  <div className="border-t border-slate-800/80 pt-2.5 flex justify-between items-center gap-2 text-[11px]">
                    <div className="truncate flex items-center gap-1.5">
                      <span className="text-slate-500 text-[10px] uppercase font-bold">TARGET:</span>
                      {comparison ? (
                        <span
                          className={`font-black px-2 py-0.5 rounded-full text-[10px] border ${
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
                        <span className="text-slate-500 text-[10px] font-mono">Pending Envelope</span>
                      )}
                    </div>

                    <button
                      type="button"
                      disabled={isRoot}
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePrune(branch.branch_id);
                      }}
                      title={
                        isRoot
                          ? 'Root prime trajectory cannot be pruned'
                          : `Permanently delete ${branch.name} and any descendant branches from simulation state`
                      }
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold border transition-colors shrink-0 ${
                        isRoot
                          ? 'bg-slate-950/50 text-slate-600 border-slate-800 cursor-not-allowed'
                          : isLowStability
                          ? 'bg-rose-950/80 hover:bg-rose-900 text-rose-300 border-rose-600/70 cursor-pointer'
                          : 'bg-slate-950 hover:bg-rose-950/80 text-slate-400 hover:text-rose-300 border-slate-800 hover:border-rose-600/60 cursor-pointer'
                      }`}
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Prune</span>
                    </button>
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
          onSelectBranch={handleSelect}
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
