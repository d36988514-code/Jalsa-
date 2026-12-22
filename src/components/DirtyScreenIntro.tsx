import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import gsap from 'gsap';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { SprayBottle3D, Squeegee3D } from '../scene/cleaningToolsGeometry';
import {
  drawWaterDroplet,
  eraseSqueegeeStroke,
  paintDirtyGlassLayer,
  WaterDroplet,
} from '../scene/DirtyGlassCanvas';
import { detectSoftwareWebGL } from '../scene/webglUtils';

interface IntroAnimState {
  bottleX: number;
  bottleY: number;
  bottleZ: number;
  bottleRotX: number;
  bottleRotY: number;
  bottleRotZ: number;
  bottleOpacity: number;
  squeegeeX: number;
  squeegeeY: number;
  squeegeeZ: number;
  squeegeeAngle: number;
  squeegeeTiltX: number;
  squeegeeVisible: number;
  triggerPull: number;
  wiping: number;
  progress: number;
  phase: 'dirty' | 'spraying' | 'wiping' | 'done';
}

function IntroEnv() {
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

function IntroTools3D({
  animRef,
  extraTriggerRef,
  isSoftwareGl,
}: {
  animRef: React.MutableRefObject<IntroAnimState>;
  extraTriggerRef: React.MutableRefObject<number>;
  isSoftwareGl: boolean;
}) {
  const bottleGroupRef = useRef<THREE.Group>(null);
  const squeegeeGroupRef = useRef<THREE.Group>(null);
  const triggerPullRef = useRef(0);
  const sloshRef = useRef(0);
  const wipingRef = useRef(0);
  const lastBottleX = useRef(0);
  const { viewport } = useThree();

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const s = animRef.current;

    if (extraTriggerRef.current > 0.001) {
      extraTriggerRef.current = THREE.MathUtils.damp(extraTriggerRef.current, 0, 5.5, dt);
    }
    triggerPullRef.current = Math.max(s.triggerPull, extraTriggerRef.current);
    wipingRef.current = s.wiping;

    const isMobile = viewport.width < 7;
    const vw = viewport.width;
    const vh = viewport.height;

    if (bottleGroupRef.current) {
      const bx = (s.bottleX - 0.5) * vw;
      const by = (0.5 - s.bottleY) * vh + Math.sin(t * 2.1) * 0.06;
      const vx = (bx - lastBottleX.current) / Math.max(dt, 0.008);
      lastBottleX.current = bx;
      sloshRef.current = THREE.MathUtils.clamp(-vx * 0.08, -1, 1);

      bottleGroupRef.current.position.set(bx, by, s.bottleZ);
      bottleGroupRef.current.rotation.set(
        s.bottleRotX + Math.sin(t * 1.3) * 0.03,
        s.bottleRotY + Math.cos(t * 1.0) * 0.05,
        s.bottleRotZ + THREE.MathUtils.clamp(-vx * 0.015, -0.16, 0.16),
      );
      const bScale = (isMobile ? 0.62 : 0.92) * s.bottleOpacity;
      bottleGroupRef.current.scale.setScalar(Math.max(0.001, bScale));
      bottleGroupRef.current.visible = s.bottleOpacity > 0.02;
    }

    if (squeegeeGroupRef.current) {
      const sx = (s.squeegeeX - 0.5) * vw;
      const sy = (0.5 - s.squeegeeY) * vh;
      squeegeeGroupRef.current.position.set(sx, sy, s.squeegeeZ);
      squeegeeGroupRef.current.rotation.set(s.squeegeeTiltX, 0, s.squeegeeAngle);
      const qScale = (isMobile ? 0.88 : 1.35) * Math.max(0.001, s.squeegeeVisible);
      squeegeeGroupRef.current.scale.setScalar(qScale);
      squeegeeGroupRef.current.visible = s.squeegeeVisible > 0.02;
    }
  });

  return (
    <>
      <group ref={bottleGroupRef}>
        <SprayBottle3D
          triggerPullRef={triggerPullRef}
          sloshRef={sloshRef}
          isSoftwareGl={isSoftwareGl}
        />
      </group>
      <group ref={squeegeeGroupRef}>
        <Squeegee3D wipingRef={wipingRef} />
      </group>
    </>
  );
}

interface DirtyScreenIntroProps {
  onComplete: () => void;
}

