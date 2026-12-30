// One sheet of paper in WebGL: it tilts under a lamp, curls as it is turned
// over, and the paper tooth catches the light. The drawing itself is sampled
// whole and untouched; only the light on it moves.
import type { Artwork } from '../../data/artworks';

const VERTEX = `precision highp float;
attribute vec2 uv;
uniform vec2 res, half_, tilt;
uniform float turn, way, lift, slide, shadow;
varying vec2 st; varying vec3 at, normal;
const float PI = 3.14159265;
vec3 sheet(vec2 q){
  vec2 c = q * 2. - 1.;
  float bend = sin(turn * PI);
  float a = turn * PI + bend * (c.x * .32 + c.y * .06);
  // way mirrors the curl; flat and fully turned look the same either way.
  c.x *= way;
  float x = c.x * half_.x;
  vec3 p = vec3(x * cos(a), c.y * half_.y, x * sin(a) + bend * half_.x * .1 * (1. - c.x * c.x));
  p.x *= way;
  p.xz = mat2(cos(tilt.x), -sin(tilt.x), sin(tilt.x), cos(tilt.x)) * p.xz;
  p.yz = mat2(cos(tilt.y), -sin(tilt.y), sin(tilt.y), cos(tilt.y)) * p.yz;
  p.z += lift * half_.x * .22;
  return p;
}
void main(){
  st = uv;
  vec2 q = mix(uv, (uv - .5) * 1.14 + .5, shadow);
  vec3 p = sheet(q);
  normal = normalize(cross(sheet(q + vec2(.004, 0)) - sheet(q - vec2(.004, 0)), sheet(q + vec2(0, .004)) - sheet(q - vec2(0, .004))));
  at = p;
  float far = max(half_.x, half_.y) * 6.;
  if (shadow > .5) p = vec3(p.xy + vec2(14., -26.) * (1. + p.z / 90.), 0.);
  gl_Position = vec4((p.x + slide) / res.x * 2., p.y / res.y * 2., shadow * .5 - p.z / far * .4, 1. - p.z / far);
}`;

const FRAGMENT = `precision highp float;
uniform sampler2D front, back;
uniform vec2 half_, margin, lamp;
uniform float shadow;
varying vec2 st; varying vec3 at, normal;
float hash(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f *= f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y); }
void main(){
  if (shadow > .5) {
    vec2 q = (st - .5) * 1.14 + .5;
    vec2 e = min(q, 1. - q);
    float a = smoothstep(-.07, .05, min(e.x, e.y)) * .6;
    gl_FragColor = vec4(0., 0., 0., a);
    return;
  }
  vec3 n = normalize(normal);
  bool behind = n.z < 0.;
  if (behind) n = -n;
  vec2 px = st * half_ * 2.;
  float h = noise(px / 2.1) * .6 + noise(px / 5.3) * .4;
  vec2 slope = vec2(noise((px + vec2(1.5, 0)) / 2.1) * .6 + noise((px + vec2(1.5, 0)) / 5.3) * .4 - h,
                    noise((px + vec2(0, 1.5)) / 2.1) * .6 + noise((px + vec2(0, 1.5)) / 5.3) * .4 - h);
  vec2 inside = (st - margin) / (1. - 2. * margin);
  bool drawing = !behind && inside.x >= 0. && inside.x <= 1. && inside.y >= 0. && inside.y <= 1.;
  // The tooth is felt on bare paper and only hinted at over the drawing.
  float rough = drawing ? .12 : .34;
  n = normalize(n - vec3(slope * rough, 0.));
  vec3 paper = vec3(.925, .905, .855);
  vec3 color = paper;
  if (behind) {
    color = texture2D(back, vec2(1. - st.x, st.y)).rgb;
  } else {
    if (drawing) color = texture2D(front, inside).rgb;
  }
  float reach = max(half_.x, half_.y);
  vec3 toLamp = vec3(lamp - at.xy, reach * 1.25 - at.z);
  float lit = max(dot(n, normalize(toLamp)), 0.);
  float fall = 1. - smoothstep(reach * .4, reach * 2.8, length(lamp - at.xy)) * .42;
  color *= min((.42 + .68 * lit) * fall, 1.06);
  color += vec3(.05, .047, .04) * pow(lit, 14.) * smoothstep(.55, .9, h) * rough;
  gl_FragColor = vec4(color, 1.);
}`;

