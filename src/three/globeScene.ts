import * as THREE from 'three';
import { GLOBE_HUBS, type GlobeHub } from '../data/aprData';

interface ArcSignal {
  curve: THREE.QuadraticBezierCurve3;
  mesh: THREE.Mesh;
  offset: number;
}

interface HubNode {
  hub: GlobeHub;
  position: THREE.Vector3;
}

function latLonToVector3(latDeg: number, lonDeg: number, radius: number): THREE.Vector3 {
  const phi = THREE.MathUtils.degToRad(90 - latDeg);
  const theta = THREE.MathUtils.degToRad(lonDeg + 180);
  const x = -(radius * Math.sin(phi) * Math.cos(theta));
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return new THREE.Vector3(x, y, z);
}

export function initGlobeScene(prefersMotion: () => boolean): void {
  const canvas = document.getElementById('apr-globe') as HTMLCanvasElement | null;
  const stage = document.querySelector<HTMLElement>('.globe-stage');
  const toggleBtn = document.getElementById('globe-toggle') as HTMLButtonElement | null;
  const focusLabel = document.getElementById('globe-focus');
  const overlayLayer = document.getElementById('globe-labels');

  if (!canvas || !stage) return;

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
  } catch {
    if (focusLabel) {
      focusLabel.textContent = 'India → 27+ Jurisdictions (WebGL unavailable)';
    }
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(0, 0.15, 3.25);

  const globeGroup = new THREE.Group();
  globeGroup.rotation.y = -2.2;
  globeGroup.rotation.x = 0.28;
  scene.add(globeGroup);

  const radius = 1.0;

  // Inner translucent core sphere
  const coreGeo = new THREE.SphereGeometry(radius * 0.985, 40, 32);
  const coreMat = new THREE.MeshBasicMaterial({
    color: 0x0c243b,
    transparent: true,
    opacity: 0.84,
  });
  globeGroup.add(new THREE.Mesh(coreGeo, coreMat));

  // Primary wireframe geodesic mesh
  const wireGeo = new THREE.IcosahedronGeometry(radius, 3);
  const wireEdges = new THREE.EdgesGeometry(wireGeo);
  const wireMat = new THREE.LineBasicMaterial({
    color: 0x4b77a3,
    transparent: true,
    opacity: 0.34,
  });
  globeGroup.add(new THREE.LineSegments(wireEdges, wireMat));

  // Equator and angled orbital rings
  const ringGeo = new THREE.TorusGeometry(radius * 1.18, 0.004, 8, 120);
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xe0b565,
    transparent: true,
    opacity: 0.25,
  });
  const orbitRing = new THREE.Mesh(ringGeo, ringMat);
  orbitRing.rotation.x = Math.PI * 0.44;
  orbitRing.rotation.y = 0.22;
  globeGroup.add(orbitRing);

  const secondRingGeo = new THREE.TorusGeometry(radius * 1.28, 0.003, 8, 120);
  const secondRingMat = new THREE.MeshBasicMaterial({
    color: 0x5eead4,
    transparent: true,
    opacity: 0.16,
  });
  const secondRing = new THREE.Mesh(secondRingGeo, secondRingMat);
  secondRing.rotation.x = Math.PI * 0.62;
  secondRing.rotation.y = -0.36;
  globeGroup.add(secondRing);

  // Subtle ambient starfield particles
  const starCount = 160;
  const starPositions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const r = 1.55 + ((i * 73) % 100) * 0.012;
    const theta = i * 2.39996;
    const phi = Math.acos(1 - (2 * (i + 0.5)) / starCount);
    starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPositions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    starPositions[i * 3 + 2] = r * Math.cos(phi);
  }
  const starsGeo = new THREE.BufferGeometry();
  starsGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  const starsMat = new THREE.PointsMaterial({
    color: 0xc5d8ec,
    size: 0.018,
    transparent: true,
    opacity: 0.55,
  });
  scene.add(new THREE.Points(starsGeo, starsMat));

  // Hub markers & curved 3D arcs from India (Mumbai)
  const hubNodes: HubNode[] = [];
  const signals: ArcSignal[] = [];

  const primaryMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const hubMat = new THREE.MeshBasicMaterial({ color: 0xe0b565 });
  const signalMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const arcMat = new THREE.LineBasicMaterial({
    color: 0xe0b565,
    transparent: true,
    opacity: 0.58,
  });

  const originHub = GLOBE_HUBS[0];
  const originVec = latLonToVector3(originHub.lat, originHub.lon, radius);

  const markerGeoPrimary = new THREE.SphereGeometry(0.028, 12, 12);
  const markerGeoHub = new THREE.SphereGeometry(0.019, 10, 10);
  const signalGeo = new THREE.SphereGeometry(0.013, 8, 8);

  for (const hub of GLOBE_HUBS) {
    const pos = latLonToVector3(hub.lat, hub.lon, radius);
    hubNodes.push({ hub, position: pos });

    const marker = new THREE.Mesh(
      hub.primary ? markerGeoPrimary : markerGeoHub,
      hub.primary ? primaryMat : hubMat
    );
    marker.position.copy(pos);
    globeGroup.add(marker);

    if (!hub.primary) {
      const mid = originVec.clone().add(pos).multiplyScalar(0.5);
      const chord = originVec.distanceTo(pos);
      mid.normalize().multiplyScalar(radius + Math.min(0.42, chord * 0.28));

      const curve = new THREE.QuadraticBezierCurve3(originVec, mid, pos);
      const arcPoints = curve.getPoints(36);
      const arcGeo = new THREE.BufferGeometry().setFromPoints(arcPoints);
      globeGroup.add(new THREE.Line(arcGeo, arcMat));

      const signalMesh = new THREE.Mesh(signalGeo, signalMat);
      globeGroup.add(signalMesh);
      signals.push({
        curve,
        mesh: signalMesh,
        offset: signals.length * 0.14,
      });
    }
  }

  // Create lightweight DOM pill labels projected from 3D world coords
  const labelMap = new Map<string, HTMLSpanElement>();
  if (overlayLayer) {
    for (const node of hubNodes) {
      const span = document.createElement('span');
      span.className = node.hub.primary ? 'globe-pin is-primary' : 'globe-pin';
      span.textContent = node.hub.name;
      overlayLayer.appendChild(span);
      labelMap.set(node.hub.name, span);
    }
  }

  let userPaused = !prefersMotion();
  let offscreenPaused = false;
  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  let velX = 0;
  let velY = 0;
  let rafId = 0;
  let clockT = 0;

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    renderer.setSize(rect.width, rect.height, false);
    camera.aspect = rect.width / rect.height;
    camera.updateProjectionMatrix();
  };

  const tempVec = new THREE.Vector3();

  const updateOverlayAndRender = () => {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    globeGroup.updateMatrixWorld();

    let frontName = 'India → 27+ Jurisdictions';
    let bestZ = -Infinity;
    const placed: Array<{ x: number; y: number }> = [];

    for (const node of hubNodes) {
      tempVec.copy(node.position).applyMatrix4(globeGroup.matrixWorld);
      const worldZ = tempVec.z;
      const visibleFront = worldZ > 0.18;

      if (!node.hub.primary && worldZ > bestZ) {
        bestZ = worldZ;
        frontName = `India ↔ ${node.hub.name}`;
      }

      const pin = labelMap.get(node.hub.name);
      if (!pin) continue;

      tempVec.project(camera);
      const px = (tempVec.x * 0.5 + 0.5) * rect.width;
      const py = (-tempVec.y * 0.5 + 0.5) * rect.height;

      const collides =
        !node.hub.primary &&
        placed.some((p) => Math.abs(px - p.x) < 68 && Math.abs(py - p.y) < 22);

      if ((node.hub.primary && worldZ > -0.05) || (visibleFront && !collides)) {
        pin.style.opacity = '1';
        pin.style.transform = `translate(${px.toFixed(1)}px, ${py.toFixed(1)}px)`;
        placed.push({ x: px, y: py });
      } else {
        pin.style.opacity = '0';
      }
    }

    if (focusLabel && !dragging) {
      focusLabel.textContent = frontName;
    }

    renderer.render(scene, camera);
  };

  const step = () => {
    rafId = 0;
    if (userPaused || offscreenPaused) return;

    if (!dragging) {
      globeGroup.rotation.y += 0.0026 + velX;
      globeGroup.rotation.x = THREE.MathUtils.clamp(
        globeGroup.rotation.x + velY,
        -0.75,
        0.75
      );
      velX *= 0.92;
      velY *= 0.92;
      clockT = (clockT + 0.0045) % 1;

      for (const sig of signals) {
        const t = (clockT + sig.offset) % 1;
        sig.curve.getPoint(t, sig.mesh.position);
      }
    }

    updateOverlayAndRender();
    rafId = requestAnimationFrame(step);
  };

  const start = () => {
    if (!rafId && !userPaused && !offscreenPaused) {
      rafId = requestAnimationFrame(step);
    }
  };

  const stop = () => {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  };

  const syncToggleLabel = () => {
    if (toggleBtn) {
      toggleBtn.textContent = userPaused ? 'Play rotation' : 'Pause rotation';
    }
  };

  // Position initial signal markers
  for (const sig of signals) {
    sig.curve.getPoint(sig.offset % 1, sig.mesh.position);
  }

  resize();
  syncToggleLabel();
  updateOverlayAndRender();
  start();

  const ro = new ResizeObserver(() => {
    resize();
    updateOverlayAndRender();
  });
  ro.observe(canvas);

  toggleBtn?.addEventListener('click', () => {
    userPaused = !userPaused;
    syncToggleLabel();
    if (userPaused) {
      stop();
      updateOverlayAndRender();
    } else {
      start();
    }
  });

  canvas.addEventListener('pointerdown', (e) => {
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    velX = dx * 0.002;
    velY = dy * 0.0015;
    globeGroup.rotation.y += dx * 0.007;
    globeGroup.rotation.x = THREE.MathUtils.clamp(
      globeGroup.rotation.x + dy * 0.005,
      -0.75,
      0.75
    );
    updateOverlayAndRender();
  });

  const endDrag = () => {
    dragging = false;
  };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  // Pause rendering when off-screen
  if ('contentVisibility' in document.documentElement.style) {
    stage.addEventListener('contentvisibilityautostatechange', (e) => {
      const cvEvent = e as Event & { skipped?: boolean };
      offscreenPaused = Boolean(cvEvent.skipped);
      if (offscreenPaused) stop();
      else start();
    });
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        offscreenPaused = !entries[0]?.isIntersecting;
        if (offscreenPaused) stop();
        else start();
      },
      { rootMargin: '150px' }
    );
    io.observe(stage);
  }

  window.addEventListener('pagehide', () => {
    stop();
    ro.disconnect();
    renderer.dispose();
  });
}
