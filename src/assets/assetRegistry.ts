/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type AssetCategory = 'all' | 'concept_art' | 'cosmogony' | 'multiverse' | 'governor' | 'emblems';

export interface AssetItem {
  id: string;
  title: string;
  category: Exclude<AssetCategory, 'all'>;
  description: string;
  tags: string[];
  filePath: string;
  aspectRatio: string;
  dimensions: string;
  featured?: boolean;
}

export const ASSET_LIBRARY: AssetItem[] = [
  // --- CONCEPT ART ---
  {
    id: 'art-genesis',
    title: 'Aeiloria Planetary Genesis',
    category: 'concept_art',
    description: 'Celestial illustration of the coalescing world of Aeiloria, showing magma fissures, atmospheric halos, and magnetic resonance lines.',
    tags: ['cosmogony', 'planet', 'atmosphere', 'hero', 'vector'],
    filePath: '/assets/concept-art/aeiloria_planetary_genesis.svg',
    aspectRatio: '3:2',
    dimensions: '1200x800',
    featured: true
  },
  {
    id: 'art-bifurcation',
    title: 'Counterfactual Reality Bifurcation',
    category: 'concept_art',
    description: 'Cosmic multiverse horizon with branching probability crystalline trees, divergent worldline nodes, and quantum grid convergence.',
    tags: ['multiverse', 'branching', 'timeline', 'probability', 'quantum'],
    filePath: '/assets/concept-art/counterfactual_bifurcation.svg',
    aspectRatio: '3:2',
    dimensions: '1200x800',
    featured: true
  },
  {
    id: 'art-governor',
    title: 'The Blind Governor Conductor Matrix',
    category: 'concept_art',
    description: 'Monolithic concentric orbital rings of obsidian and brass rotating around a pulsing quantum singularity with state-space telemetry.',
    tags: ['governor', 'matrix', 'singularity', 'conductor', 'telemetry'],
    filePath: '/assets/concept-art/governor_conductor_matrix.svg',
    aspectRatio: '3:2',
    dimensions: '1200x800',
    featured: true
  },

  // --- COSMOGONY ---
  {
    id: 'cosmo-globe',
    title: 'Procedural Planetary Globe',
    category: 'cosmogony',
    description: 'Vector celestial sphere with emergent continental landmasses, auroral streamers, and orbital torus lines.',
    tags: ['planet', 'sphere', 'biomes', '3d'],
    filePath: '/src/assets/library/cosmogony/planetary_globe.svg',
    aspectRatio: '1:1',
    dimensions: '500x500'
  },
  {
    id: 'cosmo-atmo',
    title: 'Atmospheric Stratification Layers',
    category: 'cosmogony',
    description: 'Cross-section of Troposphere, Stratosphere, and Resonant Magnetosphere shells with radiation flux markers.',
    tags: ['atmosphere', 'ozone', 'stratosphere', 'magnetosphere'],
    filePath: '/src/assets/library/cosmogony/atmospheric_layers.svg',
    aspectRatio: '1:1',
    dimensions: '500x500'
  },
  {
    id: 'cosmo-tectonic',
    title: 'Tectonic Core & Magma Convection',
    category: 'cosmogony',
    description: 'Internal planetary strata showing solid inner core, molten convection mantle, and magmatic crust fissures.',
    tags: ['geology', 'magma', 'tectonic', 'strata', 'thermal'],
    filePath: '/src/assets/library/cosmogony/tectonic_magma_core.svg',
    aspectRatio: '1:1',
    dimensions: '500x500'
  },
  {
    id: 'cosmo-biomes',
    title: 'Emergent Crystalline Biomes',
    category: 'cosmogony',
    description: 'Bioluminescent vegetative canopy with radiant spore pods and atmospheric microbial dispersal.',
    tags: ['flora', 'biology', 'chlorophyll', 'bioluminescence'],
    filePath: '/src/assets/library/cosmogony/emergent_biomes.svg',
    aspectRatio: '1:1',
    dimensions: '500x500'
  },

  // --- MULTIVERSE ---
  {
    id: 'multi-tree',
    title: 'Counterfactual Multiverse Tree',
    category: 'multiverse',
    description: 'Hierarchical bifurcation tree displaying ancestral genesis, divergent forks, and terminal world states.',
    tags: ['tree', 'branch', 'fork', 'counterfactual', 'divergence'],
    filePath: '/src/assets/library/multiverse/bifurcation_tree.svg',
    aspectRatio: '1:1',
    dimensions: '500x500'
  },
  {
    id: 'multi-lattice',
    title: 'Probability Eigen-Lattice',
    category: 'multiverse',
    description: 'Perspective quantum coordinate grid showing superposition wave pulses and probability eigenstates.',
    tags: ['quantum', 'eigenstate', 'superposition', 'wave'],
    filePath: '/src/assets/library/multiverse/probability_lattice.svg',
    aspectRatio: '1:1',
    dimensions: '500x500'
  },
  {
    id: 'multi-sealed',
    title: 'Sealed Ground Truth Monolith',
    category: 'multiverse',
    description: 'Sealed obelisk surrounded by containment runic rings, representing blind evaluation and ground truth.',
    tags: ['monolith', 'sealed', 'comparator', 'truth', 'blind'],
    filePath: '/src/assets/library/multiverse/sealed_target_monolith.svg',
    aspectRatio: '1:1',
    dimensions: '500x500'
  },
  {
    id: 'multi-divergence',
    title: 'Worldline Divergence Trajectory',
    category: 'multiverse',
    description: 'Phase trajectories comparing positive and negative sigma delta divergence over evolutionary timesteps.',
    tags: ['divergence', 'trajectory', 'delta', 'sigma'],
    filePath: '/src/assets/library/multiverse/worldline_divergence.svg',
    aspectRatio: '1:1',
    dimensions: '500x500'
  },

  // --- GOVERNOR ---
  {
    id: 'gov-nucleus',
    title: 'Blind Governor Nucleus',
    category: 'governor',
    description: 'Gimbal orbital ring mechanism housing the central blind supervisory sensor and orthogonal calibrators.',
    tags: ['governor', 'core', 'sensor', 'supervisor'],
    filePath: '/src/assets/library/governor/governor_core.svg',
    aspectRatio: '1:1',
    dimensions: '500x500'
  },
  {
    id: 'gov-manifold',
    title: 'State-Space Phase Manifold',
    category: 'governor',
    description: 'Attractor trajectory in 3D phase space mapping freedom index, entropy, and internal cohesion.',
    tags: ['phase-space', 'manifold', 'attractor', 'entropy'],
    filePath: '/src/assets/library/governor/state_space_manifold.svg',
    aspectRatio: '1:1',
    dimensions: '500x500'
  },
  {
    id: 'gov-resonator',
    title: 'Grasshopper Spatial Resonator',
    category: 'governor',
    description: 'Spatial field node lattice emitting concentric harmonic wave fronts across coordinate zones.',
    tags: ['grasshopper', 'spatial', 'resonance', 'field'],
    filePath: '/src/assets/library/governor/grasshopper_resonator.svg',
    aspectRatio: '1:1',
    dimensions: '500x500'
  },
  {
    id: 'gov-provenance',
    title: 'Spark Provenance Lineage',
    category: 'governor',
    description: 'Ancestral spark chain tracking transitions from birth to bonded compound to persistent entity.',
    tags: ['provenance', 'spark', 'lineage', 'chain'],
    filePath: '/src/assets/library/governor/spark_provenance_chain.svg',
    aspectRatio: '1:1',
    dimensions: '500x500'
  },

  // --- EMBLEMS ---
  {
    id: 'emblem-cosmogony',
    title: 'Cosmogony Engine Insignia',
    category: 'emblems',
    description: 'Hexagonal emblem badge of the Procedural Planetary Cosmogony Engine.',
    tags: ['badge', 'insignia', 'cosmogony', 'ui'],
    filePath: '/src/assets/library/emblems/badge_cosmogony.svg',
    aspectRatio: '1:1',
    dimensions: '200x200'
  },
  {
    id: 'emblem-bifurcation',
    title: 'Bifurcation Engine Insignia',
    category: 'emblems',
    description: 'Hexagonal emblem badge representing counterfactual timeline branches.',
    tags: ['badge', 'insignia', 'multiverse', 'ui'],
    filePath: '/src/assets/library/emblems/badge_bifurcation.svg',
    aspectRatio: '1:1',
    dimensions: '200x200'
  },
  {
    id: 'emblem-governor',
    title: 'Governor Matrix Insignia',
    category: 'emblems',
    description: 'Hexagonal emblem badge of the Autonomous Blind Simulation Governor.',
    tags: ['badge', 'insignia', 'governor', 'ui'],
    filePath: '/src/assets/library/emblems/badge_governor.svg',
    aspectRatio: '1:1',
    dimensions: '200x200'
  },
  {
    id: 'emblem-myth',
    title: 'Myth Engine Insignia',
    category: 'emblems',
    description: 'Hexagonal emblem badge for history and ancient mythogenesis synthesis.',
    tags: ['badge', 'insignia', 'myth', 'lore', 'ui'],
    filePath: '/src/assets/library/emblems/badge_myth.svg',
    aspectRatio: '1:1',
    dimensions: '200x200'
  }
];

export function getAssetsByCategory(category: AssetCategory): AssetItem[] {
  if (category === 'all') return ASSET_LIBRARY;
  return ASSET_LIBRARY.filter((item) => item.category === category);
}

export function searchAssets(query: string, category: AssetCategory = 'all'): AssetItem[] {
  const base = getAssetsByCategory(category);
  const q = query.trim().toLowerCase();
  if (!q) return base;

  return base.filter((item) => {
    return (
      item.title.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.tags.some((t) => t.toLowerCase().includes(q))
    );
  });
}
