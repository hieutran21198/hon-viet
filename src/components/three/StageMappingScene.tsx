import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { StageMedia } from '../../data/stageMedia';

/** Loads the chosen image OR video and paints it onto the 3D cinema screen. */
function useStageTexture(media: StageMedia, fallbackUrl: string) {
  const [texture, setTexture] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    let mounted = true;
    let video: HTMLVideoElement | null = null;
    let activeTexture: THREE.Texture | null = null;
    let loader: THREE.TextureLoader | null = null;

    const apply = (tex: THREE.Texture) => {
      if (!mounted) {
        tex.dispose();
        return;
      }
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      activeTexture = tex;
      setTexture(tex);
    };

    if (media.type === 'video') {
      video = document.createElement('video');
      video.src = media.src;
      video.crossOrigin = 'anonymous';
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.autoplay = true;

      const videoTexture = new THREE.VideoTexture(video);
      videoTexture.colorSpace = THREE.SRGBColorSpace;
      activeTexture = videoTexture;
      video.addEventListener('loadeddata', () => {
        if (mounted) setTexture(videoTexture);
      }, { once: true });
      void video.play().catch(() => {
        // Autoplay can be blocked by the browser; the frame still shows the first video frame.
      });

      const onVideoError = () => {
        if (!mounted) return;
        loader = new THREE.TextureLoader();
        loader.load(fallbackUrl, apply, undefined, () => { if (mounted) setTexture(null); });
      };
      video.addEventListener('error', onVideoError);

      return () => {
        mounted = false;
        video?.removeEventListener('error', onVideoError);
        video?.pause();
        video?.removeAttribute('src');
        video?.load();
        activeTexture?.dispose();
      };
    }

    loader = new THREE.TextureLoader();
    loader.load(
      media.src,
      apply,
      undefined,
      () => {
        if (!mounted) return;
        if (fallbackUrl && fallbackUrl !== media.src) {
          loader!.load(fallbackUrl, apply, undefined, () => { if (mounted) setTexture(null); });
        } else {
          setTexture(null);
        }
      },
    );

    return () => {
      mounted = false;
      activeTexture?.dispose();
    };
  }, [media.src, media.type, fallbackUrl]);

  return texture;
}

function ProjectionScreen({ media, fallbackUrl }: { media: StageMedia; fallbackUrl: string }) {
  const tex = useStageTexture(media, fallbackUrl);
  const meshRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (meshRef.current) {
      meshRef.current.rotation.y = Math.sin(t * 0.25) * 0.06;
      meshRef.current.position.y = 1.35 + Math.sin(t * 0.6) * 0.03;
    }
    if (glowRef.current) {
      const mat = glowRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.12 + (Math.sin(t * 1.2) * 0.5 + 0.5) * 0.08;
      glowRef.current.position.y = 1.35 + Math.sin(t * 0.8) * 0.12;
    }
  });

  return (
    <group>
      {/* back frame */}
      <mesh position={[0, 1.35, -0.12]}>
        <boxGeometry args={[6.4, 3.7, 0.12]} />
        <meshStandardMaterial color="#f0dcc8" roughness={0.9} metalness={0.1} />
      </mesh>
      {/* projection surface: shows the chosen .jpg/.png/.mp4 */}
      <mesh ref={meshRef} position={[0, 1.35, 0]}>
        <planeGeometry args={[6, 3.38, 32, 18]} />
        {tex ? (
          <meshStandardMaterial map={tex} emissiveMap={tex} emissive="#fff4e4" emissiveIntensity={0.22} roughness={0.55} metalness={0.05} />
        ) : (
          <meshStandardMaterial color="#fff1e2" emissive="#e8a0a8" emissiveIntensity={0.12} />
        )}
      </mesh>
      {/* moving scan/glow */}
      <mesh ref={glowRef} position={[0, 1.35, 0.04]}>
        <planeGeometry args={[6.02, 0.25]} />
        <meshBasicMaterial color="#ffd2d8" transparent opacity={0.16} blending={THREE.AdditiveBlending} />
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

export default function StageMappingScene({ media, fallbackUrl }: { media: StageMedia; fallbackUrl: string }) {
  return (
    <Canvas camera={{ position: [0, 1.8, 6.2], fov: 45 }} dpr={[1, 1.75]} gl={{ antialias: true, alpha: true }}>
      <color attach="background" args={['#f7ede3']} />
      <fog attach="fog" args={['#f7ede3', 7, 16]} />
      <LightRig />
      <ProjectionScreen media={media} fallbackUrl={fallbackUrl} />
      <StageFloor />
      <FloatingMotes />
      <OrbitControls enablePan={false} enableZoom={false} minPolarAngle={Math.PI / 2.6} maxPolarAngle={Math.PI / 2.05} minAzimuthAngle={-0.45} maxAzimuthAngle={0.45} />
    </Canvas>
  );
}
