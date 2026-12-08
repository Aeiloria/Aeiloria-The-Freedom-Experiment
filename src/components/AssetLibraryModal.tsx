import React, { useState, useMemo } from 'react';
import {
  ASSET_LIBRARY,
  AssetItem,
  AssetCategory,
  searchAssets
} from '../assets/assetRegistry.ts';
import {
  X,
  Search,
  Download,
  Copy,
  Check,
  Layers,
  Sparkles,
  ExternalLink,
  Tag
} from 'lucide-react';
import { cosmicAudio } from '../utils/audio.ts';

interface AssetLibraryModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CATEGORIES: { id: AssetCategory; label: string }[] = [
  { id: 'all', label: 'All Assets' },
  { id: 'concept_art', label: 'Concept Art' },
  { id: 'cosmogony', label: 'Cosmogony' },
  { id: 'multiverse', label: 'Multiverse' },
  { id: 'governor', label: 'Governor' },
  { id: 'emblems', label: 'Emblems' }
];

export const AssetLibraryModal: React.FC<AssetLibraryModalProps> = ({ isOpen, onClose }) => {
  const [selectedCategory, setSelectedCategory] = useState<AssetCategory>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedAsset, setSelectedAsset] = useState<AssetItem | null>(ASSET_LIBRARY[0]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredAssets = useMemo(() => {
    return searchAssets(searchQuery, selectedCategory);
  }, [searchQuery, selectedCategory]);

  if (!isOpen) return null;

  const handleCopyPath = (asset: AssetItem) => {
    cosmicAudio.playClick();
    navigator.clipboard.writeText(asset.filePath);
    setCopiedId(asset.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDownload = (asset: AssetItem) => {
    cosmicAudio.playSuccessChime();
    const link = document.createElement('a');
    link.href = asset.filePath;
    link.download = asset.filePath.split('/').pop() || `${asset.id}.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 font-mono select-none">
      <div className="bg-slate-900 border border-slate-700/80 w-full max-w-6xl h-[90vh] rounded-2xl flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex justify-between items-center bg-slate-950/90 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-950/70 border border-cyan-500/60 flex items-center justify-center text-cyan-400 shadow-inner">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-100 tracking-wide uppercase">
                  AEILORIA ASSET LIBRARY
                </h2>
                <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-cyan-950 border border-cyan-800 text-cyan-300">
                  {ASSET_LIBRARY.length} ASSETS REGISTERED
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Central vector and concept art registry for procedural cosmogony and counterfactual multiverse engines
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg border border-slate-700/70 text-slate-400 hover:text-white hover:bg-slate-800 flex items-center justify-center transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Toolbar: Categories & Search */}
        <div className="px-6 py-3 border-b border-slate-800/80 bg-slate-950/50 flex flex-wrap items-center justify-between gap-4">
          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                    active
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 border border-transparent'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          {/* Search Box */}
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-500" />
            <input
              type="text"
              placeholder="Search assets or tags..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500/60"
            />
          </div>
        </div>

        {/* Main Body: Grid + Inspection Pane */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 overflow-hidden">
          {/* Asset Grid (Left 2 cols) */}
          <div className="lg:col-span-2 p-6 overflow-y-auto border-r border-slate-800/80 space-y-4">
            {filteredAssets.length === 0 ? (
              <div className="h-64 flex flex-col items-center justify-center text-slate-500 text-xs gap-2">
                <Layers className="w-8 h-8 opacity-40" />
                <span>No assets found matching "{searchQuery}"</span>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {filteredAssets.map((asset) => {
                  const isSelected = selectedAsset?.id === asset.id;
                  return (
                    <div
                      key={asset.id}
                      onClick={() => setSelectedAsset(asset)}
                      className={`group p-3 rounded-xl border transition-all cursor-pointer flex flex-col justify-between bg-slate-950/60 ${
                        isSelected
                          ? 'border-cyan-500 bg-cyan-950/20 shadow-lg shadow-cyan-950/30'
                          : 'border-slate-800 hover:border-slate-700 hover:bg-slate-900/50'
                      }`}
                    >
                      {/* Asset Preview Thumbnail */}
                      <div className="w-full h-36 rounded-lg bg-slate-900/90 border border-slate-800/80 overflow-hidden flex items-center justify-center relative p-2">
                        <img
                          src={asset.filePath}
                          alt={asset.title}
                          className="max-h-full max-w-full object-contain filter drop-shadow transition-transform duration-300 group-hover:scale-105"
                          loading="lazy"
                        />
                        {asset.featured && (
                          <div className="absolute top-2 right-2 px-1.5 py-0.5 rounded bg-pink-500/20 border border-pink-500/40 text-[9px] text-pink-300 font-bold flex items-center gap-1">
                            <Sparkles className="w-2.5 h-2.5" /> HERO
                          </div>
                        )}
                      </div>

                      {/* Info & Tags */}
                      <div className="mt-3 space-y-1.5">
                        <div className="flex justify-between items-start gap-2">
                          <h3 className="text-xs font-bold text-slate-100 group-hover:text-cyan-300 transition-colors">
                            {asset.title}
                          </h3>
                          <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-400 uppercase font-mono">
                            {asset.category}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">
                          {asset.description}
                        </p>

                        <div className="flex flex-wrap gap-1 pt-1">
                          {asset.tags.slice(0, 3).map((tag) => (
                            <span
                              key={tag}
                              className="text-[9px] px-1.5 py-0.2 rounded bg-slate-900 text-slate-400 border border-slate-800"
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Inspector Panel (Right 1 col) */}
          <div className="p-6 bg-slate-950/40 flex flex-col justify-between overflow-y-auto">
            {selectedAsset ? (
              <div className="space-y-5">
                <div>
                  <span className="text-[10px] text-cyan-400 uppercase tracking-widest font-bold">
                    ASSET INSPECTOR
                  </span>
                  <h3 className="text-base font-bold text-slate-100 mt-1">
                    {selectedAsset.title}
                  </h3>
                  <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                    {selectedAsset.description}
                  </p>
                </div>

                {/* Large Preview */}
                <div className="w-full h-52 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center p-4 shadow-inner relative overflow-hidden">
                  <img
                    src={selectedAsset.filePath}
                    alt={selectedAsset.title}
                    className="max-h-full max-w-full object-contain filter drop-shadow-xl"
                  />
                </div>

                {/* Metadata Specifications */}
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between py-1.5 border-b border-slate-800/80">
                    <span className="text-slate-500">FORMAT</span>
                    <span className="text-slate-300 font-bold uppercase">SVG (Scalable Vector)</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-slate-800/80">
                    <span className="text-slate-500">DIMENSIONS</span>
                    <span className="text-slate-300 font-bold">{selectedAsset.dimensions} px</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-slate-800/80">
                    <span className="text-slate-500">ASPECT RATIO</span>
                    <span className="text-slate-300 font-bold">{selectedAsset.aspectRatio}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-slate-800/80">
                    <span className="text-slate-500">PATH</span>
                    <span className="text-slate-300 font-mono text-[10px] truncate max-w-[200px]" title={selectedAsset.filePath}>
                      {selectedAsset.filePath}
                    </span>
                  </div>
                </div>

                {/* All Tags */}
                <div>
                  <span className="text-[10px] text-slate-500 uppercase tracking-wider block mb-2">
                    ASSOCIATED TAGS
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedAsset.tags.map((t) => (
                      <span
                        key={t}
                        className="text-[10px] px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-cyan-400"
                      >
                        #{t}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="pt-2 flex flex-col gap-2">
                  <button
                    onClick={() => handleDownload(selectedAsset)}
                    className="w-full py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-cyan-950/40 transition-all"
                  >
                    <Download className="w-3.5 h-3.5" /> Download SVG File
                  </button>
                  <button
                    onClick={() => handleCopyPath(selectedAsset)}
                    className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs flex items-center justify-center gap-2 border border-slate-700/80 transition-all"
                  >
                    {copiedId === selectedAsset.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" /> Copied Path!
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" /> Copy File Path
                      </>
                    )}
                  </button>
                </div>
              </div>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-500 text-xs">
                Select an asset to inspect
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
