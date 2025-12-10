import React, { useState } from 'react';
import { ShapeType } from '../types';
import { Settings2, Palette, Sparkles, Loader2, Hand } from 'lucide-react';

interface UIProps {
  currentShape: ShapeType;
  onShapeChange: (shape: ShapeType) => void;
  onColorChange: (color: string) => void;
  currentColor: string;
  onGenerate: (prompt: string) => void;
  isGenerating: boolean;
  handStatus: { detected: boolean; tension: number };
}

export const UI: React.FC<UIProps> = ({ 
    currentShape, 
    onShapeChange, 
    onColorChange, 
    currentColor,
    onGenerate,
    isGenerating,
    handStatus
}) => {
  const [prompt, setPrompt] = useState('');
  const [showColorPicker, setShowColorPicker] = useState(false);

  const templates: { id: ShapeType; label: string; icon: string }[] = [
    { id: 'sphere', label: 'Sphere', icon: '⚪' },
    { id: 'heart', label: 'Heart', icon: '❤️' },
    { id: 'flower', label: 'Flower', icon: '🌸' },
    { id: 'saturn', label: 'Saturn', icon: '🪐' },
    { id: 'fireworks', label: 'Fireworks', icon: '🎆' },
    { id: 'buddha', label: 'Buddha', icon: '🧘' },
  ];

  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-6">
      
      {/* Header */}
      <div className="flex justify-between items-start pointer-events-auto">
        <div className="bg-black/40 backdrop-blur-md border border-white/10 p-4 rounded-xl">
            <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500">
                Gemini Kinetic
            </h1>
            <div className="flex items-center gap-2 mt-2 text-xs text-gray-400">
                <Hand className={`w-4 h-4 ${handStatus.detected ? 'text-green-400' : 'text-red-400'}`} />
                {handStatus.detected ? (
                    <span>Hand Active (Tension: {(handStatus.tension * 100).toFixed(0)}%)</span>
                ) : (
                    <span>Waiting for hands...</span>
                )}
            </div>
        </div>

        {/* Color Picker Toggle */}
        <div className="relative">
            <button 
                onClick={() => setShowColorPicker(!showColorPicker)}
                className="bg-black/40 backdrop-blur-md border border-white/10 p-3 rounded-full hover:bg-white/10 transition-colors text-white"
            >
                <Palette className="w-6 h-6" />
            </button>
            {showColorPicker && (
                <div className="absolute right-0 top-14 bg-black/80 backdrop-blur-xl border border-white/10 p-4 rounded-xl w-48 animate-in fade-in slide-in-from-top-2">
                    <label className="text-xs text-gray-400 mb-2 block">Particle Color</label>
                    <div className="grid grid-cols-4 gap-2">
                        {['#ff0055', '#00ccff', '#ccff00', '#aa00ff', '#ffffff', '#ffaa00', '#00ffaa', '#ff00ff'].map(c => (
                            <button
                                key={c}
                                className={`w-8 h-8 rounded-full border-2 ${currentColor === c ? 'border-white' : 'border-transparent'}`}
                                style={{ backgroundColor: c }}
                                onClick={() => onColorChange(c)}
                            />
                        ))}
                    </div>
                </div>
            )}
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="pointer-events-auto flex flex-col md:flex-row gap-4 items-end md:items-center justify-between w-full">
        
        {/* Templates */}
        <div className="flex gap-2 overflow-x-auto max-w-full pb-2 md:pb-0 scrollbar-hide">
            {templates.map(t => (
                <button
                    key={t.id}
                    onClick={() => onShapeChange(t.id)}
                    className={`flex items-center gap-2 px-4 py-3 rounded-xl border backdrop-blur-md transition-all whitespace-nowrap
                        ${currentShape === t.id 
                            ? 'bg-white/20 border-white/40 text-white shadow-[0_0_15px_rgba(255,255,255,0.2)]' 
                            : 'bg-black/40 border-white/5 text-gray-400 hover:bg-white/10 hover:text-white'
                        }`}
                >
                    <span className="text-xl">{t.icon}</span>
                    <span className="font-medium text-sm">{t.label}</span>
                </button>
            ))}
        </div>

        {/* Gemini Generator */}
        <div className="bg-black/60 backdrop-blur-md border border-white/10 p-2 rounded-xl flex gap-2 w-full md:w-auto min-w-[300px]">
            <input 
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Describe a shape (e.g. 'A spiral galaxy')"
                className="bg-transparent border-none outline-none text-white text-sm px-2 w-full placeholder-gray-500"
                onKeyDown={(e) => e.key === 'Enter' && onGenerate(prompt)}
            />
            <button 
                onClick={() => onGenerate(prompt)}
                disabled={isGenerating || !prompt}
                className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white p-2 rounded-lg transition-colors"
            >
                {isGenerating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
            </button>
        </div>

      </div>
    </div>
  );
};
