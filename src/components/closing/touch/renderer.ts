// WebGL composite for the touch: paints the posed hands into a texture, lights
// and blooms them, then breaks the surface open over a transparent canvas.
import { drawHands, type HandArt, type TouchRest } from './hands';
import { BREAK_AT, cameraAt, SCREEN_END, TOUCH_AT, warp } from './performance';
import { clamp, ease } from './rig';
import { BLUR, DUST_FRAGMENT, DUST_VERTEX, GRAIN_FRAGMENT, GRAIN_VERTEX, LIGHT, QUAD_VERTEX, REVEAL, SURFACE, THRESHOLD } from './shaders';

interface Target { texture: WebGLTexture; buffer: WebGLFramebuffer; w: number; h: number }

export interface TouchRenderer {
  /** Draws the frame at a screen time and returns how far the surface has opened, 0 to 1. */
  render: (seconds: number) => number;
  /** Waits for the GPU, so a frame can be timed. */
  sync: () => void;
  destroy: () => void;
}

/** `lite` is the lighter live tier for devices that cannot hold the full one. */
export type Tier = 'fine' | 'coarse' | 'lite';

const DPR_CAP = { fine: 1.5, coarse: 1.25, lite: 1 };
const PIXEL_BUDGET = { fine: 5_000_000, coarse: 2_400_000, lite: 900_000 };
const RAY_STEPS = { fine: 36, coarse: 24, lite: 16 };
const GRAIN_STEP = { fine: 4, coarse: 5, lite: 7 };
const DUST_COUNT = { fine: 900, coarse: 420, lite: 240 };
const BREAK_SPAN = 3.6;
const FULLY_OPEN = 1.3;

/** How far the surface has opened (0 to 1) at a screen time; the film uses it too. */
export function openAt(seconds: number) {
  const x = Math.min(1, Math.max(0, (warp(seconds) - BREAK_AT) / BREAK_SPAN));
  return x * x * (1.6 - 0.6 * x);
}

