# Espacio Totem · Calendario de disponibilidad

Calendario público y de solo lectura para **Espacio Totem**. Muestra los turnos
**libres**, **ocupados** (con el perfil del emprendedor) y **en mantenimiento**.
Los visitantes reservan por WhatsApp y el administrador edita todo desde un
panel de Decap CMS, sin tocar código.

Sitio 100 % estático: **sin backend, sin base de datos, sin funciones serverless**.
La única fuente de verdad es `content/slots.json`.

---

## Stack

| Pieza | Versión / elección |
| --- | --- |
| Build | Vite 6 + React 19 + TypeScript 5.8 (strict) |
| Estilos | Tailwind CSS 3.4 |
| Calendario | FullCalendar 6 (plugins gratuitos `dayGrid`, `timeGrid`, `list`) |
| Administración | Decap CMS 3 (cargado desde CDN en `/admin`) |
| Datos | `content/slots.json` (importado en build) |
| Deploy | Netlify (sitio estático) |

### ¿Por qué FullCalendar?

Los plugins que usamos (`@fullcalendar/daygrid`, `@fullcalendar/timegrid` y
`@fullcalendar/list`) son gratuitos y cubren las tres vistas que necesita el
proyecto: mes, semana y agenda (lista) para mobile/tablet. El evento se puede
renderizar con contenido React propio (`eventContent`) y, al tener `url`, todo
el bloque se vuelve un link real. No hace falta la versión Premium.

### ¿Por qué `content/slots.json` y no `public/data/slots.json`?

El JSON se **importa en build** (`import slotsFile from '../../content/slots.json'`),
no se pide por `fetch` en runtime. Ventajas:

- una sola fuente de verdad, escrita por Decap directamente en el repo;
- TypeScript conoce el JSON y validamos los datos al cargar;
- no hay pantalla de "cargando" ni datos desactualizados en el cliente.

El archivo puede vivir en cualquier ruta del repo que Decap pueda escribir.
Elegimos `content/` porque es una convención clara para contenido editable.
Con Git Gateway, Decap commitea ese archivo y Netlify vuelve a construir el sitio.

---

## Puesta en marcha

Requisitos: **Node.js 20 o superior** y npm.

```bash
npm install
npm run dev
```

Abrí <http://localhost:5173>.

| Script | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo con HMR. |
| `npm run build` | Chequeo de tipos (`tsc --noEmit`) + build estático en `dist/`. |
| `npm run preview` | Sirve el build de `dist/` localmente. |
| `npm run typecheck` | Solo chequeo de TypeScript. |

---

## Estructura del proyecto

```text
.
├─ content/
│  └─ slots.json              # ÚNICA fuente de verdad (la edita Decap)
├─ public/
│  ├─ admin/
│  │  ├─ index.html           # entry de Decap CMS
│  │  └─ config.yml           # configuración del panel (colección "Agenda")
│  ├─ uploads/                # imágenes subidas desde el panel
│  └─ favicon.svg
├─ src/
│  ├─ components/
│  │  ├─ CalendarView.tsx     # FullCalendar + navegación + cambio de vista
│  │  ├─ Legend.tsx           # leyenda de colores
│  │  ├─ SlotBlock.tsx        # bloque de un turno (libre/ocupado/mantenimiento)
│  │  └─ icons.tsx            # íconos SVG inline
│  ├─ hooks/
│  │  └─ useMediaQuery.ts     # breakpoint para pasar a vista agenda
│  ├─ utils/
│  │  ├─ date.ts              # fechas en español, sin corrimientos de TZ
│  │  ├─ slots.ts             # validación/normalización + helpers
│  │  └─ whatsapp.ts          # link wa.me con mensaje prellenado
│  ├─ App.tsx
│  ├─ config.ts               # número de WhatsApp y nombre del espacio
│  ├─ index.css               # Tailwind + tema de FullCalendar
│  ├─ main.tsx
│  └─ types.ts
├─ index.html
├─ netlify.toml               # build + headers de Netlify
├─ tailwind.config.js
└─ vite.config.ts
```

