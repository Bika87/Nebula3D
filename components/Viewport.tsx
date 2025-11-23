
import React, { useRef, useMemo, useEffect } from 'react';
import { Canvas, useThree, ThreeEvent } from '@react-three/fiber';
import { 
  OrbitControls, 
  TransformControls, 
  Grid, 
  Environment, 
  ContactShadows,
  GizmoHelper,
  GizmoViewport,
  useCursor
} from '@react-three/drei';
import * as THREE from 'three';
import { SceneObject, TransformMode, EditorMode } from '../types';

interface ViewportProps {
  objects: SceneObject[];
  selectedId: string | null;
  transformMode: TransformMode;
  editorMode: EditorMode;
  globalWireframe: boolean;
  resetCameraTrigger: number;
  onSelect: (id: string | null) => void;
  onUpdateObject: (id: string, updates: Partial<SceneObject>) => void;
}

interface DraggableObjectProps {
  obj: SceneObject;
  isSelected: boolean;
  editorMode: EditorMode;
  globalWireframe: boolean;
  onSelect: () => void;
  transformMode: TransformMode;
  onUpdate: (updates: Partial<SceneObject>) => void;
}

// Camera Rig Component to handle programmatic camera moves
const CameraRig = ({ resetTrigger }: { resetTrigger: number }) => {
  const { camera, controls } = useThree();
  
  useEffect(() => {
    if (resetTrigger > 0) {
      // Reset Camera Position
      camera.position.set(8, 8, 8);
      camera.lookAt(0, 0, 0);
      
      // Reset OrbitControls target
      if (controls) {
        // @ts-ignore
        controls.target.set(0, 0, 0);
        // @ts-ignore
        controls.update();
      }
    }
  }, [resetTrigger, camera, controls]);

  return null;
};

const DraggableObject: React.FC<DraggableObjectProps> = ({ 
  obj, 
  isSelected, 
  onSelect, 
  transformMode, 
  editorMode,
  globalWireframe,
  onUpdate 
}) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHover] = React.useState(false);
  useCursor(hovered && editorMode === 'select');

  // Sculpting Logic
  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
    // Only sculpt if: Mode is Sculpt, Object Selected, Mouse Button Down (Primary), and Mesh exists
    if (editorMode === 'sculpt' && isSelected && e.buttons === 1 && meshRef.current) {
      e.stopPropagation(); // Critical: Stop OrbitControls from spinning
      
      const mesh = meshRef.current;
      const geometry = mesh.geometry;
      const posAttribute = geometry.attributes.position;
      const localPoint = mesh.worldToLocal(e.point.clone());
      
      const brushRadius = 0.6;
      const brushStrength = 0.08;

      let modified = false;

      // Iterate vertices to find those within brush radius
      for (let i = 0; i < posAttribute.count; i++) {
        const vx = posAttribute.getX(i);
        const vy = posAttribute.getY(i);
        const vz = posAttribute.getZ(i);
        
        const vertexVec = new THREE.Vector3(vx, vy, vz);
        const dist = localPoint.distanceTo(vertexVec);

        if (dist < brushRadius) {
            // Calculate falloff (smooth sculpting)
            const factor = 0.5 * (1 + Math.cos(Math.PI * dist / brushRadius));
            
            // Push along normal
            const normal = vertexVec.clone().normalize();
            
            // Apply displacement
            posAttribute.setXYZ(
                i, 
                vx + normal.x * brushStrength * factor,
                vy + normal.y * brushStrength * factor,
                vz + normal.z * brushStrength * factor
            );
            modified = true;
        }
      }

      if (modified) {
        posAttribute.needsUpdate = true;
        // Recomputing normals is expensive but necessary for lighting updates
        // Throttle this in production, but for now it's fine for simple meshes
        geometry.computeVertexNormals();
      }
    }
  };

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
      // Prevent selection pass-through or orbit initiation when in sculpt mode
      if (editorMode === 'sculpt' && isSelected) {
          e.stopPropagation();
      }
  };

  // Geometry Factory
  const geometry = useMemo(() => {
    const r = obj.radius ?? 0.5;
    const segments = obj.radialSegments ?? 32;
    // Ensure boxes have segments for sculpting
    const boxSeg = obj.type === 'box' ? (obj.radialSegments ?? 1) : 1; 

    switch (obj.type) {
      case 'box': return <boxGeometry args={[1, 1, 1, boxSeg, boxSeg, boxSeg]} />;
      case 'sphere': return <sphereGeometry args={[r, segments, segments]} />;
      case 'cylinder': return <cylinderGeometry args={[obj.radiusTop ?? 0.5, obj.radiusBottom ?? 0.5, obj.height ?? 1, segments]} />;
      case 'cone': return <coneGeometry args={[r, obj.height ?? 1, segments]} />;
      case 'torus': return <torusGeometry args={[r, obj.tube ?? 0.2, 16, segments]} />;
      case 'plane': return <planeGeometry args={[1, 1, segments, segments]} />;
      case 'capsule': return <capsuleGeometry args={[r, obj.height ?? 1, 4, 8]} />;
      case 'torusKnot': return <torusKnotGeometry args={[r, obj.tube ?? 0.2, segments * 2, 8]} />;
      case 'ring': return <ringGeometry args={[obj.radius ?? 0.3, obj.radiusTop ?? 0.8, segments]} />;
      case 'tetrahedron': return <tetrahedronGeometry args={[r, 0]} />;
      case 'octahedron': return <octahedronGeometry args={[r, 0]} />;
      case 'icosahedron': return <icosahedronGeometry args={[r, 0]} />;
      default: return <boxGeometry />;
    }
  }, [obj.type, obj.radius, obj.radiusTop, obj.radiusBottom, obj.height, obj.tube, obj.radialSegments]);

  // Handle Lights
  if (obj.type === 'pointLight' || obj.type === 'spotLight') {
     return (
        <>
           {isSelected && editorMode === 'select' && (
             <TransformControls
               object={meshRef}
               mode={transformMode}
               onMouseUp={() => {
                 if (meshRef.current) {
                   onUpdate({ position: meshRef.current.position.toArray() });
                 }
               }}
             />
           )}
           <mesh
             ref={meshRef}
             position={obj.position}
             onClick={(e) => { e.stopPropagation(); onSelect(); }}
           >
             <sphereGeometry args={[0.2, 8, 8]} />
             <meshBasicMaterial color={obj.color} wireframe />
             
             {obj.type === 'pointLight' ? (
                 <pointLight 
                    color={obj.color} 
                    intensity={obj.intensity} 
                    distance={obj.distance} 
                    decay={obj.decay ?? 2}
                    castShadow 
                 />
             ) : (
                 <spotLight 
                    color={obj.color} 
                    intensity={obj.intensity} 
                    distance={obj.distance} 
                    angle={obj.angle ?? 0.3}
                    penumbra={obj.penumbra ?? 0}
                    castShadow
                 />
             )}
           </mesh>
           {/* Helper Lines */}
           {isSelected && obj.type === 'spotLight' && meshRef.current && (
                <spotLightHelper args={[meshRef.current.children[0] as THREE.SpotLight, obj.color]} />
           )}
        </>
     );
  }

  return (
    <>
      {isSelected && editorMode === 'select' && obj.type !== 'plane' && (
        <TransformControls
          object={meshRef}
          mode={transformMode}
          onMouseUp={() => {
            if (meshRef.current) {
              onUpdate({
                position: meshRef.current.position.toArray(),
                rotation: [meshRef.current.rotation.x, meshRef.current.rotation.y, meshRef.current.rotation.z],
                scale: meshRef.current.scale.toArray(),
              });
            }
          }}
        />
      )}
      
      <mesh
        ref={meshRef}
        position={obj.position}
        rotation={obj.rotation}
        scale={obj.scale}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
        onPointerOver={() => setHover(true)}
        onPointerOut={() => setHover(false)}
        onPointerMove={handlePointerMove}
        onPointerDown={handlePointerDown}
        castShadow={obj.type !== 'plane'}
        receiveShadow
      >
        {geometry}
        <meshStandardMaterial 
          color={obj.color} 
          roughness={obj.roughness} 
          metalness={obj.metalness}
          wireframe={globalWireframe || obj.wireframe}
          side={THREE.DoubleSide}
        />
      </mesh>
    </>
  );
};

