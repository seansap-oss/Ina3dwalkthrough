import { CasePlate } from './CasePlate';
import type { InteractiveArtifact } from '../data/interactiveArtifacts';
import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useLoader, useThree } from '@react-three/fiber';
import { PLYLoader } from 'three/addons/loaders/PLYLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import * as THREE from 'three';

export function GalleryReflections() {
  const { scene, gl } = useThree();
  useEffect(() => {
    const room = new RoomEnvironment();
    const generator = new THREE.PMREMGenerator(gl);
    const result = generator.fromScene(room, 0.035, 0.1, 100, { size: 64 });
    scene.environment = result.texture;
    scene.environmentIntensity = 0.32;
    room.dispose();
    generator.dispose();
    return () => {
      scene.environment = null;
      result.dispose();
    };
  }, [scene, gl]);
  return null;
}

export function Tiger() {
  const geometry = useLoader(PLYLoader, '/springing-tiger.ply');
  return (
    <group>
      <mesh geometry={geometry} castShadow>
        <meshStandardMaterial
          metalness={0.77}
          roughness={0.33}
          vertexColors
          envMapIntensity={1.3}
        />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[-0.661, 0.219, side * 0.088]}>
          <sphereGeometry args={[0.013, 10, 8]} />
          <meshStandardMaterial color="#241609" roughness={0.14} />
        </mesh>
      ))}
    </group>
  );
}

type XYZ = [number, number, number];
export function Panel({
  position,
  size,
  color = '#231e1a',
  metal = false,
}: {
  position: XYZ;
  size: XYZ;
  color?: string;
  metal?: boolean;
}) {
  return (
    <mesh position={position} receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial
        color={color}
        roughness={metal ? 0.33 : 0.78}
        metalness={metal ? 0.62 : 0.04}
      />
    </mesh>
  );
}

// Lettering is rasterized once, with no font or image download.
export function Inscription({
  position,
  title,
  note,
  width,
  ratio = 4,
  dark = true,
}: {
  position: XYZ;
  title: string;
  note: string;
  width: number;
  ratio?: number;
  dark?: boolean;
}) {
  const texture = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 1024 / ratio;
    const g = c.getContext('2d')!;
    g.fillStyle = dark ? '#211d19' : '#e3cd9f';
    g.fillRect(0, 0, 1024, c.height);
    g.strokeStyle = dark ? '#997750' : '#735736';
    g.lineWidth = 2;
    g.strokeRect(10, 10, 1004, c.height - 20);
    g.fillStyle = dark ? '#ebd5ad' : '#271b0f';
    g.textAlign = 'center';
    g.font = c.height * 0.35 + 'px Georgia';
    g.fillText(title, 512, c.height * 0.52, 945);
    g.font = c.height * 0.115 + 'px monospace';
    g.fillText(note, 512, c.height * 0.79, 926);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }, [title, note, ratio, dark]);
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <mesh position={position}>
      <planeGeometry args={[width, width / ratio]} />
      <meshBasicMaterial map={texture} toneMapped={false} />
    </mesh>
  );
}

export function Banner({ map, paused }: { map: THREE.Texture; paused: boolean }) {
  const cloth = useRef<THREE.PlaneGeometry>(null);
  const elapsed = useRef(0);
  useFrame((_, dt) => {
    if (!cloth.current || (paused && elapsed.current)) return;
    elapsed.current += dt;
    const { position, uv } = cloth.current.attributes;
    for (let i = 0; i < uv.count; i++) {
      const x = uv.getX(i),
        y = uv.getY(i);
      const wave = elapsed.current * 0.85 - 11 * x + 1.6 * y;
      position.setZ(i, x * (0.104 * Math.sin(wave) + 0.034 * Math.sin(2.1 * wave)));
      position.setY(i, (y - 0.5) * 0.91 - 0.109 * x + 0.025 * x * Math.cos(wave));
    }
    position.needsUpdate = true;
    cloth.current.computeVertexNormals();
  });
  return (
    <group>
      <mesh position={[-0.75, 3.13, 0.12]}>
        <sphereGeometry args={[0.052, 20, 12]} />
        <meshStandardMaterial color="#c4a161" metalness={0.76} roughness={0.28} />
      </mesh>
      <mesh position={[-0.07, 2.55, 0.12]}>
        <planeGeometry ref={cloth} args={[1.36, 0.91, 40, 10]} />
        <meshStandardMaterial map={map} side={THREE.DoubleSide} roughness={0.79} />
      </mesh>
    </group>
  );
}

