# Auditoría de Botones e Interacciones — Plataforma SIFA/DGA

**Fecha:** 2026-07-01
**Actualización 2026-07-01 (mismo día):** Se corrigieron los 17 puntos ❌ y los de prioridad Media listados abajo. Ver sección **"Estado de las correcciones"** al final del documento.
**Alcance:** Todas las pantallas del proyecto en `/home/kali/Documentos/yuleidi/project` (React + TypeScript + Tailwind + Supabase). Recordatorio: es un demo standalone (modo `isDemo`), sin conexión real a Supabase — eso lo integra DGA después. Por eso "funciona bien" en este documento significa *responde correctamente dentro del modo demo* (toasts, cambios de estado, navegación), no que persista en una base de datos real.

> ⚠️ **Nota posterior (2026-07-01, sesiones siguientes):** este documento describe el estado de la plataforma **antes** de varios cambios grandes que ya no refleja con precisión. No se rehizo la auditoría completa, pero para que nadie se guíe por capturas/rutas desactualizadas, los cambios relevantes fueron:
> - **Modo oscuro permanente**: se eliminó el toggle claro/oscuro; `<html>` siempre tiene `class="dark"`. Cualquier mención a "modo claro" en este documento ya no aplica.
> - **Sidebar reorganizado**: "Capacitaciones", "Simulaciones" y "Simulador SIGA" (items sueltos) fueron reemplazados por una sección **"Simuladores"** con dos sub-bloques — **Áreas** (Aforo, Aforo Técnico, Despacho, Exportación, Zona Franca, Servicio al Contribuyente, cada uno abre su detalle directo) y **Simulaciones** (Simulador de Aforo Físico, Simulador SIGA, Simulador: Aplicar un Oficio — nuevo, mockup estático). "Mi Progreso" y "Historial" se agruparon justo debajo.
> - **Login/AuthPage rediseñado por completo**: ya no es el layout de dos paneles con tarjeta blanca descrito antes — ahora es un landing de dos estados (pantalla de marca → botón "Colaboradores" → formulario). La opción "Contribuyente" se eliminó del login (el Portal del Contribuyente sigue existiendo en el código pero sin punto de entrada visible).
> - **Aleatorización de respuestas**: Evaluaciones, Simulador de Casos y Simulador SIGA ya no tienen la respuesta correcta siempre en la misma posición.
> - **Avatar con respuestas simuladas**: si la Edge Function no está desplegada, responde con contenido local sobre aduanas (sin red, sin clave).
> - **Code-splitting**: las páginas cargan por demanda (`React.lazy`), ya no hay warning de bundle >500KB.
>
> Los hallazgos de botones específicos abajo (Certificados, Biblioteca, etc.) siguen siendo válidos salvo que mencionen algo de la lista anterior.

Leyenda de Estado: ✅ Funciona bien · ⚠️ Funciona pero con detalles · ❌ No funciona / falta implementar

---

## 1. Dashboard / Inicio

| Pantalla | Botón | Estado | Problema encontrado | Prioridad |
|---|---|---|---|---|
| Dashboard | "Iniciar Inducción" (alerta ámbar) | ✅ | Navega a Capacitaciones correctamente | — |
| Dashboard | "Iniciar Inducción General" (tarjeta Parte A) | ✅ | Navega a Capacitaciones | — |
| Dashboard | "Ver cursos por área" (tarjeta Parte B) | ✅ | Navega a Capacitaciones | — |
| Dashboard | "Ver todas" (Mis Capacitaciones) | ✅ | Navega a Capacitaciones | — |
| Dashboard | Fila de curso (tabla Mis Capacitaciones) | ✅ | Toda la fila es clicable, navega a Capacitaciones | — |
| Dashboard | "Ver historial" | ✅ | Navega a Historial | — |
| Dashboard | Accesos Rápidos (6 botones: Simulador, Expedientes, Biblioteca, Evaluaciones, Certificados, Capacitaciones) | ✅ | Los 6 navegan correctamente | — |
| Dashboard | "Ver" (mini-calendario, esquina superior) | ✅ | Navega a Calendario | — |
| Dashboard | Días del mini-calendario | ⚠️ | Tienen estilo `hover`/`cursor-pointer` pero **no tienen `onClick`** — visualmente invitan a hacer clic y no pasa nada | Baja |

