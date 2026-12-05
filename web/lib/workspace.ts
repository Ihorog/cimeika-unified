'use client';
import { useEffect,useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export type Family={id:string;name:string};
export const kyivDate=(value:Date|string)=>new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Kyiv',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(value));
export const kyivTime=(value:string)=>new Intl.DateTimeFormat('uk-UA',{timeZone:'Europe/Kyiv',hour:'2-digit',minute:'2-digit'}).format(new Date(value));

export async function getContext(){
  const sb=createClient();
  const {data:{user},error}=await sb.auth.getUser();
  if(error||!user)throw Error('Потрібен вхід у простір Ci.');
  return {sb,user,db:sb.schema('cimeika')};
}

export function useFamily(){
  const [families,setFamilies]=useState<Family[]>([]);
  const [family,setFamily]=useState('');
  const [state,setState]=useState('Завантаження спільного простору…');
  useEffect(()=>{let live=true;(async()=>{
    try{
      const {db,user}=await getContext();
      const m=await db.from('family_members').select('family_id').eq('profile_id',user.id);
      if(m.error)throw m.error;
      const ids=(m.data??[]).map(x=>x.family_id);
      if(!ids.length){if(live)setState('Спільний простір ще не призначено. Запис не створено.');return;}
      const f=await db.from('families').select('id,name').in('id',ids).order('name');
      if(f.error)throw f.error;
      if(live){setFamilies(f.data??[]);setFamily(f.data?.length===1?f.data[0].id:'');setState(f.data?.length?'':'Немає доступного спільного простору.');}
    }catch{if(live)setState('Не вдалося отримати спільні простори. Перевір вхід або повтори пізніше.');}
  })();return()=>{live=false}},[]);
  return {families,family,setFamily,state};
}
