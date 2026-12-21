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
  NOTE_TEX,
  createNoteTexture,
  createPaperTexture,
  createSoftTexture,
  createWordmarkTexture,
  type HeroLayout,
} from '../lib/heroTextures';
import { createCharcoalRoomTexture } from '../lib/charcoalRoom';

export interface CurlState {
  target: number;
  current: number;
  lifted: boolean;
}

interface HeroSceneProps {
  showWordmark?: boolean;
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
const REST_DRIFT_X = 0.014;
const REST_DRIFT_Y = 0.011;
const NOTE_PAGE_UV = { center: [0.75, 0.85] as const, width: 0.27 };
const NOTE_TEXTURE_RATIO = NOTE_TEX.h / NOTE_TEX.w;
const TAN_HALF = Math.tan((HERO_CAM.fov * Math.PI) / 360);

const ROOM_BACK_Z = -3.6;

function Room({ layout }: { layout: HeroLayout }) {
  const texture = useMemo(() => {
    const map = new THREE.CanvasTexture(createCharcoalRoomTexture());
    map.anisotropy = 4;
    map.needsUpdate = true;
    return map;
  }, []);
  useEffect(() => () => texture.dispose(), [texture]);
  const projection = (HERO_CAM.z - ROOM_BACK_Z) / HERO_CAM.z;

  return (
    <mesh position={[0, 0, ROOM_BACK_Z]} frustumCulled={false}>
      <planeGeometry args={[layout.viewW * projection * 1.025, layout.viewH * projection * 1.025]} />
      <shaderMaterial
        uniforms={{ uRoom: { value: texture } }}
        vertexShader={`
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `}
        fragmentShader={`
          uniform sampler2D uRoom;
          varying vec2 vUv;
          void main() {
            vec3 col = texture2D(uRoom, vUv).rgb;
            float light = exp(-dot((vUv - vec2(0.67, 0.62)) * vec2(1.4, 1.0),
                                  (vUv - vec2(0.67, 0.62)) * vec2(1.4, 1.0)) * 3.0);
            col *= 0.88 + 0.20 * light;
            gl_FragColor = vec4(col, 1.0);
          }
        `}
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
      <meshBasicMaterial map={texture} toneMapped={false} transparent depthWrite={false} />
    </mesh>
  );
}

const paperBend = `
  uniform float uCurl;
  uniform float uCurlRadius;
  uniform float uMaxAngle;
  uniform float uW;
  uniform float uH;
  vec3 bendPaper(vec3 positionIn, vec2 uvIn, out vec3 normalOut, out float creaseOut) {
    vec2 corner = vec2(-uW * 0.5, -uH * 0.5);
    vec2 axis = vec2(0.70710678);
    vec3 p = vec3(positionIn.xy, 0.0);
    float d = dot(p.xy - corner, axis);
    float theta = 0.0;
    float radius = uCurlRadius;
    if (d < radius) {
      float s = radius - d;
      float angle = max(0.0001, uCurl * uMaxAngle);
      float r = radius / angle;
      theta = s / r;
      p.xy += (s - r * sin(theta)) * axis;
      p.z += r * (1.0 - cos(theta));
    }
    normalOut = vec3(sin(theta) * axis, cos(theta));
    p.z += 0.018 * uW * sin(uvIn.x * 3.14159265) * sin(uvIn.y * 3.14159265);
    p.x += uW * 0.0025 * sin(uvIn.y * 12.0 + 0.7) * pow(abs(uvIn.x * 2.0 - 1.0), 16.0);
    p.y += uW * 0.0018 * sin(uvIn.x * 13.0) * pow(abs(uvIn.y * 2.0 - 1.0), 16.0);
    p += normalOut * positionIn.z;
    creaseOut = abs(d - radius) / radius;
    return p;
  }
`;

function paperEdge(w: number, h: number) {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const segments = 84;
  const corners = [[0, 0], [1, 0], [1, 1], [0, 1], [0, 0]];
  for (let side = 0; side < 4; side++) {
    const [ax, ay] = corners[side];
    const [bx, by] = corners[side + 1];
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const u = ax + (bx - ax) * t;
      const v = ay + (by - ay) * t;
      const index = positions.length / 3;
      positions.push((u - 0.5) * w, (v - 0.5) * h, 0);
      positions.push((u - 0.5) * w, (v - 0.5) * h, -w * 0.004);
      uvs.push(u, v, u, v);
      if (i < segments) indices.push(index, index + 1, index + 2, index + 1, index + 3, index + 2);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setIndex(indices);
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  return geometry;
}

function Paper({
  layout,
  curlRef,
}: {
  layout: HeroLayout;
  curlRef: RefObject<CurlState>;
}) {

  const paperTexture = useMemo(() => {
    const t = new THREE.CanvasTexture(createPaperTexture());
    t.anisotropy = 8;
    t.needsUpdate = true;
    return t;
  }, []);

  const noteTexture = useMemo(() => {
    const t = new THREE.CanvasTexture(createNoteTexture());
    t.anisotropy = 8;
    t.needsUpdate = true;
    return t;
  }, []);

  const shadowTexture = useMemo(() => {
    const t = new THREE.CanvasTexture(createSoftTexture('rgba(0,0,0,0.62)', 'rgba(0,0,0,0)', 512));
    t.needsUpdate = true;
    return t;
  }, []);

  const edgeGeometry = useMemo(() => paperEdge(layout.paper.w, layout.paper.h), [layout.paper.w, layout.paper.h]);
  useEffect(() => () => edgeGeometry.dispose(), [edgeGeometry]);

  useEffect(() => () => {
    paperTexture.dispose();
    noteTexture.dispose();
    shadowTexture.dispose();
  }, [paperTexture, noteTexture, shadowTexture]);

  const uniforms = useMemo(
    () => ({
      uMap: { value: paperTexture },
      uNoteMap: { value: noteTexture },
      uCurl: { value: layout.restCurl },
      uCurlRadius: { value: layout.curlRadius },
      uMaxAngle: { value: CURL_MAX_ANGLE },
      uW: { value: layout.paper.w },
      uH: { value: layout.paper.h },
      uLightDir: { value: new THREE.Vector3(-0.35, 0.75, 0.85).normalize() },
    }),
    [paperTexture, noteTexture, layout],
  );

  useFrame((_, delta) => {
    const curl = curlRef.current;
    if (!curl) return;
    const step = 1 - Math.exp(-Math.min(delta, 0.05) * 6.5);
    curl.current += (curl.target - curl.current) * step;
    uniforms.uCurl.value = curl.current;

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
        renderOrder={1}
      >
        <planeGeometry args={[layout.paper.w, layout.paper.h, 84, 84]} />
        <shaderMaterial
          uniforms={uniforms}
          side={THREE.DoubleSide}
          transparent
          depthWrite={false}
          vertexShader={`
            ${paperBend}
            varying vec2 vUv;
            varying float vLift;
            void main() {
              vec3 n;
              float crease;
              vec3 p = bendPaper(position, uv, n, crease);
              vLift = p.z;
              p.xy += vec2(0.35, -0.75) / 0.85 * (p.z + 0.08) + vec2(0.025, -0.035);
              p.z = -0.10;
              vUv = uv;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
            }
          `}
          fragmentShader={`
            varying vec2 vUv;
            varying float vLift;
            void main() {
              float edge = min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y));
              float softness = 0.012 + vLift * 0.065;
              float alpha = smoothstep(0.0, softness, edge) * (0.50 - min(0.18, vLift * 0.17));
              gl_FragColor = vec4(0.0, 0.0, 0.0, alpha);
            }
          `}
        />
      </mesh>

      <mesh
        position={[layout.paper.x, layout.paper.y, layout.paper.z]}
        rotation={[0, layout.paper.rotY, 0]}
        renderOrder={2}
      >
        <planeGeometry args={[layout.paper.w, layout.paper.h, 84, 84]} />
        <shaderMaterial
          uniforms={uniforms}
          side={THREE.DoubleSide}
          vertexShader={`
            ${paperBend}
            varying vec2 vUv;
            varying vec3 vNormalW;
            varying vec3 vPosW;
            varying float vCrease;
            void main() {
              vUv = uv;
              vec3 n;
              vec3 p = bendPaper(position, uv, n, vCrease);
              vec4 world = modelMatrix * vec4(p, 1.0);
              vPosW = world.xyz;
              vNormalW = normalize(mat3(modelMatrix) * n);
              gl_Position = projectionMatrix * viewMatrix * world;
            }
          `}
          fragmentShader={`
            uniform sampler2D uMap;
            uniform sampler2D uNoteMap;
            uniform float uCurl;
            uniform float uW;
            uniform float uH;
            uniform vec3 uLightDir;
            varying vec2 vUv;
            varying vec3 vNormalW;
            varying vec3 vPosW;
            varying float vCrease;
            void main() {
              vec4 tex = texture2D(uMap, vUv);
              vec3 N = normalize(vNormalW) * (gl_FrontFacing ? 1.0 : -1.0);
              vec3 V = normalize(cameraPosition - vPosW);
              float diff = max(dot(N, uLightDir), 0.0);
              float wrap = 0.40 + diff * 0.70;
              vec3 front = tex.rgb * (0.90 + diff * 0.12);
              vec3 back = vec3(0.94, 0.92, 0.86) * (0.72 + wrap * 0.24);
              vec3 col = gl_FrontFacing ? front : back;
              float crease = exp(-vCrease * 24.0) * uCurl;
              col *= 1.0 - 0.20 * crease;
              float edge = min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y));
              col += vec3(0.10, 0.092, 0.077) * (1.0 - smoothstep(0.0, 0.004, edge));
              // The ink follows the same deformation as the sheet.
              vec2 noteSize = vec2(${NOTE_PAGE_UV.width}, ${NOTE_PAGE_UV.width} * ${NOTE_TEXTURE_RATIO.toFixed(4)} * uW / uH);
              vec2 noteUv = (vUv - vec2(${NOTE_PAGE_UV.center[0]}, ${NOTE_PAGE_UV.center[1]})) / noteSize + 0.5;
              if (gl_FrontFacing && all(greaterThanEqual(noteUv, vec2(0.0))) && all(lessThanEqual(noteUv, vec2(1.0)))) {
                vec4 ink = texture2D(uNoteMap, noteUv);
                col = mix(col, vec3(0.12, 0.11, 0.095), ink.a * smoothstep(0.28, 0.6, uCurl));
              }
              float rim = pow(1.0 - clamp(abs(dot(N, V)), 0.0, 1.0), 3.0);
              col += rim * 0.10 * vec3(1.0, 0.95, 0.86);
              gl_FragColor = vec4(col, 1.0);
            }
          `}
        />
      </mesh>

      <mesh
        geometry={edgeGeometry}
        position={[layout.paper.x, layout.paper.y, layout.paper.z]}
        rotation={[0, layout.paper.rotY, 0]}
        renderOrder={3}
      >
        <shaderMaterial
          uniforms={uniforms}
          side={THREE.DoubleSide}
          vertexShader={`
            ${paperBend}
            varying vec3 vNormalW;
            void main() {
              vec3 n;
              float crease;
              vec3 p = bendPaper(position, uv, n, crease);
              vNormalW = normalize(mat3(modelMatrix) * n);
              gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
            }
          `}
          fragmentShader={`
            varying vec3 vNormalW;
            void main() {
              float light = 0.65 + 0.35 * abs(dot(normalize(vNormalW), normalize(vec3(-0.35, 0.75, 0.85))));
              gl_FragColor = vec4(vec3(0.56, 0.52, 0.44) * light, 1.0);
            }
          `}
        />
      </mesh>

    </group>
  );
}

const TRAIL = DUST.trailMax;
// The one-shot wipe parts the grains wider than a pointer push does.
const SWEEP_PUSH_RADIUS = 0.26;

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
    mat.uniforms.uScroll.value = Math.min(1, Math.max(0, window.scrollY / Math.max(1, window.innerHeight)));

    if (sweepAt && now > sweepAt) {
      const t = (now - sweepAt) / DUST.sweepDuration;
      if (t < 1) {
        const eased = t * t * (3 - 2 * t);
        sim?.push(0.1 + eased * 0.82, 0.86 - eased * 0.68, now, 1.9, SWEEP_PUSH_RADIUS);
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
            world.x += sin(uTime * 0.1 + aSeed * 6.0) * ${REST_DRIFT_X.toFixed(3)} * (0.35 + aDepth);
            world.y += cos(uTime * 0.08 + aSeed * 4.0) * ${REST_DRIFT_Y.toFixed(3)} * (0.35 + aDepth);
            vec4 mv = viewMatrix * vec4(world, 1.0);
            vec4 clip = projectionMatrix * mv;
            vec2 ndc = clip.xy / clip.w;
            vec2 disp = vec2(0.0);
            float kick = 0.0;
            for (int i = 0; i < ${TRAIL}; i++) {
              vec4 t = uTrail[i];
              if (t.z < 0.002) continue;
              vec2 d = vec2((ndc.x - (t.x * 2.0 - 1.0)) * uAspect, ndc.y - (1.0 - t.y * 2.0));
              float len = length(d);
              float fall = 1.0 - smoothstep(0.0, t.w, len);
              if (fall <= 0.001) continue;
              vec2 radial = d / max(len, 0.0001);
              // Near grains travel farther and curl slightly around the trail.
              vec2 tangent = vec2(-radial.y, radial.x);
              float depthResponse = mix(0.78, 1.18, aDepth);
              disp += (radial + tangent * (aSeed - 0.5) * 0.32) * fall * t.z * depthResponse;
              if (i > 0) {
                vec4 previous = uTrail[i - 1];
                vec2 swipe = vec2((t.x - previous.x) * uAspect, previous.y - t.y);
                float travel = length(swipe);
                // A fast stroke carries loose grains in its direction.
                float plume = smoothstep(0.002, 0.045, travel);
                disp += swipe / max(travel, 0.0001) * plume * fall * fall * t.z * 0.22 * depthResponse;
              }
              kick += fall * t.z;
            }
            float band = 1.0 - smoothstep(0.0, 0.42, abs(ndc.x));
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
            float a = (1.0 - smoothstep(0.06, 0.5, d)) * vAlpha;
            if (a < 0.008) discard;
            vec3 base = vec3(0.44, 0.42, 0.38);
            vec3 lit = vec3(0.88, 0.855, 0.8);
            vec3 col = mix(base, lit, clamp(vKick * 0.48, 0.0, 1.0));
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
  showWordmark = true,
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
      <Room layout={layout} />
      {showWordmark && <Wordmark layout={layout} />}
      <Paper layout={layout} curlRef={curlRef} />
      <Dust grains={grains} layout={layout} simRef={simRef} sweepAt={sweepAt} />
      <Rig sweepAt={sweepAt} onReady={onReady} onSlow={onSlow} onFail={onFail} />
    </Canvas>
  );
}
