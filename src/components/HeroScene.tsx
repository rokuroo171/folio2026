import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';

interface HeroSceneProps {
  progressRef: { current: number };
  pointerRef: { current: { x: number; y: number } };
  lowQuality: boolean;
  onSlow: () => void;
}

const POINTER = new THREE.Vector2();

function ArtPlane({ progressRef, pointerRef, onSlow }: HeroSceneProps) {
  const texture = useTexture('/art/hands-dove.webp');
  const groupRef = useRef<THREE.Group>(null);
  const smoothed = useRef({ x: 0, y: 0 });
  const health = useRef({ frames: 0, elapsed: 0, warmup: 0, low: 0, tripped: false });

  useFrame((_, delta) => {
    const group = groupRef.current;
    if (!group) return;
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
    POINTER.set(pointerRef.current.x, pointerRef.current.y);
    smoothed.current.x += (POINTER.x - smoothed.current.x) * damp;
    smoothed.current.y += (POINTER.y - smoothed.current.y) * damp;
    group.position.x += (smoothed.current.x * 0.16 - group.position.x) * damp;
    group.position.y += (-smoothed.current.y * 0.1 - group.position.y) * damp;
    group.position.z = -progressRef.current * 4;
  });

  return (
    <group ref={groupRef}>
      <mesh>
        <planeGeometry args={[3.6, 5]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
    </group>
  );
}

export default function HeroScene(props: HeroSceneProps) {
  return (
    <Canvas
      dpr={props.lowQuality ? 1 : [1, 1.5]}
      gl={{ antialias: !props.lowQuality, powerPreference: 'high-performance' }}
      camera={{ position: [0, 0, 6], fov: 42 }}
      style={{ width: '100%', height: '100%' }}
    >
      <ArtPlane {...props} />
    </Canvas>
  );
}
