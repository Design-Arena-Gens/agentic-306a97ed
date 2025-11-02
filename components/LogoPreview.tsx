"use client";
import { useMemo, useState } from 'react';

export function LogoPreview({ data }: { data: { name: string; palette: string[]; style: 'minimal'|'dynamic' } }){
  const [seed, setSeed] = useState(0);
  const svg = useMemo(() => buildSVG(data, seed), [data, seed]);
  const blob = new Blob([svg], {type:'image/svg+xml'});
  const url = URL.createObjectURL(blob);

  return (
    <div>
      <div className="previewGrid">
        <div className="previewItem">
          <header>?????? (SVG)</header>
          <div className="content" style={{padding:0}}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt="logo" style={{width:260, height:260}} />
          </div>
        </div>
      </div>
      <div style={{display:'flex', gap:8, marginTop:8}}>
        <a className="button" download={`logo-${data.name}.svg`} href={url}>????? SVG</a>
        <button className="button secondary" onClick={()=>setSeed(s=>s+1)}>????? ?????</button>
      </div>
    </div>
  );
}

function buildSVG(data: { name: string; palette: string[]; style: 'minimal'|'dynamic' }, seed: number){
  const colors = data.palette;
  const bg = colors[0];
  const fg = colors[3] || '#fff';
  const accent = colors[1] || '#ccc';
  const icon = generateIcon(seed, accent, fg);
  const fontSize = 42;
  return `<?xml version="1.0" encoding="UTF-8"?>
  <svg width="800" height="400" viewBox="0 0 800 400" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="g1" x1="0" x2="1" y1="0" y2="1">
        <stop offset="0" stop-color="${bg}"/>
        <stop offset="1" stop-color="${accent}"/>
      </linearGradient>
    </defs>
    <rect width="800" height="400" fill="url(#g1)"/>
    ${icon}
    <text x="420" y="220" font-family="ui-sans-serif, system-ui" font-size="${fontSize}" font-weight="700" fill="#ffffff" text-anchor="start">${escapeXml(data.name)}</text>
    <text x="420" y="260" font-family="ui-sans-serif, system-ui" font-size="16" fill="rgba(255,255,255,0.9)" text-anchor="start">${data.style==='minimal'?'Brand Identity':'Creative Studio'}</text>
  </svg>`;
}

function generateIcon(seed: number, c1: string, c2: string){
  const r = (n: number) => Math.abs(Math.sin(seed + n))
  const cx = 200 + r(1)*40;
  const cy = 200 + r(2)*40;
  const R = 90 + r(3)*30;
  const r2 = 40 + r(4)*30;
  return `
    <circle cx="${cx}" cy="${cy}" r="${R}" fill="${c1}" opacity="0.85" />
    <polygon points="${cx-20},${cy-r2} ${cx+r2},${cy} ${cx-20},${cy+r2}" fill="${c2}" opacity="0.9" />
  `;
}

function escapeXml(unsafe: string) {
  return unsafe.replace(/[<>&'\"]/g, function (c) {
    switch (c) {
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '&': return '&amp;';
      case '"': return '&quot;';
      case "'": return '&apos;';
      default: return c;
    }
  });
}
