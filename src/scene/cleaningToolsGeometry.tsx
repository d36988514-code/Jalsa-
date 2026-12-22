import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { seededRandom } from './webglUtils';

/**
 * Generates a crisp wrap-around CleanCountry bottle label CanvasTexture.
 * High contrast white/navy/yellow editorial aesthetic matching the site.
 */
function createBottleLabelTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 300;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Crisp off-white paper label
  ctx.fillStyle = '#f8f7f3';
  ctx.fillRect(0, 0, w, h);

  // Subtle top hairline border
  ctx.fillStyle = '#0b192c';
  ctx.fillRect(0, 0, w, 14);

  // Yellow signature accent band
  ctx.fillStyle = '#facc15';
  ctx.fillRect(0, 178, w, 34);

  // Deep navy bottom base band
  ctx.fillStyle = '#071426';
  ctx.fillRect(0, 212, w, 88);

  // Bold Jalsa Home Cleaning wordmark centered
  ctx.fillStyle = '#071426';
  ctx.font = '800 34px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Jalsa Home Cleaning', w * 0.5, 86, w - 48);

  ctx.fillStyle = '#0066ff';
  ctx.font = '700 16px "DM Sans", system-ui, sans-serif';
  ctx.fillText('ALL-SURFACE CITRUS SPRAY', w * 0.5, 134);

  ctx.fillStyle = '#071426';
  ctx.font = '700 14px "IBM Plex Mono", monospace';
  ctx.fillText('STREAK-FREE · ECO-SAFE', w * 0.5, 195);

  ctx.fillStyle = '#dbeafe';
  ctx.font = '500 14px "IBM Plex Mono", monospace';
  ctx.fillText('750 ML · PROFESSIONAL GRADE', w * 0.5, 254);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates an iconic, well-proportioned molded cleaning spray bottle body via LatheGeometry.
 * Slightly wider shoulder & tapered waist just like a real professional spray bottle.
 */
function createBottleProfile(scale = 1, maxHeight = 1.0): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.39, 0.0),
    new THREE.Vector2(0.45, 0.05),
    new THREE.Vector2(0.46, 0.28),
    new THREE.Vector2(0.44, 0.65),
    new THREE.Vector2(0.41, 0.94),
    new THREE.Vector2(0.425, 1.12),
    new THREE.Vector2(0.39, 1.32),
    new THREE.Vector2(0.31, 1.54),
    new THREE.Vector2(0.18, 1.72),
    new THREE.Vector2(0.145, 1.84),
    new THREE.Vector2(0.145, 1.94),
  ]
    .filter((p) => p.y <= maxHeight * 1.94 + 0.001)
    .map((p) => new THREE.Vector2(p.x * scale, p.y));

  if (maxHeight < 0.99 && pts.length > 0) {
    const last = pts[pts.length - 1];
    pts.push(new THREE.Vector2(0.0, last.y));
  }

  return new THREE.LatheGeometry(pts, 48);
}

/**
 * Generates the matte-black sculpted pistol-style sprayer head shroud via beveled ExtrudeGeometry.
 */
function createSprayerShroudGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-0.18, -0.02);
  shape.lineTo(0.16, -0.02);
  shape.quadraticCurveTo(0.2, 0.11, 0.34, 0.19);
  shape.lineTo(0.7, 0.24);
  shape.quadraticCurveTo(0.76, 0.25, 0.76, 0.32);
  shape.lineTo(0.76, 0.4);
  shape.quadraticCurveTo(0.73, 0.47, 0.62, 0.48);
  shape.lineTo(-0.12, 0.49);
  shape.quadraticCurveTo(-0.34, 0.45, -0.36, 0.24);
  shape.quadraticCurveTo(-0.35, 0.04, -0.18, -0.02);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.21,
    bevelEnabled: true,
    bevelThickness: 0.048,
    bevelSize: 0.036,
    bevelSegments: 4,
  });
  geo.center();
  return geo;
}

/**
 * Generates the curved black ergonomic trigger lever.
 */
function createTriggerGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(0.08, 0);
  shape.quadraticCurveTo(0.055, -0.22, 0.14, -0.42);
  shape.quadraticCurveTo(0.18, -0.5, 0.14, -0.54);
  shape.lineTo(0.05, -0.54);
  shape.quadraticCurveTo(-0.02, -0.36, -0.03, -0.09);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.09,
    bevelEnabled: true,
    bevelThickness: 0.016,
    bevelSize: 0.012,
    bevelSegments: 3,
  });
  geo.translate(-0.02, 0, -0.045);
  return geo;
}

/**
 * Generates internal curved dip tube reaching the bottom edge of the yellow liquid.
 */
function createDipTubeGeometry(): THREE.TubeGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 1.92, 0),
    new THREE.Vector3(0, 1.4, 0),
    new THREE.Vector3(0.04, 0.8, 0),
    new THREE.Vector3(0.12, 0.18, 0),
    new THREE.Vector3(0.2, 0.04, 0),
  ]);
  return new THREE.TubeGeometry(curve, 24, 0.019, 10, false);
}

/**
 * Generates soft radial mist/droplet CanvasTexture for crisp volumetric spray particles.
 */
function createMistSpriteTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const half = size / 2;
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
  grad.addColorStop(0.35, 'rgba(254, 240, 138, 0.72)');
  grad.addColorStop(0.7, 'rgba(186, 230, 253, 0.25)');
  grad.addColorStop(1, 'rgba(186, 230, 253, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export interface SprayBottleProps {
  triggerPullRef: React.MutableRefObject<number>;
  sloshRef?: React.MutableRefObject<number>;
  isSoftwareGl?: boolean;
  scale?: number;
}

/**
 * Realistic high-craft composite 3D cleaning spray bottle:
 * glossy translucent PET shell, rich yellow citrus liquid with live slosh,
 * bright top meniscus, rising internal micro-bubbles, CleanCountry label,
 * curved dip tube, ribbed black neck collar, beveled black pistol sprayer head,
 * articulated trigger lever, rotating nozzle tip, and volumetric 3D spray mist particles.
 */
