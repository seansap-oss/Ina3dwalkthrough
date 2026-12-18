import { useEffect, useMemo } from 'react';
import { CanvasTexture, SRGBColorSpace } from 'three';
import { createAzadHindFlagTexture } from './proceduralTextures';

// Interpretive illustrations for the existing sloped mounts. These are not scans.
function illustration(id: string) {
  const wall = id === 'wall';
  const el = document.createElement('canvas');
  const w = (el.width = wall ? 400 : 768),
    h = (el.height = wall ? 760 : 400);
  const c = el.getContext('2d')!;
  const ink = '#442c20';
  const paper = c.createLinearGradient(0, 0, w, h);
  paper.addColorStop(0, '#b1915d');
  paper.addColorStop(0.35, '#f4dfaf');
  paper.addColorStop(1, '#cfb281');
  c.fillStyle = paper;
  c.fillRect(0, 0, w, h);
  c.strokeStyle = ink;
  c.lineWidth = 4;
  c.strokeRect(13, 13, w - 26, h - 26);
  c.fillStyle = ink;
  c.textAlign = 'center';
  function label(text: string, y: number, size: number) {
    c.font = 'bold ' + size + 'px Georgia, serif';
    c.fillText(text, w / 2, y);
  }
  function circle(x: number, y: number, r: number) {
    c.beginPath();
    c.arc(x, y, r, 0, 2 * Math.PI);
    c.fill();
  }
  if (wall || id === 'art-z4-route') {
    c.strokeStyle = '#84734f70';
    c.lineWidth = 2;
    for (let x = 30; x < w - 30; x += 44) c.stroke(new Path2D('M' + x + ' 20v' + (h - 40)));
    for (let y = 30; y < h - 30; y += 44) c.stroke(new Path2D('M20 ' + y + 'h' + (w - 40)));
    for (let i = 0; i < 27; i++) {
      c.beginPath();
      for (let y = 26; y < h - 26; y += 5)
        c.lineTo(45 + 7 * i + 25 * Math.sin(y / 33 + i * 0.08) + 12 * Math.sin(y / 17), y);
      c.stroke();
    }
    c.strokeStyle = '#508585';
    c.lineWidth = 10;
    c.stroke(new Path2D('M300 20 Q200 150 310 230 T260 ' + (h - 25)));
    c.strokeStyle = c.fillStyle = '#953d25';
    c.setLineDash([17, 6]);
    c.lineWidth = 8;
    c.stroke(new Path2D('M80 ' + (h - 32) + ' Q' + w + ' ' + (h - 140) + ' ' + w * 0.56 + ' 115'));
    circle(w * 0.56, 115, 15);
    label('MOIRANG', 75, 44);
  } else if (id === 'art-z4-dispatch') {
    label('FIELD  DISPATCH', 92, 55);
    label('MOIRANG     •     14 APR 1944', 156, 35);
    for (let i = 0; i < 5; i++) c.fillRect(70, 210 + i * 25, 620 - (i % 3) * 70, 6);
    c.strokeStyle = c.fillStyle = '#9b3923';
    c.beginPath();
    c.arc(612, 284, 78, 0, Math.PI * 2);
    c.stroke();
    c.font = 'bold 48px Georgia';
    c.fillText('INA', 612, 298);
  } else if (id === 'art-z5-showcase') {
    c.strokeStyle = c.fillStyle = '#285346';
    for (const x of [138, 630]) {
      for (let i = 0; i < 24; i++) {
        c.beginPath();
        c.ellipse(x, 200, 106, 55, (i * Math.PI) / 24, 0, Math.PI * 2);
        c.stroke();
      }
    }
    label('AZAD HIND', 86, 50);
    label('1', 285, 216);
    label('ILLUSTRATION', 355, 28);
  } else if (id === 'art-z5-stamps') {
    c.fillStyle = '#382b20';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 8; i++) {
      const x = 60 + (i % 4) * 164,
        y = 30 + Math.floor(i / 4) * 175;
      c.fillStyle = '#f5e4c0';
      c.fillRect(x, y, 154, 161);
      c.fillStyle = '#382b20';
      for (let j = 6; j < 154; j += 12)
        for (const k of [0, 1]) {
          circle(x + j, y + k * 161, 4);
          circle(x + 154 * k, y + j, 4);
        }
      c.fillStyle = ['#496955', '#91412c', '#38516b', '#ab7233'][i % 4];
      c.fillRect(x + 10, y + 10, 134, 141);
      c.fillStyle = '#fff0be';
      c.font = 'bold 64px Georgia';
      c.fillText('✶', x + 77, y + 85);
      c.font = 'bold 20px Georgia';
      c.fillText('AZAD HIND', x + 77, y + 128);
    }
  } else if (id === 'art-z5-letter') {
    c.strokeStyle = '#926e49';
    c.lineWidth = 7;
    c.stroke(new Path2D('M18 382 L384 128 L750 382'));
    c.fillStyle = paper;
    const fold = new Path2D('M18 18 L384 266 L750 18');
    c.fill(fold);
    c.stroke(fold);
    c.fillStyle = '#802e23';
    circle(384, 236, 58);
    c.fillStyle = '#d69152';
    label('INA', 246, 31);
  } else {
    const flag = createAzadHindFlagTexture();
    if (id === 'art-z5-badge') {
      c.fillStyle = '#352925';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#cc9852';
      circle(w / 2, 200, 184);
      c.fillStyle = '#41250f';
      circle(w / 2, 200, 170);
      c.fillStyle = '#e9b960';
      circle(w / 2, 200, 161);
      c.drawImage(flag.image, 167, 126, 170, 81, 233, 125, 302, 144);
      c.fillStyle = ink;
      label('I  N  A', 319, 43);
    } else c.drawImage(flag.image, 20, 20, w - 40, h - 40);
    flag.dispose();
  }
  const texture = new CanvasTexture(el);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export function CasePlate({ id }: { id: string }) {
  const texture = useMemo(() => illustration(id), [id]);
  useEffect(() => () => texture.dispose(), [texture]);
  return <meshBasicMaterial map={texture} toneMapped={false} />;
}