## 2. Simulador SIGA (7 pasos del DUA)

Ya convertido esta sesión a preguntas de selección con bloqueo de avance (Régimen, Importador, Transporte, Mercancía, Valoración, Documentos, Envío).

| Pantalla | Botón | Estado | Problema encontrado | Prioridad |
|---|---|---|---|---|
| Simulador SIGA | Opciones de cada pregunta (14 en total) | ✅ | Feedback rojo/verde inmediato, anti-copia activa, probado en navegador hoy | — |
| Simulador SIGA | "Siguiente" / "Enviar DUA al SIGA" | ✅ | Deshabilitado hasta responder correctamente todas las preguntas del paso | — |
| Simulador SIGA | "Anterior" | ✅ | Deshabilitado en paso 1, funciona el resto | — |
| Simulador SIGA | "Mostrar ayuda" / "Ocultar ayuda" | ✅ | Alterna el panel de hints correctamente | — |
| Simulador SIGA | "Realizar nueva simulación" (pantalla final) | ✅ | Reinicia el ejercicio completo | — |
| **Simulador SIGA** | **"Volver a Simuladores"** | ❌ | El componente recibe `onBack={() => {}}` **codificado como función vacía** en `SimuladorSIGA.tsx` (línea 623) — el botón no navega a ningún lado. La breadcrumb "Simuladores" tampoco es clicable por el mismo motivo | **Alta** |

## 3. Simulador de Casos (Aforo, Aforo Técnico, Servicio al Contribuyente, Despacho, Exportación, Zonas Francas)

| Pantalla | Botón | Estado | Problema encontrado | Prioridad |
|---|---|---|---|---|
| Simulador de Casos | Selector de área (6 tarjetas) | ✅ | Filtra correctamente, toggle on/off | — |
| Simulador de Casos | "Buscar" (formulario de búsqueda) | ✅ | Filtra resultados con loading spinner | — |
| **Simulador de Casos** | **"Limpiar"** | ❌ | `onClick={() => {}}` en `Simulator.tsx` línea 647 — no limpia ningún campo del formulario | **Alta** |
| Simulador de Casos | Fila de resultado (tabla) | ✅ | Abre el expediente correspondiente | — |
| **Simulador de Casos** | **"Imprimir"** (vista de resultados, línea 423) | ❌ | Sin `onClick` | Alta |
| **Simulador de Casos** | **"Exportar"** (vista de resultados) | ❌ | Sin `onClick` | Alta |
| **Simulador de Casos** | **"Imprimir"** (header del expediente, línea 839) | ❌ | Sin `onClick` | Alta |
| Simulador de Casos | "Registrar Resultado" | ✅ | Cambia a la pestaña Resultado | — |
| Simulador de Casos | Tabs (Datos Generales, Declaración, Documentos, Verificaciones, Historial, Observaciones, Resultado) | ✅ | Cambian de pestaña correctamente | — |
| Simulador de Casos | Opciones de decisión final | ✅ | Bloqueo hasta acertar, probado hoy — no revela la respuesta correcta si falla | — |
| Simulador de Casos | "Nueva búsqueda" / breadcrumbs | ✅ | Navegación correcta entre búsqueda → resultados → expediente | — |

## 4. Evaluaciones (quizzes)

| Pantalla | Botón | Estado | Problema encontrado | Prioridad |
|---|---|---|---|---|
| Evaluaciones | "Iniciar Evaluación" (tarjeta de lista) | ✅ | Respeta el cooldown de 24h tras reprobar | — |
| Evaluaciones | Opciones de respuesta (radio) | ✅ | Bloqueo de avance hasta acertar, anti-copia, probado hoy | — |
| Evaluaciones | "Anterior" / "Siguiente" / "Enviar respuestas" | ✅ | "Siguiente" deshabilitado hasta acertar la pregunta actual | — |
| Evaluaciones | Paginador de preguntas (números 1-10) | ✅ | Solo permite saltar a preguntas ya desbloqueadas | — |
| Evaluaciones | "Volver" (resultado) | ✅ | Regresa a la lista | — |
| Evaluaciones | "Reintentar ahora" | ✅ | Solo visible si no reprobó o ya pasó el cooldown | — |