export const SprayBottle3D: React.FC<SprayBottleProps> = ({
  triggerPullRef,
  sloshRef,
  isSoftwareGl = false,
  scale = 1,
}) => {
  const triggerRef = useRef<THREE.Mesh>(null);
  const liquidRef = useRef<THREE.Mesh>(null);
  const nozzleRef = useRef<THREE.Group>(null);
  const bubbleInstRef = useRef<THREE.InstancedMesh>(null);
  const mistPointsRef = useRef<THREE.Points>(null);

  const labelTex = useMemo(() => createBottleLabelTexture(), []);
  const mistTex = useMemo(() => createMistSpriteTexture(), []);
  const bodyGeo = useMemo(() => createBottleProfile(1.0, 1.0), []);
  const liquidGeo = useMemo(() => createBottleProfile(0.93, 0.76), []);
  const shroudGeo = useMemo(() => createSprayerShroudGeometry(), []);
  const triggerGeo = useMemo(() => createTriggerGeometry(), []);
  const dipTubeGeo = useMemo(() => createDipTubeGeometry(), []);

  // Internal yellow-liquid rising bubbles
  const innerBubbles = useMemo(
    () =>
      Array.from({ length: 22 }, (_, i) => ({
        angle: seededRandom(i * 4.7) * Math.PI * 2,
        rad: 0.08 + seededRandom(i * 8.3) * 0.25,
        y: seededRandom(i * 12.1) * 1.25 + 0.08,
        speed: 0.09 + seededRandom(i * 5.9) * 0.16,
        size: 0.018 + seededRandom(i * 9.2) * 0.025,
      })),
    [],
  );

  // Volumetric 3D spray mist particles bursting directly from the black nozzle tip
  const mistCount = 96;
  const mistState = useMemo(() => {
    const pos = new Float32Array(mistCount * 3);
    const vel = Array.from({ length: mistCount }, () => new THREE.Vector3());
    const life = new Float32Array(mistCount);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return { geo, vel, life };
  }, []);

  const _mat = useMemo(() => new THREE.Matrix4(), []);
  const _vec = useMemo(() => new THREE.Vector3(), []);
  const _quat = useMemo(() => new THREE.Quaternion(), []);
  const _scl = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    return () => {
      labelTex.dispose();
      mistTex.dispose();
      bodyGeo.dispose();
      liquidGeo.dispose();
      shroudGeo.dispose();
      triggerGeo.dispose();
      dipTubeGeo.dispose();
      mistState.geo.dispose();
    };
  }, [labelTex, mistTex, bodyGeo, liquidGeo, shroudGeo, triggerGeo, dipTubeGeo, mistState.geo]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const pull = THREE.MathUtils.clamp(triggerPullRef.current, 0, 1);

    // Pivot trigger smoothly back when spraying
    if (triggerRef.current) {
      const targetRotZ = -pull * 0.58;
      triggerRef.current.rotation.z = THREE.MathUtils.damp(
        triggerRef.current.rotation.z,
        targetRotZ,
        20,
        dt,
      );
    }

    // Gentle liquid slosh inside the bottle
    if (liquidRef.current) {
      const slosh = sloshRef ? sloshRef.current : 0;
      liquidRef.current.rotation.z = THREE.MathUtils.damp(
        liquidRef.current.rotation.z,
        Math.sin(t * 2.0) * 0.025 + slosh * 0.14,
        4.5,
        dt,
      );
      liquidRef.current.rotation.x = THREE.MathUtils.damp(
        liquidRef.current.rotation.x,
        Math.cos(t * 1.5) * 0.02,
        4.5,
        dt,
      );
    }

    // Subtle mechanical recoil on nozzle cap
    if (nozzleRef.current) {
      nozzleRef.current.position.x = THREE.MathUtils.damp(
        nozzleRef.current.position.x,
        0.65 - pull * 0.018,
        22,
        dt,
      );
    }

    // Animate internal rising micro-bubbles inside the yellow liquid
    const inst = bubbleInstRef.current;
    if (inst) {
      for (let i = 0; i < innerBubbles.length; i++) {
        const b = innerBubbles[i];
        b.y += b.speed * dt;
        if (b.y > 1.38) b.y = 0.08;
        const x = Math.cos(b.angle + t * 0.35) * b.rad;
        const z = Math.sin(b.angle + t * 0.35) * b.rad;
        _vec.set(x, b.y, z);
        _scl.setScalar(b.size);
        _mat.compose(_vec, _quat, _scl);
        inst.setMatrixAt(i, _mat);
      }
      inst.instanceMatrix.needsUpdate = true;
    }

    // Animate 3D spray mist particles bursting out from the black nozzle orifice (+X)
    const mistPts = mistPointsRef.current;
    if (mistPts) {
      const attr = mistPts.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < mistCount; i++) {
        if (mistState.life[i] > 0) {
          mistState.life[i] -= dt * 1.35;
          attr.array[i * 3] += mistState.vel[i].x * dt;
          attr.array[i * 3 + 1] += mistState.vel[i].y * dt;
          attr.array[i * 3 + 2] += mistState.vel[i].z * dt;
          mistState.vel[i].y -= 1.6 * dt;
          mistState.vel[i].multiplyScalar(0.965);
        } else if (pull > 0.18 && Math.random() < pull * 0.72) {
          mistState.life[i] = 0.55 + Math.random() * 0.65;
          attr.array[i * 3] = 0.84;
          attr.array[i * 3 + 1] = 2.38;
          attr.array[i * 3 + 2] = 0;
          const spreadY = (Math.random() - 0.5) * 2.2;
          const spreadZ = (Math.random() - 0.5) * 1.9;
          const speed = 3.2 + Math.random() * 2.8;
          mistState.vel[i].set(speed, spreadY + 0.35, spreadZ);
        } else {
          attr.array[i * 3] = 0;
          attr.array[i * 3 + 1] = -999;
          attr.array[i * 3 + 2] = 0;
        }
      }
      attr.needsUpdate = true;
    }
  });

  return (
    <group scale={scale} position={[0, -1.18, 0]}>
      {/* 1. Outer Glossy Clear PET Bottle Shell */}
      <mesh geometry={bodyGeo} renderOrder={4} castShadow>
        <meshPhysicalMaterial
          color="#fffef7"
          roughness={0.06}
          metalness={0.02}
          clearcoat={1.0}
          clearcoatRoughness={0.04}
          transparent
          opacity={isSoftwareGl ? 0.32 : 0.4}
          transmission={isSoftwareGl ? 0 : 0.6}
          thickness={0.22}
          ior={1.49}
          envMapIntensity={1.6}
          depthWrite={false}
        />
      </mesh>

      {/* Subtle bright side reflection rim for crystal plastic clarity on light backgrounds */}
      <mesh geometry={bodyGeo} scale={[1.006, 1.001, 1.006]} renderOrder={5}>
        <meshPhysicalMaterial
          color="#ffffff"
          roughness={0.12}
          metalness={0.05}
          transparent
          opacity={0.14}
          depthWrite={false}
        />
      </mesh>

      {/* 2. Rich Golden-Yellow Citrus Cleaning Liquid Inside */}
      <mesh ref={liquidRef} geometry={liquidGeo} renderOrder={2}>
        <meshPhysicalMaterial
          color="#facc15"
          emissive="#ca8a04"
          emissiveIntensity={0.2}
          roughness={0.08}
          metalness={0.03}
          clearcoat={1.0}
          clearcoatRoughness={0.05}
          transparent
          opacity={0.94}
          envMapIntensity={1.35}
        />
      </mesh>

      {/* Liquid Top Meniscus Disc Sheen */}
      <mesh position={[0, 1.46, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={3}>
        <ringGeometry args={[0.04, 0.33, 40]} />
        <meshStandardMaterial
          color="#fef08a"
          emissive="#eab308"
          emissiveIntensity={0.35}
          roughness={0.1}
          transparent
          opacity={0.85}
        />
      </mesh>

      {/* 3. Internal Rising Micro-Bubbles */}
      <instancedMesh
        ref={bubbleInstRef}
        args={[undefined, undefined, innerBubbles.length]}
        frustumCulled={false}
        renderOrder={3}
      >
        <sphereGeometry args={[1, 10, 10]} />
        <meshStandardMaterial
          color="#fef9c3"
          emissive="#fef08a"
          emissiveIntensity={0.45}
          roughness={0.08}
          transparent
          opacity={0.78}
        />
      </instancedMesh>

      {/* 4. Internal Translucent Curved Dip Tube */}
      <mesh geometry={dipTubeGeo} renderOrder={3}>
        <meshStandardMaterial color="#f8fafc" roughness={0.32} transparent opacity={0.75} />
      </mesh>

      {/* 5. CleanCountry Wrap-Around Bottle Label */}
      <mesh position={[0, 0.72, 0]} renderOrder={5}>
        <cylinderGeometry args={[0.443, 0.461, 0.68, 44, 1, true, -Math.PI * 0.62, Math.PI * 1.24]} />
        <meshStandardMaterial map={labelTex} roughness={0.34} metalness={0.04} />
      </mesh>

      {/* 6. Black Ribbed Neck Collar */}
      <group position={[0, 1.94, 0]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.185, 0.198, 0.2, 32]} />
          <meshStandardMaterial color="#0f172a" roughness={0.42} metalness={0.2} />
        </mesh>
        <mesh position={[0, 0.1, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.182, 0.02, 12, 32]} />
          <meshStandardMaterial color="#1e293b" roughness={0.36} metalness={0.28} />
        </mesh>
        <mesh position={[0, -0.07, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.195, 0.017, 12, 32]} />
          <meshStandardMaterial color="#020617" roughness={0.44} metalness={0.24} />
        </mesh>
      </group>

      {/* 7. Chunky Matte-Black Pistol Sprayer Head */}
      <group position={[0.16, 2.28, 0]}>
        <mesh geometry={shroudGeo} castShadow>
          <meshStandardMaterial color="#0b1220" roughness={0.36} metalness={0.22} />
        </mesh>

        {/* Electric-blue subtle top lock ridge accent */}
        <mesh position={[-0.24, 0.16, 0]} rotation={[0, 0, 0.26]}>
          <boxGeometry args={[0.16, 0.045, 0.16]} />
          <meshStandardMaterial color="#0066ff" roughness={0.2} metalness={0.42} />
        </mesh>

        {/* 8. Articulated Black Trigger Lever */}
        <mesh ref={triggerRef} geometry={triggerGeo} position={[0.19, -0.02, 0]} castShadow>
          <meshStandardMaterial color="#1e293b" roughness={0.46} metalness={0.18} />
        </mesh>

        {/* 9. Rotating Front Nozzle Cap + Chrome Spray Orifice */}
        <group ref={nozzleRef} position={[0.65, 0.08, 0]} rotation={[0, 0, Math.PI / 2]}>
          <mesh>
            <cylinderGeometry args={[0.09, 0.098, 0.14, 24]} />
            <meshStandardMaterial color="#020617" roughness={0.28} metalness={0.34} />
          </mesh>
          <mesh position={[0, -0.075, 0]}>
            <cylinderGeometry args={[0.032, 0.032, 0.03, 18]} />
            <meshStandardMaterial color="#f1f5f9" roughness={0.15} metalness={0.95} />
          </mesh>
          <mesh position={[0, 0.052, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.094, 0.011, 10, 28]} />
            <meshStandardMaterial color="#facc15" roughness={0.28} metalness={0.12} />
          </mesh>
        </group>
      </group>

      {/* 10. Volumetric 3D Spray Mist & Liquid Droplets */}
      <points ref={mistPointsRef} geometry={mistState.geo} frustumCulled={false} renderOrder={7}>
        <pointsMaterial
          map={mistTex}
          size={0.28}
          transparent
          opacity={0.9}
          depthWrite={false}
          sizeAttenuation
        />
      </points>
    </group>
  );
};