export function createTouchRenderer(canvas: HTMLCanvasElement, hands: HandArt, rest: TouchRest, tier: Tier): TouchRenderer {
  const context = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false });
  const layer = document.createElement('canvas');
  const paint = layer.getContext('2d');
  if (!context || !paint) throw new Error('webgl unavailable');
  const gl: WebGLRenderingContext = context;

  const w = window.innerWidth;
  const h = window.innerHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, DPR_CAP[tier], Math.sqrt(PIXEL_BUDGET[tier] / (w * h)));
  const width = Math.round(w * dpr);
  const height = Math.round(h * dpr);
  canvas.width = layer.width = width;
  canvas.height = layer.height = height;
  // A tall screen pushes in further so the hands fill it at the touch.
  const view = { w, h, dpr, zoom: h > w ? 2.1 : 1.2 };
  const unit = Math.max(0.55, Math.max(w, h) / 1920);
  const span = Math.hypot(Math.max(rest.meet.x, w - rest.meet.x), Math.max(rest.meet.y, h - rest.meet.y)) * 1.18;
  const shared = { res: [w, h], meet: [rest.meet.x, rest.meet.y], unit, span, dpr };

  const programs: WebGLProgram[] = [];
  const textures: WebGLTexture[] = [];
  const framebuffers: WebGLFramebuffer[] = [];
  const buffers: WebGLBuffer[] = [];

  function program(vertex: string, fragment: string) {
    const p = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(type);
      if (!shader) throw new Error('shader');
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? 'shader');
      gl.attachShader(p, shader);
      gl.deleteShader(shader);
    }
    gl.bindAttribLocation(p, 0, 'a');
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? 'program');
    programs.push(p);
    return p;
  }

  function texture(tw?: number, th?: number) {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    for (const [key, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) {
      gl.texParameteri(gl.TEXTURE_2D, key, value);
    }
    if (tw && th) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, tw, th, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    textures.push(t);
    return t;
  }

  function target(tw: number, th: number): Target {
    const t = texture(tw, th);
    const buffer = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, buffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    framebuffers.push(buffer);
    return { texture: t, buffer, w: tw, h: th };
  }

  function vertices(data: number[]) {
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    buffers.push(b);
    return b;
  }

  const blur = program(QUAD_VERTEX, BLUR);
  const surface = program(QUAD_VERTEX, SURFACE);
  const lighting = program(QUAD_VERTEX, `#define STEPS ${RAY_STEPS[tier]}\n${LIGHT}`);
  const threshold = program(QUAD_VERTEX, THRESHOLD);
  const reveal = program(QUAD_VERTEX, REVEAL);
  const grains = program(GRAIN_VERTEX, GRAIN_FRAGMENT);
  const dust = program(DUST_VERTEX, DUST_FRAGMENT);

  const quad = vertices([-1, -1, 3, -1, -1, 3]);
  const grid: number[] = [];
  const step = GRAIN_STEP[tier];
  for (let y = 0; y < h; y += step) for (let x = 0; x < w; x += step) grid.push(x + step / 2, y + step / 2);
  const grainBuffer = vertices(grid);
  const specks: number[] = [];
  for (let i = 0; i < DUST_COUNT[tier]; i++) specks.push((i * 17.31) % 97 + 0.5, (i * 5.77) % 89 + 0.5);
  const dustBuffer = vertices(specks);

  const ink = texture();
  const front = target(width, height);
  const levels = [2, 4, 8].map((n) => [target(Math.ceil(width / n), Math.ceil(height / n)), target(Math.ceil(width / n), Math.ceil(height / n))] as const);

  const soft = target(Math.ceil(width / 4), Math.ceil(height / 4));
  const map = target(Math.ceil(w / 2), Math.ceil(h / 2));
  const locations = new Map<WebGLProgram, Map<string, WebGLUniformLocation | null>>();
  const locate = (p: WebGLProgram, name: string) => {
    let known = locations.get(p);
    if (!known) locations.set(p, (known = new Map()));
    if (!known.has(name)) known.set(name, gl.getUniformLocation(p, name));
    return known.get(name) ?? null;
  };
  let inked = -1;
  let baked = false;

  function use(p: WebGLProgram, out: Target | null, samplers: Record<string, WebGLTexture>, uniforms: Record<string, number | number[]>, buffer: WebGLBuffer) {
    gl.useProgram(p);
    gl.bindFramebuffer(gl.FRAMEBUFFER, out ? out.buffer : null);
    gl.viewport(0, 0, out ? out.w : width, out ? out.h : height);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    Object.entries(samplers).forEach(([name, t], i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.uniform1i(locate(p, name), i);
    });
    gl.activeTexture(gl.TEXTURE0);
    for (const [name, value] of Object.entries(uniforms)) {
      const at = locate(p, name);
      if (typeof value === 'number') gl.uniform1f(at, value);
      else gl.uniform2f(at, value[0], value[1]);
    }
  }
  const fullScreen = () => gl.drawArrays(gl.TRIANGLES, 0, 3);
  const points = (count: number) => {
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.drawArrays(gl.POINTS, 0, count);
    gl.disable(gl.BLEND);
  };

  function render(seconds: number) {
    const t = warp(seconds);
    const camera = cameraAt(t, view.zoom);
    if (!baked) {
      use(threshold, map, {}, shared, quad);
      fullScreen();
      baked = true;
    }
    // The hands only move during the reach and the ripple. Outside that the
    // painted texture and its blur are already correct, so they are kept.
    const pose = Math.min(9, Math.max(0.4, t));
    if (pose !== inked) {
      inked = pose;
      drawHands(paint as CanvasRenderingContext2D, hands, rest, t, view);
      gl.bindTexture(gl.TEXTURE_2D, ink);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, layer);

      let source = ink;
      for (const [a, b] of levels) {
        for (let pass = 0; pass < 2; pass++) {
          use(blur, a, { s: source }, { d: [1.6 / a.w, 0] }, quad);
          fullScreen();
          use(blur, b, { s: a.texture }, { d: [0, 1.6 / a.h] }, quad);
          fullScreen();
          source = b.texture;
        }
      }
    }

    const dream = ease(TOUCH_AT - 0.03, 7.4, t);
    const light = 0.09 * ease(0.3, 5, t) + 0.5 * ease(5.9, TOUCH_AT, t) + ease(6.72, 7.2, t) - 0.55 * ease(7.6, 9, t);
    use(lighting, soft, { b2: levels[1][1].texture }, { ...shared, t, zoom: camera.zoom }, quad);
    fullScreen();
    use(surface, front, { s: ink, b1: levels[0][1].texture, b2: levels[1][1].texture, b3: levels[2][1].texture, soft: soft.texture },
      { ...shared, t, dream, hit: Math.max(0, t - TOUCH_AT), zoom: camera.zoom, light: light * ease(0, 0.5, seconds), heat: ease(3, TOUCH_AT, t) }, quad);
    fullScreen();
    use(dust, front, {}, { ...shared, t, zoom: camera.zoom, amt: ease(0, 0.9, seconds) }, dustBuffer);
    points(specks.length / 2);

    const x = clamp((t - BREAK_AT) / BREAK_SPAN);
    const open = FULLY_OPEN * (x * x * (1.6 - 0.6 * x));
    const push = 1 + 0.32 * ease(8.6, 12.6, t);
    use(reveal, null, { front: front.texture, map: map.texture }, { ...shared, p: open, push }, quad);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    fullScreen();
    if (open > 0 && seconds < SCREEN_END) {
      use(grains, null, { front: front.texture, map: map.texture }, { ...shared, p: open, t, push }, grainBuffer);
      points(grid.length / 2);
    }
    return open / FULLY_OPEN;
  }

  const pixel = new Uint8Array(4);
  return {
    render,
    sync: () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel),
    destroy: () => {
      programs.forEach((p) => gl.deleteProgram(p));
      textures.forEach((t) => gl.deleteTexture(t));
      framebuffers.forEach((f) => gl.deleteFramebuffer(f));
      buffers.forEach((b) => gl.deleteBuffer(b));
    },
  };
}
