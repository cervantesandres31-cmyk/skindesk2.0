/* SkinDesk · Configuración del chat
   Cambia estos dos valores por los de tu proyecto de Supabase
   (Project Settings → API). Ambos son públicos y pueden ir en la página.

   ⚠ NUNCA pongas aquí tu clave de Claude Console (sk-ant-…) ni la service role key:
   esas van solo en los Secrets de Supabase. */
window.SKINDESK_CHAT = {
  // URL de la función: https://<tu-proyecto>.supabase.co/functions/v1/chat
  functionUrl: "https://xjxcfnqrcqepxiaelthg.supabase.co/functions/v1/chat",
  // Clave pública "anon" (o "publishable") de Supabase
  anonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhqeGNmbnFyY3FlcHhpYWVsdGhnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTg0OTE0OTgsImV4cCI6MjExNDA2NzQ5OH0.IFY940RfMjt38J676EpggbLVNo4k1ZAo2GCuIUICkhU"
};
