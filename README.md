# Gestión de tu Negocio

Aplicación web para que negocios con uno o varios locales organicen los turnos de trabajo de sus empleados: quién trabaja qué día, en qué horario, y quién cubre feriados y domingos. Reemplaza la planilla o el cuaderno que se usa hoy para armar los turnos. También incluye un módulo de **Productos** para llevar el catálogo, los costos y los precios de venta del negocio, y un módulo de **Caja** para registrar ingresos y egresos de dinero por local y turno.

Es **multi-tenant**: cada empresa que la usa está completamente aislada de las demás (a nivel de base de datos, no solo de interfaz).

Si tenés una pestaña abierta en la compu y cargás algo desde el celular, no hace falta apretar F5: al volver a esa pestaña (cambiar de ventana o app y volver) se actualiza sola.

**En el celular** (pantallas de menos de 768 px) hay una barra fija abajo con cinco secciones — Inicio, Horarios, Productos, Caja y Más (ahí están Usuarios, solo para Super Administrador, y Cerrar sesión) — y la sección en la que estás parado se resalta en negrita con una marca terracota arriba. Dentro de Horarios (de un local), Productos y Caja, arriba de cada pantalla hay pestañas livianas (solo texto, con una raya abajo en la activa) para saltar directo a las demás pantallas de esa sección; el título de la pantalla se omite cuando la pestaña ya lo dice. En Productos las pestañas son Productos, Categorías, Marcas y Proveedores, y un menú ⋯ al lado de Crear producto lleva a Importar Excel, Actualizar costos, Reportes y Funcionalidades — así cada pantalla tiene un único botón fuerte y los filtros van en un botón con borde. **En la compu** se mantiene la vista de siempre: encabezado con los íconos de Usuarios/Horarios/Productos/Caja (el de la sección actual resaltado en negro y Salir a la derecha), accesos directos en Inicio y un menú con la flecha junto al título para saltar entre pantallas de una sección. **En el celular** la paleta es azul petróleo y arena (botones y acentos azul petróleo, fondos arena, y un toque terracota en la sección activa); **en la compu** sigue siendo blanco/gris/negro, sin colores de marca. En las dos, el color se reserva para dar significado puntual (ej. verde/rojo para Ingreso/Egreso en Caja, o distinguir secciones dentro de una misma pantalla).

Otros ajustes solo del celular: los botones, campos y selectores son más altos (40–44 px) para tocarlos sin errar; en los formularios de los paneles laterales el botón Guardar queda fijo abajo (arriba del teclado) sin tener que scrollear hasta el final, y la barra de abajo se esconde mientras se escribe; en el listado de Productos cada fila muestra el precio de venta, Editar/Desactivar/Borrar van en un menú ⋯ (para no tocar Borrar sin querer) y el buscador queda fijo arriba al scrollear (el listado arranca vacío, con una tarjeta "Sin filtros aplicados", hasta que se busca, se filtra o se toca "Ver todos los productos"; en la compu se ve completo siempre); y el botón Funcionalidades se reduce a un ícono "i" en la misma fila que el botón principal (Crear horario, Filtros del Resumen de Caja) para ganar lugar; y en todas las pantallas de Caja hay un botón flotante **Nuevo movimiento** que además recuerda el último local y turno usados en ese dispositivo, y el Resumen o los Movimientos que estén abiertos se actualizan solos al guardar.

Ninguna confirmación usa el popup nativo del navegador: desactivar/reactivar, borrar para siempre, anular, o un ajuste masivo de costos, todas muestran el mismo diálogo estilizado de la app. Y una lista vacía ("Todavía no hay...") siempre se ve con un ícono arriba del texto, no solo texto gris.

