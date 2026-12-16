import React, { useRef, useState } from 'react';
import { ArrowDown, ArrowUp, ImageSquare, Trash, UploadSimple } from './icons.js';

export function Field({ label, value, onChange, type='text', placeholder='', hint='' }) {
  return <label className="field"><span>{label}</span>
    <input type={type} value={value ?? ''} placeholder={placeholder} onChange={e=>onChange(e.target.value)} />
    {hint && <small>{hint}</small>}</label>;
}
export function Area({ label, value, onChange, rows=4, placeholder='', hint='' }) {
  return <label className="field"><span>{label}</span>
    <textarea rows={rows} value={value ?? ''} placeholder={placeholder} onChange={e=>onChange(e.target.value)} />
    {hint && <small>{hint}</small>}</label>;
}
export function Select({ label, value, onChange, options }) {
  return <label className="field"><span>{label}</span>
    <select value={value} onChange={e=>onChange(e.target.value)}>{options.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}</select></label>;
}
export function Toggle({ label, checked, onChange }) {
  return <label className="toggle"><input type="checkbox" checked={!!checked} onChange={e=>onChange(e.target.checked)} /><span className="toggle-track" /><span>{label}</span></label>;
}

export async function fileToDataUrl(file, maxSize=1400) {
  if (file.type.startsWith('image/')) {
    const bitmap = await createImageBitmap(file).catch(()=>null);
    if (bitmap) {
      const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(bitmap.width * scale); canvas.height = Math.round(bitmap.height * scale);
      canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      return canvas.toDataURL('image/jpeg', 0.84);
    }
  }
  return new Promise((resolve, reject) => { const r=new FileReader(); r.onload=()=>resolve(r.result); r.onerror=reject; r.readAsDataURL(file); });
}

export function ImageField({ label, value, onChange }) {
  const input = useRef(null); const [over,setOver]=useState(false); const [err,setErr]=useState('');
  async function handle(file) {
    if (!file) return;
    if (!file.type.startsWith('image/')) { setErr('Please choose an image file.'); return; }
    try { onChange(await fileToDataUrl(file)); setErr(''); } catch { setErr('This image could not be read.'); }
  }
  return <div className="field"><span>{label}</span>
    <div className={`dropzone ${over?'over':''}`} onDragOver={e=>{e.preventDefault();setOver(true);}} onDragLeave={()=>setOver(false)}
      onDrop={e=>{e.preventDefault();setOver(false);handle(e.dataTransfer.files[0]);}} onClick={()=>input.current?.click()}>
      {value ? <img src={value} alt="" /> : <><ImageSquare size={30}/><p>Drag & drop image here<br/>or click to upload</p></>}
      <input ref={input} type="file" accept="image/*" hidden onChange={e=>handle(e.target.files[0])} />
    </div>
    <div className="inline-row">
      <input className="url-input" value={value && !value.startsWith('data:') ? value : ''} placeholder="…or paste image URL" onChange={e=>onChange(e.target.value)} />
      {value && <button type="button" className="mini-btn danger" onClick={()=>onChange('')}><Trash size={15}/> Remove</button>}
    </div>
    {err && <small className="error-text">{err}</small>}
  </div>;
}

export function FileField({ label, value, name, onChange }) {
  const input=useRef(null); const [err,setErr]=useState('');
  async function handle(file){
    if(!file) return;
    if(file.size > 2.5*1024*1024){ setErr('File is over 2.5 MB. Please paste a Google Drive / hosted PDF link instead.'); return; }
    onChange(await fileToDataUrl(file), file.name); setErr('');
  }
  return <div className="field"><span>{label}</span>
    <div className="inline-row">
      <input className="url-input" value={value && !value.startsWith('data:') ? value : ''} placeholder="Paste PDF link (Google Drive etc.)" onChange={e=>onChange(e.target.value, name)} />
      <button type="button" className="mini-btn" onClick={()=>input.current?.click()}><UploadSimple size={15}/> Upload PDF</button>
      <input ref={input} type="file" accept="application/pdf" hidden onChange={e=>handle(e.target.files[0])} />
    </div>
    {value?.startsWith('data:') && <small>Uploaded file saved: {name || 'CV.pdf'} <button type="button" className="text-btn" onClick={()=>onChange('','')}>remove</button></small>}
    {err && <small className="error-text">{err}</small>}
  </div>;
}

export function DragList({ items, onReorder, renderItem, emptyText }) {
  const [dragIndex,setDragIndex]=useState(null); const [overIndex,setOverIndex]=useState(null);
  function move(from,to){ if(from===to||from==null||to<0||to>=items.length) return; const next=[...items]; const [it]=next.splice(from,1); next.splice(to,0,it); onReorder(next); }
  if(!items.length) return <div className="empty-box">{emptyText}</div>;
  return <div className="drag-list">{items.map((item,i)=>(
    <div key={item.id} className={`drag-item ${overIndex===i?'drag-over':''}`} draggable
      onDragStart={()=>setDragIndex(i)} onDragEnd={()=>{setDragIndex(null);setOverIndex(null);}}
      onDragOver={e=>{e.preventDefault();setOverIndex(i);}}
      onDrop={e=>{e.preventDefault();move(dragIndex,i);setDragIndex(null);setOverIndex(null);}}>
      <div className="drag-head"><span className="drag-handle" title="Drag to reorder">⠿</span>
        <strong>{item.title || item.name || item.institution || item.organization || `Item ${i+1}`}</strong>
        <span className="spacer"/>
        <button type="button" className="icon-btn" aria-label="Move up" onClick={()=>move(i,i-1)}><ArrowUp size={15}/></button>
        <button type="button" className="icon-btn" aria-label="Move down" onClick={()=>move(i,i+1)}><ArrowDown size={15}/></button>
      </div>
      {renderItem(item, i)}
    </div>))}</div>;
}

export function SectionHead({ eyebrow, title, text }) {
  return <div className="section-head reveal"><p className="eyebrow"><span/> {eyebrow}</p><h2>{title}</h2>{text && <p className="section-text">{text}</p>}</div>;
}
export const fmtDate = (d) => { if(!d) return ''; const date=new Date(d+'T00:00:00'); return isNaN(date)?d:date.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}); };
