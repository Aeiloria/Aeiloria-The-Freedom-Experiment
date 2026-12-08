import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import {
  SimulationSnapshot,
  CounterfactualBranch,
  TargetComparisonReport,
  MinimumEntityState
} from '../types/simulation.ts';
import { ActiveView } from './HeaderDeck.tsx';
import { cosmicAudio } from '../utils/audio.ts';
import {
  Activity,
  Globe,
  GitBranch,
  Terminal,
  Sparkles,
  Lock,
  Scroll,
  Layers,
  Play,
  Pause,
  SkipForward,
  FastForward,
  GitFork,
  ShieldAlert,
  ShieldCheck,
  Zap,
  Flame,
  Wind,
  Atom,
  ArrowUpRight,
  TrendingUp,
  TrendingDown,
  Cpu,
  Volume2,
  VolumeX,
  Sliders,
  Maximize2,
  PlusCircle,
  Eye,
  Filter,
  Compass,
  Crosshair,
  Radio,
  X
} from 'lucide-react';

interface CosmogonyDashboardProps {
  snapshot: SimulationSnapshot;
  branches: CounterfactualBranch[];
  activeBranchId: string;
  onSelectBranch: (branchId: string) => void;
  onChangeView: (view: ActiveView) => void;
  onStepForward: (steps: number) => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onForkBranch: () => void;
  onOpenReverseInference: () => void;
  onOpenComparator: () => void;
  onOpenMythEngine: () => void;
  onOpenAssetLibrary: () => void;
  branchComparisons: Record<string, TargetComparisonReport | null>;
  onScrubTimestep?: (step: number) => void;
  maxTimestep?: number;
  currentTimestep?: number;
}

type LayerMode = 'all' | 'atmosphere' | 'crust' | 'mantle' | 'core';

