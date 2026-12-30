// The scene as a video, rendered from the live code by tools/render-cutscene.
// Each frame is stacked: colour on top, its transparency in a strip underneath,
// so the burn opens onto the real studio exactly as the live scene does.
const FILMS = {
  wide: { width: 1280, height: 720, strip: 360, meet: [0.5, 0.52] },
  tall: { width: 540, height: 1170, strip: 586, meet: [0.5, 0.461] },
};

export interface Film {
  box: HTMLDivElement;
  video: HTMLVideoElement;
  /** Draws the current frame with its holes; null where WebGL is unavailable. */
  paint: (() => void) | null;
}

let ready: HTMLVideoElement | null = null;
let readyFor = '';

/** A muted inline film for the current orientation, placed over the ember. */
export function film(meet: { x: number; y: number }): Film {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const name = w >= h ? 'wide' : 'tall';
  const spec = FILMS[name];
  const video = ready && readyFor === name ? ready : load(name);
  ready = null;
  const scale = Math.max(w / spec.width, h / spec.height);
  const vw = spec.width * scale;
  const vh = spec.height * scale;
  // Cover the screen, then slide until the filmed ember meets the real one.
  const clampTo = (v: number, low: number) => Math.min(0, Math.max(low, v));
  const box = document.createElement('div');
  box.className = 'cut__film';
  box.setAttribute('aria-hidden', 'true');
  Object.assign(box.style, {
    width: `${vw}px`,
    height: `${vh}px`,
    left: `${clampTo(meet.x - spec.meet[0] * vw, w - vw)}px`,
    top: `${clampTo(meet.y - spec.meet[1] * vh, h - vh)}px`,
  });
  // The video stays in the page (phones pause detached ones), cropped to colour.
  video.style.height = `${((spec.height + spec.strip) / spec.height) * 100}%`;
  box.appendChild(video);
  const canvas = document.createElement('canvas');
  canvas.width = spec.width;
  canvas.height = spec.height;
  const paint = painter(canvas, video, spec.height / (spec.height + spec.strip));
  if (paint) {
    // The canvas draws the picture; the video under it must not show through.
    video.style.opacity = '0.001';
    box.appendChild(canvas);
  }
  return { box, video, paint };
}

/** One textured quad: colour from the top of the frame, alpha from the strip. */
function painter(canvas: HTMLCanvasElement, video: HTMLVideoElement, split: number) {
  const gl = canvas.getContext('webgl', { failIfMajorPerformanceCaveat: true, antialias: false });
  if (!gl) return null;
  const program = gl.createProgram() as WebGLProgram;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, 'attribute vec2 p;varying vec2 uv;void main(){uv=vec2(p.x+1.,1.-p.y)*.5;gl_Position=vec4(p,0,1);}'],
    [gl.FRAGMENT_SHADER, `precision mediump float;varying vec2 uv;uniform sampler2D f;const float S=${split.toFixed(6)};
void main(){float a=texture2D(f,vec2(uv.x,S+uv.y*(1.-S))).r;a=clamp((a-.02)/.96,0.,1.);
gl_FragColor=vec4(min(texture2D(f,vec2(uv.x,min(uv.y*S,S-.001))).rgb,vec3(a)),a);}`],
  ] as const) {
    const shader = gl.createShader(type) as WebGLShader;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const key of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, key, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  return () => {
    if (video.readyState < 2) return;
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, video);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}

function load(name: 'wide' | 'tall') {
  const video = document.createElement('video');
  video.muted = true;
  video.playsInline = true;
  video.preload = 'auto';
  // H.264 first: it is the one cheap phones decode in hardware.
  const h264 = video.canPlayType('video/mp4; codecs="avc1.4d4028"') !== '';
  video.src = `/cut/touch-${name}.${h264 ? 'mp4' : 'webm'}`;
  return video;
}

/** Fetches the video ahead of the click, only for devices that will use it. */
export function warmFilm() {
  const name = window.innerWidth >= window.innerHeight ? 'wide' : 'tall';
  if (ready && readyFor === name) return;
  readyFor = name;
  ready = load(name);
}
