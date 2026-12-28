-- SkinDesk · Datos de contacto de quienes usan el chat
-- Se ejecuta después de 20261221000000_chat.sql.

create table if not exists public.contactos (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  nombre      text not null check (char_length(nombre) between 1 and 80),
  apellido    text not null check (char_length(apellido) between 1 and 80),
  correo      text not null check (char_length(correo) <= 160 and correo = lower(correo)),
  whatsapp    text not null check (whatsapp ~ '^\+?[0-9]{10,15}$'),
  unique (correo, whatsapp)
);

-- Cada conversación queda ligada a un contacto.
alter table public.chat_conversations
  add column if not exists contacto_id uuid references public.contactos(id) on delete set null;

create index if not exists chat_conversations_contacto_idx
  on public.chat_conversations (contacto_id);

-- Igual que el chat: RLS sin políticas públicas, solo la función puede escribir.
alter table public.contactos enable row level security;
revoke all on public.contactos from anon, authenticated;

-- El resumen ahora muestra quién escribió.
drop view if exists public.chat_resumen;
create view public.chat_resumen
with (security_invoker = true) as
select
  c.id                   as conversation_id,
  c.created_at           as inicio,
  p.nombre,
  p.apellido,
  p.correo,
  p.whatsapp,
  c.page                 as pagina,
  count(m.id)            as mensajes,
  max(m.created_at)      as ultimo_mensaje,
  (array_agg(m.content order by m.id) filter (where m.role = 'user'))[1] as primera_pregunta
from public.chat_conversations c
left join public.contactos p on p.id = c.contacto_id
left join public.chat_messages m on m.conversation_id = c.id
group by c.id, p.id
order by max(m.created_at) desc nulls last;

revoke all on public.chat_resumen from anon, authenticated;