/** The back of the sheet, lettered the way a drawing is noted by hand. */
function lettering(art: Artwork, aspect: number) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = Math.round(1024 / aspect);
  const c = canvas.getContext('2d') as CanvasRenderingContext2D;
  const family = getComputedStyle(document.documentElement).getPropertyValue('--font-hand') || 'cursive';
  c.fillStyle = '#e6e0d3';
  c.fillRect(0, 0, canvas.width, canvas.height);
  c.fillStyle = '#2a2723';
  c.font = `600 128px ${family}`;
  c.fillText(art.title, 92, 230, 840);
  c.font = `500 58px ${family}`;
  c.fillText(art.meta, 96, 330, 840);
  if (art.note) {
    let line = '';
    let y = 500;
    for (const word of art.note.split(' ')) {
      if (c.measureText(`${line} ${word}`).width > 830 && line) {
        c.fillText(line, 96, y);
        y += 82;
        line = word;
      } else line = line ? `${line} ${word}` : word;
    }
    c.fillText(line, 96, y);
  }
  c.fillStyle = '#a4282e';
  c.fillText('rakka.', canvas.width - 260, canvas.height - 100);
  return canvas;
}

export interface SheetState {
  turn: number;
  tiltX: number;
  tiltY: number;
  lampX: number;
  lampY: number;
  lift: number;
  slide: number;
  /** 1 folds toward the left, -1 toward the right. */
  way: number;
}

export function createSheetRenderer(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', { antialias: true, premultipliedAlpha: false });
  if (!gl) return null;
  const program = gl.createProgram() as WebGLProgram;
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type) as WebGLShader;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  const N = 48;
  const points: number[] = [];
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++)
      for (const [i, j] of [[0, 0], [1, 0], [0, 1], [0, 1], [1, 0], [1, 1]]) points.push((x + i) / N, (y + j) / N);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points), gl.STATIC_DRAW);
  const uv = gl.getAttribLocation(program, 'uv');
  gl.enableVertexAttribArray(uv);
  gl.vertexAttribPointer(uv, 2, gl.FLOAT, false, 0, 0);
  const u = (name: string) => gl.getUniformLocation(program, name);
  gl.uniform1i(u('front'), 0);
  gl.uniform1i(u('back'), 1);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);

  const textures = [gl.createTexture(), gl.createTexture()];
  const upload = (unit: number, source: TexImageSource) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, textures[unit]);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    for (const key of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, key, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  };

  /** Sheet half size in CSS pixels, fitted so the whole sheet sits on the table. */
  const half = { x: 1, y: 1 };
  let border = 0;
  let art: Artwork | null = null;

  const fit = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    if (!art) return;
    const height = Math.min(h * 0.82, (w * 0.82 * art.height) / art.width);
    border = height * 0.035;
    half.y = height / 2;
    half.x = ((height - border * 2) * (art.width / art.height) + border * 2) / 2;
  };

  return {
    half,
    fit,
    set(next: Artwork, image: HTMLImageElement) {
      art = next;
      fit();
      upload(0, image);
      upload(1, lettering(next, half.x / half.y));
    },
    draw(s: SheetState) {
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform2f(u('res'), canvas.clientWidth, canvas.clientHeight);
      gl.uniform2f(u('half_'), half.x, half.y);
      gl.uniform2f(u('margin'), border / (half.x * 2), border / (half.y * 2));
      gl.uniform2f(u('tilt'), s.tiltX, s.tiltY);
      gl.uniform2f(u('lamp'), s.lampX, s.lampY);
      gl.uniform1f(u('turn'), s.turn);
      gl.uniform1f(u('way'), s.way);
      gl.uniform1f(u('lift'), s.lift);
      gl.uniform1f(u('slide'), s.slide);
      gl.disable(gl.DEPTH_TEST);
      gl.uniform1f(u('shadow'), 1);
      gl.drawArrays(gl.TRIANGLES, 0, points.length / 2);
      gl.enable(gl.DEPTH_TEST);
      gl.uniform1f(u('shadow'), 0);
      gl.drawArrays(gl.TRIANGLES, 0, points.length / 2);
    },
    destroy() {
      textures.forEach((t) => gl.deleteTexture(t));
      gl.deleteProgram(program);
    },
  };
}
