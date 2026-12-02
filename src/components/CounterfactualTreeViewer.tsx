import React from 'react';
import { Trash2 } from 'lucide-react';
import {
  BranchNarrativeReport,
  CounterfactualBranch,
  TargetComparisonReport,
} from '../types/simulation.ts';
import { BifurcationEventLogSidebar } from './BifurcationEventLogSidebar.tsx';
import { DivergenceVelocityChart } from './DivergenceVelocityChart.tsx';
import { BranchNarrativePanel } from './BranchNarrativePanel.tsx';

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
  let regimeColor = 'text-slate-600';
  let regimeMeterWidth = 5;

  if (totalForks > 0) {
    if (bifurcationIntensityIndex < 0.03) {
      regimeLabel = 'Conservative Branching (Linear Stability)';
      regimeColor = 'text-sky-700';
      regimeMeterWidth = Math.min(100, Math.round((bifurcationIntensityIndex / 0.1) * 100));
    } else if (bifurcationIntensityIndex < 0.075) {
      regimeLabel = 'Balanced Multiverse Exploration (Optimal Divergence)';
      regimeColor = 'text-emerald-700';
      regimeMeterWidth = Math.min(100, Math.round((bifurcationIntensityIndex / 0.1) * 100));
    } else {
      regimeLabel = 'Hyper-Bifurcating Regime (Turbulent Phase Fracturing)';
      regimeColor = 'text-amber-700';
      regimeMeterWidth = Math.min(100, Math.round((bifurcationIntensityIndex / 0.1) * 100));
    }
  }

  return (
    <div className="w-full h-full bg-white rounded-lg p-5 border border-slate-200 overflow-y-auto font-mono flex flex-col">
      {/* Header Deck */}
      <div className="flex flex-col lg:flex-row justify-between lg:items-center gap-3 mb-4 pb-3 border-b border-slate-200">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wide">
            COUNTERFACTUAL WORLDS · MULTIVERSE BIFURCATION TREE
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Preserved branch lineages as experimental control groups across phase transitions
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onForkBranch}
            className="px-3 py-1.5 text-xs font-semibold rounded bg-indigo-600 hover:bg-indigo-700 text-white transition-colors cursor-pointer"
          >
            + FORK COUNTERFACTUAL BRANCH
          </button>
          {lowStabilityBranches.length > 0 && (
            <button
              type="button"
              onClick={onPruneLowStability}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-300 transition-colors cursor-pointer"
              title="Permanently prune all non-root branches with stability score below 0.75"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>PRUNE LOW-STABILITY ({lowStabilityBranches.length})</span>
            </button>
          )}
          <button
            type="button"
            onClick={onRunComparatorForAll}
            className="px-3 py-1.5 text-xs font-medium rounded bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-300 transition-colors cursor-pointer"
          >
            COMPARE SEALED TARGET ACROSS ALL WORLDS
          </button>
        </div>
      </div>

      {/* Bifurcation Intensity Index Telemetry Strip */}
      <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200 mb-5 tabular-nums">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-2.5">
          <div>
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-600 uppercase tracking-wider font-semibold">
                BIFURCATION INTENSITY INDEX:
              </span>
              <span className="text-sm font-bold text-sky-700">{biiFormatted}</span>
              <span className="text-slate-500 text-[11px]">({biiPercent} forks / 100 steps)</span>
            </div>
            <div className="text-[11px] text-slate-600 mt-0.5 flex flex-wrap items-center gap-2">
              <span>
                Regime: <strong className={regimeColor}>{regimeLabel}</strong>
              </span>
              <span className="text-slate-300">·</span>
              <span>
                Formula: <code className="text-slate-800 bg-white px-1 border border-slate-200 rounded">β = N_forks / max(1, T_steps)</code>
              </span>
              {prunedStats.branchesRemoved > 0 && (
                <>
                  <span className="text-slate-300">·</span>
                  <span className="text-emerald-700 font-medium">
                    Optimized: {prunedStats.branchesRemoved} pruned ({prunedStats.snapshotsFreed} snapshots freed)
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs text-slate-500">
            <div>
              <span className="text-slate-500 text-[10px] block">TOTAL FORKS</span>
              <span className="text-slate-900 font-bold">{totalForks}</span>
            </div>
            <div className="h-6 w-px bg-slate-200" />
            <div>
              <span className="text-slate-500 text-[10px] block">MAX TIMESTEP</span>
              <span className="text-slate-900 font-bold">T={maxElapsedSteps}</span>
            </div>
            <div className="h-6 w-px bg-slate-200" />
            <div>
              <span className="text-slate-500 text-[10px] block">LINEAGES</span>
              <span className="text-slate-900 font-bold">{branches.length}</span>
            </div>
          </div>
        </div>

        {/* Intensity Meter Bar */}
        <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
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
        onSelectBranch={onSelectBranch}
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
      <div className="flex flex-col lg:flex-row gap-5 mb-4">
        {/* Branch Cards Flow */}
        <div className="flex-1">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {branches.map((branch) => {
              const isActive = branch.branch_id === activeBranchId;
              const isRoot = branch.parent_branch_id === null;
              const isLowStability = !isRoot && branch.stability_score < LOW_STABILITY_THRESHOLD;
              const comparison = branchComparisons[branch.branch_id];

              return (
                <div
                  key={branch.branch_id}
                  onClick={() => onSelectBranch(branch.branch_id)}
                  className={`p-4 rounded-lg cursor-pointer transition-all border ${
                    isActive
                      ? 'bg-sky-50/40 border-sky-500 ring-1 ring-sky-500/30 shadow-xs'
                      : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/60'
                  }`}
                >
                  <div className="flex justify-between items-start gap-2 mb-2">
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-900 flex items-center gap-2 flex-wrap">
                        <span className="truncate">{branch.name}</span>
                        {isActive && (
                          <span className="text-[10px] text-sky-700 font-semibold shrink-0">
                            ● ACTIVE HEAD
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-slate-500 tabular-nums mt-0.5">
                        FORK: T={branch.fork_timestep} · CURRENT: T={branch.current_timestep} · {branch.snapshots.length} snaps
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <span
                        className={`text-[10px] font-semibold uppercase ${
                          branch.status === 'active'
                            ? 'text-emerald-700'
                            : branch.status === 'stabilized'
                            ? 'text-sky-700'
                            : branch.status === 'hyper_locked'
                            ? 'text-amber-700'
                            : 'text-rose-700'
                        }`}
                      >
                        {branch.status.replace('_', ' ')}
                      </span>
                    </div>
                  </div>

                  <div className="text-xs text-slate-600 mb-3 line-clamp-2">
                    Trigger: {branch.divergence_trigger}
                  </div>

                  {/* Telemetry Snapshot */}
                  <div className="bg-slate-50 p-2.5 rounded border border-slate-200 space-y-1.5 text-[11px] mb-3 tabular-nums">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Degree of Freedom:</span>
                      <span className="text-slate-900 font-bold">
                        {branch.freedom_metric_snapshot.degree_of_freedom_ratio}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Constraint Index:</span>
                      <span className="text-slate-800">{branch.freedom_metric_snapshot.constraint_index}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500">Stability Score:</span>
                      <span className="flex items-center gap-1.5">
                        {isLowStability && (
                          <span className="text-[9px] text-rose-700 font-semibold uppercase">
                            ▲ Low Stability
                          </span>
                        )}
                        <span
                          className={`font-bold ${
                            isLowStability ? 'text-rose-700' : 'text-emerald-700'
                          }`}
                        >
                          {branch.stability_score.toFixed(2)}
                        </span>
                      </span>
                    </div>
                  </div>

                  {/* Footer: Sealed Target Match + Permanent Prune Action */}
                  <div className="border-t border-slate-200 pt-2.5 flex justify-between items-center gap-2 text-[10px]">
                    <div className="truncate">
                      <span className="text-slate-500 mr-1.5">Target Match:</span>
                      {comparison ? (
                        <span
                          className={`font-bold ${
                            comparison.verdict === 'CONVERGENT'
                              ? 'text-emerald-700'
                              : comparison.verdict === 'PARTIALLY CONVERGENT'
                              ? 'text-sky-700'
                              : 'text-amber-700'
                          }`}
                        >
                          {comparison.overall_convergence_score}% ({comparison.verdict})
                        </span>
                      ) : (
                        <span className="text-slate-400">Pending Envelope</span>
                      )}
                    </div>

                    <button
                      type="button"
                      disabled={isRoot}
                      onClick={(e) => {
                        e.stopPropagation();
                        onPruneBranch(branch.branch_id);
                      }}
                      title={
                        isRoot
                          ? 'Root prime trajectory cannot be pruned'
                          : `Permanently delete ${branch.name} and any descendant branches from simulation state`
                      }
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[10px] font-semibold border transition-colors shrink-0 ${
                        isRoot
                          ? 'bg-slate-50 text-slate-400 border-slate-200 cursor-not-allowed'
                          : isLowStability
                          ? 'bg-rose-50 hover:bg-rose-100 text-rose-700 border-rose-300 cursor-pointer'
                          : 'bg-white hover:bg-rose-50 text-slate-600 hover:text-rose-700 border-slate-300 hover:border-rose-300 cursor-pointer'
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
          onSelectBranch={onSelectBranch}
        />
      </div>

      {/* Multiverse Control Philosophy Note */}
      <div className="bg-slate-50 p-3.5 rounded border border-slate-200 text-xs text-slate-600 mt-auto">
        <span className="text-slate-900 font-semibold block mb-1">EXPERIMENTAL CONTROL PRINCIPLE</span>
        <p>
          "Maybe the surviving branch reaches the sealed code closely. Maybe some extinct branch gets closer.
          Maybe the code appears repeatedly across independently stabilizing branches. That giant pile of failed planets
          isn't garbage—it is the experimental control group."
        </p>
      </div>
    </div>
  );
};
