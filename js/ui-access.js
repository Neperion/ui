// ui's accessibility tree in a page, for the browser's screen readers.
//
//   import { Media } from "./media.js";
//   import { UiAccess } from "./ui-access.js";
//   const media = new Media(parent);
//   const access = new UiAccess(media);
//   const program = await load(fetch("app.wasm"), { ...media.imports(), ...access.imports() });
//   await media.start(program);
//
// and the program calls `u.use_page_reader(win)` (ui/access_web.nox).
//
// Each tree the program sends is mirrored as elements inside the window's
// canvas: a canvas's children are what readers read for it, and they are
// never drawn. They have ARIA roles, names and states; the canvas (which
// keeps the keyboard, so media's keys work as before) says which one has
// the focus with aria-activedescendant. A reader's click on an element, or
// a value it sets, is a request for the program's next frame.

// access.Role's order
const ROLES = [
    "application", "group", null, "heading", "button", "checkbox", "radio", "switch", "slider", "spinbutton",
    "textbox", "combobox", "listbox", "option", "table", "row", "cell", "columnheader", "tree", "treeitem",
    "menubar", "menu", "menuitem", "tablist", "tab", "tabpanel", "group", "dialog", "tooltip", "progressbar",
    "img", "link", "separator", "status", "img", "separator", "paragraph", "list", "alert",
];
const LABEL = 2, HEADING = 3, TREE = 18, TREE_ITEM = 19, TEXT_INPUT = 10, COMBO_BOX = 11, LIST_BOX = 12, LIST_ITEM = 13, MENU_ITEM = 22,
    STATUS = 33, PARAGRAPH = 36, LIST = 37;
// access.Action's order
const CLICK = 0, FOCUS = 1;
// flags (ui/access_web.nox)
const OFFSCREEN = 1, FOCUSABLE = 2, DISABLED = 4, VALUE = 8, PROTECTED = 16, MULTILINE = 32, READ_ONLY = 64,
    MODAL = 128, NUMBER = 256;

export class UiAccess {
    constructor(media) {
        this.media = media;
        this.windows = new Map();       // window id: { root, elements: Map(id -> element), asked: [] }
        this.wake = media.imports().media.media_window_wake;
    }

    imports() {
        const self = this;
        return {
            ui: {
                ui_access_update(window, address, length) {
                    const bytes = new Uint8Array(self.media.memory.buffer, address >>> 0, length >>> 0).slice();
                    self.update(window, bytes);
                },
                ui_access_take(window, out, capacity) {
                    const w = self.windows.get(window);
                    if (!w || w.asked.length === 0) return 0;
                    const r = w.asked.shift();
                    const text = r.text === undefined ? null : new TextEncoder().encode(r.text);
                    const n = 24 + (text ? text.length : 0);
                    if (n > capacity) return 0;
                    const view = new DataView(self.media.memory.buffer, out >>> 0, n);
                    view.setUint32(0, Number(r.id & 0xffffffffn), true);
                    view.setUint32(4, Number(r.id >> 32n), true);
                    view.setUint32(8, r.action, true);
                    view.setUint32(12, text ? 1 : 0, true);
                    view.setFloat64(16, r.number ?? 0, true);
                    if (text) new Uint8Array(self.media.memory.buffer, (out >>> 0) + 24, text.length).set(text);
                    return n;
                },
            },
        };
    }

    // A request for the program's next frame.
    ask(window, request) {
        const w = this.windows.get(window);
        if (!w) return;
        if (w.asked.length < 256) w.asked.push(request);
        this.wake(window);
    }