## 5. Certificados

| Pantalla | Botón | Estado | Problema encontrado | Prioridad |
|---|---|---|---|---|
| Certificados | Tarjeta de certificado → "Ver certificado" | ⚠️ | El `<button>` no tiene `onClick` propio; funciona **por burbujeo** del `onClick` del `<div>` padre. Funciona con mouse, pero es frágil (rompería con `stopPropagation` futuro) y no es ideal para accesibilidad/teclado | Media |
| Certificados | "Volver" (detalle) + breadcrumb "Certificados" | ✅ | Regresa a la lista | — |
| **Certificados** | **"Descargar PDF"** *(la de tu captura)* | ❌ | **Sin `onClick` en absoluto**, ni siquiera un placeholder. No genera PDF ni muestra ningún mensaje | **Alta** |
| **Certificados** | **"Compartir"** *(la de tu captura)* | ❌ | **Sin `onClick`**. En modo demo debería al menos copiar el link/código al portapapeles o mostrar un toast — actualmente no hace nada | **Alta** |

## 6. Expedientes

| Pantalla | Botón | Estado | Problema encontrado | Prioridad |
|---|---|---|---|---|
| Expedientes | Tarjetas de área (filtro, 6) | ✅ | Filtran y des-filtran correctamente | — |
| Expedientes | Buscador + filtro de nivel | ✅ | Filtra en tiempo real | — |
| Expedientes | Fila de expediente / botón "Ver" | ⚠️ | Igual que Certificados: el botón "Ver" funciona por burbujeo del `onClick` de la fila `<tr>`, no tiene handler propio | Media |
| Expedientes | "Volver" + breadcrumb | ✅ | Regresa al listado | — |
| Expedientes | Paginación | ✅ | Funciona | — |

## 7. Biblioteca

| Pantalla | Botón | Estado | Problema encontrado | Prioridad |
|---|---|---|---|---|
| Biblioteca | Categorías (sidebar + pills móvil) | ✅ | Filtran correctamente | — |
| Biblioteca | Buscador + botón "✕" limpiar | ✅ | Funciona | — |
| **Biblioteca** | **"Descargar" / "Ver" por documento** | ❌ | Sin `onClick` en ninguna fila — 18 documentos demo, ninguno responde al clic | **Alta** |
| Biblioteca | Paginación | ✅ | Funciona | — |

## 8. Mi Progreso (Reportes)

| Pantalla | Botón | Estado | Problema encontrado | Prioridad |
|---|---|---|---|---|
| Mi Progreso | "Exportar PDF" | ⚠️ | Sí tiene `onClick` (`handleExport`) y muestra un toast "Reporte exportado correctamente" — pero no genera ningún archivo real. Es honesto que sea así en modo demo, pero el mensaje podría sonar engañoso si un evaluador espera un PDF | Media |
| Mi Progreso | Resto de la pantalla (gráficas, tablas) | ✅ | Todo es informativo, sin botones adicionales | — |

## 9. Historial

| Pantalla | Botón | Estado | Problema encontrado | Prioridad |
|---|---|---|---|---|
| Historial | Filtros (Todo/Simulaciones/Evaluaciones/Cursos/Certificados/Logros) | ✅ | Filtran correctamente | — |
| Historial | Paginación | ✅ | Funciona | — |

Pantalla limpia, sin botones muertos.

## 10. Perfil

