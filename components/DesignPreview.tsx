"use client";
import { useEffect, useRef, useState } from 'react';

export function DesignPreview({ data }: { data: { prompt: string; size: 'square'|'story'|'fb'; palette: string[]; headline: string; sub: string } }){
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [url, setUrl] = useState<string>("");

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;

    const sizeMap = {
      square: { w: 1080, h: 1080 },
      story: { w: 1080, h: 1920 },
      fb: { w: 1200, h: 630 }
    } as const;
    const { w, h } = sizeMap[data.size];
    canvas.width = w; canvas.height = h;

    // background gradient
    const g = ctx.createLinearGradient(0,0,w,h);
    g.addColorStop(0, data.palette[0]);
    g.addColorStop(1, data.palette[3] || data.palette[1] || '#222');
    ctx.fillStyle = g; ctx.fillRect(0,0,w,h);

    // abstract shapes
    for (let i=0;i<5;i++){
      ctx.globalAlpha = 0.08 + i*0.04;
      ctx.fillStyle = data.palette[(i+2)%data.palette.length] || '#fff';
      const cx = (i*97 % 100)/100 * w;
      const cy = (i*53 % 100)/100 * h;
      const r = Math.min(w,h) * (0.08 + (i*0.02));
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI*2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // headline
    ctx.fillStyle = '#ffffff';
    ctx.font = `${Math.round(Math.min(w,h)*0.08)}px ui-sans-serif, system-ui`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    wrapText(ctx, data.headline, 64, 64, w-128, Math.round(Math.min(w,h)*0.1));

    // sub
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.font = `${Math.round(Math.min(w,h)*0.035)}px ui-sans-serif, system-ui`;
    wrapText(ctx, data.sub, 64, Math.round(h*0.35), w-128, Math.round(Math.min(w,h)*0.05));

    setUrl(canvas.toDataURL('image/png'));
  }, [data]);

  return (
    <div>
      <div className="previewGrid">
        <div className="previewItem">
          <header>Preview</header>
          <div className="content" style={{padding:0}}>
            <canvas ref={canvasRef} style={{width:280, height: data.size==='story'? 497 : data.size==='fb'? 147 : 280}} />
          </div>
        </div>
      </div>
      <div style={{display:'flex', gap:8, marginTop:8}}>
        <a className="button" download={`design-${data.size}.png`} href={url || '#'}>Download PNG</a>
        <button className="button secondary" onClick={()=>navigator.clipboard.writeText(data.prompt)}>Copy prompt</button>
      </div>
    </div>
  );
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, lineHeight: number) {
  const words = text.split(' ');
  let line = '';
  for (let n = 0; n < words.length; n++) {
    const testLine = line + words[n] + ' ';
    const metrics = ctx.measureText(testLine);
    const testWidth = metrics.width;
    if (testWidth > maxWidth && n > 0) {
      ctx.fillText(line, x, y);
      line = words[n] + ' ';
      y += lineHeight;
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line, x, y);
}
