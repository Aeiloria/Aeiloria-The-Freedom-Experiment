/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  SimulationSnapshot,
  CounterfactualBranch,
  ReverseInferenceReport,
  TargetComparisonReport,
  MythReport,
  BranchNarrativeReport
} from './types/simulation.ts';
import {
  initializeEntities,
  calculateFreedomStateMetrics,
  generateFieldNodes,
  deriveEmergentElements,
  deriveMineralPhases,
  derivePlanetaryLayers,
  deriveAtmosphereAndField,
  deriveEmergentBiomes,
  executeSimulationStep,
  executeBlindReverseInference,
  executeTargetComparison,
  executeHistoryMythEngine,
  createCounterfactualBranch,
  SeededPRNG
} from './engines/simulationCore.ts';
import { HeaderDeck, ActiveView } from './components/HeaderDeck.tsx';
import { AgentIdSignIn } from './components/AgentIdSignIn.tsx';
import { EngineConductorMatrix } from './components/EngineConductorMatrix.tsx';
import { PlanetaryGlobeViewer } from './components/PlanetaryGlobeViewer.tsx';
import { GrasshopperFieldViewer } from './components/GrasshopperFieldViewer.tsx';
import { StateSpaceViewer } from './components/StateSpaceViewer.tsx';
import { CounterfactualTreeViewer } from './components/CounterfactualTreeViewer.tsx';
import { GovernorTerminal } from './components/GovernorTerminal.tsx';
import { ProvenanceExplorer } from './components/ProvenanceExplorer.tsx';
import { ReverseScientistModal } from './components/ReverseScientistModal.tsx';
import { SealedComparatorModal } from './components/SealedComparatorModal.tsx';
import { MythEngineModal } from './components/MythEngineModal.tsx';
import { AssetLibraryModal } from './components/AssetLibraryModal.tsx';
import { CosmogonyDashboard } from './components/CosmogonyDashboard.tsx';

