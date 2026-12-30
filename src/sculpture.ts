import { layouts } from "./systems";
import { Vector3, Matrix4 } from "three";

const tau = Math.PI * 2;
const facilityRotation = new Matrix4()
  .makeRotationX(-0.58)
  .multiply(new Matrix4().makeRotationY(-0.62));
// Sample the front and extruded edges of a custom ND monogram.
function lettering() {
  const points: Vector3[] = [];
  function inside(x: number, y: number) {
    if (Math.abs(y) > 1) return false;
    if (x < 0)
      return (
        x >= -1.77 &&
        x <= -0.1 &&
        (x < -1.36 || x > -0.51 || Math.abs(x + 0.935 - y * 0.635) < 0.245)
      );
    const radius = Math.hypot(Math.max(0, x - 0.77), y);
    return x >= 0.1 && radius <= 1 && (x < 0.53 || radius > 0.59);
  }
  for (let a = -88; a <= 88; a++)
    for (let b = -50; b <= 50; b++) {
      const x = a / 50,
        y = b / 50;
      if (!inside(x, y)) continue;
      points.push(new Vector3(x, y, 0.29));
      if (
        !inside(x + 0.02, y) ||
        !inside(x - 0.02, y) ||
        !inside(x, y + 0.02) ||
        !inside(x, y - 0.02)
      )
        for (let z = 0; z < 24; z++)
          points.push(new Vector3(x, y, 0.265 - z * 0.024));
    }
  return points;
}
function shape(n: number, k: number, count: number) {
  const u = k / count,
    t = u * tau,
    r = Math.random(),
    s = Math.random(),
    a = r * tau;
  if (n === 1) {
    const node = (j: number) =>
      new Vector3(
        1.45 * Math.cos(j * 2.4),
        1.25 * Math.sin(j * 1.9),
        Math.cos(j * 0.8),
      );
    const p = node(k % 16);
    return s < 0.38
      ? p.lerp(node(((k % 16) + 1 + (k % 3)) % 16), r)
      : p.add(
          new Vector3(
            Math.cos(a),
            Math.sin(a),
            Math.sin(s * 94),
          ).multiplyScalar(0.09),
        );
  }
  if (n === 2) {
    const y = 2 * u - 1,
      b = Math.sqrt(1 - y * y) * 1.46,
      l = k * 2.39996;
    return new Vector3(b * Math.cos(l), 1.46 * y, b * Math.sin(l));
  }
  if (n === 3) {
    const f = t * 1.5 + 0.5 * Math.cos(a),
      b = 0.35 + 0.32 * Math.sin(2 * t);
    return new Vector3(
      4 * u - 2,
      0.62 * Math.sin(t) + b * Math.cos(f + a),
      b * Math.sin(f + a),
    );
  }
  if (n === 4) {
    const j = k % 12,
      x = ((j % 3) - 1) * 1.18,
      z = (Math.floor(j / 3) - 1.5) * 0.82;
    return new Vector3(
      x + (r - 0.5) * 1.04,
      s < 0.4 ? -0.5 : 0.55 - s,
      z + (s < 0.4 ? s / 0.4 - 0.5 : 0.5) * 0.69,
    ).applyMatrix4(facilityRotation);
  }
  const d = 1.7 * Math.sqrt(u),
    l = d * 4 + ((k % 5) * tau) / 5 + r * 0.75;
  return new Vector3(
    d * Math.cos(l),
    d * 0.75 * Math.sin(l) + s * 0.25 - 0.8 / (1 + d * 6),
    d * Math.sin(l),
  );
}
export function sculpture(canvas: HTMLCanvasElement) {
  if (!window.CanvasRenderingContext2D)
    return {
      setReduced: (_off: boolean) => {},
      inspect: (_n: number) => {},
      go: () => {},
      dispose: () => {},
    };
  const ctx = canvas.getContext("2d")!;
  let reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Cache each cloud so reversing the scroll retraces the same paths.
  const base = lettering();
  const clouds = new Map<number, Vector3[]>([
    [0, base],
    [6, base],
  ]);
  function cloud(n: number) {
    const cached = clouds.get(n);
    if (cached) return cached;
    const points = base.map((_, k) => shape(n, k, base.length));
    clouds.set(n, points);
    return points;
  }
  const dust = Array.from(
    { length: 1250 },
    () =>
      new Vector3(
        Math.random() * 6 - 3,
        Math.random() * 5 - 2.5,
        Math.random() * 3 - 1.5,
      ),
  );
  const matrix = new Matrix4(),
    rotation = new Matrix4(),
    v = new Vector3();
  let position = 0,
    x = 0,
    y = 0,
    rx = 0,
    ry = 0,
    frame = 0,
    scale = 1;
  let selected = -1,
    morph = 0,
    lastTime = 0;
  let layout = layouts[0];
  const graph = base.map((_, k) => {
    const node = k % 4;
    const u = Math.random(),
      a = tau * u,
      h = Math.random() * 2 - 1,
      radius = Math.sqrt(1 - h * h);
    return {
      node,
      u,
      vx: radius * Math.cos(a),
      vy: h,
      vz: radius * Math.sin(a),
    };
  });
  function resize() {
    const ratio = Math.min(devicePixelRatio, 2);
    canvas.width = canvas.clientWidth * ratio;
    canvas.height = canvas.clientHeight * ratio;
    scale = Math.min(canvas.width / 5.25, canvas.height / 4.45);
    render();
  }
  function render() {
    const now = performance.now();
    const goal = selected < 0 ? 0 : 1;
    const step = Math.min(50, now - lastTime) / 850;
    lastTime = now;
    morph = reduced
      ? goal
      : Math.max(0, Math.min(1, morph + (goal ? step : -step)));
    const blend = morph * morph * (3 - 2 * morph);
    const unit = Math.min(canvas.width, canvas.height);
    const angle = tau * blend + (reduced ? 0 : now * 0.00048);
    const cos = Math.cos(angle),
      sin = Math.sin(angle);
    const t = reduced ? 0 : now / 1000;
    rx = reduced ? 0 : rx + (x - rx) * 0.06;
    ry = reduced ? 0 : ry + (y - ry) * 0.06;
    const chapter = reduced ? Math.round(position) : Math.floor(position);
    const local = reduced ? 0 : position - chapter;
    const from = cloud(chapter);
    const target = local ? cloud(chapter + 1) : from;

    matrix
      .makeRotationZ(-0.105)
      .multiply(rotation.makeRotationX(0.24 + ry * 0.19))
      .multiply(
        rotation.makeRotationY(
          -0.39 +
            Math.sin((position * Math.PI) / 2) * 0.24 +
            rx * 0.32 +
            Math.sin(t * 0.63) * 0.07 +
            Math.sin(position * Math.PI) * 0.52,
        ),
      );
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.globalCompositeOperation = "lighter";
    for (let k = -dust.length; k < base.length; k++) {
      if (k < 0) {
        v.copy(dust[-k - 1]);
        v.y += 0.09 * Math.sin(t + k);
      } else if (!local) {
        v.copy(from[k]);
      } else {
        // Stagger particle groups across the interval, independent of playback direction.
        const phase = Math.min(
          1,
          Math.max(0, (local - ((k % 97) / 96) * 0.54) / 0.46),
        );
        const f = phase * phase * (3 - 2 * phase);
        const wave = 4 * f * (1 - f);
        v.lerpVectors(from[k], target[k], f);
        v.addScaledVector(dust[k % dust.length], wave * wave * 0.14);
      }
      const depth = v.z;
      v.applyMatrix4(matrix);
      const zoom = 7 / (7 - v.z),
        size = scale * zoom * (k < 0 ? 0.009 : 0.014);
      const intensity =
        k < 0
          ? 0.14 + (k & 7) * 0.052
          : Math.min(
              1,
              Math.max(
                0.12,
                0.66 + depth * 0.94 - v.y * 0.13 + (k % 7) * 0.035,
              ),
            );
      ctx.fillStyle = k % 130 < 10 ? "#efffd0" : "#b1ff42";
      ctx.globalAlpha = intensity;
      let px = canvas.width / 2 + v.x * zoom * scale,
        py = canvas.height / 2 + v.y * zoom * scale;
      if (blend && k >= 0) {
        const g = graph[k],
          active = g.node === selected;
        const parent = layout.parents[g.node];
        const line = k % 5 === 0 && parent >= 0;
        const point = layout.points[g.node];
        const origin = line ? layout.points[parent] : point;
        const radius = line ? unit * 0.003 : unit * 0.053;
        const gx =
          canvas.width * (origin[0] + (point[0] - origin[0]) * g.u) +
          radius * (g.vx * cos + g.vz * sin);
        const gy =
          canvas.height * (origin[1] + (point[1] - origin[1]) * g.u) +
          radius * g.vy;
        px += (gx - px) * blend;
        py += (gy - py) * blend;
        const pulse = line && (g.u - t * 0.45 + 100000) % 1 < 0.09;
        ctx.globalAlpha =
          intensity * (1 - blend) +
          blend * (pulse ? 0.9 : line ? 0.07 : active ? 0.22 : 0.07);
        ctx.fillStyle = active || pulse ? "#baff5b" : "#809b70";
      }
      ctx.fillRect(px, py, size, size);
    }
  }
  // Keep scroll and pointer feedback responsive, but limit idle movement
  // to 30 fps. The AI chapter completely obscures the particle canvas.
  let dirty = true;
  function animate(now: number) {
    frame = 0;
    if (document.hidden || reduced) return;
    const inMotion =
      dirty ||
      Math.abs(x - rx) + Math.abs(y - ry) > 0.01 ||
      morph !== (selected < 0 ? 0 : 1);
    if (
      (inMotion || now - lastTime >= 32) &&
      !document.querySelector("dialog[open]") &&
      (selected >= 0 || morph > 0 || Math.abs(position - 3) > 0.2)
    ) {
      render();
      dirty = false;
    }
    frame = requestAnimationFrame(animate);
  }
  function updateMotion() {
    cancelAnimationFrame(frame);
    frame = 0;
    if (document.hidden) return;
    if (reduced) render();
    else frame = requestAnimationFrame(animate);
  }
  function pointer(e: PointerEvent) {
    x = (e.clientX / innerWidth) * 2 - 1;
    y = (e.clientY / innerHeight) * 2 - 1;
  }
  window.addEventListener("pointermove", pointer);
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();

  document.addEventListener("visibilitychange", updateMotion);
  updateMotion();
  return {
    setReduced(off: boolean) {
      reduced = off;
      updateMotion();
    },
    inspect(n: number, id?: number) {
      if (id !== undefined) layout = layouts[id];
      selected = n;
      if (reduced) render();
    },
    go(n: number) {
      if (n === position) return;
      const sameChapter = Math.round(n) === Math.round(position);
      position = n;
      if (reduced && sameChapter) return;
      dirty = true;
      if (reduced) render();
    },
    dispose() {
      observer.disconnect();

      document.removeEventListener("visibilitychange", updateMotion);
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", pointer);
    },
  };
}
