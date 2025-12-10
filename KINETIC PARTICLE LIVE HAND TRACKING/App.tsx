import React, { useState, useEffect, useCallback } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, Bloom, EffectComposer } from '@react-three/drei';
import { Point3D, ShapeType, HandGestures } from './types';
import { HandController } from './components/HandController';
import { ParticleScene } from './components/ParticleScene';
import { UI } from './components/UI';
import { 
    generateSphere, 
    generateHeart, 
    generateFlower, 
    generateSaturn, 
    generateFireworks,
    generateBuddhaFallback,
    interpolatePoints 
} from './utils/shapes';
import { generateShapePoints } from './services/gemini';

const App: React.FC = () => {
  const [currentShape, setCurrentShape] = useState<ShapeType>('sphere');
  const [targetPoints, setTargetPoints] = useState<Point3D[]>([]);
  const [color, setColor] = useState('#00ccff');
  const [isGenerating, setIsGenerating] = useState(false);
  
  // Hand control state
  const [handGestures, setHandGestures] = useState<HandGestures>({
    detected: false,
    tension: 0,
    isOpen: true,
    distance: 1
  });

  const particleCount = 4000;

  // Load shape logic
  const loadShape = useCallback(async (shape: ShapeType, prompt?: string) => {
    let points: Point3D[] = [];
    
    switch (shape) {
        case 'sphere': points = generateSphere(particleCount); break;
        case 'heart': points = generateHeart(particleCount); break;
        case 'flower': points = generateFlower(particleCount); break;
        case 'saturn': points = generateSaturn(particleCount); break;
        case 'fireworks': points = generateFireworks(particleCount); break;
        case 'buddha': points = generateBuddhaFallback(particleCount); break;
        case 'generated':
            if (prompt) {
                setIsGenerating(true);
                const seed = await generateShapePoints(prompt);
                if (seed.length > 0) {
                    points = interpolatePoints(seed, particleCount);
                } else {
                    // Fallback if API fails or empty
                    points = generateSphere(particleCount);
                }
                setIsGenerating(false);
            } else {
                points = generateSphere(particleCount);
            }
            break;
    }
    setTargetPoints(points);
  }, []);

  // Initial load
  useEffect(() => {
    loadShape('sphere');
  }, [loadShape]);

  const handleShapeChange = (shape: ShapeType) => {
    setCurrentShape(shape);
    loadShape(shape);
  };

  const handleGenerate = (prompt: string) => {
    if (!prompt.trim()) return;
    setCurrentShape('generated');
    loadShape('generated', prompt);
  };

  return (
    <div className="w-full h-screen relative bg-black">
      <HandController onUpdate={setHandGestures} />
      
      <div className="absolute inset-0 z-0">
        <Canvas camera={{ position: [0, 0, 4], fov: 45 }}>
          <color attach="background" args={['#050505']} />
          <ambientLight intensity={0.5} />
          
          <ParticleScene 
            targetPoints={targetPoints} 
            handGestures={handGestures} 
            color={color} 
          />
          
          <OrbitControls 
            enablePan={false} 
            enableZoom={true} 
            minDistance={2} 
            maxDistance={8} 
            autoRotate={!handGestures.detected}
            autoRotateSpeed={0.5}
          />
          
          <EffectComposer>
             <Bloom luminanceThreshold={0.2} luminanceSmoothing={0.9} height={300} intensity={1.5} />
          </EffectComposer>
        </Canvas>
      </div>

      <UI 
        currentShape={currentShape}
        onShapeChange={handleShapeChange}
        currentColor={color}
        onColorChange={setColor}
        onGenerate={handleGenerate}
        isGenerating={isGenerating}
        handStatus={{ detected: handGestures.detected, tension: handGestures.tension }}
      />
    </div>
  );
};

export default App;
