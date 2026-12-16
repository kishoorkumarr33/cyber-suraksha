import * as THREE from "three";

/**
 * Creates a high-resolution Equirectangular Earth Canvas Texture
 * with continents and countries in vibrant Cyber Red and oceans in pure White.
 */
export function createRealEarthTexture(width = 2048, height = 1024): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");

  if (!ctx) {
    return new THREE.CanvasTexture(canvas);
  }

  // 1. Pristine White Ocean Background
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, width, height);

  // Subtle bathymetric shelf glow / oceanic currents in soft off-white
  ctx.strokeStyle = "#F1F5F9";
  ctx.lineWidth = 1.5;

  // Graticule grid (Latitude & Longitude lines)
  ctx.beginPath();
  // Parallels (every 15 degrees)
  for (let lat = -75; lat <= 75; lat += 15) {
    const y = ((90 - lat) / 180) * height;
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
  }
  // Meridians (every 30 degrees)
  for (let lon = -180; lon <= 180; lon += 30) {
    const x = ((lon + 180) / 360) * width;
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
  }
  ctx.stroke();

  // Highlight Equator & Prime Meridian
  ctx.strokeStyle = "#E2E8F0";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  // Equator
  ctx.moveTo(0, height / 2);
  ctx.lineTo(width, height / 2);
  // Prime Meridian
  ctx.moveTo(width / 2, 0);
  ctx.lineTo(width / 2, height);
  ctx.stroke();

  // Helper function to map lon/lat to canvas coordinates
  const toX = (lon: number) => ((lon + 180) / 360) * width;
  const toY = (lat: number) => ((90 - lat) / 180) * height;

  function drawPolygon(coords: [number, number][], fillColor = "#DC2626", strokeColor = "#FFFFFF", lineWidth = 1.2) {
    if (!ctx || coords.length === 0) return;
    ctx.beginPath();
    const [startLon, startLat] = coords[0]!;
    ctx.moveTo(toX(startLon), toY(startLat));

    for (let i = 1; i < coords.length; i++) {
      const [lon, lat] = coords[i]!;
      ctx.lineTo(toX(lon), toY(lat));
    }
    ctx.closePath();
    ctx.fillStyle = fillColor;
    ctx.fill();

    if (strokeColor && lineWidth > 0) {
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = lineWidth;
      ctx.stroke();
    }
  }

  // ---------------------------------------------------------------------------
  // 2. Realistic Continental Landmasses (True Geographic Polygons)
  // ---------------------------------------------------------------------------

  // AFRICA
  drawPolygon([
    [-5, 36], [10, 37], [25, 32], [32, 31], [33, 27], [37, 22], [43, 12], [51, 11],
    [45, 5], [41, -4], [40, -11], [35, -24], [28, -32], [20, -35], [18, -34], [15, -28],
    [12, -16], [9, 1], [4, 5], [-5, 5], [-17, 15], [-17, 21], [-13, 28], [-10, 30], [-5, 36]
  ], "#DC2626", "#FFFFFF", 1.5);

  // Madagascar
  drawPolygon([
    [49, -12], [50, -15], [47, -25], [44, -25], [44, -16], [49, -12]
  ], "#B91C1C", "#FFFFFF", 1.2);

  // EUROPE & WESTERN ASIA
  drawPolygon([
    [-9, 36], [-9, 43], [-1, 44], [-4, 48], [-1, 50], [4, 52], [8, 54], [12, 57],
    [10, 60], [5, 62], [14, 68], [24, 71], [31, 70], [38, 68], [42, 60], [50, 60],
    [58, 60], [60, 56], [50, 52], [47, 47], [40, 44], [35, 42], [26, 40], [22, 38],
    [24, 35], [19, 39], [15, 38], [16, 41], [12, 44], [9, 44], [3, 42], [-2, 37], [-9, 36]
  ], "#DC2626", "#FFFFFF", 1.5);

  // British Isles (UK & Ireland)
  drawPolygon([
    [-5, 50], [-4, 55], [-2, 58], [-1, 55], [1, 51], [-5, 50]
  ], "#B91C1C", "#FFFFFF", 1.2);
  drawPolygon([
    [-10, 51], [-9, 54], [-6, 55], [-6, 52], [-10, 51]
  ], "#B91C1C", "#FFFFFF", 1.0);

  // Scandinavia (Norway / Sweden)
  drawPolygon([
    [5, 58], [8, 62], [12, 65], [18, 70], [28, 71], [25, 65], [18, 60], [12, 56], [5, 58]
  ], "#B91C1C", "#FFFFFF", 1.2);

  // MIDDLE EAST & ARABIAN PENINSULA
  drawPolygon([
    [35, 32], [42, 30], [50, 30], [55, 27], [60, 22], [54, 16], [45, 12], [43, 14],
    [38, 20], [35, 28], [35, 32]
  ], "#B91C1C", "#FFFFFF", 1.4);

  // RUSSIA & NORTHERN ASIA
  drawPolygon([
    [60, 56], [68, 67], [77, 72], [105, 78], [140, 75], [170, 66], [180, 65],
    [160, 52], [140, 50], [130, 42], [120, 50], [100, 50], [80, 50], [60, 56]
  ], "#DC2626", "#FFFFFF", 1.5);

  // INDIA (Iconic Subcontinent with Sri Lanka)
  drawPolygon([
    [68, 24], [72, 22], [73, 19], [74, 15], [76, 10], [77.5, 8.1], // West coast to Kanyakumari
    [79, 10], [80, 13], [82, 17], [87, 21.5], [89, 22],             // East coast from Tamil Nadu to Bengal
    [92, 26], [96, 28], [94, 29], [88, 27], [80, 30],               // Northeast & Himalayas
    [74, 35], [72, 32], [68, 28], [68, 24]                           // Kashmir, Punjab, Rajasthan back to Gujarat
  ], "#EF4444", "#FFFFFF", 2.0);

  // Sri Lanka
  drawPolygon([
    [80, 9.5], [81.5, 8], [81.5, 6.5], [80, 6], [79.5, 8], [80, 9.5]
  ], "#B91C1C", "#FFFFFF", 1.2);

  // CHINA & EAST ASIA
  drawPolygon([
    [80, 30], [88, 27], [97, 20], [105, 19], [110, 20], [118, 24], [121, 31],
    [122, 37], [126, 40], [130, 42], [120, 50], [100, 50], [80, 50], [80, 30]
  ], "#DC2626", "#FFFFFF", 1.5);

  // Korean Peninsula
  drawPolygon([
    [125, 40], [129, 39], [129, 35], [126, 35], [125, 40]
  ], "#B91C1C", "#FFFFFF", 1.2);

  // Japan (Hokkaido, Honshu, Kyushu)
  drawPolygon([
    [130, 33], [133, 35], [138, 37], [141, 41], [144, 44], [141, 45], [140, 42], [135, 36], [130, 33]
  ], "#B91C1C", "#FFFFFF", 1.2);

  // SOUTHEAST ASIA (Indochina & Malaysia)
  drawPolygon([
    [97, 20], [103, 10], [104, 2], [100, 6], [98, 10], [97, 20]
  ], "#DC2626", "#FFFFFF", 1.2);

  // INDONESIA & PACIFIC ISLANDS
  // Sumatra & Java
  drawPolygon([
    [95, 5], [105, -5], [100, -5], [96, 2], [95, 5]
  ], "#B91C1C", "#FFFFFF", 1.0);
  drawPolygon([
    [106, -6], [114, -8], [114, -6], [106, -6]
  ], "#B91C1C", "#FFFFFF", 1.0);
  // Borneo
  drawPolygon([
    [109, 2], [117, 4], [118, -2], [111, -4], [109, 2]
  ], "#B91C1C", "#FFFFFF", 1.0);
  // Philippines
  drawPolygon([
    [120, 18], [125, 14], [125, 7], [121, 7], [120, 18]
  ], "#B91C1C", "#FFFFFF", 1.0);

  // AUSTRALIA
  drawPolygon([
    [114, -22], [120, -18], [130, -12], [136, -12], [142, -11], [145, -15],
    [153, -28], [150, -37], [140, -38], [135, -34], [128, -32], [115, -34],
    [113, -26], [114, -22]
  ], "#DC2626", "#FFFFFF", 1.8);

  // Tasmania
  drawPolygon([
    [145, -41], [148, -41], [148, -44], [145, -44], [145, -41]
  ], "#B91C1C", "#FFFFFF", 1.0);

  // New Zealand
  drawPolygon([
    [172, -35], [178, -37], [176, -42], [173, -40], [172, -35]
  ], "#B91C1C", "#FFFFFF", 1.0);
  drawPolygon([
    [168, -44], [174, -41], [171, -46], [167, -46], [168, -44]
  ], "#B91C1C", "#FFFFFF", 1.0);

  // NORTH AMERICA
  drawPolygon([
    [-168, 65], [-160, 56], [-140, 60], [-130, 54], [-124, 48], [-120, 35],
    [-115, 30], [-105, 20], [-97, 18], [-90, 16], [-82, 8], [-77, 8],
    [-82, 23], [-81, 26], [-80, 31], [-75, 36], [-70, 42], [-65, 45],
    [-60, 47], [-64, 50], [-60, 55], [-65, 60], [-80, 63], [-95, 70],
    [-120, 72], [-140, 70], [-168, 65]
  ], "#DC2626", "#FFFFFF", 1.8);

  // Greenland
  drawPolygon([
    [-45, 60], [-35, 65], [-20, 70], [-20, 78], [-35, 83], [-55, 80], [-55, 70], [-45, 60]
  ], "#EF4444", "#FFFFFF", 1.5);

  // SOUTH AMERICA
  drawPolygon([
    [-77, 8], [-72, 12], [-60, 10], [-50, 0], [-35, -5], [-37, -12],
    [-43, -22], [-50, -30], [-55, -35], [-65, -45], [-68, -54], [-74, -52],
    [-73, -45], [-72, -35], [-71, -20], [-80, -4], [-77, 8]
  ], "#DC2626", "#FFFFFF", 1.8);

  // ANTARCTICA
  drawPolygon([
    [-180, -75], [180, -75], [180, -90], [-180, -90], [-180, -75]
  ], "#B91C1C", "#FFFFFF", 1.5);

  // ---------------------------------------------------------------------------
  // 3. Prominent Country Internal Border Lines (Detailed Geography)
  // ---------------------------------------------------------------------------
  ctx.strokeStyle = "#FFFFFF";
  ctx.lineWidth = 1.0;
  ctx.beginPath();
  // USA / Canada Border (49th Parallel)
  ctx.moveTo(toX(-123), toY(49));
  ctx.lineTo(toX(-95), toY(49));
  // USA / Mexico Border
  ctx.moveTo(toX(-117), toY(32.5));
  ctx.lineTo(toX(-106), toY(31.8));
  ctx.lineTo(toX(-97), toY(26));
  // European divisions
  ctx.moveTo(toX(2), toY(51));
  ctx.lineTo(toX(6), toY(49));
  ctx.lineTo(toX(14), toY(48));
  // India Northern border (Himalayan Arc)
  ctx.moveTo(toX(74), toY(34));
  ctx.lineTo(toX(80), toY(31));
  ctx.lineTo(toX(88), toY(27));
  ctx.stroke();

  // ---------------------------------------------------------------------------
  // 4. Global Cybersecurity Defense Monitoring Nodes (Key Hubs with Real Security Pin Symbols)
  // ---------------------------------------------------------------------------
  for (const hub of DEFENSE_HUBS) {
    const hx = toX(hub.lon);
    const hy = toY(hub.lat);
    drawSecurityLocationPin(ctx, hx, hy, hub.name, !!hub.isPrimary);
  }

  // ---------------------------------------------------------------------------
  // 5. Inter-hub Global Threat Defense Laser Routes (Flight/Data Paths)
  // ---------------------------------------------------------------------------
  ctx.strokeStyle = "rgba(220, 38, 38, 0.45)";
  ctx.lineWidth = 1.2;
  ctx.setLineDash([4, 4]);

  const routes = [
    ["New Delhi", "Singapore"],
    ["New Delhi", "Dubai"],
    ["New Delhi", "London"],
    ["Singapore", "Tokyo"],
    ["London", "New York"],
    ["New York", "San Francisco"],
    ["Tokyo", "Sydney"],
  ];

  for (const [fromName, toName] of routes) {
    const from = DEFENSE_HUBS.find((h) => h.name === fromName);
    const to = DEFENSE_HUBS.find((h) => h.name === toName);
    if (from && to) {
      ctx.beginPath();
      ctx.moveTo(toX(from.lon), toY(from.lat));
      ctx.quadraticCurveTo(
        (toX(from.lon) + toX(to.lon)) / 2,
        (toY(from.lat) + toY(to.lat)) / 2 - 25,
        toX(to.lon),
        toY(to.lat)
      );
      ctx.stroke();
    }
  }
  ctx.setLineDash([]); // Reset line dash

  // Create texture from canvas
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;

  return texture;
}

