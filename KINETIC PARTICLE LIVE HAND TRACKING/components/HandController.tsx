import React, { useEffect, useRef, useState } from 'react';
import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';
import { HandGestures } from '../types';

interface HandControllerProps {
  onUpdate: (gestures: HandGestures) => void;
}

export const HandController: React.FC<HandControllerProps> = ({ onUpdate }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [loaded, setLoaded] = useState(false);
  
  useEffect(() => {
    let handLandmarker: HandLandmarker | null = null;
    let animationFrameId: number;

    const setupMediaPipe = async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3/wasm"
        );
        handLandmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: `https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task`,
            delegate: "GPU"
          },
          runningMode: "VIDEO",
          numHands: 2
        });
        setLoaded(true);
        startWebcam();
      } catch (e) {
        console.error("Failed to load MediaPipe:", e);
      }
    };

    const startWebcam = async () => {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ 
            video: { width: 640, height: 480, facingMode: "user" } 
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.addEventListener("loadeddata", predictWebcam);
        }
      }
    };

    const predictWebcam = () => {
      if (!handLandmarker || !videoRef.current) return;
      
      const startTimeMs = performance.now();
      if (videoRef.current.currentTime > 0) {
        const result = handLandmarker.detectForVideo(videoRef.current, startTimeMs);
        
        let tension = 0;
        let distance = 1;
        let detected = false;
        let isOpen = true;

        if (result.landmarks && result.landmarks.length > 0) {
            detected = true;
            // Process first hand for tension
            const hand1 = result.landmarks[0];
            
            // Calculate "openness" based on distance between wrist (0) and finger tips (4, 8, 12, 16, 20)
            // Normalized roughly by palm size
            const wrist = hand1[0];
            const tips = [4, 8, 12, 16, 20].map(i => hand1[i]);
            
            // Simple logic: If fingertips are close to wrist, it's a fist
            let avgDistToWrist = 0;
            tips.forEach(tip => {
                const d = Math.sqrt(
                    Math.pow(tip.x - wrist.x, 2) + 
                    Math.pow(tip.y - wrist.y, 2) + 
                    Math.pow(tip.z - wrist.z, 2)
                );
                avgDistToWrist += d;
            });
            avgDistToWrist /= 5;

            // Approximate thresholds for "open" vs "closed"
            // Typical normalized coords: Open ~ 0.3-0.4, Closed ~ 0.1-0.15
            const minOpen = 0.15;
            const maxOpen = 0.35;
            const normalizedTension = Math.max(0, Math.min(1, 1 - (avgDistToWrist - minOpen) / (maxOpen - minOpen)));
            
            tension = normalizedTension; // 1 = Closed/Tense, 0 = Open/Relaxed
            isOpen = tension < 0.5;

            // If two hands, calculate distance for scale
            if (result.landmarks.length > 1) {
                const hand2 = result.landmarks[1];
                const wrist2 = hand2[0];
                const dHands = Math.sqrt(
                    Math.pow(wrist.x - wrist2.x, 2) + 
                    Math.pow(wrist.y - wrist2.y, 2) 
                );
                // Map screen distance (0-1) to scale factor (0.5 - 2.5)
                distance = 0.5 + dHands * 3;
            } else {
                distance = 1.0;
            }
        }

        onUpdate({ tension, distance, detected, isOpen });
      }
      
      animationFrameId = requestAnimationFrame(predictWebcam);
    };

    setupMediaPipe();

    return () => {
      cancelAnimationFrame(animationFrameId);
      if (handLandmarker) handLandmarker.close();
    };
  }, [onUpdate]);

  return (
    <div className="fixed bottom-4 right-4 w-32 h-24 bg-black/50 rounded-lg overflow-hidden border border-white/10 z-50 opacity-50 hover:opacity-100 transition-opacity">
        <video 
            ref={videoRef} 
            autoPlay 
            playsInline 
            muted 
            className={`w-full h-full object-cover transform -scale-x-100 ${loaded ? 'opacity-100' : 'opacity-0'}`}
        />
        {!loaded && <div className="absolute inset-0 flex items-center justify-center text-xs text-white">Init Camera...</div>}
    </div>
  );
};
