import React, { useState, useMemo } from 'react';
import { MinimumEventRecord, FreedomStateMetrics } from '../types/simulation.ts';
import {
  Terminal,
  ShieldCheck,
  Filter,
  Cpu,
  ArrowRight,
  Activity,
  Search,
  Copy,
  Check,
  Download,
  Trash2,
  SlidersHorizontal
} from 'lucide-react';
import { cosmicAudio } from '../utils/audio.ts';

interface GovernorTerminalProps {
  events: MinimumEventRecord[];
  freedom: FreedomStateMetrics;
  onVerifyTransitionsViaAI: () => Promise<void>;
  isVerifying: boolean;
}

export const GovernorTerminal: React.FC<GovernorTerminalProps> = ({
  events,
  freedom,
  onVerifyTransitionsViaAI,
  isVerifying,
}) => {
  const [filterType, setFilterType] = useState<'all' | 'persisted' | 'bifurcated' | 'decayed'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isCopied, setIsCopied] = useState<boolean>(false);

  const filteredEvents = useMemo(() => {
    return events.filter((ev) => {
      if (filterType !== 'all' && ev.persistence_result !== filterType) return false;
      if (!searchQuery) return true;
      const q = searchQuery.toLowerCase();
      return (
        ev.event_id.toLowerCase().includes(q) ||
        ev.entity_ids.some((id) => id.toLowerCase().includes(q)) ||
        ev.transition_trigger.toLowerCase().includes(q) ||
        ev.state_before.toLowerCase().includes(q) ||
        ev.state_after.toLowerCase().includes(q)
      );
    });
  }, [events, filterType, searchQuery]);

  const handleCopyLogs = () => {
    cosmicAudio.playClick();
    const text = filteredEvents
      .map(
        (e) =>
          `[T=${e.timestep}] ${e.event_id} (${e.entity_ids.join(',')}): ${e.state_before} -> ${e.state_after} | Trigger: ${e.transition_trigger} | Result: ${e.persistence_result} | ΔE: ${e.energy_or_state_delta}`
      )
      .join('\n');
    navigator.clipboard.writeText(text);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleDownloadLogs = () => {
    cosmicAudio.playSuccessChime();
    const blob = new Blob([JSON.stringify(filteredEvents, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `governor-events-log-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleVerify = async () => {
    cosmicAudio.playStepChime(600);
    await onVerifyTransitionsViaAI();
  };

  return (
    <div className="w-full h-full bg-slate-950 rounded-2xl p-5 border border-emerald-900/40 font-mono flex flex-col overflow-hidden shadow-2xl select-none">
      {/* Header Deck */}
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 mb-4 pb-4 border-b border-slate-800/80">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-950/70 border border-emerald-500/50 flex items-center justify-center text-emerald-400 shadow-lg shadow-emerald-950/50">
            <Terminal className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h3 className="text-sm font-black text-slate-100 uppercase tracking-wider flex items-center gap-2">
              <span>BLIND SIMULATION GOVERNOR</span>
              <span className="text-slate-600">/</span>
              <span className="text-emerald-400 text-xs font-semibold">IMMUTABLE LOG &amp; RULE MONITOR</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Invariant enforcement: Pure state-space accessibility recording · Absolute zero teleological bias
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleCopyLogs}
            className="px-3 py-1.5 text-xs font-bold rounded-lg bg-slate-900/90 hover:bg-slate-800 text-slate-300 border border-slate-700/80 transition-all flex items-center gap-1.5 active:scale-95"
            title="Copy Filtered Logs"
          >
            {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{isCopied ? 'COPIED' : 'COPY LOG'}</span>
          </button>

          <button
            onClick={handleDownloadLogs}
            className="px-3 py-1.5 text-xs font-bold rounded-lg bg-slate-900/90 hover:bg-slate-800 text-slate-300 border border-slate-700/80 transition-all flex items-center gap-1.5 active:scale-95"
            title="Download JSON Log"
          >
            <Download className="w-3.5 h-3.5 text-sky-400" />
            <span>EXPORT JSON</span>
          </button>

          <button
            onClick={handleVerify}
            disabled={isVerifying}
            className="px-4 py-1.5 text-xs font-black rounded-lg bg-emerald-700 hover:bg-emerald-600 disabled:opacity-50 text-white transition-all flex items-center gap-2 shadow-lg shadow-emerald-950/50 active:scale-95 cursor-pointer ring-1 ring-emerald-400/40"
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>{isVerifying ? 'VERIFYING VIA GEMINI GOVERNOR...' : 'VERIFY STATE RULES (GEMINI)'}</span>
          </button>
        </div>
      </div>

      {/* Experimental Container Mandate Strip */}
      <div className="bg-slate-900/70 p-3.5 rounded-xl border border-slate-800/80 text-xs text-slate-400 mb-3.5 flex flex-wrap items-center justify-between gap-3 shadow-inner">
        <div className="flex items-center gap-3">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span className="text-slate-300 font-bold">RULE: X is reachable state-space, NOT a correct state</span>
          <span className="text-slate-700">|</span>
          <span className="px-2.5 py-0.5 rounded-full bg-emerald-950/80 border border-emerald-700/60 text-emerald-300 font-bold text-[10px]">
            STATE PURITY: UNBIASED
          </span>
        </div>
        <div className="text-slate-400 flex items-center gap-3 text-[11px] font-mono">
          <span>DOF RATIO: <strong className="text-sky-400 font-bold">{freedom.degree_of_freedom_ratio.toFixed(3)}</strong></span>
          <span className="text-slate-700">|</span>
          <span>CONSTRAINT: <strong className="text-slate-200 font-bold">{freedom.constraint_index.toFixed(3)}</strong></span>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3 text-xs">
        {/* Search Input */}
        <div className="relative flex-1 min-w-[200px] max-w-md">
          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search events by ID, entity, trigger, or state..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-900/80 border border-slate-800/90 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500/60 transition-colors"
          />
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5">
          <div className="flex items-center gap-1 text-slate-500 text-[11px] mr-1">
            <Filter className="w-3 h-3 text-slate-500" />
            <span>FILTER:</span>
          </div>
          {(['all', 'persisted', 'bifurcated', 'decayed'] as const).map((type) => (
            <button
              key={type}
              onClick={() => {
                cosmicAudio.playClick();
                setFilterType(type);
              }}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all uppercase ${
                filterType === type
                  ? 'bg-slate-800 text-emerald-400 border border-emerald-500/40 shadow-sm'
                  : 'bg-slate-950/80 text-slate-400 hover:text-slate-200 border border-slate-900'
              }`}
            >
              {type}
            </button>
          ))}
          <span className="ml-2 text-[11px] text-slate-500 font-mono">
            {filteredEvents.length} / {events.length}
          </span>
        </div>
      </div>

      {/* Events Log Stream */}
      <div className="flex-1 overflow-y-auto space-y-2 pr-1 min-h-0 font-mono">
        {filteredEvents.length > 0 ? (
          filteredEvents
            .slice()
            .reverse()
            .map((ev) => (
              <div
                key={ev.event_id}
                className="bg-slate-900/50 hover:bg-slate-900/90 p-3 rounded-xl border border-slate-800/80 text-xs transition-all space-y-1.5 shadow-sm group"
              >
                <div className="flex justify-between items-center text-[11px]">
                  <div className="flex items-center gap-2">
                    <span className="text-sky-400 font-bold">{ev.event_id}</span>
                    <span className="text-slate-600">·</span>
                    <span className="text-slate-300 font-medium">{ev.entity_ids[0]}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-slate-500 font-mono">T={ev.timestep}</span>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-bold border uppercase tracking-wide ${
                        ev.persistence_result === 'persisted'
                          ? 'text-emerald-300 bg-emerald-950/70 border-emerald-700/60'
                          : ev.persistence_result === 'bifurcated'
                          ? 'text-indigo-300 bg-indigo-950/70 border-indigo-700/60'
                          : 'text-amber-300 bg-amber-950/70 border-amber-700/60'
                      }`}
                    >
                      {ev.persistence_result}
                    </span>
                  </div>
                </div>

                <div className="text-slate-300 flex items-center gap-2">
                  <span className="text-slate-500 text-[11px]">Transition:</span>
                  <span className="text-slate-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-800 text-[11px]">
                    {ev.state_before}
                  </span>
                  <ArrowRight className="w-3 h-3 text-slate-600" />
                  <span className="text-emerald-300 font-bold bg-slate-950 px-2 py-0.5 rounded border border-slate-800 text-[11px]">
                    {ev.state_after}
                  </span>
                  <span className="text-slate-400 text-[10px] ml-auto">
                    Trigger: <strong className="text-slate-200">{ev.transition_trigger}</strong>
                  </span>
                </div>

                <div className="text-[10px] text-slate-500 flex justify-between pt-1.5 border-t border-slate-900">
                  <span>Δ Energy: <strong className="text-slate-300">{ev.energy_or_state_delta.toFixed(2)}</strong></span>
                  <span>Ambient Temp: <strong className="text-slate-300">{ev.external_conditions.ambient_temperature.toFixed(0)} K</strong></span>
                  <span>B-Flux: <strong className="text-slate-300">{ev.external_conditions.magnetic_flux.toFixed(2)} T</strong></span>
                  <span>Accessibility Δ: <strong className={ev.accessibility_change >= 0 ? 'text-emerald-400' : 'text-amber-400'}>{ev.accessibility_change > 0 ? `+${ev.accessibility_change}` : ev.accessibility_change}</strong></span>
                </div>
              </div>
            ))
        ) : (
          <div className="text-xs text-slate-500 p-8 text-center bg-slate-900/20 rounded-xl border border-slate-800/50">
            No events match the selected filter. Run or step the simulation forward to observe state transitions.
          </div>
        )}
      </div>
    </div>
  );
};
