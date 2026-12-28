-- SkinDesk · Tablas del chat de la landing
-- Pega este archivo completo en Supabase → SQL Editor → Run.

-- Una conversación por visitante (el id lo genera el navegador).
create table if not exists public.chat_conversations (
  id          uuid primary key,
  created_at  timestamptz not null default now(),
  page        text,          -- página donde empezó el chat (index.html, atlas.html…)
  user_agent  text           -- navegador, para estadísticas
);

-- Cada mensaje de la visitante y cada respuesta de Claude.
create table if not exists public.chat_messages (
  id               bigint generated always as identity primary key,
  conversation_id  uuid not null references public.chat_conversations(id) on delete cascade,
  role             text not null check (role in ('user', 'assistant')),
  content          text not null,
  model            text,     -- modelo de Claude que respondió
  input_tokens     integer,  -- consumo, para revisar costos
  output_tokens    integer,
  created_at       timestamptz not null default now()
);

create index if not exists chat_messages_conversation_idx
  on public.chat_messages (conversation_id, id);

-- Seguridad: RLS activado y SIN políticas públicas.
-- Nadie puede leer ni escribir estas tablas desde la página web con la clave pública.
-- Solo la función "chat" (con la service role key, que vive en Supabase) puede guardar,
-- y tú las consultas desde el panel de Supabase.
alter table public.chat_conversations enable row level security;
alter table public.chat_messages      enable row level security;

-- Vista para leer las conversaciones cómodamente en el panel (Table Editor o SQL Editor).
create or replace view public.chat_resumen
with (security_invoker = true) as
select
  c.id                                   as conversation_id,
  c.created_at                           as inicio,
  c.page                                 as pagina,
  count(m.id)                            as mensajes,
  max(m.created_at)                      as ultimo_mensaje,
  (array_agg(m.content order by m.id) filter (where m.role = 'user'))[1] as primera_pregunta
from public.chat_conversations c
left join public.chat_messages m on m.conversation_id = c.id
group by c.id
order by max(m.created_at) desc nulls last;

-- La vista tampoco se puede leer desde la página web.
revoke all on public.chat_resumen from anon, authenticated;
