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
