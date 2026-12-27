// The programs in the pages. A demo starts when it comes near the view:
// all of them are one module (demos.wasm), compiled once and run once for
// each. Its code can be typed in; the first change fetches the compiler
// (play/), and each one is built in the page and takes the program's
// place. The widget under the pointer has its line of code marked.
import { load } from './nox.js';
import { Media } from './media.js';
import { UiAccess } from './ui-access.js';
import { DEMOS, HEAD, TAIL } from './demo-list.js';

const here = new URL('.', import.meta.url).href;
const look = window.uiLook;
const encoder = new TextEncoder(), decoder = new TextDecoder();
const fetched = name => fetch(here + name).then(r => { if (!r.ok) throw new Error(`${name}: ${r.status}`); return r; });
const once = make => { let made; return () => made ??= make(); };
const demos = once(async () => WebAssembly.compile(await (await fetched('demos.wasm')).arrayBuffer()));

// Runs `module` in `at`, in place of what ran there. `prepare` sees its
// exports before it starts.
async function run(at, module, prepare = () => {}) {
  const box = document.createElement('div');
  const media = new Media(box, { embedded: true });
  const program = await load(module, { ...media.imports(), ...new UiAccess(media).imports() });
  prepare(program.exports);
  at.running?.stop();
  at.running = null;
  at.replaceChildren(box);
  await media.start(program);
  // a finger's drag up or down scrolls the page, except in the demos that
  // are about dragging that way (data-touch)
  if (at.closest('[data-touch]')) for (const canvas of box.querySelectorAll('canvas')) canvas.style.touchAction = 'none';
  // out of view, it draws nothing
  const seen = new IntersectionObserver(entries => { entries.at(-1).isIntersecting ? media.resume() : media.pause(); }, { rootMargin: '100px' });
  seen.observe(box);
  const running = {
    program,
    stop() { seen.disconnect(); media.stop(); box.remove(); },
    text: (address, length) => decoder.decode(new Uint8Array(program.memory.buffer, address >>> 0, length)),
  };
  at.running = running;
  return running;
}

const wear = (exports, l) => exports.stage_look?.(l.paint, l.corners, l.spacing, l.bold, 1);

// Calls `f` once `element` is near the view.
function near(element, f) {
  const seen = new IntersectionObserver(entries => {
    if (entries.some(e => e.isIntersecting)) { seen.disconnect(); f(); }
  }, { rootMargin: '300px' });
  seen.observe(element);
}

// ------------------------------------------------------------ the compiler

const compiler = once(() => new Promise((resolve, reject) => {
  const worker = new Worker(here + 'play/worker.js'), waiting = new Map();
  let next = 0;
  worker.onmessage = ({ data }) => {
    if (data.failed) reject(new Error(data.failed));
    else if (data.ready) resolve((args, files, read) => new Promise(done => {
      waiting.set(++next, done);
      worker.postMessage({ id: next, args, files, read });
    }));
    else { waiting.get(data.id)(data); waiting.delete(data.id); }
  };
  worker.onerror = e => reject(new Error(e.message || 'the worker stopped'));
}));

const colours = once(async () => {
  const { instance } = await WebAssembly.instantiate(await (await fetched('play/highlight.wasm')).arrayBuffer(), { nox: { write() {} } });
  const x = instance.exports;
  x.main();
  return text => {
    const code = encoder.encode(text), at = x.source(code.length);
    new Uint8Array(x.memory.buffer, at, code.length).set(code);
    const length = x.colour();
    return decoder.decode(new Uint8Array(x.memory.buffer, x.html(), length));
  };
});

// ---------------------------------------------------------------- a demo

class Demo {
  constructor(element) {
    this.element = element;
    this.app = element.querySelector('.app');
    this.pre = element.querySelector('pre');
    this.code = element.querySelector('code');
    this.first = DEMOS[element.dataset.demo];
    this.built = this.first.code;       // the code of the program that runs
    this.pointed = '';
    this.serial = 0;
    this.addEditor();
    // a tutorial's step shows what is new in it, two lines of what was there above
    // (the first few in a row, rather than a line on its own further up)
    const runs = [...this.pre.querySelectorAll('.new')];
    const fresh = runs.find(r => r.style.getPropertyValue('--count') > 2) ?? runs[0];
    if (fresh) this.pre.scrollTop = Math.max(0, fresh.style.getPropertyValue('--line') - 2) * parseFloat(getComputedStyle(this.pre).lineHeight);
    near(element, () => this.start());
    look.changed(l => { if (this.app.running) wear(this.app.running.program.exports, l); });
  }

