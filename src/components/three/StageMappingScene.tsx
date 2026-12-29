import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { StageMedia } from '../../data/stageMedia';

type StageProps = { media: StageMedia; onError: () => void };

function useStageTexture({ media, onError }: StageProps) {
  const [texture, setTexture] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    let mounted = true;
    let activeTexture: THREE.Texture | undefined;
    let video: HTMLVideoElement | undefined;

    function apply(tex: THREE.Texture) {
      if (!mounted) {
        tex.dispose();
        return;
      }
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      activeTexture = tex;
      setTexture(tex);
    }

    function fail() {
      if (mounted) onError();
    }

    if (media.type === 'video') {
      const element = document.createElement('video');
      video = element;
      element.muted = true;
      element.loop = true;
      element.playsInline = true;
      element.addEventListener('loadeddata', () => {
        if (mounted) apply(new THREE.VideoTexture(element));
      }, { once: true });
      element.onerror = fail;
      element.src = media.src;
      void element.play().catch(() => {
        // If autoplay is blocked, the first decoded frame is still usable.
      });
    } else {
      new THREE.TextureLoader().load(media.src, apply, undefined, fail);
    }

    return () => {
      mounted = false;
      if (video) {
        video.onerror = null;
        video.pause();
        video.removeAttribute('src');
        video.load();
      }
      activeTexture?.dispose();
    };
  }, [media.src, media.type, onError]);

  return texture;
}

function ProjectionScreen(props: StageProps) {
  const tex = useStageTexture(props);
  const glowRef = useRef<THREE.Mesh>(null);
  const image = tex?.image;
  const aspect = image instanceof HTMLVideoElement ? image.videoWidth / image.videoHeight
    : image instanceof HTMLImageElement ? image.naturalWidth / image.naturalHeight : 16 / 9;
  const width = Math.min(6, 3.375 * aspect);
  const height = width / aspect;

  useFrame(({ clock }) => {
    if (!glowRef.current) return;
    const t = clock.getElapsedTime();
    glowRef.current.position.y = 1.35 + Math.sin(t * 0.8) * 1.45;
  });

  return (
    <group>
      <mesh position={[0, 1.35, -0.12]}>
        <boxGeometry args={[6.4, 3.7, 0.12]} />
        <meshStandardMaterial color="#35191a" roughness={0.9} />
      </mesh>
      {/* Mount a textured material only after decoding. Keep the screen in front of its frame. */}
      {tex && (
        <mesh position={[0, 1.35, 0]}>
          <planeGeometry args={[width, height]} />
          <meshBasicMaterial map={tex} toneMapped={false} fog={false} transparent />
        </mesh>
      )}
      <mesh ref={glowRef} position={[0, 1.35, 0.04]} renderOrder={1}>
        <planeGeometry args={[6, 0.18]} />
        <meshBasicMaterial color="#ffd2d8" transparent opacity={0.045} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
      {/* side pillars */}
      {[-3.25, 3.25].map((x) => (
        <mesh key={x} position={[x, 1.2, 0.1]}>
          <boxGeometry args={[0.28, 4.1, 0.5]} />
          <meshStandardMaterial color="#c98f6a" roughness={0.8} metalness={0.15} />
        </mesh>
      ))}
      {/* top beam */}
      <mesh position={[0, 3.25, 0.1]}>
        <boxGeometry args={[6.8, 0.28, 0.5]} />
        <meshStandardMaterial color="#c98f6a" roughness={0.8} metalness={0.15} />
      </mesh>
    </group>
  );
}

function StageFloor() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.45, 1.2]}>
        <planeGeometry args={[14, 8]} />
        <meshStandardMaterial color="#f2e4d6" roughness={0.95} metalness={0.05} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.44, 0.9]}>
        <planeGeometry args={[7.2, 3.2]} />
        <meshStandardMaterial color="#fff6ec" roughness={0.7} metalness={0.1} />
      </mesh>
      {/* floor projection wash */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.43, 0.9]}>
        <planeGeometry args={[5.8, 2.2]} />
        <meshBasicMaterial color="#e8a0a8" transparent opacity={0.12} blending={THREE.AdditiveBlending} />
      </mesh>
    </group>
  );
}

function LightRig() {
  const spotRef = useRef<THREE.SpotLight>(null);
  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (spotRef.current) {
      spotRef.current.position.x = Math.sin(t * 0.4) * 1.5;
      spotRef.current.intensity = 14 + Math.sin(t * 0.9) * 3;
    }
  });
  return (
    <>
      <ambientLight intensity={0.8} color="#fff1e2" />
      <spotLight ref={spotRef} position={[0, 5.2, 3.5]} angle={0.45} penumbra={0.7} intensity={14} color="#ffd89a" castShadow={false} />
      <pointLight position={[-4, 2.5, 2.5]} intensity={6} color="#ffb6c1" />
      <pointLight position={[4, 2.2, 2.2]} intensity={6} color="#ffcf8f" />
    </>
  );
}

function FloatingMotes() {
  const count = 60;
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    let seed = 42;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (random() - 0.5) * 8;
      arr[i * 3 + 1] = random() * 3.5;
      arr[i * 3 + 2] = (random() - 0.5) * 3 + 0.8;
    }
    return arr;
  }, []);
  const ref = useRef<THREE.Points>(null);
  useFrame((state) => {
    if (!ref.current) return;
    ref.current.rotation.y = state.clock.getElapsedTime() * 0.02;
    ref.current.position.y = Math.sin(state.clock.getElapsedTime() * 0.3) * 0.05;
  });
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.03} color="#d76a7a" transparent opacity={0.45} />
    </points>
  );
}

export default function StageMappingScene({ media, onError }: StageProps) {
  return (
    <Canvas camera={{ position: [0, 2.2, 6.6], fov: 45 }} dpr={[1, 1.75]} gl={{ antialias: true, alpha: true }}>
      <color attach="background" args={['#f7ede3']} />
      <fog attach="fog" args={['#f7ede3', 7, 16]} />
      <LightRig />
      <ProjectionScreen key={media.src} media={media} onError={onError} />
      <StageFloor />
      <FloatingMotes />
      <OrbitControls target={[0, 1.2, 0]} enablePan={false} enableZoom={false} minPolarAngle={Math.PI / 2.6} maxPolarAngle={Math.PI / 2.05} minAzimuthAngle={-0.45} maxAzimuthAngle={0.45} />
    </Canvas>
  );
}
