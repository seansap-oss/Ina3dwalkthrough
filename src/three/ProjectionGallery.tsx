import type { Screening } from '../components/RoomFilm';
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { curvedTrim, projectors, screen, screenGeometry, screenPoint } from './panorama';

type Head = (typeof projectors)[number];

function lensGlow() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const g = canvas.getContext('2d')!;
  const light = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  light.addColorStop(0, '#fff');
  light.addColorStop(0.16, 'rgba(185,220,255,.52)');
  light.addColorStop(1, 'rgba(150,200,255,0)');
  g.fillStyle = light;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(canvas);
}

function titlePlate() {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 768;
  const c = canvas.getContext('2d')!;
  c.textAlign = 'center';
  c.fillStyle = '#ffefcd';
  c.shadowColor = '#161008';
  c.shadowBlur = 18;
  c.font = '36px Georgia';
  c.fillText('M  O  I  R  A  N  G', 1024, 233);
  c.font = '238px Georgia';
  c.fillText('1944', 1024, 453);
  c.font = '27px Georgia';
  c.fillText('1 4    A P R I L     /     M A N I P U R', 1024, 551);
  for (const x of [565, 1300]) c.fillRect(x, 220, 183, 2);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const vertex = `
varying vec2 st;
varying vec3 world;
void main() {
  st = uv;
  world = (modelMatrix * vec4(position,1.)).xyz;
  gl_Position = projectionMatrix * viewMatrix * vec4(world,1.);
}`;
const film = `
varying vec2 st;
varying vec3 world;
uniform sampler2D hills, flag, plate, movie;
uniform float movieAspect, surfaceAspect;
uniform float time;
vec3 project(vec2 p, float bias) {
  if(movieAspect>0.){
    vec2 fit=vec2(max(1.,surfaceAspect/movieAspect),max(1.,movieAspect/surfaceAspect));
    vec2 uv=(p-.5)*fit+.5;
    if(min(uv.x,uv.y)<0. || max(uv.x,uv.y)>1.)return vec3(.007,.009,.012);
    vec3 color=texture2D(movie,uv).rgb;
    float edge=1.-.16*pow(abs(2.*p.x-1.),4.);
    return pow(color,vec3(2.2))*edge + vec3(.006);
  }
  float frame = floor(time * 24.);
  float grain = fract(sin(dot(floor(p*vec2(1800.,700.)), vec2(12.9898,78.233)) + mod(frame,43.))*43758.5453);
  vec2 reel = vec2(p.x, p.y*.66+.17);
  float fade = smoothstep(.12,.88,.5-.5*cos(time*.31));
  vec3 a = texture2D(hills,reel+vec2(0.,.055*sin(time*.18)),bias).rgb;
  vec3 b = texture2D(flag,reel+vec2(0.,.055*cos(time*.18)),bias).rgb;
  vec3 image = mix(a,b,fade);
  float x = (p.x-.5)*2.;
  float gain = 1. - .42*pow(abs(x),4.) - .2*pow(abs(2.*p.y-1.),4.);
  float blend = smoothstep(.45,.55,p.x);
  // Lens falloff and complementary masks in the central overlap.
  float spread = mix(pow(x+.5,2.),pow(x-.5,2.),blend);
  image *= (1.12-.68*exp(-x*x*8.)) * (1.-.28*spread);
  vec4 ink = texture2D(plate,p,bias);
  image = mix(image,ink.rgb*1.42,ink.a);
  return max(vec3(.0), (image + vec3(.018,.024,.034)) * gain * (1.+(grain-.5)*.085));
}`;
const picture =
  film +
  `
void main(){
  gl_FragColor = vec4(project(st,0.),1.);
  #include <colorspace_fragment>
}`;

// Reflect the actual panorama on the polished floor. Solve the reflected
// sightline's intersection with the cylinder instead of rendering a second scene.
const bounce =
  film +
  `
uniform vec2 center;
uniform float radius, arc, bottom, height;
void main(){
  vec3 ray = world - cameraPosition;
  ray.y = -ray.y;
  vec2 q = world.xz - center;
  float a = dot(ray.xz,ray.xz);
  float b = dot(q,ray.xz);
  float d = b*b-a*(dot(q,q)-radius*radius);
  if(d<0.) discard;
  float travel = (sqrt(d)-b)/max(.0001,a);
  vec2 hit = q + travel*ray.xz;
  float u = .5-.5*atan(hit.x,hit.y)/arc;
  float v = (travel*ray.y-bottom)/height;
  if(min(u,v)<0. || max(u,v)>1. || travel<0.) discard;
  float edge = smoothstep(0.,.12,min(u,1.-u)) * smoothstep(0.,.1,v) * (1.-smoothstep(.4,1.,v));
  gl_FragColor = vec4(project(vec2(u,v),4.8),edge*.53);
  #include <colorspace_fragment>
}`;

// Fill each throw with translucent light sheets. Every ray ends at the
// corresponding curved screen pixel, including the narrow edge-blend region.
function beamGeometry(head: Head) {
  const points: number[] = [],
    coords: number[] = [],
    indices: number[] = [];
  for (let layer = 0; layer < 14; layer++) {
    const v = (layer + 0.5) / 14;
    for (let i = 0; i <= 32; i++) {
      const t = i / 32;
      const end = screenPoint(head.side * (1.08 * t - 0.08), v);
      const start = head.lens.clone();
      start.x += head.side * (t - 0.5) * 0.105;
      start.y += (v - 0.5) * 0.085;
      const j = points.length / 3;
      points.push(...start.toArray(), ...end.toArray());
      coords.push(t, 0, t, 1);
      if (i) indices.push(j - 2, j - 1, j, j, j - 1, j + 1);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(coords, 2));
  geometry.setIndex(indices);
  return geometry;
}
const beamShader = `
varying vec2 st;
uniform float time;
void main(){
  float edge = smoothstep(0.,.14,min(st.x,1.-st.x));
  float scatter = .76+.16*sin(45.*st.x+time*.33)+.08*sin(109.*st.x-time*.21);
  float power = .075 * edge * scatter * pow(1.-st.y,1.7);
  gl_FragColor = vec4(.69,.83,1.,power);
}`;

function Projector({ head, time }: { head: Head; time: THREE.IUniform<number> }) {
  const direction = head.center.clone().sub(head.lens).normalize();
  const aim = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), direction);
  const mount = head.lens.clone().addScaledVector(direction, -0.32);
  const geometry = useMemo(() => beamGeometry(head), [head]);
  const glow = useMemo(lensGlow, []);
  useEffect(() => () => glow.dispose(), [glow]);
  return (
    <group>
      <mesh position={[mount.x, (4.2 + mount.y) / 2, mount.z]}>
        <cylinderGeometry args={[0.036, 0.036, 4.2 - mount.y, 12]} />
        <meshStandardMaterial color="#29292a" metalness={0.6} />
      </mesh>
      <mesh position={[mount.x, 4.16, mount.z]}>
        <boxGeometry args={[0.32, 0.085, 0.29]} />
        <meshStandardMaterial color="#26272a" />
      </mesh>
      <group position={head.lens} quaternion={aim}>
        <mesh position={[0, 0, -0.32]}>
          <boxGeometry args={[0.56, 0.23, 0.44]} />
          <meshStandardMaterial color="#535259" roughness={0.48} metalness={0.36} />
        </mesh>
        <mesh position={[0, -0.108, -0.32]}>
          <boxGeometry args={[0.54, 0.033, 0.425]} />
          <meshStandardMaterial color="#101218" />
        </mesh>
        {Array.from({ length: 6 }, (_, i) => (
          <mesh key={i} position={[0, 0.069 - i * 0.025, -0.542]}>
            <boxGeometry args={[0.42, 0.013, 0.008]} />
            <meshBasicMaterial color="#08090a" />
          </mesh>
        ))}
        <mesh position={[0.23, 0.065, -0.547]}>
          <sphereGeometry args={[0.009, 8, 6]} />
          <meshBasicMaterial color="#6dffbb" />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.058]}>
          <cylinderGeometry args={[0.092, 0.107, 0.14, 32]} />
          <meshStandardMaterial color="#11131b" roughness={0.25} metalness={0.66} />
        </mesh>
        <mesh position={[0, 0, 0.014]}>
          <circleGeometry args={[0.077, 32]} />
          <meshBasicMaterial color="#effaff" toneMapped={false} />
        </mesh>
      </group>
      <mesh position={head.lens}>
        <sphereGeometry args={[0.068, 14, 12]} />
        <meshBasicMaterial color="#f1fbff" toneMapped={false} />
      </mesh>
      <sprite position={head.lens} scale={[0.82, 0.82, 1]}>
        <spriteMaterial
          transparent
          opacity={0.58}
          depthWrite={false}
          color="#b4d8ff"
          blending={THREE.AdditiveBlending}
          map={glow}
        />
      </sprite>
      <mesh geometry={geometry}>
        <shaderMaterial
          uniforms={{ time }}
          vertexShader={vertex}
          fragmentShader={beamShader}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
          forceSinglePass
        />
      </mesh>
    </group>
  );
}

