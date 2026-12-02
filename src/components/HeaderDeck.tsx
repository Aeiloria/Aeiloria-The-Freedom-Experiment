import React from 'react';

export type ActiveView = 'planet_3d' | 'spatial_field' | 'state_space' | 'counterfactual_tree' | 'governor_log' | 'provenance';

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
  hasGeminiKey: boolean;
  authSlot?: React.ReactNode;
}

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
  hasGeminiKey,
  authSlot,
}) => {
  return (
    <header className="w-full bg-white border-b border-slate-200 text-slate-800 font-mono">
      {/* Top Console Bar */}
      <div className="px-5 py-3 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        {/* Brand & Provenance Indicator */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded bg-sky-50 border border-sky-300 flex items-center justify-center text-sky-700 font-bold text-sm">
            Δ
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-bold text-slate-900 tracking-wider uppercase">
                AEILORIA: THE FREEDOM EXPERIMENT
              </h1>
              <span className="text-slate-300">·</span>
              <span className="text-[10px] text-sky-700 font-semibold">GEN 0.9.4 CONDUCTOR</span>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mt-0.5 tabular-nums">
              <span>
                Branch: <strong className="text-slate-800 font-medium">{activeBranchName}</strong>
              </span>
              <span aria-hidden="true" className="text-slate-300">/</span>
              <span>
                Timestep: <strong className="text-sky-700 font-semibold">{currentTimestep}</strong>
              </span>
              <span aria-hidden="true" className="text-slate-300">/</span>
              <span className={`text-[11px] font-medium ${hasGeminiKey ? 'text-emerald-700' : 'text-sky-700'}`}>
                {hasGeminiKey ? '● Gemini AI Active' : '● Deterministic Core Active'}
              </span>
            </div>
          </div>
        </div>

        {/* Primary Simulation Controls */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <button
            onClick={() => onStepForward(1)}
            disabled={isPlaying}
            className="px-3 py-1.5 rounded bg-white hover:bg-slate-50 disabled:opacity-40 text-slate-700 border border-slate-300 transition-colors cursor-pointer"
          >
            STEP +1
          </button>
          <button
            onClick={() => onStepForward(10)}
            disabled={isPlaying}
            className="px-3 py-1.5 rounded bg-white hover:bg-slate-50 disabled:opacity-40 text-slate-700 border border-slate-300 transition-colors cursor-pointer"
          >
            STEP +10
          </button>
          <button
            onClick={onTogglePlay}
            className={`px-3.5 py-1.5 rounded font-semibold transition-colors cursor-pointer ${
              isPlaying
                ? 'bg-rose-600 hover:bg-rose-700 text-white'
                : 'bg-sky-600 hover:bg-sky-700 text-white'
            }`}
          >
            {isPlaying ? 'PAUSE' : 'PLAY SIMULATION'}
          </button>

          <button
            onClick={onForkBranch}
            className="px-3 py-1.5 rounded bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 font-medium transition-colors cursor-pointer"
          >
            FORK BRANCH
          </button>

          <button
            onClick={onReset}
            className="px-2.5 py-1.5 rounded bg-white hover:bg-slate-50 text-slate-500 border border-slate-200 transition-colors cursor-pointer"
          >
            RESET
          </button>

          <div className="h-5 w-px bg-slate-200 mx-1 hidden sm:block" />

          {/* AI Orchestrator Action Triggers */}
          <button
            onClick={onOpenReverseInference}
            className="px-3 py-1.5 rounded bg-white hover:bg-sky-50 text-sky-700 border border-slate-300 hover:border-sky-400 transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <span>BLIND SCIENTIST</span>
          </button>

          <button
            onClick={onOpenComparator}
            className="px-3 py-1.5 rounded bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 transition-colors flex items-center gap-1.5 font-bold cursor-pointer"
          >
            <span>OPEN ENVELOPE</span>
          </button>

          <button
            onClick={onOpenMythEngine}
            className="px-3 py-1.5 rounded bg-purple-50 hover:bg-purple-100 text-purple-800 border border-purple-200 transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <span>MYTH ENGINE</span>
          </button>

          {authSlot && (
            <>
              <div className="h-5 w-px bg-slate-800 mx-1 hidden sm:block" />
              {authSlot}
            </>
          )}
        </div>
      </div>

      {/* View Switcher Navigation Tabs */}
      <div className="px-5 py-2 border-t border-slate-200 flex items-center gap-1 overflow-x-auto text-xs bg-slate-50">
        <span className="text-[11px] text-slate-500 mr-2 uppercase tracking-wider">VIEWPORT:</span>

        {[
          { id: 'planet_3d', label: '3D Planet & Blender Sim Zone' },
          { id: 'spatial_field', label: 'Grasshopper Spatial Vectors' },
          { id: 'state_space', label: 'Freedom Phase Space' },
          { id: 'counterfactual_tree', label: 'Counterfactual Multiverse Tree' },
          { id: 'governor_log', label: 'Governor Event Monitor' },
          { id: 'provenance', label: 'Provenance & Ancestry Graph' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => onChangeView(tab.id as ActiveView)}
            className={`px-3 py-1 rounded text-xs transition-colors whitespace-nowrap cursor-pointer ${
              activeView === tab.id
                ? 'bg-white text-sky-700 font-semibold border border-slate-300 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 border border-transparent'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </header>
  );
};
