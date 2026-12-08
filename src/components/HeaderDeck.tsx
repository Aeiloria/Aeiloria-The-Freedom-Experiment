import React, { useState } from 'react';
import {
  Play,
  Pause,
  SkipForward,
  FastForward,
  GitFork,
  RotateCcw,
  Sparkles,
  Lock,
  Scroll,
  Globe,
  Radio,
  Activity,
  GitBranch,
  Terminal,
  FileSearch,
  Cpu,
  Layers,
  LayoutDashboard,
  Volume2,
  VolumeX,
  Gauge,
  Sparkle
} from 'lucide-react';
import { cosmicAudio } from '../utils/audio.ts';

export type ActiveView = 'dashboard' | 'planet_3d' | 'spatial_field' | 'state_space' | 'counterfactual_tree' | 'governor_log' | 'provenance';

interface HeaderDeckProps {
  currentTimestep: number;
  activeBranchName: string;
  activeView: ActiveView;
  onChangeView: (view: ActiveView) => void;
  onStepForward: (steps: number) => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onReset: () => void;
  onForkBranch: () => void;
  onOpenReverseInference: () => void;
  onOpenComparator: () => void;
  onOpenMythEngine: () => void;
  onOpenAssetLibrary: () => void;
  hasGeminiKey: boolean;
  authSlot?: React.ReactNode;
}

const VIEW_TABS: { id: ActiveView; label: string; icon: React.ElementType; keyHint: string }[] = [
  { id: 'dashboard', label: 'Mission Control', icon: LayoutDashboard, keyHint: '1' },
  { id: 'planet_3d', label: '3D Planet & Sim Zone', icon: Globe, keyHint: '2' },
  { id: 'spatial_field', label: 'Grasshopper Spatial Vectors', icon: Radio, keyHint: '3' },
  { id: 'state_space', label: 'Freedom Phase Space', icon: Activity, keyHint: '4' },
  { id: 'counterfactual_tree', label: 'Counterfactual Multiverse', icon: GitBranch, keyHint: '5' },
  { id: 'governor_log', label: 'Governor Monitor', icon: Terminal, keyHint: '6' },
  { id: 'provenance', label: 'Provenance & Lineage', icon: FileSearch, keyHint: '7' },
];

