// The one 3D scene on the site: a charcoal room, a bone wordmark on the left,
// a sheet with a curled corner on the right, dust in three depth layers.
// Loaded lazily; the still paints first and only yields once this has rendered.

import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  DUST,
  type DustSim,
  type Grains,
} from '../lib/dust';
import {
  HERO_CAM,
  createNoteTexture,
  createPaperTexture,
  createSoftTexture,
  createWordmarkTexture,
  type HeroLayout,
} from '../lib/heroTextures';

export interface CurlState {
  target: number;
  current: number;
  lifted: boolean;
}

interface HeroSceneProps {
  layout: HeroLayout;
  grains: Grains;
  simRef: RefObject<DustSim>;
  curlRef: RefObject<CurlState>;
  sweepAt: number | null;
  dpr: number;
  onReady: () => void;
  onSlow: () => void;
  onFail: () => void;
}

const CURL_MAX_ANGLE = 2.75;
const TAN_HALF = Math.tan((HERO_CAM.fov * Math.PI) / 360);

function Room() {
  return (
    <mesh position={[0, 0, 2.6]} frustumCulled={false}>
      <boxGeometry args={[11.4, 7.4, 12.4]} />
      <shaderMaterial
        side={THREE.BackSide}
        vertexShader={`
          varying vec3 vWorld;
          void main() {
            vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
            gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0);
          }
        `}
        fragmentShader={`
          precision highp float;
          varying vec3 vWorld;
          float hash(vec2 p) {
            return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
          }
          float noise(vec2 p) {
            vec2 i = floor(p);
            vec2 f = fract(p);
            f = f * f * (3.0 - 2.0 * f);
            return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
                       mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
          }
          void main() {
            float x = vWorld.x;
            float y = vWorld.y;
            vec3 col = vec3(0.062, 0.059, 0.055);
            float pool = exp(-(x * x * 0.055 + (y - 0.1) * (y - 0.1) * 0.12));
            col += vec3(0.055, 0.051, 0.045) * pool;
            float side = smoothstep(5.7, 1.4, abs(x));
            col *= 0.5 + 0.5 * side;
            col *= 0.82 + 0.18 * smoothstep(-3.7, 0.6, y);
            col *= 1.0 - 0.4 * smoothstep(1.6, 3.7, y);
            float n = noise(vWorld.xy * 1.6 + vWorld.z * 0.7) * 0.62 + noise(vWorld.xy * 6.5) * 0.38;
            col += (n - 0.5) * 0.014;
            gl_FragColor = vec4(col, 1.0);
          }
        `}
      />
    </mesh>
  );
}

function Halo({
  x,
  y,
  scale,
  opacity,
}: {
  x: number;
  y: number;
  scale: number;
  opacity: number;
}) {
  const texture = useMemo(() => {
    const canvas = createSoftTexture('rgba(241,238,231,0.24)', 'rgba(241,238,231,0)', 512);
    const t = new THREE.CanvasTexture(canvas);
    t.needsUpdate = true;
    return t;
  }, []);
  return (
    <mesh position={[x, y, -0.9]} scale={[scale, scale, 1]} renderOrder={0}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial
        map={texture}
        transparent
        opacity={opacity}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </mesh>
  );
}