  get text() { return this.area.value; }

  addEditor() {
    const area = this.area = document.createElement('textarea');
    area.spellcheck = false; area.autocapitalize = 'off'; area.autocomplete = 'off'; area.wrap = 'off';
    area.setAttribute('aria-label', 'The code of this program');
    area.value = this.first.code;
    this.mark = document.createElement('div');
    this.mark.className = 'mark';
    this.mark.hidden = true;
    this.pre.prepend(this.mark);
    this.pre.append(area);
    this.said = document.createElement('div');
    this.said.className = 'said';
    this.said.setAttribute('role', 'status');
    this.said.hidden = true;
    this.back = document.createElement('button');
    this.back.type = 'button'; this.back.className = 'back'; this.back.textContent = 'Undo my changes'; this.back.hidden = true;
    this.back.onclick = () => { area.value = this.first.code; this.changed(); };
    this.element.querySelector('.source').append(this.said, this.back);
    area.addEventListener('input', () => this.changed());
    area.addEventListener('focus', () => { colours(); }, { once: true });
    area.addEventListener('keydown', e => {
      // Escape, then Tab, leaves the editor by the keyboard
      if (e.key === 'Escape') { this.leaving = true; return; }
      if (e.key === 'Tab' && !e.shiftKey && !e.ctrlKey && !e.altKey && !this.leaving) {
        e.preventDefault();
        area.setRangeText('    ', area.selectionStart, area.selectionEnd, 'end');
        this.changed();
      }
      if (e.key !== 'Tab') this.leaving = false;
    });
  }

  async start() {
    if (this.app.running || this.text !== this.first.code) return;
    try {
      const module = await demos();
      if (this.app.running || this.text !== this.first.code) return;
      await this.show(module, x => x.pick(this.first.n));
      this.built = this.first.code;
    } catch (e) { this.app.textContent = `This program didn't load: ${e.message}`; }
  }

  async show(module, prepare = () => {}) {
    await run(this.app, module, x => { prepare(x); wear(x, look.now); });
    if (!this.following) { this.following = true; this.follow(); }
  }

  // the line of the widget under the pointer
  follow() {
    requestAnimationFrame(() => this.follow());
    if (!this.app.running) return;      // (one is taking the other's place)
    const { program, text } = this.app.running, x = program.exports;
    const length = x.stage_pointed_length?.() ?? 0;
    const name = length && this.app.matches(':hover') ? text(x.stage_pointed(), length) : '';
    if (name !== this.pointed) {
      this.pointed = name;
      const lines = this.text.split('\n'), quoted = JSON.stringify(name), label = /\.(label|heading|caption|paragraph)\(/;
      let line = -1;
      if (name) {
        line = lines.findIndex(l => l.includes(`(${quoted}`) && label.test(l) === !!x.stage_pointed_label());
        if (line < 0) line = lines.findIndex(l => l.includes(quoted));
      }
      this.mark.hidden = line < 0;
      this.mark.style.setProperty('--line', line);
    }
  }

  async paint() {
    const text = this.text;
    this.code.textContent = text + '\n';        // (at once, in one colour, until the colours are here)
    try { const html = (await colours())(text); if (text === this.text) this.code.innerHTML = html + '\n'; } catch {}
  }

  changed() {
    this.back.hidden = this.text === this.first.code;
    this.pre.classList.toggle('changed', !this.back.hidden);      // (the marks of a tutorial's new lines are for its own)
    this.paint();
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.build(), 400);
  }

  say(text, wrong = false) {
    this.said.textContent = text;
    this.said.hidden = !text;
    this.said.classList.toggle('wrong', wrong);
  }

  async build() {
    const text = this.text, serial = ++this.serial;
    if (text === this.built) { this.say(''); return; }
    if (text === this.first.code) {
      this.say('');
      await this.show(await demos(), x => x.pick(this.first.n));
      this.built = text;
      return;
    }
    let compile;
    if (!compiler.ready) this.say('Fetching the compiler');
    try { compile = await compiler(); compiler.ready = true; } catch (e) { this.say(`The compiler didn't load: ${e.message}`, true); return; }
    if (serial !== this.serial) return;
    this.say('Building');
    const made = await compile(
      ['build', 'main.nox', '--target', 'wasm32-freestanding', '-O', 'debug', '-o', 'main.wasm'],
      { 'main.nox': HEAD + text.replace(/\n*$/, '\n') + TAIL }, ['main.wasm']);
    if (serial !== this.serial) return;
    const bytes = made.files['main.wasm'];
    if (made.code !== 0 || !bytes) { this.say(this.errors(made.err || made.out), true); return; }
    try {
      await this.show(await WebAssembly.compile(bytes));
      this.built = text;
      this.say('');
    } catch (e) { this.say(`The program stopped: ${e.message}`, true); }
  }