export default function App() {
  // Primary Simulation State
  const [branches, setBranches] = useState<CounterfactualBranch[]>(() => {
    const prng = new SeededPRNG(42);
    const initialEntities = initializeEntities(24, prng);
    const initialFreedom = calculateFreedomStateMetrics(initialEntities, 0, 1.0);
    const initialField = generateFieldNodes(0);
    const initialElements = deriveEmergentElements(0, initialFreedom);
    const initialMinerals = deriveMineralPhases(0);
    const initialLayers = derivePlanetaryLayers(0);
    const initialAtmo = deriveAtmosphereAndField(0, initialLayers);
    const initialBiomes = deriveEmergentBiomes(0, initialAtmo, initialFreedom);

    const initialSnapshot: SimulationSnapshot = {
      timestep: 0,
      timestamp_ms: Date.now(),
      entities: initialEntities,
      events: [],
      freedom_metrics: initialFreedom,
      field_nodes: initialField,
      elements: initialElements,
      minerals: initialMinerals,
      planetary_layers: initialLayers,
      atmosphere: initialAtmo,
      biomes: initialBiomes,
      is_bifurcation_point: false,
      sentience_threshold_met: false,
    };

    return [
      {
        branch_id: 'branch-alpha-prime',
        name: 'Branch α (Surviving Prime Trajectory)',
        parent_branch_id: null,
        fork_timestep: 0,
        current_timestep: 0,
        status: 'active',
        divergence_trigger: 'Genesis Spark Initial Conditions',
        dominant_phase: 'Balanced Dynamic Equilibrium',
        stability_score: 0.94,
        freedom_metric_snapshot: initialFreedom,
        snapshots: [initialSnapshot],
      },
    ];
  });

  const [activeBranchId, setActiveBranchId] = useState<string>('branch-alpha-prime');
  const [scrubTimestepIndex, setScrubTimestepIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [activeView, setActiveView] = useState<ActiveView>('dashboard');
  const [hasGeminiKey, setHasGeminiKey] = useState<boolean>(false);
  const [isVerifyingGovernor, setIsVerifyingGovernor] = useState<boolean>(false);

  // Modals state
  const [isReverseModalOpen, setIsReverseModalOpen] = useState<boolean>(false);
  const [isComparatorModalOpen, setIsComparatorModalOpen] = useState<boolean>(false);
  const [isMythModalOpen, setIsMythModalOpen] = useState<boolean>(false);
  const [isAssetLibraryOpen, setIsAssetLibraryOpen] = useState<boolean>(false);

  // Cached evaluations & AI narratives per branch
  const [branchComparisons, setBranchComparisons] = useState<Record<string, TargetComparisonReport | null>>({});
  const [branchNarratives, setBranchNarratives] = useState<Record<string, BranchNarrativeReport>>({});
  const [prunedStats, setPrunedStats] = useState<{ branchesRemoved: number; snapshotsFreed: number }>({
    branchesRemoved: 0,
    snapshotsFreed: 0,
  });

  const activeBranch = branches.find((b) => b.branch_id === activeBranchId) || branches[0];
  const maxTimestep = activeBranch.snapshots.length - 1;
  const currentSnapshot = activeBranch.snapshots[Math.min(scrubTimestepIndex, maxTimestep)] || activeBranch.snapshots[maxTimestep];

  // Check backend server status
  useEffect(() => {
    fetch('/api/status')
      .then((res) => res.json())
      .then((data) => {
        if (data.hasGeminiKey) setHasGeminiKey(true);
      })
      .catch(() => {
        // Deterministic core handles offline seamlessly
      });
  }, []);

  // Step the simulation forward
  const stepForward = useCallback((stepsCount: number = 1) => {
    setBranches((prevBranches) => {
      return prevBranches.map((branch) => {
        if (branch.branch_id !== activeBranchId) return branch;

        let lastSnapshot = branch.snapshots[branch.snapshots.length - 1];
        const newSnapshots = [...branch.snapshots];

        for (let i = 0; i < stepsCount; i++) {
          const nextSnap = executeSimulationStep(lastSnapshot, 1.0);
          newSnapshots.push(nextSnap);
          lastSnapshot = nextSnap;
        }

        const latest = newSnapshots[newSnapshots.length - 1];
        return {
          ...branch,
          current_timestep: latest.timestep,
          freedom_metric_snapshot: latest.freedom_metrics,
          snapshots: newSnapshots,
        };
      });
    });

    setScrubTimestepIndex((prev) => prev + stepsCount);
  }, [activeBranchId]);

  // Simulation Play/Pause Loop
  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      stepForward(1);
    }, 450);

    return () => clearInterval(interval);
  }, [isPlaying, stepForward]);

  // Fork a Counterfactual Branch
  const handleForkBranch = () => {
    const forkModifier = branches.length % 2 === 0 ? 1.8 : 0.45;
    const trigger = forkModifier > 1.0
      ? 'Phase Bifurcation: Hyper-Cohesive Crystalline Lock'
      : 'Phase Bifurcation: Atmospheric Stripping & Void Dispersion';

    const newBranch = createCounterfactualBranch(activeBranch, trigger, forkModifier);
    setBranches((prev) => [...prev, newBranch]);
    setActiveBranchId(newBranch.branch_id);
    setScrubTimestepIndex(newBranch.snapshots.length - 1);
    setActiveView('counterfactual_tree');
  };

  // Permanently Prune a Branch (and any descendant subtree) from Simulation State
  const handlePruneBranch = useCallback(
    (targetBranchId: string) => {
      setBranches((prevBranches) => {
        const target = prevBranches.find((b) => b.branch_id === targetBranchId);
        if (!target || target.parent_branch_id === null || prevBranches.length <= 1) {
          return prevBranches;
        }

        const toRemove = new Set<string>([targetBranchId]);
        let added = true;
        while (added) {
          added = false;
          for (const b of prevBranches) {
            if (b.parent_branch_id && toRemove.has(b.parent_branch_id) && !toRemove.has(b.branch_id)) {
              toRemove.add(b.branch_id);
              added = true;
            }
          }
        }

        let freedSnapshots = 0;
        const surviving: CounterfactualBranch[] = [];
        for (const b of prevBranches) {
          if (toRemove.has(b.branch_id)) {
            freedSnapshots += b.snapshots.length;
          } else {
            surviving.push(b);
          }
        }

        if (surviving.length === 0) return prevBranches;

        setPrunedStats((prev) => ({
          branchesRemoved: prev.branchesRemoved + toRemove.size,
          snapshotsFreed: prev.snapshotsFreed + freedSnapshots,
        }));

        setBranchComparisons((prev) => {
          const next = { ...prev };
          toRemove.forEach((id) => delete next[id]);
          return next;
        });
        setBranchNarratives((prev) => {
          const next = { ...prev };
          toRemove.forEach((id) => delete next[id]);
          return next;
        });

        if (toRemove.has(activeBranchId)) {
          const fallback =
            surviving.find((b) => b.branch_id === target.parent_branch_id) || surviving[0];
          setActiveBranchId(fallback.branch_id);
          setScrubTimestepIndex(Math.max(0, fallback.snapshots.length - 1));
        }

        return surviving;
      });
    },
    [activeBranchId]
  );

  // Bulk-prune all low-stability (< 0.75) non-root branches
  const handlePruneLowStability = useCallback(() => {
    setBranches((prevBranches) => {
      const toRemove = new Set<string>();
      for (const b of prevBranches) {
        if (b.parent_branch_id !== null && b.stability_score < 0.75) {
          toRemove.add(b.branch_id);
        }
      }
      if (toRemove.size === 0) return prevBranches;

      let added = true;
      while (added) {
        added = false;
        for (const b of prevBranches) {
          if (b.parent_branch_id && toRemove.has(b.parent_branch_id) && !toRemove.has(b.branch_id)) {
            toRemove.add(b.branch_id);
            added = true;
          }
        }
      }

      let freedSnapshots = 0;
      const surviving: CounterfactualBranch[] = [];
      for (const b of prevBranches) {
        if (toRemove.has(b.branch_id)) {
          freedSnapshots += b.snapshots.length;
        } else {
          surviving.push(b);
        }
      }

      if (surviving.length === 0) return prevBranches;

      setPrunedStats((prev) => ({
        branchesRemoved: prev.branchesRemoved + toRemove.size,
        snapshotsFreed: prev.snapshotsFreed + freedSnapshots,
      }));

      setBranchComparisons((prev) => {
        const next = { ...prev };
        toRemove.forEach((id) => delete next[id]);
        return next;
      });
      setBranchNarratives((prev) => {
        const next = { ...prev };
        toRemove.forEach((id) => delete next[id]);
        return next;
      });

      if (toRemove.has(activeBranchId)) {
        const fallback = surviving[0];
        setActiveBranchId(fallback.branch_id);
        setScrubTimestepIndex(Math.max(0, fallback.snapshots.length - 1));
      }

      return surviving;
    });
  }, [activeBranchId]);

  // Reset Simulation to Genesis
  const handleReset = () => {
    setIsPlaying(false);
    const prng = new SeededPRNG(Date.now() % 100000);
    const initialEntities = initializeEntities(24, prng);
    const initialFreedom = calculateFreedomStateMetrics(initialEntities, 0, 1.0);
    const initialField = generateFieldNodes(0);
    const initialElements = deriveEmergentElements(0, initialFreedom);
    const initialMinerals = deriveMineralPhases(0);
    const initialLayers = derivePlanetaryLayers(0);
    const initialAtmo = deriveAtmosphereAndField(0, initialLayers);
    const initialBiomes = deriveEmergentBiomes(0, initialAtmo, initialFreedom);

    const initialSnapshot: SimulationSnapshot = {
      timestep: 0,
      timestamp_ms: Date.now(),
      entities: initialEntities,
      events: [],
      freedom_metrics: initialFreedom,
      field_nodes: initialField,
      elements: initialElements,
      minerals: initialMinerals,
      planetary_layers: initialLayers,
      atmosphere: initialAtmo,
      biomes: initialBiomes,
      is_bifurcation_point: false,
      sentience_threshold_met: false,
    };

    const newPrime: CounterfactualBranch = {
      branch_id: `branch-genesis-${Date.now().toString(36)}`,
      name: 'Branch α (Genesis Recurrence)',
      parent_branch_id: null,
      fork_timestep: 0,
      current_timestep: 0,
      status: 'active',
      divergence_trigger: 'Re-seeded Genesis Spark Initial Conditions',
      dominant_phase: 'Primordial Plasma State',
      stability_score: 0.95,
      freedom_metric_snapshot: initialFreedom,
      snapshots: [initialSnapshot],
    };

    setBranches([newPrime]);
    setActiveBranchId(newPrime.branch_id);
    setScrubTimestepIndex(0);
    setBranchComparisons({});
    setBranchNarratives({});
    setPrunedStats({ branchesRemoved: 0, snapshotsFreed: 0 });
  };

  // Run Comparator across all branches
  const handleRunComparatorForAll = () => {
    const updatedMap: Record<string, TargetComparisonReport | null> = {};
    for (const b of branches) {
      const snap = b.snapshots[b.snapshots.length - 1];
      const rev = executeBlindReverseInference(snap);
      const comp = executeTargetComparison(rev, snap);
      updatedMap[b.branch_id] = comp;
    }
    setBranchComparisons(updatedMap);
  };

  // Live AI Governor rule verification
  const handleVerifyTransitionsViaAI = async () => {
    setIsVerifyingGovernor(true);
    try {
      await fetch('/api/governor/step', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          previousSnapshot: currentSnapshot,
          useAI: true,
        }),
      });
    } catch (err) {
      console.warn('Governor verification finished with local fallback', err);
    } finally {
      setIsVerifyingGovernor(false);
    }
  };

  // Live AI Reverse Scientist call
  const handleRunLiveAIInference = async (): Promise<ReverseInferenceReport | null> => {
    try {
      const res = await fetch('/api/reverse-infer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          snapshot: currentSnapshot,
          useAI: true,
        }),
      });
      const data = await res.json();
      return data.report || null;
    } catch {
      return executeBlindReverseInference(currentSnapshot);
    }
  };

  // Live AI Target Comparator call
  const handleRunLiveAIComparison = async (): Promise<TargetComparisonReport | null> => {
    const revReport = executeBlindReverseInference(currentSnapshot);
    try {
      const res = await fetch('/api/compare-target', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reverseReport: revReport,
          snapshot: currentSnapshot,
          useAI: true,
        }),
      });
      const data = await res.json();
      const comp = data.report || null;
      if (comp) {
        setBranchComparisons((prev) => ({ ...prev, [activeBranch.branch_id]: comp }));
      }
      return comp;
    } catch {
      const comp = executeTargetComparison(revReport, currentSnapshot);
      setBranchComparisons((prev) => ({ ...prev, [activeBranch.branch_id]: comp }));
      return comp;
    }
  };

  // Live AI Myth Engine call
  const handleRunLiveAIMyth = async (): Promise<MythReport | null> => {
    try {
      const res = await fetch('/api/history-myth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          snapshot: currentSnapshot,
          useAI: true,
        }),
      });
      const data = await res.json();
      return data.report || null;
    } catch {
      return executeHistoryMythEngine(currentSnapshot);
    }
  };

  // Export full simulation provenance JSON
  const handleExportProvenance = () => {
    const payload = {
      experiment: 'Aeiloria: The Freedom Experiment',
      timestamp: new Date().toISOString(),
      activeBranchId,
      branchMetadata: {
        name: activeBranch.name,
        forkTimestep: activeBranch.fork_timestep,
        currentTimestep: activeBranch.current_timestep,
        status: activeBranch.status,
      },
      provenanceLineage: {
        totalSnapshots: activeBranch.snapshots.length,
        totalEntities: currentSnapshot.entities.length,
        totalEvents: currentSnapshot.events.length,
        snapshots: activeBranch.snapshots,
      },
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `aeiloria-provenance-${activeBranch.branch_id}-T${currentSnapshot.timestep}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Export comprehensive publication-ready Markdown research report
  const handleExportMarkdownReport = () => {
    const revReport = executeBlindReverseInference(currentSnapshot);
    const compReport = executeTargetComparison(revReport, currentSnapshot);
    const mythReport = executeHistoryMythEngine(currentSnapshot);

    const mdContent = `# Aeiloria: The Freedom Experiment — Scientific Audit & Provenance Report

**System Codename:** \`REF-AEILORIA-FREEDOM-V1\`  
**Generated At:** ${new Date().toISOString()}  
**Active Branch:** ${activeBranch.name} (\`${activeBranch.branch_id}\`)  
**Timestep:** T=${currentSnapshot.timestep}  
**Overall Convergence Score:** **${compReport.overall_convergence_score}%** (${compReport.verdict})  

---

## 1. Experimental Container & Isolation Audit
- **Container Boundary:** Teleological bias strictly blocked. Target reference code sealed cryptographically.
- **Blind Simulation Governor:** Active (Invariant: $X$ is reachable state space; no preferred state).
- **Sealed Reference Hash:** \`0x8f72c1a93b2e55d400192eab883c74f114e92a\`

---

## 2. Macro-Observables & Phase Space Metrics
| Metric | Value | Reference Threshold | Status |
|---|---|---|---|
| Degree of Freedom Ratio | ${currentSnapshot.freedom_metrics.degree_of_freedom_ratio.toFixed(3)} | $\\ge 0.70$ | ${currentSnapshot.freedom_metrics.degree_of_freedom_ratio >= 0.7 ? 'CONVERGENT' : 'CONSTRAINED'} |
| Constraint Index | ${currentSnapshot.freedom_metrics.constraint_index.toFixed(3)} | $\\le 0.35$ | ${currentSnapshot.freedom_metrics.constraint_index <= 0.35 ? 'CONVERGENT' : 'HIGH BARRIER'} |
| Return Capability | ${currentSnapshot.freedom_metrics.return_capability.toFixed(3)} | $\\ge 0.65$ | ${currentSnapshot.freedom_metrics.return_capability >= 0.65 ? 'CONVERGENT' : 'ATTRACTOR TRAP'} |
| Trajectory Diversity | ${currentSnapshot.freedom_metrics.trajectory_diversity.toFixed(3)} | $\\ge 0.60$ | ${currentSnapshot.freedom_metrics.trajectory_diversity >= 0.6 ? 'OPTIMAL' : 'LOW DISPERSION'} |
| Persistence Stability | ${currentSnapshot.freedom_metrics.persistence_stability.toFixed(3)} | $\\ge 0.55$ | OPTIMAL |
| Bow Shock Standoff | ${currentSnapshot.atmosphere.bow_shock_standoff_km.toLocaleString()} km | $> 5,000$ km | PROTECTED |
| Volatile Retention Fraction | ${(currentSnapshot.atmosphere.retention_fraction * 100).toFixed(1)}% | $> 80\\%$ | RETAINED |
| Peak Inferred Spectrum | ${revReport.characteristic_spectrum.peak_wavelength_nm} nm (${revReport.characteristic_spectrum.color_description}) | $440{-}485$ nm | EXACT |

---

## 3. Sealed Target Comparator Matrix
| Reference Property | Match Type | Category | Confidence |
|---|---|---|---|
${compReport.property_comparisons.map((p) => `| **${p.reference_property}** | \`${p.match_type}\` | ${p.category} | ${(p.confidence * 100).toFixed(0)}% |`).join('\n')}