export function ProjectionGallery({
  screening,
  hills,
  flag,
  paused,
}: {
  screening: Screening | null;
  hills: THREE.Texture;
  flag: THREE.Texture;
  paused: boolean;
}) {
  const time = useRef({ value: 0 });
  const wall = useMemo(() => curvedTrim(4.13, 4.31, 3.77), []);
  const rim = useMemo(() => curvedTrim(4.055, 4.32, 0.035), []);
  const image = useMemo(screenGeometry, []);
  const plate = useMemo(titlePlate, []);
  useEffect(() => () => plate.dispose(), [plate]);
  const uniforms = useMemo(
    () => ({
      movie: { value: screening?.texture ?? null },
      movieAspect: { value: screening?.aspect ?? 0 },
      surfaceAspect: { value: (screen.radius * 2 * screen.halfAngle) / screen.height },
      hills: { value: hills },
      flag: { value: flag },
      plate: { value: plate },
      time: time.current,
      center: { value: new THREE.Vector2(screen.x, screen.z) },
      radius: { value: screen.radius },
      arc: { value: screen.halfAngle },
      height: { value: screen.height },
      bottom: { value: screen.bottom },
    }),
    [hills, flag, plate, screening],
  );
  useFrame(({ camera }, delta) => {
    if (camera.position.z > 9 || Math.abs(camera.position.x - screen.x) > 4.6) {
      time.current.value = 0;
    } else if (!paused) time.current.value += Math.min(delta, 0.1);
  });
  return (
    <group>
      <mesh geometry={wall} castShadow receiveShadow>
        <meshStandardMaterial color="#242426" roughness={0.83} />
      </mesh>
      {[0.09, 0.335, 3.5, 3.74].map((y) => (
        <mesh key={y} geometry={rim} position-y={y}>
          <meshStandardMaterial color="#b69156" metalness={0.58} roughness={0.34} />
        </mesh>
      ))}
      <mesh geometry={image} key={screening?.texture.uuid ?? 'poster'}>
        <shaderMaterial uniforms={uniforms} vertexShader={vertex} fragmentShader={picture} />
      </mesh>
      <mesh
        key={'floor' + (screening?.texture.uuid ?? 'reflection')}
        position={[screen.x, 0.009, 4.24]}
        rotation-x={-Math.PI / 2}
      >
        <planeGeometry args={[8.4, 8.4]} />
        <shaderMaterial
          uniforms={uniforms}
          vertexShader={vertex}
          fragmentShader={bounce}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      {projectors.map((h) => (
        <Projector key={h.side} head={h} time={time.current} />
      ))}
    </group>
  );
}
