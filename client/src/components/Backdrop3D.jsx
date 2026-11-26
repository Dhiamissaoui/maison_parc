import { useEffect, useRef } from 'react';
import { useMediaQuery } from '../hooks/useMediaQuery.js';

const PHI = (1 + Math.sqrt(5)) / 2;

const VERTICES = [
  [-1, PHI, 0],
  [1, PHI, 0],
  [-1, -PHI, 0],
  [1, -PHI, 0],
  [0, -1, PHI],
  [0, 1, PHI],
  [0, -1, -PHI],
  [0, 1, -PHI],
  [PHI, 0, -1],
  [PHI, 0, 1],
  [-PHI, 0, -1],
  [-PHI, 0, 1],
].map(([x, y, z]) => {
  const length = Math.hypot(x, y, z);
  return [x / length, y / length, z / length];
});

const EDGES = [];
for (let a = 0; a < VERTICES.length; a += 1) {
  for (let b = a + 1; b < VERTICES.length; b += 1) {
    const [x1, y1, z1] = VERTICES[a];
    const [x2, y2, z2] = VERTICES[b];
    if (Math.hypot(x1 - x2, y1 - y2, z1 - z2) < 1.15) EDGES.push([a, b]);
  }
}

const PARTICLES = Array.from({ length: 70 }, () => {
  const radius = 1.35 + Math.random() * 0.9;
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos(2 * Math.random() - 1);
  return [
    radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi) * 0.72,
    radius * Math.sin(phi) * Math.sin(theta),
    Math.random(),
  ];
});

const PALETTES = {
  light: { line: [124, 96, 45], dot: [71, 89, 76] },
  dark: { line: [229, 200, 141], dot: [185, 205, 187] },
};

function rgba([r, g, b], alpha) {
  return `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
}

function rotate([x, y, z], yaw, pitch) {
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const x1 = x * cosY - z * sinY;
  const z1 = x * sinY + z * cosY;
  const cosX = Math.cos(pitch);
  const sinX = Math.sin(pitch);
  const y1 = y * cosX - z1 * sinX;
  const z2 = y * sinX + z1 * cosX;
  return [x1, y1, z2];
}

export default function Backdrop3D({ theme = 'light' }) {
  const canvasRef = useRef(null);
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const context = canvas.getContext('2d');
    if (!context) return undefined;

    const palette = PALETTES[theme] ?? PALETTES.light;
    let width = 0;
    let height = 0;
    let frame = 0;

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const draw = (time, staticFrame = false) => {
      context.clearRect(0, 0, width, height);

      const compact = width < 720;
      const radius = Math.min(width, height) * (compact ? 0.34 : 0.26);
      const centerX = width * (compact ? 0.86 : 0.82);
      const centerY = height * (compact ? 0.14 : 0.23);

      const yaw = staticFrame ? 0.55 : time * 0.00012;
      const pitch = staticFrame ? 0.32 : 0.3 + Math.sin(time * 0.00006) * 0.14;
      const focal = 2.8;

      const project = ([x, y, z]) => {
        const factor = focal / (focal - z);
        return {
          x: centerX + x * radius * factor,
          y: centerY + y * radius * factor,
          z,
          scale: factor,
        };
      };

      const points = VERTICES.map((vertex) => project(rotate(vertex, yaw, pitch)));

      context.lineWidth = 1;
      for (const [a, b] of EDGES) {
        const start = points[a];
        const end = points[b];
        const depth = (start.z + end.z + 2) / 4;
        context.strokeStyle = rgba(palette.line, 0.035 + depth * 0.12);
        context.beginPath();
        context.moveTo(start.x, start.y);
        context.lineTo(end.x, end.y);
        context.stroke();
      }

      for (const point of points) {
        const depth = (point.z + 1) / 2;
        context.fillStyle = rgba(palette.line, 0.2 + depth * 0.45);
        context.beginPath();
        context.arc(point.x, point.y, 1.1 + depth * 1.4, 0, Math.PI * 2);
        context.fill();
      }

      for (const [x, y, z, seed] of PARTICLES) {
        const rotated = rotate([x, y, z], yaw * 0.7, pitch);
        const factor = focal / (focal - rotated[2]);
        const px = centerX + rotated[0] * radius * factor;
        const py = centerY + rotated[1] * radius * factor;
        const depth = Math.min(1, Math.max(0, (rotated[2] + 1.4) / 2.8));
        const size = 0.7 + seed * 1.2 + depth * 0.8;
        context.fillStyle = rgba(palette.dot, 0.05 + depth * 0.22);
        context.beginPath();
        context.arc(px, py, size, 0, Math.PI * 2);
        context.fill();
      }
    };

    const start = performance.now();
    const loop = (now) => {
      draw(now - start);
      frame = window.requestAnimationFrame(loop);
    };

    resize();
    if (reducedMotion) draw(0, true);
    else frame = window.requestAnimationFrame(loop);

    const handleResize = () => {
      resize();
      if (reducedMotion) draw(0, true);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.cancelAnimationFrame(frame);
    };
  }, [theme, reducedMotion]);

  return (
    <div className="backdrop-3d" aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  );
}
