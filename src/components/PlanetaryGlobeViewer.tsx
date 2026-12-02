import React, { useRef, useEffect, useState, useMemo } from 'react';
import { Flame, Eye, EyeOff } from 'lucide-react';
import { CounterfactualBranch, SimulationSnapshot } from '../types/simulation.ts';

interface PlanetaryGlobeViewerProps {
  snapshot: SimulationSnapshot;
  branches?: CounterfactualBranch[];
  activeBranchId?: string;
  onScrubTimestep?: (step: number) => void;
  maxTimestep: number;
  currentTimestep: number;
  isPlaying: boolean;
  onTogglePlay: () => void;
}

interface EntropyRegionCell {
  id: string;
  lat: number; // -PI/2 to PI/2
  lon: number; // -PI to PI
  volatility: number; // 0.0 - 1.0
  entropyValue: number;
  regionCode: string;
}

function computeEntropyHeatmapField(
  snapshot: SimulationSnapshot,
  branches: CounterfactualBranch[],
  activeBranchId?: string
): {
  cells: EntropyRegionCell[];
  peakVolatility: number;
  meanEntropy: number;
  extremeZoneCount: number;
} {
  const activeBranch = branches.find((b) => b.branch_id === activeBranchId) || branches[0];
  const totalForks = branches.filter((b) => b.parent_branch_id !== null).length;
  const stabilityDeficit = activeBranch ? Math.max(0, 1 - activeBranch.stability_score) : 0.1;
  const forkAmplifier = Math.min(0.32, totalForks * 0.055);
  const bifurcationPulse = snapshot.is_bifurcation_point ? 0.24 : 0;

  const eventEntropyByEntity = new Map<string, number>();
  for (const evt of snapshot.events) {
    const base =
      (evt.endogenous_conditions?.entropy ?? 1.8) * 0.15 +
      (evt.persistence_result === 'bifurcated' ? 0.35 : evt.persistence_result === 'decayed' ? 0.25 : 0.05);
    for (const eid of evt.entity_ids) {
      eventEntropyByEntity.set(eid, Math.max(eventEntropyByEntity.get(eid) ?? 0, base));
    }
  }

  const cells: EntropyRegionCell[] = [];
  const latBands = [-1.05, -0.63, -0.21, 0.21, 0.63, 1.05];
  const lonSectors = 6;

  let peakVolatility = 0;
  let entropySum = 0;
  let extremeZoneCount = 0;

  for (let li = 0; li < latBands.length; li++) {
    const lat = latBands[li];
    for (let lo = 0; lo < lonSectors; lo++) {
      const lon = -Math.PI + ((lo + 0.5) / lonSectors) * Math.PI * 2;
      const sx = Math.cos(lat) * Math.cos(lon);
      const sy = Math.sin(lat);
      const sz = Math.cos(lat) * Math.sin(lon);

      let localEntityWeight = 0;
      let localEntitySignal = 0;
      for (const entity of snapshot.entities) {
        const mag =
          Math.sqrt(
            entity.current_position.x ** 2 +
              entity.current_position.y ** 2 +
              entity.current_position.z ** 2
          ) || 1;
        const ex = entity.current_position.x / mag;
        const ey = entity.current_position.z / mag;
        const ez = entity.current_position.y / mag;
        const alignment = ex * sx + ey * sy + ez * sz;

        if (alignment > 0.35) {
          const proximity = (alignment - 0.35) / 0.65;
          const lifecycleStress =
            entity.lifecycle === 're_spark'
              ? 0.92
              : entity.lifecycle === 'die'
              ? 0.84
              : entity.lifecycle === 'spark'
              ? 0.62
              : 0.24;
          const evtStress = eventEntropyByEntity.get(entity.entity_id) ?? 0;
          const energyStress = Math.min(0.35, Math.abs(entity.energy - 85) / 140);
          localEntitySignal += proximity * Math.min(1, lifecycleStress * 0.65 + evtStress + energyStress);
          localEntityWeight += proximity;
        }
      }

      let fieldVorticity = 0;
      let fieldWeight = 0;
      for (const node of snapshot.field_nodes) {
        const nMag =
          Math.sqrt(node.position.x ** 2 + node.position.y ** 2 + node.position.z ** 2) || 1;
        const alignment =
          (node.position.x / nMag) * sx +
          (node.position.z / nMag) * sy +
          (node.position.y / nMag) * sz;
        if (alignment > 0.45) {
          const w = (alignment - 0.45) / 0.55;
          fieldVorticity += w * (node.vorticity * 0.7 + Math.min(0.3, node.magnitude * 0.25));
          fieldWeight += w;
        }
      }

      const entityTerm = localEntityWeight > 0 ? localEntitySignal / localEntityWeight : 0.22;
      const fieldTerm = fieldWeight > 0 ? fieldVorticity / fieldWeight : 0.3;

      const harmonicWave =
        0.5 +
        0.5 *
          Math.sin(lat * 2.4 + snapshot.timestep * 0.09 + lon * 1.7) *
          Math.cos(lon * 2.1 - snapshot.timestep * 0.06);

      const freedomTerm =
        snapshot.freedom_metrics.trajectory_diversity * 0.22 +
        snapshot.freedom_metrics.force_dependence * 0.16;

      const rawVolatility =
        entityTerm * 0.42 +
        fieldTerm * 0.18 +
        harmonicWave * 0.18 +
        freedomTerm +
        stabilityDeficit * 0.32 +
        forkAmplifier +
        bifurcationPulse;

      const volatility = Math.min(0.99, Math.max(0.06, rawVolatility));
      const entropyValue = Number((1.4 + volatility * 2.6).toFixed(2));

      if (volatility > peakVolatility) peakVolatility = volatility;
      entropySum += entropyValue;
      if (volatility >= 0.72) extremeZoneCount++;

      const latDeg = Math.round((lat * 180) / Math.PI);
      const lonDeg = Math.round((lon * 180) / Math.PI);
      cells.push({
        id: `CELL-${li}-${lo}`,
        lat,
        lon,
        volatility: Number(volatility.toFixed(3)),
        entropyValue,
        regionCode: `${latDeg >= 0 ? `${latDeg}N` : `${Math.abs(latDeg)}S`}·${lonDeg >= 0 ? `${lonDeg}E` : `${Math.abs(lonDeg)}W`}`,
      });
    }
  }

  return {
    cells,
    peakVolatility: Number(peakVolatility.toFixed(3)),
    meanEntropy: Number((entropySum / Math.max(1, cells.length)).toFixed(2)),
    extremeZoneCount,
  };
}

