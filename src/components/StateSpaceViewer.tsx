import React, { useRef, useEffect } from 'react';
import { FreedomStateMetrics } from '../types/simulation.ts';
import {
  Activity,
  ShieldCheck,
  Gauge,
  TrendingUp,
  RefreshCw,
  AlertTriangle,
  CornerDownRight,
  Zap,
  Compass,
  Layers,
  Sparkles
} from 'lucide-react';
import { cosmicAudio } from '../utils/audio.ts';

interface StateSpaceViewerProps {
  metrics: FreedomStateMetrics;
}

export const StateSpaceViewer: React.FC<StateSpaceViewerProps> = ({ metrics }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Compute composite Freedom Vector Index
  const freedomIndex = (
    (metrics.degree_of_freedom_ratio * metrics.return_capability) /
    (metrics.constraint_index + 0.1)
  ).toFixed(2);

  // Animated 2D Phase Space Attractor Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let t = 0;

    const render = () => {
      t += 0.03;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const cx = w / 2;
      const cy = h / 2;

      // Dark sci-fi coordinate grid
      ctx.fillStyle = '#030712';
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
      ctx.lineWidth = 1;
      const step = 28;
      for (let x = 0; x < w; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // Phase Axis Crosshairs
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.2)';
      ctx.beginPath();
      ctx.moveTo(cx, 0);
      ctx.lineTo(cx, h);
      ctx.moveTo(0, cy);
      ctx.lineTo(w, cy);
      ctx.stroke();

      // Axis labels
      ctx.font = '9px monospace';
      ctx.fillStyle = 'rgba(148, 163, 184, 0.6)';
      ctx.fillText('+DoF (Reachable Transitions)', cx + 8, 14);
      ctx.fillText('-Constraint (Barrier Potential)', w - 160, cy - 6);

      // Draw Attractor Basin Orbit
      const dof = metrics.degree_of_freedom_ratio;
      const diversity = metrics.trajectory_diversity;
      const constraint = metrics.constraint_index;

      ctx.beginPath();
      for (let theta = 0; theta < Math.PI * 2; theta += 0.04) {
        const r =
          (65 + Math.sin(theta * 3 + t) * (18 * diversity) + Math.cos(theta * 2 - t) * (10 * dof)) *
          (1 - constraint * 0.3);
        const x = cx + Math.cos(theta) * r;
        const y = cy + Math.sin(theta) * r;
        if (theta === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
      ctx.lineWidth = 1.8;
      ctx.stroke();

      // Inner Harmonic Resonator
      ctx.beginPath();
      for (let theta = 0; theta < Math.PI * 2; theta += 0.08) {
        const r = (32 + Math.cos(theta * 5 - t * 1.5) * 8) * (1 - constraint * 0.2);
        const x = cx + Math.cos(theta) * r;
        const y = cy + Math.sin(theta) * r;
        if (theta === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.6)';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // Current State Point with Pulse
      const stateX = cx + (dof - 0.5) * (w * 0.7);
      const stateY = cy - (diversity - 0.5) * (h * 0.7);

      const pulseR = 6 + Math.sin(t * 3) * 3;
      const halo = ctx.createRadialGradient(stateX, stateY, 1, stateX, stateY, pulseR * 3);
      halo.addColorStop(0, 'rgba(56, 189, 248, 0.9)');
      halo.addColorStop(1, 'transparent');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(stateX, stateY, pulseR * 3, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(stateX, stateY, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();

      // Label current phase point
      ctx.font = 'bold 10px monospace';
      ctx.fillStyle = '#38bdf8';
      ctx.fillText(`Ψ(DoF: ${(dof * 100).toFixed(0)}%, Div: ${(diversity * 100).toFixed(0)}%)`, stateX + 10, stateY - 4);

      animId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, [metrics]);

  const metricItems = [
    {
      label: 'Degree of Freedom Ratio',
      value: metrics.degree_of_freedom_ratio,
      percent: Math.round(metrics.degree_of_freedom_ratio * 100),
      desc: 'Proportion of unconstrained reachable transitions in phase space',
      target: 'Target: > 0.70',
      status: metrics.degree_of_freedom_ratio >= 0.7 ? 'Optimal' : 'Constrained',
      color: 'bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.7)]',
      icon: Gauge,
    },
    {
      label: 'Trajectory Diversity',
      value: metrics.trajectory_diversity,
      percent: Math.round(metrics.trajectory_diversity * 100),
      desc: 'Path divergence in velocity & orbital coordinates',
      target: 'Target: > 0.60',
      status: metrics.trajectory_diversity >= 0.6 ? 'Optimal' : 'Low Dispersion',
      color: 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.7)]',
      icon: TrendingUp,
    },
    {
      label: 'Recurrence Rate',
      value: metrics.recurrence_rate,
      percent: Math.round(metrics.recurrence_rate * 100),
      desc: 'Ability to return to prior state configurations without lock',
      target: 'Target: > 0.65',
      status: metrics.recurrence_rate >= 0.65 ? 'Optimal' : 'Irreversible',
      color: 'bg-indigo-400 shadow-[0_0_8px_rgba(129,140,248,0.7)]',
      icon: RefreshCw,
    },
    {
      label: 'Constraint Index',
      value: metrics.constraint_index,
      percent: Math.round(metrics.constraint_index * 100),
      desc: 'Boundary confinement and potential energy barriers',
      target: 'Target: < 0.35',
      status: metrics.constraint_index <= 0.35 ? 'Optimal' : 'High Barrier',
      color: 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.7)]',
      icon: AlertTriangle,
    },
    {
      label: 'Return Capability',
      value: metrics.return_capability,
      percent: Math.round(metrics.return_capability * 100),
      desc: 'Dynamic equilibrium without irreversible dead-end collapse',
      target: 'Target: > 0.65',
      status: metrics.return_capability >= 0.65 ? 'Optimal' : 'Attractor Trap',
      color: 'bg-teal-400 shadow-[0_0_8px_rgba(45,212,191,0.7)]',
      icon: CornerDownRight,
    },
    {
      label: 'Escape Capability',
      value: metrics.escape_capability,
      percent: Math.round(metrics.escape_capability * 100),
      desc: 'Clearance of local potential wells under internal excitation',
      target: 'Target: > 0.50',
      status: metrics.escape_capability >= 0.5 ? 'Optimal' : 'Confined',
      color: 'bg-purple-400 shadow-[0_0_8px_rgba(192,132,252,0.7)]',
      icon: Zap,
    },
  ];

  return (
    <div className="w-full h-full bg-slate-950 rounded-2xl p-5 border border-sky-900/30 overflow-y-auto font-mono shadow-2xl flex flex-col select-none">
      {/* Header Deck */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-5 pb-4 border-b border-slate-800/80">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-sky-950/70 border border-sky-400/50 flex items-center justify-center text-sky-300 shadow-lg shadow-sky-950/50">
            <Activity className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h3 className="text-sm font-black text-slate-100 uppercase tracking-wider flex items-center gap-2">
              <span>FREEDOM STATE ENGINE</span>
              <span className="text-slate-600">/</span>
              <span className="text-sky-400 text-xs font-semibold">OBSERVABLE PHASE SPACE</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Topological metrics: accessible states, recurrence, potential constraint, and escape vectors
            </p>
          </div>
        </div>

        {/* Top Metric Badges */}
        <div className="flex flex-wrap items-center gap-3 text-xs bg-slate-900/90 px-4 py-2.5 rounded-xl border border-slate-800 shadow-inner">
          <div>
            <span className="text-slate-500 text-[10px] block uppercase font-bold">ACCESSIBLE STATES:</span>
            <span className="text-sky-400 font-black text-sm">{metrics.accessible_states_count.toLocaleString()}</span>
          </div>
          <div className="h-6 w-px bg-slate-800 mx-1" />
          <div>
            <span className="text-slate-500 text-[10px] block uppercase font-bold">PHASE VOLUME:</span>
            <span className="text-slate-200 font-bold text-sm">
              {metrics.total_state_space_volume} <span className="text-[10px] text-slate-400">AU³</span>
            </span>
          </div>
          <div className="h-6 w-px bg-slate-800 mx-1" />
          <div>
            <span className="text-slate-500 text-[10px] block uppercase font-bold">FREEDOM INDEX Φ:</span>
            <span className="text-emerald-400 font-black text-sm">{freedomIndex}</span>
          </div>
        </div>
      </div>

      {/* Main Content Layout: Phase Space Portrait Canvas (Left) + Metric Cards (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-5">
        {/* 2D Phase Portrait Interactive Canvas (5 Cols) */}
        <div className="lg:col-span-5 bg-slate-900/80 rounded-2xl p-4 border border-slate-800/90 flex flex-col justify-between shadow-xl">
          <div className="flex items-center justify-between mb-3 border-b border-slate-800/80 pb-2">
            <div className="flex items-center gap-2">
              <Compass className="w-4 h-4 text-sky-400" />
              <span className="font-bold text-slate-200 text-xs uppercase tracking-wide">
                2D PHASE ATTRACTOR PORTRAIT
              </span>
            </div>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-sky-950 border border-sky-800 text-sky-300 font-semibold">
              LIVE TRAJECTORY
            </span>
          </div>

          <div className="relative flex-1 min-h-[220px] rounded-xl overflow-hidden border border-slate-800">
            <canvas
              ref={canvasRef}
              width={420}
              height={260}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-800/80">
            <span>Attractor Basin: Dynamic Resonance</span>
            <span className="text-emerald-400 font-bold">Unconstrained</span>
          </div>
        </div>

        {/* 6 Key Metric Telemetry Cards (7 Cols) */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {metricItems.map((item, idx) => {
            const Icon = item.icon;
            const isOptimal = item.status === 'Optimal';
            return (
              <div
                key={idx}
                onMouseEnter={() => cosmicAudio.playClick()}
                className="bg-slate-900/60 hover:bg-slate-900/95 p-3.5 rounded-xl border border-slate-800/80 hover:border-sky-500/50 transition-all flex flex-col justify-between shadow-lg group"
              >
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <div className="flex items-center gap-2">
                      <Icon className="w-4 h-4 text-slate-400 group-hover:text-sky-400 transition-colors" />
                      <span className="text-xs text-slate-200 font-bold truncate">{item.label}</span>
                    </div>
                    <span className="text-xs text-sky-300 font-mono font-black bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                      {item.value.toFixed(3)}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400 mb-3 leading-relaxed">{item.desc}</p>
                </div>

                <div>
                  <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden mb-1.5 border border-slate-800/80 p-0.5">
                    <div
                      className={`h-full ${item.color} rounded-full transition-all duration-500`}
                      style={{ width: `${Math.min(100, item.percent)}%` }}
                    />
                  </div>
                  <div className="flex justify-between items-center text-[10px] text-slate-400">
                    <span className="text-slate-500 font-mono">{item.target}</span>
                    <span
                      className={`px-2 py-0.5 rounded-full font-bold border ${
                        isOptimal
                          ? 'bg-emerald-950/70 text-emerald-300 border-emerald-700/60'
                          : 'bg-amber-950/70 text-amber-300 border-amber-700/60'
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Mathematical Phase-Space Invariance Note */}
      <div className="mt-auto bg-slate-900/40 p-4 rounded-xl border border-slate-800/80 text-xs text-slate-400 space-y-1.5 shadow-md">
        <div className="text-slate-200 font-semibold flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>GOVERNOR RIGOROUS CONTAINER MANDATE</span>
          <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-emerald-950/70 border border-emerald-700/60 text-emerald-300 font-bold">
            ZERO TELEOLOGY CERTIFIED
          </span>
        </div>
        <p className="text-[11px] text-slate-400 leading-relaxed">
          &quot;X is the reachable state space, not a correct state. No state is intrinsically marked correct or incorrect.&quot;
          The simulation records pure accessibility deltas and does not force trajectories toward an arbitrary moral endpoint.
        </p>
      </div>
    </div>
  );
};
