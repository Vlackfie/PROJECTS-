import React, { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Point3D, HandGestures } from '../types';

interface ParticleSceneProps {
  targetPoints: Point3D[];
  handGestures: HandGestures;
  color: string;
}

const COUNT = 4000;
const DUMMY = new THREE.Object3D();
const POS_VECTOR = new THREE.Vector3();
const COLOR = new THREE.Color();

export const ParticleScene: React.FC<ParticleSceneProps> = ({ targetPoints, handGestures, color }) => {
  const mesh = useRef<THREE.InstancedMesh>(null);
  
  // Current positions of particles
  const currentPositions = useRef<Float32Array>(new Float32Array(COUNT * 3));
  // Velocities for organic movement
  const velocities = useRef<Float32Array>(new Float32Array(COUNT * 3));
  
  // Initialize random positions
  useMemo(() => {
    for (let i = 0; i < COUNT * 3; i++) {
        currentPositions.current[i] = (Math.random() - 0.5) * 10;
        velocities.current[i] = 0;
    }
  }, []);

  useEffect(() => {
      // Update color
      COLOR.set(color);
      if (mesh.current) {
        for (let i = 0; i < COUNT; i++) {
            mesh.current.setColorAt(i, COLOR);
        }
        mesh.current.instanceColor!.needsUpdate = true;
      }
  }, [color]);

  useFrame((state, delta) => {
    if (!mesh.current) return;

    // Smooth delta for stable physics
    const dt = Math.min(delta, 0.1);
    const time = state.clock.getElapsedTime();

    // Hand control factors
    // If tension is high (closed hand), particles contract/tighten.
    // If tension is low (open hand), particles expand/float.
    // Distance controls global scale.
    
    // Default "idle" animation parameters if no hand detected
    const targetScale = handGestures.detected ? handGestures.distance : 1.2 + Math.sin(time * 0.5) * 0.2;
    const tension = handGestures.detected ? handGestures.tension : 0.2; // Low tension = relaxed
    
    // Physics Loop
    for (let i = 0; i < COUNT; i++) {
      const idx = i * 3;
      
      // Get Target Position based on shape
      // If we have fewer target points than particles, wrap around
      const targetIdx = i % targetPoints.length;
      const tx = targetPoints[targetIdx].x * targetScale;
      const ty = targetPoints[targetIdx].y * targetScale;
      const tz = targetPoints[targetIdx].z * targetScale;

      // Current pos
      const cx = currentPositions.current[idx];
      const cy = currentPositions.current[idx+1];
      const cz = currentPositions.current[idx+2];

      // Attraction force to target shape
      // Higher tension = stronger attraction (tighter shape)
      const attractionSpeed = 2.0 + (tension * 5.0); 
      
      const dx = tx - cx;
      const dy = ty - cy;
      const dz = tz - cz;

      // Update velocity (Spring physics)
      velocities.current[idx] += dx * attractionSpeed * dt;
      velocities.current[idx+1] += dy * attractionSpeed * dt;
      velocities.current[idx+2] += dz * attractionSpeed * dt;

      // Damping (Friction)
      // High tension = Low friction (snap to shape)
      // Low tension = High friction (floaty) -> Actually, usually inverse for visual effect
      // Let's make "Tension" mean "High Energy/Jitter" and "Open" mean "Smooth"
      // Wait, user said "Tension and closing... control scaling and expansion".
      // Let's interpret: Close hand = Compress/Contract. Open hand = Expand.
      
      // If hand is closed (tension ~ 1), we want particles to converge tightly.
      // If hand is open (tension ~ 0), we want them to drift or expand.
      
      // Let's add a "noise" force based on tension
      const noiseAmp = (1 - tension) * 0.5; // More noise when relaxed/open
      
      velocities.current[idx] += (Math.random() - 0.5) * noiseAmp * dt;
      velocities.current[idx+1] += (Math.random() - 0.5) * noiseAmp * dt;
      velocities.current[idx+2] += (Math.random() - 0.5) * noiseAmp * dt;

      const friction = 0.90 + (tension * 0.05); // 0.90 to 0.95
      velocities.current[idx] *= friction;
      velocities.current[idx+1] *= friction;
      velocities.current[idx+2] *= friction;

      // Update position
      currentPositions.current[idx] += velocities.current[idx] * dt;
      currentPositions.current[idx+1] += velocities.current[idx+1] * dt;
      currentPositions.current[idx+2] += velocities.current[idx+2] * dt;

      // Add simple rotation to the whole group logic (optional, individual orbit)
      // Or just update the matrix
      POS_VECTOR.set(
          currentPositions.current[idx],
          currentPositions.current[idx+1],
          currentPositions.current[idx+2]
      );

      DUMMY.position.copy(POS_VECTOR);
      
      // Scale individual particles based on tension?
      const pScale = 0.05 + (tension * 0.05);
      DUMMY.scale.setScalar(pScale);
      
      DUMMY.updateMatrix();
      mesh.current.setMatrixAt(i, DUMMY.matrix);
    }
    
    mesh.current.instanceMatrix.needsUpdate = true;
    // Rotate the whole mesh slowly
    mesh.current.rotation.y += dt * 0.1 * (1 + tension);
  });

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, COUNT]}>
      <sphereGeometry args={[1, 8, 8]} />
      <meshStandardMaterial 
        toneMapped={false}
        emissive={color}
        emissiveIntensity={2}
        color={color}
        roughness={0.1}
        metalness={0.8}
      />
    </instancedMesh>
  );
};
