import * as THREE from "three";

interface CameraKeyframe {
  progress: number;
  pos: THREE.Vector3;
  target: THREE.Vector3;
}

export class ScrollCameraController {
  public camera: THREE.PerspectiveCamera;
  private currentPos = new THREE.Vector3(0, 2.5, 24);
  private currentTarget = new THREE.Vector3(0, 0, 0);
  private targetPos = new THREE.Vector3(0, 2.5, 24);
  private targetLookAt = new THREE.Vector3(0, 0, 0);

  private keyframes: CameraKeyframe[] = [
    // Scene 0: Opening Scene - Digital Cyber World
    {
      progress: 0.0,
      pos: new THREE.Vector3(0, 2.5, 24),
      target: new THREE.Vector3(0, 0, 0),
    },
    // Scene 1: Cyber Threats (closer approach, threat stream)
    {
      progress: 0.15,
      pos: new THREE.Vector3(1.8, 1.8, 16),
      target: new THREE.Vector3(0.5, 0, 0),
    },
    // Scene 2: AI Detection (orbiting scanning perspective)
    {
      progress: 0.3,
      pos: new THREE.Vector3(-3.2, 2.0, 13.5),
      target: new THREE.Vector3(0, 0.4, 0),
    },
    // Scene 3: Threat Analysis (inside AI command center)
    {
      progress: 0.45,
      pos: new THREE.Vector3(0, 0.6, 9.5),
      target: new THREE.Vector3(0, -0.2, 0),
    },
    // Scene 4: Digital Protection (focus on 3D Shield & Padlock)
    {
      progress: 0.6,
      pos: new THREE.Vector3(-2.2, 0.8, 11),
      target: new THREE.Vector3(-2.2, 0.4, 2.0),
    },
    // Scene 5: Cybercrime Reporting (complaint & evidence files)
    {
      progress: 0.75,
      pos: new THREE.Vector3(2.5, 0.2, 8.5),
      target: new THREE.Vector3(2.0, 0, 0),
    },
    // Scene 6: Legal Case Management (timeline & court nodes)
    {
      progress: 0.88,
      pos: new THREE.Vector3(-1.8, -0.4, 7.5),
      target: new THREE.Vector3(-1.0, -0.2, 0),
    },
    // Final Scene: CyberSuraksha (unified view)
    {
      progress: 1.0,
      pos: new THREE.Vector3(0, 1.8, 18.5),
      target: new THREE.Vector3(0, 0, 0),
    },
  ];

  constructor(camera: THREE.PerspectiveCamera) {
    this.camera = camera;
    this.camera.position.copy(this.currentPos);
    this.camera.lookAt(this.currentTarget);
  }

  public update(scrollProgress: number, mouseX: number, mouseY: number, delta: number) {
    const clampedProgress = Math.max(0, Math.min(1, scrollProgress));

    // Find bounding keyframes
    let k1 = this.keyframes[0]!;
    let k2 = this.keyframes[this.keyframes.length - 1]!;

    for (let i = 0; i < this.keyframes.length - 1; i++) {
      const cur = this.keyframes[i]!;
      const next = this.keyframes[i + 1]!;
      if (clampedProgress >= cur.progress && clampedProgress <= next.progress) {
        k1 = cur;
        k2 = next;
        break;
      }
    }

    const range = Math.max(0.0001, k2.progress - k1.progress);
    const localT = (clampedProgress - k1.progress) / range;
    // Smooth cosine easing
    const easeT = 0.5 - 0.5 * Math.cos(localT * Math.PI);

    this.targetPos.lerpVectors(k1.pos, k2.pos, easeT);
    this.targetLookAt.lerpVectors(k1.target, k2.target, easeT);

    // Apply mouse parallax with damping
    const parallaxX = mouseX * 0.9;
    const parallaxY = mouseY * 0.6;

    // Delta-time based smooth responsive damping: fast, snappy, responsive and buttery smooth without lag
    const smoothFactor = 1 - Math.exp(-14 * Math.min(delta, 0.1));

    this.currentPos.x += (this.targetPos.x + parallaxX - this.currentPos.x) * smoothFactor;
    this.currentPos.y += (this.targetPos.y + parallaxY - this.currentPos.y) * smoothFactor;
    this.currentPos.z += (this.targetPos.z - this.currentPos.z) * smoothFactor;

    this.currentTarget.x += (this.targetLookAt.x - this.currentTarget.x) * smoothFactor;
    this.currentTarget.y += (this.targetLookAt.y - this.currentTarget.y) * smoothFactor;
    this.currentTarget.z += (this.targetLookAt.z - this.currentTarget.z) * smoothFactor;

    this.camera.position.copy(this.currentPos);
    this.camera.lookAt(this.currentTarget);
  }
}
