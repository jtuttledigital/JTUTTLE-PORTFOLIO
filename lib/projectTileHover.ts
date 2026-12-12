// The selected prototype settings: Spectrum dots, 55% spread, full flow, 1400ms fade.
export const PROJECT_TILE_HOVER = Object.freeze({ spread: 0.55, flow: 1, fadeMs: 1400, spacing: 12 });

type Particle = { x: number; y: number; dx: number; dy: number; vx: number; vy: number; energy: number; seed: number };
type Sample = { x: number; y: number; vx: number; vy: number; time: number };
type PreparedSample = Sample & { cosine: number; sine: number; stretch: number; decay: number };
type Renderer = {
  canvas: HTMLCanvasElement;
  mode: "webgl" | "canvas-2d";
  resize: (width: number, height: number, dpr: number) => void;
  draw: (vertices: Float32Array) => void;
  dispose: () => void;
};

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
function smooth(a: number, b: number, value: number) {
  const t = clamp((value - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}

function webglRenderer(canvas: HTMLCanvasElement): Renderer | null {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: false, powerPreference: "low-power" });
  if (!gl) return null;
  const shaders: WebGLShader[] = [];
  let program: WebGLProgram | null = null;
  let buffer: WebGLBuffer | null = null;
  const dispose = () => {
    shaders.forEach(shader => gl.deleteShader(shader));
    gl.deleteBuffer(buffer);
    gl.deleteProgram(program);
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  };

  try {
    const compile = (source: string, type: number) => {
      const shader = gl.createShader(type);
      if (!shader) throw new Error("Shader unavailable");
      shaders.push(shader);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error("Shader compilation failed");
      return shader;
    };
    const vertex = compile(`
      attribute vec2 a_position;
      attribute float a_radius;
      attribute float a_alpha;
      attribute vec3 a_color;
      uniform vec2 u_resolution;
      uniform float u_dpr;
      varying vec4 v_color;
      void main() {
        vec2 clip = a_position / u_resolution * 2.0 - 1.0;
        gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
        gl_PointSize = a_radius * 6.0 * u_dpr;
        v_color = vec4(a_color, a_alpha);
      }`, gl.VERTEX_SHADER);
    const fragment = compile(`
      precision mediump float;
      varying vec4 v_color;
      void main() {
        float distanceToCenter = length(gl_PointCoord - 0.5);
        float core = 1.0 - smoothstep(0.135, 0.19, distanceToCenter);
        float halo = (1.0 - smoothstep(0.16, 0.5, distanceToCenter)) * 0.07;
        float alpha = v_color.a * max(core, halo);
        if (alpha < 0.003) discard;
        gl_FragColor = vec4(v_color.rgb, alpha);
      }`, gl.FRAGMENT_SHADER);
    program = gl.createProgram();
    buffer = gl.createBuffer();
    if (!program || !buffer) throw new Error("Renderer unavailable");
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error("Shader link failed");
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    const attributes: [string, number, number][] = [["a_position", 2, 0], ["a_radius", 1, 2], ["a_alpha", 1, 3], ["a_color", 3, 4]];
    for (const [name, size, offset] of attributes) {
      const location = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location, size, gl.FLOAT, false, 32, offset * 4);
    }
    const resolution = gl.getUniformLocation(program, "u_resolution");
    const ratio = gl.getUniformLocation(program, "u_dpr");
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);
    return {
      canvas, mode: "webgl",
      resize(width, height, dpr) {
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.useProgram(program);
        gl.uniform2f(resolution, width, height);
        gl.uniform1f(ratio, dpr);
      },
      draw(vertices) {
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.useProgram(program);
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.DYNAMIC_DRAW);
        gl.drawArrays(gl.POINTS, 0, vertices.length / 8);
      },
      dispose,
    };
  } catch {
    dispose();
    return null;
  }
}

