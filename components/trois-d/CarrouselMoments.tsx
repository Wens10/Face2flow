'use client';

import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { AdaptiveDpr, useTexture } from '@react-three/drei';
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing';
import * as THREE from 'three';
import type { Moment } from '@/lib/types';
import type { NiveauQualite } from '@/lib/hooks';

const JAUNE = '#FFC501';
const RAYON = 5.1;

/* ───────────────────── Géométrie de plan légèrement courbé ─────────────────
   Un plan dont les bords reculent en z : les médias épousent le cylindre.   */

function useGeometriePlanCourbe(largeur: number, hauteur: number) {
  return useMemo(() => {
    const geometrie = new THREE.PlaneGeometry(largeur, hauteur, 24, 1);
    const positions = geometrie.attributes.position;
    const courbure = 0.16;

    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i);
      // Parabole : plus on s'éloigne du centre, plus le point recule
      positions.setZ(i, -courbure * (x / (largeur / 2)) ** 2 * (largeur / 2));
    }

    positions.needsUpdate = true;
    geometrie.computeVertexNormals();
    return geometrie;
  }, [largeur, hauteur]);
}

/* ──────────────────────────── Un média du ring ───────────────────────────── */

function MediaDuRing({
  moment,
  angle,
  index,
  geometrie,
  surClic,
  surSurvol,
}: {
  moment: Moment;
  angle: number;
  index: number;
  geometrie: THREE.BufferGeometry;
  surClic: (index: number) => void;
  surSurvol: (index: number | null) => void;
}) {
  const groupe = useRef<THREE.Group>(null);
  const [survole, setSurvole] = useState(false);

  // Miniature ~800 px : c'est elle qui sert de texture, jamais la pleine résolution
  const source =
    moment.thumb ||
    moment.poster ||
    (moment.type === 'photo' ? moment.url : '/images/thumbs/moment-w.webp');

  const texture = useTexture(source);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;

  // Phase de flottaison propre à chaque média
  const phase = useMemo(() => index * 1.37, [index]);

  useFrame((state, delta) => {
    if (!groupe.current) return;
    const t = state.clock.elapsedTime;

    // Flottaison verticale décalée
    const flottaison = Math.sin(t * 0.7 + phase) * 0.16;
    groupe.current.position.y = flottaison;

    // Légère rotation sur elle-même, au repos
    const rotationRepos = Math.sin(t * 0.45 + phase) * 0.07;

    // Au survol : le média pivote pour faire face à la caméra
    const cibleRotation = survole ? -angle : rotationRepos;
    groupe.current.rotation.y = THREE.MathUtils.damp(
      groupe.current.rotation.y,
      cibleRotation,
      4,
      delta,
    );

    const cibleEchelle = survole ? 1.16 : 1;
    const echelle = THREE.MathUtils.damp(
      groupe.current.scale.x,
      cibleEchelle,
      5,
      delta,
    );
    groupe.current.scale.setScalar(echelle);

    // Le média avance vers la caméra au survol
    groupe.current.position.z = THREE.MathUtils.damp(
      groupe.current.position.z,
      survole ? 0.5 : 0,
      5,
      delta,
    );
  });

  return (
    <group
      position={[Math.sin(angle) * RAYON, 0, Math.cos(angle) * RAYON]}
      rotation={[0, angle, 0]}
    >
      <group ref={groupe}>
        <mesh
          geometry={geometrie}
          onPointerOver={(e) => {
            e.stopPropagation();
            setSurvole(true);
            surSurvol(index);
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={() => {
            setSurvole(false);
            surSurvol(null);
            document.body.style.cursor = '';
          }}
          onClick={(e) => {
            e.stopPropagation();
            surClic(index);
          }}
        >
          <meshBasicMaterial map={texture} toneMapped={false} side={THREE.DoubleSide} />
        </mesh>

        {/* Cadre néon jaune */}
        <lineSegments position={[0, 0, 0.02]}>
          <edgesGeometry args={[new THREE.PlaneGeometry(2.42, 1.62)]} />
          <lineBasicMaterial
            color={JAUNE}
            transparent
            opacity={survole ? 0.95 : 0.35}
            toneMapped={false}
          />
        </lineSegments>

        {/* Badge ▶ pour les vidéos et les embeds */}
        {moment.type !== 'photo' && (
          <group position={[0, 0, 0.06]}>
            <mesh>
              <circleGeometry args={[0.3, 32]} />
              <meshBasicMaterial
                color={JAUNE}
                transparent
                opacity={0.92}
                toneMapped={false}
              />
            </mesh>
            <mesh position={[0.045, 0, 0.01]} rotation={[0, 0, -Math.PI / 2]}>
              <circleGeometry args={[0.14, 3]} />
              <meshBasicMaterial color="#000000" toneMapped={false} />
            </mesh>
          </group>
        )}
      </group>
    </group>
  );
}

/* ─────────────────── Le ring complet, avec inertie au drag ────────────────── */

function Ring({
  moments,
  surClic,
  qualite,
}: {
  moments: Moment[];
  surClic: (index: number) => void;
  qualite: NiveauQualite;
}) {
  const ring = useRef<THREE.Group>(null);
  const vitesse = useRef(0);
  const glisse = useRef<{ actif: boolean; x: number }>({ actif: false, x: 0 });
  const survoleIndex = useRef<number | null>(null);
  const geometrie = useGeometriePlanCourbe(2.4, 1.6);
  const { gl } = useThree();

  // Contrôles : drag / swipe et molette, avec inertie
  useEffect(() => {
    const canvas = gl.domElement;

    const surPointerDown = (e: PointerEvent) => {
      glisse.current = { actif: true, x: e.clientX };
      canvas.setPointerCapture(e.pointerId);
    };

    const surPointerMove = (e: PointerEvent) => {
      if (!glisse.current.actif) return;
      const delta = e.clientX - glisse.current.x;
      glisse.current.x = e.clientX;
      vitesse.current += delta * 0.00055;
    };

    const surPointerUp = (e: PointerEvent) => {
      glisse.current.actif = false;
      try {
        canvas.releasePointerCapture(e.pointerId);
      } catch {
        /* pointeur déjà relâché */
      }
    };

    const surMolette = (e: WheelEvent) => {
      // Molette horizontale ou verticale : on fait tourner le ring
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      vitesse.current += delta * 0.00012;
    };

    canvas.addEventListener('pointerdown', surPointerDown);
    canvas.addEventListener('pointermove', surPointerMove);
    canvas.addEventListener('pointerup', surPointerUp);
    canvas.addEventListener('pointercancel', surPointerUp);
    canvas.addEventListener('wheel', surMolette, { passive: true });

    return () => {
      canvas.removeEventListener('pointerdown', surPointerDown);
      canvas.removeEventListener('pointermove', surPointerMove);
      canvas.removeEventListener('pointerup', surPointerUp);
      canvas.removeEventListener('pointercancel', surPointerUp);
      canvas.removeEventListener('wheel', surMolette);
    };
  }, [gl]);

  useFrame((state, delta) => {
    if (!ring.current) return;

    // Rotation libre de base, suspendue pendant le survol d'un média
    const auto = survoleIndex.current === null ? 0.055 : 0.004;

    ring.current.rotation.y += vitesse.current + auto * delta;

    // Inertie : la vitesse acquise au drag retombe doucement
    vitesse.current *= glisse.current.actif ? 0.86 : 0.945;
    if (Math.abs(vitesse.current) < 0.00002) vitesse.current = 0;

    // Parallaxe de la caméra avec la souris
    const { camera, pointer } = state;
    camera.position.x = THREE.MathUtils.damp(
      camera.position.x,
      pointer.x * 1.1,
      2,
      delta,
    );
    camera.position.y = THREE.MathUtils.damp(
      camera.position.y,
      pointer.y * 0.7,
      2,
      delta,
    );
    camera.lookAt(0, 0, 0);
  });

  const pas = (Math.PI * 2) / Math.max(1, moments.length);

  return (
    <group ref={ring}>
      {moments.map((moment, index) => (
        <MediaDuRing
          key={moment.id}
          moment={moment}
          index={index}
          angle={index * pas}
          geometrie={geometrie}
          surClic={surClic}
          surSurvol={(i) => {
            survoleIndex.current = i;
          }}
        />
      ))}

      {qualite === 'elevee' && <PoussiereLumineuse />}
    </group>
  );
}

/* ───────────────── Particules jaunes / poussière lumineuse ───────────────── */

function PoussiereLumineuse() {
  const points = useRef<THREE.Points>(null);
  const nombre = 420;

  const positions = useMemo(() => {
    const tableau = new Float32Array(nombre * 3);
    for (let i = 0; i < nombre; i++) {
      const rayon = 2 + Math.random() * 7;
      const angle = Math.random() * Math.PI * 2;
      tableau[i * 3] = Math.sin(angle) * rayon;
      tableau[i * 3 + 1] = (Math.random() - 0.5) * 5;
      tableau[i * 3 + 2] = Math.cos(angle) * rayon;
    }
    return tableau;
  }, []);

  useFrame((state, delta) => {
    if (!points.current) return;
    points.current.rotation.y -= delta * 0.03;
    points.current.position.y = Math.sin(state.clock.elapsedTime * 0.3) * 0.18;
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
      </bufferGeometry>
      <pointsMaterial
        color={JAUNE}
        size={0.045}
        sizeAttenuation
        transparent
        opacity={0.7}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </points>
  );
}

/* ──────────────────────────────── Scène ──────────────────────────────────── */

export default function CarrouselMoments({
  moments,
  surClic,
  qualite = 'elevee',
}: {
  moments: Moment[];
  surClic: (index: number) => void;
  qualite?: NiveauQualite;
}) {
  const complet = qualite === 'elevee';

  // Au-delà de 24 médias, le ring devient illisible : on garde les 24 premiers
  // (le mode grille, lui, montre absolument tout).
  const visibles = moments.slice(0, 24);

  return (
    <Canvas
      dpr={complet ? [1, 1.7] : [1, 1.2]}
      camera={{ position: [0, 0, 8.4], fov: 45 }}
      gl={{ antialias: complet, alpha: true, powerPreference: 'high-performance' }}
      style={{ background: 'transparent', touchAction: 'pan-y' }}
    >
      <AdaptiveDpr pixelated />

      <ambientLight intensity={1.2} />

      <Suspense fallback={null}>
        <Ring moments={visibles} surClic={surClic} qualite={qualite} />
      </Suspense>

      <EffectComposer enableNormalPass={false}>
        <Bloom
          intensity={complet ? 0.8 : 0.45}
          luminanceThreshold={0.45}
          luminanceSmoothing={0.9}
          mipmapBlur
        />
        <Vignette eskil={false} offset={0.25} darkness={0.75} />
      </EffectComposer>
    </Canvas>
  );
}