---

## Modelo de datos

`content/slots.json`:

```json
{
  "slots": [
    {
      "date": "2026-11-25",
      "start": "14:00",
      "end": "16:00",
      "status": "occupied",
      "activity": "Yoga",
      "activityLink": "https://instagram.com/profe.yoga",
      "note": "Clase de Hatha"
    },
    {
      "date": "2026-11-25",
      "start": "16:00",
      "end": "18:00",
      "status": "free",
      "activity": "",
      "activityLink": "",
      "note": ""
    },
    {
      "date": "2026-11-26",
      "start": "10:00",
      "end": "12:00",
      "status": "maintenance",
      "activity": "",
      "activityLink": "",
      "note": "Limpieza / obra"
    }
  ]
}
```

| Campo | Tipo | Obligatorio | Notas |
| --- | --- | --- | --- |
| `date` | string `YYYY-MM-DD` | sí | Fecha local, sin hora ni zona horaria. |
| `start` | string `HH:mm` | sí | Formato 24 h. |
| `end` | string `HH:mm` | sí | Debe ser mayor que `start`. |
| `status` | `free` \| `occupied` \| `maintenance` | sí | Únicos valores válidos. |
| `activity` | string | no | Solo se muestra en turnos ocupados. |
| `activityLink` | string (URL) | no | Solo `http(s)`. Se abre en pestaña nueva. |
| `note` | string | no | Tooltip y texto secundario del bloque. |

Validaciones al cargar (los turnos inválidos se descartan y avisan por consola):

- fecha y horas con el formato exacto;
- `end` posterior a `start`;
- `status` dentro de los tres valores permitidos;
- links solo `http:`/`https:` (evita URLs peligrosas en un `href`);
- los campos vacíos se normalizan a `undefined`.

---

## Configuración de WhatsApp

Editá `src/config.ts`:

```ts
export const WHATSAPP_NUMBER = '5491112345678' // ← reemplazar por el real
export const BUSINESS_NAME = 'Espacio Totem'
```

- Formato internacional, **sin `+`, sin espacios ni guiones**.
- Argentina (Buenos Aires): `54` + `9` + código de área sin `0` + número sin `15`.
  Ejemplo: `5491112345678`.
- El mensaje se arma en `src/utils/whatsapp.ts`:

  > Hola, quiero consultar por el turno del **25 de noviembre de 2026** de
  > **16:00** a **18:00** en Espacio Totem.

El número actual es un **placeholder**: cambialo antes de publicar.

---

## Panel de administración (`/admin`)

- Decap CMS se carga desde CDN en `public/admin/index.html`.
- La configuración está en `public/admin/config.yml` (comentada en español).
- Colección **Agenda** → archivo **`content/slots.json`**.
- Es una *file collection* con un widget `list`: cada elemento es un turno.
- Al guardar, Decap hace un commit a `content/slots.json` en la rama configurada
  y Netlify redeploya automáticamente (auto deploy de la rama).

### Probar el panel en local

1. En `public/admin/config.yml`, descomentá:

   ```yaml
   local_backend: true
   ```

2. En una terminal:

   ```bash
   npm run dev
   ```

3. En otra terminal:

   ```bash
   npx decap-server
   ```

4. Abrí <http://localhost:5173/admin/>. El backend local escribe directamente en
   tu repo, sin login ni commits.

> `local_backend` solo se activa en `localhost`. En producción se ignora y Decap
> usa Git Gateway, así que no hace falta volver a comentarlo (aunque podés hacerlo).

### Seguridad del panel

- El panel no está protegido por contraseña propia: la autenticación la hace
  **Netlify Identity** y la escritura **Git Gateway**.
- Solo las personas invitadas desde Netlify pueden entrar y publicar.
- El calendario público no requiere login y es de solo lectura.

---

## Deploy en Netlify (paso a paso)

### 1. Subir el repo