/**
 * Generates the trapezoidal flexible rubber squeegee blade profile.
 */
function createRubberBladeGeometry(width: number): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-0.045, 0);
  shape.lineTo(0.045, 0);
  shape.lineTo(0.012, -0.22);
  shape.lineTo(-0.012, -0.22);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: width,
    bevelEnabled: false,
  });
  geo.translate(0, 0, -width / 2);
  geo.rotateY(Math.PI / 2);
  return geo;
}

export interface SqueegeeProps {
  wipingRef?: React.MutableRefObject<number>;
  scale?: number;
}

/**
 * Multi-part composite 3D professional glass squeegee matching the reference video.
 */
export const Squeegee3D: React.FC<SqueegeeProps> = ({ wipingRef, scale = 1 }) => {
  const sheenRef = useRef<THREE.Mesh>(null);
  const bladeWidth = 2.6;
  const bladeGeo = useMemo(() => createRubberBladeGeometry(bladeWidth), []);

  useEffect(() => {
    return () => {
      bladeGeo.dispose();
    };
  }, [bladeGeo]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (sheenRef.current) {
      const wiping = wipingRef ? wipingRef.current : 0;
      const targetOpacity = wiping > 0.05 ? 0.58 + Math.sin(state.clock.elapsedTime * 16) * 0.14 : 0.0;
      const mat = sheenRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = THREE.MathUtils.damp(mat.opacity, targetOpacity, 10, dt);
    }
  });

  return (
    <group scale={scale}>
      {/* Wide Anodized Aluminum Blade Channel */}
      <mesh>
        <boxGeometry args={[bladeWidth + 0.04, 0.125, 0.115]} />
        <meshPhysicalMaterial
          color="#cbd5e1"
          metalness={0.94}
          roughness={0.18}
          clearcoat={0.5}
          envMapIntensity={1.6}
        />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * (bladeWidth / 2 + 0.03), 0, 0]}>
          <boxGeometry args={[0.045, 0.14, 0.125]} />
          <meshStandardMaterial color="#0f172a" roughness={0.45} metalness={0.25} />
        </mesh>
      ))}
      <mesh geometry={bladeGeo} position={[0, -0.04, 0]}>
        <meshStandardMaterial color="#0b1f3a" roughness={0.52} metalness={0.08} />
      </mesh>
      <mesh position={[0, -0.255, 0]}>
        <boxGeometry args={[bladeWidth + 0.005, 0.022, 0.03]} />
        <meshStandardMaterial color="#facc15" roughness={0.28} metalness={0.15} />
      </mesh>
      <mesh ref={sheenRef} position={[0, -0.26, -0.035]}>
        <boxGeometry args={[bladeWidth * 0.98, 0.045, 0.04]} />
        <meshBasicMaterial color="#e0f2fe" transparent opacity={0} depthWrite={false} />
      </mesh>
      <mesh position={[0, 0.11, -0.02]}>
        <boxGeometry args={[0.62, 0.14, 0.16]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.96} roughness={0.16} />
      </mesh>
      {[-0.19, 0.19].map((x) => (
        <mesh key={x} position={[x, 0.11, 0.065]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.032, 0.032, 0.035, 16]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.95} roughness={0.22} />
        </mesh>
      ))}
      <mesh position={[0, 0.34, -0.14]} rotation={[0.42, 0, 0]}>
        <cylinderGeometry args={[0.055, 0.068, 0.44, 24]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.95} roughness={0.18} />
      </mesh>
      <group position={[0, 0.84, -0.37]} rotation={[0.42, 0, 0]}>
        <mesh>
          <cylinderGeometry args={[0.105, 0.095, 0.84, 28]} />
          <meshStandardMaterial color="#0f172a" roughness={0.72} metalness={0.08} />
        </mesh>
        <mesh position={[0, 0.42, 0]}>
          <sphereGeometry args={[0.106, 20, 14]} />
          <meshStandardMaterial color="#0f172a" roughness={0.68} metalness={0.1} />
        </mesh>
        <mesh position={[0, 0.28, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.106, 0.016, 12, 28]} />
          <meshStandardMaterial color="#facc15" roughness={0.32} metalness={0.15} />
        </mesh>
        {[-0.22, -0.08, 0.06].map((ry) => (
          <mesh key={ry} position={[0, ry, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.102, 0.012, 10, 28]} />
            <meshStandardMaterial color="#1e293b" roughness={0.78} metalness={0.05} />
          </mesh>
        ))}
        <mesh position={[0, 0.5, 0]}>
          <torusGeometry args={[0.045, 0.012, 10, 20]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.95} roughness={0.2} />
        </mesh>
      </group>
    </group>
  );
};

/**
 * Dual-layer yellow foam & deep-navy scouring sponge seen gliding in the reference video guarantee band.
 */
export const ScrubSponge3D: React.FC<{ scale?: number }> = ({ scale = 1 }) => {
  return (
    <group scale={scale}>
      {/* Yellow soft foam bottom block */}
      <mesh position={[0, -0.08, 0]} castShadow>
        <boxGeometry args={[1.65, 0.34, 1.05]} />
        <meshStandardMaterial color="#facc15" roughness={0.86} metalness={0.02} />
      </mesh>
      {/* Ergonomic side groove trim */}
      <mesh position={[0, 0.06, 0]}>
        <boxGeometry args={[1.66, 0.07, 1.06]} />
        <meshStandardMaterial color="#eab308" roughness={0.82} metalness={0.02} />
      </mesh>
      {/* Dark navy abrasive scouring top layer */}
      <mesh position={[0, 0.145, 0]} castShadow>
        <boxGeometry args={[1.66, 0.12, 1.06]} />
        <meshStandardMaterial color="#0b1f3a" roughness={0.94} metalness={0.04} />
      </mesh>
    </group>
  );
};
