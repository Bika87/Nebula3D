
export type ShapeType = 
  | 'box' 
  | 'sphere' 
  | 'cylinder' 
  | 'torus' 
  | 'cone' 
  | 'plane'
  | 'capsule'
  | 'torusKnot'
  | 'ring'
  | 'tetrahedron'
  | 'icosahedron'
  | 'octahedron'
  | 'pointLight'
  | 'spotLight';

export interface SceneObject {
  id: string;
  name: string;
  type: ShapeType;
  position: [number, number, number];
  rotation: [number, number, number]; // Euler angles in radians
  scale: [number, number, number];
  color: string;
  roughness: number;
  metalness: number;
  
  // Geometry Specifics
  wireframe?: boolean;
  radius?: number; // Sphere, Cylinder, Torus, etc.
  radiusTop?: number; // Cylinder
  radiusBottom?: number; // Cylinder
  height?: number; // Cylinder, Cone, Capsule
  tube?: number; // Torus, TorusKnot
  radialSegments?: number;
  tubularSegments?: number;
  arc?: number;
  
  // Light Specifics
  intensity?: number;
  distance?: number;
  decay?: number;
  angle?: number; // SpotLight
  penumbra?: number; // SpotLight
}

export type TransformMode = 'translate' | 'rotate' | 'scale';
export type EditorMode = 'select' | 'sculpt';

export interface AppState {
  objects: SceneObject[];
  selectedId: string | null;
  transformMode: TransformMode;
  editorMode: EditorMode;
  globalWireframe: boolean;
  resetCameraTrigger: number; // Increment to trigger reset
}

export const INITIAL_SCENE: SceneObject[] = [
  {
    id: '1',
    name: 'Base Cube',
    type: 'box',
    position: [0, 0.5, 0],
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    color: '#6366f1',
    roughness: 0.1,
    metalness: 0.1,
    wireframe: false,
    radialSegments: 16 // Enough for basic sculpting
  },
  {
    id: 'light-1',
    name: 'Main Spot',
    type: 'spotLight',
    position: [5, 8, 5],
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    color: '#ffffff',
    intensity: 200,
    distance: 20,
    angle: 0.5,
    penumbra: 0.5,
    roughness: 0,
    metalness: 0
  },
  {
    id: 'floor',
    name: 'Floor',
    type: 'plane',
    position: [0, 0, 0],
    rotation: [-Math.PI / 2, 0, 0],
    scale: [20, 20, 1],
    color: '#27272a',
    roughness: 0.8,
    metalness: 0.2,
    wireframe: false
  }
];