import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, BookOpen } from 'lucide-react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { BIRTHDAY_CONFIG } from '@/config/birthday';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';

interface EnchantedRoseStageProps {
  onBack: () => void;
}

const easeOutCubic = (t: number) => 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);
const easeInOutCubic = (t: number) => {
  const c = Math.max(0, Math.min(1, t));
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
};

/** Deep velvety crimson rose petal texture (rich contrast, NOT washed-out pink) */
function createPetalTexture(): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, size, 0, 0);
  grad.addColorStop(0, '#190006');
  grad.addColorStop(0.24, '#540213');
  grad.addColorStop(0.62, '#990624');
  grad.addColorStop(0.88, '#c91234');
  grad.addColorStop(1, '#e62c4e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle dark heart shading at petal base
  const baseShadow = ctx.createRadialGradient(size * 0.5, size * 0.96, 8, size * 0.5, size * 0.9, size * 0.52);
  baseShadow.addColorStop(0, 'rgba(10, 0, 3, 0.8)');
  baseShadow.addColorStop(1, 'rgba(10, 0, 3, 0)');
  ctx.fillStyle = baseShadow;
  ctx.fillRect(0, 0, size, size);

  // Very delicate organic veins
  ctx.lineWidth = 1.2;
  for (let i = -10; i <= 10; i++) {
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(255, 110, 130, 0.08)' : 'rgba(22, 0, 6, 0.16)';
    ctx.beginPath();
    ctx.moveTo(size * 0.5 + i * 4, size);
    ctx.quadraticCurveTo(size * 0.5 + i * 11, size * 0.5, size * 0.5 + i * 16, 6);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Smooth deep emerald rose leaf texture */
function createLeafTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 256, 0, 0);
  grad.addColorStop(0, '#071d0f');
  grad.addColorStop(0.55, '#124624');
  grad.addColorStop(1, '#1e6435');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = 'rgba(110, 185, 130, 0.25)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(128, 256);
  ctx.lineTo(128, 12);
  ctx.stroke();

  ctx.lineWidth = 1.4;
  ctx.strokeStyle = 'rgba(90, 168, 112, 0.18)';
  for (let y = 225; y > 28; y -= 26) {
    ctx.beginPath();
    ctx.moveTo(128, y);
    ctx.quadraticCurveTo(92, y - 8, 30, y - 24);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(128, y);
    ctx.quadraticCurveTo(164, y - 8, 226, y - 24);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPageTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 256, 0);
  grad.addColorStop(0, '#8d6c45');
  grad.addColorStop(0.18, '#cab08c');
  grad.addColorStop(0.82, '#cfb693');
  grad.addColorStop(1, '#9d7c52');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = 'rgba(130, 88, 30, 0.42)';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(14, 14, 228, 228);

  ctx.fillStyle = 'rgba(72, 42, 20, 0.24)';
  for (let y = 38; y < 220; y += 13) {
    const w = 152 + ((y * 23) % 34);
    ctx.fillRect(32, y, Math.min(w, 192), 3);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBookCoverTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const rad = ctx.createRadialGradient(128, 128, 15, 128, 128, 170);
  rad.addColorStop(0, '#660b20');
  rad.addColorStop(0.65, '#3b0512');
  rad.addColorStop(1, '#1d0208');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = '#dfb562';
  ctx.lineWidth = 6;
  ctx.strokeRect(14, 14, 228, 228);
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 24, 208, 208);

  ctx.beginPath();
  ctx.arc(128, 128, 60, 0, Math.PI * 2);
  ctx.lineWidth = 3.5;
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Cupped, smoothly rounded 3D rose petal (shared per layer for 60fps!) */
function createRosePetalGeo(width: number, height: number, cup: number, curl: number): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(width, height, 10, 12);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    const u = x / (width * 0.5);
    const v = (y + height * 0.5) / height;

    const silhouette = Math.sin(Math.pow(v, 0.62) * Math.PI * 0.96) * (0.42 + 0.8 * Math.pow(v, 0.45));
    x *= silhouette;
    y = v * height;

    // Smooth parabolic cup inward + soft backward lip curl at upper edge
    const cupZ = -u * u * cup * (0.28 + 0.72 * Math.sin(v * Math.PI * 0.92));
    const curlZ = -Math.pow(Math.max(0, v - 0.52) / 0.48, 2.1) * curl;
    const z = cupZ - curlZ + Math.sin(v * Math.PI) * cup * 0.3;
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

/** Smooth curved rose leaf — NO sharp center crease artifact */
function createSmoothLeafGeo(length: number, width: number): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(length, width, 10, 6);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const rawX = pos.getX(i);
    const rawY = pos.getY(i);
    const u = (rawX + length * 0.5) / length;
    const v = rawY / (width * 0.5);
    const taper = Math.sin(Math.pow(u, 0.7) * Math.PI);
    const x = u * length;
    const y = rawY * taper;
    // Smooth quadratic U-cup (no sharp Math.abs crease!)
    const z = v * v * taper * 0.08 - Math.pow(u, 1.85) * 0.24;
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

function createGlowTexture(inner: string, mid: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(32, 32, 1, 32, 32, 31);
  grad.addColorStop(0, inner);
  grad.addColorStop(0.32, mid);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

/** Crisp vertical reflection highlight inside the glass cloche */
function createGlassHighlightTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 256, 128);
  const left = ctx.createLinearGradient(28, 0, 64, 0);
  left.addColorStop(0, 'rgba(255,255,255,0)');
  left.addColorStop(0.45, 'rgba(255,245,250,0.42)');
  left.addColorStop(0.55, 'rgba(255,255,255,0.58)');
  left.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = left;
  ctx.fillRect(28, 12, 36, 108);

  const right = ctx.createLinearGradient(192, 0, 214, 0);
  right.addColorStop(0, 'rgba(255,255,255,0)');
  right.addColorStop(0.5, 'rgba(255,215,232,0.28)');
  right.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = right;
  ctx.fillRect(192, 18, 22, 98);
  return new THREE.CanvasTexture(c);
}

