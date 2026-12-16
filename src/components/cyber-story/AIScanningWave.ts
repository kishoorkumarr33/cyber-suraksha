import * as THREE from "three";

export class AIScanningWave {
  public group: THREE.Group;
  private ringMesh1: THREE.Mesh;
  private ringMesh2: THREE.Mesh;
  private ringMat1: THREE.MeshBasicMaterial;
  private ringMat2: THREE.MeshBasicMaterial;
  private scanScale1 = 0.5;
  private scanScale2 = 3.5;

  constructor() {
    this.group = new THREE.Group();

    const ringGeo = new THREE.RingGeometry(0.2, 0.45, 64);

    this.ringMat1 = new THREE.MeshBasicMaterial({
      color: 0xdc2626,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85,
    });
    this.ringMesh1 = new THREE.Mesh(ringGeo, this.ringMat1);
    this.ringMesh1.rotation.x = Math.PI / 2;
    this.group.add(this.ringMesh1);

    this.ringMat2 = new THREE.MeshBasicMaterial({
      color: 0x0a0a0a,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.75,
    });
    this.ringMesh2 = new THREE.Mesh(ringGeo, this.ringMat2);
    this.ringMesh2.rotation.x = Math.PI / 2;
    this.group.add(this.ringMesh2);
  }

  public update(delta: number, _elapsed: number, scrollProgress: number, targetPos: THREE.Vector3) {
    this.group.position.copy(targetPos);

    // Active primarily in Scene 2 (AI Detection, 0.22 - 0.40) & Scene 3 (Threat Analysis, 0.40 - 0.55)
    const isActive = scrollProgress >= 0.18 && scrollProgress <= 0.62;
    this.group.visible = isActive;

    if (!isActive) return;

    const speed = scrollProgress >= 0.25 && scrollProgress <= 0.45 ? 6.0 : 3.5;

    // Pulse Ring 1
    this.scanScale1 += delta * speed;
    const opacity1 = Math.max(0, 0.95 - this.scanScale1 / 7.5);
    this.ringMesh1.scale.set(this.scanScale1, this.scanScale1, this.scanScale1);
    this.ringMat1.opacity = opacity1;
    if (this.scanScale1 > 8.0) {
      this.scanScale1 = 0.3;
    }

    // Pulse Ring 2 (Offset)
    this.scanScale2 += delta * speed;
    const opacity2 = Math.max(0, 0.8 - this.scanScale2 / 7.5);
    this.ringMesh2.scale.set(this.scanScale2, this.scanScale2, this.scanScale2);
    this.ringMat2.opacity = opacity2;
    if (this.scanScale2 > 8.0) {
      this.scanScale2 = 0.3;
    }
  }

  public dispose() {
    this.ringMesh1.geometry.dispose();
    this.ringMat1.dispose();
    this.ringMat2.dispose();
  }
}