const Viewport: React.FC<ViewportProps> = ({ 
  objects, 
  selectedId, 
  transformMode, 
  editorMode,
  globalWireframe,
  resetCameraTrigger,
  onSelect, 
  onUpdateObject 
}) => {
  return (
    <div className="w-full h-full bg-[#18181b] relative">
      <Canvas 
        shadows 
        camera={{ position: [8, 8, 8], fov: 50 }}
        onPointerMissed={(e) => {
             // Only deselect if we clicked strictly on background (type === 'canvas')
             // R3F onPointerMissed fires when click hits nothing
             if (e.type === 'click') {
                 onSelect(null);
             }
        }}
      >
        <CameraRig resetTrigger={resetCameraTrigger} />

        <fog attach="fog" args={['#18181b', 10, 60]} />
        <ambientLight intensity={0.4} />
        
        <directionalLight 
          position={[10, 10, 5]} 
          intensity={0.8} 
          castShadow 
          shadow-mapSize={[2048, 2048]}
          shadow-bias={-0.0001}
        />
        
        <Environment preset="city" />
        
        <Grid 
          infiniteGrid 
          fadeDistance={30} 
          sectionColor="#4f4f46" 
          cellColor="#27272a" 
          position={[0, -0.01, 0]}
        />
        
        <group>
            {objects.map((obj) => (
            <DraggableObject
                key={obj.id}
                obj={obj}
                isSelected={selectedId === obj.id}
                editorMode={editorMode}
                globalWireframe={globalWireframe}
                onSelect={() => onSelect(obj.id)}
                transformMode={transformMode}
                onUpdate={(updates) => onUpdateObject(obj.id, updates)}
            />
            ))}
        </group>

        <ContactShadows 
          position={[0, 0, 0]} 
          opacity={0.5} 
          scale={50} 
          blur={1.5} 
          far={10} 
          resolution={256} 
          color="#000000" 
        />

        <OrbitControls 
            makeDefault 
            minPolarAngle={0} 
            maxPolarAngle={Math.PI / 1.8} 
            maxDistance={50}
            minDistance={1}
            enabled={editorMode !== 'sculpt' || !selectedId} // Optional: purely disable if sculpting to be safe, but event propagation stop usually works better for seamless feel
        />
        
        <GizmoHelper alignment="bottom-right" margin={[80, 80]}>
          <GizmoViewport axisColors={['#ef4444', '#22c55e', '#3b82f6']} labelColor="white" />
        </GizmoHelper>
      </Canvas>
    </div>
  );
};

export default Viewport;
