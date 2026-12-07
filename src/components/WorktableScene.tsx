import { useRef, type RefObject } from 'react';
import { Canvas, useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';

interface WorktableSceneProps {
  progressRef: { current: number };
  onSlow: () => void;
  labelHostRef: RefObject<HTMLDivElement | null>;
  onNavigate: (path: string) => void;
}

const POINTER = new THREE.Vector2();

function Desk({ progressRef, onSlow, labelHostRef, onNavigate }: WorktableSceneProps) {
  const groupRef = useRef<THREE.Group>(null);
  const lightRef = useRef<THREE.DirectionalLight>(null);
  const smoothed = useRef({ x: 0, y: 0 });
  const health = useRef({ frames: 0, elapsed: 0, warmup: 0, low: 0, tripped: false });

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) return;
    const step = Math.min(delta, 0.1);

    if (!health.current.tripped) {
      const h = health.current;
      h.warmup += Math.min(delta, 1);
      if (delta > 0.5) {
        return;
      }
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

    POINTER.copy(state.pointer);
    const damp = 1 - Math.exp(-step * 4);
    smoothed.current.x += (POINTER.x - smoothed.current.x) * damp;
    smoothed.current.y += (POINTER.y - smoothed.current.y) * damp;

    const progress = progressRef.current;
    const targetY = smoothed.current.x * 0.08 + (progress - 0.5) * 0.12;
    const targetX = -smoothed.current.y * 0.06;
    group.rotation.y += (targetY - group.rotation.y) * damp;
    group.rotation.x += (targetX - group.rotation.x) * damp;

    if (lightRef.current) {
      lightRef.current.position.x = 2 + progress * 2;
    }
  });

  const setLabel = (text: string) => {
    const host = labelHostRef.current;
    if (!host) return;
    if (text) host.setAttribute('data-cursor-label', text);
    else host.removeAttribute('data-cursor-label');
  };

  const click = (path: string) => (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    onNavigate(path);
  };

  return (
    <>
      <color attach="background" args={['#141413']} />
      <directionalLight ref={lightRef} position={[3, 5, 7]} intensity={2.4} color="#fff3e2" />
      <group ref={groupRef}>
        <mesh
          position={[-2.4, -0.7, 0]}
          onPointerOver={() => setLabel('notes / glean')}
          onPointerOut={() => setLabel('')}
          onClick={click('/work/glean')}
        >
          <boxGeometry args={[1.5, 0.95, 0.14]} />
          <meshStandardMaterial color="#b8703f" roughness={0.9} />
        </mesh>
        <mesh position={[-2.4, 0.05, 0.2]}>
          <icosahedronGeometry args={[0.2, 0]} />
          <meshStandardMaterial color="#e9e4d0" roughness={0.8} />
        </mesh>
        <mesh
          position={[0.2, 0.4, 0]}
          onPointerOver={() => setLabel('frames / capiro')}
          onPointerOut={() => setLabel('')}
          onClick={click('/work/capiro')}
        >
          <boxGeometry args={[1.6, 1.05, 0.1]} />
          <meshStandardMaterial color="#e9e4d0" roughness={0.9} />
        </mesh>
        <mesh position={[0.2, 0.4, 0.08]}>
          <boxGeometry args={[1.25, 0.7, 0.02]} />
          <meshStandardMaterial color="#141413" roughness={1} />
        </mesh>
        <mesh
          position={[2.5, -0.55, 0]}
          rotation={[0, 0, -0.5]}
          onPointerOver={() => setLabel('from drawing')}
          onPointerOut={() => setLabel('')}
        >
          <cylinderGeometry args={[0.06, 0.06, 1.3, 6]} />
          <meshStandardMaterial color="#e9e4d0" roughness={0.8} />
        </mesh>
        <mesh
          position={[2.7, 0.65, 0]}
          onPointerOver={() => setLabel('the craft')}
          onPointerOut={() => setLabel('')}
        >
          <boxGeometry args={[1.25, 0.85, 0.1]} />
          <meshStandardMaterial color="#141413" roughness={0.9} />
        </mesh>
        <mesh position={[2.7, 0.65, 0.06]}>
          <boxGeometry args={[1.05, 0.65, 0.02]} />
          <meshStandardMaterial color="#e9e4d0" roughness={1} transparent opacity={0.3} />
        </mesh>
      </group>
    </>
  );
}

export default function WorktableScene(props: WorktableSceneProps) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      gl={{ antialias: false, powerPreference: 'high-performance' }}
      camera={{ position: [0, 0, 12], fov: 45 }}
      style={{ width: '100%', height: '100%' }}
    >
      <Desk {...props} />
    </Canvas>
  );
}