Producción: [gestion-turnos-nu.vercel.app](https://gestion-turnos-nu.vercel.app)


## Vista de celular y de compu

La app tiene dos vistas según el ancho de la pantalla: **celular** (menos de 768 px) y **compu** (768 px o más). En el celular está pensada para usar con una mano y cargar cosas rápido; en la compu se mantiene la vista de siempre. Los cambios de celular no tocan la compu.

| | Celular | Compu |
|---|---|---|
| **Navegación principal** | Barra fija abajo: Inicio, Horarios, Productos, Caja y Más (Usuarios, solo Super Administrador, y Cerrar sesión). La sección actual va en negrita con una marca terracota. | Encabezado arriba con íconos de Usuarios, Horarios, Productos y Caja (el actual en negro) y Salir. |
| **Moverse dentro de una sección** | Pestañas livianas arriba (solo texto, con raya abajo en la activa): Caja (Resumen, Movimientos, Etiquetas, Deudas), Productos (Productos, Categorías, Marcas, Proveedores), y cada Horario (Calendario, Configuración, Domingos, Feriados). | Flecha junto al título que abre un menú con las demás pantallas de la sección. |
| **Inicio** | Solo "Quién trabaja hoy" y "Caja de hoy". | Además, accesos directos a Horarios, Productos, Caja y Usuarios. |
| **Colores** | Azul petróleo y arena, con un toque terracota en lo activo. | Blanco, gris y negro. |
| **Ayuda** | Ícono ⓘ a la derecha del botón principal. En las pantallas principales (Horarios, Resumen de Caja, Productos) abre "Funcionalidades"; en las demás (Categorías, Marcas, Proveedores, Etiquetas, Deudas, Actualizar costos, Reportes) muestra el texto que explica esa pantalla, que se oculta del cuerpo para ahorrar lugar. | El texto explicativo queda arriba de cada pantalla y hay un botón "Funcionalidades" de ancho completo. |
| **Botones y campos** | Más altos (40–44 px) para tocarlos sin errar; filtros como botón con borde y un solo botón fuerte por pantalla. | Tamaño normal. |
| **Formularios (paneles laterales)** | Botón Guardar fijo abajo, arriba del teclado; la barra inferior se esconde mientras se escribe. | Botón al final del formulario. |
| **Productos** | El listado arranca vacío con la tarjeta "Sin filtros aplicados" (o "Ver todos los productos"); cada fila muestra el precio, con Editar, Desactivar y Borrar en un menú ⋯; buscador fijo arriba; menú ⋯ junto a Crear producto con Importar Excel, Actualizar costos y Reportes. | Listado completo, acciones en cada fila y hub con accesos a Marcas, Categorías, Proveedores, Actualizar costos, Reportes e Importar Excel. |
| **Caja** | Botón flotante "Nuevo movimiento" en todas las pantallas (recuerda el último local y turno usados); Resumen y Movimientos se actualizan solos al guardar. | Botón "Nuevo movimiento" arriba de Movimientos y botones Movimientos, Etiqueta y Deuda en el Resumen. |

## Inicio

Al loguearte, `/` muestra un dashboard con accesos directos a Horarios, Productos, Caja (y Usuarios si sos Super Administrador; solo en la compu, en el celular los reemplaza la barra de abajo), quién trabaja hoy en cada local (o si ese turno está Feriado/Cerrado/Sin asignar) y un resumen de Ingresos/Egresos de Caja del día, con link al detalle.

## Cómo se organiza

- Cada empresa (**organización**) tiene **Horarios** — un horario es un local o punto de trabajo (ej. "Magnolia II").
- Cada horario tiene sus propios **Turnos** configurables (ej. Mañana 08:30-13:30, Tarde 16:30-21:30).
- Para cada turno y día de la semana se arma una **grilla semanal tipo** (recurrente, no fechas puntuales): quién trabaja, o si ese turno está Feriado, Cerrado o Sin asignar.
- Aparte de la grilla semanal hay dos registros de **fechas reales** independientes — **Feriados** y **Domingos** — donde se anota fecha concreta + quién cubre ese día, con historial de quién hizo el último cambio y cuándo.
- Un resumen por persona muestra cuántos turnos, domingos y feriados tiene cada uno. El horario se puede descargar como imagen para compartir por WhatsApp. La leyenda de Feriado/Cerrado solo aparece si ese horario efectivamente tiene algún día marcado así.
- Desde el Calendario, Configuración, Domingos o Feriados de un local, en el celular las pestañas de arriba (Calendario, Configuración —solo administradores—, Domingos, Feriados) llevan directo a cualquiera de esas pantallas de ese mismo local (para volver a la lista de locales, se toca Horarios en la barra de abajo); en la compu es la flecha de arriba, que abre un menú con esas mismas pantallas.
- No hay registro público de usuarios: un admin crea la cuenta y genera un link de invitación que comparte manualmente (por WhatsApp), sin depender de email. Lo mismo para restablecer una contraseña olvidada.
- Botón **Funcionalidades** en la lista de Horarios con el detalle de todo lo anterior, mismo patrón que Productos y Caja.
- La configuración de un horario separa **Turnos** y **Personas asignadas** en dos tarjetas distintas para diferenciarlas de un vistazo.

## Productos

Catálogo de productos del negocio, con **Marcas**, **Categorías** y **Proveedores** como entidades propias (ABM completo: crear, editar, desactivar/reactivar y borrar en forma definitiva). En las tres, cada fila se puede desplegar para ver sus productos (cargados bajo demanda) y reasignar cualquiera a otra marca/categoría/proveedor ahí mismo, sin pasar por el formulario completo de edición.

- Un producto se vende por **Kg** o por **Unidad**. Por Kg tiene **tres pistas de precio independientes** — bolsa cerrada, bolsa abierta (venta suelta por kg) y por mayor —, cada una con su % de ganancia o un precio fijado a mano; el precio de Bolsa abierta se calcula sobre la bolsa entera (misma base que la cerrada) y el formulario muestra al lado a cuánto equivale el kg suelto. Por Unidad solo tiene precio unitario y por mayor — no aplica "bolsa abierta" a algo que no se vende suelto (ej. un sachet, un accesorio). La cantidad admite decimales por Kg (ej. 0.5) pero nunca por Unidad, donde tiene que ser un número entero.
- Un producto con varias cantidades (ej. 15 kg y 25 kg) son simplemente dos filas del catálogo con el mismo nombre y marca, no una entidad "presentación" aparte. Al escribir el nombre, se sugieren productos ya cargados con nombres parecidos, para evitar cargar el mismo dos veces con una pequeña diferencia de tipeo.
- El formulario de "Crear producto" se puede **anclar** (ícono de pin en el título) para que quede abierto después de guardar, en vez de cerrarse, así se pueden cargar varios productos seguidos sin volver a abrirlo cada vez. Crear, editar, desactivar/reactivar o borrar un producto (y lo mismo para Marcas, Categorías y Proveedores) siempre confirma con un mensaje de éxito o de error.
- El listado de productos, además de buscar por nombre, tiene los mismos filtros que Reportes (categoría, proveedor, marca, cantidad, oferta y precio, con selección múltiple), colapsados detrás de un botón "Aplicar filtros".
- Cada producto recibe un **código único** autogenerado a partir de su nombre, para identificarlo rápido en el listado y en Reportes (no aparece en los PDF).
- El costo se puede cargar directo, calcularlo a partir de una compra por varias unidades (ej. "3 bolsas por $18.000" → $6.000 c/u), o a partir de un precio de lista con % de descuento — en cualquiera de los dos casos, si venía en un paquete de varias (ej. una caja de 12), esa cantidad entra en la misma cuenta.
- No se puede cargar dos veces el mismo producto (mismo nombre y misma cantidad) en la misma organización.
- Toggle de **oferta** por producto, visible como ícono en el listado.
- **Ajuste masivo de %** de ganancia por proveedor, sin tocar los productos que tienen el precio fijado manualmente.
- **Actualizar costos**: buscá o filtrá (mismos filtros que Reportes) para encontrar los productos y tildalos a mano -- de a uno o todos los que quedaron filtrados con un solo botón, la selección se mantiene entre búsquedas -- y aplicales de una un % de aumento (solo el número, ej. 15) o baja (con el signo "-" adelante, ej. -15) sobre el costo actual, por ejemplo cuando un proveedor sube toda su lista un 15%. Las tres pistas de precio se recalculan solas con el % de ganancia que ya tenía cada una, sin tocar las fijadas manualmente.
- **Importar/actualizar por Excel**: se descarga una plantilla vacía (para crear varios productos de una) o el catálogo actual completo con un ID por fila (para editarlo y volver a subirlo) — cada fila con ID actualiza ese producto puntual sin tocar el resto, cada fila sin ID crea uno nuevo, todo por la misma planilla. Marca, categoría y proveedor se resuelven por nombre y se crean solas si no existen. Cada fila se valida por separado, así un error en una no frena a las demás.
- **Reportes**: filtra el catálogo por categoría, proveedor, marca, cantidad y oferta (con selección múltiple en cada uno, y un botón para limpiar todos los filtros) y por un rango de precio sobre la bolsa cerrada. Genera un PDF horizontal con el resultado, con cada producto numerado en la primera columna, opcionalmente agrupado por categoría/marca/proveedor (cada grupo separado con una fila en negro que nunca queda sola al pie de una hoja, y con la numeración arrancando de nuevo en cada grupo), con marca de agua del nombre del negocio y encabezado con nombre y teléfono — completo para uso interno, o reducido a nombre + cantidad + los precios que elijas mostrar para compartir con un cliente (por WhatsApp o descarga directa), con una fecha de validez opcional (a tantos días desde hoy). Todo archivo descargado (PDF, plantilla, catálogo) lleva fecha y hora en el nombre, para no confundir descargas viejas con la última.
- Para saltar entre secciones: en el celular, pestañas arriba de cada pantalla (Productos, Categorías, Marcas, Proveedores; Costos y Reportes desde el menú ⋯) y la barra de abajo abre directamente el listado de Productos; en la compu, la flecha junto al título abre un menú para saltar directo a cualquier otra sección o al inicio.
- Botón **Funcionalidades** en la pantalla principal con el detalle de todo lo anterior.
- Solo Administrador y Super Administrador gestionan y ven costos; el catálogo de solo consulta para Empleado todavía está pendiente.
- El formulario de "Crear/Editar producto" separa Costo y Precios de venta con un título de sección, para no sentirse una lista interminable de campos.

## Caja

Registro de ingresos y egresos de dinero de cada local, pensado para cargarse rápido desde el celular al cerrar un turno. Reutiliza los **Horarios** (locales) y **Turnos** de la sección anterior — Caja no tiene su propia noción de local ni turno.

- **Dashboard** (`/caja`): botón "Funcionalidades" con el detalle de todo lo de esta sección (igual que en Productos), un **Balance** grande arriba (el número que más importa de un vistazo) y, debajo, Ingresos/Egresos/Promedio diario más chicos como dato de apoyo, un gráfico de líneas con los ingresos por día (el eje X muestra hasta 5 fechas espaciadas parejo dentro del período, siempre incluyendo la primera y la última, para que no se amontonen ni se superpongan en el celular), y tres tarjetas colapsables (contraídas por defecto): "Venta por semana" (divide el mes en cuestión en 4 semanas fijas — 1-7, 8-14, 15-21 y 22-fin de mes — con una subtarjeta por semana mostrando Ingresos, Egresos y Promedio diario de esa semana (sobre los días con ventas); solo aparece cuando el período es "Este mes" o "Mes anterior", tomando el mes correspondiente en cada caso), "Mejor y peor día" e "Ingresos por turno". Todo filtrable por período (Hoy, Ayer, Últimos 7/30 días, Este mes — el que muestra por defecto —, Mes anterior, **Elegir mes** —cualquier mes de los últimos años, ej. Enero 2026, sin escribir fechas— o un rango a elección), local, turno y tipo, colapsado detrás de un botón "Filtros" con su "Limpiar filtros", como en Productos. Mientras carga, muestra un esqueleto gris con la forma de lo que va a aparecer en vez de un simple "Cargando...".
- **Comparar meses** (`/caja/comparar`, solo Administrador/Super Administrador, desde el botón del Resumen): se eligen de 2 a 4 meses y se ven lado a lado el total de ingresos, egresos y balance, el promedio diario, los ingresos y el promedio de cada una de las 4 semanas, y el día de mayor y menor ingreso, con el % de diferencia contra el mes anterior de la lista. Los promedios se dividen por los días que tuvieron ventas (igual que "Venta por semana" del Resumen). El mes en curso se marca como tal (hoy no cuenta como día más bajo) y hay una opción para comparar los mismos días de cada mes. En la compu es una tabla con un mes por columna; en el celular, una tarjeta por dato.
- **Movimientos** (`/caja/movimientos`, por defecto muestra el mes en curso): listado filtrable por fecha, local, turno, tipo y etiqueta, con un botón "+ Nuevo movimiento" arriba de los filtros que abre el alta en un panel lateral (se puede **anclar** para cargar varios seguidos, igual que "Crear producto" en Productos): Tipo (Ingreso ↑ / Egreso ↓) → Etiqueta (filtrada según el tipo elegido; se puede crear una nueva sin salir del formulario) → Importe → Fecha → Local → Turno (o "Sin turno") → Observación opcional. El campo Importe admite sumar varias ventas con `+` o restar con `-` (ej. `5000+3000+1500`), mostrando el total calculado en vivo. Cada fila muestra Tipo, Etiqueta e Importe, y se puede desplegar para ver fecha, local, turno, usuario y observación; los botones de Editar/Anular quedan separados del de "ver más" para no tocar el equivocado desde el celular. Un Administrador o Super Administrador puede editar cualquier campo de un movimiento (por si se cargó mal) o anularlo con un motivo opcional — un movimiento anulado no se borra, queda visible en el historial marcado como "Anulado" y deja de contar en los totales.
- **Etiquetas** (`/caja/etiquetas`, solo Administrador/Super Administrador): ABM para clasificar los movimientos (ej. "Venta del Día", "Pago del Mes", "Compra Mercadería"). Una etiqueta ya usada en algún movimiento no se puede borrar ni cambiar de tipo (Ingreso/Egreso) — se desactiva en su lugar, y sigue apareciendo en el historial.
- **Deudas** (`/caja/deudas`, solo Administrador/Super Administrador): plata que le prestaron al negocio (ej. para pagar el alquiler) — no es una venta ni un gasto real, así que se registra separada y nunca cuenta en los totales ni en el gráfico de Caja. Cada deuda tiene fecha, a quién se le debe (texto libre, no hace falta que sea un Proveedor registrado), importe y observación opcional, con estado **Pendiente → Pagada o Anulada** (con motivo opcional). Solo se puede editar mientras está Pendiente; una vez pagada o anulada queda fija como historial.
- Un Empleado ve y carga movimientos solo de los locales donde está asignado (igual criterio que en Horarios); editar y anular movimientos, y toda la sección de Deudas, es exclusivo de Administrador/Super Administrador.
- Todos los importes se muestran en formato argentino (`$ 185.000`) pero se guardan como número puro, sin signos.

## Roles

| Rol | Alcance | Qué puede hacer |
|---|---|---|
| **Administrador de Plataforma** | Global, no pertenece a ninguna organización | Da de alta organizaciones nuevas junto con su primer Super Administrador; activa/desactiva organizaciones. Sin acceso operativo a los turnos de ninguna empresa. |
| **Super Administrador** | Una organización | Todo lo que puede un Administrador, más: crear otros Administradores, y es el único que puede asignar ese rol. |
| **Administrador** | Una organización | Gestiona horarios, turnos, asignaciones, feriados, domingos y usuarios (crear, editar, activar/desactivar, invitar, restablecer contraseña, borrar en forma definitiva una vez desactivado). No puede crear organizaciones ni Super Administradores. |
| **Empleado** | Una organización | Solo lectura: ve sus horarios, la grilla semanal, feriados y domingos correspondientes, y puede descargar el horario. |

## Stack

- **Next.js** (App Router) + TypeScript, Tailwind CSS v4, shadcn/ui (sobre Base UI)
- **Supabase**: Postgres + Auth + Row Level Security como única capa de datos y de aislamiento entre organizaciones
- **jsPDF** para generar los PDF de Reportes en el navegador, sin backend
- **exceljs** para la plantilla e importación de productos por Excel (server-side)
- **recharts** para el gráfico de ingresos por día en el Dashboard de Caja
- Deploy en **Vercel**, auto-deploy sobre `main`

La seguridad no depende del frontend: todo el aislamiento entre organizaciones y los permisos por rol están reforzados con RLS y funciones de base de datos, no solo con lo que muestra la interfaz.

## Desarrollo local

```bash
npm install
npm run dev
```

Necesita un archivo `.env.local` con las credenciales del proyecto de Supabase (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`).

Las migraciones de base de datos están en `supabase/migrations/`, en orden — se corren manualmente en el SQL Editor de Supabase.

### Scripts

```bash
npm run dev              # servidor de desarrollo
npm run build             # build de producción
npm run test               # tests (Vitest)
npm run lint                # ESLint
npm run bootstrap           # crea la primera organización + su Super Administrador
npm run bootstrap:platform  # crea un Administrador de Plataforma
```

`bootstrap` y `bootstrap:platform` son para desarrollo/recuperación técnica: el alta normal de una organización nueva se hace desde `/platform` una vez que existe al menos un Administrador de Plataforma.
