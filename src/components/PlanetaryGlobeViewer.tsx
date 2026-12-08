import React, { useRef, useEffect, useState, useMemo } from 'react';
import { CounterfactualBranch, SimulationSnapshot } from '../types/simulation.ts';
import {
  Globe,
  PieChart,
  Focus,
  Play,
  Pause,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Compass,
  Sliders,
  Flame,
  Radio,
  Sparkles,
  Info
} from 'lucide-react';
import { cosmicAudio } from '../utils/audio.ts';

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

type ViewMode = 'full_globe' | 'quadrant_slice' | 'core_focus';
type ActiveLayerFocus = 'all' | 'atmosphere' | 'crust' | 'mantle' | 'core';

export const PlanetaryGlobeViewer: React.FC<PlanetaryGlobeViewerProps> = ({
  snapshot,
  onScrubTimestep,
  maxTimestep,
  currentTimestep,
  isPlaying,
  onTogglePlay,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // 3D Orbital & Display State
  const rotRef = useRef({ x: 0.35, y: 0.8 });
  const zoomRef = useRef(1.0);
  const isDraggingRef = useRef(false);
  const lastMouseRef = useRef({ x: 0, y: 0 });

  // Interactive controls
  const [viewMode, setViewMode] = useState<ViewMode>('quadrant_slice');
  const [sliceAngle, setSliceAngle] = useState<number>(90); // 0 to 180 degrees cutaway
  const [activeLayerFocus, setActiveLayerFocus] = useState<ActiveLayerFocus>('all');
  const [showMagnetosphere, setShowMagnetosphere] = useState<boolean>(true);
  const [showConvectionPlumes, setShowConvectionPlumes] = useState<boolean>(true);
  const [showAuroras, setShowAuroras] = useState<boolean>(true);
  const [isAutoRotating, setIsAutoRotating] = useState<boolean>(true);

  // Handle Drag / Orbit
  const handleMouseDown = (e: React.MouseEvent) => {
    isDraggingRef.current = true;
    lastMouseRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - lastMouseRef.current.x;
    const dy = e.clientY - lastMouseRef.current.y;
    rotRef.current.y += dx * 0.007;
    rotRef.current.x = Math.max(-1.45, Math.min(1.45, rotRef.current.x + dy * 0.007));
    lastMouseRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseUp = () => {
    isDraggingRef.current = false;
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const zoomDelta = e.deltaY * -0.001;
    zoomRef.current = Math.max(0.65, Math.min(2.1, zoomRef.current + zoomDelta));
  };

  // Zoom buttons
  const handleZoomIn = () => {
    zoomRef.current = Math.min(2.1, zoomRef.current + 0.15);
  };
  const handleZoomOut = () => {
    zoomRef.current = Math.max(0.65, zoomRef.current - 0.15);
  };
  const handleResetView = () => {
    rotRef.current = { x: 0.35, y: 0.8 };
    zoomRef.current = 1.0;
  };

  // Pre-calculate physical layer ratios
  const layerData = useMemo(() => {
    const layers = snapshot.planetary_layers;
    const crustR = layers.crust.radius_km || 6371;
    const coreR = layers.core.radius_km || 2200;
    const mantleR = layers.mantle.radius_km || 4900;

    const coreRatio = Math.min(0.55, Math.max(0.2, coreR / crustR));
    const mantleRatio = Math.min(0.92, Math.max(coreRatio + 0.15, mantleR / crustR));

    return {
      crustRadiusKm: crustR,
      coreRadiusKm: coreR,
      mantleRadiusKm: mantleR,
      coreRatio,
      mantleRatio,
      dynamoOn: snapshot.atmosphere.bow_shock_standoff_km > 5000,
      retentionFraction: snapshot.atmosphere.retention_fraction,
      surfacePressure: snapshot.atmosphere.surface_pressure_bar,
      hasBiomes: snapshot.biomes.length > 0,
      isAzure: snapshot.timestep > 20,
    };
  }, [snapshot]);

  useEffect(() => {
    let animId: number;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let tick = 0;

    const render = () => {
      tick += 1;
      const now = Date.now();

      // Auto-rotation if enabled and not dragging
      if (isAutoRotating && !isDraggingRef.current) {
        rotRef.current.y += 0.003;
      }

      // Responsive resolution matching display bounds
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      const targetWidth = Math.floor(rect.width * dpr);
      const targetHeight = Math.floor(rect.height * dpr);

      if (canvas.width !== targetWidth || canvas.height !== targetHeight) {
        canvas.width = targetWidth;
        canvas.height = targetHeight;
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      const w = rect.width;
      const h = rect.height;
      const cx = w / 2;
      const cy = h / 2;
      const baseRadius = Math.min(w, h) * 0.31 * zoomRef.current;

      const coreRadius = baseRadius * layerData.coreRatio;
      const mantleRadius = baseRadius * layerData.mantleRatio;
      const crustRadius = baseRadius;

      const rx = rotRef.current.x;
      const ry = rotRef.current.y;

      // 1. Deep Space Stellar Background
      ctx.fillStyle = '#040711';
      ctx.fillRect(0, 0, w, h);

      // Starfield with subtle magnitude scintillation
      for (let i = 0; i < 55; i++) {
        const sx = ((i * 127) % Math.floor(w || 800));
        const sy = ((i * 181) % Math.floor(h || 600));
        const flicker = 0.3 + 0.4 * Math.sin(tick * 0.03 + i);
        ctx.fillStyle = `rgba(180, 210, 255, ${flicker})`;
        ctx.fillRect(sx, sy, 1.2, 1.2);
      }

      // 2. Open Toroidal Magnetosphere & Solar Wind Bow Shock
      if (showMagnetosphere && layerData.dynamoOn) {
        const bowRadius = baseRadius * 1.62;
        const standoffKm = snapshot.atmosphere.bow_shock_standoff_km;
        const dipoleStrength = snapshot.atmosphere.magnetic_dipole_moment;

        // Magnetospheric Field Lines (Toroidal Dipole Loop)
        ctx.save();
        ctx.lineWidth = 1.2;
        const numRings = 5;
        for (let r = 0; r < numRings; r++) {
          const spread = 0.65 + r * 0.22;
          const alpha = 0.08 + (r / numRings) * 0.12;
          ctx.strokeStyle = `rgba(56, 189, 248, ${alpha})`;

          ctx.beginPath();
          ctx.ellipse(
            cx,
            cy,
            baseRadius * spread * 1.5,
            baseRadius * spread * 0.85,
            rx * 0.35,
            0,
            Math.PI * 2
          );
          ctx.stroke();
        }

        // Parabolic Solar Wind Bow Shock Arc
        ctx.beginPath();
        const shockGrad = ctx.createLinearGradient(cx - bowRadius * 1.1, cy, cx - baseRadius, cy);
        shockGrad.addColorStop(0, 'rgba(56, 189, 248, 0.7)');
        shockGrad.addColorStop(0.5, 'rgba(125, 211, 252, 0.4)');
        shockGrad.addColorStop(1, 'rgba(14, 165, 233, 0.05)');
        ctx.strokeStyle = shockGrad;
        ctx.lineWidth = 2.4;
        ctx.arc(cx - baseRadius * 0.55, cy, bowRadius, -Math.PI * 0.46, Math.PI * 0.46);
        ctx.stroke();

        // Magnetic Cusp Radiance
        const cuspGrad = ctx.createRadialGradient(cx, cy, baseRadius, cx, cy, bowRadius);
        cuspGrad.addColorStop(0, 'rgba(56, 189, 248, 0.12)');
        cuspGrad.addColorStop(0.8, 'rgba(14, 165, 233, 0.03)');
        cuspGrad.addColorStop(1, 'rgba(14, 165, 233, 0)');
        ctx.fillStyle = cuspGrad;
        ctx.beginPath();
        ctx.arc(cx, cy, bowRadius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 3. Render Globe Body with Slicer Support
      const isSliced = viewMode === 'quadrant_slice';
      const isCoreOnly = viewMode === 'core_focus';

      // Slicer cut range in spherical yaw: sliceAngle defines how much is cut out
      // e.g. 90deg slice cuts from 0 to 90deg relative to viewing yaw
      const cutRad = (sliceAngle * Math.PI) / 180;

      // Outer Shell Base Gradient
      const planetGrad = ctx.createRadialGradient(
        cx - baseRadius * 0.35,
        cy - baseRadius * 0.35,
        baseRadius * 0.08,
        cx,
        cy,
        baseRadius
      );

      if (layerData.hasBiomes) {
        planetGrad.addColorStop(0, '#7dd3fc');
        planetGrad.addColorStop(0.35, '#0284c7');
        planetGrad.addColorStop(0.7, '#0f3a60');
        planetGrad.addColorStop(1, '#051329');
      } else if (layerData.isAzure) {
        planetGrad.addColorStop(0, '#93c5fd');
        planetGrad.addColorStop(0.42, '#2563eb');
        planetGrad.addColorStop(0.8, '#1e3a8a');
        planetGrad.addColorStop(1, '#0b1330');
      } else {
        planetGrad.addColorStop(0, '#fdba74');
        planetGrad.addColorStop(0.4, '#ea580c');
        planetGrad.addColorStop(0.8, '#7c2d12');
        planetGrad.addColorStop(1, '#250d06');
      }

      // If sliced, we render the uncut outer crust surface, then draw the cut interior
      ctx.save();

      if (isSliced) {
        // Cutout mask: We only draw the outer surface for the remaining angle (2PI - cutRad)
        ctx.beginPath();
        // Draw the uncut sphere sector
        ctx.arc(cx, cy, crustRadius, -Math.PI / 2 + cutRad, -Math.PI / 2, false);
        ctx.lineTo(cx, cy);
        ctx.closePath();
        ctx.fillStyle = planetGrad;
        ctx.fill();
        ctx.clip();
      } else if (!isCoreOnly) {
        // Full sphere
        ctx.beginPath();
        ctx.arc(cx, cy, crustRadius, 0, Math.PI * 2);
        ctx.fillStyle = planetGrad;
        ctx.fill();
        ctx.clip();
      }

      // Surface bands & Convective Plumes on exterior crust
      if (!isCoreOnly) {
        for (let lat = -6; lat <= 6; lat++) {
          const yNorm = lat / 7;
          const py = cy + yNorm * crustRadius * 0.92 + Math.sin(rx) * 16;
          const bandWidth = Math.sqrt(Math.max(0, crustRadius * crustRadius - (py - cy) ** 2));

          if (bandWidth > 6) {
            ctx.beginPath();
            const wavePhase = ry * 1.8 + lat * 0.55;
            ctx.fillStyle = lat % 2 === 0
              ? (layerData.hasBiomes ? 'rgba(56, 189, 248, 0.24)' : 'rgba(255, 255, 255, 0.14)')
              : (layerData.hasBiomes ? 'rgba(34, 197, 94, 0.22)' : 'rgba(180, 83, 9, 0.26)');

            ctx.ellipse(
              cx + Math.sin(wavePhase) * 14,
              py,
              bandWidth,
              crustRadius * 0.13 * Math.cos(rx),
              0,
              0,
              Math.PI * 2
            );
            ctx.fill();
          }
        }

        // Active Biome Metabolic Sites
        if (snapshot.biomes.length > 0) {
          snapshot.biomes.forEach((biome, idx) => {
            const bAngle = ry + idx * (Math.PI * 2 / snapshot.biomes.length);
            const bx = cx + Math.cos(bAngle) * (crustRadius * 0.65);
            const by = cy + Math.sin(bAngle) * (crustRadius * 0.38) * Math.cos(rx);

            if (Math.sin(bAngle) > -0.2) {
              ctx.beginPath();
              ctx.arc(bx, by, 7 + biome.active_metabolic_loops * 1.6, 0, Math.PI * 2);
              ctx.fillStyle = biome.energy_source === 'photonic_harmonic'
                ? 'rgba(56, 189, 248, 0.9)'
                : biome.energy_source === 'piezoelectric'
                ? 'rgba(192, 132, 252, 0.9)'
                : 'rgba(52, 211, 153, 0.9)';
              ctx.fill();

              // Pulsating metabolic ring
              ctx.beginPath();
              ctx.arc(bx, by, 12 + Math.sin(now * 0.005 + idx) * 3.5, 0, Math.PI * 2);
              ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
              ctx.lineWidth = 1;
              ctx.stroke();
            }
          });
        }

        // 3D Lighting / Shading overlay
        const shadowGrad = ctx.createRadialGradient(
          cx - crustRadius * 0.4,
          cy - crustRadius * 0.4,
          crustRadius * 0.2,
          cx + crustRadius * 0.5,
          cy + crustRadius * 0.5,
          crustRadius * 1.25
        );
        shadowGrad.addColorStop(0, 'rgba(0,0,0,0)');
        shadowGrad.addColorStop(0.65, 'rgba(3, 7, 18, 0.35)');
        shadowGrad.addColorStop(1, 'rgba(3, 7, 18, 0.95)');
        ctx.fillStyle = shadowGrad;
        ctx.beginPath();
        ctx.arc(cx, cy, crustRadius, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore(); // Restore outer shell clip

      // 4. CUTAWAY LAYER SLICER: Render Exposed Interior Quadrant
      if (isSliced || isCoreOnly) {
        ctx.save();

        // Cut quadrant wedge path: from -PI/2 to -PI/2 + cutRad
        const startAngle = -Math.PI / 2;
        const endAngle = -Math.PI / 2 + cutRad;

        // Draw Wedge Cross-Section Layers: Mantle then Core
        // Layer 1: Exposed Mantle Convection Shelf
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, isCoreOnly ? coreRadius * 1.3 : mantleRadius, startAngle, endAngle);
        ctx.closePath();

        const mantleGrad = ctx.createRadialGradient(cx, cy, coreRadius, cx, cy, mantleRadius);
        mantleGrad.addColorStop(0, '#f97316'); // Core-mantle boundary (high heat)
        mantleGrad.addColorStop(0.45, '#c2410c'); // Convective olivine matrix
        mantleGrad.addColorStop(0.85, '#78350f'); // Perovskite-spinel upper mantle
        mantleGrad.addColorStop(1, '#451a03'); // Lithosphere transition
        ctx.fillStyle = mantleGrad;
        ctx.fill();

        // Animate Convection Plumes inside Mantle if enabled
        if (showConvectionPlumes && !isCoreOnly) {
          const plumeCount = 6;
          for (let p = 0; p < plumeCount; p++) {
            const pFrac = (p + 0.5) / plumeCount;
            const pTheta = startAngle + pFrac * cutRad;
            // Radial oscillation at 1.618 Hz phi harmonic
            const phiCycle = (now * 0.001 * 1.618 * 2 * Math.PI + p * 1.618) % (2 * Math.PI);
            const rDist = coreRadius + (mantleRadius - coreRadius) * (0.2 + 0.6 * ((Math.sin(phiCycle) + 1) / 2));

            const px = cx + Math.cos(pTheta) * rDist;
            const py = cy + Math.sin(pTheta) * rDist;

            ctx.beginPath();
            ctx.arc(px, py, 3.5, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(253, 224, 71, 0.85)';
            ctx.fill();

            // Thermal trail
            ctx.beginPath();
            ctx.moveTo(cx + Math.cos(pTheta) * (coreRadius + 2), cy + Math.sin(pTheta) * (coreRadius + 2));
            ctx.lineTo(px, py);
            ctx.strokeStyle = 'rgba(249, 115, 22, 0.4)';
            ctx.lineWidth = 1.8;
            ctx.stroke();
          }
        }

        // Layer 2: Exposed Core Sphere & Hexagonal Crystalline Matrix
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, coreRadius, startAngle, endAngle);
        ctx.closePath();

        const coreGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreRadius);
        coreGrad.addColorStop(0, '#ffffff'); // Center singularity / super-heated Fe-Ni
        coreGrad.addColorStop(0.3, '#fef08a'); // High-pressure liquid outer core
        coreGrad.addColorStop(0.7, '#eab308'); // Hexagonal dynamic crystalline alloy
        coreGrad.addColorStop(1, '#ca8a04'); // CMB boundary
        ctx.fillStyle = coreGrad;
        ctx.fill();

        // Core Micro-crystalline Lattice (Hexagonal Lattice Overlay)
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
        ctx.lineWidth = 0.8;
        const hexStep = 14;
        for (let hx = -coreRadius; hx <= coreRadius; hx += hexStep) {
          for (let hy = -coreRadius; hy <= coreRadius; hy += hexStep) {
            const hDist = Math.sqrt(hx * hx + hy * hy);
            if (hDist < coreRadius * 0.85) {
              const hTheta = Math.atan2(hy, hx);
              // Check if inside slice wedge
              let normTheta = hTheta;
              if (normTheta < startAngle) normTheta += Math.PI * 2;
              if (normTheta >= startAngle && normTheta <= endAngle) {
                const hpx = cx + hx;
                const hpy = cy + hy;
                ctx.beginPath();
                ctx.arc(hpx, hpy, 1.2, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(254, 240, 138, 0.7)';
                ctx.fill();
              }
            }
          }
        }

        // Slicer Boundary Cut Planes (Beveled Rim Lines)
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.75)';
        ctx.lineWidth = 1.5;

        // Cut plane line 1 (startAngle)
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(startAngle) * crustRadius, cy + Math.sin(startAngle) * crustRadius);
        ctx.stroke();

        // Cut plane line 2 (endAngle)
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(endAngle) * crustRadius, cy + Math.sin(endAngle) * crustRadius);
        ctx.stroke();

        // Layer depth demarcation arcs
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.setLineDash([2, 3]);
        ctx.beginPath();
        ctx.arc(cx, cy, coreRadius, startAngle, endAngle);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(cx, cy, mantleRadius, startAngle, endAngle);
        ctx.stroke();
        ctx.setLineDash([]);

        // Interactive Layer Highlights if selected
        if (activeLayerFocus === 'core') {
          ctx.beginPath();
          ctx.arc(cx, cy, coreRadius, startAngle, endAngle);
          ctx.strokeStyle = '#facc15';
          ctx.lineWidth = 2.5;
          ctx.stroke();
        } else if (activeLayerFocus === 'mantle') {
          ctx.beginPath();
          ctx.arc(cx, cy, mantleRadius, startAngle, endAngle);
          ctx.strokeStyle = '#f97316';
          ctx.lineWidth = 2.5;
          ctx.stroke();
        } else if (activeLayerFocus === 'crust') {
          ctx.beginPath();
          ctx.arc(cx, cy, crustRadius, startAngle, endAngle);
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 2.5;
          ctx.stroke();
        }

        ctx.restore();
      }

      // 5. Dynamic Polar Auroral Ovals & Magnetic Cusps
      if (showAuroras && layerData.dynamoOn) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';

        const northPoleY = cy - crustRadius * 0.88 * Math.cos(rx);
        const southPoleY = cy + crustRadius * 0.88 * Math.cos(rx);

        // North Auroral Oval
        const auroraWave = Math.sin(now * 0.003) * 4;
        const auroraRadiusX = crustRadius * 0.32;
        const auroraRadiusY = crustRadius * 0.12 * Math.cos(rx);

        const auroraNorthGrad = ctx.createRadialGradient(
          cx,
          northPoleY,
          auroraRadiusX * 0.2,
          cx,
          northPoleY,
          auroraRadiusX
        );
        auroraNorthGrad.addColorStop(0, 'rgba(56, 189, 248, 0)');
        auroraNorthGrad.addColorStop(0.5, 'rgba(52, 211, 153, 0.45)'); // Emerald 557nm O2 emission
        auroraNorthGrad.addColorStop(0.8, 'rgba(56, 189, 248, 0.6)'); // Azure 462nm harmonic emission
        auroraNorthGrad.addColorStop(1, 'rgba(168, 85, 247, 0)');

        ctx.fillStyle = auroraNorthGrad;
        ctx.beginPath();
        ctx.ellipse(cx, northPoleY + auroraWave, auroraRadiusX, auroraRadiusY, 0, 0, Math.PI * 2);
        ctx.fill();

        // South Auroral Oval
        const auroraSouthGrad = ctx.createRadialGradient(
          cx,
          southPoleY,
          auroraRadiusX * 0.2,
          cx,
          southPoleY,
          auroraRadiusX
        );
        auroraSouthGrad.addColorStop(0, 'rgba(56, 189, 248, 0)');
        auroraSouthGrad.addColorStop(0.5, 'rgba(52, 211, 153, 0.38)');
        auroraSouthGrad.addColorStop(0.8, 'rgba(56, 189, 248, 0.5)');
        auroraSouthGrad.addColorStop(1, 'rgba(168, 85, 247, 0)');

        ctx.fillStyle = auroraSouthGrad;
        ctx.beginPath();
        ctx.ellipse(cx, southPoleY - auroraWave, auroraRadiusX, auroraRadiusY, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      }

      // 6. Atmospheric Exosphere & Rayleigh Limb Scattering
      const atmoGrad = ctx.createRadialGradient(
        cx,
        cy,
        crustRadius * 0.97,
        cx,
        cy,
        crustRadius * 1.16
      );
      atmoGrad.addColorStop(0, 'rgba(56, 189, 248, 0.55)');
      atmoGrad.addColorStop(0.35, 'rgba(56, 189, 248, 0.25)');
      atmoGrad.addColorStop(0.7, 'rgba(14, 165, 233, 0.08)');
      atmoGrad.addColorStop(1, 'rgba(14, 165, 233, 0)');

      ctx.fillStyle = atmoGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, crustRadius * 1.16, 0, Math.PI * 2);
      ctx.fill();

      // Telemetry HUD overlay in canvas corner
      ctx.font = '10px monospace';
      ctx.fillStyle = 'rgba(148, 163, 184, 0.85)';
      ctx.fillText(`EQUATORIAL RADIUS: ${layerData.crustRadiusKm} KM`, 16, 24);
      ctx.fillText(`ATMOS RETENTION: ${(layerData.retentionFraction * 100).toFixed(1)}%`, 16, 40);
      ctx.fillText(`BOW SHOCK STANDOFF: ${snapshot.atmosphere.bow_shock_standoff_km} KM`, 16, 56);
      ctx.fillText(`CONVECTION RESONANCE: 1.618 Hz (φ-RATIO)`, 16, 72);
      if (isSliced) {
        ctx.fillText(`SLICER CUTAWAY: ${sliceAngle}° EXPOSURE`, 16, 88);
      }

      ctx.restore();
      animId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, [
    snapshot,
    viewMode,
    sliceAngle,
    activeLayerFocus,
    showMagnetosphere,
    showConvectionPlumes,
    showAuroras,
    isAutoRotating,
    layerData,
  ]);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full flex flex-col bg-slate-950 rounded-lg overflow-hidden border border-slate-800/80 font-mono"
    >
      {/* Top Floating Control Bar */}
      <div className="absolute top-3 left-3 right-3 z-10 flex flex-wrap items-center justify-between gap-2 pointer-events-auto">
        {/* Mode Selector Tabs */}
        <div className="flex items-center gap-1 bg-slate-900/90 p-1 rounded-xl border border-slate-800/80 backdrop-blur-xl shadow-2xl text-xs">
          <button
            onClick={() => {
              cosmicAudio.playClick();
              setViewMode('quadrant_slice');
            }}
            className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 text-xs ${
              viewMode === 'quadrant_slice'
                ? 'bg-sky-500 text-slate-950 font-bold shadow-md shadow-sky-950/50'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <PieChart className="w-3.5 h-3.5" />
            <span>QUADRANT SLICER</span>
          </button>
          <button
            onClick={() => {
              cosmicAudio.playClick();
              setViewMode('full_globe');
            }}
            className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 text-xs ${
              viewMode === 'full_globe'
                ? 'bg-sky-500 text-slate-950 font-bold shadow-md shadow-sky-950/50'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>WHOLE GLOBE</span>
          </button>
          <button
            onClick={() => {
              cosmicAudio.playClick();
              setViewMode('core_focus');
            }}
            className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 text-xs ${
              viewMode === 'core_focus'
                ? 'bg-sky-500 text-slate-950 font-bold shadow-md shadow-sky-950/50'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <Focus className="w-3.5 h-3.5" />
            <span>CORE ZOOM</span>
          </button>
        </div>

        {/* Feature Toggles & View Nav */}
        <div className="flex items-center gap-1.5 bg-slate-900/90 p-1 rounded-xl border border-slate-800/80 backdrop-blur-xl shadow-2xl text-xs">
          <button
            onClick={() => setShowMagnetosphere(!showMagnetosphere)}
            className={`px-2.5 py-1.5 rounded-lg text-xs transition-all flex items-center gap-1.5 ${
              showMagnetosphere
                ? 'bg-sky-950/90 text-sky-300 border border-sky-700/80 shadow-sm'
                : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800/40'
            }`}
            title="Toggle Magnetospheric Bow Shock & Dipole Field"
          >
            <Radio className="w-3.5 h-3.5 text-sky-400" />
            <span>FIELD</span>
          </button>
          <button
            onClick={() => setShowConvectionPlumes(!showConvectionPlumes)}
            className={`px-2.5 py-1.5 rounded-lg text-xs transition-all flex items-center gap-1.5 ${
              showConvectionPlumes
                ? 'bg-amber-950/90 text-amber-300 border border-amber-700/80 shadow-sm'
                : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800/40'
            }`}
            title="Toggle 1.618 Hz Convection Plumes"
          >
            <Flame className="w-3.5 h-3.5 text-amber-400" />
            <span>PLUMES</span>
          </button>
          <button
            onClick={() => setShowAuroras(!showAuroras)}
            className={`px-2.5 py-1.5 rounded-lg text-xs transition-all flex items-center gap-1.5 ${
              showAuroras
                ? 'bg-emerald-950/90 text-emerald-300 border border-emerald-700/80 shadow-sm'
                : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800/40'
            }`}
            title="Toggle Polar Auroral Cusps"
          >
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>AURORAS</span>
          </button>
          <button
            onClick={() => setIsAutoRotating(!isAutoRotating)}
            className={`px-2.5 py-1.5 rounded-lg text-xs transition-all flex items-center gap-1.5 ${
              isAutoRotating
                ? 'bg-indigo-950/90 text-indigo-300 border border-indigo-700/80 shadow-sm'
                : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800/40'
            }`}
            title="Toggle Planetary Auto-Rotation"
          >
            <Compass className="w-3.5 h-3.5 text-indigo-400" />
            <span>ROTATION</span>
          </button>

          <div className="h-4 w-px bg-slate-800 mx-0.5" />

          {/* Zoom controls */}
          <button
            onClick={handleZoomIn}
            className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center transition-colors active:scale-95"
            title="Zoom In"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleZoomOut}
            className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center transition-colors active:scale-95"
            title="Zoom Out"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleResetView}
            className="px-2 py-1 text-[11px] rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition-colors flex items-center gap-1 active:scale-95"
            title="Reset Orientation"
          >
            <RotateCcw className="w-3 h-3" />
            <span>RESET</span>
          </button>
        </div>
      </div>

      {/* 3D Canvas Area */}
      <div
        className="relative flex-1 cursor-grab active:cursor-grabbing overflow-hidden"
        onWheel={handleWheel}
      >
        <canvas
          ref={canvasRef}
          className="w-full h-full block"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        />

        {/* Floating Slicer Angle Slider (Visible in Slicer mode) */}
        {viewMode === 'quadrant_slice' && (
          <div className="absolute top-14 left-3 z-10 bg-slate-900/85 backdrop-blur-md p-2 rounded border border-slate-800 text-[11px] flex items-center gap-2.5">
            <span className="text-slate-400">CUTAWAY:</span>
            <input
              type="range"
              min="30"
              max="160"
              value={sliceAngle}
              onChange={(e) => setSliceAngle(Number(e.target.value))}
              className="w-24 h-1 bg-slate-700 rounded appearance-none cursor-pointer accent-sky-400"
            />
            <span className="text-sky-400 font-bold w-7 text-right">{sliceAngle}°</span>
          </div>
        )}

        {/* Layer Cross-Section Telemetry Inspector Cards */}
        <div className="absolute bottom-3 left-3 z-10 text-[11px] font-mono text-slate-400 space-y-1.5 bg-slate-900/90 backdrop-blur-md p-3 rounded-lg border border-slate-800 shadow-xl max-w-sm">
          <div className="flex items-center justify-between border-b border-slate-800 pb-1 mb-1">
            <span className="text-slate-300 font-semibold tracking-wider uppercase text-[10px]">
              PLANETARY INTERIOR STRATIGRAPHY
            </span>
            <span className="text-[10px] text-sky-400 font-bold">ACC 100%</span>
          </div>

          {/* Core Layer Card */}
          <div
            onClick={() => setActiveLayerFocus(activeLayerFocus === 'core' ? 'all' : 'core')}
            className={`p-1.5 rounded cursor-pointer transition-all border ${
              activeLayerFocus === 'core'
                ? 'bg-amber-950/60 border-amber-500 text-amber-200'
                : 'bg-slate-950/60 border-slate-800/80 hover:border-slate-700'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse inline-block" />
                <span className="font-semibold text-slate-200">INNER CORE ALLOY</span>
              </div>
              <span className="text-amber-400 font-bold">{snapshot.planetary_layers.core.radius_km} km</span>
            </div>
            <div className="text-[10px] text-slate-400 mt-0.5">
              T: <span className="text-slate-300">{snapshot.planetary_layers.core.mean_temperature_k}K</span> · P: <span className="text-slate-300">{snapshot.planetary_layers.core.mean_pressure_gpa} GPa</span> · Fe-Ni Hexagonal Alloy
            </div>
          </div>

          {/* Mantle Layer Card */}
          <div
            onClick={() => setActiveLayerFocus(activeLayerFocus === 'mantle' ? 'all' : 'mantle')}
            className={`p-1.5 rounded cursor-pointer transition-all border ${
              activeLayerFocus === 'mantle'
                ? 'bg-orange-950/60 border-orange-500 text-orange-200'
                : 'bg-slate-950/60 border-slate-800/80 hover:border-slate-700'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-orange-600 inline-block" />
                <span className="font-semibold text-slate-200">CONVECTIVE MANTLE</span>
              </div>
              <span className="text-orange-400 font-bold">{snapshot.planetary_layers.mantle.radius_km} km</span>
            </div>
            <div className="text-[10px] text-slate-400 mt-0.5">
              Plumes: <span className="text-slate-300">{snapshot.planetary_layers.mantle.convection_velocity_cm_yr} cm/yr</span> · Perovskite & Olivine Matrix
            </div>
          </div>

          {/* Crust Layer Card */}
          <div
            onClick={() => setActiveLayerFocus(activeLayerFocus === 'crust' ? 'all' : 'crust')}
            className={`p-1.5 rounded cursor-pointer transition-all border ${
              activeLayerFocus === 'crust'
                ? 'bg-sky-950/60 border-sky-500 text-sky-200'
                : 'bg-slate-950/60 border-slate-800/80 hover:border-slate-700'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-sky-500 inline-block" />
                <span className="font-semibold text-slate-200">LITHOSPHERE & CRUST</span>
              </div>
              <span className="text-sky-400 font-bold">{snapshot.planetary_layers.crust.radius_km} km</span>
            </div>
            <div className="text-[10px] text-slate-400 mt-0.5">
              Chiral Tectosilicates · Zeolitic Porous Hydrothermal Basins
            </div>
          </div>
        </div>

        {/* Viewport Top Right Badge */}
        <div className="absolute top-14 right-3 z-10 text-right pointer-events-none text-xs text-slate-400 font-mono hidden sm:block">
          <div>3D PHYSICAL SHADER</div>
          <div className="text-sky-400 font-medium">LAYER SLICER ENGINE // ACTIVE</div>
        </div>
      </div>

      {/* Simulation Timeline Baking & Scrubbing Control Deck */}
      <div className="border-t border-slate-800/80 bg-slate-950/90 backdrop-blur-md px-5 py-3 flex items-center gap-4">
        <button
          onClick={onTogglePlay}
          className={`px-4 py-2 text-xs font-mono font-bold rounded-lg transition-all flex items-center gap-2 shadow-md active:scale-95 ${
            isPlaying
              ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-950/40'
              : 'bg-sky-500 hover:bg-sky-400 text-slate-950 shadow-sky-950/40'
          }`}
        >
          {isPlaying ? (
            <>
              <Pause className="w-3.5 h-3.5 fill-current" />
              <span>PAUSE BAKE</span>
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>RUN SIMULATION</span>
            </>
          )}
        </button>

        <div className="flex-1 flex items-center gap-3 bg-slate-900/60 px-3.5 py-1.5 rounded-lg border border-slate-800/80 shadow-inner">
          <span className="text-xs font-mono text-slate-300 font-semibold whitespace-nowrap">
            FRAME <span className="text-sky-400">{currentTimestep}</span> <span className="text-slate-600">/</span> {maxTimestep}
          </span>
          <input
            type="range"
            min="0"
            max={maxTimestep || 1}
            value={currentTimestep}
            onChange={(e) => onScrubTimestep?.(Number(e.target.value))}
            className="flex-1 h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-sky-400 hover:accent-sky-300"
          />
        </div>

        <div className="text-[11px] font-mono text-slate-400 flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900/60 border border-slate-800/80">
          <span className="text-slate-300 font-medium">SIM ZONE:</span>
          <span className="text-emerald-400 font-semibold">CACHED</span>
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
        </div>
      </div>
    </div>
  );
};

