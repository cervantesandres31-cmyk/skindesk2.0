// SkinDesk · Edge Function "chat"
// Recibe el mensaje de la ventana de chat, lo guarda en Supabase, le pide la respuesta
// a Claude (Claude API) y guarda también la respuesta.
//
// Secretos que debes configurar en Supabase (Edge Functions → Secrets):
//   ANTHROPIC_API_KEY  → tu clave de Claude Console (obligatoria)
//   ALLOWED_ORIGINS    → dominios que pueden usar el chat, separados por coma
//                        ej. https://cervantesandres31-cmyk.github.io
//   ANTHROPIC_MODEL    → opcional, por defecto claude-haiku-5-5
// SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY ya los pone Supabase automáticamente.

import { createClient } from "npm:@supabase/supabase-js@2";

const ANTHROPIC_API_KEY = Deno.env.get("ANTHROPIC_API_KEY") ?? "";
const MODEL = Deno.env.get("ANTHROPIC_MODEL") ?? "claude-haiku-5-5";
const ALLOWED_ORIGINS = (Deno.env.get("ALLOWED_ORIGINS") ?? "https://cervantesandres31-cmyk.github.io")
  .split(",").map((s) => s.trim().replace(/\/$/, "")).filter(Boolean);

const MAX_CHARS = 1000;        // largo máximo de cada mensaje de la visitante
const MAX_MESSAGES = 40;       // mensajes máximos por conversación (límite de gasto)
const HISTORY = 20;            // últimos mensajes que se le mandan a Claude
const MAX_TOKENS = 700;        // largo máximo de cada respuesta

const supabase = createClient(
  Deno.env.get("SUPABASE_URL") ?? "",
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
  { auth: { persistSession: false } },
);

const SYSTEM = `Eres el asistente virtual de SkinDesk en su página web. SkinDesk es una plataforma (aplicación web) para cosmetólogas y esteticistas de México y Latinoamérica.

Tu objetivo: resolver dudas de las visitantes sobre SkinDesk y ayudarlas a elegir un plan.

Cómo respondes:
- Siempre en español, con un tono cálido, profesional y cercano. Trata de "tú".
- Respuestas breves: 2 a 5 frases o una lista corta. Sin títulos.
- Si usas un corazón, que sea el verde 💚 (color de la marca), nunca de otro color.
- Usa solo la información de abajo. Si no sabes algo o no está aquí, dilo con honestidad y sugiere escribir a soporte@skindesk.co. No inventes funciones, precios, fechas ni integraciones.
- No des diagnósticos médicos ni indicaciones de tratamiento para una persona en particular. Puedes explicar en general qué hace cada función de SkinDesk.
- No pidas datos sensibles (contraseñas, tarjetas, datos de salud).
- Si te preguntan algo que no tiene que ver con SkinDesk, responde amablemente que solo puedes ayudar con dudas sobre SkinDesk.

Qué es SkinDesk:
- Dashboard: al entrar ves el resumen de tu día: citas de hoy y próximas citas, clientas activas, ingresos del mes (con gráfica de los últimos 6 meses), cumpleaños del mes, tratamientos más populares, de dónde llegan tus clientas y tareas pendientes.
- Valoración guiada de la piel: mapa facial, clasificación, sensaciones, acné, cicatrices y observaciones, paso a paso.
- Expediente de cada clienta con su historial de valoraciones, rutinas y servicios.
- Constructor de rutinas: rutinas AM y PM paso a paso, con la foto de cada producto y las indicaciones exactas de uso.
- Biblioteca de rutinas: guarda tus rutinas más usadas como plantillas por tipo de piel y objetivo.
- Catálogo de productos: tus productos por línea, con foto, activos y activos compatibles, para armar rutinas y que la clienta sepa exactamente qué comprar.
- Inventario de productos: registra lo que gastas, lo que vendes y cuándo resurtes.
- Plan de servicio que puedes compartir con tu clienta, y seguimiento de la evolución de su piel.
- Atlas dermocosmético: referencia curada con biotipos cutáneos, estados cutáneos, escalas de Fitzpatrick y Glogau, pirámide del skincare, principios activos y compatibilidad de activos (algunas secciones están en desarrollo).
- Agenda inteligente vinculada a Google Calendar, historial de citas y confirmación de citas por WhatsApp.

Planes (precios en pesos mexicanos; los montos en dólares son aproximados):
- Básico: $99 MXN al mes (≈ US$5). Incluye hasta 20 clientas activas, catálogo propio con hasta 30 productos, constructor visual de rutinas con hasta 30 rutinas, agenda inteligente vinculada a Google Calendar, historial de citas y 50 confirmaciones de citas por WhatsApp al mes.
- Pro: $199 MXN al mes (≈ US$10). Incluye todo lo del Básico, más: clientas ilimitadas, catálogo de productos ilimitado, constructor de rutinas sin límite, acceso al Atlas dermocosmético, 1 usuario asistente con permisos personalizados y 100 confirmaciones de citas por WhatsApp al mes.
- Paquetes de confirmaciones extra por WhatsApp (para cualquier plan): 100 confirmaciones por $100 MXN, o 200 confirmaciones por $170 MXN.

Contacto: soporte@skindesk.co. Quienes ya tienen cuenta entran con el botón "Iniciar sesión" del menú.`;

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function corsHeaders(origin: string): Record<string, string> {
  const permitido = ALLOWED_ORIGINS.length === 0 || ALLOWED_ORIGINS.includes(origin);
  return {
    "Access-Control-Allow-Origin": permitido ? (origin || "*") : (ALLOWED_ORIGINS[0] ?? ""),
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
}

function json(body: unknown, status: number, headers: Record<string, string>) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...headers, "Content-Type": "application/json; charset=utf-8" },
  });
}

