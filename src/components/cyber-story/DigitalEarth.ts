import * as THREE from "three";
import {
  createRealEarthTexture,
  DEFENSE_HUBS,
  createSecurityPinSpriteTexture,
  latLonToSpherePos,
} from "../3d/RealEarthTexture";

export class DigitalEarth {
  public group: THREE.Group;
  private globeMesh: THREE.Mesh;
  private atmoMesh: THREE.Mesh;
  private pointsGeo: THREE.BufferGeometry;
  private pointsMat: THREE.PointsMaterial;
  private pointsMesh: THREE.Points;
  private orbitRingRed: THREE.Mesh;
  private orbitRingBlue: THREE.Mesh;
  private pointsColors: Float32Array;
  private pointsCount = 600;
  private earthTexture: THREE.CanvasTexture;
  private pinSpriteTex: THREE.CanvasTexture;
  private pinMat: THREE.SpriteMaterial;
  private pinRings: THREE.Mesh[] = [];

  constructor() {
    this.group = new THREE.Group();
    this.group.position.set(0, 0, 0);

    // 1. Realistic Geographic Earth Sphere with Red Countries and White Oceans
    const globeGeo = new THREE.SphereGeometry(4.2, 64, 64);
    this.earthTexture = createRealEarthTexture(2048, 1024);

    const globeMat = new THREE.MeshStandardMaterial({
      map: this.earthTexture,
      roughness: 0.35,
      metalness: 0.1,
      bumpScale: 0.05,
    });
    this.globeMesh = new THREE.Mesh(globeGeo, globeMat);
    // Earth's natural 23.4° axial tilt
    this.globeMesh.rotation.z = THREE.MathUtils.degToRad(23.4);
    this.group.add(this.globeMesh);

    // 3D Real Security Location Markers on Earth Globe
    this.pinSpriteTex = createSecurityPinSpriteTexture();
    this.pinMat = new THREE.SpriteMaterial({
      map: this.pinSpriteTex,
      transparent: true,
      depthTest: true,
    });

    const pinsGroup = new THREE.Group();

    DEFENSE_HUBS.forEach((hub) => {
      const pos = latLonToSpherePos(hub.lat, hub.lon, 4.2);
      const normal = pos.clone().normalize();

      // Standing 3D needle / anchor cone pointing into the Earth
      const coneGeo = new THREE.ConeGeometry(hub.isPrimary ? 0.08 : 0.05, 0.32, 16);
      const coneMat = new THREE.MeshBasicMaterial({
        color: hub.isPrimary ? 0xdc2626 : 0x0a0a0a,
      });
      const cone = new THREE.Mesh(coneGeo, coneMat);
      cone.position.copy(pos.clone().add(normal.clone().multiplyScalar(0.16)));
      cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal);
      pinsGroup.add(cone);

      // Real Security Location Marker Billboard Sprite
      const sprite = new THREE.Sprite(this.pinMat);
      const spriteScale = hub.isPrimary ? 0.8 : 0.55;
      sprite.scale.set(spriteScale, spriteScale, 1);
      sprite.center.set(0.5, 0.08); // Anchor at the needle tip
      sprite.position.copy(pos.clone().add(normal.clone().multiplyScalar(0.32)));
      pinsGroup.add(sprite);

      // Surface radar pulse ring
      const ringGeo = new THREE.RingGeometry(0.1, hub.isPrimary ? 0.22 : 0.16, 24);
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
      this.pinRings.push(ring);
    });

    this.globeMesh.add(pinsGroup);

    // 2. Soft Atmospheric Glow Outer Shell
    const atmoGeo = new THREE.SphereGeometry(4.28, 48, 48);
    const atmoMat = new THREE.MeshBasicMaterial({
      color: 0xdc2626,
      transparent: true,
      opacity: 0.12,
      side: THREE.BackSide,
    });
    this.atmoMesh = new THREE.Mesh(atmoGeo, atmoMat);
    this.group.add(this.atmoMesh);

    // 3. Orbital Defense Data Nodes
    this.pointsGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(this.pointsCount * 3);
    this.pointsColors = new Float32Array(this.pointsCount * 3);