// A field of closely spaced battens in one draw call.
export function Battens({
  position,
  width,
  height,
}: {
  position: XYZ;
  width: number;
  height: number;
}) {
  const count = Math.floor(width / 0.072);
  const mesh = useRef<THREE.InstancedMesh>(null);
  useEffect(() => {
    if (!mesh.current) return;
    for (let i = 0; i < count; i++) {
      mesh.current.setMatrixAt(
        i,
        new THREE.Matrix4().makeTranslation((i - (count - 1) / 2) * 0.072, 0, 0),
      );
      mesh.current.setColorAt(
        i,
        new THREE.Color('#77503a').multiplyScalar(0.75 + 0.21 * Math.sin(i * 77.1)),
      );
    }
    mesh.current.instanceMatrix.needsUpdate = true;
  }, [count]);
  return (
    <group position={position}>
      <Panel position={[0, 0, -0.056]} size={[width, height, 0.05]} />
      <instancedMesh ref={mesh} args={[undefined, undefined, count]}>
        <boxGeometry args={[0.05, height, 0.078]} />
        <meshStandardMaterial roughness={0.53} />
      </instancedMesh>
    </group>
  );
}

export function Lobby() {
  return (
    <group>
      <group position={[16.9, 0, 11.9]}>
        <Panel position={[0, 0.52, 0]} size={[2.04, 1.04, 0.82]} color="#252120" />
        <Battens position={[0, 0.53, 0.416]} width={2.02} height={0.89} />
        <Panel position={[0, 1.012, 0]} size={[2.135, 0.022, 0.88]} color="#cfab73" metal />
        <Panel position={[0, 1.068, 0]} size={[2.17, 0.09, 0.92]} color="#292424" />
        <Panel position={[0, 1.173, 0]} size={[1.8, 0.12, 0.48]} color="#372b22" />
        <group position={[-0.075, 1.625, 0]} scale={1.04}>
          <Tiger />
        </group>
        <Inscription
          position={[0, 0.59, 0.465]}
          title="Springing Tiger"
          note="AZAD HIND  /  EMBLEM"
          width={1.07}
        />
      </group>
      <Panel position={[17.21, 1.3, 11.91]} size={[0.035, 0.16, 0.04]} color="#866337" metal />
      <Battens position={[16.63, 1.68, 11.28]} height={3.36} width={2.6} />
      <Panel position={[16.69, 1.75, 11.354]} size={[2.35, 2.93, 0.07]} color="#282626" />
      <Inscription
        position={[16.69, 2.71, 11.396]}
        width={1.82}
        title="Azad Hind"
        note="M O I R A N G    /    1 9 4 4"
        ratio={3.3}
      />
      <Inscription
        position={[14.49, 1.63, 11.65]}
        width={1.47}
        title="The campaign ledger"
        note="I N T E R A C T I V E    B O O K"
      />
      <Panel position={[15.55, 3.38, 11.38]} size={[4.95, 0.075, 0.53]} color="#211e1e" />
      <mesh position={[15.55, 3.335, 11.55]}>
        <boxGeometry args={[4.82, 0.022, 0.03]} />
        <meshBasicMaterial color="#ffe7ab" toneMapped={false} />
      </mesh>
      <group position={[20.8, 0.52, 14.56]} rotation-y={Math.PI}>
        <Battens position={[0, 0, 0]} width={3.1} height={0.96} />
        <Inscription
          position={[0, 0, 0.05]}
          width={1.16}
          title="Reception"
          note="INA MUSEUM  ·  MOIRANG"
        />
      </group>
    </group>
  );
}

export function DisplayCase({
  x,
  width,
  y,
  items,
}: {
  x: number;
  width: number;
  y: number;
  items: InteractiveArtifact[];
}) {
  const count = items.length;
  return (
    <group position={[x, y, 1.65]}>
      <Panel position={[0, -0.03, 0]} size={[width, 0.06, 0.84]} color="#39231a" />
      {[-0.397, 0.397].map((z) => (
        <group key={z}>
          <Panel position={[0, 0.48, z]} size={[width, 0.034, 0.033]} color="#c8a566" metal />
          <Panel position={[0, 0.01, z]} size={[width, 0.03, 0.031]} color="#c8a566" metal />
          {Array.from({ length: count + 1 }, (_, i) => (
            <Panel
              key={i}
              position={[(i / count - 0.5) * width, 0.24, z]}
              size={[0.025, 0.49, 0.025]}
              color="#967542"
              metal
            />
          ))}
        </group>
      ))}
      {Array.from({ length: count }, (_, i) => (
        <group
          key={i}
          position={[(i / count - 0.5 + 0.5 / count) * width, 0.155, 0]}
          rotation-x={-1.04}
        >
          <Panel position={[0, 0, 0]} size={[0.96, 0.53, 0.036]} color="#271f1a" />
          <mesh position={[0, 0, 0.02]}>
            <planeGeometry args={[0.88, 0.46]} />
            <CasePlate id={items[i].id} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
