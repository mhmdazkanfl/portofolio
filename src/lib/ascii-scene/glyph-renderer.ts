import type { Grid } from "./scene.ts";

/** Sparse to dense. Brightness picks a glyph from this ramp. */
const RAMP = " .'`,:;-~+=!icvxzunoaeqpdbkhXZ0QOmwB8%&WM@#";
const MAX_DPR = 2;
/** Atlas glyph slots are this many times the on-screen cell, so glyphs stay sharp. */
const ATLAS_SCALE = 3;

const VERTEX_SHADER = `
attribute vec2 p;
varying vec2 uv;
void main() {
  uv = p * 0.5 + 0.5;
  gl_Position = vec4(p, 0.0, 1.0);
}`;

// highp because the per-cell hash takes sin() of large numbers.
const FRAGMENT_SHADER = `
precision highp float;
varying vec2 uv;
uniform sampler2D uT;
uniform sampler2D uA;
uniform vec2 uRes;
uniform vec2 uCell;
uniform vec2 uGrid;
uniform float uRamp;
void main() {
  vec2 px = vec2(uv.x * uRes.x, (1.0 - uv.y) * uRes.y);
  vec2 cell = floor(px / uCell);
  vec2 ic = px / uCell - cell;
  vec3 col = texture2D(uT, (cell + 0.5) / uGrid).rgb;
  float l = dot(col, vec3(0.299, 0.587, 0.114));
  float n = fract(sin(dot(cell, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
  float idx = floor(clamp(pow(l, 0.8) + n * 0.14, 0.0, 0.999) * uRamp);
  float g = texture2D(uA, vec2((idx + 0.06 + ic.x * 0.88) / uRamp, 0.04 + ic.y * 0.92)).a;
  vec3 tint = col / max(max(col.r, max(col.g, col.b)), 0.001);
  gl_FragColor = vec4(tint * g * (0.35 + 1.15 * sqrt(l)), 1.0);
}`;

export type GlyphRenderer = {
  /** Sizes the canvas backing store and rebuilds the glyph atlas for a new grid. */
  resize(grid: Grid, cssWidth: number, cssHeight: number): void;
  /** Draws one frame from RGBA cell colours, `grid.cols * grid.rows * 4` bytes. */
  draw(pixels: Uint8ClampedArray): void;
  destroy(): void;
};

type Gpu = {
  gl: WebGLRenderingContext;
  program: WebGLProgram;
  cellTexture: WebGLTexture;
  atlasTexture: WebGLTexture;
};

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return shader;
}

function texture(gl: WebGLRenderingContext, unit: number, filter: number) {
  const tex = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return tex;
}

function setUp(gl: WebGLRenderingContext): Gpu | null {
  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
  const program = gl.createProgram();
  if (!vertex || !fragment || !program) return null;
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  const atlasTexture = texture(gl, 1, gl.LINEAR);
  const cellTexture = texture(gl, 0, gl.NEAREST);
  if (!atlasTexture || !cellTexture) return null;
  gl.uniform1i(gl.getUniformLocation(program, "uT"), 0);
  gl.uniform1i(gl.getUniformLocation(program, "uA"), 1);
  gl.uniform1f(gl.getUniformLocation(program, "uRamp"), RAMP.length);
  return { gl, program, cellTexture, atlasTexture };
}

function drawAtlas(glyphWidth: number, glyphHeight: number) {
  const atlas = document.createElement("canvas");
  atlas.width = glyphWidth * RAMP.length;
  atlas.height = glyphHeight;
  const context = atlas.getContext("2d");
  if (!context) return atlas;
  context.fillStyle = "#fff";
  context.font = `600 ${Math.round(glyphHeight * 0.86)}px ui-monospace, Menlo, Consolas, monospace`;
  context.textAlign = "center";
  context.textBaseline = "middle";
  for (let slot = 0; slot < RAMP.length; slot++) {
    context.fillText(RAMP[slot]!, slot * glyphWidth + glyphWidth / 2, glyphHeight / 2 + glyphHeight * 0.03);
  }
  return atlas;
}

/** Null when WebGL or the shader is unavailable. */
export function createGlyphRenderer(canvas: HTMLCanvasElement): GlyphRenderer | null {
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false });
  if (!gl) return null;
  let gpu = setUp(gl);
  if (!gpu) return null;

  let size: { grid: Grid; cssWidth: number; cssHeight: number } | null = null;
  let last: Uint8ClampedArray | null = null;
  let view: Uint8Array | null = null;
  const applySize = () => {
    if (!gpu || !size) return;
    const { grid, cssWidth, cssHeight } = size;
    const dpr = Math.min(MAX_DPR, window.devicePixelRatio || 1);
    canvas.width = Math.round(cssWidth * dpr);
    canvas.height = Math.round(cssHeight * dpr);
    const atlas = drawAtlas(
      Math.round(grid.cellWidth * dpr * ATLAS_SCALE),
      Math.round(grid.cellHeight * dpr * ATLAS_SCALE)
    );
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, gpu.atlasTexture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas);
    const { program } = gpu;
    const uniform = (name: string) => gl.getUniformLocation(program, name);
    gl.uniform2f(uniform("uRes"), canvas.width, canvas.height);
    // From the canvas, not the cell constants, so cell edges stay aligned at fractional pixel ratios.
    gl.uniform2f(uniform("uCell"), canvas.width / grid.cols, canvas.height / grid.rows);
    gl.uniform2f(uniform("uGrid"), grid.cols, grid.rows);
    gl.viewport(0, 0, canvas.width, canvas.height);
  };

  const draw = (pixels: Uint8ClampedArray) => {
    last = pixels;
    if (!gpu || !size || gl.isContextLost()) return;
    if (pixels.length !== size.grid.cols * size.grid.rows * 4) return;
    if (view?.buffer !== pixels.buffer) view = new Uint8Array(pixels.buffer, pixels.byteOffset, pixels.length);
    const { cols, rows } = size.grid;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, gpu.cellTexture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, cols, rows, 0, gl.RGBA, gl.UNSIGNED_BYTE, view);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };

  const onLost = (event: Event) => {
    event.preventDefault();
    gpu = null;
  };
  const onRestored = () => {
    gpu = setUp(gl);
    applySize();
    if (last) draw(last);
  };
  canvas.addEventListener("webglcontextlost", onLost);
  canvas.addEventListener("webglcontextrestored", onRestored);

  return {
    resize(grid, cssWidth, cssHeight) {
      size = { grid, cssWidth, cssHeight };
      applySize();
    },
    draw,
    destroy() {
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      gpu = null;
    }
  };
}
