# Propuesta para la landing de Imperium OS

Diseño para presentar la extensión de Chrome como un producto profesional y explicar su oferta FREE y PRO.

|                |                                                                                                  |
| -------------- | ------------------------------------------------------------------------------------------------ |
| **Estado**     | Aprobada para especificación, pendiente de revisión antes de planificar la implementación       |
| **Responsable**| Dueño del producto                                                                            |
| **Alcance**    | Página principal de Imperium Web, presentación del producto, precios y enlaces de navegación    |
| **Audiencia**  | Visitantes que evalúan instalar o comprar Imperium OS                                           |
| **Relacionado**| `README.md`, `index.html`, `style.css`, `site.js`, `privacy.html`, `docs.html`                  |

---

## 1. Resumen

La página principal debe convertirse en una landing en español, rápida y adaptable, que explique Imperium OS y guíe al visitante hacia la Chrome Web Store o la oferta PRO. El diseño mantiene la paleta cian y naranja, con un fondo oscuro y movimiento ambiental sutil.

La implementación conservará HTML, CSS y JavaScript sin dependencias de compilación. La página Desktop seguirá archivada en el repositorio, pero no aparecerá en la navegación principal. El checkout permanecerá en estado informativo hasta que exista una URL de pago real.

## 2. Contexto verificado

| Hecho | Fuente |
| --- | --- |
| El sitio se publica desde el repositorio `Imperium-OS` en GitHub Pages. | `README.md`, enlace de sitio en vivo; configuración actual del repositorio |
| La web usa archivos estáticos HTML, CSS y JavaScript, sin un proceso de build para la landing. | `index.html`, `style.css`, `site.js` |
| El código de la extensión no está en este repositorio público. | `README.md`, sección “Repository layout” |
| La extensión mantiene traducciones para 20 idiomas. | `Imperium Ext/i18n.js`, tabla `IMP_LANGS` |
| La extensión define FREE como 3 Apóstoles, 10 sitios de Black List durante 1 día y sello de YouTube de 1 día. | `Imperium Ext/engine/entitlement.js`, líneas 22-36 |
| PRO amplía a 10 Apóstoles, Black List ilimitada hasta 30 días y sello de YouTube hasta 30 días. | `Imperium Ext/engine/entitlement.js`, líneas 30-36 |
| El filtro antidopamina, su candado, el límite de pestañas, importar backup, claves API propias y scripts de protección contra desinstalación pertenecen a PRO. | `Imperium Ext/engine/entitlement.js`, líneas 39-47 |
| La URL de checkout aún no está configurada en `site.js`. | `Imperium Web/site.js`, línea 8 |
| El dueño confirmó pago único, licencia de por vida, actualizaciones incluidas y reembolso total de 7 días. | Decisiones de producto confirmadas en esta conversación |

Los límites anteriores se deben contrastar de nuevo con `engine/entitlement.js` al implementar. Las cifras de uso, reseñas, ventas y rendimiento no se publicarán si no cuentan con una fuente verificable.

## 3. Objetivos y límites

### Objetivos

- Comunicar en pocos segundos qué problema resuelve la extensión y para quién.
- Hacer visibles dos acciones distintas: instalar FREE y conocer o comprar PRO.
- Mostrar funciones y límites con descripciones precisas, sin presentar una función de pago como gratuita.
- Dar a la página una identidad premium usando cian y naranja con moderación.
- Mantener una experiencia coherente en móvil, escritorio, teclado y movimiento reducido.
- Conservar la página Desktop y sus recursos fuera de la navegación principal.

### No objetivos

- Cambiar los entitlements, el popup o el service worker de la extensión.
- Crear una cuenta, backend, sistema de pagos o activador de claves en la web.
- Afirmar que el candado impide toda desinstalación en cualquier configuración de Chrome.
- Publicar estadísticas, comparativas con competidores o testimonios no verificados.
- Eliminar los recursos y contenidos Desktop que el dueño pidió conservar.
- Migrar la web a Astro, React, Next.js u otro stack con compilación.

## 4. Propuesta visual y recorrido

### 4.1 Dirección visual

> **Why & What - identidad cyberpunk premium**
>
> **What:** usar una base oscura con acentos cian y naranja, tipografía editorial legible, capas de luz ambiental y movimiento sutil.
>
> **Why:** conserva la identidad que el dueño eligió y permite que la interfaz de la extensión sea la protagonista. El movimiento decorativo no debe competir con la lectura ni hacer que la web parezca un panel de videojuego.
>
> **Alternatives considered:** una estética SaaS neutra facilita una apariencia corporativa, pero pierde la identidad elegida. Una experiencia espacial con parallax intenso puede impresionar, pero añade distracción y riesgo de rendimiento.
>
> **Fallback:** si los efectos perjudican legibilidad, rendimiento o accesibilidad, se reducen a fondos estáticos y transiciones breves.

