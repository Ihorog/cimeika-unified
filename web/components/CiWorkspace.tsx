'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import styles from './CiWorkspace.module.css';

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
  useEffect(()=>{ const tick=()=>setNow(new Date());tick();const id=window.setInterval(tick,1000);return()=>window.clearInterval(id);},[]);
  return <section className={styles.space}>
    <div className={styles.intro}>
      <p className={styles.kicker}>Ci · {guest?'Вхід у простір':'Особистий простір'}</p>
      <h1>Точка твого часу</h1>
      <time className={styles.clock} dateTime={now?.toISOString()}>{now?new Intl.DateTimeFormat('uk-UA',{timeZone:'Europe/Kyiv',hour:'2-digit',minute:'2-digit',second:'2-digit'}).format(now):'—:—'}</time>
      <p>{now?new Intl.DateTimeFormat('uk-UA',{timeZone:'Europe/Kyiv',weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(now):'Київський час'}</p>
      <p className={styles.note}>{guest?'Ознайомся з напрямками. Особисті записи доступні після входу.':'Обери напрямок дії. Час об’єднує події, стан, пам’ять та можливості.'}</p>
      {guest&&<Link className={styles.entry} href="/ci">Мій простір Ci →</Link>}
    </div>
    <div className={styles.grid}>{modules.map(m=><Link key={m.href} href={m.href} className={styles.tile}><h2>{m.title}</h2><p>{m.text}</p><span aria-hidden="true">↗</span></Link>)}</div>
  </section>;
}
