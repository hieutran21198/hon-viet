'use client';

import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { Seat } from '../../data/seats';

interface Props {
  seats: Seat[];
  selectedIds: Set<string>;
  onToggle: (seatId: string) => void;
  focusSeatId: string | null;
}

const ZONE_COLOR: Record<string, string> = {
  diamond: '#d7b46a',
  platinum: '#c9ced6',
  standard: '#8fb3a1',
};

function seatColor(seat: Seat, selected: boolean): string {
  if (selected) return '#f0d48a';
  if (seat.status === 'sold') return '#4a3f39';
  if (seat.status === 'held') return '#8a5a45';
  return ZONE_COLOR[seat.zone] || '#8fb3a1';
}

function SeatMesh({
  seat,
  selected,
  onToggle,
}: {
  seat: Seat;
  selected: boolean;
  onToggle: (id: string) => void;
}) {
  const blocked = seat.status !== 'available' && !selected;
  const [hovered, setHovered] = useState(false);
  const color = seatColor(seat, selected);
  const y = 0.22;

  return (
    <group
      position={[seat.x, y, seat.z]}
      rotation={[0, -seat.angle, 0]}
      onClick={(e) => { e.stopPropagation(); if (!blocked) onToggle(seat.id); }}
      onPointerOver={(e) => { e.stopPropagation(); if (!blocked) { setHovered(true); document.body.style.cursor = 'pointer'; } }}
      onPointerOut={() => { setHovered(false); document.body.style.cursor = ''; }}
    >
      {/* base */}
      <mesh position={[0, -0.12, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.42, 0.08, 0.42]} />
        <meshStandardMaterial color={blocked ? '#2a2522' : '#3a2f28'} roughness={0.9} />
      </mesh>
      {/* cushion */}
      <mesh position={[0, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.44, 0.16, 0.44]} />
        <meshStandardMaterial
          color={hovered && !blocked ? '#ffe7a3' : color}
          emissive={selected ? '#d7b46a' : hovered && !blocked ? '#caa44a' : '#000000'}
          emissiveIntensity={selected ? 0.35 : hovered && !blocked ? 0.18 : 0}
          roughness={0.55}
          metalness={0.1}
        />
      </mesh>
      {/* backrest (behind sitter, away from stage) */}
      <mesh position={[0, 0.28, 0.17]} castShadow>
        <boxGeometry args={[0.44, 0.42, 0.1]} />
        <meshStandardMaterial
          color={hovered && !blocked ? '#ffe7a3' : color}
          emissive={selected ? '#d7b46a' : '#000000'}
          emissiveIntensity={selected ? 0.25 : 0}
          roughness={0.55}
          metalness={0.1}
        />
      </mesh>
      {/* front lip to make seat direction clear */}
      <mesh position={[0, -0.02, -0.2]} castShadow>
        <boxGeometry args={[0.4, 0.04, 0.06]} />
        <meshStandardMaterial color={blocked ? '#2a2522' : '#5a4638'} roughness={0.8} />
      </mesh>
    </group>
  );
}

