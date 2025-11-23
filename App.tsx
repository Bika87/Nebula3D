
import React, { useState, useCallback } from 'react';
import Viewport from './components/Viewport';
import Sidebar from './components/Sidebar';
import GeminiCopilot from './components/GeminiCopilot';
import { SceneObject, AppState, INITIAL_SCENE, ShapeType, TransformMode } from './types';
import { 
  Box, 
  Circle, 
  Cylinder, 
  Triangle, 
  MousePointer2, 
  Move, 
  Rotate3D, 
  Maximize, 
  Sparkles,
  Plus,
  MonitorPlay,
  Lightbulb,
  Globe,
  PenTool,
  Spline,
  Grid3X3,
  Focus
} from 'lucide-react';

export default function App() {
  const [state, setState] = useState<AppState>({
    objects: INITIAL_SCENE,
    selectedId: null,
    transformMode: 'translate',
    editorMode: 'select',
    globalWireframe: false,
    resetCameraTrigger: 0
  });

  const [isCopilotOpen, setIsCopilotOpen] = useState(false);

  const handleSelect = useCallback((id: string | null) => {
    setState((prev) => ({ ...prev, selectedId: id }));
  }, []);

  const handleUpdateObject = useCallback((id: string, updates: Partial<SceneObject>) => {
    setState((prev) => ({
      ...prev,
      objects: prev.objects.map((obj) => (obj.id === id ? { ...obj, ...updates } : obj)),
    }));
  }, []);

  const handleResetView = () => {
    setState(prev => ({ ...prev, resetCameraTrigger: prev.resetCameraTrigger + 1 }));
  };

  const handleAddObject = (type: ShapeType) => {
    const isLight = type === 'pointLight' || type === 'spotLight';
    const newObject: SceneObject = {
      id: crypto.randomUUID(),
      name: `New ${type.charAt(0).toUpperCase() + type.slice(1)}`,
      type,
      position: [0, isLight ? 5 : 0.5, 0],
      rotation: [0, 0, 0],
      scale: [1, 1, 1],
      color: isLight ? '#ffffff' : '#ffffff',
      roughness: 0.5,
      metalness: 0.1,
      intensity: isLight ? 100 : undefined,
      distance: isLight ? 20 : undefined,
      wireframe: false,
      // Higher default segments to allow sculpting immediately
      radialSegments: type === 'box' ? 16 : 32 
    };
    setState((prev) => ({
      ...prev,
      objects: [...prev.objects, newObject],
      selectedId: newObject.id,
      editorMode: 'select'
    }));
  };

  const handleDeleteObject = (id: string) => {
      setState((prev) => ({
          ...prev,
          objects: prev.objects.filter(o => o.id !== id),
          selectedId: prev.selectedId === id ? null : prev.selectedId
      }));
  };

  const handleGeminiAddObjects = (newObjectsData: Partial<SceneObject>[]) => {
    const newObjects = newObjectsData.map((data) => ({
        ...data,
        id: crypto.randomUUID(),
        name: data.name || 'Generated Object',
        type: data.type || 'box',
        position: data.position || [0, 0, 0],
        rotation: data.rotation || [0, 0, 0],
        scale: data.scale || [1, 1, 1],
        color: data.color || '#cccccc',
        roughness: data.roughness ?? 0.5,
        metalness: data.metalness ?? 0.1,
        radialSegments: 32 // Ensure generated objects are high-poly enough
    } as SceneObject));

    setState((prev) => ({
        ...prev,
        objects: [...prev.objects, ...newObjects],
        selectedId: newObjects.length > 0 ? newObjects[newObjects.length - 1].id : prev.selectedId
    }));
  };

  const ToolButton = ({ 
    icon: Icon, 
    active, 
    onClick, 
    tooltip 
  }: { 
    icon: any; 
    active?: boolean; 
    onClick: () => void;
    tooltip: string;
  }) => (
    <button
      onClick={onClick}
      className={`p-2 rounded-lg transition-all duration-200 relative group ${
        active 
          ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30' 
          : 'bg-[#27272a] text-gray-400 hover:bg-[#3f3f46] hover:text-white'
      }`}
      title={tooltip}
    >
      <Icon size={18} />
      <span className="absolute left-1/2 -translate-x-1/2 -bottom-8 px-2 py-1 bg-black text-white text-[10px] rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
        {tooltip}
      </span>
    </button>
  );

  return (
    <div className="flex w-full h-screen bg-[#0f0f11] overflow-hidden">
      
      {/* Top Bar / Toolbar Overlay */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-40 flex flex-wrap justify-center gap-2 pointer-events-none">
        <div className="flex items-center gap-1 bg-[#18181b]/80 backdrop-blur-md p-1.5 rounded-xl border border-[#27272a] shadow-xl pointer-events-auto">
        
        {/* Modes */}
        <ToolButton 
            icon={MousePointer2} 
            active={state.editorMode === 'select'} 
            onClick={() => setState(s => ({ ...s, editorMode: 'select', transformMode: 'translate' }))} 
            tooltip="Select Mode" 
        />
        <ToolButton 
            icon={PenTool} 
            active={state.editorMode === 'sculpt'} 
            onClick={() => setState(s => ({ ...s, editorMode: 'sculpt', selectedId: s.selectedId || null }))} 
            tooltip="Sculpt Mode (Drag on object)" 
        />

        <div className="w-px h-6 bg-[#27272a] mx-1" />

        {/* Transform Tools (Only valid in Select Mode) */}
            <ToolButton 
                icon={Move} 
                active={state.transformMode === 'translate' && state.editorMode === 'select'} 
                onClick={() => setState(s => ({ ...s, transformMode: 'translate', editorMode: 'select' }))} 
                tooltip="Translate (G)" 
            />
            <ToolButton 
                icon={Rotate3D} 
                active={state.transformMode === 'rotate' && state.editorMode === 'select'} 
                onClick={() => setState(s => ({ ...s, transformMode: 'rotate', editorMode: 'select' }))} 
                tooltip="Rotate (R)" 
            />
            <ToolButton 
                icon={Maximize} 
                active={state.transformMode === 'scale' && state.editorMode === 'select'} 
                onClick={() => setState(s => ({ ...s, transformMode: 'scale', editorMode: 'select' }))} 
                tooltip="Scale (S)" 
            />
        </div>

        {/* Creation Tools */}
        <div className="flex items-center gap-1 bg-[#18181b]/80 backdrop-blur-md p-1.5 rounded-xl border border-[#27272a] shadow-xl pointer-events-auto">
            <ToolButton icon={Box} onClick={() => handleAddObject('box')} tooltip="Box" />
            <ToolButton icon={Circle} onClick={() => handleAddObject('sphere')} tooltip="Sphere" />
            <ToolButton icon={Cylinder} onClick={() => handleAddObject('capsule')} tooltip="Capsule" />
            <ToolButton icon={Triangle} onClick={() => handleAddObject('cone')} tooltip="Cone" />
            <ToolButton icon={Spline} onClick={() => handleAddObject('torusKnot')} tooltip="Torus Knot" />
            <ToolButton icon={Grid3X3} onClick={() => handleAddObject('icosahedron')} tooltip="Polyhedron" />
            <ToolButton icon={Plus} onClick={() => handleAddObject('torus')} tooltip="Torus" />
            
            <div className="w-px h-6 bg-[#27272a] mx-1" />
            
            <ToolButton icon={Lightbulb} onClick={() => handleAddObject('pointLight')} tooltip="Point Light" />
            <ToolButton icon={Globe} onClick={() => handleAddObject('spotLight')} tooltip="Spot Light" />
        </div>

        {/* View Tools */}
         <div className="flex items-center gap-1 bg-[#18181b]/80 backdrop-blur-md p-1.5 rounded-xl border border-[#27272a] shadow-xl pointer-events-auto">
             <ToolButton icon={Focus} onClick={handleResetView} tooltip="Reset View" />
             
             <button
                onClick={() => setState(s => ({ ...s, globalWireframe: !s.globalWireframe }))}
                className={`px-2 py-1.5 text-xs rounded font-mono uppercase border border-[#27272a] ${state.globalWireframe ? 'bg-indigo-900/50 text-indigo-400 border-indigo-500/50' : 'text-gray-400 hover:text-white'}`}
             >
                Wire
             </button>
             <button
                onClick={() => setIsCopilotOpen(!isCopilotOpen)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    isCopilotOpen 
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-500/25' 
                    : 'bg-[#27272a] text-gray-300 hover:text-white'
                }`}
            >
                <Sparkles size={14} />
                <span>AI Copilot</span>
            </button>
         </div>

      </div>

      {/* Brand Logo Top Left */}
      <div className="absolute top-4 left-4 z-40 flex items-center gap-2 select-none pointer-events-none">
        <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <MonitorPlay size={18} className="text-white" />
        </div>
        <span className="font-bold text-lg tracking-tight">Nebula<span className="text-indigo-500">3D</span></span>
      </div>

      {/* Main Viewport */}
      <div className="flex-1 relative cursor-crosshair">
        <Viewport
          objects={state.objects}
          selectedId={state.selectedId}
          transformMode={state.transformMode}
          editorMode={state.editorMode}
          globalWireframe={state.globalWireframe}
          resetCameraTrigger={state.resetCameraTrigger}
          onSelect={handleSelect}
          onUpdateObject={handleUpdateObject}
        />
        {/* Helper Text */}
        <div className="absolute bottom-4 left-4 text-[10px] text-gray-500 font-mono pointer-events-none select-none bg-black/50 p-2 rounded backdrop-blur-sm">
            {state.editorMode === 'sculpt' 
                ? 'SCULPT MODE: Click and drag on objects to deform them.' 
                : 'SELECT MODE: Click to Select • Drag to Move • Alt+Drag to Orbit'}
        </div>
      </div>

      {/* Right Sidebar */}
      <Sidebar
        objects={state.objects}
        selectedId={state.selectedId}
        onSelect={handleSelect}
        onUpdateObject={handleUpdateObject}
        onDelete={handleDeleteObject}
      />

      {/* Modals */}
      {isCopilotOpen && (
        <GeminiCopilot 
            onAddObjects={handleGeminiAddObjects} 
            onClose={() => setIsCopilotOpen(false)} 
        />
      )}

    </div>
  );
}
