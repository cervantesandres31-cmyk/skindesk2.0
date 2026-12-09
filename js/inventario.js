/* SkinDesk · Funciones: inventario de productos (index.html) */
(function(){
  var vistas = {
    productos: [
      { nom: "Sérum de niacinamida 30 ml", det: "Costo $180 · Venta $320", monto: "12 pzas", tag: ["t-stock", "En stock"] },
      { nom: "Protector solar FPS 50", det: "Costo $210 · Venta $390", monto: "3 pzas", tag: ["t-bajo", "Stock bajo"] },
      { nom: "Limpiador espumoso 150 ml", det: "Costo $140 · Venta $260", monto: "8 pzas", tag: ["t-stock", "En stock"] },
      { nom: "Mascarilla de arcilla", det: "Uso en cabina", monto: "2 pzas", tag: ["t-bajo", "Stock bajo"] }
    ],
    gastos: [
      { nom: "Compra a proveedor", det: "10 × Sérum de niacinamida · 28 nov", monto: "−$1,800", tag: ["t-gasto", "Gasto"] },
      { nom: "Compra a proveedor", det: "6 × Protector solar FPS 50 · 21 nov", monto: "−$1,260", tag: ["t-gasto", "Gasto"] },
      { nom: "Insumos de cabina", det: "Mascarillas y algodón · 15 nov", monto: "−$1,790", tag: ["t-gasto", "Gasto"] }
    ],
    ventas: [
      { nom: "Sérum de niacinamida", det: "2 pzas · Clienta: Laura M. · 3 dic", monto: "+$640", tag: ["t-venta", "Venta"] },
      { nom: "Protector solar FPS 50", det: "1 pza · Clienta: Ana R. · 1 dic", monto: "+$390", tag: ["t-venta", "Venta"] },
      { nom: "Kit rutina de noche", det: "1 kit · Clienta: Sofía G. · 29 nov", monto: "+$890", tag: ["t-venta", "Venta"] }
    ],
    resurtidos: [
      { nom: "Sérum de niacinamida", det: "Antes 2 → ahora 12 pzas · 28 nov", monto: "+10 pzas", tag: ["t-resurtido", "Resurtido"] },
      { nom: "Protector solar FPS 50", det: "Antes 0 → ahora 6 pzas · 21 nov", monto: "+6 pzas", tag: ["t-resurtido", "Resurtido"] },
      { nom: "Mascarilla de arcilla", det: "Se recomienda resurtir pronto", monto: "2 pzas", tag: ["t-bajo", "Stock bajo"] }
    ]
  };

  var tabs = document.querySelectorAll('.inv-tabs [role="tab"]');
  var body = document.getElementById('inv-body');
  if (!body) return;

  function esc(t){ return String(t).replace(/[&<>"]/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }

  function mostrar(v){
    var items = vistas[v];
    if (!items) return;
    body.innerHTML = items.map(function(it){
      return '<div class="inv-item"><div><div class="nom">' + esc(it.nom) + '</div><div class="det">' + esc(it.det) + '</div></div>' +
             '<div class="der"><span class="monto">' + esc(it.monto) + '</span><span class="tag ' + it.tag[0] + '">' + esc(it.tag[1]) + '</span></div></div>';
    }).join('');
    body.classList.remove('ficha-body'); void body.offsetWidth; body.classList.add('ficha-body');
    tabs.forEach(function(t){
      var activo = t.getAttribute('data-vista') === v;
      t.setAttribute('aria-selected', activo ? 'true' : 'false');
      t.setAttribute('tabindex', activo ? '0' : '-1');
    });
  }

  tabs.forEach(function(t, i){
    t.addEventListener('click', function(){ mostrar(t.getAttribute('data-vista')); });
    t.addEventListener('keydown', function(e){
      var n = null;
      if (e.key === 'ArrowRight') n = (i + 1) % tabs.length;
      if (e.key === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length;
      if (n !== null){ e.preventDefault(); tabs[n].focus(); mostrar(tabs[n].getAttribute('data-vista')); }
    });
  });

  mostrar('productos');
})();