| Pantalla | Botón | Estado | Problema encontrado | Prioridad |
|---|---|---|---|---|
| Perfil | Tabs (Datos Personales, Seguridad, Notificaciones, Logros y Puntos) | ✅ | Cambian de pestaña | — |
| **Perfil** | **Botón de cámara (cambiar foto)** | ❌ | Sin `onClick` — el ícono de cámara sobre el avatar no hace nada | Media |
| Perfil | "Guardar cambios" (Datos Personales) | ✅ | Muestra "Guardando..." → "¡Guardado!" con feedback correcto | — |
| Perfil | Campos Área/Supervisor/Fecha de ingreso | ⚠️ | Se pueden editar pero **no se incluyen en el guardado real** (`handleSave` solo persiste nombre, cargo y teléfono) — en modo demo no se nota, pero es un hueco funcional | Baja |
| Perfil | "Actualizar contraseña" + campos | ✅ | Correctamente deshabilitados en modo demo con aviso explícito "En modo demo, los cambios de contraseña no se procesan" | — |
| Perfil | Toggle "Activar modo Administrador" | ✅ | Funciona, muestra confirmación y revela secciones de Admin en el sidebar | — |
| Perfil | Toggles de Notificaciones (5) | ⚠️ | Son checkboxes `defaultChecked` sin estado controlado ni botón de guardado propio en esa pestaña — visualmente se pueden marcar/desmarcar pero no persisten ni confirman nada | Baja |

## 11. Configuración

| Pantalla | Botón | Estado | Problema encontrado | Prioridad |
|---|---|---|---|---|
| Configuración | "Cambiar a English" / "Switch to Español" | ✅ | Cambia el idioma de toda la plataforma en tiempo real | — |
| Configuración | Toggle "Modo oscuro" | ✅ | Funciona correctamente (único lugar de la app donde se puede activar) | — |
| Configuración | Select "Formato de fecha" / "Zona horaria" | ⚠️ | Decorativos — no controlan ningún estado ni afectan la app | Baja |
| Configuración | Toggles de notificaciones (3) + 2FA | ⚠️ | Sí tienen estado (`useState`), pero nada los persiste realmente; "Guardar cambios" solo muestra un toast genérico | Baja |
| Configuración | Input "Sesión activa (días)" | ⚠️ | `defaultValue="7"`, no controlado, decorativo | Baja |
| Configuración | "Guardar cambios" | ✅ | Muestra confirmación visual ("Configuración guardada") | — |

## 12. Navegación lateral (Sidebar) y Header

| Pantalla | Botón | Estado | Problema encontrado | Prioridad |
|---|---|---|---|---|
| Sidebar | Los 19 ítems de navegación (Inicio, Noticias, Simulador SIGA, Certificados, etc.) | ✅ | Un único handler genérico (`onChange(item.key)`), probado en varias rutas hoy, todas existen en `App.tsx` | — |
| Sidebar | Colapsar/expandir sidebar | ✅ | Funciona con animación | — |
| Sidebar | Cerrar sesión (colapsado y expandido) | ✅ | Llama a `signOut` | — |
| Header | Búsqueda global (⌘K) | ✅ | Abre modal, filtra, navega y cierra al seleccionar | — |
| Header | Selector de idioma EN/ES | ✅ | Igual que en Configuración, sincronizado | — |
| **Header** | **Toggle de modo oscuro** | ❌ | **No existe en el header.** Los íconos `Sun`/`Moon` están importados en `Layout.tsx` pero nunca se usan (warning de TypeScript lo confirma). El modo oscuro solo se puede activar desde Configuración, no es descubrible desde el header | Media |
| Header | Campana de notificaciones (dropdown) | ✅ | Abre/cierra correctamente, muestra 3 notificaciones demo | — |
| **Header** | **"Ver todas las notificaciones"** (dentro del dropdown) | ❌ | Sin `onClick` — no navega a la pantalla de Notificaciones que sí existe y funciona | Alta |
| Header | Menú de usuario (avatar) → Mi Perfil / Configuración / Historial / Cerrar sesión | ✅ | Los 4 ítems navegan/funcionan correctamente | — |

## 13. Capacitaciones (Courses) — no estaba en tu lista pero es la pantalla de la que dependen Simulador SIGA y Evaluaciones

Encontré aquí el hallazgo más importante de toda la auditoría, así que lo incluyo:

