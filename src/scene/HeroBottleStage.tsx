import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { ScrubSponge3D, SprayBottle3D } from './cleaningToolsGeometry';
import { detectSoftwareWebGL } from './webglUtils';

gsap.registerPlugin(ScrollTrigger);

function StageEnv() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const env = pmrem.fromScene(room, 0.04);
    scene.environment = env.texture;
    room.dispose();
    pmrem.dispose();
    return () => env.dispose();
  }, [gl, scene]);
  return null;
}

interface BottleStageRigProps {
  scrollProgressRef: React.MutableRefObject<number>;
  triggerPulseRef: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<THREE.Vector2>;
  isSoftwareGl: boolean;
}

/**
 * Matches the reference video's unmistakable persistent 3D yellow spray bottle choreography:
 * - Prominent, towering 3/4 view standing on the RIGHT flank of the Hero immediately after intro
 * - Continuously tracks along the right margin through Quote Calculator, Services, Commercial,
 *   Before & After, Reviews, FAQ, and docks smoothly right beside the Footer CTA!
 * - Interactive: gently tilts with pointer movement and sprays realistic 3D mist bursts on click!
 * - Subtle yellow scrubbing sponge glides along the left margin during the Services/Guarantee band.
 */
function BottleStageRig({
  scrollProgressRef,
  triggerPulseRef,
  pointerRef,
  isSoftwareGl,
}: BottleStageRigProps) {
  const bottleGroupRef = useRef<THREE.Group>(null);
  const shadowRef = useRef<THREE.Mesh>(null);
  const spongeRef = useRef<THREE.Group>(null);
  const sloshRef = useRef(0);
  const prevXRef = useRef(0);
  const { viewport } = useThree();

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const p = scrollProgressRef.current; // 0..1 across entire site

    if (triggerPulseRef.current > 0.001) {
      triggerPulseRef.current = THREE.MathUtils.damp(triggerPulseRef.current, 0, 3.6, dt);
    }

    const vw = viewport.width;
    const vh = viewport.height;
    const isMobile = vw < 7.2;

    // Smoothly morph bottle placement from HUGE Hero centerpiece -> sleek right-edge scroll companion
    const heroFactor = 1 - THREE.MathUtils.smoothstep(p, 0.0, 0.14);

    // Hero target matches video frame 0:02–0:03: prominently right-of-center, slightly angled inward!
    const heroX = isMobile ? vw * 0.28 : vw * 0.36;
    const heroY = isMobile ? -vh * 0.2 : -vh * 0.06;
    const heroScale = isMobile ? 0.56 : 0.98;
    const heroRotY = -0.48; // Shows CleanCountry label + black nozzle aimed cleanly left!
    const heroRotZ = 0.07;

    // Scroll companion target matches frames 0:04–0:12: always visible prominently on the right side!
    const scrollX = isMobile ? vw * 0.38 : vw * 0.425;
    const scrollY =
      (isMobile ? -vh * 0.24 : -vh * 0.04) +
      Math.sin(p * Math.PI * 5.0) * (vh * 0.09);
    const scrollScale = isMobile ? 0.44 : 0.72;
    const scrollRotY =
      -0.42 +
      Math.sin(p * Math.PI * 3.5) * 0.55 +
      THREE.MathUtils.smoothstep(p, 0.85, 1.0) * 0.18;
    const scrollRotZ = 0.08 + Math.sin(p * Math.PI * 4.0) * 0.11;

    const targetX =
      THREE.MathUtils.lerp(scrollX, heroX, heroFactor) + pointerRef.current.x * 0.14;
    const targetY =
      THREE.MathUtils.lerp(scrollY, heroY, heroFactor) +
      Math.sin(t * 1.5) * 0.09 +
      pointerRef.current.y * 0.08;
    const targetScale =
      THREE.MathUtils.lerp(scrollScale, heroScale, heroFactor) +
      triggerPulseRef.current * 0.04;
    const targetRotY =
      THREE.MathUtils.lerp(scrollRotY, heroRotY, heroFactor) +
      pointerRef.current.x * 0.22;
    const targetRotZ =
      THREE.MathUtils.lerp(scrollRotZ, heroRotZ, heroFactor) -
      triggerPulseRef.current * 0.08;

    if (bottleGroupRef.current) {
      const nextX = THREE.MathUtils.damp(bottleGroupRef.current.position.x, targetX, 3.8, dt);
      const nextY = THREE.MathUtils.damp(bottleGroupRef.current.position.y, targetY, 3.8, dt);
      sloshRef.current = THREE.MathUtils.clamp((prevXRef.current - nextX) * 5.5, -1, 1);
      prevXRef.current = nextX;

      bottleGroupRef.current.position.set(nextX, nextY, 0.2);
      bottleGroupRef.current.rotation.set(
        0.06 + Math.cos(t * 1.2) * 0.03 - pointerRef.current.y * 0.09,
        THREE.MathUtils.damp(bottleGroupRef.current.rotation.y, targetRotY, 4.0, dt),
        THREE.MathUtils.damp(bottleGroupRef.current.rotation.z, targetRotZ, 4.0, dt),
      );
      bottleGroupRef.current.scale.setScalar(
        THREE.MathUtils.damp(bottleGroupRef.current.scale.x, targetScale, 5.0, dt),
      );
    }

    // Soft grounded shadow ellipse below the bottle in hero state
    if (shadowRef.current) {
      shadowRef.current.position.x = bottleGroupRef.current
        ? bottleGroupRef.current.position.x
        : targetX;
      shadowRef.current.position.y = (bottleGroupRef.current ? bottleGroupRef.current.position.y : targetY) - 1.38 * targetScale;
      shadowRef.current.scale.setScalar(targetScale * (0.95 - Math.sin(t * 1.5) * 0.06));
      const mat = shadowRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.2 * heroFactor + 0.06;
    }

    // Scrubbing sponge appears gracefully along the left edge during Services / Guarantee band (video 0:06–0:07 & 0:12!)
    if (spongeRef.current) {
      const bandIn = THREE.MathUtils.smoothstep(p, 0.28, 0.36);
      const bandOut = 1 - THREE.MathUtils.smoothstep(p, 0.56, 0.66);
      const vis = bandIn * bandOut;

      spongeRef.current.position.x = -vw * 0.41 + (1 - vis) * -1.4;
      spongeRef.current.position.y = -vh * 0.18 + Math.sin(t * 1.4) * 0.14;
      spongeRef.current.position.z = -0.2;
      spongeRef.current.rotation.set(
        0.55 + Math.sin(t * 1.0) * 0.08,
        0.55 + p * 2.2,
        -0.25 + Math.cos(t * 1.2) * 0.08,
      );
      spongeRef.current.scale.setScalar(Math.max(0.001, (isMobile ? 0.38 : 0.68) * vis));
      spongeRef.current.visible = vis > 0.03;
    }
  });

  return (
    <>
      <group
        ref={bottleGroupRef}
        position={[3.2, -0.35, 0.2]}
        onClick={(e) => {
          e.stopPropagation();
          triggerPulseRef.current = 1.0;
        }}
      >
        <SprayBottle3D
          triggerPullRef={triggerPulseRef}
          sloshRef={sloshRef}
          isSoftwareGl={isSoftwareGl}
        />
      </group>

      {/* Soft contact shadow ellipse grounded under bottle */}
      <mesh ref={shadowRef} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.78, 32]} />
        <meshBasicMaterial color="#071426" transparent opacity={0.18} depthWrite={false} />
      </mesh>

      {/* Secondary 3D Yellow & Navy Scrubbing Sponge matching reference video */}
      <group ref={spongeRef} visible={false}>
        <ScrubSponge3D />
      </group>
    </>
  );
}

