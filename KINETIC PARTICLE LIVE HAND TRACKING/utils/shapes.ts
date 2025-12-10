import { Point3D } from "../types";

const random = () => Math.random() * 2 - 1;

export const generateSphere = (count: number): Point3D[] => {
  const points: Point3D[] = [];
  for (let i = 0; i < count; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(Math.random() * 2 - 1);
    const r = 1.5;
    points.push({
      x: r * Math.sin(phi) * Math.cos(theta),
      y: r * Math.sin(phi) * Math.sin(theta),
      z: r * Math.cos(phi),
    });
  }
  return points;
};

export const generateHeart = (count: number): Point3D[] => {
  const points: Point3D[] = [];
  for (let i = 0; i < count; i++) {
    // Heart formula
    let t = Math.random() * Math.PI * 2;
    let u = Math.random() * Math.PI;
    
    // 3D Heart approximation
    const x = 1.6 * 16 * Math.pow(Math.sin(t), 3);
    const y = 1.6 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
    const z = 4 * Math.cos(u) * Math.sin(t); // Add some depth
    
    // Scale down
    points.push({ x: x / 15, y: y / 15, z: z / 15 });
  }
  return points;
};

export const generateFlower = (count: number): Point3D[] => {
  const points: Point3D[] = [];
  for (let i = 0; i < count; i++) {
    const u = Math.random() * Math.PI * 2;
    const v = Math.random() * Math.PI;
    const r = Math.sin(5 * u) * 1.5 + 0.5; // Petals
    
    points.push({
      x: r * Math.sin(v) * Math.cos(u),
      y: r * Math.sin(v) * Math.sin(u),
      z: r * Math.cos(v) * 0.5, // Flattened
    });
  }
  return points;
};

export const generateSaturn = (count: number): Point3D[] => {
  const points: Point3D[] = [];
  // Planet
  for (let i = 0; i < count * 0.4; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(Math.random() * 2 - 1);
    const r = 0.8;
    points.push({
      x: r * Math.sin(phi) * Math.cos(theta),
      y: r * Math.sin(phi) * Math.sin(theta),
      z: r * Math.cos(phi),
    });
  }
  // Rings
  for (let i = 0; i < count * 0.6; i++) {
    const angle = Math.random() * Math.PI * 2;
    const dist = 1.2 + Math.random() * 0.8;
    points.push({
      x: dist * Math.cos(angle),
      y: (Math.random() - 0.5) * 0.1,
      z: dist * Math.sin(angle),
    });
  }
  return points;
};

export const generateFireworks = (count: number): Point3D[] => {
    const points: Point3D[] = [];
    const numBursts = 5;
    const particlesPerBurst = count / numBursts;
    
    for (let b = 0; b < numBursts; b++) {
        const cx = (Math.random() - 0.5) * 2;
        const cy = (Math.random() - 0.5) * 2;
        const cz = (Math.random() - 0.5) * 2;
        
        for (let i = 0; i < particlesPerBurst; i++) {
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(Math.random() * 2 - 1);
            const r = Math.random() * 0.5;
            points.push({
                x: cx + r * Math.sin(phi) * Math.cos(theta),
                y: cy + r * Math.sin(phi) * Math.sin(theta),
                z: cz + r * Math.cos(phi)
            });
        }
    }
    return points;
}

// Fallback for Buddha if not generated, simple meditative stack
export const generateBuddhaFallback = (count: number): Point3D[] => {
  const points: Point3D[] = [];
  // Base
  for(let i=0; i< count * 0.3; i++) {
     const r = 1.0 * Math.sqrt(Math.random());
     const theta = Math.random() * 2 * Math.PI;
     points.push({x: r * Math.cos(theta), y: -1 + Math.random() * 0.4, z: r * Math.sin(theta)});
  }
  // Body
  for(let i=0; i< count * 0.4; i++) {
     const theta = Math.random() * 2 * Math.PI;
     const y = -0.6 + Math.random() * 1.0;
     const r = (0.5 - Math.abs(y - 0)) * 1.2; 
     points.push({x: r * Math.cos(theta), y, z: r * Math.sin(theta)});
  }
  // Head
  for(let i=0; i< count * 0.3; i++) {
     const theta = Math.random() * 2 * Math.PI;
     const phi = Math.acos(2 * Math.random() - 1);
     const r = 0.35;
     points.push({
        x: r * Math.sin(phi) * Math.cos(theta), 
        y: 0.6 + r * Math.sin(phi) * Math.sin(theta), 
        z: r * Math.cos(phi)
     });
  }
  return points;
}

export const interpolatePoints = (seedPoints: Point3D[], totalCount: number): Point3D[] => {
    if (seedPoints.length === 0) return generateSphere(totalCount);
    const result: Point3D[] = [];
    for (let i = 0; i < totalCount; i++) {
        const seed = seedPoints[i % seedPoints.length];
        // Add some jitter to fill volume
        result.push({
            x: seed.x + (Math.random() - 0.5) * 0.1,
            y: seed.y + (Math.random() - 0.5) * 0.1,
            z: seed.z + (Math.random() - 0.5) * 0.1,
        });
    }
    return result;
}
