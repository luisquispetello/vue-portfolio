# Plan del portfolio en Astro

29 dic 2026

El portfolio será un sitio Astro estático, bilingüe y casi sin JavaScript, construido sobre un sistema de diseño pequeño que ya está implícito en tu Figma. El trabajo se reparte en seis fases y cada una lleva un encargo listo para pegar en OpenCode.

## Lo que ya dice tu Figma

El frame «Portfolio — Final» no tiene variables, estilos ni componentes, pero sus medidas son muy coherentes. El sistema se puede extraer, no hay que inventarlo.

- **Rejilla:** 12 columnas, 16 px de separación y 16 px de margen. Todo encaja en ella.
- **Tipografía:** solo Mona Sans Expanded, en 13, 55 y 144 px. La proporción entre ellos es áurea: 13 × φ³ = 55 y 55 × φ² = 144.
- **Color:** fondo `#0b0c0e`, texto `#f5f4f0`, texto secundario `#767a80` y un degradado de los titulares hacia `#afab9d`. El fondo lleva un ruido blanco muy sutil: grano de 1,5 px, densidad del 2 % y opacidad del 50 %.
- **Estructura:** índice fijo a la izquierda y cinco secciones: Inicio, Trabajos, Valores, Sobre mí y Contacto.

### Lo que falta por diseñar

- La página de un proyecto. «VER PROYECTO» todavía no lleva a ningún sitio.
- Móvil y tableta. Solo existe el ancho de 1440 px.
- Estados de hover, foco y activo, selector de idioma y página 404.

### Lo que hay que cambiar antes de publicar

- **«Sobre mí»** parece la biografía de otra persona: menciona Figma, Dropbox, Facebook y vivir en Seattle.
- **«No longer exploring actively for new opportunities»** contradice tu objetivo de que te vean empresas que contratan.
- **Los textos mezclan idiomas:** el menú está en español y el titular en inglés.
- **Las imágenes** del cristal y del retrato necesitan licencia o sustituto si son de prueba.

## Decisiones de base

| Tema | Decisión | Motivo |
| --- | --- | --- |
| Framework | [Astro 7.5], salida estática, sin adaptador | No hay nada que calcular en servidor |
| Entorno | Node 24 y TypeScript 6 | `@astrojs/check` todavía no admite TypeScript 7 |
| CSS | Nativo: `@layer`, nesting, subgrid y container queries | Sin Tailwind ni Sass. El CSS también es muestra de tu trabajo |
| Navegadores | Baseline 2025; lo más nuevo, solo como mejora progresiva | El sitio funciona entero sin esas mejoras |
| JavaScript | Solo el índice activo, la rejilla con Shift+G y el menú móvil | Objetivo: menos de 10 KB comprimidos |
| Contenido | Casos en MDX con esquema validado; textos de interfaz en diccionarios tipados | Un campo que falta rompe el build, no la web |
| Idiomas | Inglés en `/` y español en `/es/`, con enlace visible y sin redirección automática | El titular ya está en inglés y amplía las empresas que pueden leerte |
| Despliegue | Mismo repositorio, rama `astro`, con `netlify.toml` propio | La web en Vue sigue publicada hasta el cambio |

De tus referencias tomo la contención de artless, la cercanía del saludo de Big Youth y las frases cortas sobre negro de Resend. Solo he podido leer su contenido y estructura, no ver sus animaciones. Conviene que anotes qué movimiento concreto te gusta de cada una.

## Sistema de diseño

El CSS del repositorio es la fuente de verdad. Las variables de Figma se crean después con los mismos nombres, cuando la home en código ya esté asentada.

### Rejilla

*Diagram: Todas las secciones se apoyan en las mismas 12 columnas (rejilla de escritorio · 12 columnas)*

Índice fijo · Columnas 1 a 4 · Acompaña todo el scroll\
Titular de inicio · Columnas 5 a 10\
Datos del proyecto · Columnas 5 a 8\
Título e imagen · Columnas 9 a 12\
Valores y contacto · Columnas 5 a 8\
Imagen de apoyo · Columnas 9 a 12\
Say hello! · Columnas 5 a 12

| Ancho | Columnas | Índice |
| --- | --- | --- |
| Desde 1024 px | 12 | Fijo, columnas 1 a 4 |
| 640 a 1023 px | 6 | Barra superior con menú |
| Hasta 639 px | 4 | Barra superior con menú |

### Tokens

Hay dos niveles: primitivos con el valor y semánticos con el uso. Los componentes solo leen los semánticos.

