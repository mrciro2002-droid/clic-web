/**
 * Escenario 2 — prefers-reduced-motion: reduce.
 * Invariante (CLAUDE.md §3c): con la preferencia activa no queda ninguna
 * animación, ni al cargar ni si se activa con la página ya abierta.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  PAGINAS, cargarPagina, reglasCSS, reglasDeEstilo, separarSelectores, textoFinalContador,
} from "./entorno.mjs";

const esReducido = (media) => /prefers-reduced-motion:\s*reduce/.test(media || "");

function bloqueReducido() {
  return reglasCSS().find((r) => r.media && esReducido(r.media.mediaText));
}

for (const pagina of PAGINAS) {
  test(`${pagina}: con movimiento reducido, todo se revela de inmediato y sin escalonado`, () => {
    const { document, estilo, errores, cerrar } = cargarPagina(pagina, { movimientoReducido: true });
    assert.deepEqual(errores, []);
    for (const el of document.querySelectorAll(".reveal")) {
      assert.ok(el.classList.contains("is-visible"), `sin revelar: ${el.className}`);
      assert.equal(el.style.getPropertyValue("--reveal-delay"), "", "no debería haber retardo");
      assert.equal(estilo(el).opacity, "1");
    }
    cerrar();
  });

  test(`${pagina}: con movimiento reducido, los contadores muestran el valor final`, () => {
    const { document, cerrar } = cargarPagina(pagina, { movimientoReducido: true });
    for (const el of document.querySelectorAll("[data-count]")) {
      assert.equal(el.textContent, textoFinalContador(el));
    }
    cerrar();
  });
}

test("con movimiento reducido no hay parallax en el hero", async () => {
  const control = cargarPagina("index.html");
  await control.desplazar(100);
  const hero = control.document.querySelector(".hero");
  assert.equal(hero.style.getPropertyValue("--parallax"), "8.0px", "control: sin preferencia sí hay parallax");
  control.cerrar();

  const p = cargarPagina("index.html", { movimientoReducido: true });
  await p.desplazar(100);
  assert.equal(p.document.querySelector(".hero").style.getPropertyValue("--parallax"), "");
  p.cerrar();
});

test("si la preferencia se activa con la página abierta, se apaga todo", async () => {
  const p = cargarPagina("index.html");
  await p.desplazar(100);
  const reveals = p.document.querySelectorAll(".reveal");
  assert.ok(Array.from(reveals).some((el) => !el.classList.contains("is-visible")), "control: antes hay contenido por revelar");
  assert.notEqual(p.document.querySelector(".hero").style.getPropertyValue("--parallax"), "");

  p.cambiarMovimiento(true);

  for (const el of reveals) assert.ok(el.classList.contains("is-visible"), el.className);
  for (const el of p.document.querySelectorAll("[data-count]")) {
    assert.equal(el.textContent, textoFinalContador(el));
  }
  assert.equal(p.document.querySelector(".hero").style.getPropertyValue("--parallax"), "");
  p.cerrar();
});

test("CSS: el bloque de movimiento reducido es la última regla de la hoja", () => {
  const ultima = reglasCSS().at(-1);
  assert.ok(ultima.media && esReducido(ultima.media.mediaText), "debe ir al final para ganar la cascada");
});

test("CSS: el bloque reducido anula duraciones de animación y transición en todo", () => {
  const universal = Array.from(bloqueReducido().cssRules).find((r) =>
    separarSelectores(r.selectorText || "").includes("*")
  );
  assert.ok(universal, "falta la regla universal *, *::before, *::after");
  for (const prop of ["animation-duration", "transition-duration"]) {
    assert.ok(universal.style.getPropertyValue(prop), `falta ${prop}`);
    assert.equal(universal.style.getPropertyPriority(prop), "important", `${prop} debe ser !important`);
  }
});

test("CSS: cada animación tiene su apagado explícito en el bloque reducido", () => {
  // Selectores del bloque reducido que dejan `animation: none`.
  const apagados = Array.from(bloqueReducido().cssRules)
    .filter((r) => r.style && r.style.getPropertyValue("animation").trim() === "none")
    .flatMap((r) => separarSelectores(r.selectorText));

  const pseudo = (s) => (s.match(/::?[\w-]+$/) || [""])[0];
  const base = (s) => s.replace(/::?[\w-]+$/, "") || "*";

  for (const pagina of PAGINAS) {
    const { document, cerrar } = cargarPagina(pagina);
    for (const { regla, media } of reglasDeEstilo()) {
      if (esReducido(media)) continue;
      const anima = regla.style.getPropertyValue("animation") || regla.style.getPropertyValue("animation-name");
      if (!anima || /^none$/.test(anima.trim())) continue;

      for (const selector of separarSelectores(regla.selectorText)) {
        for (const el of document.querySelectorAll(base(selector))) {
          const cubierto = apagados.some((a) => pseudo(a) === pseudo(selector) && el.matches(base(a)));
          assert.ok(cubierto, `${pagina}: "${selector}" anima y no tiene animation:none en el bloque reducido`);
        }
      }
    }
    cerrar();
  }
});

test("CSS: los revelados quedan visibles y sin transición en el bloque reducido", () => {
  const reglas = Array.from(bloqueReducido().cssRules);
  const reveal = reglas.find((r) => separarSelectores(r.selectorText || "").includes(".js .reveal"));
  assert.ok(reveal, "falta .js .reveal en el bloque reducido");
  assert.equal(reveal.style.getPropertyValue("opacity").trim(), "1");
  assert.equal(reveal.style.getPropertyValue("transform").trim(), "none");
  assert.equal(reveal.style.getPropertyValue("transition").trim(), "none");
});