export const DirtyScreenIntro: React.FC<DirtyScreenIntroProps> = ({ onComplete }) => {
  const dirtCanvasRef = useRef<HTMLCanvasElement>(null);
  const dropCanvasRef = useRef<HTMLCanvasElement>(null);
  const dropletsRef = useRef<WaterDroplet[]>([]);
  const lastWipePosRef = useRef<{ x: number; y: number } | null>(null);
  const isDraggingRef = useRef(false);
  const extraTriggerRef = useRef(0);
  const completedRef = useRef(false);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const rafRef = useRef<number>(0);

  const isSoftwareGl = useMemo(() => detectSoftwareWebGL(), []);
  const [contextLost, setContextLost] = useState(false);
  const [displayProgress, setDisplayProgress] = useState(0);
  const [fadingOut, setFadingOut] = useState(false);

  const animRef = useRef<IntroAnimState>({
    bottleX: 1.15,
    bottleY: 0.6,
    bottleZ: 0.7,
    bottleRotX: 0.06,
    bottleRotY: -0.45,
    bottleRotZ: 0.08,
    bottleOpacity: 0,
    squeegeeX: -0.16,
    squeegeeY: 0.2,
    squeegeeZ: 1.0,
    squeegeeAngle: Math.PI / 2 - 0.1,
    squeegeeTiltX: -0.16,
    squeegeeVisible: 0,
    triggerPull: 0,
    wiping: 0,
    progress: 0,
    phase: 'dirty',
  });

  const finishIntro = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    timelineRef.current?.kill();
    setDisplayProgress(100);
    setFadingOut(true);
    const dirt = dirtCanvasRef.current;
    if (dirt) {
      dirt.getContext('2d')?.clearRect(0, 0, dirt.width, dirt.height);
    }
    window.setTimeout(() => {
      onComplete();
    }, 460);
  }, [onComplete]);

  const spawnSprayBurst = useCallback(
    (normX: number, normY: number, count = 30, yellowRatio = 0.65) => {
      const canvas = dropCanvasRef.current;
      if (!canvas) return;
      const w = canvas.clientWidth || window.innerWidth;
      const h = canvas.clientHeight || window.innerHeight;
      const cx = normX * w;
      const cy = normY * h;
      const spreadX = Math.min(w * 0.24, 240);
      const spreadY = Math.min(h * 0.22, 185);

      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const dist = Math.pow(Math.random(), 0.7);
        const x = cx + Math.cos(ang) * dist * spreadX;
        const y = cy + Math.sin(ang) * dist * spreadY;
        const r = 2.6 + Math.random() * 8.5;
        dropletsRef.current.push({
          x,
          y,
          r,
          vy: r > 6.5 ? 24 + Math.random() * 44 : 2 + Math.random() * 8,
          maxY: y + 40 + Math.random() * 200,
          tint: Math.random() < yellowRatio ? 'yellow' : 'clear',
          alpha: 0.8 + Math.random() * 0.2,
          trailLength: 0,
        });
      }
    },
    [],
  );

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finishIntro();
      return;
    }

    const dirtCanvas = dirtCanvasRef.current;
    const dropCanvas = dropCanvasRef.current;
    if (!dirtCanvas || !dropCanvas) return;

    const resize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

      dirtCanvas.width = Math.floor(w * dpr);
      dirtCanvas.height = Math.floor(h * dpr);
      dirtCanvas.style.width = `${w}px`;
      dirtCanvas.style.height = `${h}px`;
      const dCtx = dirtCanvas.getContext('2d');
      if (dCtx) {
        dCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        paintDirtyGlassLayer(dCtx, w, h);
      }

      dropCanvas.width = Math.floor(w * dpr);
      dropCanvas.height = Math.floor(h * dpr);
      dropCanvas.style.width = `${w}px`;
      dropCanvas.style.height = `${h}px`;
      const wCtx = dropCanvas.getContext('2d');
      if (wCtx) wCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    let lastTime = performance.now();
    let lastReportedPct = -1;

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const s = animRef.current;
      const w = window.innerWidth;
      const h = window.innerHeight;

      const pct = Math.min(100, Math.max(0, Math.round(s.progress)));
      if (pct !== lastReportedPct) {
        lastReportedPct = pct;
        setDisplayProgress(pct);
      }

      const dCtx = dirtCanvas.getContext('2d');
      if (dCtx && s.wiping > 0.1 && s.squeegeeVisible > 0.15) {
        const px = s.squeegeeX * w;
        const py = s.squeegeeY * h;
        const bladeSpan = Math.max(270, h * 0.45);
        const prev = lastWipePosRef.current;
        if (prev && Math.hypot(px - prev.x, py - prev.y) < w * 0.45) {
          eraseSqueegeeStroke(dCtx, prev.x, prev.y, px, py, bladeSpan, -s.squeegeeAngle);
          const minX = Math.min(prev.x, px) - 36;
          const maxX = Math.max(prev.x, px) + 36;
          const halfH = bladeSpan * 0.5;
          dropletsRef.current = dropletsRef.current.filter(
            (d) => !(d.x >= minX && d.x <= maxX && d.y >= py - halfH && d.y <= py + halfH),
          );
        } else {
          eraseSqueegeeStroke(dCtx, px, py, px, py, bladeSpan, -s.squeegeeAngle);
        }
        lastWipePosRef.current = { x: px, y: py };
      } else {
        lastWipePosRef.current = null;
      }

      const wCtx = dropCanvas.getContext('2d');
      if (wCtx) {
        wCtx.clearRect(0, 0, w, h);
        const drops = dropletsRef.current;
        for (let i = 0; i < drops.length; i++) {
          const d = drops[i];
          if (d.y < d.maxY) {
            d.y += d.vy * dt;
            d.trailLength = Math.min(54, d.trailLength + d.vy * dt * 0.85);
          }
          drawWaterDroplet(wCtx, d);
        }
      }

      if (!completedRef.current) rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);

    const s = animRef.current;
    const tl = gsap.timeline({ onComplete: () => finishIntro() });
    timelineRef.current = tl;

    // 1. Bottle glides in cleanly from the right edge (matches final Hero resting spot!)
    tl.to(s, {
      bottleX: 0.25,
      bottleY: 0.56,
      bottleOpacity: 1,
      bottleRotY: 0.44,
      bottleRotZ: -0.06,
      progress: 8,
      duration: 0.9,
      ease: 'power3.out',
    });

    // 2. Three quick realistic citrus sprays onto the dirty glass
    tl.call(() => {
      s.phase = 'spraying';
      spawnSprayBurst(0.38, 0.36, 32, 0.65);
    });
    tl.to(s, { triggerPull: 1, bottleRotZ: 0.09, duration: 0.14, ease: 'power2.in' });
    tl.to(s, {
      triggerPull: 0,
      bottleX: 0.42,
      bottleY: 0.54,
      bottleRotY: 0.22,
      progress: 18,
      duration: 0.52,
      ease: 'power2.inOut',
    });

    tl.call(() => spawnSprayBurst(0.62, 0.42, 36, 0.6));
    tl.to(s, { triggerPull: 1, bottleRotZ: 0.12, duration: 0.14, ease: 'power2.in' });
    tl.to(s, {
      triggerPull: 0,
      bottleX: 0.86,
      bottleY: 0.56,
      bottleRotY: -0.48,
      bottleRotZ: 0.06,
      progress: 28,
      duration: 0.65,
      ease: 'power2.inOut',
    });

    // 3. Three overlapping squeegee passes physically reveal the real CleanCountry website
    tl.call(() => {
      s.phase = 'wiping';
      s.squeegeeX = -0.12;
      s.squeegeeY = 0.2;
      s.squeegeeAngle = Math.PI / 2 - 0.1;
      s.squeegeeVisible = 1;
      s.wiping = 1;
      lastWipePosRef.current = null;
    });
    tl.to(s, {
      squeegeeX: 1.12,
      squeegeeY: 0.22,
      squeegeeAngle: Math.PI / 2 - 0.05,
      progress: 54,
      duration: 1.0,
      ease: 'power2.inOut',
    });
    tl.call(() => {
      s.wiping = 0;
      lastWipePosRef.current = null;
    });
    tl.to(s, {
      squeegeeX: 1.12,
      squeegeeY: 0.51,
      squeegeeAngle: Math.PI / 2 + 0.07,
      duration: 0.24,
      ease: 'power2.out',
    });
    tl.call(() => {
      s.wiping = 1;
      lastWipePosRef.current = null;
    });
    tl.to(s, {
      squeegeeX: -0.12,
      squeegeeY: 0.52,
      squeegeeAngle: Math.PI / 2 + 0.04,
      progress: 76,
      duration: 1.0,
      ease: 'power2.inOut',
    });
    tl.call(() => {
      s.wiping = 0;
      lastWipePosRef.current = null;
    });
    tl.to(s, {
      squeegeeX: -0.12,
      squeegeeY: 0.82,
      squeegeeAngle: Math.PI / 2 - 0.07,
      duration: 0.24,
      ease: 'power2.out',
    });
    tl.call(() => {
      s.wiping = 1;
      lastWipePosRef.current = null;
    });
    tl.to(s, {
      squeegeeX: 1.14,
      squeegeeY: 0.84,
      squeegeeAngle: Math.PI / 2 - 0.03,
      progress: 98,
      duration: 0.96,
      ease: 'power2.inOut',
    });
    tl.call(() => {
      s.wiping = 0;
      s.phase = 'done';
    });
    tl.to(s, {
      squeegeeVisible: 0,
      bottleOpacity: 0,
      progress: 100,
      duration: 0.3,
      ease: 'power2.out',
    });

    window.addEventListener('resize', resize);
    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(rafRef.current);
      tl.kill();
    };
  }, [finishIntro, spawnSprayBurst]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    isDraggingRef.current = true;
    extraTriggerRef.current = 1.0;
    spawnSprayBurst(e.clientX / window.innerWidth, e.clientY / window.innerHeight, 14, 0.6);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const ctx = dirtCanvasRef.current?.getContext('2d');
    if (ctx) {
      eraseSqueegeeStroke(ctx, e.clientX, e.clientY, e.clientX + 4, e.clientY + 4, 96, 0.2);
    }
  };

  // Crisp dark-outline circular percentage ring matching video frames 0:00–0:01!
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (displayProgress / 100) * circumference;

  return (
    <div
      role="dialog"
      aria-label="Jalsa Home Cleaning interactive glass cleaning intro"
      className={`fixed inset-0 z-[70] overflow-hidden select-none transition-opacity duration-500 ${
        fadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={() => (isDraggingRef.current = false)}
      onPointerCancel={() => (isDraggingRef.current = false)}
    >
      <canvas ref={dirtCanvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />
      <canvas ref={dropCanvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />

      {!contextLost && (
        <div className="absolute inset-0 w-full h-full pointer-events-none">
          <Canvas
            style={{ pointerEvents: 'none' }}
            dpr={isSoftwareGl ? 1 : [1, 1.75]}
            camera={{ position: [0, 0, 7.6], fov: 40, near: 0.1, far: 40 }}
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
              gl.domElement.addEventListener('webglcontextlost', (ev) => {
                ev.preventDefault();
                setContextLost(true);
              });
            }}
          >
            <IntroEnv />
            <hemisphereLight args={['#fffdf5', '#0b192c', 1.1]} />
            <directionalLight position={[5, 6, 7]} intensity={2.6} color="#fffbeb" />
            <directionalLight position={[-6, 2, 5]} intensity={1.4} color="#dbeafe" />
            <IntroTools3D
              animRef={animRef}
              extraTriggerRef={extraTriggerRef}
              isSoftwareGl={isSoftwareGl}
            />
          </Canvas>
        </div>
      )}

      {/* Minimal Reference-Matched Circular Progress Ring (0% -> 100%) */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="relative w-32 h-32 rounded-full bg-[#F5F4F0]/86 border border-[#071426]/15 shadow-xl flex items-center justify-center">
          <svg className="w-32 h-32 -rotate-90" viewBox="0 0 120 120" aria-hidden="true">
            <circle
              cx="60"
              cy="60"
              r={radius}
              fill="none"
              stroke="rgba(7,20,38,0.12)"
              strokeWidth="5"
            />
            <circle
              cx="60"
              cy="60"
              r={radius}
              fill="none"
              stroke={displayProgress >= 100 ? '#0066FF' : '#071426'}
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              className="transition-[stroke-dashoffset] duration-75 ease-out"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="font-mono-num text-2xl font-semibold text-[#071426]">
              {displayProgress}%
            </span>
          </div>
        </div>
      </div>

      {/* Skip Intro Button */}
      <div className="absolute top-5 right-5 z-10">
        <button
          type="button"
          onClick={finishIntro}
          className="px-4 py-2 text-xs font-semibold text-white bg-[#071426]/90 hover:bg-[#071426] rounded-md transition-colors cursor-pointer"
        >
          Skip Intro
        </button>
      </div>
    </div>
  );
};
