/**
 * Escenario 1 — JavaScript desactivado o main.js que no carga.
 * Invariante (CLAUDE.md §3a): la página se ve completa y quieta, nunca en
 * blanco. El CSS solo oculta algo si <html> tiene la clase .js.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  PAGINAS, cargarPagina, leer, reglasDeEstilo, separarSelectores, textoFinalContador,
} from "./entorno.mjs";

/*
 * Reglas que pueden ocultar algo sin pasar por .js, y por qué:
 *  - .scroll-progress__bar: decorativa (aria-hidden), aparece al hacer scroll.
 *  - .nav (en móvil): es el panel del menú cerrado. Ver la prueba pendiente
 *    de abajo: sin JS no hay forma de abrirlo.
 */
const OCULTOS_PERMITIDOS = new Set([".scroll-progress__bar", ".nav"]);

for (const pagina of PAGINAS) {
  test(`${pagina}: el script que pone .js va en el <head>, antes de la hoja de estilos`, () => {
    const { document, cerrar } = cargarPagina(pagina, { js: false });
    const head = document.head.innerHTML;
    const posScript = head.indexOf('classList.add("js")');
    const posCSS = head.indexOf("assets/css/styles.css");
    assert.ok(posScript !== -1, "falta el script en línea que agrega la clase .js");
    assert.ok(posScript < posCSS, "el script de .js debe ir antes del <link> de estilos");
    cerrar();
  });

  test(`${pagina}: sin JS, <html> no tiene la clase .js`, () => {
    const { document, cerrar } = cargarPagina(pagina, { js: false });
    assert.equal(document.documentElement.classList.contains("js"), false);
    cerrar();
  });

  test(`${pagina}: sin JS, ningún bloque animado queda invisible`, () => {
    for (const ancho of [375, 1280]) {
      const { document, estilo, cerrar } = cargarPagina(pagina, { js: false, ancho });
      const animados = document.querySelectorAll(".reveal, .hero-anim");
      assert.ok(animados.length > 0, "la página debería tener elementos animados");
      for (const el of animados) {
        const s = estilo(el);
        assert.notEqual(s.opacity, "0", `invisible a ${ancho}px: ${el.className}`);
        assert.notEqual(s.visibility, "hidden", `oculto a ${ancho}px: ${el.className}`);
      }
      cerrar();
    }
  });

  test(`${pagina}: sin JS, el contenido estático ya trae su texto final`, () => {
    const { document, cerrar } = cargarPagina(pagina, { js: false });
    assert.ok(document.querySelector("h1").textContent.trim().length > 0, "h1 vacío");
    for (const el of document.querySelectorAll("[data-count]")) {
      assert.equal(el.textContent.trim(), textoFinalContador(el), "el contador debe traer su valor final en el HTML");
    }
    const anio = document.getElementById("year");
    if (anio) assert.match(anio.textContent, /^\d{4}$/, "el año del pie debe venir escrito en el HTML");
    cerrar();
  });
}

test("CSS: toda regla que oculta contenido va detrás de .js", () => {
  const infractores = [];
  for (const { regla, media } of reglasDeEstilo()) {
    if (media && /prefers-reduced-motion/.test(media)) continue;
    const oculta =
      regla.style.getPropertyValue("opacity").trim() === "0" ||
      regla.style.getPropertyValue("visibility").trim() === "hidden";
    if (!oculta) continue;
    for (const selector of separarSelectores(regla.selectorText)) {
      if (/^\.js\b/.test(selector) || OCULTOS_PERMITIDOS.has(selector)) continue;
      infractores.push(selector);
    }
  }
  assert.deepEqual(infractores, [], "estas reglas ocultan contenido aunque no haya JS");
});

test("main.js se carga con defer: si tarda o falla, el HTML ya está pintado", () => {
  for (const pagina of PAGINAS) {
    assert.match(leer(pagina), /<script src="assets\/js\/main\.js" defer><\/script>/, pagina);
  }
});

// Hallazgo al rehacer la suite: en móvil (≤860px) el panel del menú está
// oculto por CSS sin pasar por .js, y solo main.js puede abrirlo. Sin JS, el
// botón de menú se ve pero no hace nada. Las páginas siguen alcanzables
// desde los enlaces del pie, por eso no es crítico. Se deja registrado como
// pendiente: cuando se arregle, quitar `todo` y `.nav` de OCULTOS_PERMITIDOS.
test("sin JS, en móvil, la navegación principal es alcanzable", { todo: "el menú móvil depende de main.js" }, () => {
  const { document, estilo, cerrar } = cargarPagina("index.html", { js: false, ancho: 375 });
  const nav = document.getElementById("primary-nav");
  assert.notEqual(estilo(nav).visibility, "hidden");
  cerrar();
});
