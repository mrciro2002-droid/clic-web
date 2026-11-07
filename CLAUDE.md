# CLIC — contexto del proyecto

Sitio web de **CLIC, Cámara Universitaria de Libre Competencia de Chile**.
Organización estudiantil, autónoma, apolítica y sin fines de lucro.

Este archivo es el traspaso de contexto. Léelo completo antes de tocar nada:
varias decisiones de abajo parecen arbitrarias y no lo son.

---

## 1. Qué es, técnicamente

HTML, CSS y JavaScript **puro**. Sin framework, sin Tailwind, sin npm, sin
paso de build para el sitio en sí. Dos páginas: `index.html` y `equipo.html`.

```
index.html              Portada
equipo.html             Equipo / directiva
assets/css/styles.css   Toda la hoja de estilos (12 secciones numeradas)
assets/js/main.js       Todo el JS (6 bloques numerados)
assets/img/             Logos, favicons, og-image
data/                   Contenido editable desde el panel CMS (JSON)
scripts/construir.mjs   Inyecta data/ dentro de los HTML
.pages.yml              Configuración del panel Pages CMS
.github/workflows/      Despliegue a GitHub Pages
```

**Regla dura: no introducir dependencias ni build tooling.** La directiva de
CLIC rota cada año. Un proyecto que necesita `npm install` para editar un
texto queda abandonado. Si una tarea parece necesitar una librería, primero
propónlo y explica por qué; no la agregues por tu cuenta.

---

## 2. Estado al momento del traspaso

- Rama de trabajo: **`etapa-1-cms`**. `main` apunta al mismo commit.
- Último commit: **`8fbe185`** — "desactivar el CNAME hasta tener el dominio".
- **Ya está en GitHub.** Verificado contra el remoto: `main`, `etapa-1-cms` y
  `HEAD` están en `8fbe185`.
- URL pública: **https://mrciro2002-droid.github.io/clic-web/**
- Repo: `https://github.com/mrciro2002-droid/clic-web.git`

**Sin verificar:** si el workflow de GitHub Actions terminó en verde y el
sitio sirve la versión nueva. No pude comprobarlo desde mi entorno (sin
acceso de red a `github.io`). **Primera tarea: confirmarlo.**

### Archivos sin commitear que NO son míos

`GUIA-PANEL.md` y `README.md` tienen cambios sin commitear. `EMPIEZA-AQUI.md`,
`CLIC-WEB-2026-07-28.zip` y `.Rhistory` están sin trackear. Vienen de otra
sesión de trabajo en paralelo. **No los commitees sin preguntar.**

### Basura en `.git` que hay que limpiar

Mi entorno corría sobre un montaje que no permitía borrar archivos, solo
renombrarlos. Quedaron candados huérfanos y objetos temporales que **bloquean
comandos de git** con "Another git process seems to be running":

```powershell
cd "$env:USERPROFILE\OneDrive\Escritorio\CLIC WEB"
Get-ChildItem .git -File | Where-Object {
  $_.Name -match '\.lock|^[LZ]\d{10}|^index\.bak'
} | Remove-Item -Force
Get-ChildItem .git\objects -Recurse -File -Filter 'tmp_obj_*' | Remove-Item -Force
Remove-Item .git\objects\maintenance.lock -ErrorAction SilentlyContinue
```

Esto no afecta el historial: son archivos temporales, no objetos de git
referenciados. Corre esto una vez y olvídate.

---

## 3. El sistema de animaciones — reglas que no se rompen

Está en la **sección 12 de `styles.css`** y en **`main.js`**. Cuatro
invariantes:

### a) El contenido visible es el estado por defecto

El CSS **solo** oculta algo si `<html>` tiene la clase `js`, que pone un
script en línea dentro del `<head>` de cada página, antes del primer pintado:

```html
<script>document.documentElement.classList.add("js");</script>
```

Sin JavaScript, la página se ve **completa y quieta**, nunca en blanco. Si
escribes una regla nueva que ponga `opacity: 0` en contenido, tiene que ir
detrás de `.js`. Esto se rompió una vez y es el error más fácil de cometer.

### b) Solo se animan `transform` y `opacity`

Nada de `top`, `left`, `width`, `height` ni `margin`. Esas propiedades fuerzan
recálculo de layout y tiran los fotogramas. La única excepción deliberada es
`min-height` en `.site-header__inner` al compactarse: es una transición única
sobre un subárbol pequeño, no por fotograma.

### c) `prefers-reduced-motion` desactiva todo

El bloque está **al final de `styles.css` a propósito**, para que gane sobre
todas las reglas anteriores. `main.js` además reacciona si la preferencia
cambia con la página ya abierta. Si agregas una animación, agrégale también su
apagado ahí.

### d) Un solo bucle de scroll

`main.js` tiene **un** `requestAnimationFrame` que atiende header, barra de
progreso y parallax. Las medidas (`scrollHeight`, alto del hero) están
cacheadas y solo se recalculan al redimensionar. No agregues otro listener de
scroll: mete tu lógica en `updateOnScroll()`.

