
import React from 'react';
import { SceneObject } from '../types';
import { Layers, Box, Type, Move, Rotate3D, Maximize, Settings, Lightbulb } from 'lucide-react';

interface SidebarProps {
  objects: SceneObject[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onUpdateObject: (id: string, updates: Partial<SceneObject>) => void;
  onDelete: (id: string) => void;
}

const toDeg = (rad: number) => Math.round(rad * (180 / Math.PI));
const toRad = (deg: number) => deg * (Math.PI / 180);

const VectorInput = ({ 
  label, 
  values, 
  onChange, 
  icon: Icon 
}: { 
  label: string; 
  values: [number, number, number]; 
  onChange: (v: [number, number, number]) => void; 
  icon: any 
}) => (
  <div className="mb-4">
    <div className="flex items-center text-xs text-gray-400 mb-2">
      <Icon size={12} className="mr-1" />
      {label}
    </div>
    <div className="grid grid-cols-3 gap-2">
      {['X', 'Y', 'Z'].map((axis, i) => (
        <div key={axis} className="relative group">
            <span className="absolute left-2 top-1.5 text-[10px] text-gray-500 font-bold select-none">{axis}</span>
            <input
            type="number"
            value={label === 'Rotation' ? toDeg(values[i]) : Number(values[i]).toFixed(2)}
            onChange={(e) => {
                const newVals = [...values] as [number, number, number];
                const val = parseFloat(e.target.value);
                newVals[i] = label === 'Rotation' ? toRad(val) : val;
                onChange(newVals);
            }}
            className="w-full bg-[#27272a] text-xs text-white pl-5 pr-2 py-1.5 rounded border border-transparent focus:border-indigo-500 focus:outline-none transition-colors"
            />
        </div>
      ))}
    </div>
  </div>
);

const PropertySlider = ({ label, value, min, max, step, onChange }: any) => (
    <div className="mb-3">
        <div className="flex justify-between text-xs text-gray-400 mb-1">
            <span>{label}</span>
            <span>{typeof value === 'number' ? value.toFixed(2) : value}</span>
        </div>
        <input
            type="range"
            min={min}
            max={max}
            step={step}
            value={value || 0}
            onChange={(e) => onChange(parseFloat(e.target.value))}
            className="w-full h-1 bg-[#27272a] rounded-lg appearance-none cursor-pointer accent-indigo-500"
        />
    </div>
);

const Sidebar: React.FC<SidebarProps> = ({ objects, selectedId, onSelect, onUpdateObject, onDelete }) => {
  const selectedObject = objects.find((o) => o.id === selectedId);
  const isLight = selectedObject?.type === 'pointLight' || selectedObject?.type === 'spotLight';

  return (
    <div className="w-80 bg-[#09090b] border-l border-[#27272a] flex flex-col h-full select-none z-10">
      
      {/* Scene Graph */}
      <div className="flex-1 overflow-y-auto p-4 border-b border-[#27272a] max-h-[40%]">
        <div className="flex items-center text-xs font-semibold text-gray-400 mb-3 tracking-wider uppercase">
            <Layers size={12} className="mr-2" /> Scene
        </div>
        <div className="space-y-0.5">
          {objects.map((obj) => (
            <div
              key={obj.id}
              onClick={() => onSelect(obj.id)}
              className={`flex items-center px-3 py-2 rounded-md cursor-pointer text-sm transition-colors ${
                selectedId === obj.id 
                  ? 'bg-indigo-600/20 text-indigo-400' 
                  : 'text-gray-300 hover:bg-[#27272a]'
              }`}
            >
              {obj.type.includes('Light') ? <Lightbulb size={14} className="mr-3 opacity-50" /> : <Box size={14} className="mr-3 opacity-50" />}
              <span className="truncate">{obj.name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Properties Panel */}
      {selectedObject ? (
        <div className="flex-1 overflow-y-auto p-4 bg-[#09090b]">
           <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-semibold text-gray-400 tracking-wider uppercase">Properties</span>
                <button 
                    onClick={() => onDelete(selectedObject.id)}
                    className="text-xs text-red-400 hover:text-red-300 transition-colors"
                >
                    Delete
                </button>
           </div>

          {/* Name & Type */}
          <div className="mb-4">
            <div className="flex items-center text-xs text-gray-400 mb-2">
                <Type size={12} className="mr-1" /> Name
            </div>
            <input
              type="text"
              value={selectedObject.name}
              onChange={(e) => onUpdateObject(selectedObject.id, { name: e.target.value })}
              className="w-full bg-[#27272a] text-sm text-white px-3 py-2 rounded border border-transparent focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="h-px bg-[#27272a] my-4" />

          {/* Transform */}
          <VectorInput
            label="Position"
            icon={Move}
            values={selectedObject.position}
            onChange={(v) => onUpdateObject(selectedObject.id, { position: v })}
          />
          {!isLight && (
            <>
                <VectorInput
                    label="Rotation"
                    icon={Rotate3D}
                    values={selectedObject.rotation}
                    onChange={(v) => onUpdateObject(selectedObject.id, { rotation: v })}
                />
                <VectorInput
                    label="Scale"
                    icon={Maximize}
                    values={selectedObject.scale}
                    onChange={(v) => onUpdateObject(selectedObject.id, { scale: v })}
                />
            </>
          )}

          <div className="h-px bg-[#27272a] my-4" />

          {/* Light Specifics */}
          {isLight && (
             <div className="mb-4">
                <span className="text-xs font-semibold text-gray-400 mb-3 block flex items-center"><Lightbulb size={12} className="mr-1"/> LIGHT</span>
                <div className="flex items-center justify-between mb-3 bg-[#27272a] p-2 rounded">
                    <span className="text-xs text-gray-300">Color</span>
                    <input
                        type="color"
                        value={selectedObject.color}
                        onChange={(e) => onUpdateObject(selectedObject.id, { color: e.target.value })}
                        className="w-6 h-6 rounded cursor-pointer bg-transparent border-0 p-0"
                    />
                </div>
                <PropertySlider label="Intensity" value={selectedObject.intensity} min={0} max={1000} step={1} onChange={(v: number) => onUpdateObject(selectedObject.id, { intensity: v })} />
                <PropertySlider label="Distance" value={selectedObject.distance} min={0} max={100} step={1} onChange={(v: number) => onUpdateObject(selectedObject.id, { distance: v })} />
                {selectedObject.type === 'spotLight' && (
                     <PropertySlider label="Cone Angle" value={selectedObject.angle} min={0} max={1.5} step={0.1} onChange={(v: number) => onUpdateObject(selectedObject.id, { angle: v })} />
                )}
             </div>
          )}

          {/* Geometry Specifics (Dynamic) */}
          {!isLight && (
            <div className="mb-4">
               <span className="text-xs font-semibold text-gray-400 mb-3 block flex items-center"><Settings size={12} className="mr-1"/> GEOMETRY</span>
               
               {['sphere', 'cylinder', 'cone', 'capsule', 'torus', 'torusKnot', 'ring', 'tetrahedron', 'icosahedron', 'octahedron'].includes(selectedObject.type) && (
                   <PropertySlider label="Radius" value={selectedObject.radius ?? 0.5} min={0.1} max={5} step={0.1} onChange={(v: number) => onUpdateObject(selectedObject.id, { radius: v })} />
               )}
               
               {['cylinder', 'cone', 'capsule'].includes(selectedObject.type) && (
                   <PropertySlider label="Height" value={selectedObject.height ?? 1} min={0.1} max={10} step={0.1} onChange={(v: number) => onUpdateObject(selectedObject.id, { height: v })} />
               )}
               
               {['torus', 'torusKnot'].includes(selectedObject.type) && (
                   <PropertySlider label="Tube Thickness" value={selectedObject.tube ?? 0.2} min={0.01} max={2} step={0.01} onChange={(v: number) => onUpdateObject(selectedObject.id, { tube: v })} />
               )}

               <PropertySlider label="Segments" value={selectedObject.radialSegments ?? 16} min={3} max={64} step={1} onChange={(v: number) => onUpdateObject(selectedObject.id, { radialSegments: v })} />
               
               <div className="flex items-center justify-between mt-2">
                   <span className="text-xs text-gray-400">Wireframe</span>
                   <input 
                     type="checkbox" 
                     checked={selectedObject.wireframe || false}
                     onChange={(e) => onUpdateObject(selectedObject.id, { wireframe: e.target.checked })}
                     className="accent-indigo-500"
                   />
               </div>
            </div>
          )}

          <div className="h-px bg-[#27272a] my-4" />

          {/* Material */}
          {!isLight && (
            <div className="mb-4">
                <span className="text-xs font-semibold text-gray-400 mb-3 block">MATERIAL</span>
                
                <div className="flex items-center justify-between mb-3 bg-[#27272a] p-2 rounded">
                    <span className="text-xs text-gray-300">Color</span>
                    <div className="flex items-center gap-2">
                        <span className="text-[10px] text-gray-500 font-mono uppercase">{selectedObject.color}</span>
                        <input
                            type="color"
                            value={selectedObject.color}
                            onChange={(e) => onUpdateObject(selectedObject.id, { color: e.target.value })}
                            className="w-6 h-6 rounded cursor-pointer bg-transparent border-0 p-0"
                        />
                    </div>
                </div>

                <div className="space-y-3">
                <PropertySlider label="Roughness" value={selectedObject.roughness} min={0} max={1} step={0.01} onChange={(v: number) => onUpdateObject(selectedObject.id, { roughness: v })} />
                <PropertySlider label="Metalness" value={selectedObject.metalness} min={0} max={1} step={0.01} onChange={(v: number) => onUpdateObject(selectedObject.id, { metalness: v })} />
                </div>
            </div>
          )}

        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center text-gray-500 p-8 text-center">
            <Box size={48} className="mb-4 opacity-20" />
            <p className="text-sm">Select an object to edit its properties.</p>
        </div>
      )}
    </div>
  );
};

export default Sidebar;
