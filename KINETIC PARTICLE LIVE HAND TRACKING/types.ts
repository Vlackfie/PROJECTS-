export interface Point3D {
  x: number;
  y: number;
  z: number;
}

export type ShapeType = 'sphere' | 'heart' | 'flower' | 'saturn' | 'fireworks' | 'buddha' | 'generated';

export interface ParticleState {
  targetShape: Point3D[];
  color: string;
  count: number;
  shapeType: ShapeType;
  loading: boolean;
}

export interface HandGestures {
  isOpen: boolean;
  tension: number; // 0 to 1, where 1 is fully tense/closed
  distance: number; // Distance between hands (if two) or generic scale factor
  detected: boolean;
}
