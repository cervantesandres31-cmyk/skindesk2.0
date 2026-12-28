/* SkinDesk · Configuración del chat
   Cambia estos dos valores por los de tu proyecto de Supabase
   (Project Settings → API). Ambos son públicos y pueden ir en la página.

   ⚠ NUNCA pongas aquí tu clave de Claude Console (sk-ant-…) ni la service role key:
   esas van solo en los Secrets de Supabase. */
window.SKINDESK_CHAT = {
  // URL de la función: https://<tu-proyecto>.supabase.co/functions/v1/chat
  functionUrl: "https://TU-PROYECTO.supabase.co/functions/v1/chat",
  // Clave pública "anon" (o "publishable") de Supabase
  anonKey: "TU_SUPABASE_ANON_KEY"
};
