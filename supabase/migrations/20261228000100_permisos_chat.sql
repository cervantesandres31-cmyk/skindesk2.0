-- SkinDesk · Permisos para la función "chat" (service_role). El público sigue sin acceso.
grant select, insert on public.contactos to service_role;
grant select, insert, update on public.chat_conversations to service_role;
grant select, insert on public.chat_messages to service_role;
grant select on public.chat_resumen to service_role;
