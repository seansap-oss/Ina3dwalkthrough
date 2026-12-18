import { useFrame } from '@react-three/fiber';
import { useMemo } from 'react';
import * as THREE from 'three';
import { getZoneAtProgress } from '../data/museumManifest';
import type { ZoneId } from '../store/useMuseumStore';
import { galleryAt, canStand, distanceFor, frameAt, progressFor, routeLength, stops } from './tour';

export function createVisitor(progress: number) {
  const position = new THREE.Vector3(),
    angle = new THREE.Euler();
  const distance = distanceFor(progress);
  frameAt(distance, position, angle);
  return {
    position,
    angle,
    distance,
    offsetX: 0,
    offsetY: 0,
    zoom: 0,
    speed: 1,
    keys: new Set<string>(),
    free: false,
    playing: false,
    continuous: false,
    cinema: false,
    snap: true,
    hold: 0,
    velocity: 0,
    dragging: false,
    goTo(progress: number) {
      this.free = this.playing = this.dragging = false;
      this.distance = distanceFor(progress);
      this.hold = this.velocity = this.offsetX = this.offsetY = this.zoom = 0;
      this.keys.clear();
      this.snap = true;
      frameAt(this.distance, this.position, this.angle);
    },
    pan(x: number, y: number) {
      this.offsetX += x;
      this.offsetY = THREE.MathUtils.clamp(this.offsetY + y, -1.1, 1.1);
    },
  };
}
export type Visitor = ReturnType<typeof createVisitor>;

function roam(visitor: Visitor, dt: number) {
  const { keys, position, angle, speed } = visitor;
  const fwd =
    Number(keys.has('KeyW') || keys.has('ArrowUp') || keys.has('Space')) -
    Number(keys.has('KeyS') || keys.has('ArrowDown'));
  const right = Number(keys.has('KeyD')) - Number(keys.has('KeyA'));
  const stride = (1.8 * speed * dt) / Math.max(1, Math.hypot(fwd, right));
  const dx = stride * (right * Math.cos(angle.y) - fwd * Math.sin(angle.y));
  const dz = stride * (-fwd * Math.cos(angle.y) - right * Math.sin(angle.y));
  if (canStand(position.x + dx, position.z)) position.x += dx;
  if (canStand(position.x, position.z + dz)) position.z += dz;
}

function advance(v: Visitor, dt: number) {
  if (v.playing && v.hold > 0) {
    v.hold -= dt * v.speed;
    return;
  }
  const k = v.keys;
  const forward = k.has('KeyW') || k.has('ArrowUp') || k.has('Space');
  const backward = k.has('KeyS') || k.has('ArrowDown');
  const next = stops.find((s) => s.distance > v.distance + 0.000001);
  const end = next?.distance ?? routeLength;
  // Brake in metres. Slow the reverse view from the screen to the timeline.
  const pace = next?.zone.id === 4 ? 0.48 : next?.zone.id === 1 ? 0.65 : 1.15;
  const cruise = Math.min(pace, Math.sqrt(1.75 * (end - v.distance)));
  const target = v.playing ? cruise : (Number(forward) - Number(backward)) * 1.5;
  v.velocity = THREE.MathUtils.damp(v.velocity, target, 6, dt * v.speed);
  if (Math.abs(v.velocity) < 0.001 && !v.playing) v.velocity = 0;
  v.distance = THREE.MathUtils.clamp(v.distance + v.velocity * dt * v.speed, 0, routeLength);
  if (v.playing && v.distance >= end - 0.00001) {
    v.distance = end;
    v.velocity = 0;
    if (next && v.continuous) v.hold = next.zone.id === 3 ? 8 : 3.5;
    else v.playing = false;
  }
}

export function VisitorCamera({
  visitor: v,
  blocked,
  report,
}: {
  visitor: Visitor;
  blocked: boolean;
  report: (progress: number, zone: ZoneId, playing: boolean) => void;
}) {
  const base = useMemo(() => new THREE.Euler(), []);
  const last = useMemo(() => ({ elapsed: 0, playing: false }), []);
  useFrame(({ camera }, delta) => {
    const dt = Math.min(delta, 0.08);
    if (!blocked) {
      v.pan((Number(v.keys.has('ArrowLeft')) - Number(v.keys.has('ArrowRight'))) * dt * 1.45, 0);
      if (v.free) roam(v, dt);
      else advance(v, dt);
    }
    // Use the current shot as the orientation origin in both modes.
    if (v.free) {
      base.set(0, 0, 0, 'YXZ');
    } else {
      frameAt(v.distance, v.position, base);
    }
    const ease = v.snap ? 1 : 1 - Math.exp(-dt * 14);
    const yaw = base.y + v.offsetX - v.angle.y;
    v.angle.y += Math.atan2(Math.sin(yaw), Math.cos(yaw)) * ease;
    v.angle.x += (THREE.MathUtils.clamp(base.x + v.offsetY, -1.35, 1.35) - v.angle.x) * ease;
    camera.position.copy(v.position);
    camera.quaternion.setFromEuler(v.angle);
    const progress = progressFor(v.distance);
    // Keep the two projector heads in frame in landscape and open the
    // vertical field of view on phones without distorting the scene.
    if (camera instanceof THREE.PerspectiveCamera) {
      const wall = 1 - THREE.MathUtils.smoothstep(Math.abs(v.distance - stops[2].distance), 0, 2.3);
      const lens = Math.max(0, 1.65 - camera.aspect) * 20;
      let fov = THREE.MathUtils.clamp(58 + wall * 11 + lens + v.zoom, 24, 92);
      // Keep all the touch targets in a row accessible on narrow screens.
      // Ease the wider lens in and out near the original gallery positions.
      if (!v.free && camera.aspect < 1.65) {
        const widths = [0.86, 0.8, 1.08, 0.63, 0.99, 0.48, 0.44];
        for (const { zone, distance } of stops) {
          const gap = Math.abs(distance - v.distance);
          if (gap >= 1.8) continue;
          const horizontal = widths[zone.id - 1];
          const fit = THREE.MathUtils.radToDeg(2 * Math.atan(horizontal / camera.aspect));
          const target = Math.max(fov, Math.min(144, fit + v.zoom));
          fov = THREE.MathUtils.lerp(target, fov, THREE.MathUtils.smoothstep(gap, 0, 1.8));
        }
      }
      if (v.cinema) {
        // Fit the projected image in portrait without cropping its sides.
        const horizontal = wall > 0.5 ? 1.14 : 0.42;
        const fit = THREE.MathUtils.radToDeg(2 * Math.atan(horizontal / camera.aspect));
        fov = THREE.MathUtils.clamp(Math.max(wall > 0.5 ? 74 : 39, fit) + v.zoom, 25, 142);
      }
      if (Math.abs(camera.fov - fov) > 0.01) {
        camera.fov += (fov - camera.fov) * ease;
        camera.updateProjectionMatrix();
      }
    }
    last.elapsed += dt;
    if (v.snap || last.playing !== v.playing || last.elapsed > 0.12) {
      const zone = v.free ? galleryAt(v.position, v.angle.y) : getZoneAtProgress(progress).id;
      report(progress, zone, v.playing);
      last.elapsed = 0;
      last.playing = v.playing;
    }
    v.snap = false;
  });
  return null;
}
