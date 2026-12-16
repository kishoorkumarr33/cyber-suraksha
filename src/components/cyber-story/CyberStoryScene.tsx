import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { DigitalEarth } from "./DigitalEarth";
import { ThreatParticleSystem } from "./ThreatParticleSystem";
import { AIScanningWave } from "./AIScanningWave";
import { CyberShield } from "./CyberShield";
import { SecureNetwork } from "./SecureNetwork";
import { ScrollCameraController } from "./ScrollCameraController";
import { CyberStorySections } from "./CyberStorySections";

export function CyberStoryScene() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const scrollWrapperRef = useRef<HTMLDivElement | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [webGLSupported, setWebGLSupported] = useState(true);

  const scrollProgressRef = useRef(0);
  const mouseRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 });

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

    // 1. Scene Setup with Light Theme Background
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0xe5e7eb, 0.02);

    const camera = new THREE.PerspectiveCamera(
      45,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );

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

    // 2. Red and Black Cinematic Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.85);
    scene.add(ambientLight);

    // Left Side: Crimson Red Threat Illumination
    const redThreatLight = new THREE.PointLight(0xdc2626, 3.5, 35);
    redThreatLight.position.set(-14, 4, 6);
    scene.add(redThreatLight);

    const crimsonBackdrop = new THREE.DirectionalLight(0x991b1b, 1.6);
    crimsonBackdrop.position.set(-10, -5, -8);
    scene.add(crimsonBackdrop);

    // Right Side: Obsidian Black & Red AI Defense Illumination
    const blackKeyLight = new THREE.DirectionalLight(0x111827, 2.2);
    blackKeyLight.position.set(12, 14, 10);
    scene.add(blackKeyLight);

    const redPointLight = new THREE.PointLight(0xdc2626, 2.8, 28);
    redPointLight.position.set(8, 2, 4);
    scene.add(redPointLight);

    // Center Shield Fill Light
    const shieldFillLight = new THREE.PointLight(0xdc2626, 3.2, 18);
    shieldFillLight.position.set(-2.5, 0.5, 3.5);
    scene.add(shieldFillLight);

    // 3. Initialize Modular 3D Sub-Systems
    const digitalEarth = new DigitalEarth();
    scene.add(digitalEarth.group);

    const threatParticles = new ThreatParticleSystem();
    scene.add(threatParticles.group);

    const aiScanWave = new AIScanningWave();
    scene.add(aiScanWave.group);

    const cyberShield = new CyberShield();
    scene.add(cyberShield.group);

    const secureNetwork = new SecureNetwork();
    scene.add(secureNetwork.group);

    const cameraController = new ScrollCameraController(camera);

    // 4. Mouse Tracking for Subtle Camera Parallax
    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current.targetX = (e.clientX / window.innerWidth) * 2 - 1;
      mouseRef.current.targetY = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener("mousemove", handleMouseMove, { passive: true });

    // 5. Scroll Progress Tracker (Throttled with requestAnimationFrame for smooth 60fps performance)
    let scrollRafId: number | null = null;
    const handleScroll = () => {
      const scrollWrapper = scrollWrapperRef.current;
      if (!scrollWrapper) return;

      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const scrollHeight = scrollWrapper.scrollHeight - window.innerHeight;
      if (scrollHeight > 0) {
        const progress = Math.max(0, Math.min(1, scrollTop / scrollHeight));
        scrollProgressRef.current = progress;
        if (scrollRafId === null) {
          scrollRafId = requestAnimationFrame(() => {
            setScrollProgress(scrollProgressRef.current);
            scrollRafId = null;
          });
        }
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });

    // 6. Resize Handler
    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener("resize", handleResize);

    // 7. Tab Visibility Handler (Pauses loop when tab is hidden)
    let isTabVisible = true;
    const handleVisibility = () => {
      isTabVisible = document.visibilityState === "visible";
    };
    document.addEventListener("visibilitychange", handleVisibility);

    // 8. 60 FPS Render Loop
    let animId: number;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);

      if (!isTabVisible) return;

      const delta = clock.getDelta();
      const elapsed = clock.getElapsedTime();
      const progress = scrollProgressRef.current;

      // Mouse smoothing
      mouseRef.current.x += (mouseRef.current.targetX - mouseRef.current.x) * 0.05;
      mouseRef.current.y += (mouseRef.current.targetY - mouseRef.current.y) * 0.05;

      // Camera interpolation
      cameraController.update(progress, mouseRef.current.x, mouseRef.current.y, delta);

      // Sub-system updates
      digitalEarth.update(delta, elapsed, progress);
      cyberShield.update(delta, elapsed, progress, mouseRef.current.x, mouseRef.current.y);
      threatParticles.update(delta, elapsed, progress, cyberShield.group.position);
      aiScanWave.update(delta, elapsed, progress, digitalEarth.group.position);
      secureNetwork.update(delta, elapsed, progress);

      // Dynamic red-and-black light pulses
      redThreatLight.intensity = 3.2 + Math.sin(elapsed * 2.5) * 0.6;
      redPointLight.intensity = 2.8 + Math.cos(elapsed * 2.0) * 0.5;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      if (scrollRafId !== null) cancelAnimationFrame(scrollRafId);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("visibilitychange", handleVisibility);

      digitalEarth.dispose();
      threatParticles.dispose();
      aiScanWave.dispose();
      cyberShield.dispose();
      secureNetwork.dispose();
      renderer.dispose();

      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div ref={scrollWrapperRef} className="relative w-full">
      {/* 1. Full-Screen Fixed Three.js Cinematic Merged Red-and-Blue Canvas */}
      {webGLSupported ? (
        <div
          ref={containerRef}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 h-full w-full overflow-hidden"
        />
      ) : (
        <div className="pointer-events-none fixed inset-0 z-0 bg-gradient-to-r from-[#720018]/40 via-[#03070D] to-[#003B8E]/40 opacity-95" />
      )}

      {/* 2. Content Readability Vignette Overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-gradient-to-b from-[#03070D]/70 via-[#03070D]/40 to-[#03070D]/85"
      />

      {/* 3. The 7-Scene Narrative Journey Overlay */}
      <CyberStorySections scrollProgress={scrollProgress} />
    </div>
  );
}