Subí el proyecto a GitHub, GitLab o Bitbucket. La rama principal debe llamarse
`main` (o cambiá `backend.branch` en `public/admin/config.yml`).

### 2. Crear el sitio

1. Entrá a <https://app.netlify.com> → **Add new site** → **Import an existing project**.
2. Elegí el repositorio.
3. Netlify detecta `netlify.toml`; verificá:
   - **Build command**: `npm run build`
   - **Publish directory**: `dist`
4. **Deploy site**.

### 3. Activar Netlify Identity

> Estos pasos se hacen **a mano en el dashboard de Netlify**. No se pueden
> versionar en el repo.

1. **Site configuration → Identity** (según la versión del dashboard puede
   aparecer como **Access & security → Identity**).
2. **Enable Identity**.
3. En **Registration**, elegí **Invite only** (recomendado: solo el dueño).
4. En **Emails / Site URL**, asegurate de que la URL del sitio sea la correcta
   (así los links de invitación y recuperación apuntan bien).

### 4. Invitar al administrador

1. **Identity → Invite users**.
2. Ingresá el email del dueño del espacio y enviá la invitación.
3. Abrí el email, aceptá la invitación y **definí la contraseña**.
   - Si el link cae en el sitio, el widget de Identity que incluimos en
     `index.html` redirige a `/admin/`.
   - Revisá spam si no llega.

### 5. Activar Git Gateway

1. **Site configuration → Identity → Services → Git Gateway → Enable**.
2. Autorizá el acceso al repositorio cuando lo pida.
3. Listo: Git Gateway permite que Decap commitee sin dar acceso directo al repo.

### 6. Entrar al panel

1. Abrí `https://TU-SITIO.netlify.app/admin/`.
2. Iniciá sesión con el usuario invitado.
3. Editá la colección **Agenda**: crear, editar, reordenar y borrar turnos.
4. **Save** → commit → Netlify deploya → los cambios se ven en el calendario.

> Si tu rama principal es `master`, cambiá `branch: main` por `branch: master`
> en `public/admin/config.yml` y volvé a deployar.

### Notas de Netlify

- No hay redirects SPA ni funciones: todo son archivos estáticos.
- `netlify.toml` fija Node 20, cachea `/assets/*` y marca `/admin/*` como `noindex`.
- El sitio se puede previsualizar con `npm run preview` antes de deployar.

---

## Cómo se comporta la UI

- **Desktop (≥ 1024 px)**: vista **mes** por defecto, con botón para cambiar a
  **semana**. Navegación anterior / **Hoy** / siguiente.
- **Mobile y tablet (< 1024 px)**: vista **agenda** (lista de días con turnos),
  más legible que una grilla de 7 columnas. Misma navegación por mes.
- **Libre** (verde suave): todo el bloque es un link a `wa.me` con el mensaje
  prellenado; muestra el ícono de WhatsApp y "Consultar por WhatsApp".
- **Ocupado** (gris claro): muestra `14:00–16:00 · Yoga` y el nombre de la
  actividad como link (con ícono de link externo) al perfil del emprendedor.
  La nota aparece como tooltip y como texto secundario.
- **Mantenimiento** (amarillo suave): sin acción, con su nota visible.
- El texto fijo debajo del calendario explica cómo reservar.

### Accesibilidad

- Links reales (`<a href>`), focus visible con anillo verde y navegación por
  teclado (Tab / Enter).
- Botones de navegación y selector de vista con `aria-label` / `aria-pressed`.
- Contraste alto en los tres estados y texto accesible en cada bloque
  (fecha, hora, actividad y nota).
- Leyenda con texto, no solo color.

### Nota sobre los links y FullCalendar

FullCalendar envuelve cada evento en un `<a>`. Para no generar `<a>` anidados
(HTML inválido), en las vistas mes/semana el link se aplica **al evento
completo** desde la configuración de FullCalendar; en la vista lista, el link se
renderiza dentro de la celda. En ambos casos el destino se abre en pestaña nueva
con `rel="noopener noreferrer"`.