El fondo combina gradientes ambientales cian y naranja, una retícula estática de bajo contraste y pocas partículas. Para que el sitio no se sienta pesado:

- Los gradientes se dibujan con `radial-gradient` y `linear-gradient` nativos, sin `filter: blur()` sobre elementos grandes.
- Solo se animan `transform` y `opacity` de una o dos capas de luz, nunca `background-position`, `filter` ni `box-shadow`.
- No se usa `backdrop-filter` en tarjetas, botones ni ventanas; el fondo de la navegación es un color casi sólido.
- No hay tilt 3D con el puntero, contadores con `requestAnimationFrame` ni animaciones continuas dentro del contenido.
- Las microinteracciones se limitan a hover, foco y transiciones breves de color, borde y desplazamiento.
- En móvil y con `prefers-reduced-motion`, las capas de luz quedan estáticas.

> **Why & What - conservar el sitio estático**
>
> **What:** mantener la implementación en HTML, CSS y JavaScript, publicada desde GitHub Pages sin proceso de build.
>
> **Why:** el sitio ya usa esa estructura y el dueño quiere trabajar directamente sobre sus archivos para reducir el riesgo de perder contenido. Este enfoque no añade backend ni automatiza checkout.
>
> **Alternatives considered:** migrar a Astro facilita contenido y traducciones a escala, pero introduce un proceso de build y una migración que no son necesarios para esta primera renovación.
>
> **Fallback:** si el contenido estático resulta difícil de mantener, se puede proponer una migración por separado, conservando el sitio publicado hasta validar el reemplazo.

### 4.2 Orden de la página principal

1. **Navegación:** marca, anclas a funciones, funcionamiento y PRO, enlaces a documentación y privacidad, selector de idioma español e inglés, y botón de instalación.
2. **Hero:** una promesa clara, un párrafo breve, botones “Añadir a Chrome gratis” y “Ver PRO”, y una composición visual de la extensión basada en capturas o un mockup que no invente controles.
3. **Prueba de producto:** capturas auténticas y microinteracciones para recorrer White List, Apóstoles, Black List y Ajustes. El mockup se identifica como demostración visual.
4. **Funciones:** grupos cortos con icono, explicación, disponibilidad FREE o PRO y límites aplicables.
5. **Diferenciador:** explicar el control y el compromiso temporal con lenguaje preciso. No afirmar que la extensión es imposible de quitar.
6. **Cómo funciona:** instalar, configurar reglas y activar el modo de enfoque.
7. **Planes:** comparación FREE y PRO con precio único, duración, actualizaciones y reembolso.
8. **Activación y FAQ:** pasos para introducir una clave y respuestas sobre reinstalación, privacidad, pagos y devolución.
9. **CTA y footer:** volver a la Chrome Web Store o consultar PRO, además de enlaces a documentación y políticas.

### 4.3 Idioma

Español será el idioma inicial. El selector permitirá cambiar a inglés. Ambos idiomas deberán cubrir navegación, funciones, precios, preguntas frecuentes, modal de checkout y estados móviles. La elección del visitante no dependerá únicamente de la detección del navegador.

> **Why & What - español primero**
>
> **What:** abrir en español y ofrecer inglés mediante un selector explícito.
>
> **Why:** el dueño pidió que el primer idioma sea español y que la audiencia internacional pueda elegir inglés. La detección automática sola puede mostrar un idioma inesperado.
>
> **Alternatives considered:** abrir siempre en inglés conserva el sitio actual, pero no coincide con la audiencia inicial elegida.
>
> **Fallback:** si no se termina la traducción inglesa, se publica únicamente el selector desactivado después de que ambas traducciones estén completas.

### 4.4 Archivo Desktop

El contenido Desktop ya no forma parte del recorrido de la página principal. Antes de editarlo, se recuperará la sección desde el historial Git anterior a su retirada y se guardará en `desktop.html`, conservando enlaces y recursos existentes. La página principal no tendrá un enlace prominente a ese archivo.

## 5. Compra y precisión del producto

El precio mostrado será USD 9.99 como precio fundador, sujeto a confirmación del proveedor y del producto antes de abrir ventas. La oferta se describirá como pago único, licencia de por vida, actualizaciones incluidas y devolución total durante los primeros 7 días.

Los botones PRO usarán una única configuración central en `site.js`. Mientras `CHECKOUT_URL` esté vacío, mostrarán un modal que explica que el pago aún no está disponible y ofrecerá instalar la versión FREE. No se enlazará a una página de compra ficticia ni se solicitarán datos de pago en el sitio.

La comparación de funciones será fuente única de contenido de producto y se contrastará con `engine/entitlement.js` durante implementación. El sitio no anunciará un límite de activaciones, recuperación automática con Chrome Sync, validación de reembolsos ni tiempos de soporte como garantía hasta que el flujo real correspondiente esté probado.

## 6. Interacciones y arquitectura

La landing seguirá usando archivos estáticos:

