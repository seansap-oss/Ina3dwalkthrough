import { useEffect, useMemo } from 'react';
import { useLoader } from '@react-three/fiber';
import * as THREE from 'three';
import { Panel, Tiger } from '../three/Exhibits';

const brass = '#c09a5f';
const timber = '#644330';

function DoorSign({ label }: { label: string }) {
  const map = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 96;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#174932';
    ctx.fillRect(0, 0, 512, 96);
    ctx.fillStyle = '#fcffe9';
    ctx.font = 'bold 78px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(label, 256, 77);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [label]);
  useEffect(() => () => map.dispose(), [map]);
  return (
    <mesh>
      <planeGeometry args={[2.52, 0.47]} />
      <meshBasicMaterial map={map} toneMapped={false} />
    </mesh>
  );
}

// Two glazed leaves hinge at the edges of the existing 2.6 m opening.
export function MapEntrance() {
  return (
    <group position={[16.9, 0, 16.04]}>
      <Panel position={[0, 0.085, 0.48]} size={[2.98, 0.15, 1.76]} color="#baaa8e" />
      <Panel position={[0, 0.18, 0.57]} size={[2.46, 0.05, 1.42]} color="#305950" />
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 1.22, 0, 0]}>
          <Panel position={[0, 1.25, 0]} size={[0.17, 2.46, 0.31]} color={timber} />
          <group position={[0, 0.23, 0.15]} rotation-y={side * Math.PI * 0.31}>
            <mesh position={[-side * 0.58, 0.96, 0]}>
              <boxGeometry args={[1.1, 1.88, 0.037]} />
              <meshStandardMaterial
                transparent
                opacity={0.38}
                color="#8cceda"
                roughness={0.14}
                depthWrite={false}
              />
            </mesh>
            {[0, 1.13].map((x) => (
              <Panel
                key={x}
                position={[-side * x, 0.96, 0]}
                size={[0.08, 1.92, 0.09]}
                color={timber}
              />
            ))}
            {[0.07, 1.88].map((y) => (
              <Panel
                key={y}
                position={[-side * 0.56, y, 0]}
                size={[1.17, 0.12, 0.1]}
                color={brass}
              />
            ))}
            <Panel
              position={[-side * 0.97, 0.91, 0.08]}
              size={[0.062, 0.64, 0.08]}
              color="#f8d895"
            />
          </group>
        </group>
      ))}
      <Panel position={[0, 2.49, 0]} size={[2.84, 0.58, 0.43]} color={timber} />
      <Panel position={[0, 2.81, 0]} size={[2.98, 0.085, 0.59]} color={brass} />
      <group position={[0, 2.49, 0.225]}>
        <DoorSign label="ENTRANCE" />
      </group>
      <group position={[0, 2.49, -0.225]} rotation-y={Math.PI}>
        <DoorSign label="EXIT" />
      </group>
      <mesh position={[0, 0.22, 0.77]} rotation-x={-Math.PI / 2}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[new Float32Array([-0.36, -0.14, 0, 0.36, -0.14, 0, 0, 0.35, 0]), 3]}
          />
        </bufferGeometry>
        <meshBasicMaterial color="#f9ebc7" />
      </mesh>
    </group>
  );
}

function Frame({ src, width, height }: { src: string; width: number; height: number }) {
  const map = useLoader(THREE.TextureLoader, '/textures/' + src + '.jpg');
  map.colorSpace = THREE.SRGBColorSpace;
  return (
    <>
      <Panel position={[0, 0, 0]} size={[width + 0.13, height + 0.13, 0.08]} color={brass} />
      <mesh position-z={0.05}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial map={map} toneMapped={false} />
      </mesh>
    </>
  );
}

function Vitrine({ width, count }: { width: number; count: number }) {
  return (
    <>
      <Panel position={[0, 0, 0]} size={[width, 0.08, 0.95]} color={timber} />
      {Array.from({ length: count }, (_, i) => (
        <group
          key={i}
          position={[((i + 0.5 - count / 2) * width) / count, 0.16, 0]}
          rotation-x={-1.18}
        >
          <Panel position={[0, 0, 0]} size={[0.97, 0.55, 0.04]} color="#30241f" />
          <Panel
            position={[0, 0, 0.03]}
            size={[0.79, 0.44, 0.025]}
            color={i % 2 ? '#eed7a1' : '#bc9862'}
          />
        </group>
      ))}
      {[-0.41, 0.41].map((z) => (
        <group key={z}>
          <Panel position={[0, 0.46, z]} size={[width, 0.052, 0.052]} color={brass} />
          {Array.from({ length: count + 1 }, (_, i) => (
            <Panel
              key={i}
              position={[(i / count - 0.5) * width, 0.23, z]}
              size={[0.047, 0.46, 0.047]}
              color={brass}
            />
          ))}
        </group>
      ))}
      <mesh position-y={0.24}>
        <boxGeometry args={[width, 0.45, 0.82]} />
        <meshStandardMaterial color="#badddf" transparent opacity={0.19} depthWrite={false} />
      </mesh>
    </>
  );
}

export function MapExhibits() {
  return (
    <>
      <group position={[14.1, 1.46, 0.59]}>
        <Frame src="moirang-flag-hoisting" width={3.5} height={1.85} />
      </group>
      <group position={[18.8, 1.3, 1.14]}>
        <Frame src="tiger-mural" width={2.4} height={1.42} />
      </group>
      {['hero-portrait-sepia', 'moirang-flag-hoisting', 'diorama-battlefield'].map((src, i) => (
        <group key={src} position={[23.5, 1.4, 7.25 + i * 1.55]} rotation-y={-Math.PI / 2}>
          <Frame src={src} width={1.12} height={1.28} />
        </group>
      ))}
      <group position={[11.6, 0.93, 11.05]}>
        <Frame src="diorama-battlefield" width={2.42} height={1.2} />
      </group>
      <group position={[3.6, 1.15, 1.65]}>
        <Vitrine count={4} width={5.8} />
      </group>
      <group position={[14.1, 0.98, 1.65]}>
        <Vitrine count={3} width={3.8} />
      </group>
      <group position={[16.9, 1.37, 11.9]} scale={0.88}>
        <Tiger />
      </group>
      <group position={[5.6, 1.39, 6.8]} rotation-y={-Math.PI / 2} scale={1.19}>
        <Tiger />
      </group>
      <Panel position={[20.8, 1.05, 15]} size={[3.26, 0.12, 0.95]} color={brass} />
      <Panel position={[0.47, 1.22, 13]} size={[0.04, 1.9, 4.22]} color="#d3cfbc" />
    </>
  );
}
