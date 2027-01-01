# Portfolio de Luis

Sitio Astro 7 estático, en inglés (`/`) y español (`/es/`). El plan completo está en `docs/PLAN.md`: léelo antes de empezar una fase y no adelantes trabajo de la siguiente.

## Cómo trabajar

- Antes de escribir código, enseña un plan breve de los archivos que vas a tocar y espera el visto bueno.
- Cambios pequeños, un tema por commit.
- Si el plan y el diseño se contradicen, pregunta. No inventes textos, datos ni proyectos.
- No añadas dependencias sin explicar por qué no basta la plataforma web o Astro.
- Para HTML, CSS o JavaScript de cliente, consulta primero la skill `modern-web-guidance`.
- Si la skill no aclara la sintaxis o la compatibilidad, consulta el MCP `mdn`, no la memoria. No incluyas datos del proyecto en las búsquedas.
- Para la API de Astro, consulta el MCP `astro-docs`, no la memoria.

This project's Baseline target is Baseline 2025. Lo que quede fuera solo se usa como mejora progresiva, con `@supports` y una alternativa que funcione.

## HTML

- Elementos nativos antes que ARIA: `nav`, `main`, `section`, `article`, `dl`, `figure`, `button`, `popover`.
- Un solo `h1` por página y niveles de título sin saltos.
- `lang` correcto en cada página y en cada fragmento en otro idioma.
- Los corchetes y barras decorativos (`[Role]`, `// works`) van en CSS con texto alternativo vacío, no en el contenido.
- Astro 7 no corrige el HTML mal anidado y compacta espacios entre elementos en línea: revisa ambas cosas.

## CSS

- CSS nativo. Sin Tailwind, Sass ni CSS-in-JS.
- Orden de capas: `reset, tokens, base, layout, components, utilities`.
- Dos niveles de tokens: primitivos y semánticos. Los componentes solo leen semánticos.
- Prohibidos los valores sueltos de color, tamaño de letra, espacio, duración o curva fuera de `tokens.css`.
- El CSS de cada componente vive en su `.astro`, dentro de `@layer components`.
- Propiedades lógicas, nesting de un nivel, sin `!important` y sin selectores por id.
- Rejilla con `grid` y `subgrid`. Media queries para la página, container queries para los componentes.
- Tipografía en `rem`; `text-wrap: balance` solo en titulares.
- `text-box: trim-both cap alphabetic` es una mejora: el diseño debe aguantar sin ella.

## Movimiento

- Solo `opacity`, `translate` y `clip-path`, con los tokens de duración y curva.
- El movimiento se declara dentro de `@media (prefers-reduced-motion: no-preference)`. El estado por defecto es el final y visible.
- Ningún texto depende del scroll para poder leerse.
- Sin librerías de animación.
- La skill `transitions-dev` sirve de referencia, no para pegar tal cual: no copies `_root.css` ni sus clases `t-*`, y adapta cada receta a las reglas de arriba.

## JavaScript y TypeScript

- TypeScript estricto, sin `any`.
- Sin frameworks de interfaz ni islas. Scripts pequeños en `src/scripts`.
- Menos de 10 KB comprimidos en total por página.
- El sitio se lee y se navega sin JavaScript.

## Contenido e idiomas

- Casos en `src/content/work/<slug>/<idioma>.mdx`, validados en `content.config.ts`.
- Textos de interfaz en `src/i18n/en.ts` y `es.ts`, con las mismas claves garantizadas por tipos.
- Enlaces internos con `getRelativeLocaleUrl()`.
- Nada confidencial en el repositorio, tampoco en borradores.

## Accesibilidad

- WCAG 2.2 AA. Foco siempre visible y objetivos táctiles de 24 px como mínimo.
- El color de texto secundario está en 4,53:1. No lo oscurezcas ni lo uses sobre otro fondo.
- El atajo Shift+G tiene un botón equivalente, se puede desactivar y se ignora dentro de campos de texto.
- La sección activa del índice lleva `aria-current`.

## Antes de dar algo por terminado

1. `astro check`, Stylelint y el build pasan.
2. Playwright con axe pasa en los dos idiomas.
3. Has mirado el resultado a 360, 768 y 1440 px.
4. Cumple el cierre de la fase en `docs/PLAN.md`.
