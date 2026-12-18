import * as THREE from 'three';
import { footprints } from './tour';
import { screenPoint } from './panorama';

function makeCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

export function createWarmWoodStoneFloorTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(1920, 1296);
  // 80 px per metre. Bake grain and contact shadows into a single floor atlas.
  const grain = ctx.createImageData(canvas.width, canvas.height);
  for (let i = 0; i < grain.data.length; i += 4) {
    const x = (i / 4) % 1920,
      y = Math.floor(i / 7680);
    const tile = Math.floor(x / 96) * 77 + Math.floor(y / 64) * 342;
    const base =
      95 +
      Math.sin(tile) * 4 +
      Math.sin(x * 0.037 + y * 0.023) * 2 +
      5 * (Math.random() - 0.5) -
      (x % 96 === 0 || y % 64 === 0 ? 17 : 0);
    grain.data.set([base + 8, base + 3, base - 3, 255], i);
  }
  ctx.putImageData(grain, 0, 0);
  const boxes = [
    ...footprints,
    [0, 0, 24, 0.1],
    [0, 0, 0.1, 16.2],
    [0, 16.1, 24, 16.2],
    [23.9, 0, 24, 16.2],
  ];
  for (const blur of [45, 10]) {
    ctx.shadowBlur = blur;
    ctx.shadowColor = 'rgba(5,3,2,.84)';
    ctx.fillStyle = '#211d19';
    for (const [left, top, right, bottom] of boxes)
      ctx.fillRect(left * 80, top * 80, (right - left) * 80, (bottom - top) * 80);
    ctx.beginPath();
    for (let i = 0; i <= 60; i++) {
      const p = screenPoint(i / 30 - 1, 0, 4.2);
      ctx.lineTo(p.x * 80, p.z * 80);
    }
    ctx.strokeStyle = '#151414';
    ctx.lineWidth = 13;
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createPlasterWallTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#ddd7ca';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle matte plaster / concrete architectural mottling
  for (let i = 0; i < 2400; i++) {
    const x = (i * 73) % 512;
    const y = (i * 197 + Math.floor(i / 7) * 31) % 512;
    const size = 2 + (i % 5);
    ctx.fillStyle = i % 2 === 0 ? 'rgba(40,36,30,0.028)' : 'rgba(255,252,244,0.04)';
    ctx.fillRect(x, y, size, size);
  }

  // Faint concrete formwork seams
  ctx.strokeStyle = 'rgba(40,36,30,0.08)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(256, 0);
  ctx.lineTo(256, 512);
  ctx.moveTo(0, 256);
  ctx.lineTo(512, 256);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 1.5);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createAzadHindFlagTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 340);
  // Saffron, white, green stripes (archival muted tones)
  ctx.fillStyle = '#c46c2b';
  ctx.fillRect(0, 0, 512, 113);
  ctx.fillStyle = '#edeae1';
  ctx.fillRect(0, 113, 512, 114);
  ctx.fillStyle = '#2d5a3b';
  ctx.fillRect(0, 227, 512, 113);

  // Leaping tiger silhouette and tapering tail, confined to the white band.
  ctx.fillStyle = '#5a3820';
  ctx.fill(
    new Path2D(
      'M207 164 Q187 164 181 150 Q174 144 176 157 Q180 172 210 171 Q209 181 199 185 L193 202 L205 201 L205 194 L230 181 Q255 191 274 174 L285 199 L301 202 L299 195 L292 191 L290 174 L317 186 L329 185 L325 179 L299 164 L310 158 L305 145 L300 142 L294 133 L288 139 Q274 139 264 151 Q248 164 229 159 Q214 154 207 164 Z',
    ),
  );
  ctx.fillStyle = '#f3ece0';
  for (let i = 0; i < 7; i++) {
    const x = 217 + i * 9;
    ctx.beginPath();
    ctx.moveTo(x, 156);
    ctx.lineTo(x + 4, 154);
    ctx.lineTo(x + 4, 171 + (i % 2) * 5);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createPortraitTexture(
  name: string,
  role: string,
  year: string,
  index: number,
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(384, 512);
  // Warm archival passe-partout frame
  ctx.fillStyle = '#edeae1';
  ctx.fillRect(0, 0, 384, 512);

  // Inner matte photograph tone
  const darkTones = ['#2f2b27', '#35312d', '#2b2824', '#38332e', '#2d2925'];
  ctx.fillStyle = darkTones[index % darkTones.length];
  ctx.fillRect(28, 28, 328, 360);

  // Subtle archival silhouette bust (non-cheesy gallery placeholder)
  const g = ctx.createRadialGradient(192, 165, 20, 192, 200, 160);
  g.addColorStop(0, 'rgba(237,234,225,0.28)');
  g.addColorStop(1, 'rgba(20,18,16,0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(28, 28, 328, 360);

  ctx.fillStyle = 'rgba(220,213,199,0.25)';
  ctx.beginPath();
  ctx.arc(192, 162, 54, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(192, 336, 98, 108, 0, Math.PI, 0, false);
  ctx.fill();

  // Caption plaque
  ctx.fillStyle = '#0A0A09';
  ctx.textAlign = 'center';
  ctx.font = '400 13px "Courier New", monospace';
  ctx.fillText(`PLATE 0${index + 1} · ${year}`, 192, 422);
  ctx.font = '400 22px Georgia, serif';
  ctx.fillText(name, 192, 456);
  ctx.fillStyle = '#4A4944';
  ctx.font = '400 13px "Courier New", monospace';
  ctx.fillText(role.toUpperCase(), 192, 482);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createTimelinePanelTexture(
  date: string,
  title: string,
  caption: string,
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 320);
  ctx.fillStyle = '#edeae1';
  ctx.fillRect(0, 0, 512, 320);

  ctx.strokeStyle = '#0A0A09';
  ctx.lineWidth = 4;
  ctx.strokeRect(12, 12, 488, 296);

  ctx.fillStyle = '#0A0A09';
  ctx.textAlign = 'left';
  ctx.font = '700 22px "Courier New", monospace';
  ctx.fillText(date, 34, 62);

  ctx.beginPath();
  ctx.moveTo(34, 80);
  ctx.lineTo(478, 80);
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.font = '400 32px Georgia, serif';
  ctx.fillText(title, 34, 134);

  ctx.fillStyle = '#4A4944';
  ctx.font = '400 18px system-ui, sans-serif';
  const words = caption.split(' ');
  let line = '';
  let y = 186;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > 430) {
      ctx.fillText(line, 34, y);
      line = word;
      y += 28;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, 34, y);

  ctx.fillStyle = '#0A0A09';
  ctx.font = '400 12px "Courier New", monospace';
  ctx.fillText('INA ARCHIVE · MOIRANG 1944', 34, 282);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createBookSpreadTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 320);
  ctx.fillStyle = '#f2efe6';
  ctx.fillRect(0, 0, 512, 320);

  // Center spine crease
  ctx.fillStyle = 'rgba(10,10,9,0.18)';
  ctx.fillRect(253, 0, 6, 320);

  // Left page
  ctx.fillStyle = '#0A0A09';
  ctx.font = '700 12px "Courier New", monospace';
  ctx.fillText('FOLIO 01 · 14 APR 1944', 24, 38);
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillText('Moirang', 24, 78);
  ctx.fillText('Campaign Ledger', 24, 108);
  ctx.fillStyle = '#4A4944';
  for (let i = 0; i < 8; i++) {
    ctx.fillRect(24, 138 + i * 16, i % 3 === 2 ? 150 : 196, 3);
  }

  // Right page map sketch
  ctx.strokeStyle = '#0A0A09';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(280, 32, 204, 180);
  ctx.beginPath();
  ctx.moveTo(295, 190);
  ctx.bezierCurveTo(330, 140, 390, 130, 465, 65);
  ctx.stroke();
  ctx.fillStyle = '#0A0A09';
  ctx.beginPath();
  ctx.arc(425, 100, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = '400 11px "Courier New", monospace';
  ctx.fillText('LOKTAK BASIN', 284, 240);
  ctx.fillText('INTERACTIVE BOOK · Z1', 284, 286);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createTheatreScreenTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(1024, 512);
  ctx.fillStyle = '#080807';
  ctx.fillRect(0, 0, 1024, 512);

  const g = ctx.createRadialGradient(512, 256, 30, 512, 256, 480);
  g.addColorStop(0, 'rgba(237,234,225,0.14)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 512);

  ctx.strokeStyle = 'rgba(237,234,225,0.22)';
  ctx.lineWidth = 2;
  ctx.strokeRect(36, 36, 952, 440);

  ctx.fillStyle = '#EDEAE1';
  ctx.textAlign = 'center';
  ctx.font = '400 18px "Courier New", monospace';
  ctx.fillText('ZONE Z7 · FREEDOM THEATRE · 36 SEATS', 512, 210);
  ctx.font = '400 58px Georgia, serif';
  ctx.fillText('Moirang 1944', 512, 276);
  ctx.fillStyle = 'rgba(237,234,225,0.6)';
  ctx.font = '400 16px "Courier New", monospace';
  ctx.fillText('INDIAN NATIONAL ARMY   /   MANIPUR', 512, 326);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
