import * as THREE from "three";

export class ThreatParticleSystem {
  public group: THREE.Group;
  private attackGeo: THREE.BufferGeometry;
  private attackMat: THREE.PointsMaterial;
  private attackMesh: THREE.Points;
  private attackCount = 800;
  private attackVelocities: { x: number; y: number; z: number }[] = [];

  // Deflection sparks
  private sparksGeo: THREE.BufferGeometry;
  private sparksMat: THREE.PointsMaterial;
  private sparksMesh: THREE.Points;
  private sparksCount = 180;
  private sparksVel: { x: number; y: number; z: number; life: number }[] = [];

  constructor() {
    this.group = new THREE.Group();

    // 1. Attack Particles
    this.attackGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(this.attackCount * 3);
    const colors = new Float32Array(this.attackCount * 3);

    for (let i = 0; i < this.attackCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 12 + Math.random() * 10;
      const x = Math.cos(angle) * radius;
      const y = (Math.random() - 0.5) * 12;
      const z = Math.sin(angle) * radius;

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      // Coral Red (#FF4D5A) & Orange accents
      colors[i * 3] = 1.0;
      colors[i * 3 + 1] = i % 2 === 0 ? 0.3 : 0.48;
      colors[i * 3 + 2] = 0.22;

      // Trajectory directed toward center
      const dist = Math.hypot(x, y, z);
      const speed = 0.045 + Math.random() * 0.045;
      this.attackVelocities.push({
        x: (-x / dist) * speed,
        y: (-y / dist) * speed,
        z: (-z / dist) * speed,
      });
    }

    this.attackGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    this.attackGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    this.attackMat = new THREE.PointsMaterial({
      size: 0.16,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
    });
    this.attackMesh = new THREE.Points(this.attackGeo, this.attackMat);
    this.group.add(this.attackMesh);

    // 2. Deflection Sparks
    this.sparksGeo = new THREE.BufferGeometry();
    const sparkPositions = new Float32Array(this.sparksCount * 3);
    for (let s = 0; s < this.sparksCount; s++) {
      sparkPositions[s * 3] = 0;
      sparkPositions[s * 3 + 1] = 0;
      sparkPositions[s * 3 + 2] = 0;
      this.sparksVel.push({
        x: (Math.random() - 0.5) * 0.3,
        y: (Math.random() - 0.5) * 0.3,
        z: (Math.random() - 0.5) * 0.3,
        life: 0,
      });
    }
    this.sparksGeo.setAttribute("position", new THREE.BufferAttribute(sparkPositions, 3));
    this.sparksMat = new THREE.PointsMaterial({
      color: 0x00e5a8,
      size: 0.18,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
    });
    this.sparksMesh = new THREE.Points(this.sparksGeo, this.sparksMat);
    this.group.add(this.sparksMesh);
  }

  public update(delta: number, _elapsed: number, scrollProgress: number, shieldPos: THREE.Vector3) {
    const isAttackActive = scrollProgress >= 0.05 && scrollProgress <= 0.65;
    const isShieldDeflecting = scrollProgress >= 0.52 && scrollProgress <= 0.72;

    this.attackMesh.visible = isAttackActive;

    if (!isAttackActive) return;

    const posAttr = this.attackGeo.attributes["position"] as THREE.BufferAttribute;
    const pArr = posAttr.array as Float32Array;

    for (let i = 0; i < this.attackCount; i++) {
      const idx = i * 3;
      const vel = this.attackVelocities[i]!;

      const px = (pArr[idx] ?? 0) + vel.x;
      const py = (pArr[idx + 1] ?? 0) + vel.y;
      const pz = (pArr[idx + 2] ?? 0) + vel.z;

      pArr[idx] = px;
      pArr[idx + 1] = py;
      pArr[idx + 2] = pz;

      // Distance to Shield
      const dx = px - shieldPos.x;
      const dy = py - shieldPos.y;
      const dz = pz - shieldPos.z;
      const dist = Math.hypot(dx, dy, dz);

      // Deflection trigger at shield perimeter
      if (dist < 2.5) {
        if (isShieldDeflecting) {
          const sIdx = (i % this.sparksCount) * 3;
          const sPosArr = this.sparksGeo.attributes["position"]!.array as Float32Array;
          sPosArr[sIdx] = px;
          sPosArr[sIdx + 1] = py;
          sPosArr[sIdx + 2] = pz;
          this.sparksVel[i % this.sparksCount]!.life = 1.0;
        }

        // Reset particle back to outer perimeter
        const angle = Math.random() * Math.PI * 2;
        const radius = 13 + Math.random() * 8;
        pArr[idx] = Math.cos(angle) * radius;
        pArr[idx + 1] = (Math.random() - 0.5) * 10;
        pArr[idx + 2] = Math.sin(angle) * radius;
      }
    }
    posAttr.needsUpdate = true;

    // Update Deflection Sparks
    const spAttr = this.sparksGeo.attributes["position"] as THREE.BufferAttribute;
    const spArr = spAttr.array as Float32Array;
    for (let s = 0; s < this.sparksCount; s++) {
      const sIdx = s * 3;
      const v = this.sparksVel[s]!;
      if (v.life > 0) {
        spArr[sIdx] = (spArr[sIdx] ?? 0) + v.x;
        spArr[sIdx + 1] = (spArr[sIdx + 1] ?? 0) + v.y;
        spArr[sIdx + 2] = (spArr[sIdx + 2] ?? 0) + v.z;
        v.life -= delta * 1.8;
      }
    }
    spAttr.needsUpdate = true;
  }

  public dispose() {
    this.attackGeo.dispose();
    this.attackMat.dispose();
    this.sparksGeo.dispose();
    this.sparksMat.dispose();
  }
}