| Pantalla | Botón | Estado | Problema encontrado | Prioridad |
|---|---|---|---|---|
| Capacitaciones | Tarjeta de departamento/curso | ✅ | Abre el detalle del curso | — |
| Capacitaciones | Acordeón de módulos (expandir/colapsar) | ✅ | Funciona, respeta módulos bloqueados | — |
| **Capacitaciones** | **"Ver video" / "Repetir video"** (módulo tipo teoría) | ❌ | Sin `onClick` en `ModuleActionBlock` | **Alta** |
| **Capacitaciones** | **"Iniciar simulación SIGA" / "Repetir simulación"** (módulo práctica) | ❌ | Sin `onClick` — **no navega al Simulador SIGA real que sí funciona** | **Alta** |
| **Capacitaciones** | **"Abrir visor documental" / "Revisar documentos"** (módulo documental) | ❌ | Sin `onClick` | **Alta** |
| **Capacitaciones** | **"Iniciar evaluación" / "Ver resultados"** (módulo evaluación) | ❌ | Sin `onClick` — **no navega a Evaluaciones, que sí funciona** | **Alta** |
| **Capacitaciones** | **"Ver certificado"** (al completar 100% del departamento) | ❌ | Sin `onClick` — no navega a Certificados | Alta |
| **Capacitaciones** | **Portal del Contribuyente: tarjetas de módulo + botón "Iniciar"** (6 módulos) | ❌ | Ni la tarjeta (`cursor-pointer` pero sin `onClick`) ni el botón "Iniciar" hacen nada — **todo el recorrido del Contribuyente está bloqueado**, no se puede iniciar ningún módulo | **Alta** |

---

## Resumen

### Conteo de botones ❌ (no funcionan)

**17 puntos de código distintos** con botones sin `onClick` funcional (algunos se repiten en varias tarjetas/filas, así que en pantalla se traducen en ~25+ botones que un usuario puede clickear sin que pase nada):

1. Certificados → Descargar PDF (x2: demo y real)
2. Certificados → Compartir (x2)
3. Biblioteca → Descargar/Ver por documento (18 filas)
4. Simulador SIGA → Volver a Simuladores
5. Simulador de Casos → Limpiar
6. Simulador de Casos → Imprimir (x2) + Exportar
7. Header → Ver todas las notificaciones
8. Perfil → Botón de cámara
9. Capacitaciones → Ver video / Iniciar simulación SIGA / Abrir visor documental / Iniciar evaluación (los 4 tipos de módulo)
10. Capacitaciones → Ver certificado
11. Portal del Contribuyente → 6 tarjetas de módulo + botón Iniciar

### Lo más grave, en orden de impacto

1. **Capacitaciones no conecta con Simulador SIGA ni Evaluaciones.** Esos dos módulos ya funcionan perfectamente por separado (los probamos hoy), pero el punto de entrada natural — el botón dentro del curso — está muerto. Un evaluador que siga el flujo "entro a un curso → hago clic en el módulo práctico" se topa con un botón que no hace nada.
2. **Portal del Contribuyente completamente inerte.** Es uno de los dos perfiles de usuario de toda la plataforma (Colaborador / Contribuyente) y no se puede interactuar con ningún módulo.
3. **Certificados: exactamente los botones de tu captura** (Descargar PDF, Compartir) no hacen nada — máxima visibilidad porque es una de las pantallas más "demo-able".
4. **Simulador SIGA no tiene salida** — "Volver a Simuladores" es un no-op que quedó así desde que armamos la pantalla hoy.

### Plan sugerido para 2 días

**HOY (prioridad Alta — lo que un evaluador probablemente va a tocar):**
- Conectar los 4 botones de `ModuleActionBlock` en Capacitaciones (especialmente "Iniciar simulación SIGA" → Simulador SIGA, "Iniciar evaluación" → Evaluaciones — ya existen y funcionan, solo falta el `onClick` de navegación).
- Arreglar "Volver a Simuladores" en Simulador SIGA (pasar `onNavigate` real en vez de `() => {}`).
- Certificados: "Descargar PDF" y "Compartir" — no necesitan generar un PDF real, pero sí deben dar feedback (toast tipo "Descarga simulada" o similar, coherente con que es un demo sin backend).
- Biblioteca: mismo patrón de feedback para "Descargar/Ver".
- Conectar el Portal del Contribuyente (aunque sea a una vista simple, es uno de los dos perfiles centrales de la plataforma).
- Simulador de Casos: Limpiar, Imprimir, Exportar.