function getEntropyThermalRgba(volatility: number, alpha: number): string {
  if (volatility >= 0.82) {
    return `rgba(225, 29, 72, ${alpha.toFixed(3)})`; // Crimson
  }
  if (volatility >= 0.64) {
    return `rgba(234, 88, 12, ${alpha.toFixed(3)})`; // High orange
  }
  if (volatility >= 0.44) {
    return `rgba(217, 119, 6, ${alpha.toFixed(3)})`; // Elevated amber
  }
  return `rgba(8, 145, 178, ${(alpha * 0.7).toFixed(3)})`; // Low cyan
}

export const PlanetaryGlobeViewer: React.FC<PlanetaryGlobeViewerProps> = ({
  snapshot,
  branches = [],
  activeBranchId,
  onScrubTimestep,
  maxTimestep,
  currentTimestep,
  isPlaying,
  onTogglePlay,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rotRef = useRef({ x: 0.3, y: 0.0 });
  const isDraggingRef = useRef(false);
  const lastMouseRef = useRef({ x: 0, y: 0 });

  const [showEntropyHeatmap, setShowEntropyHeatmap] = useState<boolean>(true);
  const [heatmapOpacity, setHeatmapOpacity] = useState<number>(0.78);

  const heatmapData = useMemo(
    () => computeEntropyHeatmapField(snapshot, branches, activeBranchId),
    [snapshot, branches, activeBranchId]
  );

  const handleMouseDown = (e: React.MouseEvent) => {
    isDraggingRef.current = true;
    lastMouseRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - lastMouseRef.current.x;
    const dy = e.clientY - lastMouseRef.current.y;
    rotRef.current.y += dx * 0.008;
    rotRef.current.x = Math.max(-1.4, Math.min(1.4, rotRef.current.x + dy * 0.008));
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

    const render = () => {
      if (!isDraggingRef.current) {
        rotRef.current.y += 0.004;
      }

      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const cx = w / 2;
      const cy = h / 2;
      const baseRadius = Math.min(w, h) * 0.29;

      // Clinical lab-white viewport background with precision engineering grid
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = '#f1f5f9';
      ctx.lineWidth = 1;
      const gridStep = 32;
      for (let x = 0; x < w; x += gridStep) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += gridStep) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // Precision orbital measurement reticle rings
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, baseRadius * 1.28, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(cx, cy, baseRadius * 1.62, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Draw Magnetospheric Bow Shock & Open Toroidal Field Lines
      const dynamoOn = snapshot.atmosphere.bow_shock_standoff_km > 5000;
      if (dynamoOn) {
        const bowRadius = baseRadius * 1.52;
        ctx.strokeStyle = 'rgba(2, 132, 199, 0.22)';
        ctx.lineWidth = 1.1;

        for (let ring = -2; ring <= 2; ring++) {
          ctx.beginPath();
          ctx.ellipse(cx, cy + ring * 12, bowRadius, baseRadius * 0.85, rotRef.current.x * 0.2, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Bow shock arc
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(2, 132, 199, 0.55)';
        ctx.lineWidth = 2.0;
        ctx.arc(cx - baseRadius * 0.6, cy, bowRadius, -Math.PI * 0.45, Math.PI * 0.45);
        ctx.stroke();

        // Subtle magnetic cusp halo
        const cuspGrad = ctx.createRadialGradient(cx, cy, baseRadius, cx, cy, bowRadius);
        cuspGrad.addColorStop(0, 'rgba(14, 165, 233, 0.12)');
        cuspGrad.addColorStop(1, 'rgba(14, 165, 233, 0)');
        ctx.fillStyle = cuspGrad;
        ctx.beginPath();
        ctx.arc(cx, cy, bowRadius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Planetary Sphere Gradient Base
      const planetGrad = ctx.createRadialGradient(
        cx - baseRadius * 0.35,
        cy - baseRadius * 0.35,
        baseRadius * 0.1,
        cx,
        cy,
        baseRadius
      );

      const hasBiomes = snapshot.biomes.length > 0;
      const isAzure = snapshot.timestep > 20;

      if (hasBiomes) {
        planetGrad.addColorStop(0, '#bae6fd');
        planetGrad.addColorStop(0.4, '#0284c7');
        planetGrad.addColorStop(0.78, '#0c4a6e');
        planetGrad.addColorStop(1, '#082f49');
      } else if (isAzure) {
        planetGrad.addColorStop(0, '#bfdbfe');
        planetGrad.addColorStop(0.45, '#2563eb');
        planetGrad.addColorStop(0.8, '#1e40af');
        planetGrad.addColorStop(1, '#172554');
      } else {
        planetGrad.addColorStop(0, '#fed7aa');
        planetGrad.addColorStop(0.42, '#ea580c');
        planetGrad.addColorStop(0.8, '#9a3412');
        planetGrad.addColorStop(1, '#431407');
      }

      // Core / Globe body
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, baseRadius, 0, Math.PI * 2);
      ctx.fillStyle = planetGrad;
      ctx.fill();
      ctx.clip();

      const ry = rotRef.current.y;
      const rx = rotRef.current.x;
      const cosRx = Math.cos(rx);
      const sinRx = Math.sin(rx);

      // Draw surface procedural bands & convection plumes
      for (let lat = -5; lat <= 5; lat++) {
        const yNorm = lat / 6;
        const py = cy + yNorm * baseRadius * 0.9 + sinRx * 15;
        const bandWidth = Math.sqrt(Math.max(0, baseRadius * baseRadius - (py - cy) ** 2));

        if (bandWidth > 5) {
          ctx.beginPath();
          const wavePhase = ry * 2 + lat * 0.6;
          ctx.fillStyle =
            lat % 2 === 0
              ? hasBiomes
                ? 'rgba(186, 230, 253, 0.24)'
                : 'rgba(255, 255, 255, 0.16)'
              : hasBiomes
              ? 'rgba(16, 185, 129, 0.22)'
              : 'rgba(194, 65, 12, 0.20)';

          ctx.ellipse(
            cx + Math.sin(wavePhase) * 12,
            py,
            bandWidth,
            baseRadius * 0.12 * cosRx,
            0,
            0,
            Math.PI * 2
          );
          ctx.fill();
        }
      }

      // ------------------------------------------------------------------
      // ENTROPY HEATMAP OVERLAY (Projected Spherical Bifurcation Volatility)
      // ------------------------------------------------------------------
      const visibleHotspots: Array<{
        px: number;
        py: number;
        zNorm: number;
        cell: EntropyRegionCell;
      }> = [];

      if (showEntropyHeatmap) {
        ctx.save();
        ctx.globalCompositeOperation = 'source-over';

        for (const cell of heatmapData.cells) {
          const rotLon = cell.lon + ry;
          const x0 = Math.cos(cell.lat) * Math.sin(rotLon);
          const y0 = Math.sin(cell.lat);
          const z0 = Math.cos(cell.lat) * Math.cos(rotLon);

          const y1 = y0 * cosRx - z0 * sinRx;
          const z1 = y0 * sinRx + z0 * cosRx;

          if (z1 <= -0.12) continue;

          const px = cx + x0 * baseRadius;
          const py = cy - y1 * baseRadius;
          const limbAttenuation = Math.max(0.18, Math.min(1.0, (z1 + 0.12) / 1.12));
          const plumeRadius = baseRadius * (0.18 + cell.volatility * 0.24) * (0.72 + 0.28 * limbAttenuation);
          const peakAlpha = Math.min(0.86, (0.18 + cell.volatility * 0.68) * heatmapOpacity * limbAttenuation);

          const heatGrad = ctx.createRadialGradient(px, py, 0, px, py, plumeRadius);
          heatGrad.addColorStop(0, getEntropyThermalRgba(cell.volatility, peakAlpha));
          heatGrad.addColorStop(0.48, getEntropyThermalRgba(Math.max(0.1, cell.volatility - 0.18), peakAlpha * 0.52));
          heatGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');

          ctx.fillStyle = heatGrad;
          ctx.beginPath();
          ctx.arc(px, py, plumeRadius, 0, Math.PI * 2);
          ctx.fill();

          if (z1 > 0.22 && cell.volatility >= 0.62) {
            visibleHotspots.push({ px, py, zNorm: z1, cell });
          }
        }

        ctx.restore();

        // Crisp iso-entropy contour rings for extreme volatility regions
        visibleHotspots.sort((a, b) => b.cell.volatility - a.cell.volatility);
        for (let i = 0; i < Math.min(5, visibleHotspots.length); i++) {
          const hSpot = visibleHotspots[i];
          const ringR = 10 + hSpot.cell.volatility * 14;
          ctx.save();
          ctx.strokeStyle =
            hSpot.cell.volatility >= 0.8
              ? `rgba(255, 241, 242, ${(0.88 * heatmapOpacity).toFixed(2)})`
              : `rgba(254, 243, 199, ${(0.72 * heatmapOpacity).toFixed(2)})`;
          ctx.lineWidth = hSpot.cell.volatility >= 0.8 ? 1.3 : 1.0;
          ctx.setLineDash([3, 3]);
          ctx.beginPath();
          ctx.arc(hSpot.px, hSpot.py, ringR, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      }

      // Draw active biome colonies / metabolic sites if present
      if (snapshot.biomes.length > 0) {
        snapshot.biomes.forEach((biome, idx) => {
          const bAngle = ry + idx * ((Math.PI * 2) / snapshot.biomes.length);
          const bx = cx + Math.cos(bAngle) * (baseRadius * 0.65);
          const by = cy + Math.sin(bAngle) * (baseRadius * 0.35) * cosRx;

          if (Math.sin(bAngle) > -0.2) {
            ctx.beginPath();
            ctx.arc(bx, by, 7 + biome.active_metabolic_loops * 1.5, 0, Math.PI * 2);
            ctx.fillStyle =
              biome.energy_source === 'photonic_harmonic'
                ? 'rgba(56, 189, 248, 0.9)'
                : biome.energy_source === 'piezoelectric'
                ? 'rgba(192, 132, 252, 0.9)'
                : 'rgba(52, 211, 153, 0.9)';
            ctx.fill();

            ctx.beginPath();
            ctx.arc(bx, by, 12 + Math.sin(Date.now() * 0.005 + idx) * 3, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        });
      }

      // Subtle 3D terminator shadow on planet sphere
      const shadowGrad = ctx.createRadialGradient(
        cx - baseRadius * 0.35,
        cy - baseRadius * 0.35,
        baseRadius * 0.25,
        cx + baseRadius * 0.5,
        cy + baseRadius * 0.5,
        baseRadius * 1.2
      );
      shadowGrad.addColorStop(0, 'rgba(0,0,0,0)');
      shadowGrad.addColorStop(0.72, 'rgba(15, 23, 42, 0.28)');
      shadowGrad.addColorStop(1, 'rgba(15, 23, 42, 0.65)');
      ctx.fillStyle = shadowGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, baseRadius, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore(); // Restore clipping

      // Crisp planetary circumference border
      ctx.strokeStyle =
        showEntropyHeatmap && heatmapData.peakVolatility >= 0.82
          ? 'rgba(225, 29, 72, 0.55)'
          : 'rgba(2, 132, 199, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, baseRadius, 0, Math.PI * 2);
      ctx.stroke();

      // Precision crosshair annotations for top 2 visible high-volatility hotspots
      if (showEntropyHeatmap && visibleHotspots.length > 0) {
        for (let i = 0; i < Math.min(2, visibleHotspots.length); i++) {
          const spot = visibleHotspots[i];
          const isExtreme = spot.cell.volatility >= 0.8;
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.2;

          ctx.beginPath();
          ctx.moveTo(spot.px - 6, spot.py);
          ctx.lineTo(spot.px + 6, spot.py);
          ctx.moveTo(spot.px, spot.py - 6);
          ctx.lineTo(spot.px, spot.py + 6);
          ctx.stroke();

          const label = `V=${spot.cell.volatility.toFixed(2)} ${spot.cell.regionCode}`;
          ctx.font = 'bold 9px monospace';
          const textWidth = ctx.measureText(label).width;
          const lx = spot.px + 10;
          const ly = spot.py - 8;

          ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
          ctx.fillRect(lx - 4, ly - 10, textWidth + 8, 14);
          ctx.strokeStyle = isExtreme ? '#e11d48' : '#d97706';
          ctx.lineWidth = 1;
          ctx.strokeRect(lx - 4, ly - 10, textWidth + 8, 14);
          ctx.fillStyle = isExtreme ? '#be123c' : '#b45309';
          ctx.fillText(label, lx, ly);
        }
      }

      // Telemetry annotations overlay on white canvas
      ctx.font = '10px monospace';
      ctx.fillStyle = '#475569';
      ctx.fillText(`RADIUS: ${snapshot.planetary_layers.crust.radius_km} KM`, 16, 24);
      ctx.fillText(`SURF PRESS: ${snapshot.atmosphere.surface_pressure_bar} BAR`, 16, 40);
      ctx.fillText(`BOW SHOCK: ${snapshot.atmosphere.bow_shock_standoff_km} KM`, 16, 56);
      ctx.fillText(`CONVECTION HARMONIC: 1.618 Hz`, 16, 72);
      if (showEntropyHeatmap) {
        ctx.fillStyle = heatmapData.peakVolatility >= 0.8 ? '#be123c' : '#b45309';
        ctx.fillText(`ENTROPY PEAK V: ${heatmapData.peakVolatility.toFixed(3)}`, 16, 88);
      }

      animId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, [snapshot, showEntropyHeatmap, heatmapOpacity, heatmapData]);

  const volatilityState =
    heatmapData.peakVolatility >= 0.82
      ? { label: '▲ Critical Volatility', color: 'text-rose-700' }
      : heatmapData.peakVolatility >= 0.62
      ? { label: '▲ Elevated Divergence', color: 'text-amber-700' }
      : { label: '● Nominal Equilibrium', color: 'text-emerald-700' };

  return (
    <div className="relative w-full h-full flex flex-col bg-white rounded-lg overflow-hidden border border-slate-200">
      {/* 3D Canvas Area */}
      <div className="relative flex-1 cursor-grab active:cursor-grabbing bg-white">
        <canvas
          ref={canvasRef}
          width={800}
          height={480}
          className="w-full h-full object-contain"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        />

        {/* Top-Right Viewport Controls & Entropy Heatmap Toggle */}
        <div className="absolute top-3 right-3 flex flex-col items-end gap-2 font-mono">
          <div className="text-right pointer-events-none text-xs text-slate-500">
            <div>TIME-EVOLVING VISUAL TRUTH</div>
            <div className="text-sky-700 font-semibold">BLENDER SIMULATION ZONE · ACTIVE</div>
          </div>

          <button
            type="button"
            onClick={() => setShowEntropyHeatmap((prev) => !prev)}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] rounded border transition-colors cursor-pointer ${
              showEntropyHeatmap
                ? 'bg-rose-50 border-rose-300 text-rose-800 hover:bg-rose-100 font-semibold'
                : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
            }`}
            title="Toggle spatial bifurcation volatility Entropy Heatmap overlay"
          >
            <Flame className={`w-3.5 h-3.5 ${showEntropyHeatmap ? 'text-rose-600' : 'text-slate-400'}`} />
            <span>ENTROPY HEATMAP: {showEntropyHeatmap ? 'ON' : 'OFF'}</span>
            {showEntropyHeatmap ? (
              <Eye className="w-3 h-3 text-rose-600 ml-0.5" />
            ) : (
              <EyeOff className="w-3 h-3 text-slate-400 ml-0.5" />
            )}
          </button>
        </div>

        {/* Layer Cross-Section Panel (Bottom-Left) */}
        <div className="absolute bottom-4 left-3 text-[11px] font-mono text-slate-600 space-y-1 bg-white/95 p-2.5 rounded border border-slate-200 tabular-nums shadow-xs">
          <div className="text-slate-900 font-semibold mb-1">INTERNAL ACCRETION LAYERS</div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />
            <span>
              Core: {snapshot.planetary_layers.core.radius_km} km ({snapshot.planetary_layers.core.dominant_compounds[0]})
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-orange-600 inline-block" />
            <span>
              Mantle: {snapshot.planetary_layers.mantle.radius_km} km ({snapshot.planetary_layers.mantle.dominant_compounds[0]})
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-sky-600 inline-block" />
            <span>
              Crust: {snapshot.planetary_layers.crust.radius_km} km ({snapshot.planetary_layers.crust.dominant_compounds[0]})
            </span>
          </div>
        </div>

        {/* Entropy Heatmap Legend & Volatility Telemetry (Bottom-Right) */}
        {showEntropyHeatmap && (
          <div className="absolute bottom-4 right-3 w-64 bg-white/95 p-3 rounded border border-slate-200 font-mono text-[11px] text-slate-700 space-y-2 tabular-nums shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">
                ENTROPY HEATMAP SCALE
              </span>
              <span className={`text-[10px] font-semibold ${volatilityState.color}`}>
                {volatilityState.label}
              </span>
            </div>

            {/* Discrete Thermal Ramp */}
            <div>
              <div
                className="h-2 w-full rounded-sm border border-slate-200"
                style={{
                  background:
                    'linear-gradient(90deg, rgba(8,145,178,0.8) 0%, rgba(217,119,6,0.88) 45%, rgba(234,88,12,0.94) 72%, rgba(225,29,72,0.98) 100%)',
                }}
              />
              <div className="flex justify-between text-[9px] text-slate-500 mt-1">
                <span>0.00 LOW</span>
                <span>0.50 MOD</span>
                <span>1.00 EXTREME</span>
              </div>
            </div>

            {/* Numeric Metrics Row */}
            <div className="grid grid-cols-3 gap-2 pt-1.5 border-t border-slate-200">
              <div>
                <div className="text-[9px] text-slate-500 uppercase">PEAK V</div>
                <div className="text-xs font-bold text-rose-700">{heatmapData.peakVolatility.toFixed(3)}</div>
              </div>
              <div>
                <div className="text-[9px] text-slate-500 uppercase">MEAN S</div>
                <div className="text-xs font-bold text-amber-700">{heatmapData.meanEntropy.toFixed(2)}</div>
              </div>
              <div>
                <div className="text-[9px] text-slate-500 uppercase">HOTSPOTS</div>
                <div className="text-xs font-bold text-slate-900">{heatmapData.extremeZoneCount}</div>
              </div>
            </div>

            {/* Opacity Control */}
            <div className="flex items-center gap-2 pt-1 border-t border-slate-200">
              <span className="text-[9px] text-slate-500 uppercase shrink-0">INTENSITY</span>
              <input
                type="range"
                min="0.25"
                max="1.0"
                step="0.05"
                value={heatmapOpacity}
                onChange={(e) => setHeatmapOpacity(Number(e.target.value))}
                className="flex-1 h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-rose-600"
              />
              <span className="text-[10px] text-slate-600 w-7 text-right">
                {Math.round(heatmapOpacity * 100)}%
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Blender Simulation Zone: Time Scrubbing & Baking Deck */}
      <div className="border-t border-slate-200 bg-slate-50 px-4 py-3 flex items-center gap-4">
        <button
          onClick={onTogglePlay}
          className="px-3 py-1.5 text-xs font-mono font-medium rounded bg-sky-600 hover:bg-sky-700 text-white transition-colors cursor-pointer"
        >
          {isPlaying ? 'PAUSE BAKE' : 'RUN SIMULATION'}
        </button>

        <div className="flex-1 flex items-center gap-3 tabular-nums">
          <span className="text-xs font-mono text-slate-600">
            FRAME {currentTimestep} / {maxTimestep}
          </span>
          <input
            type="range"
            min="0"
            max={maxTimestep || 1}
            value={currentTimestep}
            onChange={(e) => onScrubTimestep?.(Number(e.target.value))}
            className="flex-1 h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-sky-600"
          />
        </div>

        <div className="text-[11px] font-mono text-slate-500 flex items-center gap-2">
          <span>SIM ZONE: CACHED</span>
        </div>
      </div>
    </div>
  );
};
