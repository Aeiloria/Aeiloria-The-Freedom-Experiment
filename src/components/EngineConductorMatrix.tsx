import React, { useState } from 'react';
import { SimulationSnapshot } from '../types/simulation.ts';
import {
  ChevronDown,
  ChevronUp,
  Cpu,
  ShieldCheck,
  Zap,
  Activity,
  Compass,
  Atom,
  Gem,
  Layers,
  Wind,
  Trees,
  Film,
  EyeOff,
  KeyRound,
  Sparkles,
  ExternalLink
} from 'lucide-react';
import { cosmicAudio } from '../utils/audio.ts';

interface EngineConductorMatrixProps {
  snapshot: SimulationSnapshot;
  onOpenReverseInference: () => void;
  onOpenComparator: () => void;
  onOpenMythEngine: () => void;
}

export const EngineConductorMatrix: React.FC<EngineConductorMatrixProps> = ({
  snapshot,
  onOpenReverseInference,
  onOpenComparator,
  onOpenMythEngine,
}) => {
  const [isCollapsed, setIsCollapsed] = useState<boolean>(false);

  const engines = [
    {
      id: 1,
      name: 'Spark Engine',
      role: 'Python Numerical Truth',
      status: 'Active',
      icon: Zap,
      desc: 'Generates primitive spark → persist → die → re-spark state transitions.',
      outputTelemetry: `${snapshot.entities.length} entities tracked`,
      color: 'sky',
    },
    {
      id: 2,
      name: 'Freedom State Engine',
      role: 'Observable Phase Space',
      status: 'Active',
      icon: Activity,
      desc: 'Calculates accessible states, force dependence, persistence, recurrence, return.',
      outputTelemetry: `DoF ${snapshot.freedom_metrics.degree_of_freedom_ratio.toFixed(2)} · Constr ${snapshot.freedom_metrics.constraint_index.toFixed(2)}`,
      color: 'sky',
    },
    {
      id: 3,
      name: 'Grasshopper Field',
      role: 'Spatial Vector Truth',
      status: 'Active',
      icon: Compass,
      desc: 'Translates spark records into 3D vectors, gradient lines, attractors, and vortices.',
      outputTelemetry: `${snapshot.field_nodes.length} spatial nodes`,
      color: 'sky',
    },
    {
      id: 4,
      name: 'Chemistry Emergence',
      role: 'Physical Viability',
      status: 'Active',
      icon: Atom,
      desc: 'Infers atomic/elemental mixtures viable solely under emergent temperature & pressure.',
      outputTelemetry: `${snapshot.elements.length} emergent elements`,
      color: 'teal',
    },
    {
      id: 5,
      name: 'Mineral / Phase Engine',
      role: 'Crystalline Lattices',
      status: 'Active',
      icon: Gem,
      desc: 'Derives chemical bonding, lattices, compounds, mineral phases, and fracture resistance.',
      outputTelemetry: `${snapshot.minerals.length} mineral phases`,
      color: 'teal',
    },
    {
      id: 6,
      name: 'Planetary Accretion',
      role: 'Core/Mantle/Crust',
      status: 'Active',
      icon: Layers,
      desc: 'Aggregates persistent structures with ancestry pointers back to genesis sparks.',
      outputTelemetry: `R ${snapshot.planetary_layers.crust.radius_km} km`,
      color: 'emerald',
    },
    {
      id: 7,
      name: 'Atmosphere / Field',
      role: 'Magnetosphere & Dynamo',
      status: 'Active',
      icon: Wind,
      desc: 'Tracks retained volatiles, magnetic dipole moment, and escape velocities.',
      outputTelemetry: `Ret ${(snapshot.atmosphere.retention_fraction * 100).toFixed(0)}%`,
      color: 'emerald',
    },
    {
      id: 8,
      name: 'Biome Engine',
      role: 'Metabolic Decoupling',
      status: snapshot.biomes.length > 0 ? 'Active' : 'Dormant',
      icon: Trees,
      desc: 'Derives self-organizing habitat classes strictly from emerged conditions.',
      outputTelemetry: `${snapshot.biomes.length} biomes`,
      color: snapshot.biomes.length > 0 ? 'emerald' : 'slate',
    },
    {
      id: 9,
      name: 'Blender History Frame',
      role: 'Time-Evolving Truth',
      status: 'Active',
      icon: Film,
      desc: 'Simulation zone frame cache, scrubbing, and temporal baking.',
      outputTelemetry: `Frame ${snapshot.timestep} cached`,
      color: 'sky',
    },
    {
      id: 10,
      name: 'Blind Reverse Scientist',
      role: 'Pure Observation',
      status: 'Ready',
      icon: EyeOff,
      desc: 'Examines world without target knowledge; infers spectrum, DOF, and resonance.',
      outputTelemetry: 'Click to Inspect',
      action: onOpenReverseInference,
      color: 'indigo',
    },
    {
      id: 11,
      name: 'Target Comparator',
      role: 'Envelope Opener',
      status: 'Sealed',
      icon: KeyRound,
      desc: 'The ONLY module permitted to see both blind inference and sealed Keylontic reference.',
      outputTelemetry: 'Break Seal',
      action: onOpenComparator,
      highlight: true,
      color: 'amber',
    },
    {
      id: 12,
      name: 'History → Myth Engine',
      role: 'Emergent Cultural Lens',
      status: snapshot.sentience_threshold_met ? 'Sentient' : 'Preview',
      icon: Sparkles,
      desc: 'Generates mythic interpretations from physical history and limited sensory horizons.',
      outputTelemetry: 'Inspect Myths',
      action: onOpenMythEngine,
      color: 'purple',
    },
  ];

  const handleAction = (action?: () => void) => {
    if (action) {
      cosmicAudio.playClick();
      action();
    }
  };

  return (
    <div className="w-full bg-slate-950/90 border-b border-sky-900/30 font-mono select-none">
      {/* Top Accordion Bar */}
      <div className="px-4 lg:px-6 py-2 flex justify-between items-center bg-slate-950/95 text-xs">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5 text-sky-400" />
            <span className="font-bold text-slate-200 tracking-wide text-[11px] uppercase">
              12 GENERATIVE ENGINES // PIPELINE CONDUCTOR
            </span>
          </div>

          <span className="text-slate-700 hidden sm:inline">|</span>

          <div className="hidden sm:flex items-center gap-1.5 text-[11px] text-emerald-400/90 bg-emerald-950/50 border border-emerald-800/50 px-2.5 py-0.5 rounded-full shadow-[0_0_8px_rgba(52,211,153,0.15)]">
            <ShieldCheck className="w-3 h-3 text-emerald-400" />
            <span>Strict Isolation Boundary Certified</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-[10px] text-slate-500 hidden md:inline">
            RULE: &quot;Zero teleological contamination across pipeline stages&quot;
          </span>
          <button
            onClick={() => {
              cosmicAudio.playClick();
              setIsCollapsed(!isCollapsed);
            }}
            className="flex items-center gap-1 text-[11px] text-slate-400 hover:text-sky-300 px-2.5 py-1 rounded-md hover:bg-slate-900 border border-slate-800/90 transition-all font-semibold active:scale-95"
          >
            <span>{isCollapsed ? 'EXPAND' : 'MINIMIZE'}</span>
            {isCollapsed ? (
              <ChevronDown className="w-3 h-3 text-sky-400" />
            ) : (
              <ChevronUp className="w-3 h-3 text-sky-400" />
            )}
          </button>
        </div>
      </div>

      {/* Engine Matrix Grid */}
      {!isCollapsed && (
        <div className="px-4 lg:px-6 py-2.5 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5 bg-slate-950/60 backdrop-blur-md">
          {engines.map((eng) => {
            const Icon = eng.icon;
            return (
              <div
                key={eng.id}
                onClick={() => handleAction(eng.action)}
                className={`p-2.5 rounded-xl text-left transition-all border relative group ${
                  eng.highlight
                    ? 'bg-gradient-to-br from-amber-950/50 via-slate-900 to-slate-950 border-amber-500/70 hover:border-amber-400 hover:shadow-lg hover:shadow-amber-950/50 cursor-pointer active:scale-98 glow-amber'
                    : eng.action
                    ? 'bg-slate-900/70 border-slate-800/90 hover:border-sky-500/80 hover:bg-slate-900 cursor-pointer active:scale-98 shadow-sm hover:shadow-[0_0_12px_rgba(56,189,248,0.2)]'
                    : 'bg-slate-950/80 border-slate-800/80 hover:border-slate-700/80'
                }`}
              >
                <div className="flex justify-between items-center mb-1">
                  <div className="flex items-center gap-1.5">
                    <Icon
                      className={`w-3.5 h-3.5 ${
                        eng.color === 'amber'
                          ? 'text-amber-400 group-hover:scale-110 transition-transform'
                          : eng.color === 'purple'
                          ? 'text-purple-400 group-hover:scale-110 transition-transform'
                          : eng.color === 'emerald'
                          ? 'text-emerald-400'
                          : eng.color === 'indigo'
                          ? 'text-indigo-400 group-hover:scale-110 transition-transform'
                          : 'text-sky-400'
                      }`}
                    />
                    <span className="text-[10px] text-slate-500 font-bold">
                      #{eng.id.toString().padStart(2, '0')}
                    </span>
                  </div>

                  <span
                    className={`text-[9px] px-1.5 py-0.5 rounded-md font-bold uppercase ${
                      eng.status === 'Active'
                        ? 'text-emerald-300 bg-emerald-950/70 border border-emerald-800/50'
                        : eng.status === 'Sealed'
                        ? 'text-amber-300 bg-amber-950/70 border border-amber-800/50 animate-pulse'
                        : eng.status === 'Sentient'
                        ? 'text-purple-300 bg-purple-950/70 border border-purple-800/50'
                        : 'text-sky-300 bg-sky-950/70 border border-sky-800/50'
                    }`}
                  >
                    {eng.status}
                  </span>
                </div>

                <div className="text-[11px] font-bold text-slate-200 truncate group-hover:text-sky-300 transition-colors flex items-center justify-between">
                  <span>{eng.name}</span>
                  {eng.action && <ExternalLink className="w-2.5 h-2.5 text-slate-500 group-hover:text-sky-400 opacity-0 group-hover:opacity-100 transition-opacity" />}
                </div>
                <div className="text-[9px] text-slate-400 truncate mb-1">
                  {eng.role}
                </div>

                <div className="text-[10px] text-sky-400/90 font-mono truncate flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-sky-400 inline-block shadow-[0_0_4px_rgba(56,189,248,0.8)]" />
                  <span>{eng.outputTelemetry}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