export const CosmogonyDashboard: React.FC<CosmogonyDashboardProps> = ({
  snapshot,
  branches,
  activeBranchId,
  onSelectBranch,
  onChangeView,
  onStepForward,
  isPlaying,
  onTogglePlay,
  onForkBranch,
  onOpenReverseInference,
  onOpenComparator,
  onOpenMythEngine,
  onOpenAssetLibrary,
  branchComparisons,
  onScrubTimestep,
  maxTimestep = 25,
  currentTimestep = 25
}) => {
  const activeBranch = branches.find((b) => b.branch_id === activeBranchId) || branches[0];
  const freedomRatio = snapshot.freedom_metrics.degree_of_freedom_ratio;
  const constraintIndex = snapshot.freedom_metrics.constraint_index;
  const activeComparison = branchComparisons[activeBranchId];

  // Interactive UI States
  const [isAudioMuted, setIsAudioMuted] = useState<boolean>(cosmicAudio.isMuted);
  const [selectedLayer, setSelectedLayer] = useState<LayerMode>('all');
  const [selectedSparkFilter, setSelectedSparkFilter] = useState<string>('all');
  const [selectedEntity, setSelectedEntity] = useState<MinimumEntityState | null>(null);
  const [cosmicForcing, setCosmicForcing] = useState<number>(1.0);
  const [isEntityDrawerOpen, setIsEntityDrawerOpen] = useState<boolean>(false);

  // 3D Interactive Canvas State
  const planetCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const rotRef = useRef<{ x: number; y: number }>({ x: 0.3, y: 0.6 });
  const isDraggingPlanet = useRef<boolean>(false);
  const lastMousePos = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // Phase Attractor Canvas State
  const attractorCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Audio Toggle
  const toggleAudio = () => {
    const muted = cosmicAudio.toggleMute();
    setIsAudioMuted(muted);
  };

  // Spark entities distribution
  const lifecycleCounts = useMemo(() => {
    return snapshot.entities.reduce(
      (acc, e) => {
        acc[e.lifecycle] = (acc[e.lifecycle] || 0) + 1;
        return acc;
      },
      { spark: 0, persist: 0, die: 0, re_spark: 0 } as Record<string, number>
    );
  }, [snapshot.entities]);

  // Filtered entities
  const filteredEntities = useMemo(() => {
    if (selectedSparkFilter === 'all') return snapshot.entities;
    return snapshot.entities.filter((e) => e.lifecycle === selectedSparkFilter);
  }, [snapshot.entities, selectedSparkFilter]);

  // 3D Planet Interactive Rendering with High-DPI support
  useEffect(() => {
    const canvas = planetCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;

    const renderPlanet = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const cx = w / 2;
      const cy = h / 2;
      const r = Math.min(w, h) * 0.36;

      if (!isDraggingPlanet.current) {
        rotRef.current.y += 0.007;
      }

      const rx = rotRef.current.x;
      const ry = rotRef.current.y;

      // Atmospheric Corona Halo
      if (selectedLayer === 'all' || selectedLayer === 'atmosphere') {
        const haloGrad = ctx.createRadialGradient(cx, cy, r * 0.88, cx, cy, r * 1.32);
        haloGrad.addColorStop(0, 'rgba(56, 189, 248, 0.5)');
        haloGrad.addColorStop(0.5, 'rgba(14, 165, 233, 0.22)');
        haloGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = haloGrad;
        ctx.beginPath();
        ctx.arc(cx, cy, r * 1.32, 0, Math.PI * 2);
        ctx.fill();
      }

      // Base Planet Sphere according to Layer Focus
      const sphereGrad = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.35, r * 0.08, cx, cy, r);
      if (selectedLayer === 'core') {
        sphereGrad.addColorStop(0, '#ffffff');
        sphereGrad.addColorStop(0.3, '#f59e0b');
        sphereGrad.addColorStop(0.75, '#b45309');
        sphereGrad.addColorStop(1, '#451a03');
      } else if (selectedLayer === 'mantle') {
        sphereGrad.addColorStop(0, '#fed7aa');
        sphereGrad.addColorStop(0.45, '#ea580c');
        sphereGrad.addColorStop(0.85, '#7c2d12');
        sphereGrad.addColorStop(1, '#1c0903');
      } else {
        sphereGrad.addColorStop(0, '#38bdf8');
        sphereGrad.addColorStop(0.35, '#0284c7');
        sphereGrad.addColorStop(0.75, '#0f172a');
        sphereGrad.addColorStop(1, '#020617');
      }

      ctx.fillStyle = sphereGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();

      // Draw Emergent Continents & Biome Patches
      if (selectedLayer === 'all' || selectedLayer === 'crust') {
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.clip();

        for (let i = 0; i < 5; i++) {
          const angle = ry + (i * Math.PI) / 2.5;
          const px = cx + Math.sin(angle) * (r * 0.72);
          const py = cy + Math.cos(angle * 1.2 + rx) * (r * 0.38);

          ctx.fillStyle = i % 2 === 0 ? 'rgba(52, 211, 153, 0.75)' : 'rgba(245, 158, 11, 0.65)';
          ctx.beginPath();
          ctx.ellipse(px, py, r * 0.32, r * 0.16, angle + rx, 0, Math.PI * 2);
          ctx.fill();
        }

        // Day/Night Terminator Shadow
        const shadowGrad = ctx.createLinearGradient(cx - r, cy, cx + r, cy);
        shadowGrad.addColorStop(0, 'rgba(0,0,0,0)');
        shadowGrad.addColorStop(0.55, 'rgba(0,0,0,0.1)');
        shadowGrad.addColorStop(0.85, 'rgba(2, 6, 23, 0.75)');
        shadowGrad.addColorStop(1, 'rgba(2, 6, 23, 0.95)');
        ctx.fillStyle = shadowGrad;
        ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
        ctx.restore();
      }

      // Orbital Magnetic Field Torus Ring
      if (selectedLayer === 'all' || selectedLayer === 'atmosphere') {
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(cx, cy, r * 1.45, r * 0.42, -rx, 0, Math.PI * 2);
        ctx.stroke();

        // Orbiting Spark Beacon
        const satAngle = ry * 1.6;
        const sx = cx + Math.cos(satAngle) * (r * 1.45) * Math.cos(-rx) - Math.sin(satAngle) * (r * 0.42) * Math.sin(-rx);
        const sy = cy + Math.cos(satAngle) * (r * 1.45) * Math.sin(-rx) + Math.sin(satAngle) * (r * 0.42) * Math.cos(-rx);
        ctx.fillStyle = '#34d399';
        ctx.shadowColor = '#34d399';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(sx, sy, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      animId = requestAnimationFrame(renderPlanet);
    };

    renderPlanet();
    return () => cancelAnimationFrame(animId);
  }, [selectedLayer]);

  // Planet Drag Handlers
  const handlePlanetMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    isDraggingPlanet.current = true;
    lastMousePos.current = { x: e.clientX, y: e.clientY };
  };

  const handlePlanetMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDraggingPlanet.current) return;
    const dx = e.clientX - lastMousePos.current.x;
    const dy = e.clientY - lastMousePos.current.y;
    lastMousePos.current = { x: e.clientX, y: e.clientY };

    rotRef.current.y += dx * 0.012;
    rotRef.current.x = Math.max(-0.8, Math.min(0.8, rotRef.current.x + dy * 0.012));
  };

  const handlePlanetMouseUp = () => {
    isDraggingPlanet.current = false;
  };

  // State-Space Phase Attractor 2D Canvas with High-DPI support
  useEffect(() => {
    const canvas = attractorCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let pulseT = 0;

    const renderAttractor = () => {
      pulseT += 0.04;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Coordinate Grid
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
      ctx.lineWidth = 1;
      for (let x = 25; x < w; x += 25) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 25; y < h; y += 25) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // Center Origin
      const cx = w / 2;
      const cy = h / 2;

      // Phase Attractor Spiral Path
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.7)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let theta = 0; theta < Math.PI * 6; theta += 0.12) {
        const radius = theta * 4.2 * (freedomRatio * 0.8 + 0.2);
        const px = cx + Math.cos(theta) * radius;
        const py = cy + Math.sin(theta) * (radius * (1 - constraintIndex * 0.4));
        if (theta === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // Current State Vector Tracer Ψ(t)
      const currentTheta = (currentTimestep * 0.25 + pulseT * 0.5) % (Math.PI * 6);
      const cr = currentTheta * 4.2 * (freedomRatio * 0.8 + 0.2);
      const currX = cx + Math.cos(currentTheta) * cr;
      const currY = cy + Math.sin(currentTheta) * (cr * (1 - constraintIndex * 0.4));

      const halo = ctx.createRadialGradient(currX, currY, 1, currX, currY, 12);
      halo.addColorStop(0, '#f43f5e');
      halo.addColorStop(1, 'transparent');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(currX, currY, 12, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(currX, currY, 3.5, 0, Math.PI * 2);
      ctx.fill();

      animId = requestAnimationFrame(renderAttractor);
    };

    renderAttractor();
    return () => cancelAnimationFrame(animId);
  }, [freedomRatio, constraintIndex, currentTimestep]);

  // Stepping Handler with Sound
  const handleStep = (steps: number) => {
    cosmicAudio.playStepChime(440 + steps * 20);
    onStepForward(steps);
  };

  const handleFork = () => {
    cosmicAudio.playBifurcationSweep();
    onForkBranch();
  };

  const handleInjectEnergyPulse = () => {
    cosmicAudio.playSparkInject();
    setCosmicForcing((prev) => Math.min(2.5, Number((prev + 0.2).toFixed(1))));
  };

  return (
    <div className="w-full h-full flex flex-col gap-4 overflow-y-auto pr-1 font-mono text-slate-200 select-none pb-6">
      {/* Top Banner KPI Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {/* KPI 1: Timestep */}
        <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800/90 flex flex-col justify-between shadow-xl">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span className="text-[10px] uppercase font-bold tracking-wider">TIMESTEP</span>
            <div className={`w-2.5 h-2.5 rounded-full ${isPlaying ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)] animate-pulse' : 'bg-sky-400'}`} />
          </div>
          <div className="text-xl font-black text-sky-400 mt-1 font-mono">
            T+{currentTimestep.toString().padStart(4, '0')}
          </div>
          <div className="text-[10px] text-slate-500 mt-1 flex items-center justify-between">
            <span className="uppercase tracking-wider">RUN CYCLE</span>
            <span className={isPlaying ? 'text-emerald-400 font-bold' : 'text-slate-400 font-medium'}>
              {isPlaying ? 'ACTIVE LIVE' : 'STANDBY'}
            </span>
          </div>
        </div>

        {/* KPI 2: Freedom Index */}
        <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800/90 flex flex-col justify-between shadow-xl">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span className="text-[10px] uppercase font-bold tracking-wider">FREEDOM RATIO</span>
            <Activity className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <div className="text-xl font-black text-cyan-400 mt-1">
            {(freedomRatio * 100).toFixed(1)}%
          </div>
          <div className="w-full bg-slate-800 rounded-full h-1.5 mt-2 overflow-hidden">
            <div
              className="bg-gradient-to-r from-cyan-400 to-emerald-400 h-full rounded-full transition-all duration-300"
              style={{ width: `${Math.min(100, freedomRatio * 100)}%` }}
            />
          </div>
        </div>

        {/* KPI 3: Constraint Index */}
        <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800/90 flex flex-col justify-between shadow-xl">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span className="text-[10px] uppercase font-bold tracking-wider">CONSTRAINT INDEX</span>
            <TrendingUp className="w-3.5 h-3.5 text-pink-400" />
          </div>
          <div className="text-xl font-black text-pink-400 mt-1">
            {constraintIndex.toFixed(3)}
          </div>
          <div className="text-[10px] text-slate-500 mt-1 flex items-center justify-between">
            <span>VOL: {snapshot.freedom_metrics.total_state_space_volume.toFixed(0)} AU³</span>
            <span className={`font-bold ${constraintIndex <= 0.35 ? 'text-emerald-400' : 'text-pink-400'}`}>
              {constraintIndex <= 0.35 ? 'EXPANSIVE' : 'CONFINED'}
            </span>
          </div>
        </div>

        {/* KPI 4: Multiverse Branches */}
        <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800/90 flex flex-col justify-between shadow-xl">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span className="text-[10px] uppercase font-bold tracking-wider">MULTIVERSE</span>
            <GitBranch className="w-3.5 h-3.5 text-indigo-400" />
          </div>
          <div className="text-xl font-black text-indigo-400 mt-1">
            {branches.length} <span className="text-xs font-normal text-slate-500">WORLDS</span>
          </div>
          <div className="text-[10px] text-slate-500 mt-1 truncate" title={activeBranch.name}>
            ACTIVE: <span className="text-slate-300 font-bold">{activeBranch.name.split(' ')[0]}</span>
          </div>
        </div>

        {/* KPI 5: Sentience Complexity */}
        <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800/90 flex flex-col justify-between shadow-xl">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span className="text-[10px] uppercase font-bold tracking-wider">SENTIENCE</span>
            {snapshot.sentience_threshold_met ? (
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
            )}
          </div>
          <div className="text-sm font-black text-slate-100 mt-1 truncate">
            {snapshot.sentience_threshold_met ? 'THRESHOLD MET' : 'PRE-SENTIENT'}
          </div>
          <div className="text-[10px] text-slate-500 mt-1">
            REGIMES: <span className="text-emerald-400 font-bold">{snapshot.biomes.length} BIOMES</span>
          </div>
        </div>

        {/* KPI 6: Ground Truth & Audio Toggle */}
        <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800/90 flex flex-col justify-between shadow-xl">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span className="text-[10px] uppercase font-bold tracking-wider">GROUND TRUTH</span>
            <button
              onClick={toggleAudio}
              className="text-slate-400 hover:text-cyan-300 transition-colors"
              title={isAudioMuted ? 'Unmute Acoustic Synthesizer' : 'Mute Synthesizer'}
            >
              {isAudioMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5 text-cyan-400" />}
            </button>
          </div>
          <div className="text-sm font-black text-amber-400 mt-1">
            {activeComparison
              ? `${activeComparison.overall_convergence_score.toFixed(1)}% MATCH`
              : 'ENVELOPE SEALED'}
          </div>
          <div className="text-[10px] text-slate-500 mt-1">
            {activeComparison ? activeComparison.verdict : 'BLIND INFERENCE READY'}
          </div>
        </div>
      </div>

      {/* Main 4-Quadrant Mission Control Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Quadrant 1: Interactive Cosmogony Accretion (Left 7 Cols) */}
        <div className="lg:col-span-7 p-5 rounded-2xl bg-slate-900/90 border border-sky-900/30 flex flex-col justify-between shadow-xl space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-sky-400" />
              <h2 className="text-xs font-black text-slate-100 uppercase tracking-wider">
                INTERACTIVE 3D PLANETARY SPHERE &amp; STRATIGRAPHY
              </h2>
            </div>

            {/* Layer Focus Switcher */}
            <div className="flex items-center gap-1 bg-slate-950 p-0.5 rounded-lg border border-slate-800 text-[10px]">
              {(['all', 'atmosphere', 'crust', 'mantle', 'core'] as LayerMode[]).map((layer) => (
                <button
                  key={layer}
                  onClick={() => {
                    setSelectedLayer(layer);
                    cosmicAudio.playClick();
                  }}
                  className={`px-2 py-0.5 rounded font-bold transition-all uppercase ${
                    selectedLayer === layer
                      ? 'bg-sky-500 text-slate-950 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {layer}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Interactive 3D Canvas */}
            <div className="rounded-xl bg-slate-950 border border-slate-800 p-2 flex flex-col items-center justify-center relative overflow-hidden group">
              <canvas
                ref={planetCanvasRef}
                width={220}
                height={220}
                onMouseDown={handlePlanetMouseDown}
                onMouseMove={handlePlanetMouseMove}
                onMouseUp={handlePlanetMouseUp}
                onMouseLeave={handlePlanetMouseUp}
                className="cursor-grab active:cursor-grabbing max-w-full drop-shadow-2xl"
              />
              <div className="absolute bottom-2 left-2 text-[9px] text-slate-400 bg-black/70 px-2 py-0.5 rounded-md backdrop-blur border border-white/5 font-mono">
                DRAG ORBIT // LAYER: <span className="text-sky-300 font-bold">{selectedLayer.toUpperCase()}</span>
              </div>
            </div>

            {/* Geological & Atmospheric Layers */}
            <div className="space-y-2 text-xs">
              <div
                onClick={() => {
                  setSelectedLayer('core');
                  cosmicAudio.playClick();
                }}
                className={`p-2.5 rounded-xl border flex justify-between items-center cursor-pointer transition-all ${
                  selectedLayer === 'core'
                    ? 'border-amber-500 bg-amber-950/40 text-amber-200 ring-1 ring-amber-500/30'
                    : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Flame className="w-3.5 h-3.5 text-amber-400" />
                  <span className="text-slate-300 font-bold text-[11px]">CORE DYNAMO</span>
                </div>
                <span className="font-bold text-amber-300 text-[11px]">
                  {snapshot.planetary_layers.core.mean_temperature_k} K // {snapshot.planetary_layers.core.mean_pressure_gpa} GPa
                </span>
              </div>

              <div
                onClick={() => {
                  setSelectedLayer('mantle');
                  cosmicAudio.playClick();
                }}
                className={`p-2.5 rounded-xl border flex justify-between items-center cursor-pointer transition-all ${
                  selectedLayer === 'mantle'
                    ? 'border-emerald-500 bg-emerald-950/40 text-emerald-200 ring-1 ring-emerald-500/30'
                    : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Atom className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-slate-300 font-bold text-[11px]">MANTLE &amp; CRUST</span>
                </div>
                <span className="font-bold text-emerald-300 text-[11px]">
                  {snapshot.minerals.length} MINERALS // {snapshot.elements.length} ELEMENTS
                </span>
              </div>

              <div
                onClick={() => {
                  setSelectedLayer('atmosphere');
                  cosmicAudio.playClick();
                }}
                className={`p-2.5 rounded-xl border flex justify-between items-center cursor-pointer transition-all ${
                  selectedLayer === 'atmosphere'
                    ? 'border-cyan-500 bg-cyan-950/40 text-cyan-200 ring-1 ring-cyan-500/30'
                    : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Wind className="w-3.5 h-3.5 text-cyan-400" />
                  <span className="text-slate-300 font-bold text-[11px]">ATMOSPHERE &amp; FIELD</span>
                </div>
                <span className="font-bold text-cyan-300 text-[11px]">
                  RETENTION: {(snapshot.atmosphere.retention_fraction * 100).toFixed(0)}% // ALBEDO: {snapshot.atmosphere.albedo.toFixed(2)}
                </span>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <Zap className="w-3.5 h-3.5 text-purple-400" />
                  <span className="text-slate-300 font-bold text-[11px]">EMERGENT BIOMES</span>
                </div>
                <span className="font-bold text-purple-300 truncate max-w-[180px] text-[11px]">
                  {snapshot.biomes.map((b) => b.designation.replace('REGIME-', '')).join(', ') || 'ABIOTIC ERA'}
                </span>
              </div>
            </div>
          </div>

          {/* Quick Simulation Stepper Controls */}
          <div className="pt-2 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <button
                onClick={onTogglePlay}
                className={`px-3.5 py-1.5 rounded-xl font-black flex items-center gap-1.5 transition-all shadow-md active:scale-95 cursor-pointer ${
                  isPlaying
                    ? 'bg-rose-600 hover:bg-rose-500 text-white'
                    : 'bg-sky-500 hover:bg-sky-400 text-slate-950 font-black'
                }`}
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                <span>{isPlaying ? 'PAUSE' : 'RUN SIMULATION'}</span>
              </button>

              <button
                onClick={() => handleStep(1)}
                disabled={isPlaying}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 font-bold flex items-center gap-1 active:scale-95 transition-all cursor-pointer"
              >
                <SkipForward className="w-3.5 h-3.5 text-sky-400" />
                <span>+1</span>
              </button>

              <button
                onClick={() => handleStep(10)}
                disabled={isPlaying}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 font-bold flex items-center gap-1 active:scale-95 transition-all cursor-pointer"
              >
                <FastForward className="w-3.5 h-3.5 text-sky-400" />
                <span>+10</span>
              </button>
            </div>

            <button
              onClick={handleFork}
              className="px-3.5 py-1.5 rounded-xl bg-indigo-950/80 hover:bg-indigo-900 border border-indigo-700/80 text-indigo-300 font-bold flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer shadow-sm hover:shadow-[0_0_12px_rgba(99,102,241,0.3)]"
            >
              <GitFork className="w-3.5 h-3.5 text-indigo-400" />
              <span>FORK REALITY</span>
            </button>
          </div>
        </div>

        {/* Quadrant 2: Multiverse Worldlines Matrix (Right 5 Cols) */}
        <div className="lg:col-span-5 p-5 rounded-2xl bg-slate-900/90 border border-indigo-900/30 flex flex-col justify-between shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
            <div className="flex items-center gap-2">
              <GitBranch className="w-4 h-4 text-indigo-400" />
              <h2 className="text-xs font-black text-slate-100 uppercase tracking-wider">
                MULTIVERSE WORLDLINES ({branches.length})
              </h2>
            </div>
            <button
              onClick={() => {
                cosmicAudio.playClick();
                onChangeView('counterfactual_tree');
              }}
              className="px-3 py-1 rounded-lg bg-indigo-950/80 border border-indigo-700 text-[11px] text-indigo-300 hover:bg-indigo-900 flex items-center gap-1 transition-all cursor-pointer"
            >
              <span>Tree View</span>
              <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>

          {/* Interactive Branch Selector List */}
          <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
            {branches.map((b) => {
              const isSelected = b.branch_id === activeBranchId;
              const comparison = branchComparisons[b.branch_id];
              return (
                <div
                  key={b.branch_id}
                  onClick={() => {
                    cosmicAudio.playClick();
                    onSelectBranch(b.branch_id);
                  }}
                  className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                    isSelected
                      ? 'border-indigo-400 bg-indigo-950/50 shadow-lg shadow-indigo-950/50 ring-1 ring-indigo-400/40'
                      : 'border-slate-800 hover:border-slate-700 bg-slate-950/60'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-100">{b.name}</span>
                      <span className="text-[9px] px-2 py-0.2 rounded-full bg-indigo-950 border border-indigo-700 text-indigo-300 uppercase font-bold">
                        {b.status}
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-400">
                      Dominant: <span className="text-slate-300 font-semibold">{b.dominant_phase}</span>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-xs font-bold text-sky-400">T+{b.current_timestep}</div>
                    {comparison && (
                      <span className="text-[10px] text-amber-400 font-bold block mt-0.5">
                        {comparison.overall_convergence_score.toFixed(1)}% Match
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Multiverse Summary Footer */}
          <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800/80 flex items-center justify-between text-xs font-mono">
            <div>
              <span className="text-slate-500 block text-[10px] uppercase font-bold">CURRENT BIFURCATION TRIGGER</span>
              <span className="font-bold text-indigo-300 text-[11px]">{activeBranch.divergence_trigger}</span>
            </div>
            <div className="text-right">
              <span className="text-slate-500 block text-[10px] uppercase font-bold">STABILITY</span>
              <span className="font-black text-emerald-400 text-sm">{(activeBranch.stability_score * 100).toFixed(1)}%</span>
            </div>
          </div>
        </div>

        {/* Quadrant 3: Freedom Attractor Space (Left 6 Cols) */}
        <div className="lg:col-span-6 p-5 rounded-2xl bg-slate-900/90 border border-cyan-900/30 flex flex-col justify-between shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-cyan-400" />
              <h2 className="text-xs font-black text-slate-100 uppercase tracking-wider">
                FREEDOM STATE-SPACE PHASE PORTRAIT
              </h2>
            </div>
            <button
              onClick={() => {
                cosmicAudio.playClick();
                onChangeView('state_space');
              }}
              className="px-3 py-1 rounded-lg bg-cyan-950/80 border border-cyan-700 text-[11px] text-cyan-300 hover:bg-cyan-900 flex items-center gap-1 transition-all cursor-pointer"
            >
              <span>Full Manifold</span>
              <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
            {/* Live Attractor Canvas */}
            <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 flex flex-col items-center justify-center relative shadow-inner">
              <canvas ref={attractorCanvasRef} width={200} height={150} className="w-full h-36" />
              <div className="text-[9px] text-slate-400 text-center mt-1 font-mono">
                PHASE TRAJECTORY: <span className="text-cyan-400 font-bold">FREEDOM</span> vs <span className="text-pink-400 font-bold">ENTROPY</span>
              </div>
            </div>

            {/* Freedom Metrics Bars */}
            <div className="space-y-2 text-xs">
              <div className="space-y-1">
                <div className="flex justify-between text-slate-400 text-[11px]">
                  <span>Trajectory Diversity</span>
                  <span className="font-bold text-cyan-400">
                    {snapshot.freedom_metrics.trajectory_diversity.toFixed(2)}
                  </span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                  <div
                    className="bg-cyan-400 h-full rounded-full transition-all"
                    style={{ width: `${Math.min(100, snapshot.freedom_metrics.trajectory_diversity * 100)}%` }}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-slate-400 text-[11px]">
                  <span>Escape Capability</span>
                  <span className="font-bold text-emerald-400">
                    {snapshot.freedom_metrics.escape_capability.toFixed(2)}
                  </span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                  <div
                    className="bg-emerald-400 h-full rounded-full transition-all"
                    style={{ width: `${Math.min(100, snapshot.freedom_metrics.escape_capability * 100)}%` }}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-slate-400 text-[11px]">
                  <span>Persistence Stability</span>
                  <span className="font-bold text-purple-400">
                    {snapshot.freedom_metrics.persistence_stability.toFixed(2)}
                  </span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                  <div
                    className="bg-purple-400 h-full rounded-full transition-all"
                    style={{ width: `${Math.min(100, snapshot.freedom_metrics.persistence_stability * 100)}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Perturbation Forcing Slider & Energy Injection Pulse */}
          <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800/90 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <span className="text-slate-400 whitespace-nowrap text-[11px] font-bold uppercase">COSMIC FORCING:</span>
              <span className="font-black text-cyan-400">{cosmicForcing.toFixed(1)}x</span>
            </div>
            <div className="flex-1 min-w-[140px]">
              <input
                type="range"
                min="0.2"
                max="2.5"
                step="0.1"
                value={cosmicForcing}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  setCosmicForcing(val);
                  cosmicAudio.playClick();
                }}
                className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-slate-800 rounded"
              />
            </div>
            <button
              onClick={handleInjectEnergyPulse}
              className="px-2.5 py-1 rounded-lg bg-cyan-950 border border-cyan-700/60 text-cyan-300 hover:bg-cyan-900 text-[10px] font-bold flex items-center gap-1 active:scale-95 transition-all cursor-pointer"
              title="Inject Quantum Spark Energy"
            >
              <Zap className="w-3 h-3 text-cyan-400" />
              <span>PULSE</span>
            </button>
          </div>
        </div>

        {/* Quadrant 4: Autonomous Governor & Spark Lifecycle (Right 6 Cols) */}
        <div className="lg:col-span-6 p-5 rounded-2xl bg-slate-900/90 border border-emerald-900/30 flex flex-col justify-between shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
            <div className="flex items-center gap-2">
              <Terminal className="w-4 h-4 text-emerald-400" />
              <h2 className="text-xs font-black text-slate-100 uppercase tracking-wider">
                AUTONOMOUS GOVERNOR &amp; SPARK ROSTER
              </h2>
            </div>
            <button
              onClick={() => {
                cosmicAudio.playClick();
                setIsEntityDrawerOpen(!isEntityDrawerOpen);
              }}
              className="px-3 py-1 rounded-lg bg-emerald-950/80 border border-emerald-700 text-[11px] text-emerald-300 hover:bg-emerald-900 flex items-center gap-1 transition-all cursor-pointer font-bold"
            >
              <Eye className="w-3 h-3" />
              <span>{isEntityDrawerOpen ? 'Hide Roster' : 'Inspect Roster'}</span>
            </button>
          </div>

          {/* Interactive Spark Filter Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto text-[10px]">
            <button
              onClick={() => {
                cosmicAudio.playClick();
                setSelectedSparkFilter('all');
              }}
              className={`px-2.5 py-1 rounded-lg font-bold transition-all uppercase ${
                selectedSparkFilter === 'all'
                  ? 'bg-slate-200 text-slate-950 shadow-sm'
                  : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              All ({snapshot.entities.length})
            </button>
            <button
              onClick={() => {
                cosmicAudio.playClick();
                setSelectedSparkFilter('persist');
              }}
              className={`px-2.5 py-1 rounded-lg font-bold transition-all uppercase ${
                selectedSparkFilter === 'persist'
                  ? 'bg-emerald-500 text-slate-950 shadow-sm'
                  : 'bg-emerald-950/60 text-emerald-400 hover:bg-emerald-900 border border-emerald-900/60'
              }`}
            >
              Persist ({lifecycleCounts.persist})
            </button>
            <button
              onClick={() => {
                cosmicAudio.playClick();
                setSelectedSparkFilter('spark');
              }}
              className={`px-2.5 py-1 rounded-lg font-bold transition-all uppercase ${
                selectedSparkFilter === 'spark'
                  ? 'bg-cyan-500 text-slate-950 shadow-sm'
                  : 'bg-cyan-950/60 text-cyan-400 hover:bg-cyan-900 border border-cyan-900/60'
              }`}
            >
              Spark ({lifecycleCounts.spark})
            </button>
            <button
              onClick={() => {
                cosmicAudio.playClick();
                setSelectedSparkFilter('re_spark');
              }}
              className={`px-2.5 py-1 rounded-lg font-bold transition-all uppercase ${
                selectedSparkFilter === 're_spark'
                  ? 'bg-purple-500 text-slate-950 shadow-sm'
                  : 'bg-purple-950/60 text-purple-400 hover:bg-purple-900 border border-purple-900/60'
              }`}
            >
              Re-Spark ({lifecycleCounts.re_spark})
            </button>
          </div>

          {/* Interactive Spark Entity Drawer / Roster */}
          {isEntityDrawerOpen ? (
            <div className="max-h-40 overflow-y-auto space-y-1.5 p-2 bg-slate-950 rounded-xl border border-slate-800 text-xs font-mono">
              {filteredEntities.map((entity) => (
                <div
                  key={entity.entity_id}
                  onClick={() => {
                    cosmicAudio.playClick();
                    setSelectedEntity(entity);
                  }}
                  className={`p-2 rounded-lg flex items-center justify-between cursor-pointer transition-all ${
                    selectedEntity?.entity_id === entity.entity_id
                      ? 'bg-slate-800 text-cyan-300 border border-cyan-500/50 shadow-sm'
                      : 'hover:bg-slate-900 text-slate-300'
                  }`}
                >
                  <span className="font-bold text-[11px]">{entity.entity_id}</span>
                  <span className="text-[10px] text-slate-400">
                    Pos: ({entity.current_position.x.toFixed(1)}, {entity.current_position.y.toFixed(1)}) · E: {entity.energy.toFixed(1)}
                  </span>
                  <span
                    className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase ${
                      entity.lifecycle === 'persist'
                        ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                        : entity.lifecycle === 'spark'
                        ? 'bg-cyan-950 text-cyan-400 border border-cyan-800'
                        : 'bg-purple-950 text-purple-400 border border-purple-800'
                    }`}
                  >
                    {entity.lifecycle}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            /* Spark Lifecycle Breakdown Bar */
            <div className="space-y-2">
              <div className="flex h-3 rounded-lg overflow-hidden bg-slate-950 border border-slate-800 cursor-pointer">
                <div
                  onClick={() => {
                    cosmicAudio.playClick();
                    setSelectedSparkFilter('persist');
                  }}
                  className="bg-emerald-500 h-full hover:brightness-110 transition-all"
                  style={{ width: `${(lifecycleCounts.persist / snapshot.entities.length) * 100}%` }}
                  title={`Persist: ${lifecycleCounts.persist}`}
                />
                <div
                  onClick={() => {
                    cosmicAudio.playClick();
                    setSelectedSparkFilter('spark');
                  }}
                  className="bg-cyan-500 h-full hover:brightness-110 transition-all"
                  style={{ width: `${(lifecycleCounts.spark / snapshot.entities.length) * 100}%` }}
                  title={`Spark: ${lifecycleCounts.spark}`}
                />
                <div
                  onClick={() => {
                    cosmicAudio.playClick();
                    setSelectedSparkFilter('re_spark');
                  }}
                  className="bg-purple-500 h-full hover:brightness-110 transition-all"
                  style={{ width: `${(lifecycleCounts.re_spark / snapshot.entities.length) * 100}%` }}
                  title={`Re-Spark: ${lifecycleCounts.re_spark}`}
                />
              </div>

              {/* Latest Simulation Event Stream */}
              <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800/80 text-[11px] space-y-1">
                <div className="text-slate-500 text-[10px] uppercase font-bold tracking-wider">
                  LATEST SIMULATION TRANSITION
                </div>
                {snapshot.events.length > 0 ? (
                  <div className="flex items-center justify-between text-slate-300">
                    <span className="text-cyan-400 font-bold truncate max-w-[200px]">
                      {snapshot.events[snapshot.events.length - 1].transition_trigger}
                    </span>
                    <span className="text-slate-500 font-mono">
                      ΔE: {snapshot.events[snapshot.events.length - 1].energy_or_state_delta.toFixed(2)}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 text-[10px] uppercase font-bold border border-slate-700">
                      {snapshot.events[snapshot.events.length - 1].persistence_result}
                    </span>
                  </div>
                ) : (
                  <div className="text-slate-500">Genesis conditions established. No transitions registered.</div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Interactive Historical Timeline Scrubber Strip */}
      {onScrubTimestep && (
        <div className="p-4 rounded-2xl bg-slate-900/90 border border-sky-900/30 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs shadow-xl">
          <div className="flex items-center gap-2 whitespace-nowrap">
            <Sliders className="w-4 h-4 text-sky-400" />
            <span className="text-slate-300 font-bold uppercase text-[11px] tracking-wider">TIMELINE SCRUBBER:</span>
          </div>

          <div className="w-full flex items-center gap-3">
            <span className="text-[10px] text-slate-500 font-mono font-bold">T+0</span>
            <input
              type="range"
              min="0"
              max={maxTimestep}
              value={currentTimestep}
              onChange={(e) => {
                const step = parseInt(e.target.value, 10);
                onScrubTimestep(step);
                cosmicAudio.playStepChime(360 + step * 12);
              }}
              className="w-full accent-sky-400 cursor-pointer h-2 bg-slate-800 rounded-lg"
            />
            <span className="text-[11px] text-sky-400 font-black font-mono">T+{maxTimestep}</span>
          </div>
        </div>
      )}

      {/* Commander Action Quick-Triggers Bar */}
      <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <Cpu className="w-4 h-4 text-sky-400" />
          <span className="text-slate-400 font-bold uppercase text-[11px] tracking-wider">
            PRIMARY ENGINE SHORTCUTS:
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => {
              cosmicAudio.playClick();
              onOpenReverseInference();
            }}
            className="px-3.5 py-1.5 rounded-xl bg-sky-950/80 hover:bg-sky-900 border border-sky-600/70 text-sky-300 font-bold flex items-center gap-1.5 transition-all shadow-sm active:scale-95 cursor-pointer hover:shadow-[0_0_12px_rgba(56,189,248,0.3)]"
          >
            <Sparkles className="w-3.5 h-3.5 text-sky-400" />
            <span>BLIND SCIENTIST</span>
          </button>

          <button
            onClick={() => {
              cosmicAudio.playClick();
              onOpenComparator();
            }}
            className="px-3.5 py-1.5 rounded-xl bg-amber-950/80 hover:bg-amber-900 border border-amber-600/70 text-amber-300 font-bold flex items-center gap-1.5 transition-all shadow-sm active:scale-95 cursor-pointer hover:shadow-[0_0_12px_rgba(245,158,11,0.35)]"
          >
            <Lock className="w-3.5 h-3.5 text-amber-400" />
            <span>OPEN ENVELOPE</span>
          </button>

          <button
            onClick={() => {
              cosmicAudio.playClick();
              onOpenMythEngine();
            }}
            className="px-3.5 py-1.5 rounded-xl bg-purple-950/80 hover:bg-purple-900 border border-purple-600/70 text-purple-300 font-bold flex items-center gap-1.5 transition-all shadow-sm active:scale-95 cursor-pointer hover:shadow-[0_0_12px_rgba(168,85,247,0.35)]"
          >
            <Scroll className="w-3.5 h-3.5 text-purple-400" />
            <span>MYTH ENGINE</span>
          </button>

          <button
            onClick={() => {
              cosmicAudio.playClick();
              onOpenAssetLibrary();
            }}
            className="px-3.5 py-1.5 rounded-xl bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-600/70 text-cyan-300 font-bold flex items-center gap-1.5 transition-all shadow-sm active:scale-95 cursor-pointer hover:shadow-[0_0_12px_rgba(6,182,212,0.35)]"
          >
            <Layers className="w-3.5 h-3.5 text-cyan-400" />
            <span>ASSET LIBRARY</span>
          </button>
        </div>
      </div>
    </div>
  );
};
