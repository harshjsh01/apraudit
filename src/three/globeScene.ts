import * as THREE from 'three';
import { GLOBE_HUBS } from '../data/aprData';
import { CONTINENT_OUTLINES } from '../data/worldGeo';

interface ArcSignal {
  curve: THREE.QuadraticBezierCurve3;
  mesh: THREE.Mesh;
  offset: number;
}

function latLonToVector3(latDeg: number, lonDeg: number, radius: number): THREE.Vector3 {
  const phi = THREE.MathUtils.degToRad(90 - latDeg);
  const theta = THREE.MathUtils.degToRad(lonDeg + 180);
  return new THREE.Vector3(
    -(radius * Math.sin(phi) * Math.cos(theta)),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

export function initGlobeScene(prefersMotion: () => boolean): void {
  const canvas = document.getElementById('apr-bg-globe') as HTMLCanvasElement | null;
  const toggleBtn = document.getElementById('globe-toggle') as HTMLButtonElement | null;
  if (!canvas) return;

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
  } catch {
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(0, 0.25, 4.1);

  const globeGroup = new THREE.Group();
  globeGroup.rotation.y = -2.35;
  globeGroup.rotation.x = 0.28;
  scene.add(globeGroup);

  const radius = 1.65;

  // Core sphere
  const coreGeo = new THREE.SphereGeometry(radius * 0.992, 48, 36);
  const coreMat = new THREE.MeshBasicMaterial({
    color: 0x06192c,
    transparent: true,
    opacity: 0.78,
  });
  globeGroup.add(new THREE.Mesh(coreGeo, coreMat));

  // Inner latitude/longitude grid sphere
  const gridGeo = new THREE.SphereGeometry(radius * 0.996, 28, 18);
  const gridEdges = new THREE.EdgesGeometry(gridGeo);
  const gridMat = new THREE.LineBasicMaterial({
    color: 0x245582,
    transparent: true,
    opacity: 0.22,
  });
  globeGroup.add(new THREE.LineSegments(gridEdges, gridMat));

  // Real continental coastlines + faceted triangulation lines + coastline vertex points
  const coastPositions: number[] = [];
  const facetPositions: number[] = [];
  const nodePositions: number[] = [];

  for (const ring of CONTINENT_OUTLINES) {
    const pts = ring.map(([lat, lon]) => latLonToVector3(lat, lon, radius * 1.004));

    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      coastPositions.push(a.x, a.y, a.z, b.x, b.y, b.z);
      nodePositions.push(a.x, a.y, a.z);

      // Connect nearby vertices within the same continent to create the faceted wireframe look
      for (let j = i + 2; j < pts.length - 1; j++) {
        const c = pts[j];
        const dist = a.distanceTo(c);
        if (dist > 0.18 && dist < 0.62 && (i + j) % 3 === 0) {
          facetPositions.push(a.x, a.y, a.z, c.x, c.y, c.z);
        }
      }
    }
  }

  const coastGeo = new THREE.BufferGeometry();
  coastGeo.setAttribute('position', new THREE.Float32BufferAttribute(coastPositions, 3));
  const coastMat = new THREE.LineBasicMaterial({
    color: 0x5cc4ff,
    transparent: true,
    opacity: 0.72,
  });
  globeGroup.add(new THREE.LineSegments(coastGeo, coastMat));

  const facetGeo = new THREE.BufferGeometry();
  facetGeo.setAttribute('position', new THREE.Float32BufferAttribute(facetPositions, 3));
  const facetMat = new THREE.LineBasicMaterial({
    color: 0x4ca6e8,
    transparent: true,
    opacity: 0.26,
  });
  globeGroup.add(new THREE.LineSegments(facetGeo, facetMat));

  const nodesGeo = new THREE.BufferGeometry();
  nodesGeo.setAttribute('position', new THREE.Float32BufferAttribute(nodePositions, 3));
  const nodesMat = new THREE.PointsMaterial({
    color: 0xaee2ff,
    size: 0.024,
    transparent: true,
    opacity: 0.72,
  });
  globeGroup.add(new THREE.Points(nodesGeo, nodesMat));

  // Outer geodesic constellation network dome (like reference image horizon mesh)
  const outerGeo = new THREE.IcosahedronGeometry(radius * 1.15, 2);
  const outerEdges = new THREE.EdgesGeometry(outerGeo);
  const outerMat = new THREE.LineBasicMaterial({
    color: 0x62b6f5,
    transparent: true,
    opacity: 0.18,
  });
  globeGroup.add(new THREE.LineSegments(outerEdges, outerMat));

  // Outer horizon glow ring
  const rimGeo = new THREE.RingGeometry(radius * 1.005, radius * 1.03, 96);
  const rimMat = new THREE.MeshBasicMaterial({
    color: 0x7dd3fc,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.22,
  });
  const rimMesh = new THREE.Mesh(rimGeo, rimMat);
  scene.add(rimMesh);

  // Ambient starfield / data particles
  const starCount = 200;
  const starPositions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const r = radius * 1.35 + ((i * 73) % 120) * 0.015;
    const theta = i * 2.39996;
    const phi = Math.acos(1 - (2 * (i + 0.5)) / starCount);
    starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPositions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    starPositions[i * 3 + 2] = r * Math.cos(phi);
  }
  const starsGeo = new THREE.BufferGeometry();
  starsGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  const starsMat = new THREE.PointsMaterial({
    color: 0xb6d6f5,
    size: 0.022,
    transparent: true,
    opacity: 0.42,
  });
  scene.add(new THREE.Points(starsGeo, starsMat));

  // Gold 3D audit-network arcs from India (Mumbai) to global hubs
  const signals: ArcSignal[] = [];
  const originHub = GLOBE_HUBS[0];
  const originVec = latLonToVector3(originHub.lat, originHub.lon, radius * 1.01);

  const primaryMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const hubMat = new THREE.MeshBasicMaterial({ color: 0xe0b565 });
  const signalMat = new THREE.MeshBasicMaterial({ color: 0xfde68a });
  const arcMat = new THREE.LineBasicMaterial({
    color: 0xe0b565,
    transparent: true,
    opacity: 0.56,
  });

  const markerGeoPrimary = new THREE.SphereGeometry(0.036, 12, 12);
  const markerGeoHub = new THREE.SphereGeometry(0.022, 10, 10);
  const signalGeo = new THREE.SphereGeometry(0.016, 8, 8);

  for (const hub of GLOBE_HUBS) {
    const pos = latLonToVector3(hub.lat, hub.lon, radius * 1.01);
    const marker = new THREE.Mesh(
      hub.primary ? markerGeoPrimary : markerGeoHub,
      hub.primary ? primaryMat : hubMat
    );
    marker.position.copy(pos);
    globeGroup.add(marker);

    if (!hub.primary) {
      const mid = originVec.clone().add(pos).multiplyScalar(0.5);
      const chord = originVec.distanceTo(pos);
      mid.normalize().multiplyScalar(radius + Math.min(0.55, chord * 0.25));

      const curve = new THREE.QuadraticBezierCurve3(originVec, mid, pos);
      const arcGeo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(36));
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

  // Adaptive Dark / Light system theme palette
  const colorSchemeMedia = window.matchMedia('(prefers-color-scheme: dark)');
  const applyThemePalette = (isDark: boolean) => {
    if (isDark) {
      coreMat.color.setHex(0x06192c);
      coreMat.opacity = 0.78;
      gridMat.color.setHex(0x245582);
      gridMat.opacity = 0.22;
      coastMat.color.setHex(0x5cc4ff);
      coastMat.opacity = 0.74;
      facetMat.color.setHex(0x4ca6e8);
      facetMat.opacity = 0.26;
      nodesMat.color.setHex(0xaee2ff);
      nodesMat.opacity = 0.72;
      outerMat.color.setHex(0x62b6f5);
      outerMat.opacity = 0.18;
      rimMat.color.setHex(0x7dd3fc);
      rimMat.opacity = 0.22;
      starsMat.color.setHex(0xb6d6f5);
      starsMat.opacity = 0.42;
      arcMat.color.setHex(0xe0b565);
      arcMat.opacity = 0.56;
      hubMat.color.setHex(0xe0b565);
      primaryMat.color.setHex(0xffffff);
    } else {
      coreMat.color.setHex(0xe6eef7);
      coreMat.opacity = 0.65;
      gridMat.color.setHex(0x9cb4ce);
      gridMat.opacity = 0.28;
      coastMat.color.setHex(0x164470);
      coastMat.opacity = 0.52;
      facetMat.color.setHex(0x2e6499);
      facetMat.opacity = 0.18;
      nodesMat.color.setHex(0x12385c);
      nodesMat.opacity = 0.45;
      outerMat.color.setHex(0x3a6a9c);
      outerMat.opacity = 0.14;
      rimMat.color.setHex(0x5b89b8);
      rimMat.opacity = 0.16;
      starsMat.color.setHex(0x6483a3);
      starsMat.opacity = 0.3;
      arcMat.color.setHex(0xb9812a);
      arcMat.opacity = 0.62;
      hubMat.color.setHex(0xb9812a);
      primaryMat.color.setHex(0x0a1f33);
    }
  };

  let userPaused = !prefersMotion();
  let tabHidden = document.visibilityState === 'hidden';
  let rafId = 0;
  let clockT = 0;
  let baseRotY = -2.35;

  const positionGlobeForViewport = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    if (!w || !h) return;

    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();

    // Position the rotating globe cleanly behind content across every screen width
    if (w >= 960) {
      globeGroup.position.set(0.95, -0.32, 0);
      globeGroup.scale.setScalar(1.08);
    } else if (w >= 640) {
      globeGroup.position.set(0.35, -0.45, -0.2);
      globeGroup.scale.setScalar(0.96);
    } else {
      globeGroup.position.set(0, -0.55, -0.45);
      globeGroup.scale.setScalar(0.84);
    }
    rimMesh.position.copy(globeGroup.position);
    rimMesh.scale.copy(globeGroup.scale);
  };

  const renderFrame = () => {
    const scrollProgress = Math.min(1, window.scrollY / Math.max(1, document.body.scrollHeight - window.innerHeight));
    globeGroup.rotation.x = 0.26 + scrollProgress * 0.25;
    globeGroup.rotation.y = baseRotY + scrollProgress * 0.45;
    renderer.render(scene, camera);
  };

  const step = () => {
    rafId = 0;
    if (userPaused || tabHidden) return;

    baseRotY += 0.0018;
    clockT = (clockT + 0.0035) % 1;

    for (const sig of signals) {
      const t = (clockT + sig.offset) % 1;
      sig.curve.getPoint(t, sig.mesh.position);
    }

    renderFrame();
    rafId = requestAnimationFrame(step);
  };

  const start = () => {
    if (!rafId && !userPaused && !tabHidden) {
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
      toggleBtn.textContent = userPaused ? 'Play globe' : 'Pause globe';
    }
  };

  for (const sig of signals) {
    sig.curve.getPoint(sig.offset % 1, sig.mesh.position);
  }

  applyThemePalette(colorSchemeMedia.matches);
  positionGlobeForViewport();
  syncToggleLabel();
  renderFrame();
  start();

  colorSchemeMedia.addEventListener('change', (e) => {
    applyThemePalette(e.matches);
    renderFrame();
  });

  window.addEventListener('resize', () => {
    positionGlobeForViewport();
    renderFrame();
  });

  window.addEventListener(
    'scroll',
    () => {
      if (userPaused) renderFrame();
    },
    { passive: true }
  );

  document.addEventListener('visibilitychange', () => {
    tabHidden = document.visibilityState === 'hidden';
    if (tabHidden) stop();
    else start();
  });

  toggleBtn?.addEventListener('click', () => {
    userPaused = !userPaused;
    syncToggleLabel();
    if (userPaused) {
      stop();
      renderFrame();
    } else {
      start();
    }
  });

  window.addEventListener('pagehide', () => {
    stop();
    renderer.dispose();
  });
}
