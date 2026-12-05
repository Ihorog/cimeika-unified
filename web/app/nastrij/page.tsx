'use client';
import { useEffect,useState } from 'react';
import Link from 'next/link';
import { getContext,kyivDate,kyivTime } from '@/lib/workspace';
const moods=[{id:'joy',emoji:'✨',label:'Радість'},{id:'calm',emoji:'🌊',label:'Спокій'},{id:'focus',emoji:'🎯',label:'Фокус'},{id:'sad',emoji:'🌧️',label:'Смуток'},{id:'energy',emoji:'⚡',label:'Енергія'}];
type Mood={id:string;label:string|null;emoji:string|null;score:number;recorded_at:string};
export default function NastrijPage(){
 const [active,setActive]=useState(''),[score,setScore]=useState(5),[history,setHistory]=useState<Mood[]>([]),[msg,setMsg]=useState(''),[busy,setBusy]=useState(false),[revision,refresh]=useState(0);
 useEffect(()=>{let live=true;setMsg('Завантаження станів…');(async()=>{try{const {db,user}=await getContext();const q=await db.from('moods').select('id,label,emoji,score,recorded_at').eq('profile_id',user.id).order('recorded_at',{ascending:false}).limit(30);if(q.error)throw q.error;if(live){setHistory(q.data??[]);setMsg('')}}catch{if(live)setMsg('Не вдалося отримати історію станів.')}})();return()=>{live=false}},[revision]);
 async function save(){const m=moods.find(m=>m.id===active);if(!m||busy)return;setBusy(true);setMsg('');try{const {db,user}=await getContext();const q=await db.from('moods').insert({profile_id:user.id,label:m.label,emoji:m.emoji,score});if(q.error)throw q.error;setActive('');refresh(x=>x+1)}catch{setMsg('Стан не збережено. Перевір доступ та повтори.')}finally{setBusy(false)}}
 return <section className="page-module"><div className="module-header"><div><h1>Настрій</h1><p className="module-subtitle">Як ти себе відчуваєш саме зараз?</p></div></div>
 <div className="mood-grid">{moods.map(m=><button key={m.id} aria-pressed={active===m.id} className={'mood-card '+(active===m.id?'mood-card--active':'')} onClick={()=>setActive(m.id)}><span className="mood-emoji">{m.emoji}</span><span>{m.label}</span></button>)}</div>
 {active&&<div className="card" style={{marginTop:16,display:'grid',gap:12}}><label>Суб’єктивна оцінка стану: {score}/10<input aria-label="Оцінка стану" type="range" min="1" max="10" value={score} onChange={e=>setScore(Number(e.target.value))} style={{display:'block',width:'100%'}}/></label><button className="btn-primary" disabled={busy} onClick={save}>{busy?'Збереження…':'Зафіксувати момент'}</button></div>}
 {msg&&<p role="status">{msg} <Link href="/ci" style={{color:'#e4c77f'}}>Перевірити простір Ci →</Link></p>}<h2 style={{marginTop:24}}>Історія станів</h2>{!msg&&!history.length&&<p className="empty-state">Ще немає записів.</p>}<div className="card-list">{history.map(m=><article className="card" key={m.id}><h3>{m.emoji} {m.label??'Стан'} · {m.score}/10</h3><p className="text-muted">{kyivDate(m.recorded_at)} · {kyivTime(m.recorded_at)} (Київ)</p></article>)}</div></section>;
}