function Wordmark({ layout }: { layout: HeroLayout }) {
  const [fontReady, setFontReady] = useState(false);
  useEffect(() => {
    let alive = true;
    document.fonts
      .load('700 120px "Bricolage Grotesque Variable"')
      .then(() => {
        if (alive) setFontReady(true);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const texture = useMemo(() => {
    const t = new THREE.CanvasTexture(createWordmarkTexture());
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    t.needsUpdate = true;
    return t;
  }, [fontReady]);

  useEffect(() => () => texture.dispose(), [texture]);

  return (
    <mesh position={[layout.word.x, layout.word.y, layout.word.z]} rotation={[0, layout.word.rotY, 0]} renderOrder={2}>
      <planeGeometry args={[layout.word.w, layout.word.h]} />
      <meshBasicMaterial map={texture} toneMapped={false} transparent={false} />
    </mesh>
  );
}

function Paper({
  layout,
  curlRef,
}: {
  layout: HeroLayout;
  curlRef: RefObject<CurlState>;
}) {
  const noteRef = useRef<THREE.Mesh>(null);
  const noteMaterialRef = useRef<THREE.MeshBasicMaterial>(null);

  const paperTexture = useMemo(() => {
    const t = new THREE.CanvasTexture(createPaperTexture());
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    t.needsUpdate = true;
    return t;
  }, []);

  const noteTexture = useMemo(() => {
    const t = new THREE.CanvasTexture(createNoteTexture());
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    t.needsUpdate = true;
    return t;
  }, []);

  const shadowTexture = useMemo(() => {
    const t = new THREE.CanvasTexture(createSoftTexture('rgba(0,0,0,0.62)', 'rgba(0,0,0,0)', 512));
    t.needsUpdate = true;
    return t;
  }, []);

  const uniforms = useMemo(
    () => ({
      uMap: { value: paperTexture },
      uCurl: { value: layout.restCurl },
      uCurlRadius: { value: layout.curlRadius },
      uMaxAngle: { value: CURL_MAX_ANGLE },
      uW: { value: layout.paper.w },
      uH: { value: layout.paper.h },
      uLightDir: { value: new THREE.Vector3(-0.35, 0.75, 0.85).normalize() },
    }),
    [paperTexture, layout],
  );

  const cos = Math.cos(layout.paper.rotY);
  const sin = Math.sin(layout.paper.rotY);

  useFrame((state, delta) => {
    const curl = curlRef.current;
    if (!curl) return;
    const step = 1 - Math.exp(-Math.min(delta, 0.05) * 6.5);
    curl.current += (curl.target - curl.current) * step;
    uniforms.uCurl.value = curl.current;

    const note = noteRef.current;
    const noteMat = noteMaterialRef.current;
    if (!note || !noteMat) return;

    const R = layout.curlRadius;
    const thetaMax = Math.max(0.001, curl.current * CURL_MAX_ANGLE);
    const r = R / thetaMax;
    const dNote = R * 0.16;
    const s = R - dNote;
    const theta = s / r;
    const e = Math.SQRT1_2;
    const shift = s - r * Math.sin(theta);
    const localX = -layout.paper.w / 2 + dNote * e + shift * e;
    const localY = -layout.paper.h / 2 + dNote * e + shift * e;
    const localZ = r * (1 - Math.cos(theta));

    note.position.set(
      layout.paper.x + localX * cos,
      layout.paper.y + localY,
      layout.paper.z - localX * sin + localZ,
    );
    note.lookAt(state.camera.position);
    note.rotateZ(-0.04);

    const reveal = THREE.MathUtils.smoothstep(curl.current, 0.68, 0.88);
    noteMat.opacity = reveal;
    note.visible = reveal > 0.01;
  });

  return (
    <group>
      <mesh
        position={[layout.paper.x + 0.12, layout.paper.y - 0.18, layout.paper.z - 0.03]}
        rotation={[0, layout.paper.rotY, 0]}
        scale={[layout.paper.w * 1.5, layout.paper.h * 1.32, 1]}
        renderOrder={1}
      >
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={shadowTexture} transparent opacity={0.85} depthWrite={false} toneMapped={false} />
      </mesh>

      <mesh
        position={[layout.paper.x, layout.paper.y, layout.paper.z]}
        rotation={[0, layout.paper.rotY, 0]}
        renderOrder={2}
      >
        <planeGeometry args={[layout.paper.w, layout.paper.h, 84, 84]} />
        <shaderMaterial
          uniforms={uniforms}
          vertexShader={`
            uniform float uCurl;
            uniform float uCurlRadius;
            uniform float uMaxAngle;
            uniform float uW;
            uniform float uH;
            varying vec2 vUv;
            varying vec3 vNormalW;
            varying vec3 vPosW;
            void main() {
              vUv = uv;
              vec2 corner = vec2(-uW * 0.5, -uH * 0.5);
              vec2 e = vec2(0.70710678, 0.70710678);
              vec3 p = position;
              float d = dot(p.xy - corner, e);
              float theta = 0.0;
              float R = uCurlRadius;
              if (d < R) {
                float s = R - d;
                float thetaMax = max(uCurl * uMaxAngle, 0.0001);
                float r = R / thetaMax;
                theta = s / r;
                p.xy += (s - r * sin(theta)) * e;
                p.z += r * (1.0 - cos(theta));
              }
              vec3 n = vec3(-sin(theta) * e, cos(theta));
              vec4 world = modelMatrix * vec4(p, 1.0);
              vPosW = world.xyz;
              vNormalW = normalize(mat3(modelMatrix) * n);
              gl_Position = projectionMatrix * viewMatrix * world;
            }
          `}
          fragmentShader={`
            uniform sampler2D uMap;
            uniform vec3 uLightDir;
            varying vec2 vUv;
            varying vec3 vNormalW;
            varying vec3 vPosW;
            void main() {
              vec4 tex = texture2D(uMap, vUv);
              vec3 N = normalize(vNormalW);
              vec3 V = normalize(cameraPosition - vPosW);
              float diff = max(dot(N, uLightDir), 0.0);
              float wrap = 0.46 + diff * 0.62;
              vec3 front = tex.rgb * (0.76 + wrap * 0.34);
              vec3 back = mix(vec3(0.965, 0.948, 0.905), tex.rgb, 0.16) * (0.8 + wrap * 0.24);
              vec3 col = gl_FrontFacing ? front : back;
              float rim = pow(1.0 - clamp(abs(dot(N, V)), 0.0, 1.0), 3.0);
              col += rim * 0.07 * vec3(1.0, 0.98, 0.94);
              gl_FragColor = vec4(col, 1.0);
            }
          `}
        />
      </mesh>

      <mesh ref={noteRef} renderOrder={4} frustumCulled={false}>
        <planeGeometry args={[layout.paper.w * 0.92, layout.paper.w * 0.32]} />
        <meshBasicMaterial
          ref={noteMaterialRef}
          map={noteTexture}
          transparent
          opacity={0}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

const TRAIL = DUST.trailMax;

function Dust({
  grains,
  layout,
  simRef,
  sweepAt,
}: {
  grains: Grains;
  layout: HeroLayout;
  simRef: RefObject<DustSim>;
  sweepAt: number | null;
}) {
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const positions = new Float32Array(grains.count * 3);
    for (let i = 0; i < grains.count; i++) {
      positions[i * 3] = grains.home[i * 2];
      positions[i * 3 + 1] = grains.home[i * 2 + 1];
    }
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    g.setAttribute('aSize', new THREE.BufferAttribute(grains.size, 1));
    g.setAttribute('aAlpha', new THREE.BufferAttribute(grains.alpha, 1));
    g.setAttribute('aDepth', new THREE.BufferAttribute(grains.depth, 1));
    g.setAttribute('aSeed', new THREE.BufferAttribute(grains.seed, 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 30);
    return g;
  }, [grains]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  const uniforms = useMemo(
    () => ({
      uTrail: { value: new Float32Array(TRAIL * 4) },
      uTime: { value: 0 },
      uDpr: { value: 1 },
      uAspect: { value: layout.aspect },
      uScroll: { value: 0 },
      uTanHalf: { value: TAN_HALF },
    }),
    [layout],
  );

  useEffect(() => {
    const sim = simRef.current;
    if (sim) uniforms.uTrail.value = sim.uniforms;
  }, [simRef, uniforms]);

  useFrame((state) => {
    const mat = materialRef.current;
    if (!mat) return;
    const sim = simRef.current;
    const now = performance.now();
    if (sim) {
      sim.step(now);
      mat.uniforms.uTrail.value = sim.uniforms;
    }
    mat.uniforms.uTime.value = state.clock.elapsedTime;
    const dpr = Math.min(state.gl.getPixelRatio(), DUST.maxDpr);
    mat.uniforms.uDpr.value = dpr;

    if (sweepAt && now > sweepAt) {
      const t = (now - sweepAt) / DUST.sweepDuration;
      if (t < 1) {
        const eased = t * t * (3 - 2 * t);
        sim?.push(0.1 + eased * 0.82, 0.86 - eased * 0.68, now, 1.9, 0.26);
      }
    }
  });

  return (
    <points geometry={geometry} frustumCulled={false} renderOrder={5}>
      <shaderMaterial
        ref={materialRef}
        uniforms={uniforms}
        transparent
        depthTest={false}
        depthWrite={false}
        vertexShader={`
          attribute float aSize;
          attribute float aAlpha;
          attribute float aDepth;
          attribute float aSeed;
          uniform vec4 uTrail[${TRAIL}];
          uniform float uTime;
          uniform float uDpr;
          uniform float uAspect;
          uniform float uScroll;
          uniform float uTanHalf;
          varying float vAlpha;
          varying float vKick;
          void main() {
            float z = mix(-1.9, 2.4, aDepth);
            float dist0 = ${HERO_CAM.z.toFixed(2)} - z;
            vec3 world;
            world.x = (position.x * 2.0 - 1.0) * uTanHalf * uAspect * dist0;
            world.y = (1.0 - position.y * 2.0) * uTanHalf * dist0;
            world.z = z;
            world.x += sin(uTime * 0.1 + aSeed * 6.0) * 0.05 * (0.35 + aDepth);
            world.y += cos(uTime * 0.08 + aSeed * 4.0) * 0.04 * (0.35 + aDepth);
            vec4 mv = viewMatrix * vec4(world, 1.0);
            vec4 clip = projectionMatrix * mv;
            vec2 ndc = clip.xy / clip.w;
            vec2 disp = vec2(0.0);
            float kick = 0.0;
            for (int i = 0; i < ${TRAIL}; i++) {
              vec4 t = uTrail[i];
              if (t.z < 0.002) continue;
              vec2 d = vec2((ndc.x - (t.x * 2.0 - 1.0)) * uAspect, ndc.y - (t.y * 2.0 - 1.0));
              float len = length(d);
              float fall = 1.0 - smoothstep(0.0, t.w, len);
              if (fall <= 0.001) continue;
              disp += (d / max(len, 0.0001)) * fall * t.z;
              kick += fall * t.z;
            }
            float band = smoothstep(0.42, 0.0, abs(ndc.x));
            disp.x += sign(ndc.x + 0.0001) * band * uScroll * 0.6;
            ndc += disp * vec2(1.0 / uAspect, 1.0) * 0.4;
            clip.xy = ndc * clip.w;
            gl_Position = clip;
            gl_PointSize = max(1.0, aSize * uDpr * (5.4 / max(1.4, -mv.z)));
            vAlpha = aAlpha * (1.0 - smoothstep(1.7, 2.5, aDepth) * 0.22);
            vKick = clamp(kick, 0.0, 1.8) + uScroll * 0.18;
          }
        `}
        fragmentShader={`
          varying float vAlpha;
          varying float vKick;
          void main() {
            vec2 c = gl_PointCoord - vec2(0.5);
            float d = length(c);
            float a = smoothstep(0.5, 0.06, d) * vAlpha;
            if (a < 0.008) discard;
            vec3 base = vec3(0.44, 0.42, 0.38);
            vec3 lit = vec3(0.88, 0.855, 0.8);
            vec3 col = mix(base, lit, clamp(vKick * 0.55, 0.0, 1.0));
            gl_FragColor = vec4(col, a * (0.8 + vKick * 0.35));
          }
        `}
      />
    </points>
  );
}

function Rig({
  sweepAt,
  onReady,
  onSlow,
  onFail,
}: {
  sweepAt: number | null;
  onReady: () => void;
  onSlow: () => void;
  onFail: () => void;
}) {
  const { gl } = useThree();
  const frames = useRef(0);
  const ready = useRef(false);
  const health = useRef({ warm: 0, frames: 0, elapsed: 0, low: 0, tripped: false });

  useEffect(() => {
    const canvas = gl.domElement;
    const lost = (event: Event) => {
      event.preventDefault();
      onFail();
    };
    canvas.addEventListener('webglcontextlost', lost);
    return () => canvas.removeEventListener('webglcontextlost', lost);
  }, [gl, onFail]);

  useFrame((state, delta) => {
    frames.current += 1;
    if (!ready.current && frames.current >= 2) {
      ready.current = true;
      onReady();
    }

    const dt = Math.min(delta, 0.1);
    const maxScroll = Math.max(1, window.innerHeight);
    const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    const camera = state.camera;
    camera.position.z = HERO_CAM.z - progress * 1.75;
    camera.position.y = progress * 0.16;
    camera.lookAt(0, 0.02 - progress * 0.05, 0);

    const h = health.current;
    if (h.tripped) return;
    h.warm += dt;
    h.frames += 1;
    h.elapsed += dt;
    if (h.elapsed >= 0.9) {
      const fps = h.frames / h.elapsed;
      h.frames = 0;
      h.elapsed = 0;
      if (h.warm > 1.8 && fps < 30) h.low += 1;
      else h.low = 0;
    }
    if (h.warm > 1.8 && h.low >= 2) {
      h.tripped = true;
      onSlow();
    }
  });

  void sweepAt;
  return null;
}

export default function HeroScene({
  layout,
  grains,
  simRef,
  curlRef,
  sweepAt,
  dpr,
  onReady,
  onSlow,
  onFail,
}: HeroSceneProps) {
  return (
    <Canvas
      dpr={[1, Math.min(dpr, DUST.maxDpr)]}
      gl={{ antialias: false, alpha: true, powerPreference: 'high-performance' }}
      camera={{ fov: HERO_CAM.fov, position: [0, 0, HERO_CAM.z], near: 0.1, far: 40 }}
      style={{ width: '100%', height: '100%' }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
      }}
    >
      <Room />
      <Halo x={layout.word.x} y={layout.word.y} scale={layout.viewW * 0.72} opacity={0.75} />
      <Halo x={layout.paper.x} y={layout.paper.y} scale={layout.paper.w * 3.4} opacity={0.5} />
      <Wordmark layout={layout} />
      <Paper layout={layout} curlRef={curlRef} />
      <Dust grains={grains} layout={layout} simRef={simRef} sweepAt={sweepAt} />
      <Rig sweepAt={sweepAt} onReady={onReady} onSlow={onSlow} onFail={onFail} />
    </Canvas>
  );
}
