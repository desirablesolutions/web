import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useScrollStore } from '@/stores/scroll';
import { useTelemetryStore } from '@/stores/telemetry';
import { usePhaneronStore } from '@/stores/phaneron';

export const FullLandingGalaxyBackground: React.FC = () => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [hasError, setHasError] = useState(false);
  const stars = useTelemetryStore((s) => s.stars);
  // NOTE: deliberately NO `useScrollStore` subscription here. The render loop
  // reads scroll position imperatively via `useScrollStore.getState()`; a React
  // subscription would re-render this entire Three.js component on every
  // scroll frame, which was a major source of jank.

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setHasError(true);
      return;
    }

    const conn = (navigator as any).connection;
    const isSlowNetwork = Boolean(
      conn?.saveData || conn?.effectiveType === 'slow-2g' || conn?.effectiveType === '2g',
    );
    const is3gNetwork = conn?.effectiveType === '3g';
    if (isSlowNetwork) {
      setHasError(true);
      return;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        // Multisampling on a full-viewport canvas is disproportionately
        // expensive and buys almost nothing for a soft particle field.
        antialias: false,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setHasError(true);
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(52, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 0, 5.0);

    renderer.setSize(window.innerWidth, window.innerHeight);
    // Cap at 1.0: rendering this scene at 1.75x costs ~3x the fragment work for
    // a diffuse glow that does not benefit from supersampling.
    renderer.setPixelRatio(1);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.35;
    container.appendChild(renderer.domElement);

    const galaxyRoot = new THREE.Group();
    scene.add(galaxyRoot);

    // 1. Procedural Swirling Galaxy Core (scaled for 3G/mobile GPU budgets)
    const particleCount = is3gNetwork || window.innerWidth < 768 ? 1800 : 5500;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    const colorCore = new THREE.Color('#38bdf8');
    const colorMid = new THREE.Color('#818cf8');
    const colorOuter = new THREE.Color('#f59e0b');
    const colorPure = new THREE.Color('#ffffff');

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      const radius = Math.pow(Math.random(), 1.3) * 2.2;
      const spinAngle = radius * 4.2;
      const branchAngle = ((i % 3) * (2 * Math.PI)) / 3;

      const randomX = (Math.pow(Math.random(), 2.0) - 0.5) * 0.45 * (2.2 - radius);
      const randomY = (Math.pow(Math.random(), 2.0) - 0.5) * 0.35 * (2.2 - radius);
      const randomZ = (Math.pow(Math.random(), 2.0) - 0.5) * 0.45 * (2.2 - radius);

      positions[i3] = Math.cos(branchAngle + spinAngle) * radius + randomX;
      positions[i3 + 1] = randomY * 0.7;
      positions[i3 + 2] = Math.sin(branchAngle + spinAngle) * radius + randomZ;

      let mixedColor = colorCore.clone();
      if (radius < 0.4) {
        mixedColor.lerp(colorPure, 0.85);
      } else if (radius < 1.2) {
        mixedColor.lerp(colorMid, (radius - 0.4) / 0.8);
      } else {
        mixedColor.lerp(colorOuter, (radius - 1.2) / 1.0);
      }

      colors[i3] = mixedColor.r;
      colors[i3 + 1] = mixedColor.g;
      colors[i3 + 2] = mixedColor.b;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    // Canvas particle texture
    const canvasSprite = document.createElement('canvas');
    canvasSprite.width = 64;
    canvasSprite.height = 64;
    const ctx = canvasSprite.getContext('2d')!;
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.2, 'rgba(56,189,248,0.9)');
    grad.addColorStop(0.6, 'rgba(129,140,248,0.25)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);

    const particleTexture = new THREE.CanvasTexture(canvasSprite);

    const material = new THREE.PointsMaterial({
      size: 0.045,
      sizeAttenuation: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexColors: true,
      map: particleTexture,
      transparent: true,
      opacity: 0.88,
    });

    const particles = new THREE.Points(geometry, material);
    galaxyRoot.add(particles);

    // 2. Sacred Geometry Orion Rings
    const ringGroup = new THREE.Group();
    galaxyRoot.add(ringGroup);

    const ringMat1 = new THREE.LineBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.45,
    });
    const ringMat2 = new THREE.LineBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.35,
    });

    const ringGeo1 = new THREE.BufferGeometry();
    const ringPoints1: THREE.Vector3[] = [];
    const segments = 120;
    for (let i = 0; i <= segments; i++) {
      const theta = (i / segments) * Math.PI * 2;
      ringPoints1.push(new THREE.Vector3(Math.cos(theta) * 2.1, 0, Math.sin(theta) * 2.1));
    }
    ringGeo1.setFromPoints(ringPoints1);
    const ring1 = new THREE.Line(ringGeo1, ringMat1);
    ring1.rotation.x = Math.PI * 0.28;
    ringGroup.add(ring1);

    const ringGeo2 = new THREE.BufferGeometry();
    const ringPoints2: THREE.Vector3[] = [];
    for (let i = 0; i <= segments; i++) {
      const theta = (i / segments) * Math.PI * 2;
      ringPoints2.push(new THREE.Vector3(Math.cos(theta) * 2.35, Math.sin(theta) * 2.35, 0));
    }
    ringGeo2.setFromPoints(ringPoints2);
    const ring2 = new THREE.Line(ringGeo2, ringMat2);
    ring2.rotation.y = Math.PI * 0.35;
    ringGroup.add(ring2);

    // 3. Donor Stars Beacons
    const donorGroup = new THREE.Group();
    galaxyRoot.add(donorGroup);

    stars.forEach((star) => {
      const starCanvas = document.createElement('canvas');
      starCanvas.width = 32;
      starCanvas.height = 32;
      const sCtx = starCanvas.getContext('2d')!;
      const sGrad = sCtx.createRadialGradient(16, 16, 0, 16, 16, 16);
      sGrad.addColorStop(0, '#ffffff');
      sGrad.addColorStop(0.3, `hsl(${star.hue}, 90%, 65%)`);
      sGrad.addColorStop(1, 'transparent');
      sCtx.fillStyle = sGrad;
      sCtx.fillRect(0, 0, 32, 32);

      const starTex = new THREE.CanvasTexture(starCanvas);
      const spriteMat = new THREE.SpriteMaterial({
        map: starTex,
        blending: THREE.AdditiveBlending,
        transparent: true,
        opacity: 0.95,
      });
      const sprite = new THREE.Sprite(spriteMat);
      sprite.position.set(star.x * 2.4, star.y * 2.4, star.z * 2.4);
      sprite.scale.set(0.18, 0.18, 0.18);
      donorGroup.add(sprite);
    });

    // Interaction & Momentum State
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;
    let isPointerDown = false;
    let previousPointerX = 0;
    let previousPointerY = 0;
    let userRotX = 0;
    let userRotY = 0;
    let velX = 0;
    let velY = 0;

    const onPointerMove = (e: MouseEvent | TouchEvent) => {
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

      mouseX = (clientX / window.innerWidth) * 2 - 1;
      mouseY = -(clientY / window.innerHeight) * 2 + 1;

      targetX = mouseX * 0.45;
      targetY = mouseY * 0.45;

      if (isPointerDown) {
        const deltaX = clientX - previousPointerX;
        const deltaY = clientY - previousPointerY;
        velX = deltaX * 0.003;
        velY = deltaY * 0.003;
        userRotY += velX;
        userRotX += velY;
        previousPointerX = clientX;
        previousPointerY = clientY;
      }

      // Record Phaneron interaction
      usePhaneronStore.getState().recordInteraction(0.015);
    };

    const onPointerDown = (e: MouseEvent | TouchEvent) => {
      isPointerDown = true;
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
      previousPointerX = clientX;
      previousPointerY = clientY;
      usePhaneronStore.getState().recordInteraction(0.08);
    };

    const onPointerUp = () => {
      isPointerDown = false;
    };

    window.addEventListener('mousemove', onPointerMove, { passive: true });
    window.addEventListener('mousedown', onPointerDown, { passive: true });
    window.addEventListener('mouseup', onPointerUp, { passive: true });
    window.addEventListener('touchmove', onPointerMove, { passive: true });
    window.addEventListener('touchstart', onPointerDown, { passive: true });
    window.addEventListener('touchend', onPointerUp, { passive: true });

    let resizeRaf = 0;
    const onResize = () => {
      // Coalesce resize bursts into one frame: setSize reallocates the
      // framebuffer, which is far too expensive to do per resize event.
      cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(() => {
        const w = window.innerWidth;
        const h = window.innerHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      });
    };
    window.addEventListener('resize', onResize);

    // Render Loop
    let animationId: number;
    // `THREE.Clock` is deprecated; a monotonic performance.now() origin gives
    // the same elapsed time without pulling in the legacy helper.
    const startedAt = performance.now();

    const animate = () => {
      // Stop burning GPU while the tab is in the background.
      if (document.hidden) {
        animationId = 0;
        return;
      }
      animationId = requestAnimationFrame(animate);
      const elapsedTime = (performance.now() - startedAt) / 1000;

      // Autonomous rotation
      galaxyRoot.rotation.y = elapsedTime * 0.04 + userRotY;
      galaxyRoot.rotation.x = Math.sin(elapsedTime * 0.03) * 0.12 + userRotX;

      ringGroup.rotation.z = elapsedTime * 0.06;

      // Inertia decay
      if (!isPointerDown) {
        velX *= 0.94;
        velY *= 0.94;
        userRotY += velX;
        userRotX += velY;
      }

      // Parallax scroll reaction: stays perpetually visible behind the UI with smooth bounded parallax
      const { scrollProgress } = useScrollStore.getState();
      galaxyRoot.position.y = (scrollProgress - 0.5) * -0.65;
      galaxyRoot.position.z = Math.sin(scrollProgress * Math.PI) * 0.45;
      galaxyRoot.rotation.z = elapsedTime * 0.03 + scrollProgress * 0.4;

      // Mouse tilt damping
      camera.position.x += (targetX - camera.position.x) * 0.03;
      camera.position.y += (targetY - camera.position.y) * 0.03;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
    };

    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(animationId);
        animationId = 0;
      } else if (!animationId) {
        animate();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    animate();

    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      cancelAnimationFrame(resizeRaf);
      cancelAnimationFrame(animationId);
      window.removeEventListener('mousemove', onPointerMove);
      window.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('mouseup', onPointerUp);
      window.removeEventListener('touchmove', onPointerMove);
      window.removeEventListener('touchstart', onPointerDown);
      window.removeEventListener('touchend', onPointerUp);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      geometry.dispose();
      material.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [stars]);

  if (hasError) return null;

  return (
    <aside
      aria-label="Interactive 3D Galaxy Canvas"
      ref={mountRef}
      className="fixed inset-0 z-1 pointer-events-none overflow-hidden opacity-90 select-none mix-blend-screen"
    />
  );
};

export default FullLandingGalaxyBackground;