function createHeartMesh(): THREE.Mesh {
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.18);
  shape.bezierCurveTo(0.28, -0.02, 0.34, 0.26, 0.15, 0.32);
  shape.bezierCurveTo(0.05, 0.35, 0, 0.25, 0, 0.2);
  shape.bezierCurveTo(0, 0.25, -0.05, 0.35, -0.15, 0.32);
  shape.bezierCurveTo(-0.34, 0.26, -0.28, -0.02, 0, -0.18);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.1,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: 0.04,
    bevelThickness: 0.04,
  });
  geo.center();
  const mat = new THREE.MeshStandardMaterial({
    color: 0xd81139,
    emissive: 0x990624,
    emissiveIntensity: 0.72,
    roughness: 0.22,
    metalness: 0.2,
  });
  return new THREE.Mesh(geo, mat);
}

const ROSE_STORY_LINES = [
  'Selamat ulang tahun, Lovenda.',
  'Semoga langkahmu tahun ini terasa lebih ringan.',
  'Terima kasih sudah mau berbagi cerita sejauh ini.',
  'Hal sederhana seperti obrolan kita selalu menyenangkan.',
  'Nggak perlu buru-buru — tetap jadi dirimu sendiri.',
  'Sehat dan bahagia terus ya, Lovenda.',
];

