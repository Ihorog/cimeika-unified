'use client';
import { useEffect,useState } from 'react';
import Link from 'next/link';
import { getContext,useFamily,kyivDate,kyivTime } from '@/lib/workspace';
type EventRow={id:string;title:string;starts_at:string|null;status:string};

export default function PodiyaPage(){
 const {families,family,setFamily,state}=useFamily();
 const [rows,setRows]=useState<EventRow[]>([]),[title,setTitle]=useState(''),[date,setDate]=useState(''),[msg,setMsg]=useState(''),[busy,setBusy]=useState(false);
 const [revision,refresh]=useState(0);
 useEffect(()=>{let live=true;setRows([]);if(!family)return;setMsg('Завантаження подій…');
 (async()=>{try{const {db}=await getContext();const q=await db.from('events').select('id,title,starts_at,status').eq('family_id',family).order('starts_at',{ascending:true,nullsFirst:false}).limit(100);if(q.error)throw q.error;if(live){setRows(q.data??[]);setMsg('');}}catch{if(live)setMsg('Не вдалося завантажити події.');}})();return()=>{live=false}},[family,revision]);
 async function add(){if(!family||!title.trim()||busy)return;setBusy(true);setMsg('');
 try{const {db,user}=await getContext();const q=await db.from('events').insert({family_id:family,creator_id:user.id,title:title.trim(),starts_at:date?new Date(date).toISOString():null});if(q.error)throw q.error;setTitle('');setDate('');refresh(x=>x+1);}catch{setMsg('Подію не збережено. Перевір доступ та повтори.');}finally{setBusy(false);}}
 return <section className="page-module"><div className="module-header"><div><h1>ПоДія</h1><p className="module-subtitle">Намір → час → дія. Записи спільного простору.</p></div></div>
 {state&&<p role="status">{state} <Link href="/ci" style={{color:'#e4c77f'}}>До простору Ci →</Link></p>}{families.length>0&&<label>Спільний простір <select className="input" value={family} onChange={e=>{setFamily(e.target.value);setMsg('')}}><option value="">Обери простір</option>{families.map(f=><option key={f.id} value={f.id}>{f.name}</option>)}</select></label>}
 {family&&<><div className="card" style={{display:'grid',gap:12,margin:'16px 0'}}><label>Що має відбутися?<input className="input" value={title} onChange={e=>setTitle(e.target.value)} maxLength={300}/></label><label>Дата й час (час пристрою, необов’язково)<input className="input" type="datetime-local" value={date} onChange={e=>setDate(e.target.value)}/></label><button className="btn-primary" disabled={busy||!title.trim()} onClick={add}>{busy?'Збереження…':'Зафіксувати подію'}</button></div>
 {msg&&<p role="status">{msg}</p>}{!msg&&!rows.length&&<p className="empty-state">У цьому просторі ще немає подій.</p>}
 <div className="card-list">{rows.map(e=><article key={e.id} className="card"><h3>{e.title}</h3><p className="text-muted">{e.starts_at?kyivDate(e.starts_at)+' · '+kyivTime(e.starts_at)+' (Київ)':'Час не визначено'}</p></article>)}</div></>}
 </section>;
}
