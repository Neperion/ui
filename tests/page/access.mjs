// Runs examples/access.nox in headless Chrome with js/ui-access.js and
// checks what the browser tells screen readers (its accessibility tree,
// as Chrome's DevTools protocol gives it): roles, names, states, the
// focus, and that clicking an element (as a reader does) presses it.
// Needs Playwright (PLAYWRIGHT: where its index.mjs is, else the package
// `playwright`) and a Chrome (CHROME: its path, else Playwright's own).
//
//   nox build --target wasm32-freestanding -O fast examples/access.nox -o /tmp/access.wasm
//   node tests/page/access.mjs NOX.JS /tmp/access.wasm
//
// NOX.JS: the compiler's lib/js/nox.js. The media library sits next to
// ui (its js/ folder is served). Exits 1 if a check failed.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const [noxPath, program] = process.argv.slice(2);
const { chromium } = await import(process.env.PLAYWRIGHT ?? "playwright");
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "../..");
const ORIGIN = "http://localhost";

const PAGE = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>ui access</title>
<style>html, body { margin: 0; height: 100%; } #app { position: fixed; inset: 0; }</style></head>
<body><div id="app"></div>
<script type="module">
import { Media } from "./media.js";
import { UiAccess } from "./ui-access.js";
import { load } from "./nox.js";
const media = new Media(document.getElementById("app"));
const access = new UiAccess(media);
const program = await load(fetch("access.wasm"), { ...media.imports(), ...access.imports() });
await media.start(program);
</script></body></html>`;

const files = new Map([
    ["/page.html", ["text/html", Buffer.from(PAGE)]],
    ["/nox.js", ["text/javascript", fs.readFileSync(noxPath)]],
    ["/ui-access.js", ["text/javascript", fs.readFileSync(path.join(root, "js/ui-access.js"))]],
    ["/media.js", ["text/javascript", fs.readFileSync(path.join(root, "../media/js/media.js"))]],
    ["/media-sound.js", ["text/javascript", fs.readFileSync(path.join(root, "../media/js/media-sound.js"))]],
    ["/access.wasm", ["application/wasm", fs.readFileSync(program)]],
]);

const browser = await chromium.launch({ executablePath: process.env.CHROME, headless: true, args: ["--no-sandbox", "--force-renderer-accessibility"] });
const page = await browser.newPage({ viewport: { width: 800, height: 680 } });
page.on("pageerror", (e) => console.log(`[page error] ${e.message}`));
await page.route(`${ORIGIN}/**`, (route) => {
    const file = files.get(new URL(route.request().url()).pathname);
    if (!file) return route.fulfill({ status: 404, body: "" });
    return route.fulfill({ status: 200, contentType: file[0], body: file[1] });
});
await page.goto(`${ORIGIN}/page.html`);
await page.waitForFunction(() => document.querySelector("canvas")?.querySelector("[role=button]"), null, { timeout: 20000 });
const cdp = await page.context().newCDPSession(page);
await cdp.send("Accessibility.enable");

let fails = 0;
const ok = (cond, what) => {
    console.log(`${cond ? "ok  " : "FAIL"} ${what}`);
    if (!cond) fails++;
};
const value = (v) => v?.value?.value ?? v?.value;
// the browser's tree: role and name of each node, with its properties
const tree = async () => {
    const { nodes } = await cdp.send("Accessibility.getFullAXTree");
    return nodes.filter((n) => !n.ignored).map((n) => {
        const props = {};
        for (const p of n.properties ?? []) props[p.name] = p.value?.relatedNodes ? p.value.relatedNodes.map((r) => r.backendDOMNodeId) : value(p);
        return { role: value(n.role), name: value(n.name), description: value(n.description), value: value(n.value), props, dom: n.backendDOMNodeId };
    });
};
const find = (nodes, role, name) => nodes.find((n) => n.role === role && (name === undefined || n.name === name));
const status = () => page.evaluate(() => [...document.querySelectorAll("canvas div")].map((e) => e.firstChild?.nodeType === 3 ? e.firstChild.data : "").find((t) => t.startsWith("saves ")) ?? "");
const settle = () => page.waitForTimeout(250);
const click = (role, name) => page.evaluate(([role, name]) => {
    const e = [...document.querySelectorAll(`canvas [role=${role}]`)].find((e) => e.getAttribute("aria-label") === name);
    e?.click();
    return !!e;
}, [role, name]);

let t = await tree();
ok(find(t, "application", "ui access") !== undefined, "the canvas is an application named \"ui access\"");
const save = find(t, "button", "Save");
ok(save !== undefined, "a button named Save");
ok(save?.description === "Writes the file", `its tooltip is its description: ${JSON.stringify(save?.description)}`);
ok(find(t, "heading", "Screen reader check")?.props.level === 1 || find(t, "heading", "Screen reader check") !== undefined, "the heading is a heading");
ok(find(t, "checkbox", "I agree")?.props.checked === "false", "a check box, not checked");
ok(find(t, "switch", "Wi-Fi") !== undefined, "a switch");
const vol = find(t, "slider", "Volume");
ok(vol !== undefined && Number(vol.props.valuemax) === 1 && vol.value !== undefined, `a slider with its range and value: ${JSON.stringify(vol?.value)}`);
ok(find(t, "spinbutton", "Size") !== undefined, "a spin button");
const name = find(t, "textbox", "Name");
ok(name !== undefined && name.description !== undefined, "a text box with its hint");
ok(find(t, "combobox", "Fruit")?.props.expanded === false, "a combo box, collapsed");
ok(find(t, "tablist", "Pages") !== undefined && find(t, "tab", "General")?.props.selected === true, "tabs, the first selected");
ok(find(t, "listbox", "Files") !== undefined && find(t, "option", "report 1.txt") !== undefined, "a list box of options");
ok(find(t, "menubar") !== undefined && find(t, "menuitem", "File")?.props.expanded === false, "a menu bar with File, collapsed");
ok(find(t, "progressbar") !== undefined, "a progress bar");
ok(find(t, "button", "Folders")?.props.expanded === false, "a tree item outside a tree: a button that opens, collapsed");

ok(await click("button", "Save"), "clicking the Save element");
await settle();
ok((await status()).includes("saves 1"), `presses it: ${await status()}`);
await click("checkbox", "I agree");
await settle();
t = await tree();
ok((await status()).includes("agree yes") && find(t, "checkbox", "I agree")?.props.checked === "true", "a click ticks the check box, and it says checked");
await click("tab", "Network");
await settle();
t = await tree();
ok((await status()).includes("tab 1") && find(t, "tab", "Network")?.props.selected === true, "a click picks a tab");
await click("menuitem", "File");
await settle();
t = await tree();
ok(find(t, "menuitem", "Open") !== undefined, "a click opens the File menu");
// the keyboard: Tab moves the focus, and the browser says where it is
await page.focus("canvas");
await page.keyboard.press("Escape");
await settle();
await page.keyboard.press("Tab");
await settle();
const focused = await page.evaluate(() => {
    const c = document.querySelector("canvas");
    const id = c.getAttribute("aria-activedescendant");
    return id ? document.getElementById(id)?.getAttribute("aria-label") : null;
});
ok(focused !== null && focused !== undefined, `Tab gives an element the focus: ${focused}`);
t = await tree();
const app = find(t, "application", "ui access");
const f = t.find((n) => n.dom === app?.props.activedescendant?.[0]);
ok(app?.props.focused === true && f !== undefined && f.name === focused, `the browser's tree has it as the active descendant: ${f?.role} ${JSON.stringify(f?.name)}`);
console.log(`final status: ${await status()}`);
console.log(fails === 0 ? "all passed" : `${fails} failed`);
await browser.close();
process.exit(fails === 0 ? 0 : 1);
