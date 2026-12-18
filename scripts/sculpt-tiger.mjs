// Generate a bronze maquette of the leaping tiger with smooth implicit
// anatomy, tapering limbs and patina. Run with node scripts/sculpt-tiger.mjs.
import { MarchingCubes } from 'three/addons/objects/MarchingCubes.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import {
  MeshStandardMaterial,
  BufferGeometry,
  Float32BufferAttribute,
  CatmullRomCurve3,
  Vector3,
} from 'three';
import { writeFileSync } from 'node:fs';

const n = 160,
  grid = new MarchingCubes(n, new MeshStandardMaterial(), false, false, 110000);
grid.isolation = 0;
grid.field.fill(-1);
const voxel = 2 / n;
function form(x, y, z, rx, ry, rz, tilt = 0, s = 0.034) {
  const c = Math.cos(tilt),
    t = Math.sin(tilt),
    p = Math.min(rx, ry, rz);
  const lo = (v, r) => Math.max(0, Math.floor((1 + v - r * (1 + s / p)) / voxel));
  const hi = (v, r) => Math.min(n - 1, Math.ceil((1 + v + r * (1 + s / p)) / voxel));
  const w = Math.abs(c * rx) + Math.abs(t * ry),
    h = Math.abs(t * rx) + Math.abs(c * ry);
  for (let k = lo(z, rz); k <= hi(z, rz); k++)
    for (let j = lo(y, h); j <= hi(y, h); j++)
      for (let i = lo(x, w); i <= hi(x, w); i++) {
        const a = i * voxel - 1 - x,
          b = j * voxel - 1 - y,
          d = k * voxel - 1 - z;
        const f =
          p *
          (1 -
            Math.sqrt(((c * a + t * b) / rx) ** 2 + ((c * b - t * a) / ry) ** 2 + (d / rz) ** 2));
        const index = i + n * (j + n * k),
          old = grid.field[index];
        grid.field[index] = Math.max(f, old) + Math.max(0, s - Math.abs(f - old)) ** 2 / (4 * s);
      }
}
function limb(a, b, r, h = r) {
  const [x, y, z] = a,
    [u, v, w] = b;
  form(
    (x + u) / 2,
    (y + v) / 2,
    (z + w) / 2,
    Math.hypot(u - x, v - y) * 0.5 + r * 0.57,
    r,
    h,
    Math.atan2(v - y, u - x),
    0.024,
  );
}
// Chest, ribcage, loin and haunch
form(-0.16, 0.068, 0, 0.298, 0.155, 0.139, 0.06);
form(0.096, 0.091, 0, 0.276, 0.109, 0.108, -0.06);
form(0.315, 0.04, 0, 0.18, 0.143, 0.134, -0.26);
form(-0.343, 0.114, 0, 0.192, 0.164, 0.154, -0.27);
form(-0.462, 0.17, 0, 0.178, 0.139, 0.144, -0.27);
form(-0.572, 0.194, 0, 0.129, 0.128, 0.128);
form(-0.677, 0.169, 0, 0.091, 0.063, 0.084, -0.06, 0.016);
form(-0.686, 0.111, 0, 0.068, 0.032, 0.065, -0.05, 0.012);
form(-0.751, 0.186, 0, 0.033, 0.024, 0.048, 0, 0.009);
for (const side of [-1, 1]) {
  form(-0.516, 0.291, side * 0.092, 0.045, 0.06, 0.027, -0.48, 0.012);
  form(-0.587, 0.152, side * 0.082, 0.09, 0.081, 0.059, 0.28, 0.011);
  form(-0.655, 0.242, side * 0.078, 0.057, 0.02, 0.029, -0.36, 0.009);
  form(-0.703, 0.149, side * 0.047, 0.056, 0.043, 0.042, 0, 0.012);
  const near = side === 1,
    z = side * 0.109;
  const arm = near ? [-0.493, -0.015, z] : [-0.4, -0.092, z];
  const wrist = near ? [-0.773, 0.024, z] : [-0.665, -0.132, z];
  form(-0.337, 0.071, z, 0.105, 0.139, 0.066, -0.15);
  limb([-0.335, 0.098, z], arm, 0.072, 0.057);
  limb(arm, wrist, 0.044, 0.043);
  const knee = near ? [0.23, -0.092, z] : [0.33, -0.054, z];
  const heel = near ? [0.43, -0.195, z] : [0.561, -0.137, z];
  const ankle = near ? [0.366, -0.302, z] : [0.667, -0.231, z];
  limb([0.374, 0.081, z], knee, 0.103, 0.071);
  limb(knee, heel, 0.051, 0.048);
  limb(heel, ankle, 0.031);
  for (const [x, y, z] of [wrist, ankle]) {
    form(x - 0.027, y - 0.018, z, 0.067, 0.04, 0.048, 0.25, 0.012);
    for (let i = -1; i <= 1; i++)
      form(x - 0.075, y - 0.034, z + i * 0.027, 0.032, 0.024, 0.017, 0.33, 0.005);
  }
}
const tail = new CatmullRomCurve3(
  [
    [0.4, 0.07],
    [0.55, 0.018],
    [0.73, -0.017],
    [0.883, 0.017],
    [0.936, 0.113],
    [0.89, 0.173],
    [0.838, 0.157],
  ].map(([x, y]) => new Vector3(x, y, 0)),
);
tail.getSpacedPoints(56).forEach(({ x, y, z }, i) => {
  const r = 0.019 + 0.012 * Math.exp(-i * 0.09) + 0.005 * Math.exp(-((56 - i) ** 2) / 15);
  form(x, y, z, r, r, r, 0, 0.008);
});
grid.update();
const raw = new BufferGeometry();
raw.setAttribute(
  'position',
  new Float32BufferAttribute(grid.geometry.attributes.position.array.slice(0, 3 * grid.count), 3),
);
const mesh = mergeVertices(raw, 0.00001);
mesh.computeVertexNormals();
const { position: p, normal } = mesh.attributes;
const header = Buffer.from(
  [
    'ply',
    'format binary_little_endian 1.0',
    'element vertex ' + p.count,
    ...['x', 'y', 'z', 'nx', 'ny', 'nz'].map((a) => 'property float ' + a),
    ...['red', 'green', 'blue'].map((a) => 'property uchar ' + a),
    'element face ' + mesh.index.count / 3,
    'property list uchar int vertex_indices',
    'end_header',
    '',
  ].join('\n'),
);
const bytes = Buffer.alloc(27 * p.count + (13 * mesh.index.count) / 3);
let offset = 0;
for (let i = 0; i < p.count; i++) {
  const x = p.getX(i),
    y = p.getY(i),
    z = Math.abs(p.getZ(i));
  const stripe = Math.sin(
    x * 63 + 1.65 * Math.sin(y * 14 + x * 11) + Math.sin(x * 27 + 2 * z) + y * 5,
  );
  const dark =
    (stripe > 0.76 && x > -0.55 && (y > -0.09 || x > 0.48)) ||
    (x < -0.605 && Math.sin(69 * y + x * 28) > 0.65) ||
    (x < -0.748 && y > 0.17);
  const patina =
    (dark ? 0.48 : 1) *
    (0.92 + 0.04 * Math.sin(121 * y + 36 * x) + 0.04 * Math.sin(124 * x - 45 * z));
  for (const a of [p, normal])
    for (let c = 0; c < 3; c++) offset = bytes.writeFloatLE(a.array[3 * i + c], offset);
  for (const col of [236, 169, 88]) bytes[offset++] = col * patina;
}
for (let i = 0; i < mesh.index.count; i += 3) {
  bytes[offset++] = 3;
  for (let j = 0; j < 3; j++) offset = bytes.writeInt32LE(mesh.index.array[i + j], offset);
}
writeFileSync(
  new URL('../public/springing-tiger.ply', import.meta.url),
  Buffer.concat([header, bytes]),
);
console.log(p.count, 'vertices', mesh.index.count / 3, 'faces');