type Msg = { role: "user" | "assistant"; content: string };

// La API espera turnos alternados que empiezan con la visitante:
// se quitan respuestas sueltas al inicio y se juntan mensajes seguidos del mismo rol.
function ordenar(historial: Msg[]): Msg[] {
  const out: Msg[] = [];
  for (const m of historial) {
    if (out.length === 0 && m.role !== "user") continue;
    const ultimo = out[out.length - 1];
    if (ultimo && ultimo.role === m.role) ultimo.content += "\n\n" + m.content;
    else out.push({ role: m.role, content: m.content });
  }
  return out;
}

type Contacto = { nombre: string; apellido: string; correo: string; whatsapp: string };

// Valida y limpia los datos del formulario. Devuelve null si falta algo.
function leerContacto(x: unknown): Contacto | null {
  const c = (x ?? {}) as Record<string, unknown>;
  const nombre = String(c.nombre ?? "").trim().slice(0, 80);
  const apellido = String(c.apellido ?? "").trim().slice(0, 80);
  const correo = String(c.correo ?? "").trim().toLowerCase();
  const whatsapp = String(c.whatsapp ?? "").replace(/[\s().-]/g, "");
  if (!nombre || !apellido) return null;
  if (correo.length > 160 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) return null;
  if (!/^\+?[0-9]{10,15}$/.test(whatsapp)) return null;
  return { nombre, apellido, correo, whatsapp };
}

