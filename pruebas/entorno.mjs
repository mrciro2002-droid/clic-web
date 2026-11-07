/**
 * Entorno compartido de las pruebas: carga una página del sitio en jsdom bajo
 * un escenario controlado (con o sin JS, movimiento reducido, sin
 * IntersectionObserver, ancho de pantalla).
 *
 * jsdom no implementa matchMedia, IntersectionObserver ni ResizeObserver, y
 * su getComputedStyle ignora los bloques @media. Por eso aquí se simulan: las
 * consultas de medios se resuelven con el mismo ancho y preferencia de
 * movimiento que recibe matchMedia, y la hoja de estilos se reescribe dejando
 * solo los bloques @media que aplican, en su posición original para no
 * alterar la cascada.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { JSDOM, VirtualConsole } from "jsdom";

export const RAIZ = fileURLToPath(new URL("..", import.meta.url));
export const PAGINAS = ["index.html", "equipo.html"];

export function leer(relativa) {
  return readFileSync(path.join(RAIZ, relativa), "utf8");
}

export const CSS = leer("assets/css/styles.css");
export const MAIN_JS = leer("assets/js/main.js");

/* ------------------------------------------------------------------------
   Hoja de estilos
   ------------------------------------------------------------------------ */

/** Reglas de primer nivel de styles.css, parseadas por jsdom. */
export function reglasCSS() {
  const dom = new JSDOM(`<style>${CSS}</style>`);
  return Array.from(dom.window.document.styleSheets[0].cssRules);
}

/** Recorre todas las reglas de estilo, entrando en @media pero no en @keyframes. */
export function* reglasDeEstilo(reglas = reglasCSS(), media = null) {
  for (const regla of reglas) {
    if (regla.selectorText !== undefined && regla.style) {
      yield { regla, media };
    } else if (regla.media && regla.cssRules) {
      yield* reglasDeEstilo(Array.from(regla.cssRules), regla.media.mediaText);
    }
  }
}

export function separarSelectores(selectorText) {
  return selectorText.split(",").map((s) => s.trim()).filter(Boolean);
}

/** ¿Una consulta de medios aplica con este ancho y esta preferencia? */
function evaluarMedia(consulta, estado) {
  return consulta.split(",").some((parte) => {
    const condiciones = parte.match(/\([^)]*\)/g) || [];
    return condiciones.every((c) => {
      if (/prefers-reduced-motion:\s*reduce/.test(c)) return estado.reducido;
      const min = c.match(/min-width:\s*(\d+)px/);
      if (min) return estado.ancho >= Number(min[1]);
      const max = c.match(/max-width:\s*(\d+)px/);
      if (max) return estado.ancho <= Number(max[1]);
      return false;
    });
  });
}

/** Reescribe la hoja aplanando los @media que aplican y quitando los demás. */
function cssResuelto(estado) {
  return reglasCSS()
    .map((regla) => {
      if (regla.media && regla.cssRules && !regla.name) {
        if (!evaluarMedia(regla.media.mediaText, estado)) return "";
        return Array.from(regla.cssRules).map((r) => r.cssText).join("\n");
      }
      return regla.cssText;
    })
    .join("\n");
}

/* ------------------------------------------------------------------------
   Simulaciones de APIs del navegador
   ------------------------------------------------------------------------ */

function instalarMatchMedia(window, estado) {
  const consultas = new Map();

  window.matchMedia = (consulta) => {
    if (!consultas.has(consulta)) {
      const oyentes = new Set();
      consultas.set(consulta, {
        media: consulta,
        get matches() {
          return evaluarMedia(consulta, estado);
        },
        onchange: null,
        addEventListener: (_tipo, fn) => oyentes.add(fn),
        removeEventListener: (_tipo, fn) => oyentes.delete(fn),
        addListener: (fn) => oyentes.add(fn),
        removeListener: (fn) => oyentes.delete(fn),
        _oyentes: oyentes,
      });
    }
    return consultas.get(consulta);
  };

  /** Cambia la preferencia con la página abierta y avisa a quien escuche. */
  return function cambiarMovimiento(reducido) {
    estado.reducido = reducido;
    for (const mql of consultas.values()) {
      if (!/prefers-reduced-motion/.test(mql.media)) continue;
      for (const fn of mql._oyentes) fn({ matches: mql.matches, media: mql.media });
    }
  };
}

