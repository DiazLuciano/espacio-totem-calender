# CONTEXT.md — Espacio Totem: Calendario público de disponibilidad

## 1. Resumen del proyecto

**Espacio Totem** es un espacio físico en alquiler (Buenos Aires, Argentina) destinado a emprendedores que realizan **actividades tranquilas de bajo impacto**: yoga, arte, cerámica, uñas, estética, peluquería, masajes, reiki, tarot, música, enseñanza, coworking, etc. Capacidad aproximada: **15 a 20 personas** según la actividad. El espacio es amplio, sin divisiones, con luz natural, terraza, WiFi, calefacción, baño y equipamiento básico (escritorio, camilla de masajes, lockers, elementos de yoga, parlantes). No es apto para gym, crossfit, running ni actividades de alto impacto.

El objetivo de este software es **mostrar públicamente la disponibilidad del espacio** para que potenciales clientes vean qué horarios están libres y cuáles ocupados, y puedan **consultar por WhatsApp** para reservar. No hay reserva online ni pago online: el flujo de reserva es manual por WhatsApp.

## 2. Problema que resuelve

Actualmente el dueño gestiona la disponibilidad de forma manual y dispersa. Los interesados preguntan por WhatsApp sin visibilidad de horarios, lo que genera idas y vueltas. Se necesita una **página web estática, pública y de solo lectura** que muestre un calendario mensual con los bloques horarios y su estado, actualizable por el administrador sin tocar código.

## 3. Objetivos

- Mostrar un **calendario mensual** claro y fácil de entender para visitantes no técnicos.
- Indicar visualmente qué bloques están **libres**, **ocupados** o en **mantenimiento**.
- En bloques ocupados, mostrar **qué actividad se realiza** y un **link al perfil del emprendedor** (Instagram, web, etc.) como publicidad.
- En bloques libres, ofrecer un **botón de WhatsApp** con mensaje prellenado (fecha y hora) para consultar disponibilidad.
- Permitir que el **administrador actualice los datos** desde un panel web, sin conocimientos de programación.
- Deploy gratuito en **Netlify**, sin backend propio ni base de datos.

## 4. No objetivos (fuera de alcance)

- No hay reserva online ni confirmación automática.
- No hay pagos online (ni Stripe, ni Mercado Pago, ni PayPal).
- No hay autenticación de visitantes: el calendario es público.
- No hay aplicación móvil nativa.
- No hay gestión multi-usuario ni roles complejos: un solo administrador.
- No se construye un backend propio ni funciones serverless (el sitio es 100% estático).

## 5. Usuarios y roles

- **Visitante (público general):** accede al sitio, ve el calendario en modo solo lectura, puede hacer clic en actividades ocupadas para visitar el perfil del emprendedor, y puede consultar por WhatsApp en bloques libres.
- **Administrador (dueño del espacio):** accede a `/admin` con login (Netlify Identity), crea/edita/borra bloques horarios desde un formulario, y los cambios se persisten en el repositorio y se redeployan automáticamente.

## 6. Requisitos funcionales

### 6.1 Calendario (visitantes)
- Vista mensual por defecto, con navegación a mes anterior/siguiente y botón "Hoy".
- Cada día muestra los bloques horarios ordenados por hora de inicio.
- Cada bloque muestra: `HH:mm–HH:mm · Nombre de actividad` (si está ocupado) o `HH:mm–HH:mm · Libre` (si está libre).
- Colores por estado:
  - **Libre:** verde suave.
  - **Ocupado:** gris claro.
  - **Mantenimiento:** amarillo suave.
- Leyenda fija visible en el encabezado o debajo del calendario.
- Responsive: en mobile se debe poder leer sin zoom; se acepta vista de agenda (lista por día) o calendario compacto.
- Accesibilidad mínima: contraste adecuado, `aria-label` en botones, navegación por teclado.

### 6.2 Bloques ocupados
- El nombre de la actividad es un enlace clicable que abre `activityLink` en nueva pestaña (`target="_blank" rel="noopener noreferrer"`).
- Ícono pequeño de "enlace externo" al lado del nombre.
- Si existe `note`, mostrarla como tooltip (`title`) o texto secundario pequeño.

### 6.3 Bloques libres
- Botón o texto "Consultar por WhatsApp" que abre `wa.me` con mensaje prellenado:
  `Hola, quiero consultar por el turno del {fecha} de {start} a {end} en Espacio Totem.`
- El número de WhatsApp se configura en un archivo `src/config.ts`.

### 6.4 Bloques en mantenimiento
- Se muestran con color amarillo suave y sin acción (no hay botón).

### 6.5 Panel de administración
- Ruta `/admin` con **Decap CMS** (Netlify CMS).
- Autenticación vía **Netlify Identity + Git Gateway**.
- Colección `slots` con campos: `date`, `start`, `end`, `status`, `activity`, `activityLink`, `note`.
- Al guardar, Decap hace commit del JSON actualizado al repositorio y Netlify redeploya automáticamente.
- El administrador no necesita saber Git ni editar archivos manualmente.

## 7. Modelo de datos

Archivo único: `content/slots.json` (o `src/data/slots.json`, a definir por el agente según conveniencia de Decap). Contiene un array de objetos:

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

**Reglas:**

status solo admite: free, occupied, maintenance.

activity y activityLink solo son relevantes cuando status = "occupied".

note es opcional.

Las fechas en formato YYYY-MM-DD; las horas en HH:mm (24 h).

## 8. Stack técnico decidido
Frontend: Vite + React + TypeScript.

Estilos: Tailwind CSS.

