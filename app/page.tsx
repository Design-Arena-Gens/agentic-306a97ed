"use client";
import { useEffect, useMemo, useRef, useState } from 'react';
import { useChatStore } from '@/lib/store';
import { Agent } from '@/lib/agent';
import { DesignPreview } from '@/components/DesignPreview';
import { LogoPreview } from '@/components/LogoPreview';
import { BrandKitPanel } from '@/components/BrandKitPanel';
import { VideoPreview } from '@/components/VideoPreview';

export default function Page() {
  const { messages, sendUser, sendAgent, tasks, addTask, setActiveTaskId, activeTaskId } = useChatStore();
  const [input, setInput] = useState("");
  const agent = useMemo(() => new Agent({ addTask, sendAgent, setActiveTaskId }), [addTask, sendAgent, setActiveTaskId]);
  const messagesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesRef.current?.scrollTo({ top: messagesRef.current.scrollHeight });
  }, [messages.length]);

  const handleSend = async () => {
    if (!input.trim()) return;
    const content = input.trim();
    setInput("");
    sendUser(content);
    await agent.handle(content);
  };

  const activeTask = tasks.find(t => t.id === activeTaskId);

  return (
    <div className="container">
      <aside className="sidebar">
        <div className="card" style={{marginBottom:12}}>
          <div className="sectionTitle">Quick start</div>
          <div className="tools">
            <div className="tool" onClick={() => agent.quick("social")}>Social post</div>
            <div className="tool" onClick={() => agent.quick("logo")}>Quick logo</div>
            <div className="tool" onClick={() => agent.quick("brand")}>Brand identity</div>
            <div className="tool" onClick={() => agent.quick("video")}>Short video</div>
          </div>
        </div>
        <div className="card">
          <div className="sectionTitle">Tasks</div>
          <ul style={{listStyle:'none', padding:0, margin:0}}>
            {tasks.map(t => (
              <li key={t.id} onClick={()=>setActiveTaskId(t.id)} style={{padding:'8px 10px', marginBottom:6, border:'1px solid var(--border)', borderRadius:8, cursor:'pointer', background: activeTaskId===t.id? '#121a2b': 'transparent'}}>
                <div style={{fontWeight:600}}>{t.title}</div>
                <small>{t.kind} ? {t.status}</small>
              </li>
            ))}
          </ul>
        </div>
      </aside>
      <main className="main">
        <div className="card" style={{marginBottom:12, height:'calc(100vh - 32px)'}}>
          <div style={{display:'grid', gridTemplateRows:'1fr auto', height:'100%'}}>
            <div ref={messagesRef} className="messages">
              {messages.map((m, i) => (
                <div key={i} className={`message ${m.role==='user'?'me':'agent'}`}>
                  <div className="bubble">
                    <div style={{whiteSpace:'pre-wrap'}}>{m.content}</div>
                    {m.preview && (
                      <div style={{marginTop:8}}>
                        {m.preview.type === 'design' && <DesignPreview data={m.preview.data} />}
                        {m.preview.type === 'logo' && <LogoPreview data={m.preview.data} />}
                        {m.preview.type === 'brand' && <BrandKitPanel data={m.preview.data} inline />}
                        {m.preview.type === 'video' && <VideoPreview data={m.preview.data} />}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <div className="inputRow">
              <input className="textInput" placeholder="Describe what you need... e.g., Instagram post about a Black Friday sale" value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>{ if(e.key==='Enter'&&!e.shiftKey){ e.preventDefault(); handleSend(); }}} />
              <button className="button" onClick={handleSend}>Send</button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
