/**
 * Turnkey Image Generation Script for Aeiloria: The Freedom Experiment
 * Uses @google/genai generateContent with image models to render PNG files.
 *
 * Usage:
 *   ./node_modules/.bin/tsx scripts/generate_images.ts
 *   ./node_modules/.bin/tsx scripts/generate_images.ts --key YOUR_GEMINI_API_KEY
 */

import { GoogleGenAI } from '@google/genai';
import * as fs from 'fs';
import * as path from 'path';
import dotenv from 'dotenv';

dotenv.config();

// Extract CLI arg or env key
const args = process.argv.slice(2);
const keyArgIndex = args.indexOf('--key');
const apiKey = keyArgIndex !== -1 ? args[keyArgIndex + 1] : process.env.GEMINI_API_KEY;

if (!apiKey) {
  console.error('Error: GEMINI_API_KEY not found in .env or passed via --key');
  process.exit(1);
}

const ai = new GoogleGenAI({ apiKey });
const outputDir = path.resolve(process.cwd(), 'assets/concept-art');

if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

interface PromptConfig {
  filename: string;
  title: string;
  prompt: string;
}

const prompts: PromptConfig[] = [
  {
    filename: 'aeiloria_planetary_genesis.png',
    title: 'Aeiloria Planetary Genesis',
    prompt:
      'A breathtaking celestial view of planet Aeiloria coalescing through procedural cosmogony. Layered, luminous planetary crust with glowing mineral phases, radiant atmospheric tiers, bioluminescent emergent biomes, and iridescent planetary magnetic resonance field lines wrapping around the sphere against the starry cosmic void. Cinematic sci-fi epic, volumetric lighting, 8k, photorealistic deep space aesthetics.'
  },
  {
    filename: 'counterfactual_bifurcation.png',
    title: 'Counterfactual Reality Bifurcation',
    prompt:
      'An ethereal cosmic visualization of branching timelines and reality bifurcation. A majestic glowing tree of crystalline probability branches stretching across deep space, with each branching node holding a glowing divergent planetary timeline or miniature world state. Radiant threads of energy weave between alternate histories. Surreal metaphysical sci-fi, intricate fractal branches, deep indigo, violet, cyan, and gold illumination.'
  },
  {
    filename: 'governor_conductor_matrix.png',
    title: 'The Blind Governor Conductor Matrix',
    prompt:
      'A monumental, ancient sci-fi simulation governor matrix core. Concentric floating geometric rings of obsidian and polished brass rotating around a pulsing singularity of quantum light, casting holographic state-space vectors and telemetry glyphs into the cosmic chamber. Grand monolithic sci-fi architecture, moody atmospheric fog, dramatic rim lighting.'
  }
];

async function generateAll() {
  console.log(`\n🌌 Initializing Aeiloria Concept Art Generation...`);
  console.log(`📁 Target Directory: ${outputDir}\n`);

  for (const item of prompts) {
    console.log(`🎨 Generating: ${item.title}...`);
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: item.prompt,
      });

      let saved = false;
      const parts = response.candidates?.[0]?.content?.parts || [];
      for (const part of parts) {
        if (part.inlineData && part.inlineData.data) {
          const outPath = path.join(outputDir, item.filename);
          fs.writeFileSync(outPath, Buffer.from(part.inlineData.data, 'base64'));
          console.log(`✅ Saved: ${outPath}`);
          saved = true;
          break;
        }
      }

      if (!saved) {
        console.warn(`⚠️ No image data returned for ${item.title}`);
      }
    } catch (err: any) {
      console.error(`❌ Failed to generate ${item.title}:`, err.message || err);
    }
  }

  console.log('\n✨ Finished image generation cycle.');
}

generateAll();
