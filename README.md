# CLiC · Cámara Universitaria de Libre Competencia de Chile

Sitio institucional en [GitHub Pages](https://mrciro2002-droid.github.io/clic-web/). La [guía del panel](GUIA-PANEL.md) explica cómo mantener el contenido en [Pages CMS](https://app.pagescms.org/).

## Desarrollo

Se necesita Node.js 20 o posterior. El generador usa solo módulos nativos de Node.

```sh
node scripts/construir.mjs
node scripts/verificar.mjs
python3 -m http.server 8000
```

Abre http://localhost:8000/ en el navegador. También puedes abrir index.html directamente para una revisión sin servidor. Mantén los enlaces internos relativos para que funcionen bajo /clic-web/.

## Dónde hacer cambios

- El directorio data/ contiene los textos, los enlaces y las rutas de imágenes e informes. El panel está definido en .pages.yml.
- scripts/datos.mjs comprueba los datos y separa las actividades por estado y fecha en Santiago de Chile.
- scripts/base.mjs contiene la estructura compartida, la navegación, la búsqueda y el pie. scripts/secciones.mjs define los bloques reutilizables.
- scripts/construir.mjs genera todas las páginas HTML y assets/js/indice.js. Regenera después de cambiar datos, estilos o scripts. Los cambios manuales en las salidas se sobrescriben.
- assets/js/main.js implementa búsqueda local, navegación, filtros y animaciones. assets/js/clic-polish.js gestiona el calendario y los plazos.
- assets/css/styles.css define la identidad visual. assets/css/clic-polish.css incluye vistas interiores, movimiento reducido, impresión y ajustes móviles. Inter y Fraunces se sirven localmente con sus licencias OFL. Los archivos variables conservan los pesos de la web original, incluidos 500 y 600 para Inter y 600 para Fraunces con tamaño óptico automático.
- La ilustración de Santiago es una pieza gráfica generada para la sección de actualidad. Las fotografías del archivo provienen del repositorio de CLiC. Los PDF de actividades son reseñas editoriales independientes de la biblioteca de estudios.

## Verificación y publicación

El verificador recorre enlaces, recursos, anclas e identificadores. Vuelve a generar el sitio en una carpeta temporal y comprueba una convocatoria de prueba, el cierre de cupos, el retiro de una ficha y el rechazo de datos inválidos. No realiza solicitudes externas ni envía formularios.

Trabaja en una rama y revisa los cambios. El flujo de GitHub Pages ejecuta el generador al actualizar main y en las ejecuciones manuales. Si falla una validación, el proceso se detiene antes de publicar. Consulta Actions para ver el resultado del despliegue y comprueba el sitio público.

Los flujos de importación de imágenes pertenecen a una carga anterior. Las fotos incorporadas se leen directamente desde assets/img/. Para nuevas imágenes utiliza el panel y revisa sus permisos de difusión.
