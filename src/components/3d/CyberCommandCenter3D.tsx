import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import {
  createRealEarthTexture,
  DEFENSE_HUBS,
  createSecurityPinSpriteTexture,
  latLonToSpherePos,
} from "./RealEarthTexture";

// Red and Black Light Theme Cybersecurity Palette
const PALETTE = {
  deepBlack: 0x0a0a0a,
  midnightNavy: 0xf1f5f9,
  midnightBlue: 0x1e293b,
  darkCrimson: 0x991b1b,
  neonRed: 0xdc2626,
  coralRed: 0xdc2626,
  electricBlue: 0x0a0a0a,
  electricCyan: 0xdc2626,
  cyanBlue: 0xb91c1c,
  deepBlue: 0x111827,
  tealGreen: 0x059669,
  amber: 0xd97706,
  softWhite: 0xffffff,
  slateBlue: 0x475569,
};

export function CyberCommandCenter3D() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webGLSupported, setWebGLSupported] = useState(true);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof window === "undefined") return;

    // Check WebGL availability
    try {
      const testCanvas = document.createElement("canvas");
      const gl = testCanvas.getContext("webgl") || testCanvas.getContext("experimental-webgl");
      if (!gl) {
        setWebGLSupported(false);
        return;
      }
    } catch {
      setWebGLSupported(false);
      return;
    }

    // Scene Setup
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0xe5e7eb, 0.02);

    const camera = new THREE.PerspectiveCamera(
      45,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    camera.position.set(0, 2.2, 22);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setClearColor(0xe5e7eb, 0.98);
    container.appendChild(renderer.domElement);

    // Mouse Tracking for Parallax
    const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
    const handleMouseMove = (e: MouseEvent) => {
      mouse.targetX = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.targetY = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener("mousemove", handleMouseMove, { passive: true });

    // -------------------------------------------------------------------------
    // 1. Cinematic Merged Red-to-Blue Lighting System
    // -------------------------------------------------------------------------
    const ambientLight = new THREE.AmbientLight(PALETTE.softWhite, 0.65);
    scene.add(ambientLight);

    // Left Side: Crimson & Neon Red Threat Illumination
    const threatLight = new THREE.PointLight(PALETTE.neonRed, 3.8, 35);
    threatLight.position.set(-14, 4, 6);
    scene.add(threatLight);

    const crimsonBackdrop = new THREE.DirectionalLight(PALETTE.darkCrimson, 1.8);
    crimsonBackdrop.position.set(-10, -5, -8);
    scene.add(crimsonBackdrop);

    // Right Side: Electric Blue & Cyan AI Defense Illumination
    const aiKeyLight = new THREE.DirectionalLight(PALETTE.electricBlue, 2.6);
    aiKeyLight.position.set(12, 14, 10);
    scene.add(aiKeyLight);

    const cyanPointLight = new THREE.PointLight(PALETTE.cyanBlue, 3.2, 28);
    cyanPointLight.position.set(8, 2, 4);
    scene.add(cyanPointLight);

    // Center Shield Light (Deep Blue / Cyan)
    const shieldGlowLight = new THREE.PointLight(PALETTE.deepBlue, 3.5, 18);
    shieldGlowLight.position.set(-3.2, 0.5, 3.8);
    scene.add(shieldGlowLight);

    // -------------------------------------------------------------------------
    // 2. 3D Digital Globe & Neural Network Web
    // -------------------------------------------------------------------------
    const globeGroup = new THREE.Group();
    globeGroup.position.set(6.8, -0.4, -4);
    scene.add(globeGroup);

    // Real Earth Sphere with Red Continents & White Oceans
    const globeGeo = new THREE.SphereGeometry(4.4, 64, 64);
    const realEarthTex = createRealEarthTexture(2048, 1024);
    const globeMat = new THREE.MeshStandardMaterial({
      map: realEarthTex,
      roughness: 0.35,
      metalness: 0.1,
    });
    const globeMesh = new THREE.Mesh(globeGeo, globeMat);
    globeMesh.rotation.z = THREE.MathUtils.degToRad(23.4);
    globeGroup.add(globeMesh);

    // 3D Real Security Location Markers on Earth Globe
    const pinSpriteTexture = createSecurityPinSpriteTexture();
    const pinMaterial = new THREE.SpriteMaterial({
      map: pinSpriteTexture,
      transparent: true,
      depthTest: true,
    });

    const pinsGroup = new THREE.Group();
    const pinRings: THREE.Mesh[] = [];

    DEFENSE_HUBS.forEach((hub) => {
      const pos = latLonToSpherePos(hub.lat, hub.lon, 4.4);
      const normal = pos.clone().normalize();

      // 1. Standing 3D needle / anchor cone pointing into the Earth
      const coneGeo = new THREE.ConeGeometry(hub.isPrimary ? 0.08 : 0.05, 0.35, 16);
      const coneMat = new THREE.MeshBasicMaterial({
        color: hub.isPrimary ? 0xdc2626 : 0x0a0a0a,
      });
      const cone = new THREE.Mesh(coneGeo, coneMat);
      cone.position.copy(pos.clone().add(normal.clone().multiplyScalar(0.175)));
      cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal);
      pinsGroup.add(cone);

      // 2. Real Security Location Marker Billboard Sprite
      const sprite = new THREE.Sprite(pinMaterial);
      const spriteScale = hub.isPrimary ? 0.85 : 0.6;
      sprite.scale.set(spriteScale, spriteScale, 1);
      sprite.center.set(0.5, 0.08); // Anchor at the tip of the needle
      sprite.position.copy(pos.clone().add(normal.clone().multiplyScalar(0.35)));
      pinsGroup.add(sprite);

      // 3. Ground contact pulse ring on Earth surface
      const ringGeo = new THREE.RingGeometry(0.12, hub.isPrimary ? 0.25 : 0.18, 24);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xdc2626,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.65,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.position.copy(pos.clone().add(normal.clone().multiplyScalar(0.02)));
      ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal);
      pinsGroup.add(ring);
      pinRings.push(ring);
    });

    globeMesh.add(pinsGroup);

    // Atmospheric Glow Outer Shell
    const atmoGeo = new THREE.SphereGeometry(4.48, 48, 48);
    const atmoMat = new THREE.MeshBasicMaterial({
      color: 0xdc2626,
      transparent: true,
      opacity: 0.1,
      side: THREE.BackSide,
    });
    const atmoMesh = new THREE.Mesh(atmoGeo, atmoMat);
    globeGroup.add(atmoMesh);

    // Neural Network Node Point Cloud on Globe
    const globePointsCount = 800;
    const globePointsGeo = new THREE.BufferGeometry();
    const globePointsPos = new Float32Array(globePointsCount * 3);
    const globePointsColors = new Float32Array(globePointsCount * 3);

    for (let i = 0; i < globePointsCount; i++) {
      const u = Math.random();
      const v = Math.random();
      const theta = u * 2.0 * Math.PI;
      const phi = Math.acos(2.0 * v - 1.0);
      const r = 4.5 + (Math.random() - 0.5) * 0.25;
      const x = r * Math.sin(phi) * Math.cos(theta);
      const y = r * Math.sin(phi) * Math.sin(theta);
      const z = r * Math.cos(phi);

      globePointsPos[i * 3] = x;
      globePointsPos[i * 3 + 1] = y;
      globePointsPos[i * 3 + 2] = z;

      // Initial Electric Cyan
      globePointsColors[i * 3] = 0.0;
      globePointsColors[i * 3 + 1] = 0.83;
      globePointsColors[i * 3 + 2] = 1.0;
    }
    globePointsGeo.setAttribute("position", new THREE.BufferAttribute(globePointsPos, 3));
    globePointsGeo.setAttribute("color", new THREE.BufferAttribute(globePointsColors, 3));

    const globePointsMat = new THREE.PointsMaterial({
      size: 0.09,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
    });
    const globePoints = new THREE.Points(globePointsGeo, globePointsMat);
    globeGroup.add(globePoints);

    // Latitudinal / Orbital Network Data Rings
    const orbitRingGeo = new THREE.RingGeometry(5.0, 5.08, 64);
    const orbitRingMat = new THREE.MeshBasicMaterial({
      color: PALETTE.electricCyan,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.35,
    });
    const orbitRing1 = new THREE.Mesh(orbitRingGeo, orbitRingMat);
    orbitRing1.rotation.x = Math.PI / 3;
    globeGroup.add(orbitRing1);

    const orbitRing2 = new THREE.Mesh(orbitRingGeo, orbitRingMat.clone());
    orbitRing2.rotation.x = -Math.PI / 4;
    orbitRing2.rotation.y = Math.PI / 6;
    globeGroup.add(orbitRing2);

    // Dynamic 3D Network Lines (Attack vectors -> AI analysis -> Secure paths)
    const netLinesCount = 35;
    const netLinesGeo = new THREE.BufferGeometry();
    const netLinesPos = new Float32Array(netLinesCount * 2 * 3);
    for (let l = 0; l < netLinesCount; l++) {
      const idx1 = Math.floor(Math.random() * globePointsCount) * 3;
      const idx2 = Math.floor(Math.random() * globePointsCount) * 3;
      const pIdx = l * 6;
      netLinesPos[pIdx] = globePointsPos[idx1] ?? 0;
      netLinesPos[pIdx + 1] = globePointsPos[idx1 + 1] ?? 0;
      netLinesPos[pIdx + 2] = globePointsPos[idx1 + 2] ?? 0;
      netLinesPos[pIdx + 3] = globePointsPos[idx2] ?? 0;
      netLinesPos[pIdx + 4] = globePointsPos[idx2 + 1] ?? 0;
      netLinesPos[pIdx + 5] = globePointsPos[idx2 + 2] ?? 0;
    }
    netLinesGeo.setAttribute("position", new THREE.BufferAttribute(netLinesPos, 3));
    const netLinesMat = new THREE.LineBasicMaterial({
      color: PALETTE.electricCyan,
      transparent: true,
      opacity: 0.45,
      blending: THREE.AdditiveBlending,
    });
    const netLinesMesh = new THREE.LineSegments(netLinesGeo, netLinesMat);
    globeGroup.add(netLinesMesh);

    // -------------------------------------------------------------------------
    // 3. Floating 3D Multi-Layer Digital Shield with Real Security Animation
    // -------------------------------------------------------------------------
    const shieldGroup = new THREE.Group();
    shieldGroup.position.set(-3.2, 0.5, 3.2);
    scene.add(shieldGroup);

    // Precise Contour Generator for Armor Plating
    const createShieldContour = (scale = 1.0) => {
      const s = new THREE.Shape();
      s.moveTo(0 * scale, 2.75 * scale);
      s.lineTo(1.15 * scale, 2.9 * scale);
      s.quadraticCurveTo(2.45 * scale, 2.45 * scale, 2.5 * scale, 0.6 * scale);
      s.quadraticCurveTo(2.35 * scale, -1.85 * scale, 0 * scale, -3.25 * scale);
      s.quadraticCurveTo(-2.35 * scale, -1.85 * scale, -2.5 * scale, 0.6 * scale);
      s.quadraticCurveTo(-2.45 * scale, 2.45 * scale, -1.15 * scale, 2.9 * scale);
      s.closePath();
      return s;
    };

    // Layer A: Outer Heavy Armor Rim (Obsidian Titanium Frame)
    const shieldOuterShape = createShieldContour(1.0);
    const shieldExtrudeSettings: THREE.ExtrudeGeometryOptions = {
      depth: 0.38,
      bevelEnabled: true,
      bevelSegments: 5,
      steps: 2,
      bevelSize: 0.14,
      bevelThickness: 0.14,
    };
    const shieldGeo = new THREE.ExtrudeGeometry(shieldOuterShape, shieldExtrudeSettings);
    shieldGeo.center();

    const shieldMat = new THREE.MeshPhysicalMaterial({
      color: 0x0a0a0a,
      metalness: 0.94,
      roughness: 0.16,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      reflectivity: 0.9,
    });
    const shieldMesh = new THREE.Mesh(shieldGeo, shieldMat);
    shieldGroup.add(shieldMesh);

    // Outer Neon Glowing Wireframe
    const shieldEdges = new THREE.EdgesGeometry(shieldGeo);
    const shieldLineMat = new THREE.LineBasicMaterial({
      color: 0xdc2626,
      linewidth: 2,
      transparent: true,
      opacity: 0.85,
    });
    const shieldWireframe = new THREE.LineSegments(shieldEdges, shieldLineMat);
    shieldGroup.add(shieldWireframe);

    // Layer B: Recessed Inner Core Plate (Ruby Crimson Fire)
    const shieldInnerShape = createShieldContour(0.86);
    const corePlateGeo = new THREE.ExtrudeGeometry(shieldInnerShape, {
      depth: 0.22,
      bevelEnabled: true,
      bevelSegments: 4,
      steps: 1,
      bevelSize: 0.08,
      bevelThickness: 0.08,
    });
    corePlateGeo.center();

    const corePlateMat = new THREE.MeshPhysicalMaterial({
      color: 0xdc2626,
      emissive: 0x991b1b,
      emissiveIntensity: 0.35,
      metalness: 0.55,
      roughness: 0.25,
      clearcoat: 1.0,
      clearcoatRoughness: 0.12,
      transmission: 0.2,
      thickness: 0.4,
    });
    const corePlateMesh = new THREE.Mesh(corePlateGeo, corePlateMat);
    corePlateMesh.position.set(0, 0, 0.14);
    shieldGroup.add(corePlateMesh);

    const innerEdges = new THREE.EdgesGeometry(corePlateGeo);
    const innerWireframe = new THREE.LineSegments(innerEdges, shieldLineMat);
    innerWireframe.position.set(0, 0, 0.14);
    shieldGroup.add(innerWireframe);

    // Layer C: Central Ballistic Chevron Spine (Faceted Ridge)
    const spineGeo = new THREE.ConeGeometry(0.18, 5.2, 4);
    const spineMat = new THREE.MeshStandardMaterial({
      color: 0x171717,
      metalness: 0.95,
      roughness: 0.12,
      emissive: 0xdc2626,
      emissiveIntensity: 0.15,
    });
    const spineMesh = new THREE.Mesh(spineGeo, spineMat);
    spineMesh.rotation.y = Math.PI / 4;
    spineMesh.position.set(0, -0.1, 0.28);
    shieldGroup.add(spineMesh);

    // Layer D: Hexagonal Cyber Grid Energy Lattice
    const forcefieldGeo = new THREE.CircleGeometry(2.7, 6);
    const forcefieldMat = new THREE.MeshBasicMaterial({
      color: 0xdc2626,
      wireframe: true,
      transparent: true,
      opacity: 0.35,
    });
    const forcefield = new THREE.Mesh(forcefieldGeo, forcefieldMat);
    forcefield.position.set(0, 0, 0.26);
    shieldGroup.add(forcefield);

    // Digital Circuit Branch Traces
    const tracesPoints: THREE.Vector3[] = [
      new THREE.Vector3(0, 0.5, 0.3), new THREE.Vector3(1.2, 1.4, 0.26),
      new THREE.Vector3(1.2, 1.4, 0.26), new THREE.Vector3(1.8, 1.2, 0.22),
      new THREE.Vector3(0, 0.5, 0.3), new THREE.Vector3(-1.2, 1.4, 0.26),
      new THREE.Vector3(-1.2, 1.4, 0.26), new THREE.Vector3(-1.8, 1.2, 0.22),
      new THREE.Vector3(0, -0.6, 0.3), new THREE.Vector3(1.0, -1.5, 0.24),
      new THREE.Vector3(1.0, -1.5, 0.24), new THREE.Vector3(0, -2.6, 0.2),
      new THREE.Vector3(0, -0.6, 0.3), new THREE.Vector3(-1.0, -1.5, 0.24),
      new THREE.Vector3(-1.0, -1.5, 0.24), new THREE.Vector3(0, -2.6, 0.2),
    ];
    const tracesGeo = new THREE.BufferGeometry().setFromPoints(tracesPoints);
    const tracesMat = new THREE.LineBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.5,
    });
    const circuitTracesMesh = new THREE.LineSegments(tracesGeo, tracesMat);
    shieldGroup.add(circuitTracesMesh);

    // 3D Padlock Emblem (Inside Shield)
    const lockGroup = new THREE.Group();
    lockGroup.position.set(0, 0, 0.38);
    shieldGroup.add(lockGroup);

    // Padlock Chamfered Obsidian Body
    const lockBodyGeo = new THREE.BoxGeometry(0.95, 0.82, 0.32);
    const lockBodyMat = new THREE.MeshStandardMaterial({
      color: 0x0a0a0a,
      metalness: 0.95,
      roughness: 0.15,
      emissive: 0xdc2626,
      emissiveIntensity: 0.3,
    });
    const lockBodyMesh = new THREE.Mesh(lockBodyGeo, lockBodyMat);
    lockGroup.add(lockBodyMesh);

    // Motorized Solid Titanium Shackle
    const shackleGeo = new THREE.TorusGeometry(0.4, 0.08, 16, 32, Math.PI);
    const shackleMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 0.98,
      roughness: 0.08,
      emissive: 0xdc2626,
      emissiveIntensity: 0.2,
    });
    const shackleMesh = new THREE.Mesh(shackleGeo, shackleMat);
    shackleMesh.position.set(0, 0.46, 0);
    shackleMesh.rotation.z = Math.PI;
    lockGroup.add(shackleMesh);

    // Laser Keyhole
    const keyholeGeo = new THREE.CylinderGeometry(0.065, 0.065, 0.22, 16);
    const keyholeMat = new THREE.MeshBasicMaterial({ color: 0xdc2626 });
    const keyhole = new THREE.Mesh(keyholeGeo, keyholeMat);
    keyhole.rotation.x = Math.PI / 2;
    keyhole.position.set(0, -0.04, 0.17);
    lockGroup.add(keyhole);

    // Volumetric Core Light
    const lockCoreLight = new THREE.PointLight(0xdc2626, 2.5, 6);
    lockCoreLight.position.set(0, 0, 0.5);
    lockGroup.add(lockCoreLight);

    // Dual Gyroscopic Orbital Defense Rings
    const gyroRing1Geo = new THREE.TorusGeometry(3.6, 0.035, 16, 80);
    const gyroRing1Mat = new THREE.MeshBasicMaterial({
      color: 0xdc2626,
      transparent: true,
      opacity: 0.55,
    });
    const gyroRing1 = new THREE.Mesh(gyroRing1Geo, gyroRing1Mat);
    gyroRing1.rotation.x = Math.PI / 5;
    gyroRing1.rotation.y = Math.PI / 10;
    shieldGroup.add(gyroRing1);

    const gyroRing2Geo = new THREE.TorusGeometry(3.9, 0.028, 16, 80);
    const gyroRing2Mat = new THREE.MeshBasicMaterial({
      color: 0x0a0a0a,
      transparent: true,
      opacity: 0.65,
    });
    const gyroRing2 = new THREE.Mesh(gyroRing2Geo, gyroRing2Mat);
    gyroRing2.rotation.x = -Math.PI / 5;
    gyroRing2.rotation.y = -Math.PI / 8;
    shieldGroup.add(gyroRing2);

    // Concentric Deflection Shockwave Rings
    const swGeo = new THREE.RingGeometry(0.5, 0.58, 36);
    const shockwaveMat1 = new THREE.MeshBasicMaterial({
      color: 0xdc2626,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.0,
    });
    const shockwaveRing1 = new THREE.Mesh(swGeo, shockwaveMat1);
    shockwaveRing1.position.set(0, 0, 0.42);
    shieldGroup.add(shockwaveRing1);

    const shockwaveRing2 = new THREE.Mesh(swGeo, shockwaveMat1.clone());
    shockwaveRing2.position.set(0, 0, 0.42);
    shieldGroup.add(shockwaveRing2);

    // -------------------------------------------------------------------------
    // 4. Floating Holographic Threat Indicators (URLs, Payloads, Hashes)
    // -------------------------------------------------------------------------
    interface ThreatSpriteData {
      sprite: THREE.Sprite;
      canvas: HTMLCanvasElement;
      ctx: CanvasRenderingContext2D;
      texture: THREE.CanvasTexture;
      baseTitle: string;
      baseDetail: string;
      baseX: number;
      baseY: number;
      baseZ: number;
    }

    const threatSprites: ThreatSpriteData[] = [];
    const threatConfigs = [
      {
        title: "MALICIOUS_APK",
        detail: "payload-stealer.apk (SHA-256)",
        x: -9.5,
        y: 3.8,
        z: 0.5,
      },
      {
        title: "PHISHING_URL",
        detail: "secure-login-portal.tk/verify",
        x: -8.0,
        y: -1.5,
        z: 1.5,
      },
      {
        title: "UNAUTHORIZED_UPI",
        detail: "fraud.collect@ybl [Flagged 1930]",
        x: 10.0,
        y: 4.2,
        z: -1.5,
      },
      {
        title: "DDOS_VECTOR",
        detail: "SYN Flood: 45.134.22.0/24",
        x: 10.5,
        y: -2.0,
        z: -2.0,
      },
    ];

    threatConfigs.forEach((cfg) => {
      const canvas = document.createElement("canvas");
      canvas.width = 512;
      canvas.height = 160;
      const ctx = canvas.getContext("2d")!;
      const texture = new THREE.CanvasTexture(canvas);
      const spriteMat = new THREE.SpriteMaterial({
        map: texture,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
      });
      const sprite = new THREE.Sprite(spriteMat);
      sprite.position.set(cfg.x, cfg.y, cfg.z);
      sprite.scale.set(3.8, 1.2, 1);
      scene.add(sprite);

      threatSprites.push({
        sprite,
        canvas,
        ctx,
        texture,
        baseTitle: cfg.title,
        baseDetail: cfg.detail,
        baseX: cfg.x,
        baseY: cfg.y,
        baseZ: cfg.z,
      });
    });

    const updateThreatIndicator = (
      item: ThreatSpriteData,
      stage: number, // 1: Attack, 2: AI Detect, 3: Secure
      _elapsed: number
    ) => {
      const { ctx, canvas, texture, baseTitle, baseDetail } = item;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      let statusText = "STAGE 1: ATTACK DETECTED";
      let statusColor = "#FF4D5A"; // Coral Red
      let badgeBg = "rgba(255, 77, 90, 0.25)";

      if (stage === 2) {
        statusText = "STAGE 2: AI NEURAL SCANNING...";
        statusColor = "#FFB020"; // Amber
        badgeBg = "rgba(255, 176, 32, 0.25)";
      } else if (stage === 3) {
        statusText = "STAGE 3: VERIFIED & SECURED";
        statusColor = "#00E5A8"; // Teal Green
        badgeBg = "rgba(0, 229, 168, 0.25)";
      }

      // Background HUD card
      ctx.fillStyle = "rgba(11, 31, 58, 0.82)";
      ctx.strokeStyle = statusColor;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(8, 8, canvas.width - 16, canvas.height - 16, 12);
      ctx.fill();
      ctx.stroke();

      // Top Tag
      ctx.fillStyle = badgeBg;
      ctx.beginPath();
      ctx.roundRect(24, 20, 260, 30, 6);
      ctx.fill();

      ctx.font = "bold 16px 'Space Grotesk', monospace, sans-serif";
      ctx.fillStyle = statusColor;
      ctx.fillText(statusText, 34, 41);

      // Title & Detail
      ctx.font = "bold 22px 'Space Grotesk', monospace, sans-serif";
      ctx.fillStyle = "#EAF3FF";
      ctx.fillText(baseTitle, 24, 85);

      ctx.font = "16px monospace, sans-serif";
      ctx.fillStyle = "#8FA8C7";
      ctx.fillText(baseDetail, 24, 118);

      // Cyber Corner Accents
      ctx.fillStyle = statusColor;
      ctx.fillRect(8, 8, 14, 4);
      ctx.fillRect(8, 8, 4, 14);
      ctx.fillRect(canvas.width - 22, 8, 14, 4);
      ctx.fillRect(canvas.width - 12, 8, 4, 14);

      texture.needsUpdate = true;
    };

    // -------------------------------------------------------------------------
    // 5. Server Towers & Digital Circuit Ground
    // -------------------------------------------------------------------------
    const groundGroup = new THREE.Group();
    groundGroup.position.set(0, -6.5, 0);
    scene.add(groundGroup);

    // Perspective Circuit Grid Helper
    const gridHelper = new THREE.GridHelper(60, 60, PALETTE.electricCyan, PALETTE.midnightBlue);
    gridHelper.position.y = 0;
    const gridMat = gridHelper.material as THREE.Material;
    gridMat.transparent = true;
    gridMat.opacity = 0.22;
    groundGroup.add(gridHelper);

    // 3D Server Towers
    const towerGeo = new THREE.BoxGeometry(0.8, 4.0, 0.8);
    const serverTowers: THREE.Mesh[] = [];
    const towerPositions = [
      [-14, 2.0, -6],
      [-12, 3.0, -8],
      [-8.5, 1.8, -10],
      [11, 2.5, -7],
      [13, 3.2, -9],
      [9.5, 2.0, -11],
    ];

    towerPositions.forEach((pos) => {
      const towerMat = new THREE.MeshStandardMaterial({
        color: PALETTE.midnightBlue,
        metalness: 0.8,
        roughness: 0.3,
      });
      const tower = new THREE.Mesh(towerGeo, towerMat);
      tower.position.set(pos[0]!, pos[1]!, pos[2]!);
      groundGroup.add(tower);
      serverTowers.push(tower);

      // Status LEDs on server racks
      for (let l = 0; l < 4; l++) {
        const ledGeo = new THREE.PlaneGeometry(0.12, 0.05);
        const ledMat = new THREE.MeshBasicMaterial({
          color: Math.random() > 0.3 ? PALETTE.electricCyan : PALETTE.tealGreen,
        });
        const led = new THREE.Mesh(ledGeo, ledMat);
        led.position.set(0, -1.2 + l * 0.7, 0.41);
        tower.add(led);
      }
    });

    // -------------------------------------------------------------------------
    // 6. Malicious Particles & Cyber Attack Trajectory Stream
    // -------------------------------------------------------------------------
    const attackCount = 850;
    const attackGeo = new THREE.BufferGeometry();
    const attackPositions = new Float32Array(attackCount * 3);
    const attackColors = new Float32Array(attackCount * 3);
    const attackVelocities: { x: number; y: number; z: number }[] = [];

    for (let i = 0; i < attackCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 12 + Math.random() * 8;
      const x = Math.cos(angle) * radius - 3.2;
      const y = (Math.random() - 0.5) * 10 + 0.5;
      const z = Math.sin(angle) * radius;

      attackPositions[i * 3] = x;
      attackPositions[i * 3 + 1] = y;
      attackPositions[i * 3 + 2] = z;

      // Initial Coral Red (#FF4D5A)
      attackColors[i * 3] = 1.0;
      attackColors[i * 3 + 1] = 0.3;
      attackColors[i * 3 + 2] = 0.35;

      const targetX = -3.2;
      const targetY = 0.5;
      const targetZ = 3.2;

      const dx = targetX - x;
      const dy = targetY - y;
      const dz = targetZ - z;
      const dist = Math.hypot(dx, dy, dz);
      const speed = 0.045 + Math.random() * 0.045;

      attackVelocities.push({
        x: (dx / dist) * speed,
        y: (dy / dist) * speed,
        z: (dz / dist) * speed,
      });
    }

    attackGeo.setAttribute("position", new THREE.BufferAttribute(attackPositions, 3));
    attackGeo.setAttribute("color", new THREE.BufferAttribute(attackColors, 3));

    const attackMat = new THREE.PointsMaterial({
      size: 0.16,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
    });
    const attackParticles = new THREE.Points(attackGeo, attackMat);
    scene.add(attackParticles);

    // -------------------------------------------------------------------------
    // 7. AI Scanning Radar Wave & Deflection Sparks
    // -------------------------------------------------------------------------
    const scanRingGeo = new THREE.RingGeometry(0.2, 0.45, 64);
    const scanRingMat = new THREE.MeshBasicMaterial({
      color: PALETTE.electricCyan,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending,
    });
    const scanRing = new THREE.Mesh(scanRingGeo, scanRingMat);
    scanRing.position.set(-3.2, 0.5, 3.2);
    scene.add(scanRing);

    // Deflection Sparks Buffer
    const sparksCount = 180;
    const sparksGeo = new THREE.BufferGeometry();
    const sparksPos = new Float32Array(sparksCount * 3);
    const sparksVel: { x: number; y: number; z: number; life: number }[] = [];
    for (let s = 0; s < sparksCount; s++) {
      sparksPos[s * 3] = -3.2;
      sparksPos[s * 3 + 1] = 0.5;
      sparksPos[s * 3 + 2] = 3.2;
      sparksVel.push({
        x: (Math.random() - 0.5) * 0.25,
        y: (Math.random() - 0.5) * 0.25,
        z: (Math.random() - 0.5) * 0.25,
        life: 0,
      });
    }
    sparksGeo.setAttribute("position", new THREE.BufferAttribute(sparksPos, 3));
    const sparksMat = new THREE.PointsMaterial({
      color: PALETTE.tealGreen,
      size: 0.16,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
    });
    const sparksPoints = new THREE.Points(sparksGeo, sparksMat);
    scene.add(sparksPoints);

    // Window Resize Handler
    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener("resize", handleResize);

    // -------------------------------------------------------------------------
    // 8. Continuous Animation Loop (Cyber Attack -> AI Detection -> Secure Shield)
    // -------------------------------------------------------------------------
    let animId: number;
    let clock = new THREE.Clock();
    let scanScale = 0.5;
    let scanOpacity = 0.8;
    let lastStage = -1;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const delta = clock.getDelta();
      const elapsed = clock.getElapsedTime();

      // Cycle Timing (24s loop: 0-8s Attack, 8-16s AI Detect, 16-24s Secure Shield)
      const cycleTime = elapsed % 24;
      let stage = 1;
      if (cycleTime >= 8 && cycleTime < 16) {
        stage = 2;
      } else if (cycleTime >= 16) {
        stage = 3;
      }

      // Update Floating Threat Indicator Textures periodically
      if (stage !== lastStage || Math.floor(elapsed * 2) % 6 === 0) {
        threatSprites.forEach((item) => {
          updateThreatIndicator(item, stage, elapsed);
        });
        lastStage = stage;
      }

      // Parallax Mouse Movement
      mouse.x += (mouse.targetX - mouse.x) * 0.04;
      mouse.y += (mouse.targetY - mouse.y) * 0.04;
      camera.position.x = mouse.x * 1.5;
      camera.position.y = 2.2 + mouse.y * 1.0;
      camera.lookAt(0, 0, 0);

      // Rotate Globe & Network
      globeGroup.rotation.y += 0.003;
      globePoints.rotation.y += 0.004;
      orbitRing1.rotation.z += 0.002;
      orbitRing2.rotation.z -= 0.0025;

      // Pulse Security Location Marker Rings on Earth Globe
      const pinRingScale = 1.0 + Math.sin(elapsed * 4) * 0.22;
      pinRings.forEach((ring) => {
        ring.scale.set(pinRingScale, pinRingScale, 1);
      });

      // Shield Undulation & Hover Motion
      shieldGroup.rotation.y = mouse.x * 0.22 + Math.sin(elapsed * 1.2) * 0.05;
      shieldGroup.rotation.x = -mouse.y * 0.12 + Math.cos(elapsed * 1.0) * 0.03;
      shieldGroup.position.y = 0.5 + Math.sin(elapsed * 1.5) * 0.16;

      // Gyroscopic Orbital Defense Rings Rotation
      gyroRing1.rotation.z += delta * 0.45;
      gyroRing2.rotation.z -= delta * 0.38;

      // Hexagonal Forcefield & Core Light Breathing
      forcefieldMat.opacity = 0.25 + Math.sin(elapsed * 3.5) * 0.15;
      lockCoreLight.intensity = 2.0 + Math.sin(elapsed * 5) * 0.8;

      // Deflection Shockwave Ripples (Expanding Defense Wave)
      const swPhase1 = (elapsed * 1.3) % 1.0;
      const swPhase2 = (elapsed * 1.3 + 0.5) % 1.0;
      shockwaveRing1.scale.set(0.8 + swPhase1 * 4.5, 0.8 + swPhase1 * 4.5, 1);
      shockwaveRing2.scale.set(0.8 + swPhase2 * 4.5, 0.8 + swPhase2 * 4.5, 1);
      shockwaveMat1.opacity = Math.max(0, (1.0 - swPhase1) * (stage === 3 ? 0.85 : 0.45));
      (shockwaveRing2.material as THREE.MeshBasicMaterial).opacity = Math.max(
        0,
        (1.0 - swPhase2) * (stage === 3 ? 0.85 : 0.45)
      );

      // Floating Threat Sprites slight bobbing
      threatSprites.forEach((item, idx) => {
        item.sprite.position.y = item.baseY + Math.sin(elapsed * 1.2 + idx) * 0.14;
      });

      // -----------------------------------------------------------------------
      // STAGE 1: Cyber Attack (Red/Orange particles, red threat lights)
      // STAGE 2: AI Detection (Cyan waves, Amber alerts, scanning pulse)
      // STAGE 3: Cyber Protection (Teal network, shield deflection, lock beam)
      // -----------------------------------------------------------------------
      const colAttr = attackGeo.attributes["color"] as THREE.BufferAttribute;
      const cArr = colAttr.array as Float32Array;

      if (stage === 1) {
        // Attack Stage: Threat light intense, network flashes red/orange
        threatLight.intensity = 3.2 + Math.sin(elapsed * 4) * 0.8;
        shieldGlowLight.intensity = 1.0;
        netLinesMat.color.setHex(PALETTE.coralRed);
        shieldLineMat.color.setHex(PALETTE.coralRed);
        lockCoreLight.color.setHex(0xdc2626);
        shackleMesh.rotation.y = Math.sin(elapsed * 4.0) * 0.22; // Vibrating under attack
        shackleMesh.position.y = 0.52;
      } else if (stage === 2) {
        // AI Detection Stage: Electric cyan scanning waves, amber alerts
        threatLight.intensity = 1.5;
        shieldGlowLight.intensity = 2.5;
        netLinesMat.color.setHex(PALETTE.amber);
        shieldLineMat.color.setHex(PALETTE.electricCyan);
        lockCoreLight.color.setHex(0x00d4ff);
        shackleMesh.rotation.y = Math.sin(elapsed * 2.0) * 0.08;
        shackleMesh.position.y = 0.49;
      } else {
        // Secure Shield Stage: Teal glow, locked shackle, secure perimeter
        threatLight.intensity = 0.4;
        shieldGlowLight.intensity = 4.5 + Math.sin(elapsed * 3) * 0.6;
        netLinesMat.color.setHex(PALETTE.tealGreen);
        shieldLineMat.color.setHex(PALETTE.tealGreen);
        lockCoreLight.color.setHex(0x059669);
        shackleMesh.rotation.y = 0; // firmly locked
        shackleMesh.position.y = 0.45;
      }

      // Scanning Radar Wave Animation
      scanScale += delta * (stage === 2 ? 5.5 : 3.0);
      scanOpacity = Math.max(0, 0.9 - scanScale / 6.5);
      scanRing.scale.set(scanScale, scanScale, scanScale);
      scanRingMat.opacity = scanOpacity;
      if (scanScale > 7.5) {
        scanScale = 0.2;
        scanOpacity = 0.9;
      }

      // Attack Particles Movement & Deflection
      const posAttr = attackGeo.attributes["position"] as THREE.BufferAttribute;
      const pArr = posAttr.array as Float32Array;

      for (let i = 0; i < attackCount; i++) {
        const idx = i * 3;
        const vel = attackVelocities[i]!;

        const px = (pArr[idx] ?? 0) + vel.x;
        const py = (pArr[idx + 1] ?? 0) + vel.y;
        const pz = (pArr[idx + 2] ?? 0) + vel.z;

        pArr[idx] = px;
        pArr[idx + 1] = py;
        pArr[idx + 2] = pz;

        // Particle Colors by Stage
        if (stage === 1) {
          // Coral Red / Orange
          cArr[idx] = 1.0;
          cArr[idx + 1] = 0.3;
          cArr[idx + 2] = 0.35;
        } else if (stage === 2) {
          // Amber
          cArr[idx] = 1.0;
          cArr[idx + 1] = 0.69;
          cArr[idx + 2] = 0.12;
        } else {
          // Secure Teal Green / Cyan
          cArr[idx] = 0.0;
          cArr[idx + 1] = 0.9;
          cArr[idx + 2] = 0.66;
        }

        // Distance to Shield Center (-3.2, 0.5, 3.2)
        const dx = px - -3.2;
        const dy = py - 0.5;
        const dz = pz - 3.2;
        const dist = Math.hypot(dx, dy, dz);

        // Shield Perimeter Collision
        if (dist < 2.5) {
          if (stage === 3) {
            // Deflect violently with sparks in Secure Shield stage
            const spIdx = (i % sparksCount) * 3;
            sparksPos[spIdx] = px;
            sparksPos[spIdx + 1] = py;
            sparksPos[spIdx + 2] = pz;
            sparksVel[i % sparksCount]!.life = 1.0;
          }

          // Reset particle to outer perimeter
          const angle = Math.random() * Math.PI * 2;
          const radius = 13 + Math.random() * 7;
          pArr[idx] = Math.cos(angle) * radius - 3.2;
          pArr[idx + 1] = (Math.random() - 0.5) * 8 + 0.5;
          pArr[idx + 2] = Math.sin(angle) * radius;
        }
      }
      posAttr.needsUpdate = true;
      colAttr.needsUpdate = true;

      // Update Deflection Sparks
      const spAttr = sparksGeo.attributes["position"] as THREE.BufferAttribute;
      const spArr = spAttr.array as Float32Array;
      for (let s = 0; s < sparksCount; s++) {
        const sIdx = s * 3;
        const v = sparksVel[s]!;
        if (v.life > 0) {
          spArr[sIdx] = (spArr[sIdx] ?? 0) + v.x;
          spArr[sIdx + 1] = (spArr[sIdx + 1] ?? 0) + v.y;
          spArr[sIdx + 2] = (spArr[sIdx + 2] ?? 0) + v.z;
          v.life -= delta * 1.8;
        }
      }
      spAttr.needsUpdate = true;

      renderer.render(scene, camera);
    };

    animate();

    // Cleanup
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("resize", handleResize);

      realEarthTex.dispose();
      pinSpriteTexture.dispose();
      pinMaterial.dispose();
      globeGeo.dispose();
      globeMat.dispose();
      atmoGeo.dispose();
      atmoMat.dispose();
      globePointsGeo.dispose();
      globePointsMat.dispose();
      orbitRingGeo.dispose();
      orbitRingMat.dispose();
      netLinesGeo.dispose();
      netLinesMat.dispose();
      shieldGeo.dispose();
      shieldMat.dispose();
      shieldEdges.dispose();
      shieldLineMat.dispose();
      corePlateGeo.dispose();
      corePlateMat.dispose();
      innerEdges.dispose();
      spineGeo.dispose();
      spineMat.dispose();
      tracesGeo.dispose();
      tracesMat.dispose();
      gyroRing1Geo.dispose();
      gyroRing1Mat.dispose();
      gyroRing2Geo.dispose();
      gyroRing2Mat.dispose();
      swGeo.dispose();
      shockwaveMat1.dispose();
      lockBodyGeo.dispose();
      lockBodyMat.dispose();
      shackleGeo.dispose();
      shackleMat.dispose();
      keyholeGeo.dispose();
      keyholeMat.dispose();
      forcefieldGeo.dispose();
      forcefieldMat.dispose();
      gridHelper.dispose();
      attackGeo.dispose();
      attackMat.dispose();
      scanRingGeo.dispose();
      scanRingMat.dispose();
      sparksGeo.dispose();
      sparksMat.dispose();
      threatSprites.forEach((s) => {
        s.texture.dispose();
        s.sprite.material.dispose();
      });
      renderer.dispose();

      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (!webGLSupported) {
    return (
      <div className="pointer-events-none fixed inset-0 z-0 bg-[#E5E7EB] print:hidden" />
    );
  }

  return (
    <>
      {/* 1. Hardware accelerated Three.js Canvas */}
      <div
        ref={containerRef}
        className="pointer-events-none fixed inset-0 z-0 h-full w-full overflow-hidden print:hidden"
        aria-hidden="true"
      />

      {/* 2. Soft Grey Contrast Overlay */}
      <div
        className="pointer-events-none fixed inset-0 z-0 bg-gradient-to-b from-gray-200/20 via-transparent to-gray-300/40 print:hidden"
        aria-hidden="true"
      />
    </>
  );
}
