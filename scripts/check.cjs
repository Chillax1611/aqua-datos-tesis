/** Verifica las páginas generadas y ejecuta sus scripts con un DOM mínimo. */
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const pages = ['index.html', 'pages/investigacion.html', 'pages/indicadores.html', 'pages/impacto.html'];
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const voidTags = new Set(['meta', 'link', 'br', 'img', 'hr', 'input', 'area', 'base', 'col', 'embed', 'param', 'source', 'track', 'wbr']);
class Element {
  constructor(id = '', dataset = {}) {
    this.id = id;
    this.dataset = dataset;
    this.attrs = {};
    this.events = {};
    this.hidden = true;
    this.textContent = '';
    this.classes = new Set();
    this.classList = {
      remove: name => this.classes.delete(name),
      contains: name => this.classes.has(name),
      toggle: (name, on) => {
        if (on === undefined) on = !this.classes.has(name);
        on ? this.classes.add(name) : this.classes.delete(name);
        return on;
      }
    };
  }
  setAttribute(key, value) { this.attrs[key] = value; }
  getAttribute(key) { return this.attrs[key]; }
  addEventListener(key, callback) { (this.events[key] ??= []).push(callback); }
  fire(key, event = {}) { for (const callback of this.events[key] || []) callback(event); }
  contains(other) { return this === other; }
  focus() { this.focused = true; }
}
for (const page of pages) {
  const html = read(page);
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
  assert.equal(ids.length, new Set(ids).size, `${page}: IDs duplicados`);
  assert.equal((html.match(/<h1\b/g) || []).length, 1, `${page}: debe tener un h1`);
  assert.equal((html.match(/aria-current="page"/g) || []).length, 1, `${page}: enlace activo`);
  assert(!/<style\b|<script>|data-view=|{{root}}|proyecto\s+kh/i.test(html), `${page}: restos de la versión anterior`);
  const stack = [];
  for (const match of html.matchAll(/<(\/?)([\w-]+)\b[^>]*>/g)) {
    const [, close, tag] = match;
    if (voidTags.has(tag.toLowerCase()) || /\/>$/.test(match[0])) continue;
    if (close) assert.equal(stack.pop(), tag, `${page}: cierre de ${tag}`);
    else stack.push(tag);
  }
  assert.equal(stack.length, 0, `${page}: etiquetas sin cerrar`);
  for (const [, ref] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (/^(?:https?:|mailto:|tel:|data:)/.test(ref)) continue;
    const [file, anchor] = ref.split('#');
    const target = file ? path.resolve(root, path.dirname(page), file) : path.join(root, page);
    assert(fs.existsSync(target), `${page}: recurso inexistente ${ref}`);
    if (anchor) assert(fs.readFileSync(target, 'utf8').includes(`id="${anchor}"`), `${page}: ancla inexistente ${ref}`);
  }
  const elements = Object.fromEntries(ids.map(id => [id, new Element(id)]));
  const help = [...html.matchAll(/<button[^>]*class="term-help"[^>]*>/g)].map(match => {
    const button = new Element();
    for (const [, key, value] of match[0].matchAll(/([\w-]+)="([^"]*)"/g)) button.setAttribute(key, value);
    return button;
  });
  const profiles = ['estudiante', 'gestor', 'ciudadania'].map(audience => new Element('', {audience}));
  const tabs = ['curva', 'kh', 'comparar'].map(analysisTab => new Element('', {analysisTab}));
  const fields = ['v3-pop', 'v3-metric', 'v3-compare'].map(id => elements[id]).filter(Boolean);
  const document = new Element();
  document.getElementById = id => { assert(elements[id], `${page}: elemento ${id}`); return elements[id]; };
  document.querySelectorAll = selector => {
    const groups = {'.term-help': help, '[data-audience]': profiles, '[data-analysis-tab]': tabs, '#v3-pop,#v3-metric,#v3-compare': fields};
    assert(selector in groups, `${page}: selector inesperado ${selector}`);
    return groups[selector];
  };
  const window = new Element();
  const context = vm.createContext({document, window});
  for (const [, src] of html.matchAll(/<script src="([^"]+)" defer><\/script>/g)) {
    const script = fs.readFileSync(path.resolve(root, path.dirname(page), src), 'utf8');
    new Function(script);
    vm.runInContext(script, context);
  }
  elements['mobile-nav-toggle'].fire('click');
  assert.equal(elements['mobile-nav-toggle'].getAttribute('aria-expanded'), 'true');
  document.fire('keydown', {key: 'Escape'});
  assert.equal(elements['mobile-nav-toggle'].getAttribute('aria-expanded'), 'false');
  elements['mobile-nav-toggle'].fire('click');
  document.fire('click', {target: new Element()});
  assert.equal(elements['mobile-nav-toggle'].getAttribute('aria-expanded'), 'false');
  if (page.includes('investigacion')) assert.equal((html.match(/<details class="method-step">/g) || []).length, 4);
  if (page.includes('indicadores')) {
    assert.equal(help.length, 3);
    help.forEach(button => {
      button.fire('click');
      assert.equal(elements[button.getAttribute('aria-controls')].hidden, false);
      button.fire('keydown', {key: 'Escape'});
      assert.equal(elements[button.getAttribute('aria-controls')].hidden, true);
    });
    tabs[1].fire('click');
    assert.match(elements['v3-chart-heading'].textContent, /Kh/);
    fields[0].fire('change');
    assert.match(elements['v3-filter-message'].textContent, /sin valores/);
  }
  if (page.includes('impacto')) {
    const expected = ['investigacion.html#metodologia', 'indicadores.html', 'investigacion.html#consumo-cotidiano'];
    profiles.forEach((button, index) => {
      button.fire('click');
      assert.equal(elements['audience-link'].getAttribute('href'), expected[index]);
      assert.equal(button.getAttribute('aria-pressed'), 'true');
      assert(elements['audience-title'].textContent.length > 0);
      const [file, anchor] = expected[index].split('#');
      const target = path.resolve(root, path.dirname(page), file);
      assert(fs.existsSync(target));
      if(anchor) assert(fs.readFileSync(target, 'utf8').includes(`id="${anchor}"`));
    });
  }
  console.log('Correcto: ' + page);
}
console.log('Estructura, recursos, enlaces, menú, ayudas, perfiles y scripts comprobados.');
