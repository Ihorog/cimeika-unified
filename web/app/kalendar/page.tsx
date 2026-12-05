'use client';
import {useEffect,useState} from 'react';
import Link from 'next/link';
import {getContext,kyivDate,kyivTime} from '@/lib/workspace';
type Entry={id:string;title:string;starts_at:string;all_day?:boolean;event_id?:string|null};
const months=['Січень','Лютий','Березень','Квітень','Травень','Червень','Липень','Серпень','Вересень','Жовтень','Листопад','Грудень'];
const dayKey=(y:number,m:number,d:number)=>[y,String(m+1).padStart(2,'0'),String(d).padStart(2,'0')].join('-');
export default function KalendarPage(){
 const [today,setToday]=useState(''),[view,setView]=useState<{y:number;m:number}|null>(null),[selected,setSelected]=useState(''),[entries,setEntries]=useState<Entry[]>([]),[msg,setMsg]=useState('');
 useEffect(()=>{const t=kyivDate(new Date());const [y,m]=t.split('-').map(Number);setToday(t);setView({y,m:m-1});setSelected(t);},[]);
 useEffect(()=>{if(!view)return;let live=true;setEntries([]);setMsg('Завантаження календарних записів…');(async()=>{
 try{const {db}=await getContext();const from=new Date(Date.UTC(view.y,view.m,1)-86400000).toISOString(),to=new Date(Date.UTC(view.y,view.m+1,2)).toISOString();
 const [a,b]=await Promise.all([db.from('calendar_entries').select('id,title,starts_at,all_day,event_id').gte('starts_at',from).lt('starts_at',to).order('starts_at').limit(500),db.from('events').select('id,title,starts_at').gte('starts_at',from).lt('starts_at',to).neq('status','cancelled').order('starts_at').limit(500)]);
 if(a.error||b.error)throw Error('Calendar data unavailable');const cal=(a.data??[]) as Entry[];const known=new Set(cal.map(e=>e.event_id).filter(Boolean));const ev=((b.data??[]) as Entry[]).filter(e=>!known.has(e.id));if(live){setEntries([...cal,...ev].sort((x,y)=>x.starts_at.localeCompare(y.starts_at)));setMsg('');}
 }catch{if(live)setMsg('Не вдалося отримати записи. Показано календар без даних.');}})();return()=>{live=false}},[view]);
 function move(n:number){if(!view)return;const d=new Date(Date.UTC(view.y,view.m+n,1));const y=d.getUTCFullYear(),m=d.getUTCMonth();setView({y,m});setSelected(dayKey(y,m,1));}
 if(!view)return <p role="status">Визначення часу…</p>;
 const {y,m}=view;const first=(new Date(Date.UTC(y,m,1)).getUTCDay()+6)%7;const days=new Date(Date.UTC(y,m+1,0)).getUTCDate();const cells=[...Array(first).fill(null),...Array.from({length:days},(_,i)=>i+1)];
 const forDay=entries.filter(e=>kyivDate(e.starts_at)===selected);
 return <section className="page-module"><div className="module-header"><div><h1>Календар</h1><p className="module-subtitle">Час — первинна координата · Europe/Kyiv</p></div></div>
 <div className="calendar"><div style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:8}}><button className="btn-ghost" aria-label="Попередній місяць" onClick={()=>move(-1)}>←</button><h2 className="calendar-title">{months[m]} {y}</h2><button className="btn-ghost" aria-label="Наступний місяць" onClick={()=>move(1)}>→</button></div>
 <div className="calendar-grid">{['Пн','Вт','Ср','Чт','Пт','Сб','Нд'].map(d=><div key={d} className="cal-dayname">{d}</div>)}{cells.map((d,i)=>{if(!d)return <div key={i} className="cal-cell cal-cell--empty"/>;const k=dayKey(y,m,d);const count=entries.filter(e=>kyivDate(e.starts_at)===k).length;return <button key={i} className={'cal-cell'+(k===today?' cal-cell--today':'')} aria-pressed={k===selected} aria-label={k+(count?' · '+count+' записів':'')} style={{outline:k===selected?'2px solid #c8a84b':undefined,color:'inherit',borderColor:'var(--border)'}} onClick={()=>setSelected(k)}>{d}{count>0&&<small style={{display:'block',color:'#c8a84b'}}>• {count}</small>}</button>})}</div></div>
 <div className="card" style={{marginTop:16}}><h2>{selected}</h2>{msg?<p role="status">{msg}</p>:forDay.length?forDay.map(e=><p key={(e.event_id?'c-':'e-')+e.id}>{e.all_day?'Увесь день':kyivTime(e.starts_at)} · {e.title}</p>):<p>Немає доступних записів на цей день.</p>}<Link href="/podija" className="btn-ghost" style={{display:'inline-block',marginTop:12}}>До ПоДії →</Link></div>
 <p className="text-muted">Джерело: доступні записи Cimeika. Google Calendar не підключено до цієї сторінки.</p></section>;
}
