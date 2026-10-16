/** Exporta únicamente archivos públicos. Las fuentes y scripts quedan fuera. */
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const output = path.resolve(root, 'dist');

// Solo se limpia la carpeta generada de este proyecto.
assert.equal(path.dirname(output), root);
assert.equal(path.basename(output), 'dist');
if (fs.existsSync(output)) {
  assert(!fs.lstatSync(output).isSymbolicLink(), 'dist no debe ser un enlace simbólico');
  fs.rmSync(output, {recursive: true});
}
fs.mkdirSync(output);
for (const entry of ['index.html', 'pages', 'assets']) {
  fs.cpSync(path.join(root, entry), path.join(output, entry), {recursive: true});
}
console.log('Web lista para desplegar en dist/.');
