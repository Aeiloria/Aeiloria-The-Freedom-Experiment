import React, { useState } from 'react';
import { CounterfactualBranch } from '../types/simulation.ts';
import { ArrowUpDown, GitFork, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { cosmicAudio } from '../utils/audio.ts';

export interface BifurcationEventItem {
  branchId: string;
  branchName: string;
  parentBranchId: string | null;
  parentBranchName: string;
  forkTimestep: number;
  divergentTrigger: string;
  currentStabilityScore: number;
  parentStabilityScore: number;
  stabilityDelta: number;
  status: CounterfactualBranch['status'];
  dominantPhase: string;
  isActive: boolean;
}

interface BifurcationEventLogSidebarProps {
  branches: CounterfactualBranch[];
  activeBranchId: string;
  onSelectBranch: (branchId: string) => void;
}

export const BifurcationEventLogSidebar: React.FC<BifurcationEventLogSidebarProps> = ({
  branches,
  activeBranchId,
  onSelectBranch,
}) => {
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  // Map branches to chronological bifurcation events
  const branchMap = new Map(branches.map((b) => [b.branch_id, b]));

  const bifurcationEvents: BifurcationEventItem[] = branches.map((b) => {
    const parent = b.parent_branch_id ? branchMap.get(b.parent_branch_id) : null;
    const parentStability = parent ? parent.stability_score : b.stability_score;
    const delta = b.parent_branch_id ? b.stability_score - parentStability : 0;

    return {
      branchId: b.branch_id,
      branchName: b.name,
      parentBranchId: b.parent_branch_id,
      parentBranchName: parent ? parent.name : 'Root Genesis',
      forkTimestep: b.fork_timestep,
      divergentTrigger: b.divergence_trigger,
      currentStabilityScore: b.stability_score,
      parentStabilityScore: parentStability,
      stabilityDelta: Number(delta.toFixed(3)),
      status: b.status,
      dominantPhase: b.dominant_phase,
      isActive: b.branch_id === activeBranchId,
    };
  });

  // Chronologically sort events by fork_timestep
  bifurcationEvents.sort((a, b) => {
    if (sortOrder === 'asc') {
      return a.forkTimestep - b.forkTimestep || a.branchName.localeCompare(b.branchName);
    } else {
      return b.forkTimestep - a.forkTimestep || b.branchName.localeCompare(a.branchName);
    }
  });

  const totalForks = branches.filter((b) => b.parent_branch_id !== null).length;
  const maxElapsedSteps = Math.max(1, ...branches.map((b) => b.current_timestep));
  const bifurcationIntensityIndex = (totalForks / maxElapsedSteps).toFixed(3);

  return (
    <aside className="w-full lg:w-80 xl:w-96 flex flex-col bg-slate-900/60 border border-slate-800/80 rounded-xl overflow-hidden font-mono text-xs shrink-0 shadow-xl">
      {/* Sidebar Header */}
      <div className="p-4 border-b border-slate-800 bg-slate-950/80 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.8)]" />
            <h4 className="font-bold text-slate-200 uppercase tracking-wide text-xs">
              BIFURCATION EVENT LOG
            </h4>
          </div>
          <p className="text-[10px] text-slate-500 mt-0.5 flex items-center gap-1.5 tabular-nums">
            <span>{bifurcationEvents.length} events</span>
            <span className="text-slate-700">·</span>
            <span>
              BII: <strong className="text-sky-400 font-semibold">{bifurcationIntensityIndex}</strong>
            </span>
          </p>
        </div>

        {/* Sort order toggle button */}
        <button
          onClick={() => setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'))}
          className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-[10px] text-slate-300 rounded-lg border border-slate-700 transition-colors flex items-center gap-1 active:scale-95"
          title="Toggle Chronological Sorting Order"
        >
          <ArrowUpDown className="w-3 h-3 text-sky-400" />
          <span>{sortOrder === 'asc' ? 'T: 0 → MAX' : 'T: MAX → 0'}</span>
        </button>
      </div>

      {/* Events Stream */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5">
        {bifurcationEvents.length === 0 ? (
          <div className="p-6 text-center text-slate-500 text-[11px]">
            No bifurcation events recorded.
          </div>
        ) : (
          bifurcationEvents.map((evt, idx) => {
            const isRoot = evt.parentBranchId === null;
            const deltaPositive = evt.stabilityDelta > 0;
            const deltaNegative = evt.stabilityDelta < 0;

            return (
              <div
                key={evt.branchId}
                onClick={() => {
                  cosmicAudio.playClick();
                  onSelectBranch(evt.branchId);
                }}
                className={`p-3 rounded-xl border cursor-pointer transition-all ${
                  evt.isActive
                    ? 'bg-slate-950 border-sky-500 ring-1 ring-sky-500/40 shadow-lg'
                    : 'bg-slate-950/60 border-slate-800/80 hover:border-slate-700 hover:bg-slate-950'
                }`}
              >
                {/* Event Top Meta */}
                <div className="flex items-center justify-between text-[10px] text-slate-500 mb-1.5">
                  <span className="font-bold text-sky-400">
                    EVENT #{String(idx + 1).padStart(2, '0')} · T={evt.forkTimestep}
                  </span>
                  <span className="text-[10px] text-slate-400 font-semibold">
                    {evt.status.toUpperCase()}
                  </span>
                </div>

                {/* Branch Lineage */}
                <div className="font-bold text-slate-200 text-xs mb-1 truncate">
                  {evt.branchName}
                </div>

                {!isRoot && (
                  <div className="text-[10px] text-slate-500 mb-2 truncate">
                    Forked from: <span className="text-slate-400">{evt.parentBranchName}</span>
                  </div>
                )}

                {/* Divergent Trigger description */}
                <div className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800/80 text-[11px] mb-2 space-y-0.5">
                  <span className="text-[10px] text-slate-500 block uppercase tracking-wider font-bold">
                    DIVERGENT TRIGGER:
                  </span>
                  <p className="text-slate-300 leading-snug">
                    {evt.divergentTrigger}
                  </p>
                </div>

                {/* Stability Score Delta Metric Strip */}
                <div className="flex items-center justify-between text-[11px] pt-1.5 border-t border-slate-900">
                  <span className="text-slate-500 font-semibold">STABILITY DELTA:</span>
                  <div className="flex items-center gap-1.5">
                    {isRoot ? (
                      <span className="text-slate-400 font-bold">
                        ±0.000 <span className="text-[10px] text-slate-600 font-normal">(baseline {evt.currentStabilityScore})</span>
                      </span>
                    ) : (
                      <span
                        className={`font-bold ${
                          deltaPositive
                            ? 'text-emerald-400'
                            : deltaNegative
                            ? 'text-rose-400'
                            : 'text-slate-300'
                        }`}
                      >
                        {deltaPositive ? `+${evt.stabilityDelta.toFixed(3)}` : evt.stabilityDelta.toFixed(3)}
                        <span className="text-[10px] text-slate-500 font-normal ml-1">
                          ({evt.parentStabilityScore} → {evt.currentStabilityScore})
                        </span>
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Sidebar Footer Insight */}
      <div className="p-3 border-t border-slate-800 bg-slate-950/80 text-[10px] text-slate-500">
        Click any bifurcation entry to focus the active branch in the tree.
      </div>
    </aside>
  );
};
