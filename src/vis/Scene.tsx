/**
 * Main 3D Scene - integrates all visual components
 */

import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import { DNAHelix } from './DNAHelix';
import { BatchParticles } from './BatchParticles';
import { NeuralField } from './NeuralField';
import { Humanoid } from './Humanoid';
import { useTrainingStore } from '../state/useTrainingStore';
import { mapMetricsToVisuals } from './mapping';
import { useMemo } from 'react';

export function Scene() {
  const currentMetrics = useTrainingStore((state) => state.currentMetrics);

  // Map metrics to visual parameters
  const visualParams = useMemo(() => {
    if (!currentMetrics) {
      return mapMetricsToVisuals({
        t: Date.now(),
        epoch: 0,
        batch: 0,
        batches_in_epoch: 45,
        loss: 0.42,
        loss_delta: 0,
        grad_norm: 3.2,
        weight_var: 0.012,
        images_per_sec: 25,
        attention_stats: {
          face: 0.25,
          torso: 0.30,
          limbs: 0.25,
          background: 0.20,
        },
      });
    }
    return mapMetricsToVisuals(currentMetrics);
  }, [currentMetrics]);

  return (
    <Canvas style={{ background: '#0a0e27' }}>
      <PerspectiveCamera makeDefault position={[0, 2, 12]} fov={50} />
      <OrbitControls
        enablePan={true}
        enableZoom={true}
        enableRotate={true}
        minDistance={5}
        maxDistance={25}
        maxPolarAngle={Math.PI / 1.5}
        minPolarAngle={Math.PI / 4}
      />

      {/* Lights */}
      <ambientLight intensity={0.3} />
      <pointLight position={[10, 10, 10]} intensity={0.8} color="#ffffff" />
      <pointLight position={[-10, -10, -10]} intensity={0.4} color="#4fc3f7" />
      <spotLight
        position={[0, 15, 0]}
        angle={0.5}
        penumbra={1}
        intensity={0.5}
        color="#ff6b9d"
      />

      {/* Main components */}
      <DNAHelix visualParams={visualParams} />
      <BatchParticles visualParams={visualParams} />
      <NeuralField visualParams={visualParams} />
      <Humanoid visualParams={visualParams} />

      {/* Post-processing */}
      <EffectComposer>
        <Bloom luminanceThreshold={0.2} luminanceSmoothing={0.9} intensity={0.5} />
        <Vignette eskil={false} offset={0.1} darkness={0.5} />
      </EffectComposer>
    </Canvas>
  );
}