// ---------------------------------------------------------------------------
// Global Defense Hubs Specification
// ---------------------------------------------------------------------------
export interface DefenseHub {
  name: string;
  lon: number;
  lat: number;
  isPrimary?: boolean;
}

export const DEFENSE_HUBS: DefenseHub[] = [
  { name: "New Delhi", lon: 77.2, lat: 28.6, isPrimary: true },
  { name: "Mumbai", lon: 72.8, lat: 19.0, isPrimary: true },
  { name: "Bengaluru", lon: 77.6, lat: 12.9, isPrimary: true },
  { name: "Chennai", lon: 80.2, lat: 13.0, isPrimary: true },
  { name: "Singapore", lon: 103.8, lat: 1.3, isPrimary: true },
  { name: "Tokyo", lon: 139.7, lat: 35.7 },
  { name: "London", lon: -0.1, lat: 51.5, isPrimary: true },
  { name: "Frankfurt", lon: 8.7, lat: 50.1 },
  { name: "New York", lon: -74.0, lat: 40.7, isPrimary: true },
  { name: "San Francisco", lon: -122.4, lat: 37.8 },
  { name: "Sydney", lon: 151.2, lat: -33.8 },
  { name: "Dubai", lon: 55.3, lat: 25.3, isPrimary: true },
];

