'use client';

import { useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  AdaptiveDpr,
  AdaptiveEvents,
  Float,
  PerformanceMonitor,
} from '@react-three/drei';
import {
  Bloom,
  ChromaticAberration,
  EffectComposer,
  Noise,
  Vignette,
} from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import * as THREE from 'three';
import type { NiveauQualite } from '@/lib/hooks';

const JAUNE = '#FFC501';

/* ────────────────────────── Micro Face2Flow ───────────────────────────────
   Construit entièrement en géométrie procédurale (aucun fichier à charger) :
   une grille sphérique, un corps conique, un anneau néon et un pied.        */

function Micro({ qualite }: { qualite: NiveauQualite }) {
  const groupe = useRef<THREE.Group>(null);
  const grille = useRef<THREE.Mesh>(null);
  const segments = qualite === 'elevee' ? 48 : 24;

  // Le micro suit la souris : rotation amortie vers la position du pointeur.
  useFrame((state, delta) => {
    if (!groupe.current) return;

    const { pointer } = state;
    const cibleY = pointer.x * 0.6;
    const cibleX = -pointer.y * 0.32;

    groupe.current.rotation.y = THREE.MathUtils.damp(
      groupe.current.rotation.y,
      cibleY,
      3,
      delta,
    );
    groupe.current.rotation.x = THREE.MathUtils.damp(
      groupe.current.rotation.x,
      cibleX,
      3,
      delta,
    );

    // La grille tourne lentement sur elle-même
    if (grille.current) grille.current.rotation.y += delta * 0.35;
  });

  return (
    <group ref={groupe} position={[0, -0.15, 0]}>
      {/* Grille du micro */}
      <mesh ref={grille} position={[0, 1.05, 0]} castShadow>
        <sphereGeometry args={[0.82, segments, segments]} />
        <meshStandardMaterial
          color="#1a1a1a"
          metalness={0.95}
          roughness={0.28}
          envMapIntensity={0.9}
        />
      </mesh>

      {/* Maillage jaune apparent par-dessus la grille */}
      <mesh position={[0, 1.05, 0]} scale={1.012}>
        <sphereGeometry
          args={[0.82, Math.max(14, segments / 2), Math.max(10, segments / 3)]}
        />
        <meshBasicMaterial
          color={JAUNE}
          wireframe
          transparent
          opacity={0.42}
        />
      </mesh>

      {/* Anneau néon à la base de la grille */}
      <mesh position={[0, 0.3, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.62, 0.045, 10, segments]} />
        <meshStandardMaterial
          color={JAUNE}
          emissive={JAUNE}
          emissiveIntensity={2.6}
          toneMapped={false}
        />
      </mesh>

      {/* Corps du micro */}
      <mesh position={[0, -0.55, 0]} castShadow>
        <cylinderGeometry args={[0.3, 0.42, 1.6, segments]} />
        <meshStandardMaterial
          color="#0d0d0d"
          metalness={0.88}
          roughness={0.34}
        />
      </mesh>

      {/* Liseré jaune sur le corps */}
      <mesh position={[0, -0.18, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.305, 0.018, 8, segments]} />
        <meshStandardMaterial
          color={JAUNE}
          emissive={JAUNE}
          emissiveIntensity={1.7}
          toneMapped={false}
        />
      </mesh>

      {/* Socle */}
      <mesh position={[0, -1.45, 0]}>
        <cylinderGeometry args={[0.66, 0.78, 0.14, segments]} />
        <meshStandardMaterial
          color="#141414"
          metalness={0.7}
          roughness={0.45}
        />
      </mesh>
    </group>
  );
}

/* ─────────────────────── Particules jaunes flottantes ─────────────────────── */