**MAÑANA (prioridad Media/Baja — pulido final):**
- Agregar el toggle de modo oscuro al header (ya está la mitad del código, solo falta el botón).
- "Ver todas las notificaciones" → navegar a Notificaciones.
- Botón de cámara en Perfil (o esconderlo si no se va a implementar antes de entregar).
- Revisar textos de "Guardar cambios"/"Exportar PDF" en Configuración/Reportes para que sean honestos sobre qué se guarda en modo demo.
- Opcional/bajo impacto: días del mini-calendario en Dashboard, selects decorativos de Configuración.

No hice ningún cambio de código todavía — quedo a la espera de que decidamos juntos qué atacar primero.

---

## Estado de las correcciones (2026-07-01)

Se implementaron todos los ítems de prioridad Alta y Media. Verificado con Playwright (navegación real, sin errores de consola) y `npm run build` exitoso.

| # | Corrección | Cómo quedó |
|---|---|---|
| 1 | Capacitaciones → Simulador SIGA / Evaluaciones | Los 4 botones de `ModuleActionBlock` navegan de verdad: práctica → Simulador SIGA, evaluación → Evaluaciones (probado: clic en "Repetir simulación" abre "Simulador SIGA — Registro de DUA"). Teoría/documental muestran un toast honesto de demo. "Ver certificado" navega a Certificados. Además se corrigió un `<button>` anidado dentro de otro `<button>` en el acordeón de módulos (el botón rápido "Iniciar/Ver" de cada fila, que antes solo hacía `stopPropagation` sin ninguna acción real). |
| 2 | Portal del Contribuyente | Tarjetas y botón "Iniciar" ahora responden: marcan el módulo como "En progreso" y muestran toast. Ya no es un callejón sin salida para el perfil Contribuyente. |
| 3 | Simulador SIGA → "Volver a Simuladores" | Ahora recibe `onNavigate` real desde `App.tsx` y navega a Simuladores (antes era `onClick={() => {}}`). La breadcrumb "Simuladores" también quedó clicable. |
| 4 | Certificados → Descargar PDF / Compartir | "Descargar PDF" dispara `window.print()` (con sidebar/header/avatar ocultos vía `.no-print`, ya existía esa utilidad en `index.css`). "Compartir" usa `navigator.share()` si el navegador lo soporta, o copia el código de verificación al portapapeles — verificado con Playwright que el texto correcto llega al clipboard. |
| 5 | Biblioteca → Descargar/Ver | Ahora muestra un toast honesto por documento ("...en producción se servirá desde Supabase Storage"). |
| 6 | Simulador de Casos → Limpiar / Imprimir / Exportar | "Limpiar" resetea todos los campos de búsqueda y el área seleccionada. Ambos "Imprimir" usan `window.print()`. "Exportar" muestra toast, igual que el patrón ya usado en Reportes. |
| 7 | Header → Toggle de modo oscuro | Se agregó el botón Sol/Luna junto al selector de idioma, usando el `useDarkMode()` que ya existía (los íconos `Sun`/`Moon` estaban importados pero sin usar). |
| 8 | Header → "Ver todas las notificaciones" | Navega a la pantalla de Notificaciones y cierra el dropdown. |
| 9 | Perfil → Botón de cámara | Muestra toast "Cambio de foto no disponible en este demo" en vez de no hacer nada. |

**Componente nuevo:** `src/components/Toast.tsx` — hook `useToast()` reutilizado en Certificados, Biblioteca, Capacitaciones, Simulador de Casos y Perfil para dar feedback consistente en acciones sin backend real.

**Ronda 2 (mismo día, a solicitud de seguir puliendo):**

