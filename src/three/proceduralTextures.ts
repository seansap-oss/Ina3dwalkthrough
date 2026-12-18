import * as THREE from 'three';

function makeCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

export function createWarmWoodStoneFloorTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#c8beab';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle stone/warm timber plank grid
  const rows = 8;
  const rowH = 512 / rows;
  for (let r = 0; r < rows; r++) {
    const shade = 192 + ((r * 13) % 18) - 9;
    ctx.fillStyle = `rgb(${shade + 8}, ${shade}, ${shade - 18})`;
    ctx.fillRect(0, r * rowH, 512, rowH - 2);

    // Subtle longitudinal grain
    for (let g = 0; g < 16; g++) {
      const y = r * rowH + ((g * 4.1) % (rowH - 3));
      ctx.fillStyle = g % 2 === 0 ? 'rgba(90,74,56,0.06)' : 'rgba(255,250,240,0.06)';
      ctx.fillRect(0, y, 512, 1.5);
    }

    // Staggered vertical joints
    const offset = (r % 2) * 128;
    ctx.fillStyle = 'rgba(72,62,50,0.22)';
    ctx.fillRect(0, r * rowH + rowH - 2, 512, 2);
    for (let x = offset; x < 512; x += 256) {
      ctx.fillRect(x, r * rowH, 2, rowH);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 6);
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

export function createCurved1944WallTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(2048, 640);
  ctx.fillStyle = '#171614';
  ctx.fillRect(0, 0, 2048, 640);

  // Subtle warm archival projection wash
  const grad = ctx.createRadialGradient(1024, 300, 80, 1024, 320, 960);
  grad.addColorStop(0, 'rgba(237,234,225,0.22)');
  grad.addColorStop(0.55, 'rgba(139,108,74,0.09)');
  grad.addColorStop(1, 'rgba(10,10,9,0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 2048, 640);

  // Contour lines evoking Manipur / Loktak terrain
  ctx.strokeStyle = 'rgba(237,234,225,0.16)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 8; i++) {
    ctx.beginPath();
    ctx.moveTo(0, 120 + i * 58);
    for (let x = 0; x <= 2048; x += 64) {
      const y = 120 + i * 58 + Math.sin(x * 0.004 + i * 0.8) * 28 + Math.cos(x * 0.009) * 14;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Framing archival datum lines
  ctx.strokeStyle = 'rgba(237,234,225,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(140, 84);
  ctx.lineTo(1908, 84);
  ctx.moveTo(140, 556);
  ctx.lineTo(1908, 556);
  ctx.stroke();

  // Monumental "1944" signage in center of 270° wall
  ctx.fillStyle = '#EDEAE1';
  ctx.textAlign = 'center';
  ctx.font = '400 220px Georgia, serif';
  ctx.fillText('1944', 1024, 385);

  ctx.font = '400 26px "Courier New", monospace';
  ctx.fillStyle = 'rgba(237,234,225,0.82)';
  ctx.fillText('14 APRIL · MOIRANG · FIRST FREE SOIL OF INDIA', 1024, 456);

  // Flanking editorial notes
  ctx.font = '400 20px "Courier New", monospace';
  ctx.fillStyle = 'rgba(237,234,225,0.62)';
  ctx.fillText('RANGOON → TIDDIM', 380, 320);
  ctx.fillText('BISHNUPUR → MOIRANG', 1668, 320);
  ctx.font = 'italic 30px Georgia, serif';
  ctx.fillText('Operation U-Go', 380, 365);
  ctx.fillText('Azad Hind Fauj HQ', 1668, 365);

  const tex = new THREE.CanvasTexture(canvas);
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

  // Stylized leaping tiger medallion
  ctx.strokeStyle = '#0A0A09';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(256, 170, 38, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#6b4423';
  ctx.beginPath();
  ctx.ellipse(256, 170, 28, 11, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0A0A09';
  ctx.font = '700 13px "Courier New", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('AZAD HIND', 256, 218);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createPortraitTexture(
  name: string,
  role: string,
  year: string,
  index: number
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
  caption: string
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
  ctx.fillText('18 MIN ARCHIVAL DOCUMENTARY · EN / MEI / HI', 512, 326);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