export const HeaderDeck: React.FC<HeaderDeckProps> = ({
  currentTimestep,
  activeBranchName,
  activeView,
  onChangeView,
  onStepForward,
  isPlaying,
  onTogglePlay,
  onReset,
  onForkBranch,
  onOpenReverseInference,
  onOpenComparator,
  onOpenMythEngine,
  onOpenAssetLibrary,
  hasGeminiKey,
  authSlot,
}) => {
  const [isMuted, setIsMuted] = useState<boolean>(cosmicAudio.isMuted);

  const handleAudioToggle = () => {
    const muted = cosmicAudio.toggleMute();
    setIsMuted(muted);
  };

  const handleStep = (steps: number) => {
    cosmicAudio.playStepChime(steps === 1 ? 480 : 640);
    onStepForward(steps);
  };

  const handleTogglePlay = () => {
    cosmicAudio.playClick();
    onTogglePlay();
  };

  const handleFork = () => {
    cosmicAudio.playBifurcationSweep();
    onForkBranch();
  };

  const handleReset = () => {
    cosmicAudio.playAlertChime();
    onReset();
  };

  const handleTabChange = (view: ActiveView) => {
    cosmicAudio.playClick();
    onChangeView(view);
  };

  return (
    <header className="w-full bg-slate-950/95 backdrop-blur-2xl border-b border-sky-900/30 text-slate-200 font-mono select-none sticky top-0 z-30 shadow-2xl relative">
      {/* Top Holographic Ambient Edge */}
      <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-sky-500/50 to-transparent" />

      {/* Top Console Bar */}
      <div className="px-4 lg:px-6 py-2.5 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-3">
        {/* Brand & Provenance Indicator */}
        <div className="flex items-center gap-3.5">
          <div className="relative group cursor-pointer" onClick={() => handleTabChange('dashboard')}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-400/20 via-sky-600/30 to-indigo-950 border border-sky-400/60 flex items-center justify-center text-sky-300 font-black text-lg shadow-lg shadow-sky-950/60 group-hover:border-sky-300 group-hover:scale-105 transition-all duration-300">
              Δ
            </div>
            <div className="absolute -inset-1 bg-sky-500/25 rounded-xl blur-sm -z-10 group-hover:opacity-100 opacity-60 transition duration-300 animate-pulse-glow" />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-black text-slate-100 tracking-wider uppercase flex items-center gap-1.5">
                <span className="bg-gradient-to-r from-sky-200 via-sky-300 to-indigo-300 bg-clip-text text-transparent">AEILORIA</span>
                <span className="text-slate-600 font-light">/</span>
                <span className="text-sky-400 font-semibold text-xs tracking-widest">THE FREEDOM EXPERIMENT</span>
              </h1>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-sky-950/90 border border-sky-500/40 text-sky-300 font-bold uppercase tracking-wider shadow-[0_0_8px_rgba(56,189,248,0.2)]">
                ORCHESTRATOR 2.0
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 mt-0.5">
              <span className="flex items-center gap-1">
                <span className="text-slate-500 text-[10px] uppercase tracking-wider">WORLDLINE:</span>
                <strong className="text-sky-200 font-medium px-2 py-0.5 rounded-md bg-slate-900/90 border border-sky-900/40 text-[11px] truncate max-w-[200px] shadow-inner">
                  {activeBranchName}
                </strong>
              </span>

              <span aria-hidden="true" className="text-slate-700">|</span>

              <span className="flex items-center gap-1">
                <span className="text-slate-500 text-[10px] uppercase tracking-wider">TIMESTEP:</span>
                <strong className="text-sky-400 font-black text-[12px] bg-slate-900/90 px-2 py-0.5 rounded-md border border-sky-500/30 shadow-[0_0_8px_rgba(56,189,248,0.25)]">
                  T={currentTimestep}
                </strong>
              </span>

              <span aria-hidden="true" className="text-slate-700">|</span>

              {/* AI Engine Status Pill */}
              <span className="flex items-center gap-1.5 text-[11px] px-2 py-0.5 rounded-md bg-slate-900/90 border border-slate-800">
                <span className={`w-2 h-2 rounded-full ring-2 ring-slate-900 ${hasGeminiKey ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)] animate-pulse' : 'bg-sky-400 shadow-[0_0_6px_rgba(56,189,248,0.8)]'}`} />
                <span className="text-slate-300 font-medium hidden sm:inline text-[10px] uppercase tracking-wider">
                  {hasGeminiKey ? 'Gemini 3.8 Flash Neural Active' : 'Deterministic Core Active'}
                </span>
              </span>
            </div>
          </div>
        </div>

        {/* Primary Simulation Controls */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {/* Step buttons */}
          <div className="flex items-center bg-slate-900/90 rounded-lg p-0.5 border border-slate-800/90 shadow-inner">
            <button
              onClick={() => handleStep(1)}
              disabled={isPlaying}
              className="px-2.5 py-1.5 rounded-md hover:bg-slate-800 disabled:opacity-30 text-slate-300 transition-all flex items-center gap-1 text-[11px] font-bold active:scale-95 hover:text-sky-400"
              title="Advance 1 Timestep (Step +1)"
            >
              <SkipForward className="w-3.5 h-3.5 text-sky-400" />
              <span>+1</span>
            </button>
            <button
              onClick={() => handleStep(10)}
              disabled={isPlaying}
              className="px-2.5 py-1.5 rounded-md hover:bg-slate-800 disabled:opacity-30 text-slate-300 transition-all flex items-center gap-1 text-[11px] font-bold active:scale-95 hover:text-sky-400"
              title="Advance 10 Timesteps (Step +10)"
            >
              <FastForward className="w-3.5 h-3.5 text-sky-400" />
              <span>+10</span>
            </button>
            <button
              onClick={() => handleStep(50)}
              disabled={isPlaying}
              className="px-2.5 py-1.5 rounded-md hover:bg-slate-800 disabled:opacity-30 text-slate-300 transition-all flex items-center gap-1 text-[11px] font-bold active:scale-95 hover:text-sky-400 hidden xl:flex"
              title="Advance 50 Timesteps (Step +50)"
            >
              <FastForward className="w-3.5 h-3.5 text-indigo-400" />
              <span>+50</span>
            </button>
          </div>

          {/* Main Play / Pause Button with Glow Ring */}
          <button
            onClick={handleTogglePlay}
            className={`px-4 py-1.5 rounded-lg font-black text-xs transition-all flex items-center gap-1.5 shadow-lg active:scale-95 cursor-pointer relative ${
              isPlaying
                ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-950/60 ring-2 ring-rose-500/50'
                : 'bg-gradient-to-r from-sky-400 to-sky-500 hover:from-sky-300 hover:to-sky-400 text-slate-950 shadow-sky-950/60 ring-2 ring-sky-400/40'
            }`}
          >
            {isPlaying ? (
              <>
                <Pause className="w-3.5 h-3.5 fill-current" />
                <span>PAUSE</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>RUN SIM</span>
              </>
            )}
          </button>

          {/* Fork Branch */}
          <button
            onClick={handleFork}
            className="px-3 py-1.5 rounded-lg bg-indigo-950/80 hover:bg-indigo-900 text-indigo-200 border border-indigo-600/60 transition-all flex items-center gap-1.5 active:scale-95 text-xs font-bold hover:shadow-[0_0_12px_rgba(99,102,241,0.4)]"
            title="Fork Counterfactual Alternative Reality"
          >
            <GitFork className="w-3.5 h-3.5 text-indigo-400" />
            <span>FORK</span>
          </button>

          {/* Reset */}
          <button
            onClick={handleReset}
            className="p-1.5 rounded-lg bg-slate-900/90 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800 transition-all flex items-center justify-center active:scale-95 text-xs"
            title="Reset to Genesis Step 0"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          {/* Audio Synthesizer Mute Toggle */}
          <button
            onClick={handleAudioToggle}
            className={`p-1.5 rounded-lg border transition-all flex items-center justify-center active:scale-95 text-xs ${
              isMuted
                ? 'bg-slate-900/80 border-slate-800 text-slate-500 hover:text-slate-300'
                : 'bg-sky-950/70 border-sky-600/60 text-sky-400 shadow-[0_0_10px_rgba(56,189,248,0.3)]'
            }`}
            title={isMuted ? 'Cosmic Audio: Muted (Click to Unmute)' : 'Cosmic Audio: Active (Click to Mute)'}
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <div className="h-5 w-px bg-slate-800 mx-1 hidden sm:block" />

          {/* AI Orchestrator Action Badges */}
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => {
                cosmicAudio.playClick();
                onOpenReverseInference();
              }}
              className="px-3 py-1.5 rounded-lg bg-slate-900/90 hover:bg-slate-800 text-sky-300 border border-sky-800/60 hover:border-sky-400 transition-all flex items-center gap-1.5 text-xs font-semibold shadow-sm active:scale-95 group hover:shadow-[0_0_12px_rgba(56,189,248,0.3)]"
            >
              <Sparkles className="w-3.5 h-3.5 text-sky-400 group-hover:scale-110 transition-transform" />
              <span>BLIND SCIENTIST</span>
            </button>

            <button
              onClick={() => {
                cosmicAudio.playClick();
                onOpenComparator();
              }}
              className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-amber-950/90 via-amber-900/80 to-amber-950/90 hover:from-amber-900 hover:to-amber-800 text-amber-200 border border-amber-500/80 transition-all flex items-center gap-1.5 font-black text-xs shadow-md shadow-amber-950/40 active:scale-95 group hover:shadow-[0_0_16px_rgba(245,158,11,0.45)]"
            >
              <Lock className="w-3.5 h-3.5 text-amber-400 group-hover:rotate-12 transition-transform" />
              <span>OPEN ENVELOPE</span>
            </button>

            <button
              onClick={() => {
                cosmicAudio.playClick();
                onOpenMythEngine();
              }}
              className="px-3 py-1.5 rounded-lg bg-purple-950/80 hover:bg-purple-900 text-purple-200 border border-purple-600/60 transition-all flex items-center gap-1.5 text-xs font-semibold active:scale-95 group hover:shadow-[0_0_12px_rgba(168,85,247,0.35)]"
            >
              <Scroll className="w-3.5 h-3.5 text-purple-400 group-hover:-translate-y-0.5 transition-transform" />
              <span className="hidden sm:inline">MYTH ENGINE</span>
            </button>

            <button
              onClick={() => {
                cosmicAudio.playClick();
                onOpenAssetLibrary();
              }}
              className="px-3 py-1.5 rounded-lg bg-cyan-950/80 hover:bg-cyan-900 text-cyan-200 border border-cyan-500/60 transition-all flex items-center gap-1.5 text-xs font-semibold active:scale-95 group shadow-sm shadow-cyan-950/50 hover:shadow-[0_0_12px_rgba(6,182,212,0.35)]"
              title="Open Asset Library"
            >
              <Layers className="w-3.5 h-3.5 text-cyan-400 group-hover:scale-110 transition-transform" />
              <span>ASSETS</span>
            </button>

            {authSlot}
          </div>
        </div>
      </div>

      {/* View Switcher Navigation Tabs with Active Glow Pill */}
      <div className="px-4 lg:px-6 py-1.5 border-t border-sky-900/20 flex items-center gap-1.5 overflow-x-auto text-xs bg-slate-950/80 backdrop-blur-md">
        <span className="text-[10px] text-sky-500/70 mr-1.5 uppercase tracking-widest font-black flex items-center gap-1">
          <Gauge className="w-3 h-3 text-sky-400" />
          <span>VIEWPORT:</span>
        </span>

        {VIEW_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeView === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs transition-all whitespace-nowrap flex items-center gap-2 relative ${
                isActive
                  ? 'bg-slate-900/90 text-sky-300 font-bold shadow-inner border border-sky-400/60 ring-1 ring-sky-400/30 shadow-[0_0_12px_rgba(56,189,248,0.2)]'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/60 border border-transparent'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-sky-400 animate-pulse' : 'text-slate-500'}`} />
              <span>{tab.label}</span>
              <span className={`text-[9px] px-1 rounded ${isActive ? 'bg-sky-950 text-sky-400 border border-sky-800' : 'text-slate-600'}`}>
                {tab.keyHint}
              </span>
            </button>
          );
        })}
      </div>
    </header>
  );
};
