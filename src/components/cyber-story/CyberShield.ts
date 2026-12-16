import * as THREE from "three";

/**
 * Realistic Multi-Layer 3D Cybersecurity Shield
 * Implemented in the Red & Black Light Theme Cybersecurity Palette:
 * - Outer Heavy Armor Frame: Obsidian Titanium (#0A0A0A) with specular bevels
 * - Inner Core Plate: Deep Ruby Crimson (#DC2626) with clearcoat reflection
 * - Central Faceted Ballistic Spine
 * - Hexagonal Cyber Defense Energy Lattice
 * - Sculpted Heavy 3D Padlock Core with Motorized Locking Shackle
 * - Dual Counter-Rotating Gyroscopic Defense Rings
 * - Concentric Shockwave Deflection Rings (Threat Deflection Animation)
 */
export class CyberShield {
  public group: THREE.Group;

  // Geometry & Meshes
  private outerFrameMesh: THREE.Mesh;
  private corePlateMesh: THREE.Mesh;
  private spineMesh: THREE.Mesh;
  private outerWireframe: THREE.LineSegments;
  private innerWireframe: THREE.LineSegments;
  private hexGridMesh: THREE.Mesh;
  private circuitTracesMesh: THREE.LineSegments;

  // Padlock Emblem
  private lockGroup: THREE.Group;
  private lockBodyMesh: THREE.Mesh;
  private shackleMesh: THREE.Mesh;
  private keyholeMesh: THREE.Mesh;
  private lockCoreLight: THREE.PointLight;

  // Gyroscopic Orbital Defense Rings
  private gyroGroup: THREE.Group;
  private gyroRing1: THREE.Mesh;
  private gyroRing2: THREE.Mesh;
  private gyroBeacons: THREE.Points;

  // Forcefield & Deflection Shockwave
  private forcefieldMesh: THREE.Mesh;
  private shockwaveRing1: THREE.Mesh;
  private shockwaveRing2: THREE.Mesh;

  // Materials for Dynamic State Updates
  private outerFrameMat: THREE.MeshPhysicalMaterial;
  private corePlateMat: THREE.MeshPhysicalMaterial;
  private wireframeMat: THREE.LineBasicMaterial;
  private hexGridMat: THREE.MeshBasicMaterial;
  private shackleMat: THREE.MeshStandardMaterial;
  private shockwaveMat: THREE.MeshBasicMaterial;

