import React, { useState, useMemo } from 'react';
import { MinimumEntityState, MinimumEventRecord } from '../types/simulation.ts';
import {
  FileSearch,
  Download,
  FileText,
  Database,
  GitCommit,
  Sparkles,
  Activity,
  Search,
  CheckCircle2,
  Share2,
  Compass,
  ArrowRight
} from 'lucide-react';
import { cosmicAudio } from '../utils/audio.ts';

interface ProvenanceExplorerProps {
  entities: MinimumEntityState[];
  events: MinimumEventRecord[];
  onExportProvenanceJSON: () => void;
  onExportMarkdownReport?: () => void;
}

export const ProvenanceExplorer: React.FC<ProvenanceExplorerProps> = ({
  entities,
  events,
  onExportProvenanceJSON,
  onExportMarkdownReport,
}) => {
  const [selectedEntityId, setSelectedEntityId] = useState<string>(entities[0]?.entity_id || '');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const filteredEntities = useMemo(() => {
    if (!searchQuery) return entities;
    const q = searchQuery.toLowerCase();
    return entities.filter(
      (e) =>
        e.entity_id.toLowerCase().includes(q) ||
        e.lifecycle.toLowerCase().includes(q) ||
        e.provenance_pointer.toLowerCase().includes(q) ||
        e.parent_ids.some((id: string) => id.toLowerCase().includes(q))
    );
  }, [entities, searchQuery]);

  const selectedEntity =
    entities.find((e) => e.entity_id === selectedEntityId) || filteredEntities[0] || entities[0];
  const relatedEvents = events.filter((ev) => ev.entity_ids.includes(selectedEntity?.entity_id || ''));

  const handleSelectEntity = (id: string) => {
    cosmicAudio.playClick();
    setSelectedEntityId(id);
  };

  const handleExportJSON = () => {
    cosmicAudio.playSuccessChime();
    onExportProvenanceJSON();
  };

  const handleExportMarkdown = () => {
    if (onExportMarkdownReport) {
      cosmicAudio.playSuccessChime();
      onExportMarkdownReport();
    }
  };

  return (
    <div className="w-full h-full bg-slate-950 rounded-2xl p-5 border border-sky-900/40 overflow-y-auto font-mono flex flex-col shadow-2xl select-none">
      {/* Header Deck */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-5 pb-4 border-b border-slate-800/80">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-sky-950/70 border border-sky-500/50 flex items-center justify-center text-sky-400 shadow-lg shadow-sky-950/50">
            <FileSearch className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h3 className="text-sm font-black text-slate-100 uppercase tracking-wider flex items-center gap-2">
              <span>PROVENANCE &amp; ANCESTRY GRAPH</span>
              <span className="text-slate-600">/</span>
              <span className="text-sky-400 text-xs font-semibold">CRYPTOGRAPHIC STATE LEDGER</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Unbroken cryptographic state lineage tracking every particle back to Genesis Spark Step 0
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {onExportMarkdownReport && (
            <button
              onClick={handleExportMarkdown}
              className="px-4 py-2 text-xs font-black rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white transition-all flex items-center gap-2 shadow-lg shadow-emerald-950/50 active:scale-95 cursor-pointer ring-1 ring-emerald-400/40"
            >
              <FileText className="w-4 h-4" />
              <span>EXPORT REPORT (.MD)</span>
            </button>
          )}
          <button
            onClick={handleExportJSON}
            className="px-4 py-2 text-xs font-bold rounded-xl bg-sky-600 hover:bg-sky-500 text-white transition-all flex items-center gap-2 shadow-lg shadow-sky-950/50 active:scale-95 cursor-pointer ring-1 ring-sky-400/40"
          >
            <Download className="w-4 h-4" />
            <span>EXPORT PROVENANCE JSON</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 flex-1 min-h-0">
        {/* Left Column: Entity Registry with Search */}
        <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-800/80 flex flex-col h-full min-h-[300px] shadow-lg">
          <div className="text-xs font-bold text-slate-200 mb-3 flex justify-between items-center pb-2 border-b border-slate-800/80">
            <span className="flex items-center gap-1.5 uppercase">
              <Database className="w-3.5 h-3.5 text-sky-400" />
              <span>SPARK ENTITY ROSTER</span>
            </span>
            <span className="text-slate-400 text-[10px] bg-slate-950 px-2 py-0.5 rounded-full border border-slate-800 font-mono">
              {filteredEntities.length} TOTAL
            </span>
          </div>

          {/* Search box */}
          <div className="relative mb-3">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Filter by ID, state, ancestry..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-950/80 border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-sky-500/60"
            />
          </div>

          <div className="space-y-1.5 overflow-y-auto flex-1 pr-1 font-mono">
            {filteredEntities.map((ent) => (
              <div
                key={ent.entity_id}
                onClick={() => handleSelectEntity(ent.entity_id)}
                className={`p-2.5 rounded-xl text-xs cursor-pointer transition-all flex justify-between items-center ${
                  ent.entity_id === selectedEntity?.entity_id
                    ? 'bg-sky-950/90 text-sky-200 border border-sky-500 shadow-md ring-1 ring-sky-400/40'
                    : 'bg-slate-950/50 text-slate-400 hover:bg-slate-900/90 hover:text-slate-200 border border-slate-800/60'
                }`}
              >
                <div>
                  <span className="font-bold text-slate-100">{ent.entity_id}</span>
                  <div className="text-[10px] text-slate-500 mt-0.5">
                    Birth: T={ent.birth_step} ·{' '}
                    <span
                      className={
                        ent.lifecycle === 'persist'
                          ? 'text-emerald-400'
                          : ent.lifecycle === 'spark'
                          ? 'text-sky-400'
                          : 'text-purple-400'
                      }
                    >
                      {ent.lifecycle}
                    </span>
                  </div>
                </div>
                <span className="text-[10px] text-sky-300 font-mono font-bold bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                  {ent.energy.toFixed(1)} E
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Center Column: Detailed Minimum Entity State */}
        {selectedEntity ? (
          <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-800/80 overflow-y-auto shadow-lg flex flex-col justify-between">
            <div>
              <div className="text-xs font-bold text-slate-200 mb-3 border-b border-slate-800/80 pb-2 flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-sky-400" />
                  <span>ENTITY STATE:</span>
                  <span className="text-sky-400 font-black">{selectedEntity.entity_id}</span>
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-800 font-bold uppercase">
                  {selectedEntity.lifecycle}
                </span>
              </div>

              <div className="space-y-3 text-xs">
                <div className="bg-slate-950/80 p-2.5 rounded-xl border border-slate-800/80">
                  <span className="text-slate-500 text-[10px] block font-bold mb-0.5 uppercase">
                    PROVENANCE HASH POINTER:
                  </span>
                  <span className="text-sky-400 break-all text-[11px] font-mono select-all">
                    {selectedEntity.provenance_pointer}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 bg-slate-950/80 p-3 rounded-xl border border-slate-800/80 font-mono">
                  <div>
                    <span className="text-slate-500 text-[10px] block uppercase">LIFECYCLE DURATION:</span>
                    <span className="text-slate-200 font-bold">{selectedEntity.persistence_duration} steps</span>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[10px] block uppercase">KINETIC ENERGY:</span>
                    <span className="text-amber-400 font-bold">{selectedEntity.energy.toFixed(2)} eV</span>
                  </div>
                  <div className="col-span-2 pt-1 border-t border-slate-900">
                    <span className="text-slate-500 text-[10px] block uppercase">CURRENT 3D COORDINATES:</span>
                    <span className="text-sky-300 font-bold text-[11px]">
                      X: {selectedEntity.current_position.x.toFixed(2)} · Y: {selectedEntity.current_position.y.toFixed(2)} · Z: {selectedEntity.current_position.z.toFixed(2)}
                    </span>
                  </div>
                </div>

                <div>
                  <span className="text-slate-400 text-[10px] block font-bold mb-1.5 uppercase">
                    ACCESSIBLE TRANSITIONS (NON-MONOPOLISTIC):
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedEntity.accessible_next_states.map((st, i) => (
                      <span key={i} className="text-[10px] bg-slate-800/90 text-slate-200 px-2 py-0.5 rounded-md border border-slate-700 font-semibold">
                        {st}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="text-slate-400 text-[10px] block font-bold mb-1.5 uppercase">
                    INACCESSIBLE STATES:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedEntity.inaccessible_states.length > 0 ? (
                      selectedEntity.inaccessible_states.map((st, i) => (
                        <span key={i} className="text-[10px] bg-rose-950/60 text-rose-300 px-2 py-0.5 rounded-md border border-rose-900/60 font-semibold">
                          {st}
                        </span>
                      ))
                    ) : (
                      <span className="text-[10px] text-slate-500 italic">None (Unconstrained mobility)</span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Ancestry Trail */}
            <div className="mt-4 pt-3 border-t border-slate-800/80">
              <span className="text-slate-500 text-[10px] block font-bold mb-1.5 uppercase">
                ANCESTRAL GENEALOGY CHAIN:
              </span>
              <div className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800 space-y-1 max-h-24 overflow-y-auto">
                {(selectedEntity.parent_ids.length > 0 ? selectedEntity.parent_ids : [selectedEntity.provenance_pointer]).map((anc: string, i: number) => (
                  <div key={i} className="text-[10px] text-slate-300 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-sky-400" />
                    <span>{anc}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : null}

        {/* Right Column: Historical Event Ledger */}
        <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-800/80 overflow-y-auto shadow-lg flex flex-col h-full">
          <div className="text-xs font-bold text-slate-200 mb-3 border-b border-slate-800/80 pb-2 flex justify-between items-center">
            <span className="flex items-center gap-1.5 uppercase">
              <GitCommit className="w-3.5 h-3.5 text-emerald-400" />
              <span>TRANSITION EVENTS</span>
            </span>
            <span className="text-slate-400 text-[10px] bg-slate-950 px-2.5 py-0.5 rounded-full border border-slate-800">
              {relatedEvents.length} RECORDED
            </span>
          </div>

          <div className="space-y-2 overflow-y-auto flex-1 pr-1 font-mono">
            {relatedEvents.length > 0 ? (
              relatedEvents.map((ev) => (
                <div key={ev.event_id} className="bg-slate-950/80 p-3 rounded-xl border border-slate-800/80 text-xs space-y-1.5 shadow-sm">
                  <div className="flex justify-between items-center">
                    <span className="text-sky-400 font-bold">{ev.event_id}</span>
                    <span className="text-slate-500 text-[10px]">T={ev.timestep}</span>
                  </div>
                  <div className="text-slate-300 text-[11px] flex items-center gap-1.5">
                    <span className="text-slate-500">Transition:</span>
                    <span className="text-slate-400 font-medium">{ev.state_before}</span>
                    <ArrowRight className="w-3 h-3 text-slate-600" />
                    <span className="text-emerald-300 font-bold">{ev.state_after}</span>
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Trigger: <strong className="text-slate-200">{ev.transition_trigger}</strong>
                  </div>
                  <div className="text-[10px] text-slate-500 flex justify-between pt-1 border-t border-slate-900">
                    <span>Δ Energy: <strong className="text-slate-300">{ev.energy_or_state_delta.toFixed(2)}</strong></span>
                    <span className="text-emerald-400 font-bold uppercase">{ev.persistence_result}</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-xs text-slate-500 p-8 text-center bg-slate-950/40 rounded-xl border border-slate-800/50">
                Initial genesis state. No discrete transition events registered yet.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