---

## Personalización rápida

| Qué | Dónde |
| --- | --- |
| Paleta verde/beige/blanco | `tailwind.config.js` (`colors.totem`) |
| Estilos del calendario | `src/index.css` (bloque `.totem-calendar`) |
| Nombre del espacio y WhatsApp | `src/config.ts` |
| Texto explicativo y footer | `src/App.tsx` |
| Leyenda | `src/components/Legend.tsx` |
| Mensaje de WhatsApp | `src/utils/whatsapp.ts` |
| Breakpoint de agenda | `src/components/CalendarView.tsx` (`max-width: 1023px`) |
| Tipografía | `index.html` (Google Fonts: Fraunces + DM Sans) |

La fuente se carga desde Google Fonts; si no hay conexión, se usan las fuentes
del sistema (Georgia / system-ui) y el sitio sigue funcionando igual.

---

## Troubleshooting

**`/admin` da 404 en Netlify**
Verificá que el build tenga `dist/admin/index.html` y `dist/admin/config.yml`
(se copian desde `public/admin`). Corré `npm run build` y revisá `dist/`.

**"Config file not found" o el panel queda en blanco**
Abrí `https://TU-SITIO.netlify.app/admin/config.yml`. Si no existe, el archivo
no se publicó. Si existe, revisá la consola del navegador y que el YAML sea válido.

**"Git Gateway is not enabled"**
Falta el paso 5: habilitar Git Gateway en Netlify Identity Services.

**"Your Git Gateway backend is not configured to allow..."**
El usuario no tiene permisos. Invitalo desde Identity y volvé a iniciar sesión.

**No llega el email de invitación**
Revisá spam, la Site URL de Identity y que el email esté bien escrito.
Podés reenviar la invitación desde **Identity → Users**.

**El panel guarda pero el sitio no cambia**
- Confirmá que el commit llegó a la rama configurada (`main` por defecto).
- Revisá el deploy en Netlify.
- Si la rama se llama `master`, ajustá `backend.branch` en `config.yml`.

**La fecha se muestra un día antes/después**
El JSON usa fechas sin hora (`YYYY-MM-DD`) y el sitio las construye en horario
local. En Decap está activado `picker_utc: true` para evitar corrimientos.
No cargues horas en el campo `date`.

**El link de WhatsApp abre un número equivocado**
Cambiá `WHATSAPP_NUMBER` en `src/config.ts` y volvé a deployar. Recordá el
formato internacional sin `+`.

**El link del emprendedor no se muestra**
Solo se permiten URLs `http(s)://...`. Si el link está vacío o mal formado,
el turno se muestra como ocupado pero sin enlace (y avisa por consola).

---

## Checklist de aceptación

- [x] `npm install && npm run dev` levanta el calendario del mes actual con los
      turnos del JSON.
- [x] Turno **ocupado**: actividad clickeable, ícono de link externo, apertura en
      pestaña nueva (`target="_blank" rel="noopener noreferrer"`).
- [x] Turno **libre**: link a `wa.me` con fecha y horario prellenados y
      codificados.
- [x] Turno de **mantenimiento**: estilo amarillo, sin acción.
- [x] `/admin` con Decap CMS: alta, edición y borrado de turnos en
      `content/slots.json` vía commit (Netlify Identity + Git Gateway).
- [x] `npm run build` genera `dist/` estático sin errores (TypeScript strict).
- [x] Diseño minimalista verde/beige/blanco, responsive (agenda en mobile).
- [x] Accesibilidad mínima: links reales, `aria-label`, foco visible, teclado.

---

## Créditos y licencias

- [FullCalendar](https://fullcalendar.io/) — plugins estándar, licencia MIT.
- [Decap CMS](https://decapcms.org/) — MIT.
- [Vite](https://vite.dev/), [React](https://react.dev/),
  [Tailwind CSS](https://tailwindcss.com/) — licencias respectivas.
- Íconos SVG inline propios (incluye el glifo de WhatsApp).
