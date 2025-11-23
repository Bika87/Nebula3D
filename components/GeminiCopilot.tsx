import React, { useState } from 'react';
import { generateSceneFromPrompt } from '../services/gemini';
import { SceneObject } from '../types';
import { Sparkles, Loader2, X } from 'lucide-react';

interface GeminiCopilotProps {
  onAddObjects: (newObjects: Partial<SceneObject>[]) => void;
  onClose: () => void;
}

const GeminiCopilot: React.FC<GeminiCopilotProps> = ({ onAddObjects, onClose }) => {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    setError('');
    
    try {
      const objects = await generateSceneFromPrompt(prompt);
      onAddObjects(objects);
      setPrompt('');
      onClose(); // Optional: close on success or keep open for refinement
    } catch (err: any) {
      setError("Failed to generate scene. Ensure API Key is valid.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="absolute top-20 left-1/2 -translate-x-1/2 w-full max-w-lg bg-[#09090b]/90 backdrop-blur-xl border border-indigo-500/30 shadow-2xl rounded-xl p-4 z-50 animate-in fade-in slide-in-from-top-5 duration-200">
        <div className="flex items-center justify-between mb-3">
            <h3 className="flex items-center text-sm font-semibold text-white">
                <Sparkles size={16} className="text-indigo-400 mr-2" />
                Gemini Copilot
            </h3>
            <button onClick={onClose} className="text-gray-400 hover:text-white">
                <X size={16} />
            </button>
        </div>
        
        <p className="text-xs text-gray-400 mb-3">
            Describe a 3D scene (e.g., "A red chair with 4 legs" or "A snowman") and AI will build it.
        </p>

        <div className="relative">
            <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Describe what you want to create..."
                className="w-full bg-[#18181b] text-sm text-white p-3 rounded-lg border border-[#27272a] focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500/50 min-h-[80px] resize-none"
                disabled={loading}
                onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleGenerate();
                    }
                }}
            />
            
            {loading && (
                <div className="absolute inset-0 bg-[#09090b]/50 flex items-center justify-center rounded-lg">
                    <Loader2 className="animate-spin text-indigo-500" size={24} />
                </div>
            )}
        </div>

        {error && <p className="text-xs text-red-400 mt-2">{error}</p>}

        <div className="flex justify-end mt-3">
            <button
                onClick={handleGenerate}
                disabled={loading || !prompt.trim()}
                className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-medium rounded-md transition-colors shadow-lg shadow-indigo-500/20"
            >
                {loading ? 'Generating...' : 'Generate Scene'}
            </button>
        </div>
    </div>
  );
};

export default GeminiCopilot;