interface HeroBottleStageProps {
  visible: boolean;
  externalSprayRef: React.MutableRefObject<number>;
  disableHitZone?: boolean;
}

/**
 * Fixed transparent 3D WebGL stage displaying the prominent, realistic 3D Yellow Cleaning
 * Spray Bottle right in the Hero section and continuously choreographing it down the
 * entire CleanCountry website with GSAP ScrollTrigger — exactly matching the reference video!
 */
export const HeroBottleStage: React.FC<HeroBottleStageProps> = ({
  visible,
  externalSprayRef,
  disableHitZone = false,
}) => {
  const isSoftwareGl = useMemo(() => detectSoftwareWebGL(), []);
  const [lost, setLost] = useState(false);
  const scrollProgressRef = useRef(0);
  const pointerRef = useRef(new THREE.Vector2(0, 0));

  useEffect(() => {
    const trigger = ScrollTrigger.create({
      start: 0,
      end: 'max',
      scrub: 0.35,
      onUpdate: (self) => {
        scrollProgressRef.current = self.progress;
      },
    });
    const onPointerMove = (e: PointerEvent) => {
      pointerRef.current.set(
        (e.clientX / window.innerWidth) * 2 - 1,
        -(e.clientY / window.innerHeight) * 2 + 1,
      );
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => {
      trigger.kill();
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  // Gentle automatic idle welcome spray pulse shortly after intro finishes!
  useEffect(() => {
    if (!visible) return;
    const t = window.setTimeout(() => {
      externalSprayRef.current = 0.92;
    }, 650);
    return () => window.clearTimeout(t);
  }, [visible, externalSprayRef]);

  if (lost) return null;

  return (
    <div
      className={`fixed inset-0 z-30 pointer-events-none transition-opacity duration-500 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <Canvas
        style={{ pointerEvents: 'none' }}
        dpr={isSoftwareGl ? 1 : [1, 1.75]}
        camera={{ position: [0, 0, 7.2], fov: 38, near: 0.1, far: 40 }}
        gl={{
          antialias: !isSoftwareGl,
          alpha: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.12,
        }}
        onCreated={({ gl }) => {
          gl.domElement.style.pointerEvents = 'none';
          if (gl.domElement.parentElement) {
            gl.domElement.parentElement.style.pointerEvents = 'none';
          }
          gl.domElement.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
            setLost(true);
          });
        }}
      >
        <StageEnv />
        <hemisphereLight args={['#fffdf5', '#0b192c', 1.1]} />
        <directionalLight position={[6, 8, 7]} intensity={2.6} color="#fffbeb" />
        <directionalLight position={[-6, 3, 5]} intensity={1.35} color="#dbeafe" />
        <directionalLight position={[2, -3, -4]} intensity={0.95} color="#facc15" />
        <BottleStageRig
          scrollProgressRef={scrollProgressRef}
          triggerPulseRef={externalSprayRef}
          pointerRef={pointerRef}
          isSoftwareGl={isSoftwareGl}
        />
      </Canvas>

      {/* Direct invisible clickable hit zone positioned strictly in the desktop right gutter over the 3D bottle */}
      {visible && !disableHitZone && (
        <button
          type="button"
          onClick={() => {
            externalSprayRef.current = 1.0;
          }}
          aria-label="Click the 3D spray bottle to spray cleaning mist"
          title="Click bottle to spray"
          className="hidden lg:block pointer-events-auto fixed right-0 top-1/2 -translate-y-1/2 w-14 xl:w-20 h-48 rounded-l-2xl bg-transparent cursor-pointer focus-visible:outline-[#0066FF]"
        />
      )}
    </div>
  );
};