- `index.html`: contenido, estructura semántica y metadatos de la página principal.
- `style.css`: tokens de color, composición, responsive, efectos y estados de interacción.
- `site.js`: menú móvil, idioma, demo del popup, FAQ, revelado al desplazarse, modal y botones de checkout.
- `desktop.html`: archivo separado con el contenido Desktop preservado.

No se añadirán bibliotecas externas de animación ni framework. El JavaScript se limita a idioma, menú móvil, FAQ, demo del popup y modal de checkout. Las interacciones principales funcionarán sin ratón. Si JavaScript falla, el contenido esencial y los enlaces a Chrome Web Store seguirán visibles.

## 7. Privacidad, accesibilidad y rendimiento

- No se añadirá analítica ni carga de datos del usuario como parte de esta propuesta.
- La tipografía se limita a dos familias como máximo y pocos pesos, con `display=swap`; el texto de párrafo usará una pila de sistema si la fuente descargada no está lista.
- Las imágenes decorativas se sustituyen por SVG o CSS cuando sea posible. Las capturas se convierten a WebP/AVIF, llevan `width`, `height`, `loading="lazy"` y `decoding="async"` salvo la imagen principal del primer pantallazo.
- Presupuesto orientativo: JavaScript final menor de 8 KB, CSS menor de 20 KB sin comprimir, sin imágenes mayores de 120 KB en la parte superior y sin bloqueos de render por fuentes o scripts de terceros.
- Los efectos decorativos serán `aria-hidden`; los controles tendrán nombres accesibles y estados correctos.
- Contraste suficiente, foco de teclado visible y estructura de encabezados ordenada.
- El menú móvil y el acordeón FAQ se podrán usar por teclado y lector de pantalla.
- Movimiento reducido respetado desde el primer render.
- Las imágenes grandes se optimizarán y cargarán de forma diferida, salvo la imagen principal necesaria para el primer pantallazo.
- El contenido más importante aparecerá sin esperar animaciones o APIs externas.

## 8. Criterios de aceptación

1. La página principal abre en español y permite cambiar a inglés sin recargar.
2. El recorrido principal muestra qué hace la extensión, FREE, PRO, precio, pasos de activación, FAQ y enlaces legales.
3. Los límites de FREE y PRO coinciden con `engine/entitlement.js` al momento de publicar.
4. Ningún botón PRO aparenta cobrar cuando no hay un checkout real configurado.
5. La sección Desktop y sus recursos siguen presentes en GitHub, pero no aparecen en la navegación principal.
6. La página se adapta a viewport móvil y escritorio sin desbordamiento horizontal.
7. Navegación, idioma, FAQ y modal se pueden operar con teclado.
8. Con movimiento reducido activo, no se ejecutan animaciones ambientales o de scroll no esenciales.
9. Si JavaScript está deshabilitado, título, explicación, precios, enlaces principales y políticas siguen accesibles.
10. El sitio no usa `filter: blur()` en elementos de fondo grandes, `backdrop-filter` en tarjetas o navegación, animaciones de `background-position` ni bucles de animación en JavaScript.
11. El desplazamiento y las interacciones se mantienen fluidos en un portátil modesto; no hay saltos de layout por imágenes sin dimensiones.
12. La versión local se revisa visualmente y los enlaces internos y externos se validan antes del push. No se automatizará Chrome para esta verificación.

## 9. Beneficios y costes

La landing puede explicar mejor el producto y separar claramente instalación gratuita de compra PRO. Mantener HTML/CSS/JS evita el coste de migrar y desplegar un sistema de build. La identidad cian/naranja sigue reconocible sin dominar el texto.

El coste es mantener manualmente traducciones y contenido duplicado entre idiomas. Sin checkout configurado, la web informará del estado y no podrá completar ventas. Una demo visual también requiere cuidado para no mostrar controles o funciones que no existan en la extensión. Renunciar a efectos de desenfoque y parallax reduce el espectáculo visual, pero mantiene la sensación premium mediante composición, tipografía, luz y movimiento pausado.

## 10. Preguntas abiertas

| Pregunta | Responsable | Tratamiento |
| --- | --- | --- |
| ¿Qué proveedor y URL se usarán para el checkout? | Dueño del producto | Mantener el estado informativo hasta disponer del enlace real. |
| ¿Está confirmado el precio fundador de USD 9.99 para el producto publicado? | Dueño del producto | Mostrarlo como propuesta de lanzamiento, no activar cobro hasta confirmación. |
| ¿Qué capturas actuales de la extensión se usarán? | Dueño del producto | Reutilizar únicamente imágenes que representen la versión vigente. |
| ¿La recuperación de clave con Chrome Sync está probada tras desinstalar y reinstalar? | Implementación | No prometerla públicamente hasta completar una prueba manual. |

---

Esta propuesta recoge la dirección visual y comercial aprobada. Los hechos del producto proceden de las fuentes indicadas; checkout, disponibilidad de imágenes y recuperación de licencia siguen sujetos a las verificaciones abiertas.
