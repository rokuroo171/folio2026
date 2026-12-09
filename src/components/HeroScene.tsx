import { useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import {
  HERO,
  artScaleFor,
  bandScaleFor,
  createBandCanvas,
  createPixelCanvas,
  createSmokeCanvas,
  createTypeCanvas,
  typeScaleFor,
} from '../lib/heroTextures';

interface HeroSceneProps {
  progressRef: { current: number };
  pointerRef: { current: { x: number; y: number } };
  lowQuality: boolean;
  onSlow: () => void;
  onReady: () => void;
}

const POINTER_NDC = new THREE.Vector2();
const RAYCASTER = new THREE.Raycaster();
const CAMERA_POSITION = new THREE.Vector3();
const LOOK_TARGET = new THREE.Vector3();
const TRAIL_LIFE = 1.6;

interface TrailPoint {
  x: number;
  y: number;
  at: number;
}

interface SmokeLayer {
  staticCanvas: HTMLCanvasElement;
  display: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  texture: THREE.CanvasTexture;
  trail: TrailPoint[];
}

function makeSmokeLayer(): SmokeLayer {
  const staticCanvas = createSmokeCanvas();
  const display = document.createElement('canvas');
  display.width = staticCanvas.width;
  display.height = staticCanvas.height;
  const ctx = display.getContext('2d')!;
  ctx.drawImage(staticCanvas, 0, 0);
  const texture = new THREE.CanvasTexture(display);
  texture.colorSpace = THREE.SRGBColorSpace;
  return { staticCanvas, display, ctx, texture, trail: [] };
}

function makeTexture(canvas: HTMLCanvasElement): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function compositeSmokeLayer(layer: SmokeLayer, now: number) {
  const size = layer.display.width;
  const ctx = layer.ctx;
  ctx.globalCompositeOperation = 'source-over';
  ctx.clearRect(0, 0, size, size);
  ctx.drawImage(layer.staticCanvas, 0, 0);
  ctx.globalCompositeOperation = 'destination-out';
  for (const point of layer.trail) {
    const age = Math.min(1, (now - point.at) / TRAIL_LIFE);
    const r = size * (0.1 + age * 0.06);
    const grad = ctx.createRadialGradient(point.x * size, point.y * size, 0, point.x * size, point.y * size, r);
    grad.addColorStop(0, `rgba(0, 0, 0, ${0.85 * (1 - age)})`);
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(point.x * size - r, point.y * size - r, r * 2, r * 2);
  }
  ctx.globalCompositeOperation = 'source-over';
  layer.texture.needsUpdate = true;
}

function World({
  progressRef,
  pointerRef,
  onSlow,
}: Pick<HeroSceneProps, 'progressRef' | 'pointerRef' | 'onSlow'>) {
  const { size } = useThree();
  const aspect = size.width / Math.max(1, size.height);
  const dove = useTexture('/art/hands-dove.webp');

  const smoke = useMemo(() => ({ far: makeSmokeLayer(), near: makeSmokeLayer() }), []);
  const overlays = useMemo(
    () => ({
      pixelsFar: makeTexture(createPixelCanvas()),
      pixelsNear: makeTexture(createPixelCanvas()),
      type: makeTexture(createTypeCanvas()),
      band: makeTexture(createBandCanvas()),
    }),
    [],
  );

  const smokeFarRef = useRef<THREE.Mesh>(null);
  const smokeNearRef = useRef<THREE.Mesh>(null);
  const smoothed = useRef({ x: 0, y: 0 });
  const health = useRef({ frames: 0, elapsed: 0, warmup: 0, low: 0, tripped: false });

  useFrame((state, delta) => {
    const camera = state.camera;
    const step = Math.min(delta, 0.1);

    if (!health.current.tripped) {
      const h = health.current;
      h.warmup += Math.min(delta, 1);
      if (delta > 0.5) return;
      h.frames += 1;
      h.elapsed += delta;
      if (h.elapsed >= 0.25) {
        const fps = h.frames / h.elapsed;
        h.frames = 0;
        h.elapsed = 0;
        h.low = h.warmup > 2 && fps < 30 ? h.low + 1 : 0;
      }
      if (h.warmup > 2 && h.low >= 2) {
        h.tripped = true;
        onSlow();
      }
    }

    const damp = 1 - Math.exp(-step * 4);
    const pointer = pointerRef.current;
    smoothed.current.x += (pointer.x - smoothed.current.x) * damp;
    smoothed.current.y += (pointer.y - smoothed.current.y) * damp;

    const now = state.clock.elapsedTime;
    POINTER_NDC.set(pointer.x * 2, -pointer.y * 2);
    RAYCASTER.setFromCamera(POINTER_NDC, camera);
    const farMesh = smokeFarRef.current;
    const nearMesh = smokeNearRef.current;
    if (farMesh && nearMesh) {
      const hits = RAYCASTER.intersectObjects([farMesh, nearMesh], false);
      for (const hit of hits) {
        if (!hit.uv) continue;
        const layer = hit.object === farMesh ? smoke.far : smoke.near;
        layer.trail.push({ x: hit.uv.x, y: 1 - hit.uv.y, at: now });
      }
    }
    for (const layer of [smoke.far, smoke.near]) {
      if (layer.trail.length === 0) continue;
      layer.trail = layer.trail.filter((point) => now - point.at < TRAIL_LIFE);
      if (layer.trail.length === 0) continue;
      compositeSmokeLayer(layer, now);
    }

    const progress = progressRef.current;
    CAMERA_POSITION.set(
      smoothed.current.x * 0.9,
      -smoothed.current.y * 0.6 - progress * progress * 0.5,
      HERO.cameraZ - progress * 9.2,
    );
    camera.position.lerp(CAMERA_POSITION, damp);
    LOOK_TARGET.set(smoothed.current.x * 0.2, -progress * 0.8, -progress * 2);
    camera.lookAt(LOOK_TARGET);
  });

  const artScale = artScaleFor(aspect);
  const type = typeScaleFor(aspect);
  const band = bandScaleFor(aspect);

  return (
    <group>
      <mesh ref={smokeFarRef} position={[0, 0, HERO.smoke[0].z]}>
        <planeGeometry args={[HERO.smoke[0].size, HERO.smoke[0].size]} />
        <meshBasicMaterial
          map={smoke.far.texture}
          transparent
          opacity={HERO.smoke[0].opacity}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      <mesh ref={smokeNearRef} position={[0, 0, HERO.smoke[1].z]}>
        <planeGeometry args={[HERO.smoke[1].size, HERO.smoke[1].size]} />
        <meshBasicMaterial
          map={smoke.near.texture}
          transparent
          opacity={HERO.smoke[1].opacity}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[0, 0, HERO.art.z]} scale={artScale}>
        <planeGeometry args={[HERO.art.width, HERO.art.height]} />
        <meshBasicMaterial map={dove} toneMapped={false} />
      </mesh>
      <mesh position={[0, HERO.band.y, HERO.band.z]} rotation={[0, 0, HERO.tilt]}>
        <planeGeometry args={[band.w, band.h]} />
        <meshBasicMaterial map={overlays.band} transparent depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh position={[0, HERO.type.y, HERO.type.z]} rotation={[0, 0, HERO.tilt]}>
        <planeGeometry args={[type.w, type.h]} />
        <meshBasicMaterial map={overlays.type} transparent depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0, HERO.pixels[0].z]}>
        <planeGeometry args={[HERO.pixels[0].size, HERO.pixels[0].size]} />
        <meshBasicMaterial
          map={overlays.pixelsFar}
          transparent
          opacity={HERO.pixels[0].opacity}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[0, 0, HERO.pixels[1].z]}>
        <planeGeometry args={[HERO.pixels[1].size, HERO.pixels[1].size]} />
        <meshBasicMaterial
          map={overlays.pixelsNear}
          transparent
          opacity={HERO.pixels[1].opacity}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

export default function HeroScene(props: HeroSceneProps) {
  return (
    <Canvas
      dpr={props.lowQuality ? 1 : [1, 1.5]}
      gl={{ antialias: !props.lowQuality, powerPreference: 'high-performance' }}
      camera={{ position: [0, 0, HERO.cameraZ], fov: HERO.fov, near: 0.1, far: 30 }}
      onCreated={props.onReady}
      style={{ width: '100%', height: '100%' }}
    >
      <World
        progressRef={props.progressRef}
        pointerRef={props.pointerRef}
        onSlow={props.onSlow}
      />
    </Canvas>
  );
}