```css
@layer reset, tokens, base, layout, components, utilities;

@layer tokens {
  :root {
    color-scheme: dark;

    /* Primitivos: color */
    --ink-950: #0b0c0e;
    --ink-500: #767a80;
    --bone-100: #f5f4f0;
    --bone-400: #afab9d;

    /* Semánticos: color */
    --color-bg: var(--ink-950);
    --color-text: var(--bone-100);
    --color-text-muted: var(--ink-500);
    --color-focus: var(--bone-100);
    --gradient-display: linear-gradient(105deg, var(--bone-100), var(--bone-400));

    /* Tipografía: base 13 px, razón áurea */
    --font-sans: "LQ Sans", system-ui, sans-serif;
    --text-label: 0.8125rem; /* 13 */
    --text-body: 1.034rem;   /* 16,5: medio paso */
    --text-lead: 1.314rem;   /* 21 */
    --text-title: 2.127rem;  /* 34 */
    --text-display: clamp(2.127rem, 1.6875rem + 1.95vw, 3.442rem); /* 34 a 55 */
    --text-giant: clamp(3.605rem, 1.5rem + 8.35vw, 9.011rem);      /* 58 a 144 */
    --leading-display: 1;
    --leading-text: 1.45;
    --tracking-giant: -0.04em;
    --weight-giant: 200;
    --weight-display: 300;
    --weight-text: 400;

    /* Espacio: 8 px por Fibonacci, con 4 y 12 para ajustes finos */
    --space-3xs: 0.25rem; /* 4 */
    --space-2xs: 0.5rem;  /* 8 */
    --space-xs: 0.75rem;  /* 12 */
    --space-s: 1rem;      /* 16 */
    --space-m: 1.5rem;    /* 24 */
    --space-l: 2.5rem;    /* 40 */
    --space-xl: 4rem;     /* 64 */
    --space-2xl: 6.5rem;  /* 104 */
    --space-3xl: 10.5rem; /* 168 */

    /* Rejilla */
    --grid-columns: 12;
    --grid-gutter: var(--space-s);
    --grid-margin: var(--space-s);

    /* Movimiento */
    --duration-fast: 160ms;
    --duration-base: 260ms;
    --duration-slow: 420ms;
    --duration-reveal: 680ms;
    --ease-out: cubic-bezier(0.22, 1, 0.36, 1);
  }
}
```

