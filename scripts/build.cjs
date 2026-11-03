/** Genera las cuatro páginas estáticas a partir de componentes y pantallas. */
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8').trim();
const screens = [
  {key: 'inicio', title: 'Inicio', file: 'index.html', css: null, js: null},
  {key: 'investigacion', title: 'Investigación', file: 'pages/investigacion.html', css: 'investigacion', js: null},
  {key: 'indicadores', title: 'Indicadores', file: 'pages/indicadores.html', css: 'indicadores', js: 'indicadores'},
  {key: 'impacto', title: 'Impacto', file: 'pages/impacto.html', css: 'impacto', js: 'impacto'},
];
for (const screen of screens) {
  const prefix = screen.key === 'inicio' ? '' : '../';
  const resolve = text => text.replaceAll('{{root}}', prefix);
  const header = resolve(read('src/components/header.html')).replace(
    new RegExp(`(<a\\b[^>]*data-nav="${screen.key}"[^>]*)(>)`),
    '$1 class="active" aria-current="page"$2'
  );
  const css = ['base', ...(screen.css ? ['pages/' + screen.css] : []), 'responsive', 'interacciones', 'fotografias', ...(screen.key === 'indicadores' ? ['panel'] : [])];
  const js = ['site', ...(screen.key === 'indicadores' ? ['indicadores-model'] : []), ...(screen.js ? [screen.js] : [])];
  const html = `<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="description" content="AQUA · DATOS: plataforma conceptual para comprender los patrones de consumo de agua potable en poblaciones del Ecuador.">
    <title>AQUA · DATOS — ${screen.title}</title>
${css.map(file => `    <link rel="stylesheet" href="${prefix}assets/css/${file}.css">`).join('\n')}
${screen.key === 'indicadores' ? `    <script src="${prefix}assets/data/indicadores-data.js" defer></script>\n` : ''}${js.map(file => `    <script src="${prefix}assets/js/${file}.js" defer></script>`).join('\n')}
  </head>
  <body data-page="${screen.key}">
    <a class="skip-link" href="#contenido">Saltar al contenido</a>
${header.split('\n').map(line => '    ' + line).join('\n')}
    <main id="contenido" tabindex="-1">
${resolve(read('src/pages/' + screen.key + '.html')).split('\n').map(line => '      ' + line).join('\n')}
    </main>
${read('src/components/footer.html').split('\n').map(line => '    ' + line).join('\n')}
  </body>
</html>
`;
  const target = path.join(root, screen.file);
  fs.mkdirSync(path.dirname(target), {recursive: true});
  fs.writeFileSync(target, html);
  console.log('Generado: ' + screen.file);
}
