import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

function canUseWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    return Boolean(gl);
  } catch {
    return false;
  }
}

/**
 * Interactive 3D Neural Network Canvas powered by Three.js with
 * automatic fallback to a lightweight 2D HTML5 Canvas for low-GPU
 * or WebGL-restricted environments. Respects prefers-reduced-motion.
 */
export const NeuralCanvas: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvas2dRef = useRef<HTMLCanvasElement>(null);
  const [useFallback2D, setUseFallback2D] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isLowConcurrency =
      typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 2;

    if (!canUseWebGL() || isLowConcurrency) {
      setUseFallback2D(true);
      return;
    }

    const container = containerRef.current;
    if (!container) return;

    let animationId = 0;
    let renderer: THREE.WebGLRenderer | null = null;

    try {
      const width = container.clientWidth || window.innerWidth;
      const height = container.clientHeight || window.innerHeight;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(58, width / height, 0.1, 100);
      camera.position.z = 22;

      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'low-power',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
      renderer.setSize(width, height);
      renderer.setClearColor(0x000000, 0);
      container.innerHTML = '';
      container.appendChild(renderer.domElement);

      const group = new THREE.Group();
      scene.add(group);

      const nodeCount = width < 768 ? 42 : 76;
      const bounds = { x: width < 768 ? 18 : 28, y: 15, z: 12 };

      interface NodeMeta {
        baseX: number;
        baseY: number;
        baseZ: number;
        speedX: number;
        speedY: number;
        phase: number;
      }

      const nodes: NodeMeta[] = [];
      const positions = new Float32Array(nodeCount * 3);
      const colors = new Float32Array(nodeCount * 3);

      const cyanColor = new THREE.Color('#48D6E8');
      const violetColor = new THREE.Color('#8B7CFF');
      const limeColor = new THREE.Color('#B7F36B');

      for (let i = 0; i < nodeCount; i++) {
        const x = (Math.random() - 0.5) * bounds.x;
        const y = (Math.random() - 0.5) * bounds.y;
        const z = (Math.random() - 0.5) * bounds.z;

        nodes.push({
          baseX: x,
          baseY: y,
          baseZ: z,
          speedX: (Math.random() - 0.5) * 0.35,
          speedY: (Math.random() - 0.5) * 0.35,
          phase: Math.random() * Math.PI * 2,
        });

        positions[i * 3] = x;
        positions[i * 3 + 1] = y;
        positions[i * 3 + 2] = z;

        const pick = i % 9 === 0 ? limeColor : i % 2 === 0 ? cyanColor : violetColor;
        colors[i * 3] = pick.r;
        colors[i * 3 + 1] = pick.g;
        colors[i * 3 + 2] = pick.b;
      }

      const pointsGeo = new THREE.BufferGeometry();
      pointsGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      pointsGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

      const pointsMat = new THREE.PointsMaterial({
        size: width < 768 ? 0.42 : 0.38,
        vertexColors: true,
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });

      const pointsMesh = new THREE.Points(pointsGeo, pointsMat);
      group.add(pointsMesh);

      // Subtle glowing halo nodes (larger soft dots)
      const haloGeo = new THREE.BufferGeometry();
      haloGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      haloGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      const haloMat = new THREE.PointsMaterial({
        size: width < 768 ? 1.05 : 1.15,
        vertexColors: true,
        transparent: true,
        opacity: 0.14,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      group.add(new THREE.Points(haloGeo, haloMat));

      // Connection lines buffer
      const maxConnections = nodeCount * 6;
      const linePositions = new Float32Array(maxConnections * 2 * 3);
      const lineColors = new Float32Array(maxConnections * 2 * 3);
      const lineGeo = new THREE.BufferGeometry();
      lineGeo.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
      lineGeo.setAttribute('color', new THREE.BufferAttribute(lineColors, 3));

      const lineMat = new THREE.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0.36,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const linesMesh = new THREE.LineSegments(lineGeo, lineMat);
      group.add(linesMesh);

      const connectionThreshold = width < 768 ? 5.6 : 6.1;

      const updateGraph = (elapsed: number) => {
        const posAttr = pointsGeo.getAttribute('position') as THREE.BufferAttribute;
        for (let i = 0; i < nodeCount; i++) {
          const n = nodes[i];
          const px = n.baseX + Math.sin(elapsed * 0.4 + n.phase) * 0.85;
          const py = n.baseY + Math.cos(elapsed * 0.35 + n.phase) * 0.65;
          const pz = n.baseZ + Math.sin(elapsed * 0.25 + n.phase * 1.3) * 0.7;
          posAttr.setXYZ(i, px, py, pz);
        }
        posAttr.needsUpdate = true;
        haloGeo.getAttribute('position').needsUpdate = true;

        let lineIdx = 0;
        const lp = lineGeo.getAttribute('position') as THREE.BufferAttribute;
        const lc = lineGeo.getAttribute('color') as THREE.BufferAttribute;

        for (let i = 0; i < nodeCount; i++) {
          const ax = posAttr.getX(i);
          const ay = posAttr.getY(i);
          const az = posAttr.getZ(i);

          for (let j = i + 1; j < nodeCount; j++) {
            if (lineIdx >= maxConnections) break;
            const bx = posAttr.getX(j);
            const by = posAttr.getY(j);
            const bz = posAttr.getZ(j);

            const dx = ax - bx;
            const dy = ay - by;
            const dz = az - bz;
            const distSq = dx * dx + dy * dy + dz * dz;

            if (distSq < connectionThreshold * connectionThreshold) {
              const dist = Math.sqrt(distSq);
              const strength = 1 - dist / connectionThreshold;

              const vStart = lineIdx * 2;
              lp.setXYZ(vStart, ax, ay, az);
              lp.setXYZ(vStart + 1, bx, by, bz);

              const c1 = i % 2 === 0 ? cyanColor : violetColor;
              const c2 = j % 2 === 0 ? cyanColor : violetColor;
              lc.setXYZ(vStart, c1.r * strength, c1.g * strength, c1.b * strength);
              lc.setXYZ(vStart + 1, c2.r * strength, c2.g * strength, c2.b * strength);
              lineIdx++;
            }
          }
        }

        lineGeo.setDrawRange(0, lineIdx * 2);
        lp.needsUpdate = true;
        lc.needsUpdate = true;
      };

      let targetRotX = 0;
      let targetRotY = 0;

      const handleMouseMove = (e: MouseEvent) => {
        const rect = container.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        targetRotY = nx * 0.28;
        targetRotX = ny * 0.2;
      };

      const handleResize = () => {
        if (!container || !renderer) return;
        const w = container.clientWidth || window.innerWidth;
        const h = container.clientHeight || window.innerHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };

      window.addEventListener('mousemove', handleMouseMove, { passive: true });
      window.addEventListener('resize', handleResize);

      updateGraph(0);
      renderer.render(scene, camera);

      if (!prefersReduced) {
        const clock = new THREE.Clock();
        const animate = () => {
          animationId = window.requestAnimationFrame(animate);
          const elapsed = clock.getElapsedTime();
          updateGraph(elapsed);
          group.rotation.y += (targetRotY + elapsed * 0.025 - group.rotation.y) * 0.04;
          group.rotation.x += (targetRotX - group.rotation.x) * 0.04;
          renderer?.render(scene, camera);
        };
        animate();
      }

      return () => {
        window.cancelAnimationFrame(animationId);
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('resize', handleResize);
        pointsGeo.dispose();
        pointsMat.dispose();
        haloGeo.dispose();
        haloMat.dispose();
        lineGeo.dispose();
        lineMat.dispose();
        renderer?.dispose();
        if (renderer?.domElement && renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      };
    } catch {
      setUseFallback2D(true);
    }
  }, []);

  // Lightweight 2D Canvas Fallback
  useEffect(() => {
    if (!useFallback2D) return;
    const canvas = canvas2dRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;

    const resize = () => {
      canvas.width = canvas.offsetWidth || window.innerWidth;
      canvas.height = canvas.offsetHeight || window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const count = 42;
    const particles = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      color: i % 2 === 0 ? '#48D6E8' : '#8B7CFF',
    }));

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = 0; i < count; i++) {
        const a = particles[i];
        if (!prefersReduced) {
          a.x += a.vx;
          a.y += a.vy;
          if (a.x < 0 || a.x > canvas.width) a.vx *= -1;
          if (a.y < 0 || a.y > canvas.height) a.vy *= -1;
        }
        for (let j = i + 1; j < count; j++) {
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 145) {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(72, 214, 232, ${(1 - dist / 145) * 0.24})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }

      for (const p of particles) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.2, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
      }

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    draw();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [useFallback2D]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden opacity-85"
    >
      {useFallback2D ? (
        <canvas ref={canvas2dRef} className="h-full w-full" />
      ) : (
        <div ref={containerRef} className="h-full w-full" />
      )}
      {/* Subtle radial vignette for foreground legibility */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_40%,rgba(8,13,27,0.1)_0%,rgba(8,13,27,0.72)_68%,#080D1B_100%)]" />
    </div>
  );
};
