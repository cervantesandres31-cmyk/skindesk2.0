/* SkinDesk · Atlas: fichas interactivas de cada compuesto (index.html y atlas.html) */
(function(){
  var fichas = {
    niacinamida: {
      tipo: "Vitamina B3",
      nombre: "Niacinamida",
      desc: "Activo versátil y bien tolerado que fortalece la barrera cutánea y equilibra la piel.",
      beneficios: [
        "Regula la producción de sebo y afina la apariencia de los poros.",
        "Fortalece la barrera al estimular la síntesis de ceramidas.",
        "Ayuda a unificar el tono y atenuar manchas.",
        "Calma el enrojecimiento asociado al acné."
      ],
      ideal: "Piel mixta, grasa, con acné o sensible",
      concentracion: "2–10%",
      uso: "Día y noche",
      precaucion: "por encima del 10% puede irritar a pieles sensibles."
    },
    retinol: {
      tipo: "Derivado de la vitamina A",
      nombre: "Retinol",
      desc: "Referente en renovación celular y antienvejecimiento; se convierte en ácido retinoico dentro de la piel.",
      beneficios: [
        "Acelera la renovación celular y mejora la textura.",
        "Estimula la producción de colágeno y suaviza líneas finas.",
        "Ayuda a destapar poros y prevenir comedones.",
        "Atenúa manchas y unifica el tono con el uso constante."
      ],
      ideal: "Fotoenvejecimiento, textura irregular, acné comedónico",
      concentracion: "0.1–1%",
      uso: "Solo de noche, iniciar 2–3 veces por semana",
      precaucion: "puede causar resequedad y descamación al inicio. Usar protector solar diario y evitar en embarazo y lactancia."
    },
    salicilico: {
      tipo: "Beta hidroxiácido (BHA)",
      nombre: "Ácido salicílico",
      desc: "Exfoliante liposoluble que penetra en el poro y limpia desde el interior.",
      beneficios: [
        "Disuelve el sebo y desobstruye los poros.",
        "Reduce puntos negros y comedones.",
        "Exfolia suavemente y mejora la textura.",
        "Tiene efecto antiinflamatorio sobre lesiones de acné."
      ],
      ideal: "Piel grasa, con acné o poros dilatados",
      concentracion: "0.5–2%",
      uso: "Noche, o día con protector solar",
      precaucion: "puede resecar si se combina con otros exfoliantes o retinoides. Evitar en personas con alergia a los salicilatos."
    },
    vitc: {
      tipo: "Antioxidante · ácido L-ascórbico",
      nombre: "Vitamina C",
      desc: "Antioxidante clave para luminosidad y protección frente al daño ambiental.",
      beneficios: [
        "Neutraliza radicales libres y refuerza la protección solar.",
        "Aporta luminosidad e ilumina el tono apagado.",
        "Inhibe la producción de melanina y atenúa manchas.",
        "Participa en la síntesis de colágeno."
      ],
      ideal: "Piel opaca, con manchas o signos de envejecimiento",
      concentracion: "10–20%",
      uso: "De día, antes del protector solar",
      precaucion: "se oxida con la luz y el aire; guardarla bien cerrada. Las concentraciones altas pueden picar en pieles sensibles."
    },
    hialuronico: {
      tipo: "Humectante",
      nombre: "Ácido hialurónico",
      desc: "Molécula que atrae y retiene agua para hidratar las capas superficiales de la piel.",
      beneficios: [
        "Retiene agua y aporta hidratación inmediata.",
        "Rellena visualmente las líneas finas por deshidratación.",
        "Mejora la elasticidad y la suavidad de la piel.",
        "Es apto para casi todo tipo de piel."
      ],
      ideal: "Todo tipo de piel, sobre todo deshidratada",
      concentracion: "0.1–2%",
      uso: "Día y noche, sobre la piel húmeda",
      precaucion: "aplicar después una crema hidratante para sellar la hidratación, sobre todo en climas secos."
    }
  };

  var tabs = document.querySelectorAll('.ing [role="tab"]');
  var body = document.getElementById('ficha-body');

  function esc(t){ return String(t).replace(/[&<>"]/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }

  function mostrar(id){
    var f = fichas[id];
    if (!f) return;
    body.innerHTML =
      '<span class="tipo">' + esc(f.tipo) + '</span>' +
      '<h3>' + esc(f.nombre) + '</h3>' +
      '<p class="desc">' + esc(f.desc) + '</p>' +
      '<h4>Beneficios</h4>' +
      '<ul class="ben">' + f.beneficios.map(function(b){ return '<li>' + esc(b) + '</li>'; }).join('') + '</ul>' +
      '<div class="row"><span>Ideal para</span><span>' + esc(f.ideal) + '</span></div>' +
      '<div class="row"><span>Concentración habitual</span><span>' + esc(f.concentracion) + '</span></div>' +
      '<div class="row"><span>Modo de uso</span><span>' + esc(f.uso) + '</span></div>' +
      '<div class="aviso"><b>Precaución:</b> ' + esc(f.precaucion) + '</div>';
    body.classList.remove('ficha-body'); void body.offsetWidth; body.classList.add('ficha-body');
    tabs.forEach(function(t){
      var activo = t.getAttribute('data-id') === id;
      t.setAttribute('aria-selected', activo ? 'true' : 'false');
      t.setAttribute('tabindex', activo ? '0' : '-1');
    });
  }

  tabs.forEach(function(t, i){
    t.addEventListener('click', function(){ mostrar(t.getAttribute('data-id')); });
    t.addEventListener('keydown', function(e){
      var n = null;
      if (e.key === 'ArrowRight') n = (i + 1) % tabs.length;
      if (e.key === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length;
      if (n !== null){ e.preventDefault(); tabs[n].focus(); mostrar(tabs[n].getAttribute('data-id')); }
    });
  });
})();
