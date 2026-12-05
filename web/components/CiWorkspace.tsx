'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import styles from './CiWorkspace.module.css';
import { getContext } from '@/lib/workspace';

const modules = [
  {href:'/kalendar',title:'Календар',text:'Часова координата · день, події, ритм'},
  {href:'/podija',title:'ПоДія',text:'Намір, який набуває часу і форми'},
  {href:'/nastrij',title:'Настрій',text:'Відміть свій стан у моменті'},
  {href:'/kazkar',title:'Казкар',text:'Пам’ять, історії та Легенда Сі'},
  {href:'/malya',title:'Маля',text:'Можливості, ідеї, експерименти'},
  {href:'/gallery',title:'Галерея',text:'Візуальні сліди та медіа'},
];

export function CiWorkspace({guest=false}:{guest?:boolean}) {
  const [now,setNow] = useState<Date|null>(null);
  const [status,setStatus] = useState<'loading'|'ready'|'empty'|'error'>('loading');
  const [busy,setBusy] = useState(false);
  const [notice,setNotice] = useState('');
  useEffect(()=>{
    if(guest)return;
    let active=true;
    (async()=>{try{
      const {db,user}=await getContext();
      const q=await db.from('family_members').select('family_id').eq('profile_id',user.id).limit(1);
      if(q.error)throw q.error;
      if(active)setStatus(q.data?.length?'ready':'empty');
    }catch{if(active)setStatus('error');}})();
    return()=>{active=false};
  },[guest]);
  async function createSpace(){
    if(guest||busy||status!=='empty')return;
    setBusy(true);setNotice('');
    try{
      const {db}=await getContext();
      const q=await db.rpc('ensure_personal_workspace');
      if(q.error||!q.data)throw Error('Workspace unavailable');
      setStatus('ready');setNotice('Простір створено. Можна фіксувати події, ідеї та стан.');
    }catch{setNotice('Простір не створено. Повтори спробу пізніше.');}
    finally{setBusy(false);}
  }
  useEffect(()=>{ const tick=()=>setNow(new Date());tick();const id=window.setInterval(tick,1000);return()=>window.clearInterval(id);},[]);
  return <section className={styles.space}>
    <div className={styles.intro}>
      <p className={styles.kicker}>Ci · {guest?'Вхід у простір':'Особистий простір'}</p>
      <h1>Точка твого часу</h1>
      <time className={styles.clock} dateTime={now?.toISOString()}>{now?new Intl.DateTimeFormat('uk-UA',{timeZone:'Europe/Kyiv',hour:'2-digit',minute:'2-digit',second:'2-digit'}).format(now):'—:—'}</time>
      <p>{now?new Intl.DateTimeFormat('uk-UA',{timeZone:'Europe/Kyiv',weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(now):'Київський час'}</p>
      <p className={styles.note}>{guest?'Ознайомся з напрямками. Особисті записи доступні після входу.':'Обери напрямок дії. Час об’єднує події, стан, пам’ять та можливості.'}</p>
      {guest&&<Link className={styles.entry} href="/ci">Мій простір Ci →</Link>}
      {!guest&&status==='loading'&&<p role="status">Перевірка простору…</p>}
      {!guest&&status==='empty'&&<><p>Створи свій перший простір. Він належатиме твоєму обліковому запису.</p><button className={styles.entry} disabled={busy} onClick={createSpace}>{busy?'Створення…':'Створити мій простір'}</button></>}
      {!guest&&status==='error'&&<p role="alert">Не вдалося перевірити простір. Онови сторінку або повтори вхід.</p>}
      {!guest&&notice&&<p role="status" className={styles.note}>{notice}</p>}
    </div>
    <div className={styles.grid}>{modules.map(m=><Link key={m.href} href={m.href} className={styles.tile}><h2>{m.title}</h2><p>{m.text}</p><span aria-hidden="true">↗</span></Link>)}</div>
  </section>;
}