    // The tree the program sent (bytes as ui/access_web.nox writes them).
    update(window, bytes) {
        const mw = this.media.windows[window];
        if (!mw) return;
        let w = this.windows.get(window);
        if (!w) {
            w = { elements: new Map(), asked: [] };
            this.windows.set(window, w);
        }
        const canvas = mw.canvas;
        const nodes = read(bytes);
        const seen = new Set();
        const elementOf = [];
        // a tree item is one inside a tree (ARIA's rule); else a button that opens
        for (const n of nodes.list) n.inTree = n.role === TREE || (n.parent < nodes.list.length && nodes.list[n.parent].inTree === true);
        for (const [i, n] of nodes.list.entries()) {
            seen.add(n.id);
            if (i === 0) {
                // the window: the canvas itself
                canvas.setAttribute("role", "application");
                canvas.setAttribute("aria-label", n.name);
                elementOf.push(canvas);
                continue;
            }
            let e = w.elements.get(n.id);
            if (!e) {
                e = document.createElement("div");
                e.id = `ui-a11y-${window}-${n.id.toString(16)}`;
                const id = n.id;
                e.addEventListener("click", (ev) => { ev.preventDefault(); this.ask(window, { id, action: CLICK }); });
                e.addEventListener("focus", () => this.ask(window, { id, action: FOCUS }));
                w.elements.set(n.id, e);
            }
            this.describe(e, n, nodes.list[n.parent]);
            elementOf.push(e);
        }
        // in order, under their parents (moved only when they are not: a
        // reader's place in the page stays)
        const kids = nodes.list.map(() => []);
        for (const [i, n] of nodes.list.entries()) {
            if (i > 0) kids[n.parent].push(elementOf[i]);
        }
        for (const [i, want] of kids.entries()) {
            const parent = elementOf[i];
            const have = [...parent.children];
            if (have.length === want.length && have.every((e, k) => e === want[k])) continue;
            for (const e of want) parent.appendChild(e);
        }
        for (const [id, e] of w.elements) {
            if (!seen.has(id)) {
                e.remove();
                w.elements.delete(id);
            }
        }
        // the keyboard
        const focused = nodes.focus < nodes.list.length && nodes.focus > 0 ? elementOf[nodes.focus] : null;
        if (focused) canvas.setAttribute("aria-activedescendant", focused.id); else canvas.removeAttribute("aria-activedescendant");
        // a text field takes the keys in media's hidden textarea: it says what it is
        const input = mw.input;
        if (input) {
            const n = focused ? nodes.list[nodes.focus] : null;
            if (n && n.role === TEXT_INPUT) {
                input.removeAttribute("aria-hidden");
                input.setAttribute("aria-label", n.name);
                if (n.description) input.setAttribute("aria-description", n.description); else input.removeAttribute("aria-description");
                input.setAttribute("aria-multiline", n.flags & MULTILINE ? "true" : "false");
            } else {
                input.setAttribute("aria-hidden", "true");
            }
        }
    }

