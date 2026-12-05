import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
  const code=request.nextUrl.searchParams.get('code');
  if(code&&process.env.NEXT_PUBLIC_SUPABASE_URL&&process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY){
    try{
      const sb=await createClient();
      const {error}=await sb.auth.exchangeCodeForSession(code);
      if(!error)return NextResponse.redirect(new URL('/ci',request.url));
    }catch{}
  }
  return NextResponse.redirect(new URL('/auth?error=confirmation',request.url));
}