  constructor() {
    this.group = new THREE.Group();
    this.group.position.set(-2.5, 0.5, 3.0);

    // =========================================================================
    // 1. Precise Cybersecurity Shield Contour Paths
    // =========================================================================
    const createContour = (scale = 1.0) => {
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

    // -------------------------------------------------------------------------
    // Layer A: Outer Heavy Armor Rim (Obsidian Titanium Frame)
    // -------------------------------------------------------------------------
    const outerShape = createContour(1.0);
    const outerExtrudeSettings: THREE.ExtrudeGeometryOptions = {
      depth: 0.38,
      bevelEnabled: true,
      bevelSegments: 5,
      steps: 2,
      bevelSize: 0.14,
      bevelThickness: 0.14,
    };
    const outerGeo = new THREE.ExtrudeGeometry(outerShape, outerExtrudeSettings);
    outerGeo.center();

    this.outerFrameMat = new THREE.MeshPhysicalMaterial({
      color: 0x0a0a0a,
      metalness: 0.94,
      roughness: 0.16,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      reflectivity: 0.9,
    });
    this.outerFrameMesh = new THREE.Mesh(outerGeo, this.outerFrameMat);
    this.group.add(this.outerFrameMesh);

    // Outer Neon Wireframe Edge
    const outerEdges = new THREE.EdgesGeometry(outerGeo);
    this.wireframeMat = new THREE.LineBasicMaterial({
      color: 0xdc2626,
      linewidth: 2,
      transparent: true,
      opacity: 0.85,
    });
    this.outerWireframe = new THREE.LineSegments(outerEdges, this.wireframeMat);
    this.group.add(this.outerWireframe);

    // -------------------------------------------------------------------------
    // Layer B: Recessed Inner Core Plate (Ruby Crimson Fire)
    // -------------------------------------------------------------------------
    const innerShape = createContour(0.86);
    const innerExtrudeSettings: THREE.ExtrudeGeometryOptions = {
      depth: 0.22,
      bevelEnabled: true,
      bevelSegments: 4,
      steps: 1,
      bevelSize: 0.08,
      bevelThickness: 0.08,
    };
    const innerGeo = new THREE.ExtrudeGeometry(innerShape, innerExtrudeSettings);
    innerGeo.center();

    this.corePlateMat = new THREE.MeshPhysicalMaterial({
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
    this.corePlateMesh = new THREE.Mesh(innerGeo, this.corePlateMat);
    this.corePlateMesh.position.set(0, 0, 0.14);
    this.group.add(this.corePlateMesh);

    const innerEdges = new THREE.EdgesGeometry(innerGeo);
    this.innerWireframe = new THREE.LineSegments(innerEdges, this.wireframeMat);
    this.innerWireframe.position.set(0, 0, 0.14);
    this.group.add(this.innerWireframe);

    // -------------------------------------------------------------------------
    // Layer C: Central Ballistic Chevron Spine (Faceted Ridge)
    // -------------------------------------------------------------------------
    const spineGeo = new THREE.ConeGeometry(0.18, 5.2, 4);
    const spineMat = new THREE.MeshStandardMaterial({
      color: 0x171717,
      metalness: 0.95,
      roughness: 0.12,
      emissive: 0xdc2626,
      emissiveIntensity: 0.15,
    });
    this.spineMesh = new THREE.Mesh(spineGeo, spineMat);
    this.spineMesh.rotation.y = Math.PI / 4;
    this.spineMesh.position.set(0, -0.1, 0.28);
    this.group.add(this.spineMesh);

    // -------------------------------------------------------------------------
    // Layer D: Hexagonal Cyber Grid Energy Lattice
    // -------------------------------------------------------------------------
    const hexGeo = new THREE.CircleGeometry(2.7, 6);
    this.hexGridMat = new THREE.MeshBasicMaterial({
      color: 0xdc2626,
      wireframe: true,
      transparent: true,
      opacity: 0.35,
    });
    this.hexGridMesh = new THREE.Mesh(hexGeo, this.hexGridMat);
    this.hexGridMesh.position.set(0, 0, 0.26);
    this.group.add(this.hexGridMesh);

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
    this.circuitTracesMesh = new THREE.LineSegments(tracesGeo, tracesMat);
    this.group.add(this.circuitTracesMesh);

    // =========================================================================
    // 2. Heavy 3D Padlock & Cyber Emblem
    // =========================================================================
    this.lockGroup = new THREE.Group();
    this.lockGroup.position.set(0, 0, 0.38);
    this.group.add(this.lockGroup);

    // Padlock Chamfered Obsidian Body
    const lockBodyGeo = new THREE.BoxGeometry(0.95, 0.82, 0.32);
    const lockBodyMat = new THREE.MeshStandardMaterial({
      color: 0x0a0a0a,
      metalness: 0.95,
      roughness: 0.15,
      emissive: 0xdc2626,
      emissiveIntensity: 0.3,
    });
    this.lockBodyMesh = new THREE.Mesh(lockBodyGeo, lockBodyMat);
    this.lockGroup.add(this.lockBodyMesh);

    // Motorized Solid Titanium Shackle
    const shackleGeo = new THREE.TorusGeometry(0.4, 0.08, 16, 32, Math.PI);
    this.shackleMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 0.98,
      roughness: 0.08,
      emissive: 0xdc2626,
      emissiveIntensity: 0.2,
    });
    this.shackleMesh = new THREE.Mesh(shackleGeo, this.shackleMat);
    this.shackleMesh.position.set(0, 0.46, 0);
    this.shackleMesh.rotation.z = Math.PI;
    this.lockGroup.add(this.shackleMesh);

    // Pulsing Laser Keyhole
    const keyholeGeo = new THREE.CylinderGeometry(0.065, 0.065, 0.22, 16);
    const keyholeMat = new THREE.MeshBasicMaterial({ color: 0xdc2626 });
    this.keyholeMesh = new THREE.Mesh(keyholeGeo, keyholeMat);
    this.keyholeMesh.rotation.x = Math.PI / 2;
    this.keyholeMesh.position.set(0, -0.04, 0.17);
    this.lockGroup.add(this.keyholeMesh);

    // Volumetric Core Light inside Lock
    this.lockCoreLight = new THREE.PointLight(0xdc2626, 2.5, 5);
    this.lockCoreLight.position.set(0, 0, 0.5);
    this.lockGroup.add(this.lockCoreLight);

    // =========================================================================
    // 3. Dual Gyroscopic Defense Rings (Quantum Perimeter Field)
    // =========================================================================
    this.gyroGroup = new THREE.Group();
    this.group.add(this.gyroGroup);

    // Gyro Ring 1 (Tilted X=35°, Y=15°)
    const ring1Geo = new THREE.TorusGeometry(3.6, 0.035, 16, 80);
    const ring1Mat = new THREE.MeshBasicMaterial({
      color: 0xdc2626,
      transparent: true,
      opacity: 0.55,
    });
    this.gyroRing1 = new THREE.Mesh(ring1Geo, ring1Mat);
    this.gyroRing1.rotation.x = Math.PI / 5;
    this.gyroRing1.rotation.y = Math.PI / 10;
    this.gyroGroup.add(this.gyroRing1);

    // Gyro Ring 2 (Tilted X=-35°, Y=-20°)
    const ring2Geo = new THREE.TorusGeometry(3.9, 0.028, 16, 80);
    const ring2Mat = new THREE.MeshBasicMaterial({
      color: 0x0a0a0a,
      transparent: true,
      opacity: 0.65,
    });
    this.gyroRing2 = new THREE.Mesh(ring2Geo, ring2Mat);
    this.gyroRing2.rotation.x = -Math.PI / 5;
    this.gyroRing2.rotation.y = -Math.PI / 8;
    this.gyroGroup.add(this.gyroRing2);

    // Orbiting Defense Beacon Points
    const beaconCount = 36;
    const beaconGeo = new THREE.BufferGeometry();
    const beaconPos = new Float32Array(beaconCount * 3);
    for (let i = 0; i < beaconCount; i++) {
      const angle = (i / beaconCount) * Math.PI * 2;
      beaconPos[i * 3] = Math.cos(angle) * 3.6;
      beaconPos[i * 3 + 1] = Math.sin(angle) * 3.6;
      beaconPos[i * 3 + 2] = 0;
    }
    beaconGeo.setAttribute("position", new THREE.BufferAttribute(beaconPos, 3));
    const beaconMat = new THREE.PointsMaterial({
      color: 0xdc2626,
      size: 0.12,
      transparent: true,
      opacity: 0.85,
    });
    this.gyroBeacons = new THREE.Points(beaconGeo, beaconMat);
    this.gyroRing1.add(this.gyroBeacons);

    // =========================================================================
    // 4. Forcefield Barrier & Threat Deflection Shockwaves
    // =========================================================================
    const ffGeo = new THREE.CircleGeometry(3.4, 32);
    const ffMat = new THREE.MeshBasicMaterial({
      color: 0xdc2626,
      wireframe: true,
      transparent: true,
      opacity: 0.2,
    });
    this.forcefieldMesh = new THREE.Mesh(ffGeo, ffMat);
    this.forcefieldMesh.position.set(0, 0, -0.05);
    this.group.add(this.forcefieldMesh);

    // Concentric Deflection Shockwave Rings (Expand when threats hit)
    const swGeo = new THREE.RingGeometry(0.5, 0.58, 36);
    this.shockwaveMat = new THREE.MeshBasicMaterial({
      color: 0xdc2626,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.0,
    });
    this.shockwaveRing1 = new THREE.Mesh(swGeo, this.shockwaveMat);
    this.shockwaveRing1.position.set(0, 0, 0.42);
    this.group.add(this.shockwaveRing1);

    this.shockwaveRing2 = new THREE.Mesh(swGeo, this.shockwaveMat.clone());
    this.shockwaveRing2.position.set(0, 0, 0.42);
    this.group.add(this.shockwaveRing2);
  }

  /**
   * Continuous Cinematic Animation
   */
  public update(
    delta: number,
    elapsed: number,
    scrollProgress: number,
    mouseX: number,
    mouseY: number
  ) {
    // 1. Gyroscopic Ring Rotations
    this.gyroRing1.rotation.z += delta * 0.45;
    this.gyroRing2.rotation.z -= delta * 0.38;

    // 2. Realistic Hover Levitation & Parallax Motion
    this.group.rotation.y = mouseX * 0.22 + Math.sin(elapsed * 1.2) * 0.05;
    this.group.rotation.x = -mouseY * 0.12 + Math.cos(elapsed * 1.0) * 0.03;
    this.group.position.y = 0.5 + Math.sin(elapsed * 1.5) * 0.16;

    // 3. Hexagonal Grid & Core Laser Breathing
    const gridPulse = 0.25 + Math.sin(elapsed * 3.5) * 0.15;
    this.hexGridMat.opacity = gridPulse;
    this.lockCoreLight.intensity = 2.0 + Math.sin(elapsed * 5) * 0.8;

    // 4. Deflection Shockwave Ripples (Continuous outward pulse)
    const swPhase1 = (elapsed * 1.2) % 1.0;
    const swPhase2 = ((elapsed * 1.2) + 0.5) % 1.0;
    const swScale1 = 0.8 + swPhase1 * 4.5;
    const swScale2 = 0.8 + swPhase2 * 4.5;
    this.shockwaveRing1.scale.set(swScale1, swScale1, 1);
    this.shockwaveRing2.scale.set(swScale2, swScale2, 1);
    this.shockwaveMat.opacity = Math.max(0, (1.0 - swPhase1) * 0.6);
    (this.shockwaveRing2.material as THREE.MeshBasicMaterial).opacity = Math.max(
      0,
      (1.0 - swPhase2) * 0.6
    );

    // 5. Scroll Transformation & Multi-Stage State with Smooth Interpolation
    let targetScale = 0.68;
    let targetX = -6.0;
    let targetY = 1.0;
    let targetZ = -3.5;
    let targetShackleRotY = Math.sin(elapsed * 4.0) * 0.22;
    let targetShacklePosY = 0.52;

    if (scrollProgress < 0.2) {
      // SCENE 1: Distance Detection
      targetScale = 0.68;
      targetX = -6.0;
      targetY = 1.0;
      targetZ = -3.5;
      this.wireframeMat.color.setHex(0xdc2626);
      this.lockCoreLight.color.setHex(0xdc2626);
      this.lockCoreLight.intensity = 2.5;
    } else if (scrollProgress >= 0.2 && scrollProgress < 0.5) {
      // SCENE 2: AI Threat Identification
      targetScale = 0.9;
      targetX = -4.5;
      targetY = 0.8;
      targetZ = 0.5;
      targetShackleRotY = Math.sin(elapsed * 2.0) * 0.1;
      targetShacklePosY = 0.49;
      this.wireframeMat.color.setHex(0xd97706);
      this.lockCoreLight.color.setHex(0xd97706);
      this.lockCoreLight.intensity = 3.0;
    } else if (scrollProgress >= 0.5 && scrollProgress < 0.72) {
      // SCENE 3: Cyber Protection - High-Power Shield Lock
      targetScale = 1.32;
      targetX = -2.0;
      targetY = 0.4;
      targetZ = 3.2;
      targetShackleRotY = 0;
      targetShacklePosY = 0.45;
      this.wireframeMat.color.setHex(0x059669);
      this.lockCoreLight.color.setHex(0x059669);
      this.lockCoreLight.intensity = 4.0;
    } else {
      // SCENE 4-7: Unified Secure Operation
      targetScale = 0.95;
      targetX = -4.2;
      targetY = 0.3;
      targetZ = 1.2;
      targetShackleRotY = 0;
      targetShacklePosY = 0.45;
      this.wireframeMat.color.setHex(0xdc2626);
      this.lockCoreLight.color.setHex(0xdc2626);
      this.lockCoreLight.intensity = 3.2;
    }

    const shieldLerp = 1 - Math.exp(-10 * Math.min(delta, 0.1));
    const currentScale = this.group.scale.x;
    const newScale = currentScale + (targetScale - currentScale) * shieldLerp;
    this.group.scale.setScalar(newScale);

    this.group.position.x += (targetX - this.group.position.x) * shieldLerp;
    this.group.position.y += (targetY - this.group.position.y) * shieldLerp;
    this.group.position.z += (targetZ - this.group.position.z) * shieldLerp;

    this.shackleMesh.rotation.y += (targetShackleRotY - this.shackleMesh.rotation.y) * shieldLerp;
    this.shackleMesh.position.y += (targetShacklePosY - this.shackleMesh.position.y) * shieldLerp;
  }

  public dispose() {
    this.outerFrameMesh.geometry.dispose();
    this.outerFrameMat.dispose();
    this.corePlateMesh.geometry.dispose();
    this.corePlateMat.dispose();
    this.spineMesh.geometry.dispose();
    (this.spineMesh.material as THREE.Material).dispose();
    this.outerWireframe.geometry.dispose();
    this.innerWireframe.geometry.dispose();
    this.wireframeMat.dispose();
    this.hexGridMesh.geometry.dispose();
    this.hexGridMat.dispose();
    this.circuitTracesMesh.geometry.dispose();
    (this.circuitTracesMesh.material as THREE.Material).dispose();
    this.lockBodyMesh.geometry.dispose();
    (this.lockBodyMesh.material as THREE.Material).dispose();
    this.shackleMesh.geometry.dispose();
    this.shackleMat.dispose();
    this.keyholeMesh.geometry.dispose();
    (this.keyholeMesh.material as THREE.Material).dispose();
    this.gyroRing1.geometry.dispose();
    (this.gyroRing1.material as THREE.Material).dispose();
    this.gyroRing2.geometry.dispose();
    (this.gyroRing2.material as THREE.Material).dispose();
    this.gyroBeacons.geometry.dispose();
    (this.gyroBeacons.material as THREE.Material).dispose();
    this.forcefieldMesh.geometry.dispose();
    (this.forcefieldMesh.material as THREE.Material).dispose();
    this.shockwaveRing1.geometry.dispose();
    this.shockwaveMat.dispose();
    this.shockwaveRing2.geometry.dispose();
    (this.shockwaveRing2.material as THREE.Material).dispose();
  }
}