/**
 * Renders an authentic Real Security Location Pin Marker directly onto the equirectangular map:
 * - Teardrop location pin marker with drop shadow and glossy gradient
 * - Inner circular badge
 * - Authentic Security Shield emblem with central lock / checkmark
 * - Concentric radar ripple rings on ground contact point
 * - High-tech HUD Node callout tag
 */
function drawSecurityLocationPin(
  ctx: CanvasRenderingContext2D,
  hx: number,
  hy: number,
  name: string,
  isPrimary: boolean
) {
  ctx.save();

  // 1. Concentric Radar Ripples at the Ground Contact Tip
  const rOuter = isPrimary ? 16 : 10;
  const rInner = isPrimary ? 9 : 6;

  ctx.beginPath();
  ctx.ellipse(hx, hy + 2, rOuter, rOuter * 0.5, 0, 0, Math.PI * 2);
  ctx.fillStyle = isPrimary ? "rgba(220, 38, 38, 0.22)" : "rgba(10, 10, 10, 0.15)";
  ctx.fill();

  ctx.beginPath();
  ctx.ellipse(hx, hy + 2, rInner, rInner * 0.5, 0, 0, Math.PI * 2);
  ctx.strokeStyle = isPrimary ? "rgba(220, 38, 38, 0.65)" : "rgba(10, 10, 10, 0.4)";
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // 2. Realistic Teardrop Location Pin Marker Body
  const pinH = isPrimary ? 24 : 17;
  const headR = isPrimary ? 9 : 6.5;
  const headY = hy - pinH + headR;

  // Pin Shadow
  ctx.shadowColor = "rgba(0, 0, 0, 0.35)";
  ctx.shadowBlur = 4;
  ctx.shadowOffsetY = 2;

  // Pin Contour (Curved teardrop shape pointing down to hx, hy)
  ctx.beginPath();
  ctx.moveTo(hx, hy);
  ctx.bezierCurveTo(
    hx - headR * 0.9,
    hy - pinH * 0.35,
    hx - headR,
    headY + headR * 0.4,
    hx - headR,
    headY
  );
  ctx.arc(hx, headY, headR, Math.PI, 0, false);
  ctx.bezierCurveTo(
    hx + headR,
    headY + headR * 0.4,
    hx + headR * 0.9,
    hy - pinH * 0.35,
    hx,
    hy
  );
  ctx.closePath();

  // Pin Gradient (Crimson Red / Obsidian)
  const grad = ctx.createLinearGradient(hx, headY - headR, hx, hy);
  if (isPrimary) {
    grad.addColorStop(0, "#EF4444");
    grad.addColorStop(0.7, "#DC2626");
    grad.addColorStop(1, "#991B1B");
  } else {
    grad.addColorStop(0, "#DC2626");
    grad.addColorStop(0.7, "#B91C1C");
    grad.addColorStop(1, "#7F1D1D");
  }
  ctx.fillStyle = grad;
  ctx.fill();

  // Crisp White Outline
  ctx.shadowColor = "transparent";
  ctx.strokeStyle = "#FFFFFF";
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // 3. Inner White Circular Badge
  const innerR = headR * 0.62;
  ctx.beginPath();
  ctx.arc(hx, headY, innerR, 0, Math.PI * 2);
  ctx.fillStyle = "#FFFFFF";
  ctx.fill();
  ctx.strokeStyle = "#0A0A0A";
  ctx.lineWidth = 0.6;
  ctx.stroke();

  // 4. Real Security Shield Emblem inside Badge
  const sw = innerR * 1.25;
  const sh = innerR * 1.45;
  const sy = headY - sh * 0.08;

  ctx.beginPath();
  ctx.moveTo(hx - sw / 2, sy - sh / 2);
  ctx.lineTo(hx, sy - sh / 2 - 0.6);
  ctx.lineTo(hx + sw / 2, sy - sh / 2);
  ctx.lineTo(hx + sw / 2, sy + sh * 0.08);
  ctx.quadraticCurveTo(hx + sw * 0.35, sy + sh * 0.42, hx, sy + sh / 2 + 1);
  ctx.quadraticCurveTo(hx - sw * 0.35, sy + sh * 0.42, hx - sw / 2, sy + sh * 0.08);
  ctx.closePath();
  ctx.fillStyle = "#DC2626";
  ctx.fill();

  // Shield Emblem Detail (Padlock / Shackle)
  ctx.fillStyle = "#FFFFFF";
  const bW = sw * 0.38;
  const bH = sh * 0.28;
  const bX = hx - bW / 2;
  const bY = sy - 0.5;
  ctx.fillRect(bX, bY, bW, bH);

  ctx.beginPath();
  ctx.arc(hx, bY, bW * 0.36, Math.PI, 0, false);
  ctx.lineWidth = 0.8;
  ctx.strokeStyle = "#FFFFFF";
  ctx.stroke();

  // 5. Tech HUD Location Callout Tag
  if (isPrimary) {
    const text = name.toUpperCase();
    ctx.font = "bold 9px 'JetBrains Mono', monospace";
    const textWidth = ctx.measureText(text).width;
    const tagX = hx + headR + 4;
    const tagY = headY - 8;
    const tagW = textWidth + 12;
    const tagH = 15;

    // Callout Leader Line
    ctx.strokeStyle = "rgba(220, 38, 38, 0.85)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(hx + headR, headY);
    ctx.lineTo(tagX, headY);
    ctx.stroke();

    // Callout Pill
    ctx.fillStyle = "#0A0A0A";
    ctx.beginPath();
    if (typeof (ctx as any).roundRect === "function") {
      (ctx as any).roundRect(tagX, tagY, tagW, tagH, 3);
    } else {
      ctx.rect(tagX, tagY, tagW, tagH);
    }
    ctx.fill();

    ctx.strokeStyle = "#DC2626";
    ctx.lineWidth = 1;
    ctx.stroke();

    // Text Label
    ctx.fillStyle = "#FFFFFF";
    ctx.fillText(text, tagX + 6, tagY + 11);
  }

  ctx.restore();
}