    for (let i = 0; i < this.pointsCount; i++) {
      const u = Math.random();
      const v = Math.random();
      const theta = u * 2.0 * Math.PI;
      const phi = Math.acos(2.0 * v - 1.0);
      const r = 4.45 + (Math.random() - 0.5) * 0.2;

      const x = r * Math.sin(phi) * Math.cos(theta);
      const y = r * Math.sin(phi) * Math.sin(theta);
      const z = r * Math.cos(phi);

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      // Red and Black orbital beacons
      const isRed = Math.random() > 0.4;
      this.pointsColors[i * 3] = isRed ? 0.86 : 0.04;
      this.pointsColors[i * 3 + 1] = isRed ? 0.15 : 0.04;
      this.pointsColors[i * 3 + 2] = isRed ? 0.15 : 0.06;
    }

    this.pointsGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    this.pointsGeo.setAttribute("color", new THREE.BufferAttribute(this.pointsColors, 3));

    this.pointsMat = new THREE.PointsMaterial({
      size: 0.08,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
    });
    this.pointsMesh = new THREE.Points(this.pointsGeo, this.pointsMat);
    this.group.add(this.pointsMesh);

    // 4. Dual Orbital Rings: Red & Obsidian Black
    const orbitRingGeo = new THREE.RingGeometry(4.9, 4.96, 64);

    const orbitMatRed = new THREE.MeshBasicMaterial({
      color: 0xdc2626,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.55,
    });
    this.orbitRingRed = new THREE.Mesh(orbitRingGeo, orbitMatRed);
    this.orbitRingRed.rotation.x = Math.PI / 3;
    this.orbitRingRed.rotation.y = -Math.PI / 6;
    this.group.add(this.orbitRingRed);

    const orbitMatBlue = new THREE.MeshBasicMaterial({
      color: 0x0a0a0a,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.45,
    });
    this.orbitRingBlue = new THREE.Mesh(orbitRingGeo, orbitMatBlue);
    this.orbitRingBlue.rotation.x = -Math.PI / 4;
    this.orbitRingBlue.rotation.y = Math.PI / 5;
    this.group.add(this.orbitRingBlue);
  }

  public update(delta: number, _elapsed: number, scrollProgress: number) {
    // Realistic smooth continuous Earth planetary rotation
    this.globeMesh.rotation.y += delta * 0.15 + scrollProgress * 0.005;
    this.pointsMesh.rotation.y += delta * 0.1;
    this.orbitRingRed.rotation.z += delta * 0.25;
    this.orbitRingBlue.rotation.z -= delta * 0.2;

    // Pulse Security Location Marker rings
    const ringScale = 1.0 + Math.sin(_elapsed * 3.5) * 0.22;
    this.pinRings.forEach((r) => r.scale.set(ringScale, ringScale, 1));

    // Position subtly according to depth with smooth continuous interpolation
    const targetX = scrollProgress < 0.4 ? 0 : scrollProgress < 0.7 ? 3.5 : -4.0;
    const targetY = scrollProgress < 0.4 ? 0 : scrollProgress < 0.7 ? 0.2 : 0.5;
    const targetZ = scrollProgress < 0.4 ? 0 : scrollProgress < 0.7 ? -2 : -5;

    const lerpFactor = 1 - Math.exp(-10 * Math.min(delta, 0.1));
    this.group.position.x += (targetX - this.group.position.x) * lerpFactor;
    this.group.position.y += (targetY - this.group.position.y) * lerpFactor;
    this.group.position.z += (targetZ - this.group.position.z) * lerpFactor;
  }

  public dispose() {
    this.earthTexture.dispose();
    this.pinSpriteTex.dispose();
    this.pinMat.dispose();
    this.globeMesh.geometry.dispose();
    (this.globeMesh.material as THREE.Material).dispose();
    this.atmoMesh.geometry.dispose();
    (this.atmoMesh.material as THREE.Material).dispose();
    this.pointsGeo.dispose();
    this.pointsMat.dispose();
    this.orbitRingRed.geometry.dispose();
    (this.orbitRingRed.material as THREE.Material).dispose();
    this.orbitRingBlue.geometry.dispose();
    (this.orbitRingBlue.material as THREE.Material).dispose();
  }
}
