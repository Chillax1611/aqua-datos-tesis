# Datos del panel de indicadores

Fuente: `Estadistica_Curvas KH_LH (1).xlsx`, proporcionada por el usuario el 3 de noviembre de 2026. El archivo original permanece sin modificaciones y no se publica en el repositorio.

`assets/data/indicadores-data.js` contiene únicamente series agregadas, etiquetas territoriales, notas de revisión y referencias a las celdas de origen. No contiene las rutas externas del Excel, documentos de tesis, información de hogares individuales ni fórmulas con errores de las hojas AN_. El SHA-256 del archivo fuente permite identificar la versión utilizada.

## Cobertura y correspondencias

- 80 series de CURVAS_KH, columnas E:AB, 24 coeficientes por serie.
- 79 series de CURVAS_LH, columnas D:AA, 24 valores por serie.
- 78 pares vinculados. Hay 81 registros de consulta al conservar separadas las dos subredes Kh y el consumo general de Juan Montalvo.
- La unión usa provincia, cantón y nombre de red, normalizando mayúsculas, tildes y espacios. No se usa el orden de las filas.
- Se conserva la palabra Red porque Guano contiene tanto Red La Inmaculada como La Inmaculada: no son una clave intercambiable.
- Correspondencias territoriales explícitas con aviso visible: tres redes de Salcedo se agrupan en Cotopaxi siguiendo Kh; Capilla Loma y Shobol La Calera se vinculan entre San Juan y Riobamba; Aloasí, Tucuso y Machachi se vinculan entre Quito y Mejía. Todas necesitan validación técnica. Los metadatos originales del consumo siguen registrados en sourceConsumption.
- El consumo general de Juan Montalvo no se distribuye entre las subredes 1 y 2.

## Cálculos y límites

Se muestra el Kh original de CURVAS_KH. No se mezcla con Valor kh Corregido de las hojas de análisis. Las series cuyo promedio se aparta de 1 en más de 0,02 llevan una nota de revisión; ese umbral es un control interno de presentación, no una norma de consumo.

El consumo se etiqueta L/h según las hojas de análisis del archivo. Su alcance (población total, promedio por vivienda u otro) sigue pendiente. Por ello no se publican consumos por habitante, totales provinciales ni volúmenes diarios de población derivados de estas series.

Los KPIs usan los puntos del intervalo elegido: promedio aritmético, máximo y todas las etiquetas horarias que comparten el máximo. Kh es adimensional. Las líneas 2,00 y 2,30 solo aparecen en gráficos de Kh como guías visuales; no clasifican la normalidad ni el cumplimiento normativo.

H01–H24 se conservan como etiquetas del archivo. No hay reasignación de H24 a 00:00 ni interpretación del inicio/final de la medición. No hay datos diarios fechados para gráficos por día.

Los estratos B, C y D están mencionados en la información de usuarios, pero no se dispone aquí de curvas completas de consumo por estrato. No se crean series estimadas ni se presentan datos ausentes como cero.

Los gráficos, el mapa de calor y la descarga CSV usan las mismas series. El CSV de la selección incluye el intervalo y referencias de origen; los valores de la localidad comparada se consultan en la tabla de la web.
