'use client';

import { useEffect, useMemo, useRef } from 'react';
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

const JAUNE = '#e4b531';

/* ───────────────────────── Position du pointeur ────────────────────────────
   Le conteneur de la scène est en `pointer-events: none` (il passe derrière le
   texte du hero), donc le canvas ne reçoit aucun événement : on suit le
   pointeur sur la fenêtre et on regarde s'il est au-dessus du canvas.
   Un objet de module, lu dans useFrame : aucun rendu React par mouvement.   */

const pointeur = { x: 0, y: 0, dessus: false };

function SuiviPointeur() {
  const { gl } = useThree();

  useEffect(() => {
    const canvas = gl.domElement;

    const bouger = (evenement: PointerEvent) => {
      const zone = canvas.getBoundingClientRect();
      if (!zone.width || !zone.height) return;
      const x = (evenement.clientX - zone.left) / zone.width;
      const y = (evenement.clientY - zone.top) / zone.height;
      pointeur.dessus = x >= 0 && x <= 1 && y >= 0 && y <= 1;
      pointeur.x = x * 2 - 1;
      pointeur.y = -(y * 2 - 1);
    };

    const sortir = () => {
      pointeur.dessus = false;
    };

    window.addEventListener('pointermove', bouger, { passive: true });
    window.addEventListener('pointerleave', sortir);
    return () => {
      window.removeEventListener('pointermove', bouger);
      window.removeEventListener('pointerleave', sortir);
      pointeur.dessus = false;
    };
  }, [gl]);

  return null;
}

/* ────────────────────────── Micro Face2Flow ───────────────────────────────
   Construit entièrement en géométrie procédurale (aucun fichier à charger) :
   une grille sphérique, un corps conique, un anneau néon et un pied.        */

function Micro({ qualite }: { qualite: NiveauQualite }) {
  const groupe = useRef<THREE.Group>(null);
  const grille = useRef<THREE.Mesh>(null);
  const segments = qualite === 'elevee' ? 48 : 24;

  /** Angle de la rotation libre : il n'avance pas tant qu'on survole. */
  const libre = useRef(0);

  /**
   * Au repos le micro tourne sur lui-même, très lentement et sans jamais
   * s'arrêter. Quand le pointeur passe dessus, il se tourne vers lui : la
   * rotation libre se met en pause, puis repart d'où elle en est restée.
   */
  useFrame((_, delta) => {
    if (!groupe.current) return;

    let cibleY: number;
    let cibleX: number;

    if (pointeur.dessus) {
      cibleY = pointeur.x * 0.7;
      cibleX = -pointeur.y * 0.3;
      // On garde l'angle courant comme point de reprise
      libre.current = groupe.current.rotation.y;
    } else {
      libre.current += delta * 0.14; // un tour en ~45 secondes
      cibleY = libre.current;
      cibleX = 0;
    }

    groupe.current.rotation.y = THREE.MathUtils.damp(
      groupe.current.rotation.y,
      cibleY,
      pointeur.dessus ? 3 : 1.2,
      delta,
    );
    groupe.current.rotation.x = THREE.MathUtils.damp(
      groupe.current.rotation.x,
      cibleX,
      2,
      delta,
    );

    // La grille tourne un peu plus vite que le corps, pour la profondeur
    if (grille.current) grille.current.rotation.y += delta * 0.1;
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

/* ─────────────── Parallaxe douce de la caméra avec la souris ──────────────── */

function CameraParallaxe() {
  const { camera } = useThree();

  useFrame((_, delta) => {
    // Le canvas ne reçoit pas les événements : on lit le pointeur de la page.
    const vise = pointeur.dessus;
    camera.position.x = THREE.MathUtils.damp(
      camera.position.x,
      vise ? pointeur.x * 0.7 : 0,
      2.2,
      delta,
    );
    camera.position.y = THREE.MathUtils.damp(
      camera.position.y,
      0.4 + (vise ? pointeur.y * 0.35 : 0),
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

      {/* Échelle réduite : le micro doit accompagner le titre, pas l'écraser. */}
      <group scale={0.72}>
        <Float
          speed={1.1}
          rotationIntensity={0.18}
          floatIntensity={0.55}
          floatingRange={[-0.1, 0.1]}
        >
          <Micro qualite={qualite} />
        </Float>
      </group>

      <SuiviPointeur />
      <CameraParallaxe />

      {/* Post-traitement : bloom toujours, le reste seulement en qualité élevée */}
      <EffectComposer enableNormalPass={false}>
        <Bloom
          intensity={complet ? 0.72 : 0.45}
          luminanceThreshold={0.3}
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
