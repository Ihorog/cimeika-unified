'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

export default function AuthPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [mode, setMode] = useState<'login'|'register'>('login')
  const [msg, setMsg] = useState('')
  const [loading, setLoading] = useState(false)
  const [needsConfirmation,setNeedsConfirmation] = useState(false)
  useEffect(()=>{if(new URLSearchParams(window.location.search).get('error')==='confirmation')setMsg('Не вдалося завершити підтвердження. Увійди або запроси новий лист.');},[])
  const router = useRouter()

  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
  async function handle() {
    if (loading || !configured || !email.trim() || !password) return
    setLoading(true)
    setMsg('')
    setNeedsConfirmation(false)
    try {
      const sb = createClient()
      if (mode === 'login') {
        const { error } = await sb.auth.signInWithPassword({ email:email.trim(), password })
        if (error) {
          if(error.code==='email_not_confirmed'){setNeedsConfirmation(true);setMsg('Підтверди електронну пошту. За потреби запроси новий лист.');}
          else setMsg('Не вдалося увійти. Перевір дані або повтори спробу.');
          return
        }
        const next = new URLSearchParams(window.location.search).get('next')
        const allowed = ['/ci','/kazkar','/podija','/nastrij','/malya','/kalendar','/gallery']
        const {data:{user}}=await sb.auth.getUser()
        const membership=user?await sb.schema('cimeika').from('family_members').select('family_id').eq('profile_id',user.id).limit(1):null
        router.replace(membership?.data?.length && next && allowed.includes(next) ? next : '/ci')
        router.refresh()
      } else {
        const { data,error } = await sb.auth.signUp({ email:email.trim(), password, options:{emailRedirectTo:window.location.origin+'/auth/callback'} })
        if (error) setMsg('Не вдалося зареєструватися. Перевір дані або повтори спробу.')
        else if(data.session){router.replace('/ci');router.refresh()}
        else {setNeedsConfirmation(true);setMsg('Перевір пошту для підтвердження реєстрації.')}
      }
    } catch {setMsg('Сервіс входу тимчасово недоступний. Спробуй пізніше.')}
    finally {setLoading(false)}
  }

  async function resend(){
    if(loading||!configured||!email.trim())return;
    setLoading(true);setMsg('');
    try{const {error}=await createClient().auth.resend({type:'signup',email:email.trim(),options:{emailRedirectTo:window.location.origin+'/auth/callback'}});setMsg(error?'Не вдалося надіслати лист. Повтори пізніше.':'Якщо підтвердження потрібне, перевір пошту.');}catch{setMsg('Сервіс тимчасово недоступний.');}finally{setLoading(false);}
  }

  return (
    <main style={{
      minHeight: '100dvh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: '#080910', fontFamily: 'Onest, sans-serif', color: '#DDE0EA'
    }}>
      <div style={{
        width: 'min(100%, 360px)', padding: 'clamp(20px, 6vw, 40px)', background: '#0F1018',
        border: '1px solid #1F2333', borderRadius: 16
      }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <img src="https://raw.githubusercontent.com/Ihorog/media/main/brand/ci/Ci-192.png"
               alt="Ci" style={{ width: 56, marginBottom: 12 }} />
          <h1 style={{ fontSize: 22, color: '#C8A84B', fontFamily: 'Cormorant Garamond, serif' }}>
            Cimeika
          </h1>
          <p style={{ color: '#5A6077', fontSize: 13, marginTop: 4 }}>
            {mode === 'login' ? 'Вхід у простір' : 'Реєстрація'}
          </p>
        </div>

        {!configured && <p role="alert" style={{color:'#e4c77f',marginBottom:16}}>Вхід тимчасово недоступний: конфігурація ще не завершена.</p>}
        <input
          aria-label="Електронна пошта" autoComplete="email" disabled={!configured}
          type="email" placeholder="Email"
          value={email} onChange={e => setEmail(e.target.value)}
          style={inputStyle}
        />
        <input
          aria-label="Пароль" autoComplete={mode==='login'?'current-password':'new-password'} disabled={!configured}
          type="password" placeholder="Пароль"
          value={password} onChange={e => setPassword(e.target.value)}
          style={{...inputStyle, marginTop: 12}}
          onKeyDown={e => e.key === 'Enter' && handle()}
        />

        {msg && (
          <p role="status" style={{ marginTop: 12, fontSize: 13, color: '#e4c77f', textAlign: 'center' }}>
            {msg}
          </p>
        )}

        <button onClick={handle} disabled={loading || !configured || !email.trim() || !password} style={btnStyle}>
          {loading ? '...' : mode === 'login' ? 'Увійти' : 'Зареєструватись'}
        </button>

        {needsConfirmation&&<button type="button" onClick={resend} disabled={loading} style={{...btnStyle,background:'#252b37',color:'#e4c77f'}}>Надіслати новий лист підтвердження</button>}
        <p style={{ textAlign: 'center', marginTop: 20, fontSize: 13, color: '#5A6077' }}>
          {mode === 'login' ? 'Немає акаунту? ' : 'Вже є акаунт? '}
          <span
            onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
            style={{ color: '#C8A84B', cursor: 'pointer' }}
          >
            {mode === 'login' ? 'Реєстрація' : 'Вхід'}
          </span>
        </p>
        <Link href="/" style={{display:'block',textAlign:'center',marginTop:20,color:'#c8a84b'}}>← До стартового простору</Link>
      </div>
    </main>
  )
}

const inputStyle: React.CSSProperties = {
  width: '100%', padding: '12px 16px',
  background: '#161922', border: '1px solid #1F2333', borderRadius: 8,
  color: '#DDE0EA', fontSize: 14, outline: 'none', boxSizing: 'border-box'
}
const btnStyle: React.CSSProperties = {
  width: '100%', marginTop: 20, padding: '13px 0',
  background: '#C8A84B', color: '#080910', border: 'none',
  borderRadius: 8, fontSize: 15, fontWeight: 600, cursor: 'pointer'
}