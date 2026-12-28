# SkinDesk 2.0 · Landing page

Landing page de SkinDesk, la plataforma para cosmetólogas y esteticistas.

## Estructura

```
index.html        Landing principal: Funciones, Atlas, Cómo funciona y Planes
atlas.html        Página del Atlas dermocosmético (se abre en otra pestaña)
login.html        Inicio de sesión (vista previa, todavía sin conectar)
css/
  styles.css      Estilos compartidos por las dos páginas
js/
  atlas.js        Fichas interactivas de cada compuesto (index.html y atlas.html)
  inventario.js   Inventario de productos (index.html)
  rutinas.js      Constructor de rutinas, biblioteca y catálogo (index.html)
  login.js        Validación del formulario de inicio de sesión (login.html)
  chat.js         Ventana de chat con el asistente (index.html y atlas.html)
  chat-config.js  URL de la función de Supabase y clave pública (la llenas tú)
supabase/
  migrations/     Tablas donde se guardan los chats (SQL)
  functions/chat/ Función que guarda los mensajes y responde con Claude
img/
  dashboard.webp  Capturas de la app que se muestran en la landing
  biblioteca.webp
  catalogo.webp
  atlas.webp
```

## Cómo verla

Abre `index.html` en el navegador. No necesita instalar nada.

Con GitHub Pages activado (Settings → Pages → rama `main`), queda en
https://cervantesandres31-cmyk.github.io/skindesk2.0/

## Dónde cambiar cada cosa

- **Textos y secciones:** `index.html` y `atlas.html`
- **Colores de marca:** variables al inicio de `css/styles.css` (`--primary`, `--accent`, etc.)
- **Capturas de la app:** reemplaza los archivos de `img/` con el mismo nombre
- **Fichas del Atlas:** objeto `fichas` en `js/atlas.js`
- **Datos de ejemplo del inventario:** objeto `vistas` en `js/inventario.js`
- **Rutinas, plantillas y productos de ejemplo:** objetos `rutinas`, `plantillas` y `productos` en `js/rutinas.js`

## Chat con Claude y Supabase

```
Página (GitHub Pages)  →  Función "chat" en Supabase  →  Claude API
   js/chat.js              guarda cada mensaje             responde
                           (la clave de Claude vive aquí, en secreto)
```

La clave de Claude Console **nunca** va en la página: GitHub Pages es público y cualquiera podría copiarla. Vive solo en los Secrets de Supabase.

### Cómo conectarlo (una sola vez)

1. **Clave de Claude:** en Claude Console → API Keys, crea una clave nueva (empieza con `sk-ant-`). Te recomiendo poner un límite de gasto mensual en Billing.
2. **Tablas:** en Supabase → SQL Editor, pega todo `supabase/migrations/20261221000000_chat.sql` y presiona **Run**.
3. **Función:** en Supabase → Edge Functions → crea una función nueva llamada **`chat`** desde el editor, pega todo `supabase/functions/chat/index.ts` y despliégala.
   (Con la CLI de Supabase también funciona: `supabase functions deploy chat`.)
4. **Secretos:** en Supabase → Edge Functions → Secrets, agrega:
   | Nombre | Valor |
   |---|---|
   | `ANTHROPIC_API_KEY` | tu clave `sk-ant-…` |
   | `ALLOWED_ORIGINS` | `https://cervantesandres31-cmyk.github.io` |
   | `ANTHROPIC_MODEL` | opcional; por defecto `claude-haiku-5-5` |
5. **Página:** en Supabase → Project Settings → API, copia la *Project URL* y la clave pública *anon* (o *publishable*) y ponlas en `js/chat-config.js`:
   ```js
   functionUrl: "https://<tu-proyecto>.supabase.co/functions/v1/chat",
   anonKey: "<tu clave anon>"
   ```
6. Sube el cambio a `main`, espera 1–2 minutos a que GitHub Pages se actualice y prueba el chat.

Mientras `js/chat-config.js` tenga los valores de ejemplo, el chat se muestra en modo **vista previa** y avisa que aún no está conectado.

### Dónde ver los chats y los contactos

- Antes de su primer mensaje, la visitante deja nombre, apellido, correo y WhatsApp (tabla `contactos`; la crea `supabase/migrations/20261228000000_contactos.sql`).

- **Table Editor:** `chat_conversations` (una fila por visitante) y `chat_messages` (cada mensaje, con el modelo y los tokens usados).
- **SQL Editor:** `select * from chat_resumen;` muestra cada conversación con su primera pregunta y número de mensajes.

### Seguridad y límites incluidos

- Las tablas tienen RLS activado y ninguna política pública: desde la página nadie puede leer ni modificar los chats. Solo la función (con la *service role key*, que Supabase le da automáticamente) puede guardar.
- La función solo acepta peticiones de los dominios de `ALLOWED_ORIGINS`.
- Máximo 1,000 caracteres por mensaje, 40 mensajes por conversación y respuestas cortas (hasta 700 tokens), para controlar el gasto.
- El historial se lee desde Supabase, no desde el navegador, así que nadie puede inventar respuestas anteriores.
- Las instrucciones del asistente (qué sabe de SkinDesk, tono, precios) están en la constante `SYSTEM` de `supabase/functions/chat/index.ts`. Si cambian los planes, actualízala ahí.

> Como los chats se guardan, conviene mencionarlo en el Aviso de Privacidad de SkinDesk.