function Stage() {
  return (
    <group>
      <mesh position={[0, 0.06, -0.2]} receiveShadow>
        <cylinderGeometry args={[2.8, 3.1, 0.2, 48, 1, false, Math.PI * 1.1, Math.PI * 0.8]} />
        <meshStandardMaterial color="#3b2a1d" roughness={0.75} metalness={0.08} />
      </mesh>
      <mesh position={[0, 0.17, -0.3]} receiveShadow>
        <boxGeometry args={[5.2, 0.04, 1.8]} />
        <meshStandardMaterial color="#5a3e2a" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.01, -0.2]}>
        <ringGeometry args={[0.2, 2.8, 48, 1, Math.PI, Math.PI]} />
        <meshBasicMaterial color="#d7b46a" transparent opacity={0.08} side={THREE.DoubleSide} />
      </mesh>
      {/* backdrop */}
      <mesh position={[0, 1.5, -1.35]}>
        <boxGeometry args={[6.4, 3.1, 0.12]} />
        <meshStandardMaterial color="#1a1410" roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.5, -1.28]}>
        <planeGeometry args={[6.0, 2.8]} />
        <meshStandardMaterial color="#6b462a" emissive="#d4a45a" emissiveIntensity={0.18} roughness={0.6} />
      </mesh>
      {/* side pillars */}
      {[-3.25, 3.25].map((x) => (
        <mesh key={x} position={[x, 1.3, -0.8]}>
          <boxGeometry args={[0.28, 3.5, 0.5]} />
          <meshStandardMaterial color="#2a1d16" roughness={0.85} />
        </mesh>
      ))}
      {/* floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 2.5]} receiveShadow>
        <planeGeometry args={[20, 16]} />
        <meshStandardMaterial color="#120d0a" roughness={0.95} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 3.0]} receiveShadow>
        <ringGeometry args={[2.2, 8.2, 64, 1, Math.PI * 1.1, Math.PI * 0.8]} />
        <meshStandardMaterial color="#1a1512" roughness={0.9} />
      </mesh>
    </group>
  );
}

function Lights() {
  return (
    <>
      <ambientLight intensity={0.55} color="#ffe8c7" />
      <hemisphereLight args={['#ffe2b8', '#1a1410', 0.35]} />
      <spotLight position={[0, 6.5, 2.5]} angle={0.5} penumbra={0.7} intensity={28} color="#ffd89a" castShadow />
      <pointLight position={[-5, 3.5, 3]} intensity={12} color="#8fd0ff" />
      <pointLight position={[5, 3.5, 3]} intensity={12} color="#ffb06a" />
      <pointLight position={[0, 2.5, -2]} intensity={8} color="#ffd89a" />
    </>
  );
}


function CameraRig({
  controlsRef,
  focusSeat,
  focusSeatId,
}: {
  controlsRef: React.RefObject<any>;
  focusSeat: Seat | null;
  focusSeatId: string | null;
}) {
  const desiredPos = useRef(new THREE.Vector3(0, 7.5, 9.5));
  const desiredTarget = useRef(new THREE.Vector3(0, 0.4, 2.5));
  const animating = useRef(true);

  useEffect(() => {
    if (focusSeat) {
      // position camera behind the seat (larger Z) looking toward the stage (negative Z)
      const behind = 0.95;
      const camX = focusSeat.x * 0.9;
      const camY = 1.15;
      const camZ = focusSeat.z + behind;
      desiredPos.current.set(camX, camY, camZ);
      desiredTarget.current.set(0, 0.9, -0.8);
      animating.current = true;
    } else {
      desiredPos.current.set(0, 7.5, 9.5);
      desiredTarget.current.set(0, 0.4, 2.5);
      animating.current = true;
    }
  }, [focusSeat, focusSeatId]);

  useFrame((state, delta) => {
    const controls = controlsRef.current;
    if (controls) controls.autoRotate = !focusSeatId && !animating.current;
    if (!animating.current) return;
    const cam = state.camera;
    const lerp = 1 - Math.pow(0.88, delta * 60);
    cam.position.lerp(desiredPos.current, lerp);
    if (controls) {
      controls.target.lerp(desiredTarget.current, lerp);
      controls.update();
    } else {
      cam.lookAt(desiredTarget.current);
    }
    const done = cam.position.distanceTo(desiredPos.current) < 0.03 &&
      (!controls || controls.target.distanceTo(desiredTarget.current) < 0.03);
    if (done) {
      animating.current = false;
    }
  });

  return null;
}

function SceneContents(props: Props & { controlsRef: React.RefObject<any>; focusSeat: Seat | null }) {
  return (
    <>
      <color attach="background" args={['#0a0807']} />
      <fog attach="fog" args={['#0a0807', 10, 24]} />
      <Lights />
      <Stage />
      {props.seats.map((seat) => (
        <SeatMesh
          key={seat.id}
          seat={seat}
          selected={props.selectedIds.has(seat.id)}
          onToggle={props.onToggle}
        />
      ))}
      <CameraRig
        controlsRef={props.controlsRef}
        focusSeat={props.focusSeat}
        focusSeatId={props.focusSeatId}
      />
    </>
  );
}

export function SeatMap3D({ seats, selectedIds, onToggle, focusSeatId }: Props) {
  const controlsRef = useRef<any>(null);
  const focusSeat = useMemo(() => seats.find((s) => s.id === focusSeatId) ?? null, [seats, focusSeatId]);

  return (
    <div className="seatmap3d-canvas-wrap">
      <Canvas
        shadows="percentage"
        camera={{ position: [0, 7.8, 10.2], fov: 46 }}
        dpr={[1, 1.75]}
        gl={{ antialias: true, alpha: false }}
      >
        <Suspense fallback={null}>
          <SceneContents
            seats={seats}
            selectedIds={selectedIds}
            onToggle={onToggle}
            focusSeatId={focusSeatId}
            controlsRef={controlsRef}
            focusSeat={focusSeat}
          />
          <OrbitControls
            ref={controlsRef}
            enablePan={false}
            enableDamping
            dampingFactor={0.08}
            minDistance={focusSeat ? 1 : 4}
            maxDistance={14}
            minPolarAngle={Math.PI / 5}
            maxPolarAngle={Math.PI / 2}
            autoRotate={!focusSeatId}
            autoRotateSpeed={0.35}
            target={[0, 0.4, 2.5]}
          />
        </Suspense>
      </Canvas>
      <div className="seatmap3d-hint">
        Kéo để xoay 360° · Chạm ghế để chọn · Dùng “Toàn cảnh / Nhìn từ ghế này”
      </div>
    </div>
  );
}
