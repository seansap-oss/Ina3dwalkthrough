import { statSync } from 'node:fs';
import {
  timeline,
  cabinet,
  INTERACTIVE_ARTIFACTS as items,
} from '../src/data/interactiveArtifacts.ts';
import assert from 'node:assert/strict';
import { Vector3, Euler, Raycaster, Mesh, MeshBasicMaterial } from 'three';
import {
  galleryAt,
  route,
  distanceFor,
  progressFor,
  stops,
  frameAt,
  canStand,
} from '../src/three/tour.ts';
import { screenGeometry, screenPoint, projectors } from '../src/three/panorama.ts';
import { getZoneAtProgress } from '../src/data/museumManifest.ts';

assert.equal(stops.length, 7);
const p = new Vector3(),
  angle = new Euler();
for (const { zone, progress, distance } of stops) {
  assert.equal(getZoneAtProgress(progress).id, zone.id);
  assert.ok(Math.abs(progressFor(distanceFor(progress)) - progress) < 1e-10);
  frameAt(distance, p, angle);
  assert.ok(p.distanceTo(zone.cameraPosition) < 0.0001, zone.code + ' position');
  assert.equal(galleryAt(p, angle.y), zone.id, zone.code + ' free exploration');
  const view = new Vector3(0, 0, -1).applyEuler(angle);
  const expected = new Vector3().copy(zone.cameraTarget).sub(p).normalize();
  assert.ok(view.dot(expected) > 0.99999, zone.code + ' target');
}
for (const { x, z } of route.getSpacedPoints(2000)) {
  assert.ok(canStand(x, z), 'blocked path at ' + x + ',' + z);
}
assert.equal(canStand(21, 3), false);
assert.equal(canStand(5.6, 6.8), false);
assert.equal(canStand(13.8, 8.17), false);
const wall = new Mesh(screenGeometry(), new MeshBasicMaterial());
const cast = (from, t) =>
  new Raycaster(from, screenPoint(t, 0.5).sub(from).normalize()).intersectObject(wall)[0];
const eye = new Vector3().copy(stops[2].zone.cameraPosition);
assert.ok(cast(eye, 0.6).uv.x < cast(eye, -0.6).uv.x, 'text orientation');
assert.equal(cast(new Vector3(13.8, 1.65, 10), 0), undefined, 'no image on back');
assert.equal(projectors.length, 2);
for (const { side, lens } of projectors) {
  for (const fraction of [-0.075, 0.5, 0.985]) {
    const hit = cast(lens, side * fraction);
    assert.ok(hit && hit.point.distanceTo(screenPoint(side * fraction, 0.5)) < 0.001);
  }
}
console.log(
  'Passed: 7 camera stops, 2001 clear route samples, collision guards, screen orientation and two throws.',
);

assert.equal(timeline.length, 3);
assert.equal(cabinet.length, 4);
for (const key of ['id', 'catalogCode', 'position']) {
  assert.equal(
    new Set(items.map((item) => String(item[key]))).size,
    items.length,
    'Duplicate ' + key,
  );
}
for (const a of items) {
  for (const language of ['EN', 'HI', 'MEI', 'JA']) {
    assert.ok(a.title[language].trim() && a.story[language].trim(), a.id + ' ' + language);
  }
}
for (const id of [...items.map((a) => a.id), 'safety']) {
  for (const lang of ['en', 'hi']) {
    const file = '../public/audio/' + id + '-' + lang + '.mp3';
    assert.ok(statSync(new URL(file, import.meta.url)).size > 10000, file);
  }
}
for (const name of ['moirang-1944.mp4', 'moirang-1944-wide.mp4']) {
  assert.ok(statSync(new URL('../public/' + name, import.meta.url)).size > 100000, name);
}
console.log(
  'Passed: ' + items.length + ' distinct exhibits, four languages, both audio sets and film files.',
);
