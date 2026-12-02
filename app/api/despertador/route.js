import { createClient } from '@supabase/supabase-js';

/* Despertador do Supabase: a Vercel chama esta rota uma vez por dia
   (vercel.json → crons). Uma leitura mínima conta como atividade e
   impede o plano gratuito de pausar o projeto após 7 dias parado.
   Só a Vercel conhece CRON_SECRET; ela o envia como "Bearer <segredo>". */
export async function GET(request) {
  const segredo = process.env.CRON_SECRET;
  if (!segredo || request.headers.get('authorization') !== `Bearer ${segredo}`) {
    return new Response('não autorizado', { status: 401 });
  }

  // chave pública + RLS: a leitura não devolve dado nenhum, só toca o banco
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    { auth: { persistSession: false } }
  );
  const { error } = await supabase.from('negocio').select('id', { head: true }).limit(1);

  if (error) return new Response(`banco respondeu com erro: ${error.message}`, { status: 502 });
  return new Response('acordado');
}
