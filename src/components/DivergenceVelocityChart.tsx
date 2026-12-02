import React, { useMemo, useState } from 'react';
import { Activity } from 'lucide-react';
import { CounterfactualBranch } from '../types/simulation.ts';

interface DivergenceVelocityChartProps {
  branches: CounterfactualBranch[];
  activeBranchId: string;
  onSelectBranch: (branchId: string) => void;
}

interface TrajectorySeries {
  branchId: string;
  label: string;
  color: string;
  isActive: boolean;
  points: Array<{ t: number; velocity: number }>;
  peakVelocity: number;
  peakTimestep: number;
}

const TRAJECTORY_COLORS = [
  '#0284c7', // Cobalt/Sky
  '#059669', // Emerald
  '#d97706', // Amber
  '#7c3aed', // Violet
  '#e11d48', // Crimson
  '#0d9488', // Teal
];

export const DivergenceVelocityChart: React.FC<DivergenceVelocityChartProps> = ({
  branches,
  activeBranchId,
  onSelectBranch,
}) => {
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  const chartModel = useMemo(() => {
    const branchMap = new Map(branches.map((b) => [b.branch_id, b]));
    const maxStep = Math.max(10, ...branches.map((b) => Math.max(b.current_timestep, b.fork_timestep)));
    const sampleCount = 24;
    const windowSize = Math.max(3, Math.ceil(maxStep / 8));

    // Build discrete evaluation timesteps across [0, maxStep]
    const timesteps: number[] = [];
    for (let i = 0; i <= sampleCount; i++) {
      timesteps.push(Math.round((i / sampleCount) * maxStep));
    }

    // Collect fork creation events by parent_branch_id
    const forksByParent = new Map<string, number[]>();
    const allForkSteps: number[] = [];
    for (const b of branches) {
      if (b.parent_branch_id) {
        allForkSteps.push(b.fork_timestep);
        const list = forksByParent.get(b.parent_branch_id) ?? [];
        list.push(b.fork_timestep);
        forksByParent.set(b.parent_branch_id, list);
      }
    }

    // Select active trajectories (all active status branches + activeBranchId + recent non-extinct branches up to 6)
    const activeCandidates = branches.filter(
      (b) => b.status === 'active' || b.branch_id === activeBranchId
    );
    const trajectoryBranches =
      activeCandidates.length > 0
        ? activeCandidates.slice(0, 6)
        : branches.slice(0, 6);

    const series: TrajectorySeries[] = trajectoryBranches.map((traj, idx) => {
      // Collect ancestor lineage IDs for this trajectory
      const lineageIds = new Set<string>();
      let cursor: CounterfactualBranch | undefined = traj;
      let guard = 0;
      while (cursor && guard < 32) {
        lineageIds.add(cursor.branch_id);
        cursor = cursor.parent_branch_id ? branchMap.get(cursor.parent_branch_id) : undefined;
        guard++;
      }

      // Gather fork creation timestamps spawned along this trajectory's lineage (plus its own fork point)
      const trajectoryForkEvents: number[] = [];
      for (const lid of lineageIds) {
        const spawned = forksByParent.get(lid);
        if (spawned) trajectoryForkEvents.push(...spawned);
      }
      if (traj.parent_branch_id !== null) {
        trajectoryForkEvents.push(traj.fork_timestep);
      }

      let peakV = 0;
      let peakT = 0;

      const points = timesteps.map((t) => {
        // Sliding kernel count of branch creations in [t - windowSize, t]
        let kernelSum = 0;
        for (const ft of trajectoryForkEvents) {
          if (ft <= t && ft >= t - windowSize) {
            const dist = (t - ft) / windowSize;
            kernelSum += 1 - dist * 0.45;
          }
        }
        // Normalize to forks per 10 simulation steps
        const velocity = Number(((kernelSum / windowSize) * 10).toFixed(2));
        if (velocity > peakV) {
          peakV = velocity;
          peakT = t;
        }
        return { t, velocity };
      });

      const shortLabel =
        traj.name.length > 26 ? `${traj.name.slice(0, 24)}…` : traj.name;

      return {
        branchId: traj.branch_id,
        label: shortLabel,
        color: TRAJECTORY_COLORS[idx % TRAJECTORY_COLORS.length],
        isActive: traj.branch_id === activeBranchId,
        points,
        peakVelocity: peakV,
        peakTimestep: peakT,
      };
    });

    // Aggregate multiverse velocity across all forks for volatility band detection
    const aggregatePoints = timesteps.map((t) => {
      let count = 0;
      for (const ft of allForkSteps) {
        if (ft <= t && ft >= t - windowSize) {
          count += 1;
        }
      }
      return { t, velocity: Number(((count / windowSize) * 10).toFixed(2)) };
    });

    const maxSeriesVelocity = Math.max(
      1.0,
      ...series.flatMap((s) => s.points.map((p) => p.velocity)),
      ...aggregatePoints.map((p) => p.velocity)
    );
    const yMax = Math.ceil(maxSeriesVelocity * 1.2 * 2) / 2;

    let globalPeakV = 0;
    let globalPeakT = 0;
    for (const s of series) {
      if (s.peakVelocity > globalPeakV) {
        globalPeakV = s.peakVelocity;
        globalPeakT = s.peakTimestep;
      }
    }

    // Identify high-volatility windows where aggregate or series velocity exceeds 60% of peak (and > 0.8)
    const volatilityThreshold = Math.max(0.8, globalPeakV * 0.65);
    const volatileBandIndices: number[] = [];
    for (let i = 0; i < timesteps.length; i++) {
      const maxAtT = Math.max(
        aggregatePoints[i].velocity,
        ...series.map((s) => s.points[i].velocity)
      );
      if (maxAtT >= volatilityThreshold && globalPeakV > 0) {
        volatileBandIndices.push(i);
      }
    }

    return {
      timesteps,
      maxStep,
      windowSize,
      series,
      aggregatePoints,
      yMax,
      globalPeakV,
      globalPeakT,
      volatileBandIndices,
      totalForks: allForkSteps.length,
    };
  }, [branches, activeBranchId]);

  const svgW = 720;
  const svgH = 190;
  const pad = { top: 18, right: 18, bottom: 28, left: 46 };
  const innerW = svgW - pad.left - pad.right;
  const innerH = svgH - pad.top - pad.bottom;

  const xForIdx = (idx: number) =>
    pad.left + (idx / Math.max(1, chartModel.timesteps.length - 1)) * innerW;
  const yForVal = (val: number) =>
    pad.top + innerH - (Math.min(chartModel.yMax, val) / chartModel.yMax) * innerH;

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * svgW;
    const clamped = Math.max(pad.left, Math.min(svgW - pad.right, relX));
    const ratio = (clamped - pad.left) / innerW;
    const idx = Math.round(ratio * (chartModel.timesteps.length - 1));
    setHoverIndex(idx);
  };

  const volatilityStatus =
    chartModel.globalPeakV >= 2.5
      ? { label: '▲ Extreme Volatility', color: 'text-rose-700' }
      : chartModel.globalPeakV >= 1.0
      ? { label: '▲ Active Divergence', color: 'text-amber-700' }
      : { label: '● Nominal Linear', color: 'text-emerald-700' };

  const activeHoverT = hoverIndex !== null ? chartModel.timesteps[hoverIndex] : null;

  return (
    <section className="bg-white border border-slate-200 rounded-lg p-4 mb-5 font-mono">
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-3">
        <div>
          <div className="flex items-center gap-2">
            <Activity className="w-3.5 h-3.5 text-sky-600" />
            <h4 className="text-xs font-semibold text-slate-900 uppercase tracking-wide">
              DIVERGENCE VELOCITY · BRANCH CREATION RATE OVER TIME
            </h4>
            <span className="text-slate-300">·</span>
            <span className={`text-[11px] font-semibold ${volatilityStatus.color}`}>
              {volatilityStatus.label}
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Rolling bifurcation rate (forks / 10 steps, window W={chartModel.windowSize}) per active trajectory
          </p>
        </div>

        {/* Summary KPI Strip */}
        <div className="flex items-center gap-4 text-xs tabular-nums">
          <div>
            <span className="text-[10px] text-slate-500 block">PEAK VELOCITY</span>
            <span className="font-bold text-rose-700">{chartModel.globalPeakV.toFixed(2)}</span>
            <span className="text-[10px] text-slate-400 ml-1">f/10t</span>
          </div>
          <div className="h-6 w-px bg-slate-200" />
          <div>
            <span className="text-[10px] text-slate-500 block">PEAK EPOCH</span>
            <span className="font-bold text-slate-900">
              {chartModel.totalForks > 0 ? `T=${chartModel.globalPeakT}` : '—'}
            </span>
          </div>
          <div className="h-6 w-px bg-slate-200" />
          <div>
            <span className="text-[10px] text-slate-500 block">TRAJECTORIES</span>
            <span className="font-bold text-sky-700">{chartModel.series.length}</span>
          </div>
        </div>
      </div>

      {/* Live Hover Crosshair Readout Bar */}
      <div className="min-h-[22px] mb-2 px-2.5 py-1 bg-slate-50 border border-slate-200 rounded text-[10px] text-slate-600 flex flex-wrap items-center gap-x-4 gap-y-1 tabular-nums">
        {hoverIndex !== null && activeHoverT !== null ? (
          <>
            <span className="font-semibold text-slate-900">INSPECT T={activeHoverT}</span>
            <span className="text-slate-300">|</span>
            {chartModel.series.map((s) => (
              <span key={s.branchId} className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full inline-block" style={{ backgroundColor: s.color }} />
                <span className="text-slate-600">{s.label}:</span>
                <strong className="text-slate-900">{s.points[hoverIndex].velocity.toFixed(2)}</strong>
              </span>
            ))}
          </>
        ) : (
          <span className="text-slate-500">
            Hover across the timeline to inspect instantaneous divergence velocity per active trajectory.
            {chartModel.totalForks === 0 && ' Fork counterfactual branches to observe volatility spikes.'}
          </span>
        )}
      </div>

      {/* Responsive SVG Plot */}
      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${svgW} ${svgH}`}
          className="w-full h-44 cursor-crosshair select-none"
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setHoverIndex(null)}
          role="img"
          aria-label="Divergence Velocity Graph plotting branch creation rate over simulation time"
        >
          {/* Extreme Volatility Shaded Bands */}
          {chartModel.volatileBandIndices.map((idx) => {
            const xCenter = xForIdx(idx);
            const bandW = innerW / Math.max(1, chartModel.timesteps.length - 1);
            return (
              <rect
                key={`band-${idx}`}
                x={Math.max(pad.left, xCenter - bandW / 2)}
                y={pad.top}
                width={bandW}
                height={innerH}
                fill="#fff1f2"
                opacity={0.9}
              />
            );
          })}

          {/* Horizontal Gridlines & Y-Axis Labels */}
          {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
            const val = chartModel.yMax * frac;
            const y = yForVal(val);
            return (
              <g key={`y-${frac}`}>
                <line
                  x1={pad.left}
                  y1={y}
                  x2={svgW - pad.right}
                  y2={y}
                  stroke={frac === 0 ? '#cbd5e1' : '#e2e8f0'}
                  strokeWidth={frac === 0 ? 1.2 : 1}
                  strokeDasharray={frac === 0 ? undefined : '2 3'}
                />
                <text
                  x={pad.left - 8}
                  y={y + 3}
                  textAnchor="end"
                  fontSize="9"
                  fill="#64748b"
                >
                  {val.toFixed(1)}
                </text>
              </g>
            );
          })}

          {/* X-Axis Tick Marks & Timestep Labels */}
          {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
            const idx = Math.round(frac * (chartModel.timesteps.length - 1));
            const x = xForIdx(idx);
            const tVal = chartModel.timesteps[idx];
            return (
              <g key={`x-${frac}`}>
                <line
                  x1={x}
                  y1={pad.top}
                  x2={x}
                  y2={pad.top + innerH}
                  stroke="#f1f5f9"
                  strokeWidth={1}
                />
                <text
                  x={x}
                  y={svgH - 8}
                  textAnchor="middle"
                  fontSize="9"
                  fill="#64748b"
                >
                  T={tVal}
                </text>
              </g>
            );
          })}

          {/* Y-Axis Title */}
          <text
            x={12}
            y={pad.top + innerH / 2}
            textAnchor="middle"
            fontSize="8.5"
            fill="#64748b"
            transform={`rotate(-90 12 ${pad.top + innerH / 2})`}
          >
            FORKS / 10T
          </text>

          {/* Multiverse Aggregate Reference Curve (Dashed Slate) */}
          {chartModel.series.length > 1 && (
            <path
              d={chartModel.aggregatePoints
                .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xForIdx(i).toFixed(1)} ${yForVal(p.velocity).toFixed(1)}`)
                .join(' ')}
              fill="none"
              stroke="#94a3b8"
              strokeWidth={1.2}
              strokeDasharray="4 3"
            />
          )}

          {/* Individual Active Trajectory Curves */}
          {chartModel.series.map((s) => {
            const lineD = s.points
              .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xForIdx(i).toFixed(1)} ${yForVal(p.velocity).toFixed(1)}`)
              .join(' ');
            const areaD = `${lineD} L ${xForIdx(s.points.length - 1).toFixed(1)} ${(pad.top + innerH).toFixed(1)} L ${xForIdx(0).toFixed(1)} ${(pad.top + innerH).toFixed(1)} Z`;

            return (
              <g key={s.branchId}>
                {s.isActive && (
                  <path d={areaD} fill={s.color} opacity={0.08} />
                )}
                <path
                  d={lineD}
                  fill="none"
                  stroke={s.color}
                  strokeWidth={s.isActive ? 2.4 : 1.5}
                  opacity={s.isActive ? 1 : 0.78}
                />
                {/* Peak Marker Dot */}
                {s.peakVelocity > 0 && (() => {
                  const peakIdx = s.points.findIndex((p) => p.velocity === s.peakVelocity);
                  if (peakIdx < 0) return null;
                  return (
                    <circle
                      cx={xForIdx(peakIdx)}
                      cy={yForVal(s.peakVelocity)}
                      r={s.isActive ? 3.5 : 2.5}
                      fill="#ffffff"
                      stroke={s.color}
                      strokeWidth={1.8}
                    />
                  );
                })()}
              </g>
            );
          })}

          {/* Interactive Hairline Crosshair */}
          {hoverIndex !== null && (
            <g>
              <line
                x1={xForIdx(hoverIndex)}
                y1={pad.top}
                x2={xForIdx(hoverIndex)}
                y2={pad.top + innerH}
                stroke="#0f172a"
                strokeWidth={1}
                strokeDasharray="2 2"
              />
              {chartModel.series.map((s) => (
                <circle
                  key={`hover-${s.branchId}`}
                  cx={xForIdx(hoverIndex)}
                  cy={yForVal(s.points[hoverIndex].velocity)}
                  r={3.5}
                  fill={s.color}
                  stroke="#ffffff"
                  strokeWidth={1.5}
                />
              ))}
            </g>
          )}
        </svg>
      </div>

      {/* Interactive Trajectory Legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 mt-1 border-t border-slate-100 text-[10px]">
        <div className="flex flex-wrap items-center gap-3">
          {chartModel.series.map((s) => (
            <button
              key={s.branchId}
              type="button"
              onClick={() => onSelectBranch(s.branchId)}
              className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded border transition-colors cursor-pointer ${
                s.isActive
                  ? 'bg-sky-50 border-sky-300 text-slate-900 font-semibold'
                  : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
              }`}
            >
              <span className="w-2.5 h-0.5 inline-block" style={{ backgroundColor: s.color }} />
              <span>{s.label}</span>
              <span className="text-slate-400 tabular-nums">({s.peakVelocity.toFixed(1)})</span>
            </button>
          ))}
          {chartModel.series.length > 1 && (
            <span className="inline-flex items-center gap-1.5 text-slate-500">
              <span className="w-3 border-t border-dashed border-slate-400 inline-block" />
              <span>Multiverse Total</span>
            </span>
          )}
        </div>

        <div className="inline-flex items-center gap-1.5 text-rose-700">
          <span className="w-2.5 h-2.5 bg-rose-100 border border-rose-300 inline-block" />
          <span>Extreme Volatility Window</span>
        </div>
      </div>
    </section>
  );
};