    // One node's element: its role, name and states.
    describe(e, n, parent) {
        const set = (name, value) => {
            if (value === null || value === undefined) { if (e.hasAttribute(name)) e.removeAttribute(name); }
            else if (e.getAttribute(name) !== String(value)) e.setAttribute(name, String(value));
        };
        let role = ROLES[n.role] ?? null;
        if (n.role === LIST_ITEM && parent && parent.role !== LIST_BOX && parent.role !== COMBO_BOX) role = "listitem";
        if (n.role === MENU_ITEM && n.toggle !== 0) role = "menuitemcheckbox";
        if (n.role === LIST) role = "list";
        if (n.role === TREE_ITEM && !(parent && parent.inTree)) role = "button";
        set("role", role);
        // text is read as text; the rest is named
        const plain = n.role === LABEL || n.role === PARAGRAPH || n.role === HEADING || n.role === STATUS;
        if (plain) {
            if (e.firstChild?.nodeType !== Node.TEXT_NODE || e.firstChild.data !== n.name) {
                const kids = [...e.children];
                e.textContent = n.name;
                for (const k of kids) e.appendChild(k);
            }
            set("aria-label", null);
        } else {
            set("aria-label", n.name || null);
            if (e.firstChild?.nodeType === Node.TEXT_NODE) e.firstChild.remove();
        }
        set("aria-description", n.description || null);
        set("aria-keyshortcuts", n.shortcut || null);
        set("aria-level", n.level > 0 && (n.role === HEADING || n.role === TREE_ITEM) ? n.level : null);
        set("aria-posinset", n.index > 0 && n.count > 0 ? n.index : null);
        set("aria-setsize", n.index > 0 && n.count > 0 ? n.count : null);
        set("aria-disabled", n.flags & DISABLED ? "true" : null);
        set("aria-readonly", n.role === TEXT_INPUT && n.flags & READ_ONLY ? "true" : null);
        set("aria-multiline", n.role === TEXT_INPUT ? (n.flags & MULTILINE ? "true" : "false") : null);
        set("aria-modal", n.flags & MODAL ? "true" : null);
        set("aria-hidden", n.flags & OFFSCREEN ? "true" : null);
        const toggle = n.toggle;            // none, off, on, mixed
        const pressable = n.role === 4;     // a toggle button
        set(pressable ? "aria-pressed" : "aria-checked", toggle === 0 ? null : toggle === 2 ? "true" : toggle === 3 ? "mixed" : "false");
        if (pressable) set("aria-checked", null);
        set("aria-expanded", n.expanded === 0 ? null : n.expanded === 2 ? "true" : "false");
        set("aria-selected", n.selected === 0 || n.role === 6 ? null : n.selected === 2 ? "true" : "false");
        if (n.role === 6 && n.selected !== 0) set("aria-checked", n.selected === 2 ? "true" : "false");
        set("tabindex", n.flags & FOCUSABLE ? "-1" : null);
        if (n.number) {
            set("aria-valuenow", n.number.value);
            set("aria-valuemin", n.number.min);
            set("aria-valuemax", n.number.max);
            set("aria-valuetext", n.flags & VALUE ? n.value : null);
        } else {
            for (const a of ["aria-valuenow", "aria-valuemin", "aria-valuemax", "aria-valuetext"]) set(a, null);
        }
        if (n.role === TEXT_INPUT || n.role === COMBO_BOX) {
            const shown = n.flags & PROTECTED ? "" : (n.value ?? "");
            if (e.firstChild?.nodeType !== Node.TEXT_NODE || e.firstChild.data !== shown) {
                if (e.firstChild?.nodeType === Node.TEXT_NODE) e.firstChild.remove();
                if (shown) e.prepend(document.createTextNode(shown));
            }
        }
        if (n.role === STATUS) set("aria-live", "polite");
        e.uiNode = n;
    }
}

// The bytes as nodes.
function read(bytes) {
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const decoder = new TextDecoder();
    let at = 0;
    const u32 = () => { const v = view.getUint32(at, true); at += 4; return v; };
    const f32 = () => { const v = view.getFloat32(at, true); at += 4; return v; };
    const f64 = () => { const v = view.getFloat64(at, true); at += 8; return v; };
    const text = () => { const n = u32(); const s = decoder.decode(bytes.subarray(at, at + n)); at += n; return s; };
    const count = u32();
    const focus = u32();
    const active = u32() !== 0;
    const list = [];
    for (let i = 0; i < count; i++) {
        const lo = u32(), hi = u32();
        const n = { id: (BigInt(hi) << 32n) | BigInt(lo) };
        n.parent = u32();
        n.role = u32();
        n.flags = u32();
        n.level = u32();
        n.index = u32();
        n.count = u32();
        n.rect = [f32(), f32(), f32(), f32()];
        n.toggle = (n.flags >> 9) & 3;
        n.expanded = (n.flags >> 11) & 3;
        n.selected = (n.flags >> 13) & 3;
        n.actions = (n.flags >> 16) & 0xff;
        n.number = n.flags & NUMBER ? { value: f64(), min: f64(), max: f64(), step: f64() } : null;
        n.name = text();
        n.value = text();
        n.description = text();
        n.shortcut = text();
        list.push(n);
    }
    return { list, focus, active };
}