### Convenciones

| Clase / variable | Para qué |
|---|---|
| `.reveal` | Aparece al entrar en pantalla |
| `.reveal--soft` | Encabezados (desplazamiento corto, 14px) |
| `.reveal--card` | Tarjetas (30px + escala 0.975) |
| `.reveal--left` | Bloques que entran desde la izquierda |
| `.hero-anim` + `style="--seq: N"` | Entrada secuenciada al cargar. El retardo es `80ms + N × 90ms` |
| `--reveal-delay` | Lo escribe `main.js`: escalonado automático entre hermanos (85ms, tope 340ms) |
| `--header-h` | Alto real del encabezado. Lo publica `main.js`; lo consumen `scroll-padding-top` y el panel móvil |
| `data-count` | Contador animado. Soporta `-prefix`, `-suffix`, `-decimals`, `-duration` |

---

## 4. El panel CMS y las zonas generadas

`scripts/construir.mjs` escribe contenido de `data/` **dentro** de los HTML,
en zonas marcadas:

```html
<!-- clic:inicio novedades -->
   ...generado, no editar a mano...
<!-- clic:fin novedades -->
```

Zonas actuales: `datos-organizacion` (JSON-LD en el `<head>` de index),
`novedades`, `redes`, `contacto-lista` en index; `equipo`, `contacto-lista`,
`redes` en equipo.

**Todo lo que edites a mano debe quedar FUERA de esas zonas**, o el próximo
despliegue lo pisa. El workflow corre `node scripts/construir.mjs` antes de
publicar.

---

## 5. Trabajo pendiente, por prioridad

### P1 — Confirmar que el despliegue funcionó
Revisar la pestaña **Actions** del repo. Si está rojo, diagnosticar. Si está
verde, abrir la URL y confirmar que es la versión nueva: el logo debe aparecer
**solo**, sin el texto "Cámara Universitaria" al lado, y **no** debe estar la
banda azul con palabras corriendo.

### P2 — Dominio propio
La usuaria quiere **`estudiantesclic.org`** (calza con el correo
`estudiantesclic@outlook.com` y con su LinkedIn). Antes se consideró
`clic.org`, descartado por ser casi seguro premium o estar tomado.

Pasos, **una vez registrado**:

1. Renombrar `CNAME.renombralo-cuando-tengas-el-dominio` → `CNAME` y poner
   dentro `estudiantesclic.org`. **Ese archivo está desactivado a propósito**:
   un CNAME con un dominio que no controlas no publica el sitio, lo rompe —
   GitHub Pages lo toma como dominio oficial y deja de responder en la URL de
   `github.io`.
2. Cambiar `canonical` y `og:url` en ambas páginas (hoy apuntan a la URL de
   GitHub Pages) y `og:image` a `https://estudiantesclic.org/assets/img/og-image.png`.
3. DNS en Cloudflare, con la nube naranja **activada**:
   ```
   A     @    185.199.108.153
   A     @    185.199.109.153
   A     @    185.199.110.153
   A     @    185.199.111.153
   CNAME www  mrciro2002-droid.github.io
   ```
4. Cloudflare → SSL/TLS → **Full**. Si queda en *Flexible*, bucle de
   redirecciones. Es el error clásico de esta combinación.
5. GitHub → Settings → Pages → Custom domain → guardar → esperar el check
   verde → marcar *Enforce HTTPS*. Si GitHub no logra emitir el certificado,
   desactivar temporalmente el proxy (nube gris), esperar, y reactivarlo.

### P3 — El rate limit de 100
Es el requisito original de la usuaria. **No necesita backend**: se configura
en Cloudflare → Security → WAF → Rate limiting rules.

- Expresión: `http.request.uri.path contains "/"`
- 100 solicitudes / 1 minuto / Block / 10 minutos
- Requiere el dominio (P2) y el proxy encendido.

Está incluido en el plan gratuito. **No propongas Firebase, Cloud Functions ni
un backend para esto** — ya se evaluó y se descartó: Cloud Functions exige
plan Blaze con tarjeta de crédito, riesgo innecesario para una organización
estudiantil.

### P4 — TODOs en el código
1. **Enlace del formulario (crítico).** En `index.html`, sección `#unete`, el
   botón "Completar formulario" apunta al **editor** de Microsoft Forms
   (`DesignPageV2.aspx`), no al formulario público. **Nadie externo puede
   postular.** Hay que reemplazarlo por el enlace de compartir
   (`https://forms.office.com/r/...`).
2. **Novedades de ejemplo.** Las tarjetas de `#novedades` son contenido
   placeholder. Ahora se editan desde `data/novedades/`.
3. **Fotos del equipo.** Se usan iniciales. Para fotos, reemplazar
   `<span class="member__avatar">XX</span>` por
   `<img class="member__avatar" src="..." alt="" width="74" height="74">`.

### P5 — Cifras del hero
Solo una de las tres es numérica ("1ª", con contador animado). Las otras dos
son palabras ("Interuniversitaria", "Multidisciplinaria") y no pueden
animarse como contador. Si la usuaria quiere contadores reales, hay que
cambiarlas por datos numéricos (miembros, universidades, charlas).

