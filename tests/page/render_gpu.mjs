// Runs tests/render_gpu_test.nox in headless Chrome: WebGPU's pictures
// against the processor's, in a page. Needs Playwright (PLAYWRIGHT: where
// its index.mjs is, else the package `playwright`) and a Chrome with
// WebGPU and JSPI (CHROME: its path, else Playwright's own).
//
//   nox build --target wasm32-freestanding -O fast tests/render_gpu_test.nox -o /tmp/t.wasm --js /tmp/t.js
//   node tests/page/render_gpu.mjs NOX.JS /tmp/t.wasm
//
// NOX.JS: the compiler's lib/js/nox.js. The media library and gpu sit
// next to ui (their js/ folders are served). Exits 1 if the test failed.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const [noxPath, program] = process.argv.slice(2);
const { chromium } = await import(process.env.PLAYWRIGHT ?? "playwright");
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "../..");
const ORIGIN = "http://localhost";

const PAGE = `<!doctype html>
<script type="module">
import { Gpu } from "./gpu.js";
import { Media } from "./media.js";
window.run = async () => {
    const out = [];
    const decoder = new TextDecoder();
    const { load } = await import("./test.js");
    const gpu = new Gpu({ log: (text) => out.push(text + "\\n") });
    const media = new Media(document.body);
    const program = await load(fetch("test.wasm"), { ...media.imports(), ...gpu.imports() }, { write: (bytes) => out.push(decoder.decode(bytes)) });
    gpu.attach(program);
    let code;
    try {
        code = await program.runMain();
    } catch (e) {
        out.push("error: the program stopped: " + e.message + "\\n");
        code = 134;
    }
    return { code, output: out.join("") };
};
window.ready = true;
</script>`;

const files = new Map([
    ["/page.html", ["text/html", Buffer.from(PAGE)]],
    ["/nox.js", ["text/javascript", fs.readFileSync(noxPath)]],
    ["/gpu.js", ["text/javascript", fs.readFileSync(path.join(root, "../gpu/js/gpu.js"))]],
    ["/media.js", ["text/javascript", fs.readFileSync(path.join(root, "../media/js/media.js"))]],
    ["/media-sound.js", ["text/javascript", fs.readFileSync(path.join(root, "../media/js/media-sound.js"))]],
    ["/test.wasm", ["application/wasm", fs.readFileSync(program)]],
    ["/test.js", ["text/javascript", fs.readFileSync(program.replace(/\.wasm$/, ".js"))]],
]);

const browser = await chromium.launch({
    executablePath: process.env.CHROME,
    headless: true,
    args: ["--enable-unsafe-webgpu", "--enable-unsafe-swiftshader", "--no-sandbox"],
});
const page = await browser.newPage();
page.on("pageerror", (e) => console.log(`[page error] ${e.message}`));
await page.route(`${ORIGIN}/**`, (route) => {
    const file = files.get(new URL(route.request().url()).pathname);
    if (!file) return route.fulfill({ status: 404, body: "" });
    return route.fulfill({ status: 200, contentType: file[0], body: file[1] });
});
await page.goto(`${ORIGIN}/page.html`);
await page.waitForFunction(() => window.ready === true);
const { code, output } = await page.evaluate(() => window.run());
process.stdout.write(output);
await browser.close();
process.exit(code === 0 ? 0 : 1);
