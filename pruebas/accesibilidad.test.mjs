/**
 * Escenario 4 — accesibilidad básica.
 * No reemplaza una revisión con lector de pantalla; atrapa las regresiones
 * más comunes al editar el HTML a mano o desde el panel.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { PAGINAS, cargarPagina, CSS } from "./entorno.mjs";

const ENFOCABLES = 'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])';

function nombreAccesible(el) {
  const etiqueta = el.getAttribute("aria-label");
  if (etiqueta && etiqueta.trim()) return etiqueta.trim();
  const texto = el.textContent.replace(/\s+/g, " ").trim();
  if (texto) return texto;
  const img = el.querySelector("img[alt]");
  return img ? img.getAttribute("alt").trim() : "";
}

for (const pagina of PAGINAS) {
  test(`${pagina}: idioma, título y viewport sin bloquear el zoom`, () => {
    const { document, cerrar } = cargarPagina(pagina, { js: false });
    assert.equal(document.documentElement.lang, "es-CL");
    assert.ok(document.title.trim().length > 0, "falta <title>");
    const viewport = document.querySelector('meta[name="viewport"]').content;
    assert.doesNotMatch(viewport, /user-scalable\s*=\s*no|maximum-scale\s*=\s*1(\.0)?\b/, "no se debe impedir el zoom");
    cerrar();
  });

  test(`${pagina}: un solo h1 y sin saltos en los niveles de encabezado`, () => {
    const { document, cerrar } = cargarPagina(pagina, { js: false });
    const niveles = Array.from(document.querySelectorAll("h1, h2, h3, h4, h5, h6")).map((h) => Number(h.tagName[1]));
    assert.equal(niveles.filter((n) => n === 1).length, 1, "debe haber exactamente un h1");
    assert.equal(niveles[0], 1, "el primer encabezado debe ser el h1");
    niveles.forEach((n, i) => {
      if (i > 0) assert.ok(n <= niveles[i - 1] + 1, `salto de h${niveles[i - 1]} a h${n}`);
    });
    cerrar();
  });

  test(`${pagina}: todas las imágenes tienen alt, y los logos lo tienen con texto`, () => {
    const { document, cerrar } = cargarPagina(pagina, { js: false });
    for (const img of document.querySelectorAll("img")) {
      assert.ok(img.hasAttribute("alt"), `sin alt: ${img.getAttribute("src")}`);
    }
    for (const logo of document.querySelectorAll("img.brand__logo")) {
      assert.ok(logo.alt.trim(), "el logo necesita alt con texto");
    }
    cerrar();
  });

  test(`${pagina}: el enlace para saltar al contenido es lo primero enfocable y apunta a <main>`, () => {
    const { document, cerrar } = cargarPagina(pagina, { js: false });
    const primero = document.body.querySelector(ENFOCABLES);
    assert.ok(primero.classList.contains("skip-link"), "el primer enfocable debe ser .skip-link");
    const destino = document.querySelector(primero.getAttribute("href"));
    assert.ok(destino, "el destino del skip-link no existe");
    assert.equal(destino.tagName, "MAIN");
    cerrar();
  });

  test(`${pagina}: ids únicos, y anclas y aria-controls apuntan a algo que existe`, () => {
    const { document, cerrar } = cargarPagina(pagina, { js: false });
    const ids = Array.from(document.querySelectorAll("[id]")).map((el) => el.id);
    assert.deepEqual(ids.filter((id, i) => ids.indexOf(id) !== i), [], "ids duplicados");
    for (const a of document.querySelectorAll('a[href^="#"]')) {
      const href = a.getAttribute("href");
      if (href.length > 1) assert.ok(document.getElementById(href.slice(1)), `ancla rota: ${href}`);
    }
    for (const el of document.querySelectorAll("[aria-controls]")) {
      assert.ok(document.getElementById(el.getAttribute("aria-controls")), "aria-controls roto");
    }
    cerrar();
  });

  test(`${pagina}: todo enlace y botón tiene nombre accesible`, () => {
    const { document, cerrar } = cargarPagina(pagina, { js: false });
    for (const el of document.querySelectorAll("a[href], button")) {
      assert.ok(nombreAccesible(el), `sin nombre: ${el.outerHTML.slice(0, 80)}`);
    }
    cerrar();
  });

  test(`${pagina}: los enlaces que abren pestaña nueva llevan rel="noopener"`, () => {
    const { document, cerrar } = cargarPagina(pagina, { js: false });
    for (const a of document.querySelectorAll('a[target="_blank"]')) {
      assert.match(a.getAttribute("rel") || "", /\bnoopener\b/, a.href);
    }
    cerrar();
  });

  test(`${pagina}: lo decorativo está oculto al lector y no contiene nada enfocable`, () => {
    const { document, cerrar } = cargarPagina(pagina, { js: false });
    for (const svg of document.querySelectorAll("svg")) {
      const describe = svg.getAttribute("role") === "img" && svg.getAttribute("aria-label");
      // Basta con que el svg o algún ancestro esté oculto al lector.
      assert.ok(svg.closest('[aria-hidden="true"]') || describe, "svg sin aria-hidden ni descripción");
    }
    for (const oculto of document.querySelectorAll('[aria-hidden="true"]')) {
      assert.equal(oculto.querySelector(ENFOCABLES), null, "hay algo enfocable dentro de aria-hidden");
    }
    cerrar();
  });

  test(`${pagina}: la navegación marca la página actual`, () => {
    const { document, cerrar } = cargarPagina(pagina, { js: false });
    const actual = document.querySelectorAll('#primary-nav [aria-current="page"]');
    assert.equal(actual.length, 1);
    assert.equal(actual[0].getAttribute("href"), pagina);
    cerrar();
  });
}

test("menú móvil: abre, cierra con Escape devolviendo el foco, y cierra al elegir un enlace", () => {
  const { window, document, errores, cerrar } = cargarPagina("index.html", { ancho: 375 });
  const boton = document.getElementById("nav-toggle");
  const nav = document.getElementById("primary-nav");

  assert.equal(boton.getAttribute("aria-expanded"), "false");
  assert.equal(boton.getAttribute("aria-label"), "Abrir menú");

  boton.click();
  assert.equal(boton.getAttribute("aria-expanded"), "true");
  assert.equal(boton.getAttribute("aria-label"), "Cerrar menú");
  assert.ok(nav.classList.contains("is-open"));

  nav.querySelector("a").focus();
  document.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  assert.equal(boton.getAttribute("aria-expanded"), "false");
  assert.equal(document.activeElement, boton, "el foco debe volver al botón");

  boton.click();
  const enlace = nav.querySelector('a[href^="#"]') || nav.querySelector("a");
  // Evita que jsdom intente navegar: solo interesa que el menú se cierre.
  enlace.addEventListener("click", (e) => e.preventDefault());
  enlace.click();
  assert.equal(boton.getAttribute("aria-expanded"), "false");
  assert.ok(!nav.classList.contains("is-open"));
  assert.deepEqual(errores, []);
  cerrar();
});

test("anclas: el alto del header se publica en --header-h y lo usa scroll-padding-top", () => {
  assert.match(CSS, /scroll-padding-top:\s*calc\(\s*var\(--header-h\)/, "scroll-padding-top debe usar --header-h");
  const { document, cerrar } = cargarPagina("index.html", { altoHeader: 88 });
  assert.equal(document.documentElement.style.getPropertyValue("--header-h"), "88px");
  cerrar();
});
