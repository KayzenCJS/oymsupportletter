# O&M Letter Studio

Generador inteligente de cartas institucionales del **Recinto Santo Domingo Este** de la Universidad Dominicana O&M.

La aplicación implementa un editor documental con diseño *split screen*: los datos se completan a la izquierda y la carta A4 se actualiza en tiempo real a la derecha. Los formatos, estilos de redacción, fórmulas de cortesía, numeración y firmas se basan en el documento de referencia `formatos.docx`.

## Funcionalidades

- **Dos formatos institucionales**
  - Solicitud de Pasantía.
  - Solicitud de Permiso / Visita Institucional, con relación numerada de estudiantes ilimitados.
- **Motor de redacción local** con variantes de párrafos, adaptación de género gramatical, duración en horas/meses/período y cierres institucionales.
- **Edición manual del cuerpo** con regeneración, restauración de la versión generada y observaciones adicionales. La edición manual prevalece sobre la regeneración.
- **Vista previa A4 en tiempo real**, con zoom, ajuste a pantalla y escala de impresión.
- **Exportaciones**: PDF A4, Word `.docx`, impresión, copia como texto.
- **Numeración institucional** configurable (`O&M-SDE-EP-170`), contadores por departamento/tipo y protección contra duplicados.
- **Firmas configurables**: una o dos firmas, responsables administrables y combinaciones reutilizables.
- **Historial** con búsqueda, filtros, estados, edición, duplicado y eliminación.
- **Plantillas** configurables: asunto, saludo, encabezado formal o memorándum, línea «De:» y cierre legal.
- **Persistencia local** de cartas, firmas y configuración. Respaldo JSON exportable/importable.
- **Diseño responsive** con pestañas «Información» y «Vista previa» en móvil.
- **Integración de IA opcional** mediante un proxy backend seguro. La clave nunca se almacena en el frontend.

## Requisitos

- Node.js 18 o superior.

## Instalación y desarrollo

```bash
npm install
npm run dev
```

La aplicación queda disponible en `http://localhost:5173`.

## Compilación

```bash
npm run build
npm run preview
```

## Integración de IA opcional

El sistema funciona completamente con plantillas y reglas locales. Para habilitar la generación con IA:

1. Configure la clave en el servidor (nunca en el navegador):

   ```bash
   # PowerShell
   $env:OPENAI_API_KEY="sk-..."
   npm run ai-proxy
   ```

2. En **Configuración → Integración de IA**, active la opción y verifique el endpoint `/api/ai/generate`.
3. El proxy incluido en `server/ai-proxy.mjs` construye el prompt con reglas estrictas para no inventar datos y llama al proveedor.

Variables opcionales: `AI_PROXY_PORT`, `OPENAI_BASE_URL`, `OPENAI_MODEL`, `AI_PROXY_ORIGIN`.

## Estructura

```
src/
  components/
    generator/      Formulario, vista previa, documento A4, secciones
    history/        Historial de cartas
    templates/      Administración de formatos
    signers/        Responsables y combinaciones de firmas
    settings/       Configuración institucional y numeración
    layout/         Navegación y encabezados
    ui/             Componentes reutilizables
  data/defaults.ts  Valores iniciales, ejemplos y plantillas
  lib/
    generation/     Motor de redacción por tipo de solicitud
    export/         PDF y Word
    document.ts     Modelo del documento
    numbering.ts    Código institucional y contadores
    validation.ts   Campos obligatorios y progreso
  store/            Estado global persistido
server/
  ai-proxy.mjs      Proxy seguro opcional para IA
```

## Agregar un nuevo formato

1. Agregue el identificador en `LetterTypeId` y su configuración en `DEFAULT_TEMPLATES`.
2. Cree un generador de párrafos en `src/lib/generation/` y regístrelo en `generateBody`.
3. Añada los campos específicos en `RequestSection.tsx` y las reglas en `validation.ts`.
4. Registre los metadatos de la tarjeta en `LetterForm.tsx` y el resumen en `TemplatesPage.tsx`.

La vista previa, firmas, numeración, historial y exportaciones son compartidos y no requieren cambios.

## Privacidad

Los datos personales de los estudiantes se guardan en `localStorage` del navegador (clave `om-letter-studio-v1`). No se transmiten a ningún servicio externo salvo que el usuario habilite explícitamente la integración de IA. Use **Configuración → Datos y respaldo** para exportar o eliminar la información.

Los archivos generados (PDF y Word) se crean en el equipo y se descargan a la carpeta de descargas del navegador; no se almacenan en ningún servidor. Para conservarlos de forma permanente, guárdelos en la carpeta local que prefiera.

### Acceso por túnel (ngrok)

```bash
npm run preview -- --host 127.0.0.1
ngrok http 5173
```

`vite.config.ts` incluye `allowedHosts: true` en `server` y `preview` para permitir el dominio del túnel. Cada inicio del plan gratuito de ngrok puede cambiar el dominio y, como `localStorage` depende del origen, los datos de un dominio no aparecen en otro: exporte un respaldo JSON desde **Configuración → Datos y respaldo** y vuelva a importarlo si cambia de URL.

### GitHub Pages

El sitio público se publica automáticamente con el workflow `.github/workflows/deploy.yml` en:

**https://kayzencjs.github.io/oymsupportletter/**

Para publicarlo manualmente:

```bash
npm run build:pages
```

`build:pages` usa `vite build --mode github`, que aplica la base `/oymsupportletter/` para que los assets carguen bajo la ruta del proyecto. El build normal (`npm run build`) mantiene la base `/` para uso local y ngrok.

En el repositorio, active **Settings → Pages → Build and deployment → Source: GitHub Actions**. Cada `push` a `main` dispara el deploy.

> Nota: `localStorage` depende del origen. Los datos creados en `localhost`, ngrok y GitHub Pages son independientes; use **Configuración → Datos y respaldo** para exportar/importar un respaldo entre ellos.

## Verificación funcional

- Los dos tipos de solicitud generan cuerpo y documento A4.
- La solicitud de permiso permite agregar y eliminar estudiantes dinámicamente.
- Las firmas de una o dos personas se reflejan en la vista previa y en Word/PDF.
- La numeración automática evita duplicados en el historial.
- PDF y Word conservan tamaño A4, márgenes, tipografía y estructura de firmas.