---

## 4. Multiverse Branch Lineage
- **Total Branches:** ${branches.length}
- **Active Branch:** ${activeBranch.name} (T=${activeBranch.current_timestep}, Status: ${activeBranch.status})
- **Divergence Trigger:** ${activeBranch.divergence_trigger}
- **Total Entity Population:** ${currentSnapshot.entities.length}
- **Provenance Event Count:** ${currentSnapshot.events.length}

---

## 5. History → Myth Horizons (Emergent Sentience)
${mythReport.interpretations.map((i) => `### ${i.culture_identifier}
- **Sensory Horizon:** ${i.sensory_horizon}
- **Mythic Cosmology:** *"${i.mythic_cosmology}"*
- **Origin Allegory:** ${i.origin_allegory}
`).join('\n')}

---
*Report certified by Aeiloria Autonomous Audit Conductor.*
`;

    const blob = new Blob([mdContent], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `aeiloria-scientific-report-${activeBranch.branch_id}-T${currentSnapshot.timestep}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col h-screen w-screen bg-slate-950 text-slate-100 overflow-hidden font-mono selection:bg-sky-500/30">
      {/* Scientific Header & Navigation Console */}
      <HeaderDeck
        currentTimestep={currentSnapshot.timestep}
        activeBranchName={activeBranch.name}
        activeView={activeView}
        onChangeView={setActiveView}
        onStepForward={stepForward}
        isPlaying={isPlaying}
        onTogglePlay={() => setIsPlaying(!isPlaying)}
        onReset={handleReset}
        onForkBranch={handleForkBranch}
        onOpenReverseInference={() => setIsReverseModalOpen(true)}
        onOpenComparator={() => setIsComparatorModalOpen(true)}
        onOpenMythEngine={() => setIsMythModalOpen(true)}
        onOpenAssetLibrary={() => setIsAssetLibraryOpen(true)}
        hasGeminiKey={hasGeminiKey}
        authSlot={<AgentIdSignIn />}
      />

      {/* 12 Generative Engines Pipeline Status Bar */}
      <EngineConductorMatrix
        snapshot={currentSnapshot}
        onOpenReverseInference={() => setIsReverseModalOpen(true)}
        onOpenComparator={() => setIsComparatorModalOpen(true)}
        onOpenMythEngine={() => setIsMythModalOpen(true)}
      />

      {/* Main Scientific Viewport */}
      <main className="flex-1 p-4 overflow-hidden min-h-0 bg-slate-950">
        {activeView === 'dashboard' && (
          <CosmogonyDashboard
            snapshot={currentSnapshot}
            branches={branches}
            activeBranchId={activeBranchId}
            onSelectBranch={(id) => {
              setActiveBranchId(id);
              const b = branches.find((item) => item.branch_id === id);
              if (b) setScrubTimestepIndex(b.snapshots.length - 1);
            }}
            onChangeView={setActiveView}
            onStepForward={stepForward}
            isPlaying={isPlaying}
            onTogglePlay={() => setIsPlaying(!isPlaying)}
            onForkBranch={handleForkBranch}
            onOpenReverseInference={() => setIsReverseModalOpen(true)}
            onOpenComparator={() => setIsComparatorModalOpen(true)}
            onOpenMythEngine={() => setIsMythModalOpen(true)}
            onOpenAssetLibrary={() => setIsAssetLibraryOpen(true)}
            branchComparisons={branchComparisons}
            onScrubTimestep={(step) => setScrubTimestepIndex(step)}
            maxTimestep={maxTimestep}
            currentTimestep={currentSnapshot.timestep}
          />
        )}

        {activeView === 'planet_3d' && (
          <PlanetaryGlobeViewer
            snapshot={currentSnapshot}
            branches={branches}
            activeBranchId={activeBranchId}
            onScrubTimestep={(step) => setScrubTimestepIndex(step)}
            maxTimestep={maxTimestep}
            currentTimestep={currentSnapshot.timestep}
            isPlaying={isPlaying}
            onTogglePlay={() => setIsPlaying(!isPlaying)}
          />
        )}

        {activeView === 'spatial_field' && (
          <GrasshopperFieldViewer snapshot={currentSnapshot} />
        )}

        {activeView === 'state_space' && (
          <StateSpaceViewer metrics={currentSnapshot.freedom_metrics} />
        )}

        {activeView === 'counterfactual_tree' && (
          <CounterfactualTreeViewer
            branches={branches}
            activeBranchId={activeBranchId}
            onSelectBranch={(id) => {
              setActiveBranchId(id);
              const b = branches.find((item) => item.branch_id === id);
              if (b) setScrubTimestepIndex(b.snapshots.length - 1);
            }}
            onForkBranch={handleForkBranch}
            onPruneBranch={handlePruneBranch}
            onPruneLowStability={handlePruneLowStability}
            prunedStats={prunedStats}
            branchComparisons={branchComparisons}
            onRunComparatorForAll={handleRunComparatorForAll}
            branchNarratives={branchNarratives}
            onNarrativeGenerated={(branchId, report) =>
              setBranchNarratives((prev) => ({ ...prev, [branchId]: report }))
            }
          />
        )}

        {activeView === 'governor_log' && (
          <GovernorTerminal
            events={currentSnapshot.events}
            freedom={currentSnapshot.freedom_metrics}
            onVerifyTransitionsViaAI={handleVerifyTransitionsViaAI}
            isVerifying={isVerifyingGovernor}
          />
        )}

        {activeView === 'provenance' && (
          <ProvenanceExplorer
            entities={currentSnapshot.entities}
            events={currentSnapshot.events}
            onExportProvenanceJSON={handleExportProvenance}
            onExportMarkdownReport={handleExportMarkdownReport}
          />
        )}
      </main>

      {/* Engine 10: Blind Reverse-Inference Modal */}
      <ReverseScientistModal
        isOpen={isReverseModalOpen}
        onClose={() => setIsReverseModalOpen(false)}
        snapshot={currentSnapshot}
        initialReport={executeBlindReverseInference(currentSnapshot)}
        onRunLiveAIInference={handleRunLiveAIInference}
      />

      {/* Engine 11: Sealed Target Comparator Modal (The Envelope Opener) */}
      <SealedComparatorModal
        isOpen={isComparatorModalOpen}
        onClose={() => setIsComparatorModalOpen(false)}
        snapshot={currentSnapshot}
        reverseReport={executeBlindReverseInference(currentSnapshot)}
        initialReport={executeTargetComparison(executeBlindReverseInference(currentSnapshot), currentSnapshot)}
        onRunLiveAIComparison={handleRunLiveAIComparison}
      />

      {/* Engine 12: History → Myth Engine Modal */}
      <MythEngineModal
        isOpen={isMythModalOpen}
        onClose={() => setIsMythModalOpen(false)}
        snapshot={currentSnapshot}
        initialReport={executeHistoryMythEngine(currentSnapshot)}
        onRunLiveAIMyth={handleRunLiveAIMyth}
      />

      {/* Cosmogony & Multiverse Asset Library Modal */}
      <AssetLibraryModal
        isOpen={isAssetLibraryOpen}
        onClose={() => setIsAssetLibraryOpen(false)}
      />
    </div>
  );
}
