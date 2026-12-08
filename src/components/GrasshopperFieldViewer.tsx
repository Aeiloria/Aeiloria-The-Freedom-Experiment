import React, { useRef, useEffect, useState, useMemo } from 'react';
import { SimulationSnapshot, MinimumEntityState } from '../types/simulation.ts';
import {
  Radio,
  Compass,
  Activity,
  Zap,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Eye,
  Filter,
  Crosshair,
  Sparkles,
  Layers,
  X
} from 'lucide-react';
import { cosmicAudio } from '../utils/audio.ts';

interface GrasshopperFieldViewerProps {
  snapshot: SimulationSnapshot;
}

export const GrasshopperFieldViewer: React.FC<GrasshopperFieldViewerProps> = ({ snapshot }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Interactive UI controls
  const [zoom, setZoom] = useState<number>(1.0);
  const [panOffset, setPanOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [showVectorGrid, setShowVectorGrid] = useState<boolean>(true);
  const [showInteractionLinks, setShowInteractionLinks] = useState<boolean>(true);
  const [showVelocityVectors, setShowVelocityVectors] = useState<boolean>(true);
  const [showAttractorRings, setShowAttractorRings] = useState<boolean>(true);
  const [lifecycleFilter, setLifecycleFilter] = useState<'all' | 'spark' | 'persist' | 're_spark'>('all');
  const [selectedEntity, setSelectedEntity] = useState<MinimumEntityState | null>(snapshot.entities[0] || null);

  const isDraggingRef = useRef<boolean>(false);
  const lastMouseRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const filteredEntities = useMemo(() => {
    if (lifecycleFilter === 'all') return snapshot.entities;
    return snapshot.entities.filter((e) => e.lifecycle === lifecycleFilter);
  }, [snapshot.entities, lifecycleFilter]);

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const mx = (e.clientX - rect.left) * scaleX;
    const my = (e.clientY - rect.top) * scaleY;

    const cx = canvas.width / 2 + panOffset.x;
    const cy = canvas.height / 2 + panOffset.y;
    const scale = 22 * zoom;

    // Check if user clicked on an entity
    let clicked: MinimumEntityState | null = null;
    for (const ent of filteredEntities) {
      const ex = cx + ent.current_position.x * scale;
      const ey = cy + ent.current_position.y * scale;
      const dist = Math.hypot(mx - ex, my - ey);
      if (dist < 14) {
        clicked = ent;
        break;
      }
    }

    if (clicked) {
      cosmicAudio.playClick();
      setSelectedEntity(clicked);
    } else {
      isDraggingRef.current = true;
      lastMouseRef.current = { x: e.clientX, y: e.clientY };
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - lastMouseRef.current.x;
    const dy = e.clientY - lastMouseRef.current.y;
    setPanOffset((prev) => ({ x: prev.x + dx, y: prev.y + dy }));
    lastMouseRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseUp = () => {
    isDraggingRef.current = false;
  };

  useEffect(() => {
    let animId: number;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let timeOffset = 0;

    const render = () => {
      timeOffset += 0.025;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const cx = w / 2 + panOffset.x;
      const cy = h / 2 + panOffset.y;
      const scale = 22 * zoom;

      // Deep space background with subtle radial vignette
      const bgGrad = ctx.createRadialGradient(cx, cy, 20, cx, cy, Math.max(w, h) * 0.7);
      bgGrad.addColorStop(0, '#081226');
      bgGrad.addColorStop(0.6, '#030712');
      bgGrad.addColorStop(1, '#010309');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      // Technical Grid Lines
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.07)';
      ctx.lineWidth = 1;
      const gridStep = Math.max(16, Math.round(32 * zoom));
      const offsetX = ((cx % gridStep) + gridStep) % gridStep;
      const offsetY = ((cy % gridStep) + gridStep) % gridStep;

      for (let x = offsetX; x < w; x += gridStep) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = offsetY; y < h; y += gridStep) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // Origin Axes Crosshair
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.18)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx, 0);
      ctx.lineTo(cx, h);
      ctx.moveTo(0, cy);
      ctx.lineTo(w, cy);
      ctx.stroke();

      // Attractor Core Central Rings
      if (showAttractorRings) {
        [1, 2, 3].forEach((ringIdx) => {
          const radius = (ringIdx * 38 + Math.sin(timeOffset + ringIdx) * 4) * zoom;
          ctx.beginPath();
          ctx.arc(cx, cy, radius, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(14, 165, 233, ${0.28 / ringIdx})`;
          ctx.setLineDash(ringIdx % 2 === 0 ? [6, 6] : []);
          ctx.lineWidth = 1.2;
          ctx.stroke();
          ctx.setLineDash([]);
        });
      }

      // Draw Vector Field Nodes from Grasshopper Field Engine
      if (showVectorGrid) {
        snapshot.field_nodes.forEach((node) => {
          const nx = cx + node.position.x * scale;
          const ny = cy + node.position.y * scale;

          if (nx > -20 && nx < w + 20 && ny > -20 && ny < h + 20) {
            const vx = node.vector.x * 13 * zoom;
            const vy = node.vector.y * 13 * zoom;

            ctx.beginPath();
            ctx.strokeStyle = `rgba(56, 189, 248, ${0.18 + node.attractor_affinity * 0.45})`;
            ctx.lineWidth = 1.1;
            ctx.moveTo(nx, ny);
            ctx.lineTo(nx + vx, ny + vy);
            ctx.stroke();

            // Vector arrowhead
            ctx.beginPath();
            ctx.arc(nx + vx, ny + vy, 1.5 * Math.min(1.5, zoom), 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(125, 211, 252, 0.75)';
            ctx.fill();
          }
        });
      }

      // Interaction lines between proximate entities
      if (showInteractionLinks) {
        for (let i = 0; i < filteredEntities.length; i++) {
          for (let j = i + 1; j < filteredEntities.length; j++) {
            const e1 = filteredEntities[i];
            const e2 = filteredEntities[j];
            const dist = Math.hypot(
              e1.current_position.x - e2.current_position.x,
              e1.current_position.y - e2.current_position.y
            );

            if (dist < 4.5) {
              const alpha = Math.max(0.05, (1 - dist / 4.5) * 0.35);
              ctx.strokeStyle = `rgba(56, 189, 248, ${alpha})`;
              ctx.lineWidth = 1;
              ctx.beginPath();
              ctx.moveTo(cx + e1.current_position.x * scale, cy + e1.current_position.y * scale);
              ctx.lineTo(cx + e2.current_position.x * scale, cy + e2.current_position.y * scale);
              ctx.stroke();
            }
          }
        }
      }

      // Draw Spark Entities & Velocity Vectors
      filteredEntities.forEach((e) => {
        const ex = cx + e.current_position.x * scale;
        const ey = cy + e.current_position.y * scale;
        const isSelected = selectedEntity?.entity_id === e.entity_id;

        const color =
          e.lifecycle === 'spark'
            ? '#38bdf8'
            : e.lifecycle === 'persist'
            ? '#34d399'
            : e.lifecycle === 're_spark'
            ? '#c084fc'
            : '#94a3b8';

        // Velocity vector arrow
        if (showVelocityVectors) {
          const vvx = e.velocity.x * 16 * zoom;
          const vvy = e.velocity.y * 16 * zoom;
          ctx.beginPath();
          ctx.strokeStyle = color;
          ctx.globalAlpha = 0.65;
          ctx.lineWidth = 1.4;
          ctx.moveTo(ex, ey);
          ctx.lineTo(ex + vvx, ey + vvy);
          ctx.stroke();
          ctx.globalAlpha = 1.0;
        }

        // Outer halo
        const radius = (3.5 + e.energy / 45) * Math.min(1.4, Math.max(0.8, zoom));
        const glow = ctx.createRadialGradient(ex, ey, 1, ex, ey, radius * 3.2);
        glow.addColorStop(0, color);
        glow.addColorStop(1, 'transparent');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(ex, ey, radius * 3.2, 0, Math.PI * 2);
        ctx.fill();

        // Core particle
        ctx.beginPath();
        ctx.arc(ex, ey, radius, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = color;
        ctx.stroke();

        // Target reticle if selected
        if (isSelected) {
          const retRadius = radius + 8 + Math.sin(timeOffset * 3) * 2;
          ctx.beginPath();
          ctx.arc(ex, ey, retRadius, 0, Math.PI * 2);
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 1.5;
          ctx.setLineDash([4, 3]);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        // Entity ID label
        ctx.font = 'bold 9px monospace';
        ctx.fillStyle = isSelected ? '#38bdf8' : 'rgba(203, 213, 225, 0.8)';
        ctx.fillText(e.entity_id, ex + radius + 5, ey + 3);
      });

      animId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, [
    snapshot,
    zoom,
    panOffset,
    showVectorGrid,
    showInteractionLinks,
    showVelocityVectors,
    showAttractorRings,
    filteredEntities,
    selectedEntity,
  ]);

  return (
    <div className="w-full h-full flex flex-col bg-slate-950 rounded-2xl overflow-hidden border border-sky-900/40 shadow-2xl font-mono select-none">
      {/* Top Control Toolbar */}
      <div className="px-4 py-2.5 bg-slate-950/90 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-emerald-950/70 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
            <Radio className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-100 uppercase tracking-wider">
                ENGINE 03: GRASSHOPPER SPATIAL FIELD
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-950 border border-emerald-700/60 text-emerald-300 font-bold">
                {snapshot.field_nodes.length} NODES
              </span>
            </div>
            <p className="text-[10px] text-slate-400">
              Click any particle to inspect state vector · Drag canvas to pan
            </p>
          </div>
        </div>

        {/* Layer & Filter Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Lifecycle Filter Pills */}
          <div className="flex items-center bg-slate-900/90 p-0.5 rounded-lg border border-slate-800">
            {(['all', 'spark', 'persist', 're_spark'] as const).map((lf) => (
              <button
                key={lf}
                onClick={() => {
                  cosmicAudio.playClick();
                  setLifecycleFilter(lf);
                }}
                className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase transition-all ${
                  lifecycleFilter === lf
                    ? 'bg-sky-500 text-slate-950 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {lf.replace('_', '-')}
              </button>
            ))}
          </div>

          <div className="h-4 w-px bg-slate-800 hidden sm:block" />

          {/* Overlay Toggles */}
          <button
            onClick={() => {
              cosmicAudio.playClick();
              setShowVectorGrid(!showVectorGrid);
            }}
            className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border transition-all ${
              showVectorGrid
                ? 'bg-sky-950/80 border-sky-500/60 text-sky-300'
                : 'bg-slate-900 border-slate-800 text-slate-500'
            }`}
          >
            VECTORS
          </button>

          <button
            onClick={() => {
              cosmicAudio.playClick();
              setShowInteractionLinks(!showInteractionLinks);
            }}
            className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border transition-all ${
              showInteractionLinks
                ? 'bg-indigo-950/80 border-indigo-500/60 text-indigo-300'
                : 'bg-slate-900 border-slate-800 text-slate-500'
            }`}
          >
            BONDS
          </button>

          <button
            onClick={() => {
              cosmicAudio.playClick();
              setShowVelocityVectors(!showVelocityVectors);
            }}
            className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border transition-all ${
              showVelocityVectors
                ? 'bg-emerald-950/80 border-emerald-500/60 text-emerald-300'
                : 'bg-slate-900 border-slate-800 text-slate-500'
            }`}
          >
            VELOCITY
          </button>

          {/* Zoom Controls */}
          <div className="flex items-center bg-slate-900 rounded-lg border border-slate-800 p-0.5">
            <button
              onClick={() => {
                cosmicAudio.playClick();
                setZoom((z) => Math.min(2.5, z + 0.2));
              }}
              className="p-1 text-slate-300 hover:text-sky-400 transition-colors"
              title="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => {
                cosmicAudio.playClick();
                setZoom((z) => Math.max(0.5, z - 0.2));
              }}
              className="p-1 text-slate-300 hover:text-sky-400 transition-colors"
              title="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => {
                cosmicAudio.playClick();
                setZoom(1.0);
                setPanOffset({ x: 0, y: 0 });
              }}
              className="p-1 text-slate-300 hover:text-sky-400 transition-colors"
              title="Reset Viewport"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Field Canvas Area */}
      <div className="relative flex-1 min-h-0 flex">
        <div className="relative flex-1 h-full overflow-hidden">
          <canvas
            ref={canvasRef}
            width={960}
            height={560}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            className="w-full h-full object-cover cursor-grab active:cursor-grabbing"
          />

          {/* Bottom-Left Legend Overlay */}
          <div className="absolute bottom-4 left-4 bg-slate-950/90 backdrop-blur-md p-3.5 rounded-xl border border-slate-800/90 text-[11px] text-slate-400 space-y-1.5 shadow-2xl">
            <div className="text-slate-200 font-bold mb-1.5 flex items-center gap-1.5 uppercase tracking-wider text-[10px]">
              <Compass className="w-3.5 h-3.5 text-sky-400" />
              <span>FIELD TOPOLOGY LEGEND</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-sky-400 inline-block shadow-[0_0_8px_rgba(56,189,248,0.9)]" />
              <span>Active Spark ({snapshot.entities.filter((e) => e.lifecycle === 'spark').length})</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block shadow-[0_0_8px_rgba(52,211,153,0.9)]" />
              <span>Persisting Structure ({snapshot.entities.filter((e) => e.lifecycle === 'persist').length})</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-purple-400 inline-block shadow-[0_0_8px_rgba(192,132,252,0.9)]" />
              <span>Re-Spark Fluctuation ({snapshot.entities.filter((e) => e.lifecycle === 're_spark').length})</span>
            </div>
          </div>
        </div>

        {/* Right Floating or Docked Entity Inspector Panel */}
        {selectedEntity && (
          <div className="w-72 bg-slate-950/95 border-l border-slate-800/90 p-4 flex flex-col justify-between text-xs overflow-y-auto shrink-0">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                <div className="flex items-center gap-2">
                  <Crosshair className="w-4 h-4 text-sky-400" />
                  <span className="font-bold text-slate-100 uppercase">PARTICLE TELEMETRY</span>
                </div>
                <button
                  onClick={() => setSelectedEntity(null)}
                  className="text-slate-500 hover:text-slate-200 p-1 rounded"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="p-3 rounded-xl bg-slate-900/90 border border-sky-500/30 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-slate-400 text-[10px]">ENTITY ID:</span>
                  <span className="font-bold text-sky-300 text-sm">{selectedEntity.entity_id}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400 text-[10px]">LIFECYCLE:</span>
                  <span className="px-2 py-0.5 rounded bg-sky-950 border border-sky-700 text-sky-300 font-bold text-[10px] uppercase">
                    {selectedEntity.lifecycle}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400 text-[10px]">KINETIC ENERGY:</span>
                  <span className="font-bold text-emerald-400">{selectedEntity.energy.toFixed(2)} eV</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400 text-[10px]">GENESIS BIRTH:</span>
                  <span className="text-slate-200">T={selectedEntity.birth_step}</span>
                </div>
              </div>

              {/* Spatial Coordinates */}
              <div className="space-y-1.5">
                <div className="text-[10px] font-bold text-slate-400 uppercase">3D POSITION VECTOR</div>
                <div className="grid grid-cols-3 gap-1.5 text-center">
                  <div className="bg-slate-900 p-2 rounded-lg border border-slate-800">
                    <div className="text-[9px] text-slate-500">X</div>
                    <div className="font-bold text-slate-200">{selectedEntity.current_position.x.toFixed(2)}</div>
                  </div>
                  <div className="bg-slate-900 p-2 rounded-lg border border-slate-800">
                    <div className="text-[9px] text-slate-500">Y</div>
                    <div className="font-bold text-slate-200">{selectedEntity.current_position.y.toFixed(2)}</div>
                  </div>
                  <div className="bg-slate-900 p-2 rounded-lg border border-slate-800">
                    <div className="text-[9px] text-slate-500">Z</div>
                    <div className="font-bold text-slate-200">{selectedEntity.current_position.z.toFixed(2)}</div>
                  </div>
                </div>
              </div>

              {/* Velocity Vector */}
              <div className="space-y-1.5">
                <div className="text-[10px] font-bold text-slate-400 uppercase">VELOCITY TENSOR</div>
                <div className="grid grid-cols-3 gap-1.5 text-center">
                  <div className="bg-slate-900 p-2 rounded-lg border border-slate-800">
                    <div className="text-[9px] text-slate-500">Vx</div>
                    <div className="font-bold text-sky-400">{selectedEntity.velocity.x.toFixed(2)}</div>
                  </div>
                  <div className="bg-slate-900 p-2 rounded-lg border border-slate-800">
                    <div className="text-[9px] text-slate-500">Vy</div>
                    <div className="font-bold text-sky-400">{selectedEntity.velocity.y.toFixed(2)}</div>
                  </div>
                  <div className="bg-slate-900 p-2 rounded-lg border border-slate-800">
                    <div className="text-[9px] text-slate-500">Vz</div>
                    <div className="font-bold text-sky-400">{selectedEntity.velocity.z.toFixed(2)}</div>
                  </div>
                </div>
              </div>

              {/* Lineage Ancestry */}
              <div className="space-y-1.5">
                <div className="text-[10px] font-bold text-slate-400 uppercase">ANCESTRY LINEAGE</div>
                <div className="p-2.5 rounded-xl bg-slate-900/70 border border-slate-800 space-y-1 max-h-32 overflow-y-auto">
                  {(selectedEntity.parent_ids.length > 0 ? selectedEntity.parent_ids : [selectedEntity.provenance_pointer]).map((anc: string, i: number) => (
                    <div key={i} className="text-[10px] text-slate-300 flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-sky-400" />
                      <span>{anc}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-800/80 text-[10px] text-slate-500 flex items-center justify-between">
              <span>ZOOM: {(zoom * 100).toFixed(0)}%</span>
              <span>ACTIVE: {filteredEntities.length}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
