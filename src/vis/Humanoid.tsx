/**
 * Humanoid figure - emerges at epoch 4+
 *
 * Starts as wireframe, morphs to semi-solid based on attention stats.
 * Face region emphasized based on face attention metric.
 */

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { smoothLerp } from '../utils/easing';
import type { VisualParams } from './mapping';

interface HumanoidProps {
  visualParams: VisualParams;
}

export function Humanoid({ visualParams }: HumanoidProps) {
  const groupRef = useRef<THREE.Group>(null);

  const animState = useRef({
    currentOpacity: 0,
    currentMorphStrength: 0,
  });

  // Create simple humanoid geometry
  const humanoidGeometry = useMemo(() => {
    // Head
    const headGeo = new THREE.SphereGeometry(0.4, 16, 16);
    const headMesh = new THREE.Mesh(headGeo);
    headMesh.position.y = 2.2;
    headMesh.name = 'head';

    // Torso
    const torsoGeo = new THREE.CylinderGeometry(0.3, 0.4, 1.2, 8);
    const torsoMesh = new THREE.Mesh(torsoGeo);
    torsoMesh.position.y = 1.2;
    torsoMesh.name = 'torso';

    // Arms
    const armGeo = new THREE.CylinderGeometry(0.1, 0.08, 1.0, 6);

    const leftArmMesh = new THREE.Mesh(armGeo);
    leftArmMesh.position.set(-0.5, 1.4, 0);
    leftArmMesh.rotation.z = Math.PI / 8;
    leftArmMesh.name = 'leftArm';

    const rightArmMesh = new THREE.Mesh(armGeo);
    rightArmMesh.position.set(0.5, 1.4, 0);
    rightArmMesh.rotation.z = -Math.PI / 8;
    rightArmMesh.name = 'rightArm';

    // Legs
    const legGeo = new THREE.CylinderGeometry(0.12, 0.1, 1.3, 6);

    const leftLegMesh = new THREE.Mesh(legGeo);
    leftLegMesh.position.set(-0.2, 0.15, 0);
    leftLegMesh.name = 'leftLeg';

    const rightLegMesh = new THREE.Mesh(legGeo);
    rightLegMesh.position.set(0.2, 0.15, 0);
    rightLegMesh.name = 'rightLeg';

    return {
      head: headMesh,
      torso: torsoMesh,
      leftArm: leftArmMesh,
      rightArm: rightArmMesh,
      leftLeg: leftLegMesh,
      rightLeg: rightLegMesh,
    };
  }, []);

  // Animation
  useFrame((state, delta) => {
    if (!groupRef.current) return;

    const anim = animState.current;

    // Smooth interpolation
    anim.currentOpacity = smoothLerp(anim.currentOpacity, visualParams.humanoidOpacity, delta);
    anim.currentMorphStrength = smoothLerp(
      anim.currentMorphStrength,
      visualParams.humanoidMorphStrength,
      delta
    );

    // Visibility
    groupRef.current.visible = anim.currentOpacity > 0.01;

    if (!groupRef.current.visible) return;

    // Update material opacity
    groupRef.current.traverse((child) => {
      if (child instanceof THREE.Mesh && child.material instanceof THREE.Material) {
        child.material.opacity = anim.currentOpacity;

        // Head gets extra emphasis based on morph strength (face attention)
        if (child.name === 'head') {
          const headEmissive = anim.currentMorphStrength;
          if (child.material instanceof THREE.MeshStandardMaterial) {
            child.material.emissiveIntensity = headEmissive * 0.5;
          }
        }
      }
    });

    // Breathing animation
    const breathe = Math.sin(state.clock.elapsedTime * 1.5) * 0.02 + 1.0;
    groupRef.current.scale.y = breathe;

    // Subtle rotation
    groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.3) * 0.1;
  });

  // Determine if wireframe or solid based on morph strength
  const isWireframe = visualParams.humanoidMorphStrength < 0.5;

  return (
    <group ref={groupRef} position={[0, -1, 0]}>
      {/* Head */}
      <mesh geometry={humanoidGeometry.head.geometry} position={humanoidGeometry.head.position}>
        <meshStandardMaterial
          color={isWireframe ? '#00ffff' : '#ff6b9d'}
          wireframe={isWireframe}
          transparent
          opacity={animState.current.currentOpacity}
          emissive={isWireframe ? '#00ffff' : '#ff1744'}
          emissiveIntensity={0.3}
          metalness={0.3}
          roughness={0.7}
        />
      </mesh>

      {/* Torso */}
      <mesh geometry={humanoidGeometry.torso.geometry} position={humanoidGeometry.torso.position}>
        <meshStandardMaterial
          color={isWireframe ? '#00ffff' : '#ff6b9d'}
          wireframe={isWireframe}
          transparent
          opacity={animState.current.currentOpacity}
          emissive={isWireframe ? '#0088ff' : '#ff1744'}
          emissiveIntensity={0.2}
          metalness={0.3}
          roughness={0.7}
        />
      </mesh>

      {/* Left Arm */}
      <mesh
        geometry={humanoidGeometry.leftArm.geometry}
        position={humanoidGeometry.leftArm.position}
        rotation={humanoidGeometry.leftArm.rotation}
      >
        <meshStandardMaterial
          color={isWireframe ? '#00ffff' : '#ff6b9d'}
          wireframe={isWireframe}
          transparent
          opacity={animState.current.currentOpacity}
          emissive={isWireframe ? '#0088ff' : '#ff1744'}
          emissiveIntensity={0.2}
          metalness={0.3}
          roughness={0.7}
        />
      </mesh>

      {/* Right Arm */}
      <mesh
        geometry={humanoidGeometry.rightArm.geometry}
        position={humanoidGeometry.rightArm.position}
        rotation={humanoidGeometry.rightArm.rotation}
      >
        <meshStandardMaterial
          color={isWireframe ? '#00ffff' : '#ff6b9d'}
          wireframe={isWireframe}
          transparent
          opacity={animState.current.currentOpacity}
          emissive={isWireframe ? '#0088ff' : '#ff1744'}
          emissiveIntensity={0.2}
          metalness={0.3}
          roughness={0.7}
        />
      </mesh>

      {/* Left Leg */}
      <mesh
        geometry={humanoidGeometry.leftLeg.geometry}
        position={humanoidGeometry.leftLeg.position}
      >
        <meshStandardMaterial
          color={isWireframe ? '#00ffff' : '#ff6b9d'}
          wireframe={isWireframe}
          transparent
          opacity={animState.current.currentOpacity}
          emissive={isWireframe ? '#0088ff' : '#ff1744'}
          emissiveIntensity={0.2}
          metalness={0.3}
          roughness={0.7}
        />
      </mesh>

      {/* Right Leg */}
      <mesh
        geometry={humanoidGeometry.rightLeg.geometry}
        position={humanoidGeometry.rightLeg.position}
      >
        <meshStandardMaterial
          color={isWireframe ? '#00ffff' : '#ff6b9d'}
          wireframe={isWireframe}
          transparent
          opacity={animState.current.currentOpacity}
          emissive={isWireframe ? '#0088ff' : '#ff1744'}
          emissiveIntensity={0.2}
          metalness={0.3}
          roughness={0.7}
        />
      </mesh>
    </group>
  );
}
