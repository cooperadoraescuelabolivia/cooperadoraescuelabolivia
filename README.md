# Sitio web - Asociación Cooperadora Escuela Bolivia N°610

Sitio institucional estático (HTML + CSS + JS) para la Asociación Cooperadora de la Escuela Bolivia N°610 (Rosario, Santa Fe, Argentina).

## Estructura

- `index.html` + 12 páginas de secciones (una por pestaña).
- `css/styles.css`: estilos (mobile-first, paleta blanco/rojo/verde/negro).
- `js/main.js`: menú móvil.
- `js/sumarse.js`: validaciones de la planilla “Sumarse a colaborar”.
- `data/proyectos.json`: fuente de datos de proyectos vigentes.
- `assets/img/`: logo optimizado para web.
- `assets/galeria/`: fotos optimizadas de la galería.
- `docs/`: documentos públicos en PDF (actas, reglamentos, libro diario).

## Contenido y cómo actualizarlo

Los materiales originales están en `Recursos/` (carpetas por sección). Para actualizar la web:

- **Comisión Directiva / Horarios / Proyectos / textos:** editar la página HTML correspondiente (o `data/proyectos.json` para proyectos).
- **Actas / Reglamentos / Memoria y Balance / Libro diario:** colocar el PDF en `docs/<seccion>/` y agregar/actualizar el enlace en la página HTML de la sección.
- **Avisos y novedades / Memoria y Balance:** actualmente están vacías a propósito. Agregar contenido editando `avisos.html` o `memoria-balance.html`.
- **Galería:** agregar imágenes optimizadas en `assets/galeria/` y una tarjeta `<figure>` en `galeria.html`. Recomendado: JPG optimizado, ancho máx. ~1200px.
- **Contacto:** editar `contacto.html` (actualmente solo publica el mail).
- **Sumarse a colaborar:** la planilla está en `sumarse.html` y valida los campos con `js/sumarse.js`. No tiene envío a servidor; si querés recibir registros en línea, se puede conectar a un servicio de formularios o a un formulario externo.

## Documentos (PDF en línea)

- Actas: se duplicaron a PDF para ver en línea en `docs/actas/`.
- Libro diario: se exportó a PDF en `docs/libro-diario/planilla-movimientos.pdf`.
- Reglamentos: PDFs en `docs/reglamentos/`.

Para regenerar PDFs desde los originales (Windows con Office): abrir el `.docx`/`.xlsx` y exportar como PDF en la ruta `docs/...` indicada.

## Publicar en GitHub Pages

1. Crear un repositorio en GitHub (por ejemplo `cooperadora-escuela-bolivia`).
2. Subir todos los archivos de esta carpeta (incluyendo `index.html`, `css/`, `js/`, `assets/`, `docs/`, `data/`).
3. En GitHub: **Settings → Pages**.
4. En "Build and deployment": Source = **Deploy from a branch**.
5. Branch: `main` (o `master`) y carpeta `/ (root)`. Guardar.
6. La web quedará publicada en `https://<usuario>.github.io/<repositorio>/`.

> Nota: los enlaces son relativos, por lo que funciona bien en GitHub Pages.

## Probar localmente

Opción simple (Python): `python -m http.server 8000` y abrir `http://localhost:8000`.
También se puede abrir `index.html` directamente, pero para pruebas completas conviene usar un servidor local.

## Nota v2 (futuro)

La estructura está preparada para agregar un módulo futuro de "Socios / cuotas" (nueva página + `js/socios.js` + fuente de datos/API) sin modificar el diseño base.
