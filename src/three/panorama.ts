import * as THREE from 'three';

// The gallery opens towards the timeline. Going left to right on the screen
// decreases world X when viewed from the north.
export const screen = {
  x: 13.8,
  z: 4.05,
  radius: 4.12,
  halfAngle: 1.04,
  bottom: 0.39,
  height: 3.08,
};
export const projectors = [-1, 1].map((side) => ({
  side,
  lens: new THREE.Vector3(screen.x + side * 1.19, 3.05, 6.06),
  center: screenPoint(side * 0.5, 0.5),
}));

export function screenPoint(t: number, v: number, radius = screen.radius) {
  const a = t * screen.halfAngle;
  return new THREE.Vector3(
    screen.x + radius * Math.sin(a),
    screen.bottom + v * screen.height,
    screen.z + radius * Math.cos(a),
  );
}

export function curvedTrim(inner: number, outer: number, height: number) {
  const section = new THREE.Shape();
  for (const r of [outer, inner]) {
    for (let i = 0; i <= 80; i++) {
      const t = (i / 40 - 1) * (r === outer ? 1 : -1);
      const { x, z } = screenPoint(t, 0, r);
      if (i === 0 && r === outer) section.moveTo(x, -z);
      else section.lineTo(x, -z);
    }
  }
  section.closePath();
  return new THREE.ExtrudeGeometry(section, {
    bevelEnabled: false,
    depth: height,
  }).rotateX(-Math.PI / 2);
}

// A single-sided surface with inward normals and right-reading UVs.
export function screenGeometry() {
  const geo = new THREE.PlaneGeometry(1, 1, 96, 1);
  const { position, uv } = geo.attributes;
  for (let i = 0; i < position.count; i++) {
    const p = screenPoint(1 - 2 * uv.getX(i), uv.getY(i));
    position.setXYZ(i, p.x, p.y, p.z);
  }
  geo.computeVertexNormals();
  return geo;
}
