import * as THREE from 'three';
import { GLOBE_HUBS } from '../data/aprData';
import { EARTH_COAST_B64, EARTH_LAND_B64 } from '../data/earthDots';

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

function decodeBase64Points(b64: string, radius: number): Float32Array {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const int16 = new Int16Array(bytes.buffer);
  const count = int16.length / 2;
  const positions = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    const lat = int16[i * 2] / 100;
    const lon = int16[i * 2 + 1] / 100;
    const v = latLonToVector3(lat, lon, radius);
    positions[i * 3] = v.x;
    positions[i * 3 + 1] = v.y;
    positions[i * 3 + 2] = v.z;
  }
  return positions;
}

function createGlowDotTexture(softEdge: boolean): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const half = size / 2;
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  if (softEdge) {
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.28, 'rgba(255, 255, 255, 0.88)');
    grad.addColorStop(0.6, 'rgba(255, 255, 255, 0.25)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  } else {
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.55, 'rgba(255, 255, 255, 0.92)');
    grad.addColorStop(0.85, 'rgba(255, 255, 255, 0.28)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export function getEffectiveDarkMode(): boolean {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  const content = meta?.content?.trim();
  if (content === 'dark') return true;
  if (content === 'light') return false;
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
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
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 0.15, 4.35);

  const globeGroup = new THREE.Group();
  // Start rotated facing India, Middle East, Europe & Africa
  let baseRotY = -2.25;
  globeGroup.rotation.y = baseRotY;
  globeGroup.rotation.x = 0.26;
  scene.add(globeGroup);

  const radius = 1.68;
  const dotTex = createGlowDotTexture(false);
  const flareTex = createGlowDotTexture(true);

  // Solid ocean sphere occludes back-side continents cleanly
  const oceanGeo = new THREE.SphereGeometry(radius * 0.992, 64, 48);
  const oceanMat = new THREE.MeshBasicMaterial({
    color: 0x051324,
  });
  globeGroup.add(new THREE.Mesh(oceanGeo, oceanMat));

  // Subtle ocean latitude/longitude wireframe
  const gridGeo = new THREE.SphereGeometry(radius * 0.996, 36, 20);
  const gridEdges = new THREE.EdgesGeometry(gridGeo);
  const gridMat = new THREE.LineBasicMaterial({
    color: 0x16416b,
    transparent: true,
    opacity: 0.24,
  });
  globeGroup.add(new THREE.LineSegments(gridEdges, gridMat));

  // Real Natural Earth 15,896 land dots
  const landPositions = decodeBase64Points(EARTH_LAND_B64, radius * 1.003);
  const landGeo = new THREE.BufferGeometry();
  landGeo.setAttribute('position', new THREE.BufferAttribute(landPositions, 3));
  const landMat = new THREE.PointsMaterial({
    color: 0xf6d5be,
    map: dotTex,
    size: 0.025,
    transparent: true,
    opacity: 0.92,
    depthWrite: false,
  });
  globeGroup.add(new THREE.Points(landGeo, landMat));

  // Sharp Natural Earth 4,416 coastline contour dots
  const coastPositions = decodeBase64Points(EARTH_COAST_B64, radius * 1.006);
  const coastGeo = new THREE.BufferGeometry();
  coastGeo.setAttribute('position', new THREE.BufferAttribute(coastPositions, 3));
  const coastMat = new THREE.PointsMaterial({
    color: 0xfff5ed,
    map: dotTex,
    size: 0.022,
    transparent: true,
    opacity: 0.96,
    depthWrite: false,
  });
  globeGroup.add(new THREE.Points(coastGeo, coastMat));

  // Atmospheric Fresnel rim shader (luminous blue halo along sphere edge)
  const atmosGeo = new THREE.SphereGeometry(radius * 1.05, 64, 48);
  const atmosColor = new THREE.Color(0x38bdf8);
  const atmosMat = new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: atmosColor },
      uIntensity: { value: 0.72 },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPosition.xyz);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uIntensity;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        float fresnel = pow(max(0.0, 1.0 - dot(vNormal, vViewDir)), 3.4);
        gl_FragColor = vec4(uColor, fresnel * uIntensity);
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.FrontSide,
    blending: THREE.AdditiveBlending,
  });
  const atmosMesh = new THREE.Mesh(atmosGeo, atmosMat);
  scene.add(atmosMesh);

  // Subtle ambient space particles
  const starCount = 240;
  const starPositions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const r = radius * 1.24 + ((i * 73) % 120) * 0.016;
    const theta = i * 2.39996;
    const phi = Math.acos(1 - (2 * (i + 0.5)) / starCount);
    starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPositions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    starPositions[i * 3 + 2] = r * Math.cos(phi);
  }
  const starsGeo = new THREE.BufferGeometry();
  starsGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  const starsMat = new THREE.PointsMaterial({
    color: 0x8ec5f7,
    map: flareTex,
    size: 0.032,
    transparent: true,
    opacity: 0.45,
    depthWrite: false,
  });
  scene.add(new THREE.Points(starsGeo, starsMat));

  // Global audit-network arcs & glowing cyan/gold nodes connecting India to hubs
  const signals: ArcSignal[] = [];
  const originHub = GLOBE_HUBS[0];
  const originVec = latLonToVector3(originHub.lat, originHub.lon, radius * 1.012);

  const flarePoints: number[] = [];
  for (const hub of GLOBE_HUBS) {
    const p = latLonToVector3(hub.lat, hub.lon, radius * 1.014);
    flarePoints.push(p.x, p.y, p.z);
  }
  const hubFlareGeo = new THREE.BufferGeometry();
  hubFlareGeo.setAttribute('position', new THREE.Float32BufferAttribute(flarePoints, 3));
  const hubFlareMat = new THREE.PointsMaterial({
    color: 0x38bdf8,
    map: flareTex,
    size: 0.16,
    transparent: true,
    opacity: 0.92,
    depthWrite: false,
  });
  globeGroup.add(new THREE.Points(hubFlareGeo, hubFlareMat));

  const arcMat = new THREE.LineBasicMaterial({
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.34,
  });

  const signalMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc });
  const signalGeo = new THREE.SphereGeometry(0.015, 8, 8);

  for (let i = 1; i < GLOBE_HUBS.length; i++) {
    const hub = GLOBE_HUBS[i];
    const pos = latLonToVector3(hub.lat, hub.lon, radius * 1.012);
    const mid = originVec.clone().add(pos).multiplyScalar(0.5);
    const chord = originVec.distanceTo(pos);
    mid.normalize().multiplyScalar(radius + Math.min(0.42, chord * 0.22));

    const curve = new THREE.QuadraticBezierCurve3(originVec, mid, pos);
    const arcGeo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(40));
    globeGroup.add(new THREE.Line(arcGeo, arcMat));

    const signalMesh = new THREE.Mesh(signalGeo, signalMat);
    globeGroup.add(signalMesh);
    signals.push({
      curve,
      mesh: signalMesh,
      offset: i * 0.13,
    });
  }

  // Adaptive Dark / Light palette (supports both OS default and manual toggle)
  const applyThemePalette = (isDark: boolean) => {
    if (isDark) {
      oceanMat.color.setHex(0x051324);
      gridMat.color.setHex(0x16416b);
      gridMat.opacity = 0.24;
      landMat.color.setHex(0xf6d5be);
      landMat.opacity = 0.9;
      coastMat.color.setHex(0xfff5ed);
      coastMat.opacity = 0.96;
      atmosColor.setHex(0x38bdf8);
      atmosMat.uniforms.uIntensity.value = 0.72;
      atmosMat.blending = THREE.AdditiveBlending;
      starsMat.color.setHex(0x8ec5f7);
      starsMat.opacity = 0.45;
      hubFlareMat.color.setHex(0x38bdf8);
      arcMat.color.setHex(0x7dd3fc);
      arcMat.opacity = 0.34;
      signalMat.color.setHex(0xe0f2fe);
    } else {
      oceanMat.color.setHex(0xe8f0f8);
      gridMat.color.setHex(0xb4c8de);
      gridMat.opacity = 0.24;
      landMat.color.setHex(0x6c8fb5);
      landMat.opacity = 0.36;
      coastMat.color.setHex(0x3a6491);
      coastMat.opacity = 0.52;
      atmosColor.setHex(0x60a5fa);
      atmosMat.uniforms.uIntensity.value = 0.22;
      atmosMat.blending = THREE.NormalBlending;
      starsMat.color.setHex(0x88a2bd);
      starsMat.opacity = 0.2;
      hubFlareMat.color.setHex(0xb9812a);
      arcMat.color.setHex(0xb9812a);
      arcMat.opacity = 0.42;
      signalMat.color.setHex(0x12314f);
    }
    atmosMat.needsUpdate = true;
  };

  let userPaused = false;
  let tabHidden = document.visibilityState === 'hidden';
  let rafId = 0;
  let clockT = 0;

  const positionGlobeForViewport = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    if (!w || !h) return;

    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();

    if (w >= 960) {
      globeGroup.position.set(0.95, -0.15, 0);
      globeGroup.scale.setScalar(1.06);
    } else if (w >= 640) {
      globeGroup.position.set(0.35, -0.32, -0.2);
      globeGroup.scale.setScalar(0.92);
    } else {
      globeGroup.position.set(0, -0.45, -0.45);
      globeGroup.scale.setScalar(0.78);
    }
    atmosMesh.position.copy(globeGroup.position);
    atmosMesh.scale.copy(globeGroup.scale);
  };

  const renderFrame = () => {
    const scrollable = Math.max(1, document.body.scrollHeight - window.innerHeight);
    const scrollProgress = Math.min(1, window.scrollY / scrollable);
    globeGroup.rotation.x = 0.24 + scrollProgress * 0.22;
    globeGroup.rotation.y = baseRotY + scrollProgress * 0.45;
    renderer.render(scene, camera);
  };

  const step = () => {
    rafId = 0;
    if (userPaused || tabHidden) return;

    const fullMotion = prefersMotion();
    baseRotY += fullMotion ? 0.0022 : 0.0007;
    clockT = (clockT + (fullMotion ? 0.0034 : 0.0014)) % 1;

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

  applyThemePalette(getEffectiveDarkMode());
  positionGlobeForViewport();
  syncToggleLabel();
  renderFrame();
  start();

  const colorSchemeMedia = window.matchMedia('(prefers-color-scheme: dark)');
  const onThemeUpdated = () => {
    applyThemePalette(getEffectiveDarkMode());
    renderFrame();
  };

  colorSchemeMedia.addEventListener('change', onThemeUpdated);
  window.addEventListener('themechange', onThemeUpdated);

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
    dotTex.dispose();
    flareTex.dispose();
    renderer.dispose();
  });
}