Calendario: react-big-calendar (vista mes/semana) o FullCalendar (versión gratuita). Elegir la más simple para renderizar bloques por día con contenido custom y colores.

CMS: Decap CMS (Netlify CMS) en /admin, con Netlify Identity + Git Gateway.

Datos: archivo JSON versionado en el repositorio. Sin base de datos, sin backend, sin funciones serverless.

Deploy: Netlify (build estático). Alternativa: GitHub Pages solo si se descarta Decap con Git Gateway, pero la decisión es Netlify.

WhatsApp: enlaces wa.me con mensaje prellenado y URL-encoded. No se usa API de WhatsApp Business.

## 9. Estructura esperada del repositorio
```text
.
├── public/
│   └── admin/
│       ├── index.html          # Entry de Decap CMS
│       └── config.yml          # Configuración de la colección slots
├── content/
│   └── slots.json              # Fuente de verdad de la disponibilidad
├── src/
│   ├── App.tsx
│   ├── components/
│   │   ├── CalendarView.tsx
│   │   ├── SlotBlock.tsx
│   │   └── Legend.tsx
│   ├── config.ts               # WHATSAPP_NUMBER, BUSINESS_NAME
│   └── utils/
│       └── whatsapp.ts         # buildWhatsAppLink(date, start, end)
├── netlify.toml
├── CONTEXT.md                  # Este archivo
└── README.md                   # Instrucciones de deploy y configuración
## 10. Flujos principales
### 10.1 Visitante
Entra al sitio (ej. espaciototem.netlify.app).

Ve el calendario del mes actual con bloques coloreados.

Si un bloque está ocupado, hace clic en la actividad y visita el perfil del emprendedor.

Si un bloque está libre, hace clic en "Consultar por WhatsApp" y se abre WhatsApp con el mensaje prellenado.

El dueño responde manualmente y confirma la reserva por fuera del sistema.

### 10.2 Administrador
Entra a /admin e inicia sesión con Netlify Identity.

Crea, edita o elimina bloques horarios desde el formulario de Decap.

Al guardar, Decap commitea slots.json al repositorio.

Netlify detecta el cambio y redeploya el sitio automáticamente.

Los visitantes ven la disponibilidad actualizada.

## 11. Diseño y UI
Estética minimalista, limpia y luminosa, acorde a la identidad de Espacio Totem: paleta de verdes suaves, beige y blanco.

Tipografía sans-serif legible.

Leyenda de colores siempre visible.

Texto explicativo debajo del calendario:

"Los turnos en gris están ocupados por emprendedores. Hacé clic en la actividad para conocer su perfil. Los turnos verdes están libres: escribinos por WhatsApp para reservar. La reserva se confirma cuando te respondemos."

Sin animaciones innecesarias ni saturación visual.

## 12. Configuración de WhatsApp
src/config.ts:

```ts
export const WHATSAPP_NUMBER = "5491112345678"; // formato internacional sin +
export const BUSINESS_NAME = "Espacio Totem";
```

`src/utils/whatsapp.ts` debe exponer:

```ts
export function buildWhatsAppLink(date: string, start: string, end: string): string
```

Que retorne algo como:

```text
https://wa.me/5491112345678?text=Hola%2C%20quiero%20consultar%20por%20el%20turno%20del%2025%2F11%20de%2014%3A00%20a%2016%3A00%20en%20Espacio%20Totem.
## 13. Criterios de aceptación
npm run dev levanta el sitio y muestra el calendario del mes actual con los slots del JSON.

Un slot occupied muestra la actividad como enlace clicable que abre en nueva pestaña.

Un slot free muestra un botón de WhatsApp que abre wa.me con fecha y hora prellenadas.

Un slot maintenance se ve distinto y no tiene acción.

El panel /admin permite crear, editar y borrar slots y persiste los cambios en slots.json vía commit.

npm run build genera un sitio estático que funciona en Netlify sin errores.

El diseño es limpio, minimalista y responsive.

Todo el código está en TypeScript, sin any innecesarios.

## 14. Supuestos y decisiones tomadas
El administrador es una sola persona (el dueño). No hay multi-tenant ni roles.

No se requiere internacionalización: todo en español (Argentina).

No se requiere SEO avanzado, pero se recomienda un <title> y <meta description> acordes.

No se implementa caché ni CDN especial: Netlify lo maneja por defecto.

La autenticación del admin se delega a Netlify Identity; no se construye login propio.

El JSON es la única fuente de verdad; no hay base de datos externa.

Se descartó Koalendar y otras herramientas de reservas por limitaciones del plan gratuito y por la necesidad de un calendario público de solo lectura con links a emprendedores.

## 15. Referencias útiles
Documentación de Decap CMS: https://decapcms.org/docs/

Netlify Identity + Git Gateway: https://docs.netlify.com/visitor-access/identity/

react-big-calendar: https://github.com/jquense/react-big-calendar

FullCalendar (gratis): https://fullcalendar.io/

WhatsApp Click to Chat: https://faq.whatsapp.com/5913398998672934

Este archivo debe mantenerse actualizado si cambian requisitos, stack o alcance. Es la fuente de contexto para agentes de IA y para nuevos desarrolladores que se sumen al proyecto.

text

---

Guardalo como `CONTEXT.md` en la raíz del repo. Cuando se lo pases a OpenCode junto con el prompt de construcción, el agente va a tener todo el panorama: el negocio, el porqué de las decisiones, el modelo de datos y los criterios de aceptación. Si más adelante cambiás algo (por ejemplo, agregás un estado `pending` o sumás un segundo administrador), actualizá este archivo para que el agente no quede desactualizado.
