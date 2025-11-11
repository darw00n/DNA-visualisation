/**
 * DNA Helix with instanced base pairs
 *
 * Creates two helical strands with base pairs connecting them.
 * Uses instanced rendering for performance with thousands of base pairs.
 * Custom shader material for per-instance hue and brightness.
 */

import { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { smoothLerp } from '../utils/easing';
import type { VisualParams } from './mapping';

interface DNAHelixProps {
  visualParams: VisualParams;
}

const HELIX_HEIGHT = 12;
const HELIX_RADIUS = 1.2;
const TURNS = 3;
const BASE_PAIR_COUNT = 2000;
const STRAND_RADIUS = 0.08;

export function DNAHelix({ visualParams }: DNAHelixProps) {
  const helixGroupRef = useRef<THREE.Group>(null);
  const basePairsRef = useRef<THREE.InstancedMesh>(null);
  const strand1Ref = useRef<THREE.Mesh>(null);
  const strand2Ref = useRef<THREE.Mesh>(null);

  // Smoothed animation targets
  const animState = useRef({
    currentRotationSpeed: 0.5,
    currentVibration: 0.05,
    currentHue: 0.5,
    currentBrightness: 0.5,
  });

  // Generate helix geometry
  const { strand1Geometry, strand2Geometry, basePairPositions } = useMemo(() => {
    // Create helix curves
    const curve1 = new THREE.CurvePath<THREE.Vector3>();
    const curve2 = new THREE.CurvePath<THREE.Vector3>();

    const segments = 200;
    for (let i = 0; i < segments; i++) {
      const t = i / segments;
      const y = t * HELIX_HEIGHT - HELIX_HEIGHT / 2;
      const angle = t * Math.PI * 2 * TURNS;

      const x1 = Math.cos(angle) * HELIX_RADIUS;
      const z1 = Math.sin(angle) * HELIX_RADIUS;
      const x2 = Math.cos(angle + Math.PI) * HELIX_RADIUS;
      const z2 = Math.sin(angle + Math.PI) * HELIX_RADIUS;

      if (i < segments - 1) {
        const nextT = (i + 1) / segments;
        const nextY = nextT * HELIX_HEIGHT - HELIX_HEIGHT / 2;
        const nextAngle = nextT * Math.PI * 2 * TURNS;

        curve1.add(
          new THREE.LineCurve3(
            new THREE.Vector3(x1, y, z1),
            new THREE.Vector3(
              Math.cos(nextAngle) * HELIX_RADIUS,
              nextY,
              Math.sin(nextAngle) * HELIX_RADIUS
            )
          )
        );

        curve2.add(
          new THREE.LineCurve3(
            new THREE.Vector3(x2, y, z2),
            new THREE.Vector3(
              Math.cos(nextAngle + Math.PI) * HELIX_RADIUS,
              nextY,
              Math.sin(nextAngle + Math.PI) * HELIX_RADIUS
            )
          )
        );
      }
    }

    const strand1Geo = new THREE.TubeGeometry(curve1, 200, STRAND_RADIUS, 8, false);
    const strand2Geo = new THREE.TubeGeometry(curve2, 200, STRAND_RADIUS, 8, false);

    // Calculate base pair positions
    const positions: Array<{ pos: THREE.Vector3; rotation: number }> = [];
    for (let i = 0; i < BASE_PAIR_COUNT; i++) {
      const t = i / BASE_PAIR_COUNT;
      const y = t * HELIX_HEIGHT - HELIX_HEIGHT / 2;
      const angle = t * Math.PI * 2 * TURNS;

      const x1 = Math.cos(angle) * HELIX_RADIUS;
      const z1 = Math.sin(angle) * HELIX_RADIUS;

      positions.push({
        pos: new THREE.Vector3(x1, y, z1),
        rotation: angle,
      });
    }

    return {
      strand1Geometry: strand1Geo,
      strand2Geometry: strand2Geo,
      basePairPositions: positions,
    };
  }, []);

  // Custom shader material for base pairs
  const basePairMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uHue: { value: 0.5 },
        uBrightness: { value: 0.5 },
        uTime: { value: 0 },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vPosition;

        void main() {
          vNormal = normalize(normalMatrix * normal);
          vPosition = position;
          gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uHue;
        uniform float uBrightness;
        varying vec3 vNormal;
        varying vec3 vPosition;

        vec3 hslToRgb(float h, float s, float l) {
          float c = (1.0 - abs(2.0 * l - 1.0)) * s;
          float x = c * (1.0 - abs(mod(h * 6.0, 2.0) - 1.0));
          float m = l - c / 2.0;

          vec3 rgb;
          if (h < 1.0/6.0) rgb = vec3(c, x, 0.0);
          else if (h < 2.0/6.0) rgb = vec3(x, c, 0.0);
          else if (h < 3.0/6.0) rgb = vec3(0.0, c, x);
          else if (h < 4.0/6.0) rgb = vec3(0.0, x, c);
          else if (h < 5.0/6.0) rgb = vec3(x, 0.0, c);
          else rgb = vec3(c, 0.0, x);

          return rgb + m;
        }

        void main() {
          vec3 color = hslToRgb(uHue, 0.8, 0.5);

          // Fresnel effect
          vec3 viewDir = normalize(cameraPosition - vPosition);
          float fresnel = pow(1.0 - abs(dot(viewDir, vNormal)), 2.0);

          vec3 finalColor = color * (0.3 + uBrightness * 0.7) + fresnel * 0.3;

          gl_FragColor = vec4(finalColor, 1.0);
        }
      `,
    });
  }, []);

  // Initialize base pairs
  useEffect(() => {
    if (!basePairsRef.current) return;

    const dummy = new THREE.Object3D();

    basePairPositions.forEach((bp, i) => {
      dummy.position.copy(bp.pos);
      dummy.rotation.y = bp.rotation;
      dummy.updateMatrix();
      basePairsRef.current!.setMatrixAt(i, dummy.matrix);
    });

    basePairsRef.current.instanceMatrix.needsUpdate = true;
  }, [basePairPositions]);

  // Animation loop
  useFrame((state, delta) => {
    if (!helixGroupRef.current || !basePairsRef.current) return;

    const anim = animState.current;

    // Smooth interpolation of visual parameters
    anim.currentRotationSpeed = smoothLerp(
      anim.currentRotationSpeed,
      visualParams.helixRotationSpeed,
      delta
    );
    anim.currentVibration = smoothLerp(
      anim.currentVibration,
      visualParams.helixVibrationAmplitude,
      delta
    );
    anim.currentHue = smoothLerp(anim.currentHue, visualParams.basePairHue, delta);
    anim.currentBrightness = smoothLerp(
      anim.currentBrightness,
      visualParams.basePairBrightness,
      delta
    );

    // Update shader uniforms
    basePairMaterial.uniforms.uHue.value = anim.currentHue;
    basePairMaterial.uniforms.uBrightness.value = anim.currentBrightness;
    basePairMaterial.uniforms.uTime.value = state.clock.elapsedTime;

    // Rotate helix
    helixGroupRef.current.rotation.y += anim.currentRotationSpeed * delta;

    // Vibration effect on base pairs
    const dummy = new THREE.Object3D();
    basePairPositions.forEach((bp, i) => {
      const offset = Math.sin(state.clock.elapsedTime * 2 + i * 0.1) * anim.currentVibration;
      dummy.position.copy(bp.pos);
      dummy.position.x += offset * Math.cos(bp.rotation);
      dummy.position.z += offset * Math.sin(bp.rotation);
      dummy.rotation.y = bp.rotation;
      dummy.updateMatrix();
      basePairsRef.current!.setMatrixAt(i, dummy.matrix);
    });

    basePairsRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group ref={helixGroupRef}>
      {/* Strand 1 */}
      <mesh ref={strand1Ref} geometry={strand1Geometry}>
        <meshStandardMaterial
          color="#4fc3f7"
          emissive="#1e88e5"
          emissiveIntensity={0.3}
          metalness={0.3}
          roughness={0.4}
        />
      </mesh>

      {/* Strand 2 */}
      <mesh ref={strand2Ref} geometry={strand2Geometry}>
        <meshStandardMaterial
          color="#4fc3f7"
          emissive="#1e88e5"
          emissiveIntensity={0.3}
          metalness={0.3}
          roughness={0.4}
        />
      </mesh>

      {/* Base pairs (instanced) */}
      <instancedMesh
        ref={basePairsRef}
        args={[undefined, basePairMaterial, BASE_PAIR_COUNT]}
      >
        <boxGeometry args={[2.4, 0.05, 0.15]} />
      </instancedMesh>
    </group>
  );
}
