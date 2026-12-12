import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Float, RoundedBox, Text } from '@react-three/drei';
import * as THREE from 'three';

/** Animated 3D ticket model; pointer parallax + subtle idle motion (desktop hero visual). */
function Scene() {
  const group = useRef<THREE.Group>(null);
  const target = useRef({ x: 0.1, y: -0.25 });
  const sheen = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    // mouse parallax (max ~10deg)
    target.current.y = -0.25 + state.pointer.x * 0.16;
    target.current.x = 0.1 + -state.pointer.y * 0.1;

    if (group.current) {
      group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, target.current.y, 0.06);
      group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, target.current.x, 0.06);
      // idle float
      group.current.position.y = 0.05 + Math.sin(t * 1.05) * 0.06;
      group.current.position.x = Math.sin(t * 0.45) * 0.02;
    }
    if (sheen.current) {
      const mat = sheen.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.06 + (Math.sin(t * 0.8) * 0.5 + 0.5) * 0.06;
      sheen.current.position.x = -1.2 + ((state.pointer.x + 1) / 2) * 2.4;
    }
  });

  return (
    <group ref={group} position={[0, 0.05, 0]} rotation={[0.1, -0.25, 0.01]}>
      <Float speed={1.1} rotationIntensity={0.05} floatIntensity={0.18}>
        {/* Ticket body - matches 70/30 grid proportions */}
        <RoundedBox args={[4.5, 2.2, 0.1]} radius={0.18} smoothness={8}>
          <meshPhysicalMaterial
            color="#141c31"
            metalness={0.18}
            roughness={0.32}
            clearcoat={1}
            clearcoatRoughness={0.18}
            reflectivity={0.6}
          />
        </RoundedBox>

        {/* Holographic/foil top edge */}
        <mesh position={[0, 1.055, 0.055]}>
          <boxGeometry args={[4.2, 0.03, 0.005]} />
          <meshStandardMaterial color="#8b8df8" emissive="#7c6cff" emissiveIntensity={1.4} />
        </mesh>
        <mesh position={[0, -1.055, 0.055]}>
          <boxGeometry args={[4.2, 0.015, 0.005]} />
          <meshStandardMaterial color="#6366f1" emissive="#6366f1" emissiveIntensity={0.4} transparent opacity={0.5} />
        </mesh>

        {/* Subtle inner panel */}
        <RoundedBox args={[4.2, 1.92, 0.01]} radius={0.12} smoothness={6} position={[0, 0, 0.052]}>
          <meshStandardMaterial color="#18223b" transparent opacity={0.55} />
        </RoundedBox>

        {/* Sheen overlay */}
        <mesh ref={sheen} position={[0, 0, 0.058]}>
          <planeGeometry args={[1.4, 2.0]} />
          <meshBasicMaterial color="#c7d2ff" transparent opacity={0.08} />
        </mesh>

        {/* Perforation / tear line at 70% position */}
        <mesh position={[1.15, 0, 0.056]}>
          <boxGeometry args={[0.012, 1.75, 0.004]} />
          <meshStandardMaterial color="#4a5e8f" transparent opacity={0.7} />
        </mesh>
        {[-0.66, -0.44, -0.22, 0, 0.22, 0.44, 0.66].map((y) => (
          <mesh key={y} position={[1.15, y, 0.056]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.038, 0.038, 0.01, 24]} />
            <meshStandardMaterial color="#0b1222" />
          </mesh>
        ))}
        {/* Side notches */}
        <mesh position={[-2.25, 0, 0.02]} rotation={[0, Math.PI / 2, 0]}>
          <cylinderGeometry args={[0.09, 0.09, 0.12, 24]} />
          <meshStandardMaterial color="#070b14" />
        </mesh>
        <mesh position={[2.25, 0, 0.02]} rotation={[0, Math.PI / 2, 0]}>
          <cylinderGeometry args={[0.09, 0.09, 0.12, 24]} />
          <meshStandardMaterial color="#070b14" />
        </mesh>

        {/* Left content (main area) - positioned within 70% zone */}
        <Text position={[-1.95, 0.72, 0.065]} fontSize={0.095} color="#8ea2ff" anchorX="left" anchorY="middle" letterSpacing={0.22}>
          EVENTIX LIVE
        </Text>
        <Text position={[-1.95, 0.34, 0.065]} fontSize={0.34} color="#f5f7fb" anchorX="left" anchorY="middle" letterSpacing={-0.01}>
          Midnight Echo Tour
        </Text>
        <Text position={[-1.95, 0.03, 0.065]} fontSize={0.115} color="#a8b6d8" anchorX="left" anchorY="middle">
          Grand Arena, Mumbai
        </Text>

        {/* Detail row - 3 columns */}
        <Text position={[-1.95, -0.38, 0.065]} fontSize={0.072} color="#7f8fb3" anchorX="left" anchorY="middle" letterSpacing={0.12}>
          DATE
        </Text>
        <Text position={[-1.95, -0.56, 0.065]} fontSize={0.115} color="#e8eeff" anchorX="left" anchorY="middle">
          31 DEC 2026
        </Text>

        <Text position={[-0.78, -0.38, 0.065]} fontSize={0.072} color="#7f8fb3" anchorX="left" anchorY="middle" letterSpacing={0.12}>
          TIME
        </Text>
        <Text position={[-0.78, -0.56, 0.065]} fontSize={0.115} color="#e8eeff" anchorX="left" anchorY="middle">
          8:00 PM
        </Text>

        <Text position={[0.1, -0.38, 0.065]} fontSize={0.072} color="#7f8fb3" anchorX="left" anchorY="middle" letterSpacing={0.12}>
          SEAT
        </Text>
        <Text position={[0.1, -0.56, 0.065]} fontSize={0.115} color="#e8eeff" anchorX="left" anchorY="middle">
          A-12 / 07
        </Text>

        <Text position={[-1.95, -0.86, 0.065]} fontSize={0.075} color="#68789d" anchorX="left" anchorY="middle" letterSpacing={0.15}>
          NO.  EVT-2026-00421
        </Text>

        {/* Right stub (30% zone) */}
        <RoundedBox args={[0.72, 0.34, 0.015]} radius={0.08} smoothness={4} position={[1.78, 0.62, 0.058]}>
          <meshStandardMaterial color="#8b5cf6" emissive="#8b5cf6" emissiveIntensity={0.45} transparent opacity={0.35} />
        </RoundedBox>
        <Text position={[1.78, 0.62, 0.07]} fontSize={0.14} color="#efe8ff" anchorX="center" anchorY="middle" letterSpacing={0.12}>
          VIP
        </Text>
        <Text position={[1.78, 0.15, 0.065]} fontSize={0.16} color="#f5f7fb" anchorX="center" anchorY="middle" letterSpacing={0.04}>
          ADMIT ONE
        </Text>
        <Text position={[1.78, -0.12, 0.065]} fontSize={0.065} color="#9aa9ca" anchorX="center" anchorY="middle" letterSpacing={0.18}>
          PREMIUM ACCESS
        </Text>

        {/* Barcode on stub */}
        {Array.from({ length: 22 }).map((_, i) => (
          <mesh key={i} position={[1.38 + i * 0.038, -0.62, 0.06]}>
            <boxGeometry args={[i % 4 === 0 ? 0.018 : i % 3 === 0 ? 0.012 : 0.007, 0.34, 0.004]} />
            <meshStandardMaterial color="#d7e2ff" transparent opacity={0.8} />
          </mesh>
        ))}
        <Text position={[1.78, -0.88, 0.065]} fontSize={0.055} color="#8293b8" anchorX="center" anchorY="middle" letterSpacing={0.25}>
          00421 8842 19
        </Text>
      </Float>

      {/* Background depth orbs */}
      <mesh position={[-2.7, 1.1, -0.8]}>
        <sphereGeometry args={[0.55, 32, 32]} />
        <meshBasicMaterial color="#6366f1" transparent opacity={0.12} />
      </mesh>
      <mesh position={[2.8, -1.0, -0.9]}>
        <sphereGeometry args={[0.7, 32, 32]} />
        <meshBasicMaterial color="#8b5cf6" transparent opacity={0.1} />
      </mesh>
      <mesh position={[0.6, 1.6, -1.2]}>
        <sphereGeometry args={[0.35, 32, 32]} />
        <meshBasicMaterial color="#f5c26b" transparent opacity={0.06} />
      </mesh>
    </group>
  );
}