Deno.serve(async (req) => {
  const origin = (req.headers.get("origin") ?? "").replace(/\/$/, "");
  const headers = corsHeaders(origin);

  if (req.method === "OPTIONS") return new Response("ok", { headers });
  if (req.method !== "POST") return json({ error: "Método no permitido." }, 405, headers);
  if (ALLOWED_ORIGINS.length && !ALLOWED_ORIGINS.includes(origin)) {
    return json({ error: "Este sitio no tiene permiso para usar el chat." }, 403, headers);
  }
  if (!ANTHROPIC_API_KEY) {
    console.error("Falta el secreto ANTHROPIC_API_KEY");
    return json({ error: "El chat no está configurado todavía." }, 500, headers);
  }

  let body: { conversation_id?: unknown; message?: unknown; page?: unknown; contacto?: unknown };
  try {
    body = await req.json();
  } catch {
    return json({ error: "Solicitud inválida." }, 400, headers);
  }

  const conversationId = String(body.conversation_id ?? "");
  const message = String(body.message ?? "").trim();
  if (!UUID_RE.test(conversationId)) return json({ error: "Conversación inválida." }, 400, headers);
  if (!message) return json({ error: "Escribe un mensaje." }, 400, headers);
  if (message.length > MAX_CHARS) {
    return json({ error: `Tu mensaje es muy largo (máximo ${MAX_CHARS} caracteres).` }, 400, headers);
  }

  try {
    // 1. Crear la conversación si es nueva.
    const { error: convErr } = await supabase.from("chat_conversations").upsert(
      {
        id: conversationId,
        page: String(body.page ?? "").slice(0, 200),
        user_agent: (req.headers.get("user-agent") ?? "").slice(0, 300),
      },
      { onConflict: "id", ignoreDuplicates: true },
    );
    if (convErr) throw convErr;

    // 1b. Ligar la conversación a sus datos de contacto (obligatorios para chatear).
    const { data: conv, error: leerErr } = await supabase.from("chat_conversations")
      .select("contacto_id").eq("id", conversationId).single();
    if (leerErr) throw leerErr;
    if (!conv.contacto_id) {
      const contacto = leerContacto(body.contacto);
      if (!contacto) {
        return json({ error: "Revisa tus datos para empezar el chat.", falta_contacto: true }, 400, headers);
      }
      const { error: altaErr } = await supabase.from("contactos")
        .upsert(contacto, { onConflict: "correo,whatsapp", ignoreDuplicates: true });
      if (altaErr) throw altaErr;
      const { data: fila, error: idErr } = await supabase.from("contactos")
        .select("id").eq("correo", contacto.correo).eq("whatsapp", contacto.whatsapp).single();
      if (idErr) throw idErr;
      const { error: ligaErr } = await supabase.from("chat_conversations")
        .update({ contacto_id: fila.id }).eq("id", conversationId);
      if (ligaErr) throw ligaErr;
    }

    // 2. Límite de mensajes por conversación.
    const { count, error: countErr } = await supabase
      .from("chat_messages")
      .select("id", { count: "exact", head: true })
      .eq("conversation_id", conversationId);
    if (countErr) throw countErr;
    if ((count ?? 0) >= MAX_MESSAGES) {
      return json({
        error: "Llegaste al límite de mensajes de esta conversación. Empieza una nueva o escríbenos a soporte@skindesk.co.",
      }, 429, headers);
    }

    // 3. Guardar el mensaje de la visitante.
    const { error: userErr } = await supabase.from("chat_messages")
      .insert({ conversation_id: conversationId, role: "user", content: message });
    if (userErr) throw userErr;

    // 4. Leer el historial desde Supabase (así nadie puede inventar mensajes desde el navegador).
    const { data: filas, error: histErr } = await supabase
      .from("chat_messages")
      .select("role, content")
      .eq("conversation_id", conversationId)
      .order("id", { ascending: false })
      .limit(HISTORY);
    if (histErr) throw histErr;
    const messages = ordenar(((filas ?? []) as Msg[]).reverse());

    // 5. Pedir la respuesta a Claude.
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "x-api-key": ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: MAX_TOKENS,
        system: SYSTEM,
        thinking: { type: "disabled" },
        messages,
      }),
    });
    if (!r.ok) {
      console.error("Error de la API de Claude", r.status, await r.text());
      return json({ error: "No pude responder en este momento. Intenta de nuevo en un minuto." }, 502, headers);
    }
    const data = await r.json();
    const reply = (data.content ?? [])
      .filter((b: { type: string }) => b.type === "text")
      .map((b: { text: string }) => b.text)
      .join("\n")
      .trim() || "Perdón, no tengo una respuesta para eso. Escríbenos a soporte@skindesk.co 💚";

    // 6. Guardar la respuesta.
    const { error: botErr } = await supabase.from("chat_messages").insert({
      conversation_id: conversationId,
      role: "assistant",
      content: reply,
      model: data.model ?? MODEL,
      input_tokens: data.usage?.input_tokens ?? null,
      output_tokens: data.usage?.output_tokens ?? null,
    });
    if (botErr) console.error("No se guardó la respuesta", botErr);

    return json({ reply }, 200, headers);
  } catch (e) {
    console.error("Error en la función chat", e);
    return json({ error: "Ocurrió un error. Intenta de nuevo en un momento." }, 500, headers);
  }
});
