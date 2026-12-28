/* SkinDesk · Ventana de chat (index.html y atlas.html)
   Habla con la función "chat" de Supabase, que guarda la conversación y responde con Claude.
   La clave de Claude nunca está en esta página. */
(function(){
  var cfg = window.SKINDESK_CHAT || {};
  var configurado = cfg.functionUrl && cfg.anonKey &&
    cfg.functionUrl.indexOf('TU-PROYECTO') === -1 && cfg.anonKey.indexOf('TU_') !== 0;

  var KEY_ID = 'skindesk_chat_id', KEY_MSGS = 'skindesk_chat_msgs';
  var BIENVENIDA = '¡Hola! 💚 Soy el asistente de SkinDesk. Pregúntame sobre las funciones, el Atlas o los planes.';
  var SUGERENCIAS = ['¿Qué incluye el plan Pro?', '¿Qué es el Atlas dermocosmético?', '¿Se conecta con Google Calendar?'];
  var MAX_CHARS = 1000;

  /* Almacenamiento del navegador: solo comodidad, puede no estar disponible */
  function leer(k){ try { return window.localStorage.getItem(k); } catch(e){ return null; } }
  function guardar(k, v){ try { window.localStorage.setItem(k, v); } catch(e){} }
  function borrar(k){ try { window.localStorage.removeItem(k); } catch(e){} }

  function nuevoId(){
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c){
      var r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
    });
  }

  var convId = leer(KEY_ID) || nuevoId();
  guardar(KEY_ID, convId);
  var historial = [];
  try { historial = JSON.parse(leer(KEY_MSGS) || '[]') || []; } catch(e){ historial = []; }

  /* Datos de contacto: se piden una vez, antes del primer mensaje */
  var KEY_DATOS = 'skindesk_chat_contacto';
  var contacto = null;
  try { contacto = JSON.parse(leer(KEY_DATOS) || 'null'); } catch(e){ contacto = null; }

  function esc(t){ return String(t).replace(/[&<>"]/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }
  function formato(t){
    return esc(t)
      .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
      .replace(/(^|\n)[-•] /g, '$1• ')
      .replace(/\n/g, '<br>');
  }

  /* ---------- Construir la ventana ---------- */
  var raiz = document.createElement('div');
  raiz.className = 'chat';
  raiz.innerHTML =
    '<button type="button" class="chat-boton" aria-expanded="false" aria-controls="chat-panel" aria-label="Abrir chat con el asistente de SkinDesk">' +
      '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path fill="currentColor" d="M12 3C6.5 3 2 6.9 2 11.6c0 2.4 1.2 4.6 3.1 6.1L4.3 21l3.9-2c1.2.4 2.5.6 3.8.6 5.5 0 10-3.9 10-8.6S17.5 3 12 3Zm-4 9.9a1.3 1.3 0 1 1 0-2.6 1.3 1.3 0 0 1 0 2.6Zm4 0a1.3 1.3 0 1 1 0-2.6 1.3 1.3 0 0 1 0 2.6Zm4 0a1.3 1.3 0 1 1 0-2.6 1.3 1.3 0 0 1 0 2.6Z"/></svg>' +
    '</button>' +
    '<section class="chat-panel" id="chat-panel" role="dialog" aria-label="Chat con el asistente de SkinDesk" hidden>' +
      '<header class="chat-cab">' +
        '<span class="chat-avatar" aria-hidden="true">S</span>' +
        '<div class="chat-titulo"><b>Asistente SkinDesk</b><small>' + (configurado ? 'Responde al momento' : 'Vista previa') + '</small></div>' +
        '<button type="button" class="chat-icono chat-nueva" title="Nueva conversación" aria-label="Nueva conversación">↺</button>' +
        '<button type="button" class="chat-icono chat-cerrar" title="Cerrar" aria-label="Cerrar chat">×</button>' +
      '</header>' +
      '<div class="chat-mensajes" aria-live="polite"></div>' +
      '<div class="chat-sugerencias"></div>' +
      '<form class="chat-datos" hidden novalidate>' +
        '<p>Déjanos tus datos para empezar 💚</p>' +
        '<input name="nombre" aria-label="Nombre" placeholder="Nombre" autocomplete="given-name" maxlength="80" required>' +
        '<input name="apellido" aria-label="Apellido" placeholder="Apellido" autocomplete="family-name" maxlength="80" required>' +
        '<input name="correo" type="email" aria-label="Correo electrónico" placeholder="Correo electrónico" autocomplete="email" maxlength="160" required>' +
        '<input name="whatsapp" type="tel" aria-label="Número de WhatsApp" placeholder="WhatsApp, ej. +52 55 1234 5678" autocomplete="tel" maxlength="22" required>' +
        '<small class="chat-datos-error" role="alert"></small>' +
        '<button type="submit">Empezar chat</button>' +
        '<small>Al continuar aceptas que guardemos tus datos y la conversación, y que te contactemos por correo o WhatsApp.</small>' +
      '</form>' +
      '<form class="chat-form">' +
        '<label class="chat-oculto" for="chat-input">Escribe tu mensaje</label>' +
        '<textarea id="chat-input" rows="1" maxlength="' + MAX_CHARS + '" placeholder="Escribe tu pregunta…"></textarea>' +
        '<button type="submit" class="chat-enviar" aria-label="Enviar mensaje">' +
          '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M3.4 20.4 21 12 3.4 3.6 3.3 10l12.6 2-12.6 2z"/></svg>' +
        '</button>' +
      '</form>' +
      '<p class="chat-aviso">Al escribir, aceptas que guardemos esta conversación para mejorar la atención.</p>' +
    '</section>';
  document.body.appendChild(raiz);

  var boton = raiz.querySelector('.chat-boton');
  var panel = raiz.querySelector('.chat-panel');
  var lista = raiz.querySelector('.chat-mensajes');
  var sug = raiz.querySelector('.chat-sugerencias');
  var form = raiz.querySelector('.chat-form');
  var input = raiz.querySelector('#chat-input');
  var enviarBtn = raiz.querySelector('.chat-enviar');
  var datos = raiz.querySelector('.chat-datos');
  var datosError = raiz.querySelector('.chat-datos-error');
  var ocupado = false;

  function mostrarDatos(){
    var falta = configurado && !contacto;
    datos.hidden = !falta;
    form.hidden = falta;
    sug.hidden = falta;
  }

  datos.addEventListener('submit', function(e){
    e.preventDefault();
    var c = {};
    ['nombre','apellido','correo','whatsapp'].forEach(function(k){ c[k] = datos.elements[k].value.trim(); });
    var error = '';
    if (!c.nombre || !c.apellido) error = 'Escribe tu nombre y apellido.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.correo)) error = 'Revisa tu correo electrónico.';
    else if (!/^\+?[0-9]{10,15}$/.test(c.whatsapp.replace(/[\s().-]/g, ''))) error = 'Tu WhatsApp debe tener al menos 10 dígitos.';
    datosError.textContent = error;
    if (error) return;
    contacto = c;
    guardar(KEY_DATOS, JSON.stringify(c));
    mostrarDatos();
    input.focus();
  });

  function burbuja(rol, texto, extra){
    var d = document.createElement('div');
    d.className = 'chat-msg ' + (rol === 'user' ? 'yo' : 'bot') + (extra ? ' ' + extra : '');
    d.innerHTML = formato(texto);
    lista.appendChild(d);
    lista.scrollTop = lista.scrollHeight;
    return d;
  }

  function pintarSugerencias(){
    sug.innerHTML = '';
    var hayPreguntas = historial.some(function(m){ return m.role === 'user'; });
    if (hayPreguntas) return;
    SUGERENCIAS.forEach(function(t){
      var b = document.createElement('button');
      b.type = 'button'; b.textContent = t;
      b.addEventListener('click', function(){ enviar(t); });
      sug.appendChild(b);
    });
  }

  function pintarTodo(){
    lista.innerHTML = '';
    burbuja('assistant', BIENVENIDA);
    historial.forEach(function(m){ burbuja(m.role, m.content); });
    if (!configurado){
      burbuja('assistant', 'El chat todavía no está conectado. Mientras tanto, escríbenos a soporte@skindesk.co.', 'aviso');
    }
    pintarSugerencias();
    mostrarDatos();
  }

  function abrir(){
    panel.hidden = false;
    boton.setAttribute('aria-expanded', 'true');
    raiz.classList.add('abierto');
    lista.scrollTop = lista.scrollHeight;
    (datos.hidden ? input : datos.elements.nombre).focus();
  }
  function cerrar(){
    panel.hidden = true;
    boton.setAttribute('aria-expanded', 'false');
    raiz.classList.remove('abierto');
    boton.focus();
  }

  boton.addEventListener('click', function(){ panel.hidden ? abrir() : cerrar(); });
  raiz.querySelector('.chat-cerrar').addEventListener('click', cerrar);
  raiz.querySelector('.chat-nueva').addEventListener('click', function(){
    if (ocupado) return;
    convId = nuevoId(); guardar(KEY_ID, convId);
    historial = []; borrar(KEY_MSGS);
    pintarTodo(); input.focus();
  });
  document.addEventListener('keydown', function(e){
    if (e.key === 'Escape' && !panel.hidden) cerrar();
  });

  function ajustarAlto(){
    input.style.height = 'auto';
    input.style.height = Math.min(input.scrollHeight, 120) + 'px';
  }
  input.addEventListener('input', ajustarAlto);
  input.addEventListener('keydown', function(e){
    if (e.key === 'Enter' && !e.shiftKey){ e.preventDefault(); form.requestSubmit ? form.requestSubmit() : enviar(input.value); }
  });
  form.addEventListener('submit', function(e){ e.preventDefault(); enviar(input.value); });

  function estado(cargando){
    ocupado = cargando;
    input.disabled = cargando;
    enviarBtn.disabled = cargando;
  }

  function enviar(texto){
    texto = String(texto || '').trim();
    if (!texto || ocupado || (configurado && !contacto)) return;
    if (texto.length > MAX_CHARS) texto = texto.slice(0, MAX_CHARS);

    input.value = ''; ajustarAlto();
    historial.push({ role: 'user', content: texto });
    guardar(KEY_MSGS, JSON.stringify(historial.slice(-40)));
    burbuja('user', texto);
    pintarSugerencias();

    if (!configurado){
      burbuja('assistant', 'El chat todavía no está conectado. Escríbenos a soporte@skindesk.co y con gusto te ayudamos 💚', 'aviso');
      return;
    }

    estado(true);
    var escribiendo = burbuja('assistant', '', 'escribiendo');
    escribiendo.innerHTML = '<span></span><span></span><span></span>';
    escribiendo.setAttribute('aria-label', 'El asistente está escribiendo');

    var ctrl = window.AbortController ? new AbortController() : null;
    var tiempo = setTimeout(function(){ if (ctrl) ctrl.abort(); }, 30000);

    fetch(cfg.functionUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + cfg.anonKey,
        'apikey': cfg.anonKey
      },
      body: JSON.stringify({
        conversation_id: convId,
        message: texto,
        contacto: contacto,
        page: (location.pathname.split('/').pop() || 'index.html')
      }),
      signal: ctrl ? ctrl.signal : undefined
    })
    .then(function(r){
      return r.json().catch(function(){ return {}; }).then(function(d){ return { ok: r.ok, d: d }; });
    })
    .then(function(res){
      escribiendo.remove();
      if (res.ok && res.d.reply){
        historial.push({ role: 'assistant', content: res.d.reply });
        guardar(KEY_MSGS, JSON.stringify(historial.slice(-40)));
        burbuja('assistant', res.d.reply);
      } else {
        if (res.d.falta_contacto){ contacto = null; borrar(KEY_DATOS); mostrarDatos(); }
        burbuja('assistant', res.d.error || 'No pude responder en este momento. Intenta de nuevo.', 'error');
      }
    })
    .catch(function(){
      escribiendo.remove();
      burbuja('assistant', 'No hay conexión con el asistente. Revisa tu internet e intenta de nuevo.', 'error');
    })
    .then(function(){
      clearTimeout(tiempo);
      estado(false);
      input.focus();
    });
  }

  pintarTodo();
})();