  // the compiler's words, with the lines counted as the editor shows them
  errors(text) {
    const above = HEAD.split('\n').length - 1;
    const own = text.trimEnd().split(/\n(?=\S+?:\d+:\d+: )/).filter(m => m.startsWith('main.nox:') && !/^\S+ warning:/.test(m));
    return (own.length ? own.slice(0, 3).join('\n').replace(/\n\d+ errors?$/, '') : text.trimEnd())
      .replace(/main\.nox:(\d+):\d+: /g, (_, line) => `Line ${line - above}: `);
  }

  replace(text) { this.area.value = text; this.changed(); }
}

// --------------------------------------------------------------- the pages

// the page this is, in view in the list of its section
const side = document.querySelector('.side ul'), entry = side?.querySelector('.here');
if (entry) side.scrollTo(entry.offsetLeft - side.offsetLeft - 40, entry.offsetTop - side.offsetTop - side.clientHeight / 2);

const all = [...document.querySelectorAll('.demo')].map(e => new Demo(e));

// home: the panel that the pages take their look from
const panel = document.getElementById('panel');
if (panel) {
  const { program, text } = await run(panel, await WebAssembly.compile(await (await fetched('panel.wasm')).arrayBuffer()), x => {
    const l = look.now;
    x.panel_set(l.paint, l.corners, l.spacing, l.bold);
    x.stage_look(l.paint, l.corners, l.spacing, l.bold, panel.clientWidth / 330);
  });
  const x = program.exports;
  let version = x.panel_version(), own = false;
  const follow = () => {
    if (x.panel_version() !== version) {
      version = x.panel_version();
      own = true;
      look.set({ paint: x.panel_paint(), corners: x.panel_corners(), spacing: x.panel_spacing(), bold: !!x.panel_bold() });
      own = false;
    }
    requestAnimationFrame(follow);
  };
  look.changed(l => {
    if (own) return;                    // (the panel's own change: it has it)
    x.panel_set(l.paint, l.corners, l.spacing, l.bold);
    x.stage_look(l.paint, l.corners, l.spacing, l.bold, panel.clientWidth / 330);
  });
  follow();
  const copy = document.getElementById('copy-theme');
  copy.onclick = async () => {
    const at = x.panel_file();
    try { await navigator.clipboard.writeText(text(at, x.panel_file_length())); copy.textContent = 'Copied'; } catch { copy.textContent = 'Could not copy'; }
    setTimeout(() => { copy.textContent = 'Copy as a theme file'; }, 1500);
  };
}

// Examples: a whole program of the repository
for (const at of document.querySelectorAll('[data-program]')) {
  near(at, async () => {
    try { await run(at, await WebAssembly.compile(await (await fetched(at.dataset.program)).arrayBuffer())); }
    catch (e) { at.textContent = `This program didn't load: ${e.message}`; }
  });
}

// Try it: programs to start from, and links that hold one
const start = document.getElementById('start');
if (start) {
  const demo = all[0];
  const through = async (bytes, stream) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());
  const pack = async text => btoa(String.fromCharCode(...await through(encoder.encode(text), new CompressionStream('deflate-raw')))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const unpack = async code => decoder.decode(await through(Uint8Array.from(atob(code.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)), new DecompressionStream('deflate-raw')));
  const pick = name => {
    demo.first = DEMOS[name];
    demo.replace(demo.first.code);
  };
  start.onchange = () => { history.replaceState(null, '', `#${start.value}`); pick(start.value); };
  const share = document.getElementById('share'), says = share.textContent;
  share.onclick = async () => {
    history.replaceState(null, '', `#code=${await pack(demo.text)}`);
    try { await navigator.clipboard.writeText(location.href); share.textContent = 'Copied'; } catch { share.textContent = 'The link is in the address bar'; }
    setTimeout(() => { share.textContent = says; }, 1800);
  };
  const hash = location.hash.slice(1);
  if (hash.startsWith('code=')) {
    try { demo.replace(await unpack(hash.slice(5))); } catch { demo.say('This link holds no program', true); }
  } else if (DEMOS[hash]) { start.value = hash; pick(hash); }
}
