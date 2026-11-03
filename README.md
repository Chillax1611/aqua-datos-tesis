# AQUA · DATOS

Maquetado estático organizado a partir de `maquetado_tesis_agua_v3.html`.

## Ver la plataforma

Abre `index.html` con tu navegador. No necesitas instalar paquetes, conectarte a Internet ni iniciar un servidor. Mantén la carpeta completa: las páginas utilizan los archivos de `assets`.

Las pantallas tienen enlaces propios. La navegación, Atrás y Adelante funcionan con el historial normal del navegador.

## Estructura

```text
aqua-datos/
├── index.html                    Inicio generado, listo para abrir
├── pages/                        Pantallas generadas, listas para abrir
│   ├── investigacion.html
│   ├── indicadores.html
│   └── impacto.html
├── assets/
│   ├── css/
│   │   ├── base.css              Variables, tipografía, componentes y portada
│   │   ├── pages/                Estilos específicos de cada pantalla interior
│   │   ├── responsive.css        Adaptaciones compartidas para tablet y móvil
│   │   └── interacciones.css     Desplegables, ayudas, perfiles y transiciones
│   └── js/
│       ├── site.js               Menú móvil compartido
│       ├── indicadores.js        Pestañas, filtros conceptuales y ayudas
│       └── impacto.js            Selector de perfiles y enlaces relacionados
├── src/                          Fuentes que se deben editar
│   ├── components/
│   │   ├── header.html           Encabezado y navegación compartidos
│   │   └── footer.html           Pie compartido
│   └── pages/                    Contenido de cada pantalla
├── scripts/
│   ├── build.cjs                 Genera los HTML completos, sin dependencias
│   └── check.cjs                 Comprueba estructura, enlaces e interacciones
└── package.json
```

## Editar y mantener

1. Para cambiar textos o secciones, edita `src/pages/nombre.html`.
2. Para modificar el menú o el pie en todas las pantallas, edita `src/components`.
3. Para cambiar diseño, colores o distribución, edita `assets/css`. Las variables principales están en `base.css`.
4. Para modificar comportamientos, edita el archivo correspondiente de `assets/js`.
5. Después de cambiar una fuente HTML, genera las páginas con Node.js:

```sh
node scripts/build.cjs
node scripts/check.cjs
```

También puedes usar `npm run build` y `npm run check`. No hace falta ejecutar `npm install`: no hay dependencias externas.

La comprobación revisa etiquetas, IDs, enlaces, anclas y recursos, y ejecuta las interacciones de JavaScript en un entorno simulado. No sustituye una revisión visual en el navegador. Para esa revisión, abre Inicio, Investigación, Indicadores e Impacto; prueba el menú en una ventana estrecha, los cuatro pasos desplegables, las tres ayudas y los tres perfiles.

Los archivos de `index.html` y `pages` se generan. Si los editas directamente, una nueva generación sobrescribirá esas modificaciones. CSS y JavaScript se utilizan directamente y solo requieren recargar el navegador.

En las fuentes HTML, `{{root}}` representa la ruta relativa a la carpeta principal. El generador la sustituye por la ruta correcta y marca el enlace de navegación activo.

## Interacciones conservadas

- Metodología con cuatro pasos desplegables nativos.
- Panel de indicadores con series reales del Excel, filtros de provincia, cantón y red, e intervalo H01–H24.
- Curvas de consumo y Kh original, KPIs de la selección, comparación entre dos localidades, mapa de calor Kh, tabla y exportación CSV.
- Perfiles Estudiante, Gestor del agua y Ciudadanía, con enlaces relacionados.
- Menú móvil, enlace para saltar al contenido y respeto por la preferencia de movimiento reducido.

La fuente y las correspondencias del panel están documentadas en `docs/datos-indicadores.md`. El Kh corregido, el consumo por estrato y el alcance poblacional del consumo siguen pendientes de validación. Los avisos aparecen en la interfaz. Los datos agregados se cargan desde `assets/data/indicadores-data.js`, sin publicar el Excel original.

Las fotografías de Inicio, Investigación e Impacto se guardan en `assets/images`, con sus fuentes y licencias en `CREDITOS.md`. Las fotos de Unsplash tienen versiones WebP de 600 y 1200 píxeles para ajustar la descarga al tamaño de pantalla. Los créditos también se muestran junto a cada foto. Son imágenes de contexto, no fotografías documentales del estudio.

El símbolo de la marca y el gráfico conceptual del panel permanecen como SVG. Todos los recursos que necesita la web se sirven desde el propio proyecto.

## Adaptación posterior a WordPress

Esta carpeta sigue siendo un maquetado estático; no es todavía un tema instalable de WordPress. Las fuentes separadas facilitan una futura adaptación: encabezado y pie como partes compartidas, pantallas como plantillas o contenido y recursos CSS/JS registrados por el tema. Esa adaptación debe considerar el entorno de WordPress que se elija.

No se han creado sitios ni publicado contenidos. El HTML monolítico original se conserva fuera de esta carpeta.

## Historial con Git y GitHub

El repositorio debe contener únicamente esta carpeta del maquetado. Los documentos de tesis y el HTML monolítico externo no forman parte del respaldo.

Flujo de trabajo después de conectar el repositorio remoto:

```sh
npm run build:deploy
git status
git add src assets scripts index.html pages README.md package.json vercel.json
git commit -m "Describe el cambio realizado"
git push
```

Incluye también cualquier otro archivo de configuración que hayas modificado. Nunca subas claves ni archivos `.env`. La configuración local de Vercel y la carpeta generada `dist` están excluidas por `.gitignore`.

Los cambios solo quedan respaldados en GitHub después de hacer commit y push. Guardar un archivo en el editor no lo sube automáticamente.

GitHub Actions genera y comprueba la web en cada push a `main` y en las propuestas de cambio. También comprueba que los HTML versionados correspondan a las fuentes.

## Despliegue posterior en Vercel

1. Importa el repositorio de GitHub desde tu cuenta de Vercel y concede acceso solo a ese repositorio.
2. Usa la raíz del repositorio como Root Directory y el preset Other.
3. `vercel.json` configura la compilación `npm run build:deploy` y la salida `dist`.
4. Revisa la visibilidad del despliegue antes de compartir su dirección.

La compilación genera los HTML, ejecuta las comprobaciones y exporta solo `index.html`, `pages` y `assets`. Las fuentes, herramientas y documentación no se sirven como archivos públicos.

Una vez conectado Vercel con GitHub, los pushes pueden generar nuevos despliegues. Un repositorio privado en GitHub no convierte automáticamente en privada la web desplegada.
