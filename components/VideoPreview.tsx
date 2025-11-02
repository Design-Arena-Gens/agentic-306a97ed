"use client";
import { useEffect, useRef, useState } from 'react';

export function VideoPreview({ data }: { data: { text: string; duration: number; palette: string[] } }){
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [recordingUrl, setRecordingUrl] = useState<string>("");

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;
    const w = 720, h = 1280;
    canvas.width = w; canvas.height = h;

    // simple loop to animate preview
    let t = 0;
    let raf = 0;
    function draw(){
      const p = (Date.now()/1000) % 4;
      renderFrame(ctx, w, h, p, data);
      raf = requestAnimationFrame(draw);
    }
    draw();
    return ()=> cancelAnimationFrame(raf);
  }, [data]);

  const record = async () => {
    const canvas = canvasRef.current!;
    const stream = canvas.captureStream(30);
    const chunks: Blob[] = [];
    const rec = new MediaRecorder(stream, { mimeType: 'video/webm;codecs=vp9' });
    rec.ondataavailable = (e) => { if(e.data.size>0) chunks.push(e.data); };
    rec.onstop = () => {
      const blob = new Blob(chunks, {type:'video/webm'});
      setRecordingUrl(URL.createObjectURL(blob));
    };
    rec.start();
    await waitMs(Math.min(Math.max(data.duration,3),15)*1000);
    rec.stop();
  };

  return (
    <div>
      <div className="previewGrid">
        <div className="previewItem">
          <header>Preview</header>
          <div className="content" style={{padding:0}}>
            <canvas ref={canvasRef} style={{width:220, height:391}} />
          </div>
        </div>
      </div>
      <div style={{display:'flex', gap:8, marginTop:8}}>
        <button className="button" onClick={record}>Export WebM</button>
        {recordingUrl && <a className="button secondary" href={recordingUrl} download={`video-${data.duration}s.webm`}>Download</a>}
      </div>
    </div>
  );
}

function renderFrame(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, data: { text: string; palette: string[] }){
  // bg gradient
  const g = ctx.createLinearGradient(0,0,w,h);
  g.addColorStop(0, data.palette[0]);
  g.addColorStop(1, data.palette[3] || data.palette[1] || '#222');
  ctx.fillStyle = g; ctx.fillRect(0,0,w,h);

  // moving circles
  for (let i=0;i<8;i++){
    const ang = (i/8)*Math.PI*2 + t;
    const cx = w/2 + Math.cos(ang)* (120 + i*18);
    const cy = h/2 + Math.sin(ang)* (140 + i*22);
    ctx.globalAlpha = 0.08 + i*0.06;
    ctx.fillStyle = data.palette[(i+2)%data.palette.length] || '#fff';
    ctx.beginPath(); ctx.arc(cx, cy, 60 + i*6, 0, Math.PI*2); ctx.fill();
  }
  ctx.globalAlpha = 1;

  // title
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 56px ui-sans-serif';
  wrapCenter(ctx, data.text, w/2, h*0.28, w*0.8, 66);
  ctx.font = '500 22px ui-sans-serif';
  wrapCenter(ctx, 'Smart, fast design', w/2, h*0.5, w*0.7, 30);
}

function wrapCenter(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, lineHeight: number){
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (let n = 0; n < words.length; n++) {
    const testLine = line + words[n] + ' ';
    const metrics = ctx.measureText(testLine);
    const testWidth = metrics.width;
    if (testWidth > maxWidth && n > 0) {
      ctx.fillText(line, x, yy);
      line = words[n] + ' ';
      yy += lineHeight;
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line, x, yy);
}

function waitMs(ms: number){ return new Promise(res=>setTimeout(res, ms)); }