export function EnchantedRoseStage({ onBack }: EnchantedRoseStageProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [letterOpen, setLetterOpen] = useState(false);
  const [uiVisible, setUiVisible] = useState(false);
  const [storyIdx, setStoryIdx] = useState(0);

  // Smooth sequential running words synchronized with the rose animation
  useEffect(() => {
    const timers: number[] = [];
    const schedule = [3200, 6800, 10600, 14400, 18200];
    schedule.forEach((ms, i) => {
      timers.push(window.setTimeout(() => setStoryIdx(i + 1), ms));
    });
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Fast, lightweight WebGLRenderer (ZERO PMREM/RoomEnvironment stall!)
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Properly framed camera so the dome NEVER touches top title or bottom buttons!
    const camera = new THREE.PerspectiveCamera(34, container.clientWidth / container.clientHeight, 0.1, 60);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 7.2;
    controls.maxDistance = 18;
    controls.maxPolarAngle = Math.PI * 0.56;
    controls.minPolarAngle = Math.PI * 0.18;
    controls.target.set(0, 1.85, 0);

    const frameCamera = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      const aspect = w / Math.max(h, 1);
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      const dist = aspect < 0.72 ? 15.8 : aspect < 1.0 ? 13.6 : aspect < 1.35 ? 12.2 : 11.4;
      camera.position.set(0, 3.65, dist);
      controls.update();
    };
    frameCamera();

    // Clean, fast studio lighting (1 Hemisphere + 2 Directional + 2 subtle PointLights)
    scene.add(new THREE.HemisphereLight(0xffeef4, 0x1a060e, 0.85));

    const keyLight = new THREE.DirectionalLight(0xfff0dd, 2.15);
    keyLight.position.set(4, 7.5, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xff6b9b, 1.55);
    rimLight.position.set(-4.5, 4.5, -4);
    scene.add(rimLight);

    const roseCoreLight = new THREE.PointLight(0xff1e56, 2.4, 4.8, 1.8);
    roseCoreLight.position.set(0, 2.65, 0.65);
    scene.add(roseCoreLight);

    const warmCenterLight = new THREE.PointLight(0xffa940, 1.6, 8.5, 1.6);
    warmCenterLight.position.set(0, 2.4, 0.4);
    scene.add(warmCenterLight);

    const root = new THREE.Group();
    scene.add(root);

    // Textures
    const petalTex = createPetalTexture();
    const leafTex = createLeafTexture();
    const pageTex = createPageTexture();
    const coverTex = createBookCoverTexture();
    const warmGlowTex = createGlowTexture('rgba(255,244,200,0.96)', 'rgba(255,148,44,0.34)');
    const pinkDustTex = createGlowTexture('rgba(255,232,244,0.92)', 'rgba(255,95,155,0.35)');
    const glassTex = createGlassHighlightTexture();

    // Lightweight silky-smooth materials
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xdcb05c,
      metalness: 0.78,
      roughness: 0.28,
    });
    const darkGoldMat = new THREE.MeshStandardMaterial({
      color: 0x8f6626,
      metalness: 0.74,
      roughness: 0.36,
    });
    const velvetMat = new THREE.MeshStandardMaterial({
      color: 0x4a0819,
      roughness: 0.88,
      metalness: 0.04,
    });
    const petalMat = new THREE.MeshStandardMaterial({
      map: petalTex,
      roughness: 0.62,
      metalness: 0.05,
      emissive: new THREE.Color(0x36020e),
      emissiveIntensity: 0.35,
      side: THREE.DoubleSide,
    });
    const leafMat = new THREE.MeshStandardMaterial({
      map: leafTex,
      roughness: 0.46,
      metalness: 0.08,
      side: THREE.DoubleSide,
    });
    const stemMat = new THREE.MeshStandardMaterial({
      color: 0x134422,
      roughness: 0.56,
    });

    // Ornate Open Book
    const bookGroup = new THREE.Group();
    bookGroup.position.set(0, -0.35, 0);
    root.add(bookGroup);

    const coverGeo = new THREE.BoxGeometry(2.55, 0.14, 3.15);
    const coverMats = [
      goldMat,
      goldMat,
      new THREE.MeshStandardMaterial({ map: pageTex, roughness: 0.82 }),
      new THREE.MeshStandardMaterial({ map: coverTex, roughness: 0.72 }),
      goldMat,
      goldMat,
    ];
    const pageGeo = new THREE.BoxGeometry(2.38, 0.22, 2.96);
    const pageMat = new THREE.MeshStandardMaterial({ map: pageTex, roughness: 0.88 });

    const leftHinge = new THREE.Group();
    const lc = new THREE.Mesh(coverGeo, coverMats);
    lc.position.set(-1.28, 0, 0);
    const lp = new THREE.Mesh(pageGeo, pageMat);
    lp.position.set(-1.22, 0.16, 0);
    leftHinge.add(lc, lp);

    const rightHinge = new THREE.Group();
    const rc = new THREE.Mesh(coverGeo, coverMats);
    rc.position.set(1.28, 0, 0);
    const rp = new THREE.Mesh(pageGeo, pageMat);
    rp.position.set(1.22, 0.16, 0);
    rightHinge.add(rc, rp);

    const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 3.18, 16), velvetMat);
    spine.rotation.x = Math.PI / 2;
    spine.position.set(0, -0.02, 0);
    bookGroup.add(spine, leftHinge, rightHinge);

    // Antique Gold Pedestal
    const pedestalGroup = new THREE.Group();
    pedestalGroup.position.set(0, 0.02, 0);
    root.add(pedestalGroup);

    const baseTier = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.7, 0.24, 40), goldMat);
    baseTier.position.y = 0.12;
    const midBand = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.54, 0.22, 40), darkGoldMat);
    midBand.position.y = 0.34;
    const topRim = new THREE.Mesh(new THREE.TorusGeometry(1.46, 0.072, 12, 48), goldMat);
    topRim.rotation.x = Math.PI / 2;
    topRim.position.y = 0.45;
    const velvetFloor = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.42, 0.06, 40), velvetMat);
    velvetFloor.position.y = 0.43;

    const beadGeo = new THREE.SphereGeometry(0.046, 8, 8);
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2;
      const bead = new THREE.Mesh(beadGeo, goldMat);
      bead.position.set(Math.cos(a) * 1.54, 0.34, Math.sin(a) * 1.54);
      pedestalGroup.add(bead);
    }
    pedestalGroup.add(baseTier, midBand, topRim, velvetFloor);

    // Curved Stem, Thorns & Smooth Compound Leaves
    const stemCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.44, 0),
      new THREE.Vector3(-0.07, 1.02, 0.05),
      new THREE.Vector3(0.08, 1.68, -0.04),
      new THREE.Vector3(0, 2.28, 0.01),
    ]);
    const stemGroup = new THREE.Group();
    root.add(stemGroup);

    stemGroup.add(new THREE.Mesh(new THREE.TubeGeometry(stemCurve, 28, 0.048, 10, false), stemMat));

    const thornGeo = new THREE.ConeGeometry(0.026, 0.12, 6);
    [0.24, 0.48, 0.72].forEach((t, idx) => {
      const thorn = new THREE.Mesh(thornGeo, stemMat);
      thorn.position.copy(stemCurve.getPoint(t));
      thorn.rotation.z = idx % 2 === 0 ? -1.15 : 1.15;
      stemGroup.add(thorn);
    });

    const mainLeafGeo = createSmoothLeafGeo(0.84, 0.42);
    const subLeafGeo = createSmoothLeafGeo(0.46, 0.25);
    const addLeafCluster = (t: number, rotY: number, scale: number) => {
      const node = new THREE.Group();
      node.position.copy(stemCurve.getPoint(t));
      node.rotation.y = rotY;
      node.rotation.z = -0.2;
      node.scale.setScalar(scale);

      const m = new THREE.Mesh(mainLeafGeo, leafMat);
      m.position.set(0.16, 0, 0);
      const l1 = new THREE.Mesh(subLeafGeo, leafMat);
      l1.position.set(0.06, 0.02, 0.07);
      l1.rotation.y = -0.95;
      const l2 = new THREE.Mesh(subLeafGeo, leafMat);
      l2.position.set(0.06, 0.02, -0.07);
      l2.rotation.y = 0.95;

      node.add(m, l1, l2);
      stemGroup.add(node);
    };
    addLeafCluster(0.32, 0.25, 1.0);
    addLeafCluster(0.49, Math.PI - 0.32, 0.94);
    addLeafCluster(0.67, 1.38, 0.82);

    // Classic High-Centered Velvet Goblet Rose Head (Shared Geometries per layer = SUPER smooth!)
    const roseHead = new THREE.Group();
    roseHead.position.set(0, 2.28, 0.01);
    roseHead.rotation.x = 0.08;
    root.add(roseHead);

    const calyx = new THREE.Mesh(
      new THREE.LatheGeometry(
        [
          new THREE.Vector2(0.05, -0.22),
          new THREE.Vector2(0.14, -0.12),
          new THREE.Vector2(0.24, 0.02),
          new THREE.Vector2(0.17, 0.06),
        ],
        14
      ),
      stemMat
    );
    roseHead.add(calyx);

    const sepalGeo = createSmoothLeafGeo(0.52, 0.14);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const sepal = new THREE.Mesh(sepalGeo, leafMat);
      sepal.position.set(Math.cos(a) * 0.16, -0.02, Math.sin(a) * 0.16);
      sepal.rotation.y = -a;
      sepal.rotation.z = -0.62;
      roseHead.add(sepal);
    }

    // 5 tight, iconic goblet-shaped layers (deep crimson rosebud, NOT flat saucer!)
    const petalPivots: { pivot: THREE.Group; closedTilt: number; openTilt: number; delay: number }[] = [];
    const roseLayers = [
      { count: 4, w: 0.34, h: 0.56, r: 0.07, cup: 0.16, curl: 0.05, y: 0.06, closed: 0.04, open: 0.14, delay: 0.0 },
      { count: 5, w: 0.48, h: 0.66, r: 0.13, cup: 0.19, curl: 0.1, y: 0.04, closed: 0.08, open: 0.28, delay: 0.1 },
      { count: 6, w: 0.62, h: 0.74, r: 0.19, cup: 0.22, curl: 0.16, y: 0.02, closed: 0.14, open: 0.44, delay: 0.2 },
      { count: 7, w: 0.76, h: 0.8, r: 0.26, cup: 0.22, curl: 0.2, y: 0.0, closed: 0.2, open: 0.64, delay: 0.32 },
      { count: 7, w: 0.86, h: 0.82, r: 0.31, cup: 0.2, curl: 0.24, y: -0.02, closed: 0.26, open: 0.84, delay: 0.44 },
    ];

    roseLayers.forEach((ly, li) => {
      // ONE shared geometry per layer = super fast GPU upload & silky 60fps
      const sharedGeo = createRosePetalGeo(ly.w, ly.h, ly.cup, ly.curl);
      for (let i = 0; i < ly.count; i++) {
        const angle = (i / ly.count) * Math.PI * 2 + li * 0.74;
        const ring = new THREE.Group();
        ring.rotation.y = angle;
        const pivot = new THREE.Group();
        pivot.position.set(0, ly.y, ly.r);
        pivot.add(new THREE.Mesh(sharedGeo, petalMat));
        ring.add(pivot);
        roseHead.add(ring);
        petalPivots.push({ pivot, closedTilt: ly.closed, openTilt: ly.open, delay: ly.delay });
      }
    });

    // Fallen crimson petals on pedestal
    const fallenGeo = createRosePetalGeo(0.4, 0.44, 0.05, 0.03);
    [
      { x: -0.76, z: 0.48, ry: 0.6 },
      { x: -0.32, z: 0.82, ry: 2.1 },
      { x: 0.56, z: 0.64, ry: -0.9 },
      { x: 0.86, z: 0.14, ry: 1.4 },
    ].forEach((sp) => {
      const fp = new THREE.Mesh(fallenGeo, petalMat);
      fp.position.set(sp.x, 0.49, sp.z);
      fp.rotation.set(Math.PI / 2 - 0.12, sp.ry, 0.08);
      pedestalGroup.add(fp);
    });

    // Crystal Glass Cloche Dome (crisp highlights, clear interior)
    const domeGroup = new THREE.Group();
    domeGroup.position.set(0, 0.45, 0);
    root.add(domeGroup);

    const domePts: THREE.Vector2[] = [];
    const domeR = 1.44;
    const cylH = 1.98;
    domePts.push(new THREE.Vector2(domeR, 0));
    domePts.push(new THREE.Vector2(domeR, cylH));
    for (let i = 1; i <= 18; i++) {
      const a = (i / 18) * (Math.PI / 2);
      domePts.push(new THREE.Vector2(Math.cos(a) * domeR, cylH + Math.sin(a) * domeR * 0.92));
    }
    const glassMat = new THREE.MeshBasicMaterial({
      map: glassTex,
      color: 0xffeef6,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.FrontSide,
    });
    const domeMesh = new THREE.Mesh(new THREE.LatheGeometry(domePts, 40), glassMat);
    const domeRim = new THREE.Mesh(
      new THREE.TorusGeometry(domeR, 0.032, 10, 44),
      new THREE.MeshBasicMaterial({ color: 0xffdceb, transparent: true, opacity: 0.42 })
    );
    domeRim.rotation.x = Math.PI / 2;

    const knob = new THREE.Mesh(
      new THREE.SphereGeometry(0.145, 18, 18),
      new THREE.MeshStandardMaterial({
        color: 0xf4e4ee,
        transparent: true,
        opacity: 0.68,
        roughness: 0.12,
        metalness: 0.5,
      })
    );
    knob.position.set(0, cylH + domeR * 0.92 + 0.12, 0);

    const innerAura = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: pinkDustTex,
        color: 0xff4585,
        transparent: true,
        opacity: 0.22,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    innerAura.position.set(0, 1.95, -0.35);
    innerAura.scale.set(3.2, 3.4, 1);

    domeGroup.add(domeMesh, domeRim, knob, innerAura);

    // Two Realistic Beeswax Candles
    const candlesGroup = new THREE.Group();
    root.add(candlesGroup);
    const flameSprites: THREE.Sprite[] = [];
    const flameCones: THREE.Mesh[] = [];

    [-2.25, 2.25].forEach((xPos, idx) => {
      const cGroup = new THREE.Group();
      cGroup.position.set(xPos, -0.1, 0.15);

      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.36, 0.22, 22), goldMat);
      foot.position.y = 0.11;
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.85, 16), goldMat);
      shaft.position.y = 0.62;
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.04, 10, 22), goldMat);
      collar.rotation.x = Math.PI / 2;
      collar.position.y = 1.05;
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.12, 0.14, 22), goldMat);
      cup.position.y = 1.1;

      const wax = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.12, idx === 0 ? 1.16 : 1.02, 18),
        new THREE.MeshStandardMaterial({
          color: 0xf4e4c4,
          emissive: 0x5c3412,
          emissiveIntensity: 0.2,
          roughness: 0.72,
        })
      );
      wax.position.y = idx === 0 ? 1.7 : 1.63;

      const flameY = idx === 0 ? 2.4 : 2.26;
      const flame = new THREE.Mesh(
        new THREE.ConeGeometry(0.072, 0.28, 10),
        new THREE.MeshBasicMaterial({ color: 0xfff5c4 })
      );
      flame.position.y = flameY;

      const glow = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: warmGlowTex,
          color: 0xffaa3b,
          transparent: true,
          opacity: 0.88,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      glow.position.y = flameY + 0.04;
      glow.scale.set(1.26, 1.26, 1);

      cGroup.add(foot, shaft, collar, cup, wax, flame, glow);
      candlesGroup.add(cGroup);
      flameSprites.push(glow);
      flameCones.push(flame);
    });

    // Floating Glowing Crimson Heart
    const floatingHeart = createHeartMesh();
    floatingHeart.scale.setScalar(0.5);
    root.add(floatingHeart);

    // Subtle drifting loose petals
    const driftingPetals: { mesh: THREE.Mesh; speed: number; sway: number; baseX: number }[] = [];
    for (let i = 0; i < 6; i++) {
      const mp = new THREE.Mesh(fallenGeo, petalMat);
      mp.scale.setScalar(0.52 + Math.random() * 0.2);
      const bx = (Math.random() - 0.5) * 6.2;
      mp.position.set(bx, Math.random() * 4.4, (Math.random() - 0.5) * 3.8);
      root.add(mp);
      driftingPetals.push({ mesh: mp, speed: 0.2 + Math.random() * 0.14, sway: Math.random() * Math.PI * 2, baseX: bx });
    }

    // Soft stardust particles
    const dustCount = 110;
    const dustPos = new Float32Array(dustCount * 3);
    const dustColors = new Float32Array(dustCount * 3);
    const cGold = new THREE.Color(0xffe099);
    const cPink = new THREE.Color(0xff8cb8);
    for (let i = 0; i < dustCount; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 0.2 + Math.random() * 2.2;
      dustPos[i * 3] = Math.cos(a) * r;
      dustPos[i * 3 + 1] = 0.4 + Math.random() * 3.6;
      dustPos[i * 3 + 2] = Math.sin(a) * r;
      const c = Math.random() < 0.48 ? cGold : cPink;
      dustColors[i * 3] = c.r;
      dustColors[i * 3 + 1] = c.g;
      dustColors[i * 3 + 2] = c.b;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    dustGeo.setAttribute('color', new THREE.BufferAttribute(dustColors, 3));
    const dustPoints = new THREE.Points(
      dustGeo,
      new THREE.PointsMaterial({
        size: 0.13,
        map: pinkDustTex,
        vertexColors: true,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    root.add(dustPoints);

    window.addEventListener('resize', frameCamera);

    let raf = 0;
    let last = performance.now();
    let elapsed = 0;
    let uiShown = false;

    const animate = (ts: number) => {
      raf = requestAnimationFrame(animate);
      const dt = Math.min(0.033, (ts - last) / 1000 || 0.016);
      last = ts;
      elapsed += dt;

      const openBook = easeInOutCubic((elapsed - 0.2) / 1.5);
      const risePedestal = easeOutCubic((elapsed - 0.8) / 1.2);
      const growStem = easeOutCubic((elapsed - 1.2) / 1.5);
      const riseCandles = easeOutCubic((elapsed - 1.0) / 1.3);
      const domeLower = easeOutCubic((elapsed - 1.8) / 1.6);
      const bloom = easeInOutCubic((elapsed - 1.9) / 2.4);
      const heartIn = easeOutCubic((elapsed - 3.2) / 1.0);

      if (!uiShown && elapsed > 2.2) {
        uiShown = true;
        setUiVisible(true);
      }

      const fold = (1 - openBook) * 0.9;
      leftHinge.rotation.z = -fold;
      rightHinge.rotation.z = fold;

      pedestalGroup.scale.setScalar(0.25 + 0.75 * risePedestal);
      pedestalGroup.position.y = -0.3 + 0.32 * risePedestal;
      candlesGroup.position.y = (1 - riseCandles) * -1.35;
      candlesGroup.visible = riseCandles > 0.02;

      stemGroup.scale.setScalar(Math.max(0.001, growStem));
      stemGroup.position.y = 0.44 * (1 - growStem);

      roseHead.scale.setScalar(Math.max(0.001, easeOutCubic((elapsed - 1.5) / 1.3)));
      roseHead.position.y = 2.28 + Math.sin(elapsed * 1.1) * 0.02;
      for (let i = 0; i < petalPivots.length; i++) {
        const pp = petalPivots[i];
        const localBloom = easeInOutCubic((bloom - pp.delay) / 0.6);
        pp.pivot.rotation.x = pp.closedTilt + (pp.openTilt - pp.closedTilt) * localBloom;
      }

      domeGroup.visible = domeLower > 0.02;
      domeGroup.position.y = 0.45 + (1 - domeLower) * 3.2;
      glassMat.opacity = 0.65 * domeLower;
      innerAura.material.opacity = 0.22 * domeLower;

      floatingHeart.visible = heartIn > 0.02;
      floatingHeart.scale.setScalar(0.48 * heartIn);
      const orbitA = elapsed * 0.52;
      floatingHeart.position.set(
        Math.cos(orbitA) * 0.95,
        1.68 + Math.sin(elapsed * 1.8) * 0.15,
        Math.sin(orbitA) * 0.82
      );
      floatingHeart.rotation.y = -orbitA + Math.PI / 2;

      flameSprites.forEach((sp, i) => {
        const f = 1 + Math.sin(elapsed * 10 + i * 2.1) * 0.1 + Math.cos(elapsed * 15 + i) * 0.04;
        sp.scale.set(1.22 * f, 1.28 * f, 1);
        flameCones[i].scale.set(1, 0.94 + 0.14 * f, 1);
      });

      warmCenterLight.intensity = 1.55 * riseCandles + Math.sin(elapsed * 11) * 0.14;

      driftingPetals.forEach((dp) => {
        dp.mesh.position.y -= dt * dp.speed;
        dp.mesh.position.x = dp.baseX + Math.sin(elapsed * 0.8 + dp.sway) * 0.32;
        dp.mesh.rotation.x += dt * 0.36;
        dp.mesh.rotation.z += dt * 0.25;
        if (dp.mesh.position.y < -0.5) dp.mesh.position.y = 4.4;
      });

      const pAttr = dustGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < dustCount; i++) {
        let py = pAttr.getY(i) + dt * (0.075 + (i % 4) * 0.025);
        if (py > 4.0) py = 0.4;
        pAttr.setY(i, py);
      }
      pAttr.needsUpdate = true;
      dustPoints.rotation.y = elapsed * 0.05;

      root.rotation.y = Math.sin(elapsed * 0.22) * 0.12;

      controls.update();
      renderer.render(scene, camera);
    };

    raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', frameCamera);
      controls.dispose();
      renderer.dispose();
      petalTex.dispose();
      leafTex.dispose();
      pageTex.dispose();
      coverTex.dispose();
      warmGlowTex.dispose();
      pinkDustTex.dispose();
      glassTex.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const renderFormattedParagraph = (text: string, idx: number) => {
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return (
      <p key={idx}>
        {parts.map((part, i) =>
          part.startsWith('**') && part.endsWith('**') ? (
            <strong key={i} className="font-semibold text-rose-200">
              {part.slice(2, -2)}
            </strong>
          ) : (
            <span key={i}>{part}</span>
          )
        )}
      </p>
    );
  };

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.7 }}
      className="relative h-[100dvh] w-full overflow-hidden bg-[radial-gradient(circle_at_50%_46%,#240612_0%,#080207_64%,#000000_100%)]"
    >
      <div ref={mountRef} className="absolute inset-0 h-full w-full cursor-grab active:cursor-grabbing" />

      <div className="pointer-events-none relative z-10 flex h-full w-full flex-col items-center justify-between px-4 pb-5 pt-4 sm:pb-6 sm:pt-5">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: uiVisible ? 1 : 0, y: uiVisible ? 0 : -10 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-lg text-center"
        >
          <div className="mb-0.5 flex items-center justify-center gap-3 text-[10px] font-medium uppercase tracking-[0.28em] text-amber-200/90 sm:text-xs">
            <span className="h-px w-6 bg-amber-200/40" />
            <span>Chapter Terakhir</span>
            <span className="h-px w-6 bg-amber-200/40" />
          </div>
          <h2 className="font-serif text-[clamp(1.3rem,3.4vw,2.05rem)] font-semibold bg-gradient-to-br from-amber-50 via-amber-200 to-rose-300 bg-clip-text text-transparent">
            Untuk {BIRTHDAY_CONFIG.name}
          </h2>
          <div className="relative mt-1 flex min-h-[2.2rem] items-center justify-center">
            <AnimatePresence mode="wait">
              <motion.p
                key={storyIdx}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                className="font-cormorant text-[clamp(1.02rem,2.3vw,1.3rem)] italic text-amber-50/92 drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]"
              >
                {ROSE_STORY_LINES[storyIdx]}
              </motion.p>
            </AnimatePresence>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: uiVisible ? 1 : 0, y: uiVisible ? 0 : 12 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-auto flex flex-col items-center gap-2"
        >
          <span className="rounded-full border border-white/10 bg-[#0d050a]/72 px-3.5 py-1 text-[11px] tracking-wide text-amber-100/80 backdrop-blur-md">
            Geser atau cubit layar untuk melihat mawar dari sudut lain
          </span>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button variant="glassGold" size="sm" onClick={onBack}>
              <ArrowLeft className="h-4 w-4" />
              <span>Kembali</span>
            </Button>
            <Button variant="goldCrimson" size="default" onClick={() => setLetterOpen(true)}>
              <BookOpen className="h-4 w-4" />
              <span>Baca Pesan Terakhir</span>
            </Button>
          </div>
        </motion.div>
      </div>

      <Dialog open={letterOpen} onOpenChange={setLetterOpen}>
        <DialogContent className="custom-scroll max-h-[84dvh] max-w-xl overflow-y-auto border-amber-300/40 bg-gradient-to-br from-[#1d0b12]/96 to-[#0f060a]/98 p-6 shadow-[0_28px_80px_rgba(0,0,0,0.82),0_0_50px_rgba(224,40,76,0.24)] sm:p-9">
          <div className="mx-auto mb-1 h-px w-16 bg-gradient-to-r from-transparent via-amber-300/70 to-transparent" />
          <DialogTitle className="text-center font-serif text-[clamp(1.4rem,3.6vw,1.95rem)] font-semibold text-amber-100">
            Untuk {BIRTHDAY_CONFIG.name},
          </DialogTitle>
          <div className="mt-2 flex flex-col gap-3.5 font-cormorant text-[clamp(1.08rem,2.4vw,1.28rem)] leading-relaxed text-amber-50/92">
            {BIRTHDAY_CONFIG.letterParagraphs.map(renderFormattedParagraph)}
          </div>
          <p className="mt-5 text-center font-serif text-base font-medium tracking-wide text-amber-200/95">
            Dari aku, yang senang bisa kenal kamu.
          </p>
          <div className="mt-5 flex justify-center">
            <Button variant="goldCrimson" size="sm" onClick={() => setLetterOpen(false)}>
              Tutup Surat
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </motion.section>
  );
}