- **Añadidos míos:** 16,5, 21 y 34 px no están en tu Figma. Hacen falta para los casos y para que los párrafos largos no se lean a 13 px.
- **Contraste:** `#767a80` sobre el fondo da 4,53:1, justo por encima del mínimo de 4,5:1. No debe oscurecerse más.
- **Fuente:** recortada a Expanded, pesos 200 a 400 y latín, pesa 36 KB en lugar de 100 KB. La licencia de [Mona Sans](https://github.com/github/mona-sans) reserva el nombre «Mona», así que la versión recortada necesita otro; propongo «LQ Sans».
- **Alineación:** tu Figma recorta el texto a la altura de mayúscula. En CSS es `text-box: trim-both cap alphabetic`, que Firefox ya admite en la versión 162. En versiones sin soporte habrá unos píxeles más de aire.

### Componentes

| Componente | Qué hace |
| --- | --- |
| `SideIndex` | Nombre, índice con marcador de sección activa y selector de idioma |
| `MobileMenu` | El mismo índice en un `popover` nativo |
| `DisplayText` | Titular con degradado, en tamaño display o giant |
| `SectionLabel` | Etiqueta `// works` |
| `MetaList` | Pares clave y valor en un `<dl>`: Status, Role, Date, contacto |
| `ProjectRow` | Datos, título, imagen y enlace al caso |
| `Figure` | Imagen optimizada con pie, dentro de los casos |
| `GridOverlay` y `Hotkey` | Muestra la rejilla de 12 columnas |

### Reglas de movimiento

1. Se anima solo `opacity`, `translate` y `clip-path`.
2. Cada animación explica algo: dónde estás, qué se abre o de dónde viene.
3. El titular de inicio entra una vez, línea a línea. El resto del texto no espera al scroll para poder leerse.
4. La imagen y el título del proyecto se transforman en la cabecera del caso con View Transitions.
5. Con `prefers-reduced-motion` no hay desplazamientos y el contenido aparece en su estado final.

## Arquitectura

Hay tres tipos de página pública: la home, el caso de estudio y el 404. Home y caso existen en los dos idiomas con el mismo código.

| Página | Inglés | Español |
| --- | --- | --- |
| Home | `/` | `/es/` |
| Caso | `/work/[slug]/` | `/es/work/[slug]/` |
| Guía de estilo, sin indexar | `/styleguide/` | No hace falta |

```text
src/
  assets/            imágenes y fuente
  components/        un .astro por componente, con su CSS
  content/work/      taskflow/en.mdx, taskflow/es.mdx
  content.config.ts  esquema de los casos
  i18n/              en.ts, es.ts y utilidades de rutas
  layouts/           Base.astro, CaseStudy.astro
  pages/             index, work/[slug], es/…, styleguide, 404
  scripts/           active-section.ts, grid-overlay.ts
  styles/            tokens.css, reset.css, base.css, layout.css
docs/PLAN.md
AGENTS.md
netlify.toml
```

**Esquema de un caso:** título, resumen, rol, fecha, orden, imagen de portada con texto alternativo, etiquetas, borrador y confidencial. Un caso confidencial aparece en la home sin enlace ni imagen real. Si el repositorio es público, su contenido real tampoco se sube.

**Estructura propuesta de un caso**, pensada para quien contrata y lee deprisa:

1. Cabecera: título, rol, fecha, equipo e imagen.
2. Resumen: el problema, tu decisión y el resultado, en tres frases.
3. Contexto y restricciones.
4. Dos o tres decisiones clave, con lo que descartaste y por qué.
5. Resultado y aprendizaje.
6. Siguiente proyecto.

El índice lateral se mantiene y pasa a mostrar las secciones del caso.

## Skills y configuración de OpenCode

La skill que buscabas es [Modern Web Guidance](https://developer.chrome.com/docs/modern-web-guidance/get-started). La mantienen los equipos de Chrome, Edge, Firefox y MDN, y da al agente guías actuales de HTML y CSS con el soporte de cada navegador.

```shell
npx skills add GoogleChrome/modern-web-guidance --skill modern-web-guidance -a opencode
```

He probado la instalación en una carpeta vacía. La deja en `.agents/skills`, una de las rutas que [OpenCode lee](https://opencode.ai/docs/skills). Tiene guías directas para este proyecto: `css`, `typography`, `motion`, `scrollspy` y `cross-document-transitions`.

| Pieza | Para qué | Cuándo |
| --- | --- | --- |
| Modern Web Guidance | HTML y CSS actuales | Fase 1 |
| `AGENTS.md` | Tus reglas de tokens, componentes, movimiento y código | Fase 1; ya está redactado |
| [MCP de Astro](https://docs.astro.build/en/guides/build-with-ai/) | Documentación de Astro al día | Fase 1 |
| MCP de Figma | Leer el diseño desde OpenCode | Opcional |
| `transitions-dev` | Recetas de transiciones, solo como referencia. Su licencia impide subirla al repositorio | Fase 5; ya instalada |
| `fix-layout-shift`, de Emil Kowalski | Encontrar y corregir saltos de diseño | Fase 3; ya instalada |
| `improve-animations`, de Emil Kowalski | Revisar el movimiento y que se pueda interrumpir | Instalar en la fase 5 |
| `web-design-guidelines`, de Vercel | Revisión final de interfaz | Instalar en la fase 6 |

El MCP de Astro se añade en `opencode.json`. Esta es la forma de [OpenCode 2](https://opencode.ai/docs/mcp-servers.md). La [página de Astro](https://docs.astro.build/en/guides/build-with-ai/) muestra la anterior, con el servidor directamente dentro de `mcp`:

```json
{
  "$schema": "https://opencode.ai/config.json",
  "mcp": {
    "servers": {
      "astro-docs": {
        "type": "remote",
        "url": "https://mcp.docs.astro.build/mcp"
      }
    }
  }
}
```

- **Figma en OpenCode:** la conexión remota [falla en la versión 1.19](https://github.com/anomalyco/opencode/issues/65863) sin un ajuste manual, y no he encontrado confirmación de que funcione en la 2. Por eso este plan ya incluye las medidas; para el resto bastan capturas exportadas.
- **frontend-design:** ya no la recomiendo. Sirve para proponer una estética y la tuya ya está definida.

## Fases

Cada fase es una sesión nueva de OpenCode, una rama corta y una vista previa de Netlify. No se empieza la siguiente hasta cumplir el cierre. Antes de cada encargo, pide primero el plan de cambios y revísalo.

### 1. Andamiaje

> Lee AGENTS.md y docs/PLAN.md. Etiqueta la versión Vue como `vue-final`. En la rama `astro`, sustituye el proyecto por Astro 7 estático con TypeScript 6 estricto, MDX, sitemap e i18n (en por defecto, es). Añade Stylelint, `astro check`, Playwright con axe y netlify.toml. Sin diseño todavía: una página vacía por idioma.

**Cierre:** la vista previa carga `/` y `/es/`, y la web actual sigue intacta.

**Estado, 1 de enero de 2027:** fase cerrada.

- [x] `astro check`, Stylelint, el build y Playwright con axe pasan en los dos idiomas.
- [x] La web en Vue sigue publicada. En `main` solo ha cambiado `.nvmrc`.
- [x] Subir `astro` y la etiqueta `vue-final` a GitHub.
- [x] Abrir el PR en borrador ([#3](https://github.com/luisquispetello/vue-portfolio/pull/3)) y comprobar `/` y `/es/` en la vista previa de Netlify.

**Decisiones tomadas o cambiadas en esta fase:**

- **TypeScript 6, no 7:** `@astrojs/check` solo admite la 5 o la 6.
- **Dominio:** `https://luis.run`, configurado en `site`.
- **Vista previa:** con un PR en borrador hacia `main`, sin fusionarlo. Netlify no pone `noindex` al último despliegue de cada rama.
- **Rama:** la fase 1 se ha hecho directamente en `astro`, sin rama corta.
- **Build:** `npm run build` ejecuta antes `astro check`, así que un error de tipos detiene el despliegue.
- **Rutas:** siempre con barra final (`trailingSlash: "always"`).
- **Stylelint:** ya impide `!important`, los selectores por id y más de un nivel de nesting. La regla contra valores sueltos se añade en la fase 2, con los tokens.
- **Fuente:** se conserva solo `MonaSansVF[wdth,wght,opsz].woff2`, para recortarla en la fase 2. El resto de fuentes e imágenes está en `vue-final`.
- **Entorno local:** WSL con Ubuntu 24.04, porque Playwright 1.66 no admite la 20.04.
- **Node:** `astro` mantiene la 24. `main` fija la 22.24.0 para la web en Vue.

### 2. Tokens, tipografía y guía de estilo

> Implementa la sección «Sistema de diseño» de docs/PLAN.md: capas, tokens, reset, base y la rejilla. Recorta la fuente según el plan e intégrala con la Fonts API de Astro. Crea `/styleguide/` con colores, escala, espacios, rejilla y los componentes DisplayText, SectionLabel, MetaList y Hotkey.

**Cierre:** apruebas la guía de estilo comparándola con el Figma. Ningún componente contiene valores sueltos de color, tamaño o duración.

**Estado, 1 de enero de 2027:** fase cerrada, con la guía de estilo aprobada.

**Decisiones tomadas o cambiadas en esta fase:**

- **Fuente:** `LQSans.woff2` pesa 29 KB. Se genera con `scripts/subset-font.py`. El eje óptico está fijado en 20, el de la «Mona Sans Expanded» que usa el Figma; con otro valor cambian los anchos.
- **Degradado:** 95° desde el 33 %, medido en el Figma. El del plan era 105° desde el inicio.
- **Ruido:** medido en el Figma, cubre el 1,15 % de los píxeles y los aclara un 3 %. Es una imagen de 1 KB.
- **`MetaList`:** tres variantes, `inline`, `stacked` y `split`. Las filas con enlace miden 24 px.
- **`Hotkey`:** solo visual y de 24 px de alto. El botón y el atajo llegan en la fase 5.
- **Valores sueltos:** Stylelint los rechaza fuera de `tokens.css`.
- **Pruebas:** la guía de estilo comprueba contraste, posición de la rejilla, desbordes y saltos al cargar la fuente.

### 3. Home estática

> Construye la home con los componentes de la guía de estilo, móvil primero, siguiendo la tabla de rejilla. HTML semántico y sin animaciones. Usa contenido de prueba en los dos idiomas.

**Cierre:** a 1440 px coincide con el Figma. Funciona a 360, 768 y 1920 px, con teclado y con zoom al 200 %.

**Estado, 1 de enero de 2027:** fase cerrada, con la home aprobada. Queda pendiente iterar el diseño del menú móvil.

**Decisiones tomadas o cambiadas en esta fase:**

- **Imágenes:** recuadros grises del tamaño final hasta confirmar las licencias del cristal y del retrato.
- **Textos:** los del Figma, traducidos. «Sobre mí» es provisional y el estado laboral no aparece.
- **`IndexNav`:** componente añadido; `SideIndex` y `MobileMenu` comparten el mismo índice.
- **«Ver proyecto»:** es texto, no enlace, hasta que existan los casos de la fase 4.
- **`Hotkey`:** no aparece en la home hasta que el atajo funcione, en la fase 5.
- **Idiomas:** el selector va abajo a la izquierda en escritorio y dentro del menú en móvil. El Figma no lo define.

### 4. Contenido y casos de estudio

> Crea la colección `work` con el esquema de docs/PLAN.md y la plantilla de caso. Conecta ProjectRow con la colección. Añade `hreflang`, metadatos e imagen para compartir en cada página. Haz que el build falle si falta una traducción o un campo.

**Cierre:** hay un caso real completo en los dos idiomas.

**Estado, 1 de enero de 2027:** código terminado, con dos casos reales en los dos idiomas: Sartorial Class y Confejas. Falta que apruebes los casos y sus textos.

**Decisiones tomadas o cambiadas en esta fase:**

- **Contenido:** textos e imágenes de la web en Vue, con el inglés corregido y traducido al español.
- **Fecha:** obligatoria en el esquema, pero admite `null` a propósito. Faltan las dos.
- **Etiquetas:** fuera del esquema, porque ninguna página las usa.
- **Confidencial:** un caso confidencial sale en la home sin enlace ni imagen, y no genera página.
- **Vídeos de Loom:** como enlace, sin incrustar, para no cargar código ni rastreo de terceros.
- **Imágenes:** AVIF con WebP de reserva.
- **«Sobre mí»:** adaptado de la biografía de la web en Vue. El retrato es la foto del taller de sastrería.
- **Traducciones:** `src/utils/work.ts` detiene el build si a un caso le falta un idioma.

### 5. Movimiento y detalles

> Consulta las guías motion, scrollspy y cross-document-transitions. Añade, en este orden y en commits separados: marcador del índice, hover y foco, entrada del titular, transición de la home al caso, movimiento leve del cristal y rejilla con Shift+G. Cada mejora debe degradar bien donde no haya soporte.

**Cierre:** todo se entiende con el movimiento reducido. La rejilla también se abre con un botón y el atajo se puede desactivar, como pide el criterio 2.1.4 de WCAG. En Firefox, el paso de la home al caso será un cambio de página normal.

### 6. Calidad y lanzamiento

> Audita rendimiento, accesibilidad y SEO en las vistas previas. Corrige lo que no cumpla los límites. Prepara redirecciones 301 desde las URL antiguas que se te indiquen.

| Medida | Límite en móvil |
| --- | --- |
| Lighthouse, todas las categorías | 95 o más |
| LCP | Menos de 2 s |
| CLS | Menos de 0,05 |
| JavaScript comprimido | Menos de 10 KB |
| Errores de axe | 0 |

**Cierre:** se une la rama `astro` a la principal y Netlify publica en tu dominio. Si algo falla, se vuelve a publicar el despliegue anterior.

**Después del lanzamiento:** crear las variables y componentes en Figma con los nombres del código, y contar este sistema como un caso más. Es una buena prueba de tu perfil de design systems.

## Lo que tienes que decidir o preparar

- [x] Inglés en `/` y español en `/es/`. Confirmado el 29 de diciembre de 2026.
- [x] Home en móvil: se resuelve directamente en código, en la fase 3.
- [x] Página de un caso: se resuelve directamente en código, en la fase 4.
- [ ] Rediseñar el menú móvil; el actual funciona, pero no convence. Antes de la fase 5.
- [x] Elegir dos o tres proyectos reales: Sartorial Class y Confejas, ya públicos en la web en Vue.
- [ ] Indicar el año de cada proyecto.
- [ ] Elegir la imagen del cristal o un sustituto con licencia. Antes de la fase 6.
- [ ] Revisar la biografía y decidir si se menciona el estado laboral. Antes de la fase 6.
- [ ] Confirmar que Shift+G muestra la rejilla; lo deduzco del Figma. Antes de la fase 5.
- [x] Pasar el WSL a Ubuntu 24.04 para poder ejecutar Playwright. Antes de la fase 2.
- [ ] Listar las URL de la web actual que quieras conservar. La web en Vue tiene `/sartorial-class`, `/confejas` y `/projects`, que redirige a `/`. Antes de la fase 6.
- [ ] Decidir si se mantiene Google Analytics. La web en Vue lo usa y la nueva no lo incluye. Antes de la fase 6.