/**
 * Creates a standalone high-resolution CanvasTexture representing the Real Security Location Pin Marker
 * to be mounted as a 3D billboard sprite directly on the Earth globe surface.
 */
export function createSecurityPinSpriteTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new THREE.CanvasTexture(canvas);

  const cx = 128;
  const cy = 96;
  const tipX = 128;
  const tipY = 224;
  const headR = 56;
  const pinH = tipY - (cy - headR);

  // 1. Radar ground glow rings
  ctx.beginPath();
  ctx.ellipse(tipX, tipY + 12, 56, 22, 0, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(220, 38, 38, 0.28)";
  ctx.fill();

  ctx.beginPath();
  ctx.ellipse(tipX, tipY + 12, 34, 14, 0, 0, Math.PI * 2);
  ctx.strokeStyle = "#DC2626";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // 2. Teardrop Location Pin Path
  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.45)";
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 6;

  ctx.beginPath();
  ctx.moveTo(tipX, tipY);
  ctx.bezierCurveTo(
    tipX - headR * 0.95,
    tipY - pinH * 0.38,
    tipX - headR,
    cy + headR * 0.45,
    tipX - headR,
    cy
  );
  ctx.arc(tipX, cy, headR, Math.PI, 0, false);
  ctx.bezierCurveTo(
    tipX + headR,
    cy + headR * 0.45,
    tipX + headR * 0.95,
    tipY - pinH * 0.38,
    tipX,
    tipY
  );
  ctx.closePath();

  const grad = ctx.createLinearGradient(tipX, cy - headR, tipX, tipY);
  grad.addColorStop(0, "#FF3B30");
  grad.addColorStop(0.55, "#DC2626");
  grad.addColorStop(1, "#991B1B");
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.strokeStyle = "#FFFFFF";
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.restore();

  // 3. Inner White Circular Badge
  const innerR = headR * 0.62;
  ctx.beginPath();
  ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
  ctx.fillStyle = "#FFFFFF";
  ctx.fill();
  ctx.strokeStyle = "#0A0A0A";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // 4. Real Security Shield Emblem inside Badge
  const sw = innerR * 1.25;
  const sh = innerR * 1.45;
  const sy = cy - sh * 0.08;

  ctx.beginPath();
  ctx.moveTo(cx - sw / 2, sy - sh / 2);
  ctx.lineTo(cx, sy - sh / 2 - 2);
  ctx.lineTo(cx + sw / 2, sy - sh / 2);
  ctx.lineTo(cx + sw / 2, sy + sh * 0.1);
  ctx.quadraticCurveTo(cx + sw * 0.38, sy + sh * 0.45, cx, sy + sh / 2 + 3);
  ctx.quadraticCurveTo(cx - sw * 0.38, sy + sh * 0.45, cx - sw / 2, sy + sh * 0.1);
  ctx.closePath();
  ctx.fillStyle = "#DC2626";
  ctx.fill();

  // Padlock Body
  ctx.fillStyle = "#FFFFFF";
  const bodyW = sw * 0.44;
  const bodyH = sh * 0.3;
  const bodyX = cx - bodyW / 2;
  const bodyY = sy - 1;
  ctx.fillRect(bodyX, bodyY, bodyW, bodyH);

  // Padlock Shackle
  ctx.beginPath();
  ctx.arc(cx, bodyY, bodyW * 0.36, Math.PI, 0, false);
  ctx.lineWidth = 3.2;
  ctx.strokeStyle = "#FFFFFF";
  ctx.stroke();

  // Padlock Keyhole
  ctx.beginPath();
  ctx.arc(cx, bodyY + bodyH * 0.42, 2.8, 0, Math.PI * 2);
  ctx.fillStyle = "#DC2626";
  ctx.fill();
  ctx.fillRect(cx - 1.2, bodyY + bodyH * 0.42, 2.4, 5);

  const texture = new THREE.CanvasTexture(canvas);
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Converts Geographic (Lat, Lon) degrees to 3D Cartesian Vector3 coordinates on a sphere
 */
export function latLonToSpherePos(lat: number, lon: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  const x = -radius * Math.cos(theta) * Math.sin(phi);
  const y = radius * Math.cos(phi);
  const z = radius * Math.sin(theta) * Math.sin(phi);
  return new THREE.Vector3(x, y, z);
}
