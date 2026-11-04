import React, { useMemo } from 'react';
import { interpolate, spring } from 'remotion';
import * as THREE from 'three';

interface CanProps {
  frame: number;
  fps: number;
}

export const CondensedMilkCan3D: React.FC<CanProps> = ({ frame, fps }) => {
  // Physics-based spring entrance & beat punches at scene transitions
  const introPop = spring({
    frame,
    fps,
    config: { damping: 12, stiffness: 140, mass: 0.85 },
  });

  const scene2Punch = spring({
    frame: Math.max(0, frame - 180),
    fps,
    config: { damping: 10, stiffness: 180, mass: 0.7 },
  });

  const scene4Lock = spring({
    frame: Math.max(0, frame - 720),
    fps,
    config: { damping: 14, stiffness: 120, mass: 0.9 },
  });

  const scale =
    interpolate(introPop, [0, 1], [0.01, 1.25]) +
    interpolate(scene2Punch, [0, 0.5, 1], [0, 0.18, 0.05]) +
    interpolate(scene4Lock, [0, 1], [0, 0.15]);

  // Energetic rotation that settles heroically in Scene 4 (720-900)
  const spinY =
    frame < 720
      ? interpolate(frame, [0, 720], [0, Math.PI * 6.5])
      : interpolate(scene4Lock, [0, 1], [Math.PI * 6.5, Math.PI * 8]);

  const tiltX =
    frame < 720 ? 0.22 + Math.sin(frame * 0.07) * 0.12 : 0.14 * (1 - scene4Lock * 0.5);
  const tiltZ =
    frame < 720 ? Math.cos(frame * 0.06) * 0.16 : 0.04 * Math.sin(frame * 0.05);
  const floatY = Math.sin(frame * 0.08) * 0.14;

  // Procedural label texture for Ông Thọ heritage branding
  const labelTexture = useMemo(() => {
    if (typeof document === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      // Warm cream base
      ctx.fillStyle = '#FAF6EE';
      ctx.fillRect(0, 0, 1024, 512);

      // Heritage Red top band
      ctx.fillStyle = '#C81D25';
      ctx.fillRect(0, 0, 1024, 240);

      // Gold metallic accent stripe
      ctx.fillStyle = '#E09F3E';
      ctx.fillRect(0, 232, 1024, 18);
      ctx.fillRect(0, 470, 1024, 14);

      // Central circular medallion
      ctx.beginPath();
      ctx.arc(512, 250, 92, 0, Math.PI * 2);
      ctx.fillStyle = '#FAF6EE';
      ctx.fill();
      ctx.lineWidth = 8;
      ctx.strokeStyle = '#E09F3E';
      ctx.stroke();

      // Brand Typography
      ctx.fillStyle = '#FAF6EE';
      ctx.font = '900 64px "Arial Black", Impact, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('SỮA ĐẶC CÓ ĐƯỜNG', 512, 95);

      ctx.fillStyle = '#C81D25';
      ctx.font = '900 78px "Arial Black", Impact, sans-serif';
      ctx.fillText('ÔNG THỌ', 512, 415);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }, []);

  return (
    <group
      position={[0, floatY, 0]}
      rotation={[tiltX, spinY, tiltZ]}
      scale={[scale, scale, scale]}
    >
      {/* Main Cylindrical Body */}
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[1.05, 1.05, 2.45, 64]} />
        <meshStandardMaterial
          color="#FAF6EE"
          map={labelTexture ?? undefined}
          metalness={0.25}
          roughness={0.28}
        />
      </mesh>

      {/* Top Tin Rim */}
      <mesh position={[0, 1.24, 0]}>
        <cylinderGeometry args={[1.08, 1.08, 0.08, 64]} />
        <meshStandardMaterial color="#D8D4CC" metalness={0.88} roughness={0.18} />
      </mesh>

      {/* Bottom Tin Rim */}
      <mesh position={[0, -1.24, 0]}>
        <cylinderGeometry args={[1.08, 1.08, 0.08, 64]} />
        <meshStandardMaterial color="#D8D4CC" metalness={0.88} roughness={0.18} />
      </mesh>

      {/* Swirling Condensed Milk Ribbon */}
      <mesh rotation={[Math.PI / 3, frame * 0.04, 0]}>
        <torusGeometry args={[1.65, 0.085, 24, 100]} />
        <meshStandardMaterial
          color="#FFF3D1"
          emissive="#F4A261"
          emissiveIntensity={0.25}
          roughness={0.15}
          metalness={0.1}
        />
      </mesh>
    </group>
  );
};
