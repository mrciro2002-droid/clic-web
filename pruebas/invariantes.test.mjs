/**
 * Invariantes del sistema de animaciones que no dependen de un escenario
 * (CLAUDE.md §3b y §3d).
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { MAIN_JS, reglasCSS, reglasDeEstilo, separarSelectores } from "./entorno.mjs";

// Propiedades que fuerzan recálculo de layout si se animan.
const DE_LAYOUT = /^(top|left|right|bottom|inset.*|(min-|max-)?(width|height)|margin.*|padding.*|all)$/;

/*
 * Excepciones aceptadas: transiciones únicas sobre un elemento pequeño, no
 * por fotograma.
 *  - .site-header__inner / min-height: documentada en CLAUDE.md §3b.
 *  - .skip-link / top: el enlace de saltar baja al recibir foco. No estaba
 *    documentada; mismo razonamiento que la anterior.
 */
const EXCEPCIONES = new Set([".site-header__inner min-height", ".skip-link top"]);

function propiedadesDeTransicion(valor) {
  return valor.split(/,(?![^(]*\))/).map((t) => t.trim().split(/\s+/)[0]).filter(Boolean);
}

test("CSS: ninguna transición anima propiedades de layout", () => {
  const infractores = [];
  for (const { regla } of reglasDeEstilo()) {
    const valor = regla.style.getPropertyValue("transition") || regla.style.getPropertyValue("transition-property");
    if (!valor || valor.trim() === "none") continue;
    for (const prop of propiedadesDeTransicion(valor)) {
      if (!DE_LAYOUT.test(prop)) continue;
      for (const selector of separarSelectores(regla.selectorText)) {
        if (!EXCEPCIONES.has(`${selector} ${prop}`)) infractores.push(`${selector} → ${prop}`);
      }
    }
  }
  assert.deepEqual(infractores, []);
});

test("CSS: los @keyframes solo mueven transform y opacity", () => {
  const keyframes = reglasCSS().filter((r) => r.name && r.cssRules);
  assert.ok(keyframes.length > 0);
  for (const kf of keyframes) {
    for (const paso of kf.cssRules) {
      for (let i = 0; i < paso.style.length; i++) {
        assert.ok(["transform", "opacity"].includes(paso.style[i]), `@keyframes ${kf.name} anima ${paso.style[i]}`);
      }
    }
  }
});

test("main.js: un solo listener de scroll, pasivo", () => {
  const listeners = MAIN_JS.match(/addEventListener\(\s*["']scroll["'][^)]*\)/g) || [];
  assert.equal(listeners.length, 1, "agrega tu lógica en updateOnScroll() en vez de otro listener");
  assert.match(listeners[0], /passive:\s*true/);
});

test("main.js: el trabajo de scroll pasa por requestAnimationFrame", () => {
  assert.match(MAIN_JS, /function onScroll\(\)[\s\S]*?requestAnimationFrame/);
});
