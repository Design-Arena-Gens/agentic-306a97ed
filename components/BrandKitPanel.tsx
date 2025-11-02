"use client";
import JSZip from 'jszip';
import { useMemo } from 'react';

export function BrandKitPanel({ data, inline }: { data: { name: string; palette: string[]; tone: string }, inline?: boolean }){
  const guide = useMemo(() => buildGuide(data), [data]);
  const paletteBlocks = data.palette.map((c, i) => (
    <div key={i} style={{display:'flex', alignItems:'center', gap:8}}>
      <div style={{width:28, height:28, borderRadius:6, background:c, border:'1px solid #22314a'}}/>
      <div style={{fontFamily:'monospace'}}>{c.toUpperCase()}</div>
    </div>
  ));

  const download = async () => {
    const zip = new JSZip();
    zip.file('brand.json', JSON.stringify(data, null, 2));
    zip.file('guide.md', guide);
    const logoSvg = `<svg xmlns='http://www.w3.org/2000/svg' width='800' height='400'><rect width='800' height='400' fill='${data.palette[0]}'/><text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' font-family='system-ui' font-size='48' fill='white' font-weight='700'>${data.name}</text></svg>`;
    zip.file('logo.svg', logoSvg);
    const blob = await zip.generateAsync({type:'blob'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `${data.name}-brand-kit.zip`; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div style={{display:'grid', gridTemplateColumns:inline? '1fr': '1fr 1fr', gap:12}}>
        <div className="card">
          <div className="sectionTitle">Colors</div>
          <div style={{display:'grid', gridTemplateColumns: '1fr 1fr', gap:12}}>
            {paletteBlocks}
          </div>
        </div>
        {!inline && (
          <div className="card">
            <div className="sectionTitle">Tone & Typography</div>
            <div>Style: <b>{englishTone(data.tone)}</b></div>
            <div>Fonts: <code>Inter, Cairo, Tajawal</code></div>
            <div>Usage: strong contrast, whitespace, authentic photography.</div>
          </div>
        )}
      </div>
      <div style={{display:'flex', gap:8, marginTop:8}}>
        <button className="button" onClick={download}>Download Brand Kit</button>
      </div>
    </div>
  );
}

function buildGuide(data: { name: string; palette: string[]; tone: string }){
  return `# Brand Guide: ${data.name}

## Palette
${data.palette.map((c,i)=>`- ${i+1}. ${c}`).join('\n')}

## Tone
- ${data.tone}

## Typography
- Headlines: Inter ExtraBold
- Arabic: Cairo / Tajawal
- Body: Inter Regular

## Imagery
- Real-life, high contrast, friendly faces
- Clean compositions, negative space
`;
}

function englishTone(t: string){
  if (t==='luxury') return 'Luxury';
  if (t==='friendly') return 'Friendly';
  return 'Modern';
}
