'use client';
import { useEffect,useState } from 'react';
import Link from 'next/link';
import { getContext,useFamily } from '@/lib/workspace';
type Idea={id:string;title:string;idea_type:string;created_at:string};
const kinds=[['idea','Ідея'],['wish','Бажання'],['dream','Мрія'],['question','Питання'],['experiment','Експеримент']];
export default function MalyaPage(){
 const {families,family,setFamily,state}=useFamily();
 const [ideas,setIdeas]=useState<Idea[]>([]),[title,setTitle]=useState(''),[kind,setKind]=useState('idea'),[msg,setMsg]=useState(''),[busy,setBusy]=useState(false),[revision,refresh]=useState(0);
 useEffect(()=>{let live=true;setIdeas([]);if(!family)return;setMsg('Завантаження…');(async()=>{try{const {db}=await getContext();const q=await db.from('ideas').select('id,title,idea_type,created_at').eq('family_id',family).order('created_at',{ascending:false}).limit(100);if(q.error)throw q.error;if(live){setIdeas(q.data??[]);setMsg('');}}catch{if(live)setMsg('Не вдалося отримати ідеї.');}})();return()=>{live=false}},[family,revision]);
 async function add(){if(!family||!title.trim()||busy)return;setBusy(true);setMsg('');try{const {db,user}=await getContext();const q=await db.from('ideas').insert({family_id:family,author_id:user.id,title:title.trim(),idea_type:kind});if(q.error)throw q.error;setTitle('');refresh(x=>x+1);}catch{setMsg('Ідею не збережено. Перевір доступ та повтори.');}finally{setBusy(false)}}
 return <section className="page-module"><div className="module-header"><div><h1>Маля</h1><p className="module-subtitle">Місце, де можливість набуває форми.</p></div></div>
 {state&&<p role="status">{state} <Link href="/ci" style={{color:'#e4c77f'}}>До простору Ci →</Link></p>}{families.length>0&&<label>Спільний простір <select className="input" value={family} onChange={e=>{setFamily(e.target.value);setMsg('')}}><option value="">Обери простір</option>{families.map(f=><option key={f.id} value={f.id}>{f.name}</option>)}</select></label>}
 {family&&<><div className="card" style={{display:'grid',gap:12,margin:'16px 0'}}><label>Що виникло?<select className="input" value={kind} onChange={e=>setKind(e.target.value)}>{kinds.map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label><label>Думка<input className="input" value={title} onChange={e=>setTitle(e.target.value)} maxLength={300}/></label><button className="btn-primary" disabled={busy||!title.trim()} onClick={add}>{busy?'Збереження…':'Зафіксувати'}</button></div>
 {msg&&<p role="status">{msg}</p>}{!msg&&!ideas.length&&<p className="empty-state">У цьому просторі ще немає ідей.</p>}<div className="card-list">{ideas.map(i=><article className="card" key={i.id}><p className="text-muted">{kinds.find(k=>k[0]===i.idea_type)?.[1]??i.idea_type}</p><h3>{i.title}</h3></article>)}</div></>}
 </section>;
}
