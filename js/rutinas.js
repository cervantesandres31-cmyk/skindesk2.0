/* SkinDesk · Funciones: constructor de rutinas, biblioteca y catálogo de productos (index.html) */
(function(){
  function esc(t){ return String(t).replace(/[&<>"]/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }

  var colores = { Calma: "#A6B7AA", Clarity: "#C58F8A", Luminosa: "#D2A96A", Hidra: "#8FA9BF" };
  var tapa = "#4A5958";

  /* Ilustración del producto (en la app, la profesional sube la foto real) */
  function foto(forma, linea){
    var c = colores[linea] || "#A6B7AA", s = "";
    if (forma === "gotero") s = '<ellipse cx="24" cy="10" rx="6" ry="7" fill="' + tapa + '"/><rect x="19" y="15" width="10" height="9" fill="' + tapa + '"/><rect x="13" y="24" width="22" height="36" rx="5" fill="' + c + '"/><rect x="17" y="34" width="14" height="14" rx="2" fill="#fff" opacity=".75"/>';
    else if (forma === "bomba") s = '<rect x="15" y="6" width="14" height="6" rx="2" fill="' + tapa + '"/><rect x="27" y="7" width="9" height="3" rx="1" fill="' + tapa + '"/><rect x="20" y="12" width="6" height="9" fill="' + tapa + '"/><rect x="12" y="21" width="24" height="39" rx="6" fill="' + c + '"/><rect x="16" y="32" width="16" height="16" rx="2" fill="#fff" opacity=".75"/>';
    else if (forma === "tubo") s = '<path d="M11 4 H37 L33 44 H15 Z" fill="' + c + '"/><rect x="16" y="44" width="16" height="15" rx="3" fill="' + tapa + '"/><rect x="17" y="14" width="14" height="16" rx="2" fill="#fff" opacity=".75"/>';
    else if (forma === "tarro") s = '<rect x="6" y="22" width="36" height="10" rx="3" fill="' + tapa + '"/><rect x="8" y="31" width="32" height="25" rx="6" fill="' + c + '"/><rect x="15" y="37" width="18" height="12" rx="2" fill="#fff" opacity=".75"/>';
    else s = '<rect x="18" y="8" width="12" height="13" rx="2" fill="' + tapa + '"/><rect x="13" y="21" width="22" height="39" rx="7" fill="' + c + '"/><rect x="17" y="32" width="14" height="16" rx="2" fill="#fff" opacity=".75"/>';
    return '<div class="foto"><svg viewBox="0 0 48 64" role="img" aria-label="Foto del producto">' + s + '</svg></div>';
  }

  /* ---------- Constructor de rutinas ---------- */
  var rutinas = {
    am: {
      sub: "Ejemplo: piel mixta con manchas · 5 pasos",
      pasos: [
        { paso: "Limpieza", prod: "Gel limpiador suave", linea: "Calma", forma: "bomba", ind: "2 pulsaciones sobre el rostro húmedo. Masajea 60 segundos y retira con agua tibia." },
        { paso: "Tónico", prod: "Tónico equilibrante", linea: "Calma", forma: "frasco", ind: "3–4 gotas en las palmas y presiona suavemente sobre el rostro, sin frotar." },
        { paso: "Sérum", prod: "Sérum de vitamina C 15%", linea: "Luminosa", forma: "gotero", ind: "3 gotas en rostro y cuello sobre la piel seca. Espera 1 minuto antes del siguiente paso." },
        { paso: "Hidratante", prod: "Gel hidratante con ácido hialurónico", linea: "Hidra", forma: "tarro", ind: "Una porción del tamaño de un chícharo, distribuida en rostro y cuello." },
        { paso: "Protector solar", prod: "Protector solar FPS 50", linea: "Luminosa", forma: "tubo", ind: "El largo de dos dedos para rostro y cuello. Reaplica cada 3 horas si hay exposición al sol." }
      ]
    },
    pm: {
      sub: "Ejemplo: piel mixta con manchas · 4 pasos",
      pasos: [
        { paso: "Desmaquillante", prod: "Bálsamo desmaquillante", linea: "Hidra", forma: "tarro", ind: "Masajea sobre el rostro seco 1 minuto, emulsiona con agua y retira." },
        { paso: "Limpieza", prod: "Gel limpiador suave", linea: "Calma", forma: "bomba", ind: "Segunda limpieza: 2 pulsaciones, masajea 60 segundos y retira con agua tibia." },
        { paso: "Tratamiento", prod: "Sérum de retinol 0.3%", linea: "Clarity", forma: "gotero", ind: "2–3 gotas sobre la piel completamente seca, 3 noches por semana. Evita el contorno de ojos." },
        { paso: "Hidratante", prod: "Crema reparadora con ceramidas", linea: "Calma", forma: "tarro", ind: "Una capa generosa en rostro y cuello para sellar el tratamiento." }
      ]
    }
  };

  var rtTabs = document.querySelectorAll('#rt-tabs [role="tab"]');
  var rtBody = document.getElementById('rt-body');
  var rtSub = document.getElementById('rt-sub');

  function mostrarRutina(k){
    var r = rutinas[k];
    if (!r || !rtBody) return;
    rtSub.textContent = r.sub;
    rtBody.innerHTML = r.pasos.map(function(p, i){
      return '<div class="paso"><span class="pnum">' + (i + 1) + '</span>' + foto(p.forma, p.linea) +
        '<div><small>' + esc(p.paso) + '</small><b>' + esc(p.prod) + '</b><span class="linea">Línea ' + esc(p.linea) + '</span>' +
        '<p class="ind">' + esc(p.ind) + '</p></div></div>';
    }).join('');
    rtBody.classList.remove('ficha-body'); void rtBody.offsetWidth; rtBody.classList.add('ficha-body');
    rtTabs.forEach(function(t){
      var on = t.getAttribute('data-rt') === k;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.setAttribute('tabindex', on ? '0' : '-1');
    });
  }
  rtTabs.forEach(function(t, i){
    t.addEventListener('click', function(){ mostrarRutina(t.getAttribute('data-rt')); });
    t.addEventListener('keydown', function(e){
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft'){
        e.preventDefault();
        var n = rtTabs[(i + 1) % rtTabs.length];
        n.focus(); mostrarRutina(n.getAttribute('data-rt'));
      }
    });
  });
  mostrarRutina('am');

  /* Botones de filtro (uno activo por grupo) */
  function filtro(id, alCambiar){
    var grupo = document.getElementById(id);
    if (!grupo) return function(){ return null; };
    var bs = grupo.querySelectorAll('button');
    bs.forEach(function(b){
      b.addEventListener('click', function(){
        bs.forEach(function(x){ x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        alCambiar();
      });
    });
    return function(){ var a = grupo.querySelector('button[aria-pressed="true"]'); return a ? a.getAttribute('data-v') : null; };
  }

  /* ---------- Biblioteca de rutinas ---------- */
  var plantillas = [
    { nom: "Control de grasa y poros", piel: "Grasa", obj: "Acné", am: 4, pm: 4, usos: 32 },
    { nom: "Acné leve sin resecar", piel: "Mixta", obj: "Acné", am: 4, pm: 3, usos: 18 },
    { nom: "Luminosidad y manchas", piel: "Mixta", obj: "Manchas", am: 5, pm: 4, usos: 27 },
    { nom: "Hidratación profunda", piel: "Seca", obj: "Hidratación", am: 4, pm: 3, usos: 21 },
    { nom: "Antiedad progresivo", piel: "Seca", obj: "Antiedad", am: 5, pm: 4, usos: 15 },
    { nom: "Calma y barrera", piel: "Sensible", obj: "Rojeces", am: 3, pm: 3, usos: 24 }
  ];
  var bibBody = document.getElementById('bib-body');
  var bibCount = document.getElementById('bib-count');
  var getPiel, getObj;

  function mostrarBiblioteca(){
    if (!bibBody) return;
    var piel = getPiel(), obj = getObj();
    var lista = plantillas.filter(function(p){
      return (piel === "Todas" || p.piel === piel) && (obj === "Todos" || p.obj === obj);
    });
    bibCount.textContent = lista.length === 1 ? "1 plantilla guardada" : lista.length + " plantillas guardadas";
    bibBody.innerHTML = lista.length ? lista.map(function(p){
      return '<div class="tpl"><div><b>' + esc(p.nom) + '</b>' +
        '<div class="tpl-tags"><span class="tag t-piel">Piel ' + esc(p.piel.toLowerCase()) + '</span><span class="tag t-obj">' + esc(p.obj) + '</span></div>' +
        '<span class="meta">AM ' + p.am + ' pasos · PM ' + p.pm + ' pasos · Usada ' + p.usos + ' veces</span></div>' +
        '<span class="usar">Usar plantilla</span></div>';
    }).join('') : '<p class="vacio">Aún no hay plantillas con esta combinación. Guarda una desde el constructor de rutinas.</p>';
    bibBody.classList.remove('ficha-body'); void bibBody.offsetWidth; bibBody.classList.add('ficha-body');
  }
  getPiel = filtro('bib-piel', mostrarBiblioteca);
  getObj = filtro('bib-obj', mostrarBiblioteca);
  mostrarBiblioteca();

  /* ---------- Catálogo de productos ---------- */
  var productos = [
    { nom: "Gel limpiador suave", linea: "Calma", forma: "bomba", precio: "$260", activos: ["Pantenol", "Aloe vera"], compat: ["Retinol", "Vitamina C", "Ácido salicílico"] },
    { nom: "Tónico equilibrante", linea: "Calma", forma: "frasco", precio: "$240", activos: ["Niacinamida 2%"], compat: ["Ácido hialurónico", "Retinol"] },
    { nom: "Crema reparadora con ceramidas", linea: "Calma", forma: "tarro", precio: "$420", activos: ["Ceramidas", "Niacinamida"], compat: ["Retinol", "Ácido salicílico"] },
    { nom: "Sérum de retinol 0.3%", linea: "Clarity", forma: "gotero", precio: "$480", activos: ["Retinol", "Escualano"], compat: ["Niacinamida", "Ceramidas"], evitar: "Ácido salicílico o vitamina C en la misma noche" },
    { nom: "Gel exfoliante BHA 2%", linea: "Clarity", forma: "frasco", precio: "$360", activos: ["Ácido salicílico"], compat: ["Niacinamida", "Ácido hialurónico"], evitar: "Retinol en la misma noche" },
    { nom: "Sérum de vitamina C 15%", linea: "Luminosa", forma: "gotero", precio: "$520", activos: ["Vitamina C", "Vitamina E"], compat: ["Ácido hialurónico", "Protector solar"], evitar: "Retinol en el mismo momento" },
    { nom: "Protector solar FPS 50", linea: "Luminosa", forma: "tubo", precio: "$390", activos: ["Filtros minerales"], compat: ["Vitamina C", "Niacinamida"] },
    { nom: "Gel hidratante con ácido hialurónico", linea: "Hidra", forma: "tarro", precio: "$340", activos: ["Ácido hialurónico"], compat: ["Vitamina C", "Retinol", "Niacinamida"] }
  ];
  var catBody = document.getElementById('cat-body');
  var getLinea;

  function mostrarCatalogo(){
    if (!catBody) return;
    var l = getLinea();
    var lista = productos.filter(function(p){ return l === "Todas" || p.linea === l; });
    catBody.innerHTML = lista.map(function(p){
      return '<div class="prod"><div class="prod-top">' + foto(p.forma, p.linea) +
        '<div><b>' + esc(p.nom) + '</b><span class="tag l-' + p.linea.toLowerCase() + '">Línea ' + esc(p.linea) + '</span> <span class="precio">' + esc(p.precio) + '</span></div></div>' +
        '<div><div class="lbl">Activos</div><div class="chips-mini">' + p.activos.map(function(a){ return '<span>' + esc(a) + '</span>'; }).join('') + '</div></div>' +
        '<div><div class="lbl">Compatible con</div><div class="chips-mini">' + p.compat.map(function(a){ return '<span>' + esc(a) + '</span>'; }).join('') + '</div></div>' +
        (p.evitar ? '<div class="evitar">⚠ Evitar: ' + esc(p.evitar) + '</div>' : '') +
        '</div>';
    }).join('');
    catBody.classList.remove('ficha-body'); void catBody.offsetWidth; catBody.classList.add('ficha-body');
  }
  getLinea = filtro('cat-lineas', mostrarCatalogo);
  mostrarCatalogo();
})();
