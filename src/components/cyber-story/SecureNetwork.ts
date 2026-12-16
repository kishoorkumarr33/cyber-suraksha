import * as THREE from "three";

interface HologramSprite {
  sprite: THREE.Sprite;
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  texture: THREE.CanvasTexture;
  title: string;
  category: "threat" | "report" | "legal" | "emblem";
  detail: string;
  basePos: THREE.Vector3;
}

export class SecureNetwork {
  public group: THREE.Group;
  private gridHelper: THREE.GridHelper;
  private serverTowers: THREE.Mesh[] = [];
  private netLinesGeo: THREE.BufferGeometry;
  private netLinesMat: THREE.LineBasicMaterial;
  private netLinesMesh: THREE.LineSegments;
  private holograms: HologramSprite[] = [];

  constructor() {
    this.group = new THREE.Group();

    // 1. Perspective Circuit Floor Grid
    this.gridHelper = new THREE.GridHelper(60, 60, 0x00d4ff, 0x0b1f3a);
    this.gridHelper.position.y = -6.5;
    const gridMat = this.gridHelper.material as THREE.Material;
    gridMat.transparent = true;
    gridMat.opacity = 0.22;
    this.group.add(this.gridHelper);

    // 2. 3D Server Towers
    const towerGeo = new THREE.BoxGeometry(0.8, 4.0, 0.8);
    const towerPositions = [
      [-14, -4.5, -6],
      [-12, -3.5, -8],
      [-8.5, -4.7, -10],
      [11, -4.0, -7],
      [13, -3.3, -9],
      [9.5, -4.5, -11],
    ];

    towerPositions.forEach((pos) => {
      const towerMat = new THREE.MeshStandardMaterial({
        color: 0x0b1f3a,
        metalness: 0.8,
        roughness: 0.3,
      });
      const tower = new THREE.Mesh(towerGeo, towerMat);
      tower.position.set(pos[0]!, pos[1]!, pos[2]!);
      this.group.add(tower);
      this.serverTowers.push(tower);

      for (let l = 0; l < 4; l++) {
        const ledGeo = new THREE.PlaneGeometry(0.12, 0.05);
        const ledMat = new THREE.MeshBasicMaterial({
          color: Math.random() > 0.3 ? 0x00d4ff : 0x00e5a8,
        });
        const led = new THREE.Mesh(ledGeo, ledMat);
        led.position.set(0, -1.2 + l * 0.7, 0.41);
        tower.add(led);
      }
    });

    // 3. Dynamic 3D Neural Network Lines
    const linesCount = 45;
    this.netLinesGeo = new THREE.BufferGeometry();
    const linePos = new Float32Array(linesCount * 2 * 3);
    for (let i = 0; i < linesCount; i++) {
      const idx = i * 6;
      linePos[idx] = (Math.random() - 0.5) * 16;
      linePos[idx + 1] = (Math.random() - 0.5) * 8;
      linePos[idx + 2] = (Math.random() - 0.5) * 12;
      linePos[idx + 3] = (Math.random() - 0.5) * 16;
      linePos[idx + 4] = (Math.random() - 0.5) * 8;
      linePos[idx + 5] = (Math.random() - 0.5) * 12;
    }
    this.netLinesGeo.setAttribute("position", new THREE.BufferAttribute(linePos, 3));
    this.netLinesMat = new THREE.LineBasicMaterial({
      color: 0x00d4ff,
      transparent: true,
      opacity: 0.45,
      blending: THREE.AdditiveBlending,
    });
    this.netLinesMesh = new THREE.LineSegments(this.netLinesGeo, this.netLinesMat);
    this.group.add(this.netLinesMesh);

    // 4. Holographic Cards for Scenes
    this.createHolographicCards();
  }

  private createHolographicCards() {
    const cardConfigs: {
      title: string;
      category: "threat" | "report" | "legal" | "emblem";
      detail: string;
      pos: [number, number, number];
      tag: string;
    }[] = [
      // Threat cards (Scenes 1 - 3)
      {
        title: "PHISHING_URL",
        category: "threat",
        detail: "secure-auth-update.xyz/login",
        pos: [-8.5, 3.2, 0.5],
        tag: "THREAT VECTOR",
      },
      {
        title: "MALICIOUS_APK",
        category: "threat",
        detail: "banking_stealer.apk [SHA-256 Checksum]",
        pos: [-7.8, -1.5, 1.0],
        tag: "MALWARE INJECTION",
      },
      // Cybercrime Reporting cards (Scene 5)
      {
        title: "DIGITAL COMPLAINT #CS-8921",
        category: "report",
        detail: "UPI Interception • 1930 Helpline Synced",
        pos: [3.5, 1.8, 4.0],
        tag: "EVIDENCE DOSSIER",
      },
      {
        title: "CHAIN OF CUSTODY (SHA-256)",
        category: "report",
        detail: "Immutable Fingerprint: 8f4e2a...b910",
        pos: [4.2, -1.2, 3.5],
        tag: "EVIDENCE INTEGRITY",
      },
      // Legal Case Management cards (Scene 6)
      {
        title: "SECTION 65B CERTIFIED",
        category: "legal",
        detail: "Indian Evidence Act Electronic Record",
        pos: [-2.0, 1.5, 3.2],
        tag: "COURT COMPLIANCE",
      },
      {
        title: "INVESTIGATION TIMELINE",
        category: "legal",
        detail: "FIR Drafted → Charge Sheet → Judicial Track",
        pos: [-1.2, -1.8, 2.8],
        tag: "LEGAL CASE LIFECYCLE",
      },
    ];

    cardConfigs.forEach((cfg) => {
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
      sprite.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
      sprite.scale.set(3.8, 1.2, 1);
      this.group.add(sprite);

      this.holograms.push({
        sprite,
        canvas,
        ctx,
        texture,
        title: cfg.title,
        category: cfg.category,
        detail: cfg.detail,
        basePos: new THREE.Vector3(cfg.pos[0], cfg.pos[1], cfg.pos[2]),
      });

      this.renderHologramCanvas(ctx, canvas, texture, cfg.title, cfg.detail, cfg.tag, cfg.category);
    });
  }