const PARTICLE_POSITIONS = (() => {
  const count = 60;
  const arr = new Float32Array(count * 3);
  let seed = 42;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < count; i++) {
    arr[i * 3] = (rand() - 0.5) * 8;
    arr[i * 3 + 1] = (rand() - 0.5) * 5;
    arr[i * 3 + 2] = (rand() - 0.5) * 2 - 0.5;
  }
  return arr;
})();

function Particles() {
  const ref = useRef<THREE.Points>(null);
  useFrame((state) => {
    if (!ref.current) return;
    ref.current.rotation.y = state.clock.elapsedTime * 0.015;
  });
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[PARTICLE_POSITIONS, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#aebdff" size={0.015} transparent opacity={0.35} sizeAttenuation />
    </points>
  );
}

export default function HeroTicketScene() {
  return (
    <Canvas
      camera={{ position: [0, 0, 7.2], fov: 40 }}
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: true }}
    >
      <ambientLight intensity={0.7} />
      <directionalLight position={[5, 6, 5]} intensity={1.15} color="#ffffff" />
      <directionalLight position={[-4, 2, 4]} intensity={0.5} color="#b8c7ff" />
      <pointLight position={[-5, 2, 4]} intensity={26} color="#6366f1" />
      <pointLight position={[5, -2, 3]} intensity={14} color="#8b5cf6" />
      <pointLight position={[2, 3, 2]} intensity={6} color="#f5c26b" />
      <spotLight position={[0, 6, 5]} intensity={12} angle={0.45} penumbra={1} color="#dbe4ff" />
      <Particles />
      <Scene />
      <ContactShadows position={[0, -1.9, 0]} opacity={0.28} scale={12} blur={2.8} far={4.5} color="#000000" />
      <Environment preset="city" />
    </Canvas>
  );
}