function canvasRenderer(canvas: HTMLCanvasElement): Renderer | null {
  const context = canvas.getContext("2d", { alpha: true });
  if (!context) return null;
  let width = 0, height = 0, ratio = 1;
  return {
    canvas, mode: "canvas-2d",
    resize(w, h, dpr) {
      width = w; height = h; ratio = dpr;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
    },
    draw(vertices) {
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.clearRect(0, 0, width, height);
      for (let i = 0; i < vertices.length; i += 8) {
        const alpha = vertices[i + 3];
        if (alpha < 0.006) continue;
        const x = vertices[i], y = vertices[i + 1], radius = vertices[i + 2];
        const color = `${Math.round(vertices[i + 4] * 255)},${Math.round(vertices[i + 5] * 255)},${Math.round(vertices[i + 6] * 255)}`;
        context.fillStyle = `rgba(${color},${alpha * 0.07})`;
        context.beginPath(); context.arc(x, y, radius * 3, 0, Math.PI * 2); context.fill();
        context.fillStyle = `rgba(${color},${alpha})`;
        context.beginPath(); context.arc(x, y, radius, 0, Math.PI * 2); context.fill();
      }
    },
    dispose() { canvas.width = canvas.height = 1; },
  };
}

// Each tile allocates a surface on interaction and releases it when the wake settles.
// Pointer and focus listeners never intercept a project link's click or touch behavior.
export function attachProjectTileHover(card: HTMLAnchorElement, container: HTMLSpanElement) {
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let renderer: Renderer | null = null;
  let particles: Particle[] = [], vertices = new Float32Array(0);
  let width = 0, height = 0, dpr = 1, frame = 0, lastFrame = 0, lastInput = 0;
  let hovering = false, focused = false, visible = true, destroyed = false;
  let lastClient: { x: number; y: number } | null = null;
  const pointer = { x: 0, y: 0, vx: 0, vy: 0, ready: false };
  const trail: Sample[] = [];
  const settings = PROJECT_TILE_HOVER;

  function release() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    if (renderer) {
      renderer.canvas.removeEventListener("webglcontextlost", contextLost);
      renderer.dispose();
      renderer.canvas.remove();
    }
    renderer = null; particles = []; vertices = new Float32Array(0); trail.length = 0;
    container.dataset.active = "false";
  }

  function resetSize() {
    width = card.clientWidth; height = card.clientHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    particles = [];
    for (let y = 6; y < height; y += settings.spacing) for (let x = 6; x < width; x += settings.spacing) {
      const seed = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
      particles.push({ x, y, dx: 0, dy: 0, vx: 0, vy: 0, energy: 0, seed: seed - Math.floor(seed) });
    }
    vertices = new Float32Array(particles.length * 8);
    trail.length = 0;
    pointer.ready = false;
    renderer?.resize(width, height, dpr);
  }

  function ensureRenderer(forceCanvas = false) {
    if (renderer) return true;
    let canvas = document.createElement("canvas");
    if (!forceCanvas) renderer = webglRenderer(canvas);
    if (!renderer) { canvas = document.createElement("canvas"); renderer = canvasRenderer(canvas); }
    if (!renderer) return false;
    container.appendChild(renderer.canvas);
    container.dataset.renderer = renderer.mode;
    renderer.canvas.addEventListener("webglcontextlost", contextLost);
    resetSize();
    return true;
  }

  function contextLost(event: Event) {
    event.preventDefault();
    release();
    if (!destroyed && visible && (hovering || focused) && ensureRenderer(true)) {
      restorePointer();
      if (motion.matches || focused && !hovering) render(performance.now(), 16);
      else wake();
    }
  }

  function addPoint(x: number, y: number, now: number) {
    if (pointer.ready) {
      const dt = clamp(now - lastInput, 5, 80);
      pointer.vx = clamp((x - pointer.x) / dt * 16, -36, 36);
      pointer.vy = clamp((y - pointer.y) / dt * 16, -36, 36);
    } else { pointer.vx = pointer.vy = 0; }
    pointer.x = x; pointer.y = y; pointer.ready = true; lastInput = now;
    const previous = trail[trail.length - 1];
    const distance = previous ? Math.hypot(x - previous.x, y - previous.y) : 0;
    if (!previous || distance > 5 || now - previous.time > 35) {
      const steps = previous ? Math.min(7, Math.max(1, Math.ceil(distance / 15))) : 1;
      const old = previous || { x, y };
      for (let i = 1; i <= steps; i++) trail.push({ x: old.x + (x - old.x) * i / steps, y: old.y + (y - old.y) * i / steps, vx: pointer.vx, vy: pointer.vy, time: now });
      if (trail.length > 32) trail.splice(0, trail.length - 32);
    }
  }

  function restorePointer() {
    if (!hovering || !lastClient) return;
    const rect = card.getBoundingClientRect();
    addPoint(lastClient.x - rect.left, lastClient.y - rect.top, performance.now());
  }

  function render(now: number, dt: number) {
    if (!renderer) return 0;
    const step = Math.min(dt / 16.667, 2.4);
    const still = motion.matches || focused && !hovering;
    while (trail.length && now - trail[0].time > settings.fadeMs * 1.3) trail.shift();
    const reach = Math.sqrt(width * height * settings.spread / Math.PI) / 0.86;
    const samples: PreparedSample[] = [];
    const prepare = (sample: Sample, age: number) => {
      const speed = Math.hypot(sample.vx, sample.vy);
      const angle = speed > 0.3 ? Math.atan2(sample.vy, sample.vx) : 0;
      samples.push({ ...sample, cosine: Math.cos(angle), sine: Math.sin(angle), stretch: 1 + Math.min(speed / 65, 0.35), decay: Math.exp(-age / (settings.fadeMs * 0.4)) });
    };
    if (!still) {
      for (let i = 0; i < trail.length; i += 2) prepare(trail[i], now - trail[i].time);
      if (hovering && pointer.ready) prepare({ ...pointer, time: now }, 0);
    }
    let energy = 0;
    for (let index = 0; index < particles.length; index++) {
      const p = particles[index];
      let influence = 0, fx = 0, fy = 0;
      if (still && (hovering || focused)) {
        const x = hovering && pointer.ready ? pointer.x : width * 0.5;
        const y = hovering && pointer.ready ? pointer.y : height * 0.5;
        influence = (1 - smooth(reach * 0.15, reach, Math.hypot(p.x - x, p.y - y))) * 0.45;
      } else {
        const wave = Math.sin(p.x * 0.028 + Math.sin(p.y * 0.021 + now * 0.0008)) * 0.07;
        for (const sample of samples) {
          const dx = p.x - sample.x, dy = p.y - sample.y;
          const along = (dx * sample.cosine + dy * sample.sine) / sample.stretch;
          const across = -dx * sample.sine + dy * sample.cosine;
          const power = (1 - smooth(reach * 0.09, reach * (0.86 + wave), Math.hypot(along, across))) * sample.decay;
          if (power > influence) {
            influence = power;
            const inv = 1 / Math.max(Math.hypot(dx, dy), 12);
            fx = (dx * inv * 3 - dy * inv * 4 + sample.vx * 0.18) * power;
            fy = (dy * inv * 3 + dx * inv * 4 + sample.vy * 0.18) * power;
          }
        }
      }
      influence *= 0.65 + p.seed * 0.35;
      const blend = 1 - Math.exp(-dt / (influence > p.energy ? 60 : settings.fadeMs * 0.16));
      p.energy = still ? influence : p.energy + (influence - p.energy) * blend;
      const time = now * 0.001;
      const driftX = (Math.sin(p.y * 0.025 + time * 1.3) + Math.cos(p.x * 0.012 - time * 0.7)) * 3.7;
      const driftY = (Math.cos(p.x * 0.02 + time) - Math.sin(p.y * 0.014 - time * 0.6)) * 3.7;
      const targetX = still ? 0 : (fx + driftX * p.energy) * settings.flow;
      const targetY = still ? 0 : (fy + driftY * p.energy) * settings.flow;
      p.vx = (p.vx + (targetX - p.dx) * 0.12 * step) * Math.pow(0.65, step);
      p.vy = (p.vy + (targetY - p.dy) * 0.12 * step) * Math.pow(0.65, step);
      p.dx += p.vx * step; p.dy += p.vy * step;
      if (p.energy < 0.002) p.energy = 0;
      energy = Math.max(energy, p.energy, Math.abs(p.dx) * 0.008, Math.abs(p.dy) * 0.008);
      const hue = p.x * 0.005 + p.y * 0.003 - now * 0.00018 + p.seed * 0.45;
      const base = index * 8;
      vertices[base] = p.x + p.dx; vertices[base + 1] = p.y + p.dy;
      vertices[base + 2] = 0.8 + p.energy * (0.5 + settings.flow * 0.35);
      vertices[base + 3] = Math.min(0.88, p.energy * (0.65 + settings.flow * 0.25));
      vertices[base + 4] = 0.57 + 0.32 * Math.cos(hue);
      vertices[base + 5] = 0.60 + 0.32 * Math.cos(hue + 2.094);
      vertices[base + 6] = 0.67 + 0.29 * Math.cos(hue + 4.189);
    }
    renderer.draw(vertices);
    container.dataset.active = energy > 0.003 ? "true" : "false";
    return energy;
  }

  function tick(now: number) {
    frame = 0;
    if (destroyed || !visible || document.hidden) { release(); return; }
    const energy = render(now, clamp(now - lastFrame, 1, 50));
    lastFrame = now;
    if (motion.matches || focused && !hovering) return;
    if (hovering || trail.length || energy > 0.003) frame = requestAnimationFrame(tick);
    else release();
  }

  function wake() {
    if (!frame && renderer && visible && !document.hidden && !destroyed) {
      lastFrame = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }

  function move(event: PointerEvent) {
    if (event.pointerType === "touch" || !visible || document.hidden) return;
    hovering = true; focused = false;
    lastClient = { x: event.clientX, y: event.clientY };
    if (!ensureRenderer()) return;
    restorePointer();
    if (motion.matches) render(performance.now(), 16);
    else wake();
  }

  function leave() {
    hovering = false; lastClient = null; pointer.ready = false;
    focused = card.matches(":focus-visible");
    if (motion.matches) { if (focused) render(performance.now(), 16); else release(); }
    else wake();
  }

  function focus() {
    if (!card.matches(":focus-visible")) return;
    focused = true;
    if (ensureRenderer()) render(performance.now(), 16);
  }

  function blur() {
    focused = false;
    if (motion.matches && !hovering) release();
    else wake();
  }

  function resized() {
    if (!renderer) return;
    if (width === card.clientWidth && height === card.clientHeight && dpr === Math.min(window.devicePixelRatio || 1, 2)) return;
    resetSize(); restorePointer();
    if (motion.matches || focused && !hovering) render(performance.now(), 16);
    else wake();
  }

  function motionChanged() {
    release();
    if (visible && !document.hidden && (hovering || focused) && ensureRenderer()) {
      restorePointer();
      if (motion.matches || focused && !hovering) render(performance.now(), 16);
      else wake();
    }
  }

  function visibilityChanged() {
    if (document.hidden) { hovering = false; lastClient = null; pointer.ready = false; release(); }
    else if (focused && visible && ensureRenderer()) render(performance.now(), 16);
  }

  const resizeObserver = new ResizeObserver(resized);
  const intersectionObserver = new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    if (!visible) { hovering = false; lastClient = null; pointer.ready = false; release(); }
    else if (focused && ensureRenderer()) render(performance.now(), 16);
  });
  resizeObserver.observe(card); intersectionObserver.observe(card);
  card.addEventListener("pointerenter", move);
  card.addEventListener("pointermove", move);
  card.addEventListener("pointerleave", leave);
  card.addEventListener("pointercancel", leave);
  card.addEventListener("focus", focus);
  card.addEventListener("blur", blur);
  motion.addEventListener("change", motionChanged);
  window.addEventListener("resize", resized);
  document.addEventListener("visibilitychange", visibilityChanged);

  return () => {
    destroyed = true;
    resizeObserver.disconnect(); intersectionObserver.disconnect();
    card.removeEventListener("pointerenter", move);
    card.removeEventListener("pointermove", move);
    card.removeEventListener("pointerleave", leave);
    card.removeEventListener("pointercancel", leave);
    card.removeEventListener("focus", focus);
    card.removeEventListener("blur", blur);
    motion.removeEventListener("change", motionChanged);
    window.removeEventListener("resize", resized);
    document.removeEventListener("visibilitychange", visibilityChanged);
    release();
  };
}