---

## 6. Accesos necesarios

### Humanos — solo la usuaria puede hacerlos
| Acceso | Para qué | Nota |
|---|---|---|
| Cuenta de GitHub con permiso de escritura en `mrciro2002-droid/clic-web` | `git push` | VS Code pide iniciar sesión la primera vez y lo resuelve solo |
| GitHub → Settings → Pages | Source debe ser **GitHub Actions**, y el dominio propio | |
| Cuenta de Cloudflare | DNS, SSL, rate limiting, y registrar el dominio | Ya la tiene creada |
| Registrador del dominio | Comprar `estudiantesclic.org` | Cloudflare Registrar vende al costo, ~10–15 USD/año |

**Nunca pidas ni guardes tokens, contraseñas ni claves en este repositorio.**
`.gitignore` ya bloquea `.env`, `*.pem`, `*.key` y `secrets.json`.

Recomendación pendiente: registrar el dominio a nombre de CLIC con el correo
`estudiantesclic@outlook.com`, no con una cuenta personal, y con renovación
automática. La directiva rota y los dominios se pierden por olvido.

### Permisos de Claude Code

Pegar en `.claude/settings.json` en la raíz del repo:

```json
{
  "permissions": {
    "allow": [
      "Read(//**)",
      "Edit(//**)",
      "Write(//**)",
      "Bash(git status:*)",
      "Bash(git diff:*)",
      "Bash(git log:*)",
      "Bash(git show:*)",
      "Bash(git add:*)",
      "Bash(git commit:*)",
      "Bash(git branch:*)",
      "Bash(git checkout:*)",
      "Bash(git fetch:*)",
      "Bash(git ls-remote:*)",
      "Bash(node scripts/construir.mjs)",
      "Bash(node --check:*)",
      "Bash(python -m http.server:*)",
      "WebSearch",
      "WebFetch(domain:developers.cloudflare.com)",
      "WebFetch(domain:docs.github.com)",
      "WebFetch(domain:mrciro2002-droid.github.io)"
    ],
    "ask": [
      "Bash(git push:*)",
      "Bash(git reset:*)",
      "Bash(git revert:*)",
      "Bash(rm:*)"
    ]
  }
}
```

`git push` queda en `ask` a propósito: publica en vivo y ya hubo un caso en
que publicar habría roto el sitio.

---

## 7. Cómo verificar antes de commitear

```powershell
node --check assets/js/main.js        # sintaxis del JS
node scripts/construir.mjs            # que el build del CMS no falle
python -m http.server 8000            # luego abrir http://localhost:8000
```

Revisar a mano, en el navegador:
1. Con JavaScript **desactivado** la página se ve completa (nada invisible).
2. Con `prefers-reduced-motion` activo no hay ninguna animación.
3. El menú móvil abre, cierra con Escape y con clic en un enlace.
4. Los anclajes del menú no quedan tapados por el header.

### Suite automática en jsdom (`pruebas/`)

```powershell
cd pruebas
npm install    # solo la primera vez; instala jsdom en pruebas/node_modules
npm test       # node --test
```

Es solo para desarrollo: el sitio sigue sin `npm` ni build, y el workflow de
despliegue no la usa. Cubre sin JavaScript, `prefers-reduced-motion` (al
cargar y al activarse con la página abierta), sin `IntersectionObserver`,
accesibilidad básica y los invariantes de la sección 3. jsdom no tiene
layout ni `@media`: `pruebas/entorno.mjs` los simula (ver su encabezado).

Una prueba queda marcada como pendiente (`todo`): en móvil y sin JS, el
panel del menú está oculto y solo `main.js` puede abrirlo.

---

## 8. Decisiones ya tomadas — no las revisites sin razón

- **Sin backend.** El sitio es contenido que se lee. El formulario vive en
  Microsoft Forms. Se evaluaron Firebase, Supabase, Vercel y Netlify; se
  descartaron por innecesarios y por el riesgo de mantención.
- **La marquesina se eliminó.** Era una banda azul que repetía en bucle los
  seis conceptos. Los tres importantes ya están desarrollados en `#pilares`.
- **El rótulo junto al logo se eliminó**, junto con su línea divisoria.
- **El badge del hero de la portada se eliminó.** El de `equipo.html`
  ("Directiva CLIC") **se conserva** — por eso `.hero__badge` sigue en el CSS.
- **GitHub Pages se mantiene como hosting.** Gratis, ya configurado, y
  Cloudflare delante cubre lo que le falta.

---

## 9. Estilo de trabajo que esperaba la usuaria

- Responder **en español**, conciso y concreto.
- Comentarios en el código **en español**, explicando el *porqué*, no el *qué*.
- Mensajes de commit descriptivos, en español, explicando la razón del cambio.
- Avisar cuando algo no se puede hacer en vez de inventar un rodeo.
- No hacer `push` sin que lo pida explícitamente.
