import React, { useState } from 'react';
import { FileText, Sparkles, RefreshCw, AlertTriangle } from 'lucide-react';
import {
  BranchNarrativeReport,
  CounterfactualBranch,
  TargetComparisonReport,
} from '../types/simulation.ts';

interface BranchNarrativePanelProps {
  branch: CounterfactualBranch;
  allBranches: CounterfactualBranch[];
  comparison?: TargetComparisonReport | null;
  cachedReport?: BranchNarrativeReport;
  onReportGenerated: (branchId: string, report: BranchNarrativeReport) => void;
}

export const BranchNarrativePanel: React.FC<BranchNarrativePanelProps> = ({
  branch,
  allBranches,
  comparison,
  cachedReport,
  onReportGenerated,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const buildAncestryChain = () => {
    const branchMap = new Map(allBranches.map((b) => [b.branch_id, b]));
    const chain: Array<{
      branch_id: string;
      name: string;
      fork_timestep: number;
      divergence_trigger: string;
      stability_score: number;
      status: string;
    }> = [];

    let cursor: CounterfactualBranch | undefined = branch;
    let guard = 0;
    while (cursor && guard < 16) {
      chain.unshift({
        branch_id: cursor.branch_id,
        name: cursor.name,
        fork_timestep: cursor.fork_timestep,
        divergence_trigger: cursor.divergence_trigger,
        stability_score: cursor.stability_score,
        status: cursor.status,
      });
      cursor = cursor.parent_branch_id ? branchMap.get(cursor.parent_branch_id) : undefined;
      guard++;
    }
    return chain;
  };

  const handleGenerateNarrative = async () => {
    setIsLoading(true);
    setErrorMsg(null);

    try {
      const latestSnap = branch.snapshots[branch.snapshots.length - 1];
      const childForkCount = allBranches.filter((b) => b.parent_branch_id === branch.branch_id).length;
      const bifurcationMilestones = branch.snapshots
        .filter((s) => s.is_bifurcation_point)
        .map((s) => ({
          timestep: s.timestep,
          reason: s.bifurcation_reason || 'Phase transition',
        }));

      const branchSummary = {
        branch_id: branch.branch_id,
        name: branch.name,
        status: branch.status,
        fork_timestep: branch.fork_timestep,
        current_timestep: branch.current_timestep,
        divergence_trigger: branch.divergence_trigger,
        dominant_phase: branch.dominant_phase,
        stability_score: branch.stability_score,
        snapshot_count: branch.snapshots.length,
        child_fork_count: childForkCount,
        freedom_metrics: branch.freedom_metric_snapshot,
        latest_environment: latestSnap
          ? {
              surface_pressure_bar: latestSnap.atmosphere.surface_pressure_bar,
              bow_shock_standoff_km: latestSnap.atmosphere.bow_shock_standoff_km,
              retention_fraction: latestSnap.atmosphere.retention_fraction,
              crust_radius_km: latestSnap.planetary_layers.crust.radius_km,
              element_count: latestSnap.elements.length,
              mineral_count: latestSnap.minerals.length,
              biome_count: latestSnap.biomes.length,
              biome_designations: latestSnap.biomes.map((b) => b.designation),
              sentience_threshold_met: latestSnap.sentience_threshold_met,
            }
          : null,
        bifurcation_milestones: bifurcationMilestones,
      };

      const res = await fetch('/api/branch-narrative', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          branchSummary,
          ancestry: buildAncestryChain(),
          comparison: comparison || null,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || `Server returned HTTP ${res.status}`);
      }
      if (!data?.report) {
        throw new Error('Malformed narrative report response from server.');
      }

      onReportGenerated(branch.branch_id, data.report);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to generate AI Branch Narrative.');
    } finally {
      setIsLoading(false);
    }
  };

  const classificationColor = (cls?: BranchNarrativeReport['classification']) => {
    switch (cls) {
      case 'EQUILIBRIUM':
        return 'text-emerald-700';
      case 'METASTABLE':
        return 'text-sky-700';
      case 'VOLATILE':
        return 'text-amber-700';
      case 'DEGENERATE':
        return 'text-rose-700';
      default:
        return 'text-slate-600';
    }
  };

  return (
    <section className="bg-white border border-slate-200 rounded-lg p-4 mb-5 font-mono">
      {/* Header Strip */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <FileText className="w-3.5 h-3.5 text-sky-600" />
            <h4 className="text-xs font-semibold text-slate-900 uppercase tracking-wide">
              AI BRANCH NARRATIVE · DIVERGENT SCIENTIFIC REPORT
            </h4>
          </div>
          <p className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
            Selected Trajectory: <strong className="text-slate-800">{branch.name}</strong> · Fork T={branch.fork_timestep} · Current T={branch.current_timestep}
          </p>
        </div>

        <button
          type="button"
          onClick={handleGenerateNarrative}
          disabled={isLoading}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded bg-sky-600 hover:bg-sky-700 disabled:opacity-50 text-white transition-colors cursor-pointer shrink-0"
        >
          {isLoading ? (
            <>
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              <span>SYNTHESIZING REPORT...</span>
            </>
          ) : cachedReport ? (
            <>
              <RefreshCw className="w-3.5 h-3.5" />
              <span>REGENERATE NARRATIVE</span>
            </>
          ) : (
            <>
              <Sparkles className="w-3.5 h-3.5" />
              <span>SYNTHESIZE BRANCH NARRATIVE</span>
            </>
          )}
        </button>
      </div>

      {/* Error State */}
      {errorMsg && (
        <div className="mt-3 p-3 rounded bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <div className="font-semibold">Narrative Synthesis Unavailable</div>
            <p className="text-[11px] text-rose-700 mt-0.5">{errorMsg}</p>
          </div>
        </div>
      )}

      {/* Loading Skeleton */}
      {isLoading && !cachedReport && (
        <div className="mt-4 space-y-2.5 animate-pulse">
          <div className="h-4 bg-slate-100 rounded w-2/3" />
          <div className="h-3 bg-slate-100 rounded w-full" />
          <div className="h-3 bg-slate-100 rounded w-5/6" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
            <div className="h-16 bg-slate-50 border border-slate-100 rounded" />
            <div className="h-16 bg-slate-50 border border-slate-100 rounded" />
          </div>
        </div>
      )}

      {/* Generated Scientific Report */}
      {cachedReport ? (
        <div className="mt-3.5 space-y-3.5 text-xs">
          {/* Report Metadata Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 px-3 py-2 rounded border border-slate-200 tabular-nums">
            <div className="font-bold text-slate-900 text-xs">{cachedReport.report_title}</div>
            <div className="flex items-center gap-2 text-[10px] text-slate-500">
              <span>ID: {cachedReport.report_id}</span>
              <span className="text-slate-300">·</span>
              <span className={`font-bold ${classificationColor(cachedReport.classification)}`}>
                REGIME: {cachedReport.classification}
              </span>
              <span className="text-slate-300">·</span>
              <span>MODEL: {cachedReport.model}</span>
            </div>
          </div>

          {/* Executive Abstract */}
          <div>
            <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
              EXECUTIVE ABSTRACT
            </div>
            <p className="text-slate-800 leading-relaxed font-sans text-[13px]">
              {cachedReport.executive_abstract}
            </p>
          </div>

          {/* Two-Column Technical Analysis */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="bg-slate-50 p-3 rounded border border-slate-200">
              <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
                BIFURCATION DYNAMICS
              </div>
              <p className="text-slate-700 leading-relaxed font-sans text-xs">
                {cachedReport.bifurcation_dynamics}
              </p>
            </div>

            <div className="bg-slate-50 p-3 rounded border border-slate-200">
              <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
                PHYSICAL REGIME ASSESSMENT
              </div>
              <p className="text-slate-700 leading-relaxed font-sans text-xs">
                {cachedReport.physical_regime_assessment}
              </p>
            </div>
          </div>

          {/* Key Telemetry Findings + Stability Prognosis */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {cachedReport.key_telemetry_findings.length > 0 && (
              <div className="bg-white p-3 rounded border border-slate-200">
                <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                  KEY TELEMETRY FINDINGS
                </div>
                <ul className="space-y-1 text-slate-700 text-[11px] font-sans">
                  {cachedReport.key_telemetry_findings.map((finding, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <span className="text-sky-600 font-mono font-bold mt-0.5">›</span>
                      <span>{finding}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="bg-sky-50/50 p-3 rounded border border-sky-200/80">
              <div className="text-[10px] font-semibold text-sky-800 uppercase tracking-wider mb-1">
                STABILITY PROGNOSIS
              </div>
              <p className="text-slate-800 leading-relaxed font-sans text-xs">
                {cachedReport.stability_prognosis}
              </p>
            </div>
          </div>
        </div>
      ) : (
        !isLoading && (
          <div className="mt-3 py-3 px-3 bg-slate-50 rounded border border-dashed border-slate-300 text-xs text-slate-500">
            Click <strong className="text-slate-700">SYNTHESIZE BRANCH NARRATIVE</strong> to generate an AI-authored empirical report summarizing this branch's ancestry chain, bifurcation trigger, phase-space metrics, and stability outlook.
          </div>
        )
      )}
    </section>
  );
};