function Particules({ nombre }: { nombre: number }) {
  const points = useRef<THREE.Points>(null);

  const { positions, tailles } = useMemo(() => {
    const positions = new Float32Array(nombre * 3);
    const tailles = new Float32Array(nombre);

    for (let i = 0; i < nombre; i++) {
      // Répartition dans une coquille sphérique autour du micro
      const rayon = 2.2 + Math.random() * 4.2;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      positions[i * 3] = rayon * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = (Math.random() - 0.4) * 6;
      positions[i * 3 + 2] = rayon * Math.sin(phi) * Math.sin(theta) * 0.6;
      tailles[i] = 0.02 + Math.random() * 0.055;
    }

    return { positions, tailles };
  }, [nombre]);

  useFrame((state, delta) => {
    if (!points.current) return;
    points.current.rotation.y += delta * 0.045;
    // Respiration verticale très légère
    points.current.position.y =
      Math.sin(state.clock.elapsedTime * 0.35) * 0.12;
  });

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
          count={nombre}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-size"
          args={[tailles, 1]}
          count={nombre}
          itemSize={1}
        />
      </bufferGeometry>
      <pointsMaterial
        color={JAUNE}
        size={0.055}
        sizeAttenuation
        transparent
        opacity={0.85}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </points>
  );
}

/* ─────────────── Parallaxe douce de la caméra avec la souris ──────────────── */

function CameraParallaxe() {
  const { camera } = useThree();

  useFrame((state, delta) => {
    camera.position.x = THREE.MathUtils.damp(
      camera.position.x,
      state.pointer.x * 0.8,
      2.2,
      delta,
    );
    camera.position.y = THREE.MathUtils.damp(
      camera.position.y,
      0.4 + state.pointer.y * 0.4,
      2.2,
      delta,
    );
    camera.lookAt(0, 0.1, 0);
  });

  return null;
}

/* ──────────────────────────────── Scène ──────────────────────────────────── */

export default function SceneHero({
  qualite = 'elevee',
}: {
  qualite?: NiveauQualite;
}) {
  const complet = qualite === 'elevee';
  const nombreParticules = complet ? 900 : 320;

  return (
    <Canvas
      dpr={complet ? [1, 1.75] : [1, 1.25]}
      camera={{ position: [0, 0.4, 6.2], fov: 42 }}
      gl={{
        antialias: complet,
        powerPreference: 'high-performance',
        alpha: true,
      }}
      style={{ background: 'transparent' }}
    >
      <AdaptiveDpr pixelated />
      <AdaptiveEvents />

      <PerformanceMonitor />

      {/* Lumières : clé jaune + contre-jour froid, pour le côté néon */}
      <ambientLight intensity={0.35} />
      <spotLight
        position={[3.5, 5, 4]}
        angle={0.45}
        penumbra={1}
        intensity={70}
        color={JAUNE}
      />
      <pointLight position={[-4, 1.5, -3]} intensity={28} color="#3aa2ff" />
      <pointLight position={[0, -2, 3]} intensity={14} color={JAUNE} />

      <Float
        speed={1.1}
        rotationIntensity={0.18}
        floatIntensity={0.55}
        floatingRange={[-0.1, 0.1]}
      >
        <Micro qualite={qualite} />
      </Float>

      <Particules nombre={nombreParticules} />

      <CameraParallaxe />

      {/* Post-traitement : bloom toujours, le reste seulement en qualité élevée */}
      <EffectComposer enableNormalPass={false}>
        <Bloom
          intensity={complet ? 1.15 : 0.7}
          luminanceThreshold={0.22}
          luminanceSmoothing={0.85}
          mipmapBlur
        />
        {complet ? (
          <ChromaticAberration
            offset={[0.0008, 0.0012]}
            radialModulation={false}
            modulationOffset={0}
          />
        ) : (
          <></>
        )}
        {complet ? (
          <Noise opacity={0.055} blendFunction={BlendFunction.OVERLAY} />
        ) : (
          <></>
        )}
        <Vignette eskil={false} offset={0.22} darkness={0.85} />
      </EffectComposer>
    </Canvas>
  );
}