  private renderHologramCanvas(
    ctx: CanvasRenderingContext2D,
    canvas: HTMLCanvasElement,
    texture: THREE.CanvasTexture,
    title: string,
    detail: string,
    tag: string,
    category: "threat" | "report" | "legal" | "emblem"
  ) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    let borderColor = "#00D4FF";
    let tagColor = "#00D4FF";
    let tagBg = "rgba(0, 212, 255, 0.2)";

    if (category === "threat") {
      borderColor = "#FF4D5A";
      tagColor = "#FF4D5A";
      tagBg = "rgba(255, 77, 90, 0.25)";
    } else if (category === "report") {
      borderColor = "#00D4FF";
      tagColor = "#00D4FF";
      tagBg = "rgba(0, 212, 255, 0.25)";
    } else if (category === "legal") {
      borderColor = "#00E5A8";
      tagColor = "#00E5A8";
      tagBg = "rgba(0, 229, 168, 0.25)";
    }

    ctx.fillStyle = "rgba(11, 31, 58, 0.85)";
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(8, 8, canvas.width - 16, canvas.height - 16, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = tagBg;
    ctx.beginPath();
    ctx.roundRect(24, 20, 240, 28, 6);
    ctx.fill();

    ctx.font = "bold 15px 'Space Grotesk', monospace, sans-serif";
    ctx.fillStyle = tagColor;
    ctx.fillText(tag, 34, 40);

    ctx.font = "bold 20px 'Space Grotesk', monospace, sans-serif";
    ctx.fillStyle = "#EAF3FF";
    ctx.fillText(title, 24, 82);

    ctx.font = "15px monospace, sans-serif";
    ctx.fillStyle = "#8FA8C7";
    ctx.fillText(detail, 24, 115);

    ctx.fillStyle = borderColor;
    ctx.fillRect(8, 8, 14, 4);
    ctx.fillRect(8, 8, 4, 14);
    ctx.fillRect(canvas.width - 22, 8, 14, 4);
    ctx.fillRect(canvas.width - 12, 8, 4, 14);

    texture.needsUpdate = true;
  }

  public update(delta: number, elapsed: number, scrollProgress: number) {
    // Hologram visibility matching scroll progression
    this.holograms.forEach((holo) => {
      let isVisible = false;
      if (holo.category === "threat") {
        isVisible = scrollProgress >= 0.08 && scrollProgress <= 0.48;
      } else if (holo.category === "report") {
        isVisible = scrollProgress >= 0.65 && scrollProgress <= 0.85;
      } else if (holo.category === "legal") {
        isVisible = scrollProgress >= 0.80 && scrollProgress <= 0.98;
      }
      holo.sprite.visible = isVisible;

      if (isVisible) {
        holo.sprite.position.y = holo.basePos.y + Math.sin(elapsed * 1.5) * 0.12;
      }
    });

    // Network line color adaptation
    if (scrollProgress >= 0.10 && scrollProgress < 0.28) {
      this.netLinesMat.color.setHex(0xff4d5a); // Threat attack stage
    } else if (scrollProgress >= 0.28 && scrollProgress < 0.50) {
      this.netLinesMat.color.setHex(0xffb020); // AI scanning
    } else {
      this.netLinesMat.color.setHex(0x00e5a8); // Secure
    }
  }

  public dispose() {
    this.gridHelper.geometry.dispose();
    (this.gridHelper.material as THREE.Material).dispose();
    this.serverTowers.forEach((t) => {
      t.geometry.dispose();
      (t.material as THREE.Material).dispose();
    });
    this.netLinesGeo.dispose();
    this.netLinesMat.dispose();
    this.holograms.forEach((h) => {
      h.texture.dispose();
      h.sprite.material.dispose();
    });
  }
}