| # | Corrección | Cómo quedó |
|---|---|---|
| 10 | Certificados/Expedientes → "Ver certificado"/"Ver" | Ya no dependen del burbujeo del click del contenedor padre; tienen su propio `onClick` con `stopPropagation`. Más robusto y accesible por teclado. |
| 11 | Perfil → Área/Supervisor/Fecha de ingreso no se guardaban | Se agregaron las columnas `area`, `supervisor`, `join_date` a `user_profiles` (nueva migración `20260629211620_dga_04_profile_fields.sql`) y `handleSave` ahora las persiste de verdad para usuarios reales. |
| 12 | Dashboard → días del mini-calendario | Ahora navegan a la pantalla de Calendario al hacer clic. |
| — | Bonus | Se corrigió también un error de TypeScript preexistente en `Dashboard.tsx` (`created_by` no existía en el tipo `Announcement`; se corrigió a `published_by`, que sí es un campo válido). |

**Ronda 3 (mismo día, revisión final de páginas no auditadas a fondo + persistencia):**

| # | Corrección | Cómo quedó |
|---|---|---|
| 13 | Noticias (`News.tsx`) | Revisada completa — no tenía botones muertos, todo funcionaba bien desde el inicio. |
| 14 | **Calendario → días sin `onClick`** | Hallazgo nuevo: los días del calendario tenían `cursor-pointer` pero ningún handler. Ahora al hacer clic en un día se filtra el panel lateral a "Actividades del día X" con un enlace "Ver todo el mes" para volver. Verificado en navegador (día 18 → filtra correctamente a 1 actividad). |
| 15 | Configuración → selects/input decorativos | Formato de fecha, zona horaria y sesión activa ahora son controlados (`useState`) en vez de no-controlados. |
| 16 | Persistencia real de preferencias | Nuevo hook `usePersistedState` (`src/lib/usePersistedState.ts`), igual patrón que ya usan modo oscuro/idioma. Aplicado a: toggles de notificaciones y 2FA en Configuración, formato de fecha/zona horaria/sesión activa, y los 5 toggles de notificaciones en Perfil → Notificaciones. Verificado con Playwright: se cambió un toggle, se recargó la página, y el valor seguía en `false` en `localStorage`. |

**No se tocó** (no tiene ningún respaldo real posible sin backend, ni con localStorage): nada queda pendiente en esta categoría — todo lo que podía tener persistencia local ahora la tiene.

**Ronda 4 (mismo día — páginas de Administración, no incluidas en el alcance original):**

Estas pantallas solo son visibles activando "Modo Administrador" en Perfil → Seguridad (demo). No estaban en tu lista original pero forman parte de la plataforma, así que las revisé igual.

| # | Corrección | Cómo quedó |
|---|---|---|
| 17 | Admin.tsx → "Acciones Rápidas" (x2, demo y legacy) | Nuevo Curso / Nueva Simulación / Subir Documento / Emitir Certificado ahora responden con toast. Verificado en navegador. |
| 18 | Admin.tsx → Nuevo usuario, Editar usuario, Editar/Eliminar curso, Subir documento (Biblioteca admin), Nueva notificación | Todos conectados con toast honesto de demo. |
| 19 | Users.tsx → Exportar, Nuevo usuario, Editar, Permisos | Conectados con toast. |
| 20 | Roles.tsx → Editar permisos por rol | Conectado con toast. |
| 21 | Logs.tsx → Actualizar, Exportar | Conectados con toast. |
| 22 | Audit.tsx → Exportar | Conectado con toast. |
| 23 | AuthPage.tsx (login/registro) | Revisada completa — no tenía botones muertos, todo funcionaba desde el inicio. |
| — | Bonus | En `News.tsx` el ícono correcto por prioridad (urgente/importante/informativo) se calculaba pero nunca se usaba — siempre mostraba el ícono genérico de periódico. Se corrigió para mostrar el ícono correcto (⚠️ AlertTriangle / ℹ️ Info / ✓ CheckCircle según prioridad). |
| — | Limpieza | Se eliminaron **todos** los warnings de TypeScript de imports no usados en todo el proyecto (18 restantes). `npx tsc --noEmit` ahora corre sin ninguna advertencia. |

**Pendiente real, fuera de mi alcance sin tu participación:** desplegar la Edge Function del asistente IA (`supabase/functions/dga-assistant`). Necesita que corras tú `npx supabase login` (abre navegador) — te di el comando exacto arriba en la conversación. En cuanto quieras retomarlo, seguimos.
