import * as THREE from 'three';
import { GUIDED_RAIL_POINTS, MUSEUM_DIMENSIONS, MUSEUM_ZONES } from '../data/museumManifest.ts';
import { screen } from './panorama.ts';

export const route = new THREE.CatmullRomCurve3(
  GUIDED_RAIL_POINTS.map((p) => new THREE.Vector3(...p)),
  false,
  'centripetal',
);
route.arcLengthDivisions = (GUIDED_RAIL_POINTS.length - 1) * 64;
const lengths = route.getLengths();
const distanceAt = (knot: number) => lengths[knot * 64];
export const routeLength = route.getLength();
export const stops = MUSEUM_ZONES.map((zone) => {
  const { x, y, z } = zone.cameraPosition;
  const index = route.points.findIndex((p) => p.x === x && p.z === z);
  const target = zone.cameraTarget;
  const dx = target.x - x,
    dz = target.z - z;
  return {
    distance: distanceAt(index),
    progress: zone.teleportT,
    zone,
    yaw: Math.atan2(-dx, -dz),
    pitch: Math.atan2(target.y - y, Math.hypot(dx, dz)),
  };
});

const anchors = [{ distance: 0, progress: 0 }, ...stops, { distance: routeLength, progress: 1 }];

function interpolate(value: number, from: 'progress' | 'distance', to: 'distance' | 'progress') {
  const i = anchors.findIndex((a) => a[from] >= value);
  if (i === -1) return anchors[anchors.length - 1][to];
  if (!i) return 0;
  const a = anchors[i - 1],
    b = anchors[i];
  return THREE.MathUtils.mapLinear(value, a[from], b[from], a[to], b[to]);
}
export const distanceFor = (progress: number) => interpolate(progress, 'progress', 'distance');
export const progressFor = (distance: number) => interpolate(distance, 'distance', 'progress');

// Direction is choreographed independently of travel. Unwrap the heading once
// to avoid a full spin when a shot crosses the +/- pi seam.
const shots = [
  { distance: 0, yaw: 0.186, pitch: -0.024 },
  ...stops,
  { distance: distanceAt(3), yaw: -0.94, pitch: 0.005 },
  { distance: distanceAt(5), yaw: 0.08, pitch: 0.067 },
  { distance: distanceAt(6), yaw: 1.33, pitch: 0.038 },
  { distance: distanceAt(11), yaw: 0.71, pitch: -0.02 },
  { distance: distanceAt(15), yaw: -0.96, pitch: 0.015 },
  { distance: distanceAt(16), yaw: 0.46, pitch: -0.025 },
  { distance: distanceAt(19), yaw: 1.66, pitch: -0.03 },
  { distance: routeLength, yaw: 1.74, pitch: 0.1 },
].sort((a, b) => a.distance - b.distance);
for (let i = 1; i < shots.length; i++) {
  const prev = shots[i - 1].yaw,
    delta = shots[i].yaw - prev;
  shots[i].yaw = prev + Math.atan2(Math.sin(delta), Math.cos(delta));
}

export function frameAt(distance: number, position: THREE.Vector3, angle: THREE.Euler) {
  route.getPointAt(distance / routeLength, position);
  const i = Math.max(
    1,
    shots.findIndex((s) => s.distance >= distance),
  );
  const a = shots[i - 1],
    b = shots[i];
  const k = THREE.MathUtils.smoothstep(distance, a.distance, b.distance);
  angle.set(
    THREE.MathUtils.lerp(a.pitch, b.pitch, k),
    THREE.MathUtils.lerp(a.yaw, b.yaw, k),
    0,
    'YXZ',
  );
}

// Footprints include solid cases, benches and the theatre seat banks.
// Resolving axes separately allows visitors to slide along walls.
export const footprints = [
  [20.27, 0, 24, 5.13],
  [13.18, 11.45, 15.43, 12.46],
  [15.78, 11.46, 18, 12.36],
  [19.19, 14.52, 22.43, 15.48],
  [22.68, 14, 23.32, 14.6],
  [10.1, 8.56, 13.1, 8.84],
  [10.86, 9.73, 12.34, 10.35],
  [12.18, 1.18, 16.02, 2.1],
  [0.66, 1.18, 6.54, 2.12],
  ...[3.8, 6.2, 8.4].map((z) => [0.47, z - 0.65, 1.4, z + 0.65]),
  [4.56, 4.54, 6.64, 9.06],
  [7.1, 10.6, 7.3, 16.2],
  [1.96, 10.85, 6.18, 12.63],
  [1.96, 13.27, 6.18, 15.03],
  [23.7, 6.85, 24, 12.35],
  [11.3, 0, 20.27, 0.42],
  [0, 10.52, 0.25, 15.3],
];
export function canStand(x: number, z: number) {
  const pad = 0.23;
  if (
    x < 0.4 ||
    z < 0.4 ||
    x > MUSEUM_DIMENSIONS.widthMeters - 0.4 ||
    z > MUSEUM_DIMENSIONS.depthMeters - 0.4
  )
    return false;
  const dx = x - screen.x,
    dz = z - screen.z;
  if (
    Math.abs(Math.atan2(dx, dz)) < screen.halfAngle + 0.06 &&
    Math.abs(Math.hypot(dx, dz) - 4.2) < 0.36
  )
    return false;
  return !footprints.some(
    ([left, top, right, bottom]) =>
      x > left - pad && x < right + pad && z > top - pad && z < bottom + pad,
  );
}

// Free exploration can share an aisle with a different room. Choose the
// nearest exhibit viewpoint, with facing direction resolving opposite displays.
export function galleryAt(position: THREE.Vector3, yaw: number) {
  const { x, z } = position;
  if (x > 10 && x < 17.6 && z < 8.3) return Math.cos(yaw) < 0 || z > 5.6 ? 3 : 4;
  if (x < 7.1 && z >= 10.6) return 7;
  if (x < 7 && z > 4.5 && z < 9.8 && Math.sin(yaw) > 0.35) return 5;
  if (x > 17.6 && z < 6) return 2;
  if (x > 10 && x < 13.8 && z >= 8.3 && z < 10.5) return 3;
  let min = Infinity;
  let zone = MUSEUM_ZONES[0].id;
  for (const gallery of MUSEUM_ZONES) {
    const distance = position.distanceToSquared(gallery.cameraPosition);
    if (distance < min) {
      min = distance;
      zone = gallery.id;
    }
  }
  return zone;
}
