/**
 * Batch Particles - GPU particle system
 *
 * Particles spiral toward the helix and are absorbed.
 * Spawn rate driven by batch progress metric.
 */

import { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { VisualParams } from './mapping';

interface BatchParticlesProps {
  visualParams: VisualParams;
}

const MAX_PARTICLES = 500;
const PARTICLE_LIFETIME = 3.0; // seconds
const ORBIT_RADIUS = 4.0;

interface Particle {
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  life: number; // 0-1, 1 = just spawned, 0 = dead
  birthTime: number;
  spiralAngle: number;
  spiralSpeed: number;
}

export function BatchParticles({ visualParams }: BatchParticlesProps) {
  const particlesRef = useRef<THREE.Points>(null);
  const particles = useRef<Particle[]>([]);
  const spawnAccumulator = useRef(0);

  // Create geometry and material
  const { geometry, material } = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(MAX_PARTICLES * 3);
    const colors = new Float32Array(MAX_PARTICLES * 3);
    const sizes = new Float32Array(MAX_PARTICLES);

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

    const mat = new THREE.PointsMaterial({
      size: 0.15,
      vertexColors: true,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    });

    return { geometry: geo, material: mat };
  }, []);

  // Initialize particles array
  useEffect(() => {
    particles.current = [];
    for (let i = 0; i < MAX_PARTICLES; i++) {
      particles.current.push(createDeadParticle());
    }
  }, []);

  function createDeadParticle(): Particle {
    return {
      position: new THREE.Vector3(),
      velocity: new THREE.Vector3(),
      life: 0,
      birthTime: 0,
      spiralAngle: 0,
      spiralSpeed: 0,
    };
  }

  function spawnParticle(time: number): Particle {
    // Spawn at random position on outer orbit
    const angle = Math.random() * Math.PI * 2;
    const height = (Math.random() - 0.5) * 8;

    return {
      position: new THREE.Vector3(
        Math.cos(angle) * ORBIT_RADIUS,
        height,
        Math.sin(angle) * ORBIT_RADIUS
      ),
      velocity: new THREE.Vector3(),
      life: 1.0,
      birthTime: time,
      spiralAngle: angle,
      spiralSpeed: 0.5 + Math.random() * 0.5,
    };
  }

  // Animation loop
  useFrame((state, delta) => {
    if (!particlesRef.current) return;

    const time = state.clock.elapsedTime;

    // Spawn particles based on spawn rate
    const spawnRate = visualParams.particleSpawnRate;
    spawnAccumulator.current += delta * spawnRate;

    while (spawnAccumulator.current >= 1.0) {
      spawnAccumulator.current -= 1.0;

      // Find dead particle to respawn
      const deadIndex = particles.current.findIndex((p) => p.life <= 0);
      if (deadIndex !== -1) {
        particles.current[deadIndex] = spawnParticle(time);
      }
    }

    // Update particles
    const positions = geometry.attributes.position.array as Float32Array;
    const colors = geometry.attributes.color.array as Float32Array;
    const sizes = geometry.attributes.size.array as Float32Array;

    particles.current.forEach((p, i) => {
      if (p.life <= 0) {
        // Dead particle
        sizes[i] = 0;
        return;
      }

      // Update lifetime
      const age = time - p.birthTime;
      p.life = 1.0 - age / PARTICLE_LIFETIME;

      if (p.life <= 0) {
        sizes[i] = 0;
        return;
      }

      // Spiral motion toward center
      p.spiralAngle += p.spiralSpeed * delta;
      const currentRadius = ORBIT_RADIUS * p.life; // Shrink radius as life decreases

      p.position.x = Math.cos(p.spiralAngle) * currentRadius;
      p.position.z = Math.sin(p.spiralAngle) * currentRadius;
      // Y stays mostly constant with slight drift toward center
      p.position.y += (0 - p.position.y) * 0.3 * delta;

      // Update buffer
      positions[i * 3] = p.position.x;
      positions[i * 3 + 1] = p.position.y;
      positions[i * 3 + 2] = p.position.z;

      // Color based on life and visual params
      const hue = visualParams.basePairHue;
      const colorValue = THREE.MathUtils.lerp(0.3, 1.0, p.life);

      // Convert hue to RGB
      const color = new THREE.Color().setHSL(hue, 0.7, 0.5 * colorValue);
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;

      // Size based on life
      sizes[i] = 0.15 * p.life;
    });

    geometry.attributes.position.needsUpdate = true;
    geometry.attributes.color.needsUpdate = true;
    geometry.attributes.size.needsUpdate = true;
  });

  return <points ref={particlesRef} geometry={geometry} material={material} />;
}
