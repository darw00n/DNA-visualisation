/**
 * Neural Field - network of connections between particle anchors
 *
 * Appears at epoch 3+. Line segments connecting sampled points.
 * Density increases with epoch progression.
 */

import { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { VisualParams } from './mapping';

interface NeuralFieldProps {
  visualParams: VisualParams;
}

const MAX_NODES = 50;
const MAX_CONNECTIONS = 120;

export function NeuralField({ visualParams }: NeuralFieldProps) {
  const linesRef = useRef<THREE.LineSegments>(null);
  const nodesRef = useRef<THREE.Vector3[]>([]);

  // Create geometry
  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(MAX_CONNECTIONS * 2 * 3); // 2 points per line, 3 coords per point
    const colors = new Float32Array(MAX_CONNECTIONS * 2 * 3);

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    return geo;
  }, []);

  const material = useMemo(() => {
    return new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.4,
      blending: THREE.AdditiveBlending,
    });
  }, []);

  // Initialize nodes
  useEffect(() => {
    nodesRef.current = [];
    for (let i = 0; i < MAX_NODES; i++) {
      const angle = (i / MAX_NODES) * Math.PI * 2;
      const radius = 2 + Math.random() * 1.5;
      const y = (Math.random() - 0.5) * 8;

      nodesRef.current.push(
        new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius)
      );
    }
  }, []);

  // Animation
  useFrame((state) => {
    if (!linesRef.current) return;

    const density = visualParams.neuralFieldDensity;

    // Only visible at epoch 3+
    if (density <= 0) {
      linesRef.current.visible = false;
      return;
    }

    linesRef.current.visible = true;

    // Calculate number of connections based on density
    const connectionCount = Math.floor(MAX_CONNECTIONS * density);

    const positions = geometry.attributes.position.array as Float32Array;
    const colors = geometry.attributes.color.array as Float32Array;

    // Animate nodes with slow drift
    const time = state.clock.elapsedTime;
    nodesRef.current.forEach((node, i) => {
      const angle = (i / MAX_NODES) * Math.PI * 2 + time * 0.1;
      const radius = 2 + Math.sin(time * 0.3 + i) * 0.5;
      const y = Math.sin(time * 0.2 + i * 0.5) * 4;

      node.x = Math.cos(angle) * radius;
      node.y = y;
      node.z = Math.sin(angle) * radius;
    });

    // Create connections between nearby nodes
    let connectionIndex = 0;
    for (let i = 0; i < MAX_NODES && connectionIndex < connectionCount; i++) {
      for (let j = i + 1; j < MAX_NODES && connectionIndex < connectionCount; j++) {
        const dist = nodesRef.current[i].distanceTo(nodesRef.current[j]);

        // Only connect nodes within certain distance
        if (dist < 3.5) {
          const idx = connectionIndex * 6;

          // Start point
          positions[idx] = nodesRef.current[i].x;
          positions[idx + 1] = nodesRef.current[i].y;
          positions[idx + 2] = nodesRef.current[i].z;

          // End point
          positions[idx + 3] = nodesRef.current[j].x;
          positions[idx + 4] = nodesRef.current[j].y;
          positions[idx + 5] = nodesRef.current[j].z;

          // Color based on visual params
          const hue = visualParams.basePairHue;
          const color = new THREE.Color().setHSL(hue, 0.6, 0.5);

          // Both vertices same color
          colors[idx] = color.r;
          colors[idx + 1] = color.g;
          colors[idx + 2] = color.b;
          colors[idx + 3] = color.r;
          colors[idx + 4] = color.g;
          colors[idx + 5] = color.b;

          connectionIndex++;
        }
      }
    }

    // Zero out remaining connections
    for (let i = connectionIndex; i < MAX_CONNECTIONS; i++) {
      const idx = i * 6;
      positions[idx] = 0;
      positions[idx + 1] = 0;
      positions[idx + 2] = 0;
      positions[idx + 3] = 0;
      positions[idx + 4] = 0;
      positions[idx + 5] = 0;
    }

    geometry.attributes.position.needsUpdate = true;
    geometry.attributes.color.needsUpdate = true;
    geometry.setDrawRange(0, connectionCount * 2);
  });

  return <lineSegments ref={linesRef} geometry={geometry} material={material} />;
}
