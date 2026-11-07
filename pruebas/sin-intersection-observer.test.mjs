/**
 * Escenario 3 — navegador sin IntersectionObserver.
 * main.js debe degradar a "todo visible desde el principio" sin lanzar
 * errores. Incluye un control con IntersectionObserver para comprobar que
 * el revelado normal funciona y que la simulación no es trivial.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { PAGINAS, cargarPagina, textoFinalContador } from "./entorno.mjs";

for (const pagina of PAGINAS) {
  test(`${pagina}: sin IntersectionObserver, main.js corre sin errores`, () => {
    const { window, errores, cerrar } = cargarPagina(pagina, { intersectionObserver: false });
    assert.equal(typeof window.IntersectionObserver, "undefined", "la simulación debería quitarlo");
    assert.deepEqual(errores, []);
    cerrar();
  });

  test(`${pagina}: sin IntersectionObserver, todo el contenido queda visible`, () => {
    const { document, estilo, cerrar } = cargarPagina(pagina, { intersectionObserver: false });
    assert.ok(document.documentElement.classList.contains("js"));
    for (const el of document.querySelectorAll(".reveal")) {
      assert.ok(el.classList.contains("is-visible"), el.className);
      assert.equal(estilo(el).opacity, "1", el.className);
    }
    for (const el of document.querySelectorAll("[data-count]")) {
      assert.equal(el.textContent, textoFinalContador(el));
    }
    cerrar();
  });
}

test("sin IntersectionObserver, el menú sigue funcionando", () => {
  const { document, cerrar } = cargarPagina("index.html", { intersectionObserver: false, ancho: 375 });
  const boton = document.getElementById("nav-toggle");
  boton.click();
  assert.equal(boton.getAttribute("aria-expanded"), "true");
  cerrar();
});

test("control: con IntersectionObserver, el contenido parte oculto y se revela al entrar", () => {
  const { document, estilo, intersectar, cerrar } = cargarPagina("index.html");
  const reveals = Array.from(document.querySelectorAll(".reveal"));
  assert.ok(reveals.length > 0);
  for (const el of reveals) assert.equal(estilo(el).opacity, "0", `debería partir oculto: ${el.className}`);

  intersectar(reveals);
  for (const el of reveals) {
    assert.ok(el.classList.contains("is-visible"));
    assert.equal(estilo(el).opacity, "1");
  }
  cerrar();
});

test("control: el escalonado entre hermanos es de 85ms con tope de 340ms", () => {
  const { document, cerrar } = cargarPagina("index.html");
  const porPadre = new Map();
  for (const el of document.querySelectorAll(".reveal")) {
    const lista = porPadre.get(el.parentElement) || [];
    lista.push(el);
    porPadre.set(el.parentElement, lista);
  }
  for (const hermanos of porPadre.values()) {
    hermanos.forEach((el, i) => {
      assert.equal(el.style.getPropertyValue("--reveal-delay"), `${Math.min(i * 85, 340)}ms`);
    });
  }
  cerrar();
});

test("control: el contador parte en 0 y llega a su valor final", async () => {
  const { window, document, intersectar, cerrar } = cargarPagina("index.html");
  const contadores = Array.from(document.querySelectorAll("[data-count]"));
  assert.ok(contadores.length > 0);
  for (const el of contadores) assert.match(el.textContent, /^\D*0\D*$/, "debería partir en 0");

  intersectar(contadores);
  const duracion = Math.max(...contadores.map((el) => Number(el.getAttribute("data-count-duration") || 1200)));
  await new Promise((r) => window.setTimeout(r, duracion + 150));
  for (const el of contadores) assert.equal(el.textContent, textoFinalContador(el));
  cerrar();
});