function instalarIntersectionObserver(window) {
  const observadores = [];

  window.IntersectionObserver = class {
    constructor(callback, opciones) {
      this.callback = callback;
      this.opciones = opciones;
      this.objetivos = new Set();
      observadores.push(this);
    }
    observe(el) { this.objetivos.add(el); }
    unobserve(el) { this.objetivos.delete(el); }
    disconnect() { this.objetivos.clear(); }
    takeRecords() { return []; }
  };

  /** Simula que los elementos entran (o salen) de pantalla. */
  return function intersectar(elementos, visible = true) {
    for (const obs of observadores) {
      const entradas = Array.from(elementos)
        .filter((el) => obs.objetivos.has(el))
        .map((el) => ({ target: el, isIntersecting: visible, intersectionRatio: visible ? 1 : 0 }));
      if (entradas.length) obs.callback(entradas, obs);
    }
  };
}

/* ------------------------------------------------------------------------
   Carga de una página
   ------------------------------------------------------------------------ */

/**
 * @param {string} pagina  "index.html" o "equipo.html"
 * @param {object} opciones
 * @param {boolean} [opciones.js=true]                   Ejecutar los scripts del sitio.
 * @param {boolean} [opciones.movimientoReducido=false]  prefers-reduced-motion: reduce.
 * @param {boolean} [opciones.intersectionObserver=true] Existe IntersectionObserver.
 * @param {number}  [opciones.ancho=1280]                Ancho de la ventana en px.
 * @param {number}  [opciones.altoHeader=72]             Alto que "mide" el header.
 */
export function cargarPagina(pagina, opciones = {}) {
  const {
    js = true,
    movimientoReducido = false,
    intersectionObserver = true,
    ancho = 1280,
    altoHeader = 72,
  } = opciones;

  const estado = { reducido: movimientoReducido, ancho };
  const errores = [];
  const consola = new VirtualConsole();
  consola.on("jsdomError", (e) => errores.push(e));

  const dom = new JSDOM(leer(pagina), {
    url: pathToFileURL(path.join(RAIZ, pagina)).href,
    // "outside-only": jsdom no ejecuta los <script> por su cuenta; los
    // corremos nosotros después de instalar las simulaciones.
    runScripts: js ? "outside-only" : undefined,
    pretendToBeVisual: true,
    virtualConsole: consola,
  });
  const { window } = dom;
  const { document } = window;

  // La hoja va en línea: jsdom no descarga <link> sin `resources`, y así
  // podemos entregarle la versión con los @media ya resueltos.
  const estilo = document.createElement("style");
  estilo.textContent = cssResuelto(estado);
  document.head.appendChild(estilo);

  Object.defineProperty(window, "innerWidth", { value: ancho, configurable: true });

  const cambiarMovimiento = instalarMatchMedia(window, estado);
  let intersectar = () => {};
  if (intersectionObserver) intersectar = instalarIntersectionObserver(window);
  else delete window.IntersectionObserver;

  window.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };

  // jsdom no tiene layout: todo mide 0. El header necesita un alto real para
  // probar que main.js lo publica en --header-h.
  const header = document.getElementById("site-header");
  if (header) {
    header.getBoundingClientRect = () => ({
      x: 0, y: 0, top: 0, left: 0, right: ancho, bottom: altoHeader,
      width: ancho, height: altoHeader,
    });
  }

  if (js) {
    // Mismo orden que el navegador: primero los scripts en línea del <head>
    // (el que pone la clase .js), después main.js, que va con defer.
    for (const s of document.querySelectorAll("script:not([src])")) {
      if (s.type && s.type !== "text/javascript" && s.type !== "module") continue;
      window.eval(s.textContent);
    }
    window.eval(MAIN_JS);
  }

  /** Simula un scroll y espera al fotograma que lo procesa. */
  async function desplazar(y) {
    Object.defineProperty(window, "scrollY", { value: y, configurable: true });
    Object.defineProperty(window, "pageYOffset", { value: y, configurable: true });
    window.dispatchEvent(new window.Event("scroll"));
    await siguienteFotograma(window);
  }

  return {
    window,
    document,
    errores,
    intersectar,
    cambiarMovimiento,
    desplazar,
    estilo: (el, pseudo) => window.getComputedStyle(el, pseudo),
    cerrar: () => window.close(),
  };
}

export function siguienteFotograma(window) {
  return new Promise((resolver) => window.requestAnimationFrame(() => resolver()));
}

/** Texto final que debería mostrar un contador [data-count]. */
export function textoFinalContador(el) {
  const valor = Number(el.getAttribute("data-count"));
  const decimales = Number(el.getAttribute("data-count-decimals") || 0);
  const numero = decimales
    ? valor.toFixed(decimales).replace(".", ",")
    : new Intl.NumberFormat("es-CL").format(Math.round(valor));
  return (
    (el.getAttribute("data-count-prefix") || "") +
    numero +
    (el.getAttribute("data-count-suffix") || "")
  );
}
