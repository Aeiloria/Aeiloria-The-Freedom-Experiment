import React, { useState } from 'react';
import { CounterfactualBranch } from '../types/simulation.ts';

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
    <aside className="w-full lg:w-80 xl:w-96 flex flex-col bg-slate-50 border border-slate-200 rounded-lg overflow-hidden font-mono text-xs shrink-0 max-h-[540px]">
      {/* Sidebar Header */}
      <div className="p-3.5 border-b border-slate-200 bg-white flex items-center justify-between">
        <div>
          <h4 className="font-semibold text-slate-900 uppercase tracking-wide text-xs">
            BIFURCATION EVENT LOG
          </h4>
          <p className="text-[10px] text-slate-500 mt-0.5 flex items-center gap-1.5 tabular-nums">
            <span>{bifurcationEvents.length} events</span>
            <span className="text-slate-300">·</span>
            <span>
              BII: <strong className="text-sky-700 font-semibold">{bifurcationIntensityIndex}</strong>
            </span>
          </p>
        </div>

        {/* Sort order toggle button */}
        <button
          type="button"
          onClick={() => setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'))}
          className="px-2 py-1 bg-white hover:bg-slate-100 text-[10px] text-slate-700 rounded border border-slate-300 transition-colors cursor-pointer"
          title="Toggle Chronological Sorting Order"
        >
          {sortOrder === 'asc' ? 'T: 0 → MAX' : 'T: MAX → 0'}
        </button>
      </div>

      {/* Events Stream */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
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
                onClick={() => onSelectBranch(evt.branchId)}
                className={`p-3 rounded border cursor-pointer transition-all tabular-nums ${
                  evt.isActive
                    ? 'bg-sky-50/50 border-sky-500 ring-1 ring-sky-500/30 shadow-xs'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                {/* Event Top Meta */}
                <div className="flex items-center justify-between text-[10px] text-slate-500 mb-1.5">
                  <span className="font-bold text-sky-700">
                    EVENT #{String(idx + 1).padStart(2, '0')} · T={evt.forkTimestep}
                  </span>
                  <span className="text-[10px] text-slate-500 uppercase">
                    {evt.status.replace('_', ' ')}
                  </span>
                </div>

                {/* Branch Lineage */}
                <div className="font-semibold text-slate-900 text-xs mb-1 truncate">
                  {evt.branchName}
                </div>

                {!isRoot && (
                  <div className="text-[10px] text-slate-500 mb-2 truncate">
                    Forked from: <span className="text-slate-700">{evt.parentBranchName}</span>
                  </div>
                )}

                {/* Divergent Trigger description */}
                <div className="bg-slate-50 p-2 rounded border border-slate-200 text-[11px] mb-2 space-y-0.5">
                  <span className="text-[10px] text-slate-500 block uppercase tracking-wider">
                    DIVERGENT TRIGGER:
                  </span>
                  <p className="text-slate-800 leading-snug">{evt.divergentTrigger}</p>
                </div>

                {/* Stability Score Delta Metric Strip */}
                <div className="flex items-center justify-between text-[11px] pt-1 border-t border-slate-100">
                  <span className="text-slate-500">STABILITY DELTA:</span>
                  <div className="flex items-center gap-1.5">
                    {isRoot ? (
                      <span className="text-slate-600 font-bold">
                        ±0.000{' '}
                        <span className="text-[10px] text-slate-500 font-normal">
                          (baseline {evt.currentStabilityScore})
                        </span>
                      </span>
                    ) : (
                      <span
                        className={`font-bold ${
                          deltaPositive
                            ? 'text-emerald-700'
                            : deltaNegative
                            ? 'text-rose-700'
                            : 'text-slate-700'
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
      <div className="p-2.5 border-t border-slate-200 bg-white text-[10px] text-slate-500">
        Click any bifurcation entry to focus the active branch in the tree.
      </div>
    </aside>
  );
};
