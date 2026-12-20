# ui

User interfaces for Nox programs: boxes, text, buttons, checkboxes,
sliders, text fields, lists that scroll. Drawn by the library itself, the
same on every system, in Nox down to the pixels: no Qt, GTK, Dear ImGui
or browser DOM underneath.

It is **immediate mode**: the program describes its whole UI every frame
from its own data, and a widget that answers says so where it is called.
There is nothing to create, connect or free, and the UI can't disagree
with the program's data. The layout is solved at the end of the frame (a
flexbox subset, as in Clay), so a row can be sized by what comes after it.
The look comes from a typed theme struct.

| Part | State |
|---|---|
| Layout: rows, columns, stacks; fit, grow, fixed, percent; min, max, padding, gap, alignment; wrapped text; scrolling | works |
| Widgets: label, caption, heading, paragraph, button, primary button, checkbox, slider, text field, scroll area, spacer, separator, panel | works |
| Keyboard: Tab and Shift+Tab move the focus; Space and Enter press; text fields edit with arrows, Home, End, Backspace, Delete (Ctrl: by words) | works |
| Text selection (Shift, Ctrl+A, mouse drag) and the clipboard (Ctrl+C, Ctrl+X, Ctrl+V), the system's through the media library | works |
| Drawing on the processor (for `media.Window.present`, or a picture), also in a page through the media library's canvas (`examples/web/`) | works |
| Drawing on the GPU (gpu: Vulkan, Direct3D 12, Metal, a page's WebGPU), the same picture as the processor's | works on Linux (lavapipe); page: next |
| Fonts: a built-in Inter at 14 px (no file needed), or any TrueType or OpenType font at any size, through media.text and a glyph atlas | works |
| More fonts and sizes beside the widgets' two (`Fonts.add`, `Font.face`), and picture fonts: glyphs drawn beforehand into a coverage picture, as games ship them, scaled to any size (`BitmapFont`, `Fonts.add_bitmap`) | works |
| High-DPI screens: layout in layout pixels, drawing at `scale` device pixels each, following the screen's (the media library's `.scale` events) | works |
| Tool widgets: panes split by a bar to drag, lists and tables that describe only the rows in view (sorting, column edges to drag, the keys), trees, menus in a bar, submenus, context menus, tabs | works |
| Floating boxes (out of the flow, above the rest: what menus are made of) | works |
| Double-click to select a word, multi-line editing, tooltips, dialogs, keys in menus, a grid layout | later |

Design choices: an immediate API with the layout solved late, a flexbox
subset, and a typed theme.

## Getting started

You need [Nox](https://github.com/Neperion/nox) (its README says how to
install it or build it from source with a C compiler) and a C compiler.
ui uses [media](https://github.com/Neperion/media) for windows, input,
the clipboard and fonts, and [gpu](https://github.com/Neperion/gpu) only
when it draws on the GPU (`ui_gpu.nox`). Its `build.nox` names both, at a
known commit, and Nox fetches them when it first builds ui.

## Use

Name ui in your program's `build.nox` (`nox fetch --save ui URL` with an
archive of a commit), then import it by name:

```nox
ui := import("ui");
ui_gpu := import("ui/ui_gpu.nox");      // to draw on the GPU
```

A program that uses media or gpu itself should name the same commits as
ui's `build.nox`, so that both use one copy (one `media.Event`, one
`gpu.Device`). To work on ui beside a program, point the program's entry
at a folder: `.ui = .{ .path = "../ui" }`.

### A frame

```nox
u := ui.Ui.new(allocator, ui.Theme.dark());
defer u mut&.drop();

// every frame, with the window's events
p := u mut&;
p.begin(win&.size(), events);
p.panel(.{ .width = .grow }, proc() {
    p.heading("Settings");
    p.row(.{ .gap = 8.0, .align_y = .center }, proc() {
        p.label("Name");
        if p.text_field("name"&, app.name mut&) { app.save() }   // Enter
    });
    _ = p.checkbox("Music", app.music mut&);
    _ = p.slider("volume"&, app.volume mut&, 0.0, 1.0);
    p.label(f"{app.files.len} files");
    if p.button_primary("Save") { app.save() }
});
list := p.end();
ui.render(list, p*.fonts mut&, pixels, width, height);
win mut&.present(pixels, width, height);
```

- Children are given as procedure literals. They see the procedure's
  locals (Nox's closures don't outlive the call), so the UI code reads the
  program's data directly.
- Text arguments take an f-string or a plain string (`builtin.Format`),
  formatted straight into the frame's text.
- A widget's id is its label (or name) under its box. Widgets made in a
  loop are told apart with `p.scope(i, proc() { ... })`.
- `p.busy()` is false when nothing happened in the frame: a program that
  only redraws on input can wait for the next event.

### Layout

Every box lays its children in a `.column` (the default), a `.row`, or a
`.stack` (on top of each other).

| `width`, `height` | Means |
|---|---|
| `.fit` (default) | as small as the content |
| `.grow` | the room left in the parent, shared with the other growing boxes (the smallest grow first) |
| `.{ .fixed = 120.0 }` | this many pixels |
| `.{ .percent = 0.25 }` | this share of the parent's inner size |

Plus `min_width`, `max_width`, `min_height`, `max_height`, `padding`
(`ui.Insets.all(8.0)`, `ui.Insets.xy(8.0, 4.0)`), `gap`, `align_x` and
`align_y` (`.start`, `.center`, `.end`), `fill`, `radius`, `border`,
`border_color`, `clip`. When there is too little room, the widest
children shrink first, down to their content's minimum (the longest word
of a wrapped paragraph).

### Fonts

`Ui.new` uses the built-in fonts: Inter at 14 pixels, regular and
semibold, its letters for Latin scripts kept inside the library
(`fonts/`, made by `tools/make_fonts.sh`), so a program needs no font file.
Any TrueType or OpenType font, at any size, can take their place. All are
read and drawn by the media library's media.text, through a glyph atlas:

```nox
regular := try std.fs.read_file(s, a, "Go-Regular.ttf"&);   // kept as long as the Ui
bold := try std.fs.read_file(s, a, "Go-Bold.ttf"&);
u mut&.set_fonts(ui.Fonts.load(a, regular, bold, 15.0).ok orelse ...);
```

### High-DPI screens

```nox
win := try media.Window.open(.{ .size = [720, 440], .scaled = true });   // 720 x 440 normal pixels
u.scale = win&.scale();     // device pixels a layout pixel: 1.5 on a screen at 150%
```

Sizes, the theme's measures and font sizes are layout pixels; the window's
size, its events and the draw list are device pixels. Glyphs are drawn at
the device size (sharp, not stretched); borders keep whole device pixels.
`begin` follows the window's `.scale` events (another monitor, the page's
zoom) by itself.

### Clipboard

Without more, copies and pastes stay inside the Ui. To use the system's
clipboard, give the Ui the window's:

```nox
u.clipboard = ui.Clipboard.window(win mut&);    // the window must not move
```

A program without a `media.Window` can give its own `ui.Clipboard`
(`ctx`, plus `set` and `get` procedures, as `std.mem.Allocator` is made).
`u.copy(text)` and `u.paste()` are there for widgets of its own. Pasting
into a one-line field turns line breaks and tabs into spaces. In a page,
`paste` gives the text of the last paste on the canvas (the media library's
rule), which is there when Ctrl+V arrives.

### Drawing on the GPU

`ui_gpu.nox` draws a frame with gpu (which sits next to ui). It is
apart from `ui.nox` because gpu needs wgpu-native to build on the
desktop; a program drawing on the processor doesn't.

```nox
ui_gpu := import("../ui/ui_gpu.nox");
r := ui_gpu.Renderer.new(allocator, device, format);   // a surface's format, say
...each frame:
list := u mut&.end();
encoder := device.encoder();
r mut&.draw(list, u*.fonts mut&, encoder, view, width, height, u*.theme.background);
device.queue.submit([encoder.finish()]&);
```

One pipeline draws every rectangle and glyph as an instanced quad; the
rounded corners and borders are worked out per pixel exactly as the
processor's renderer does it, glyphs come from an atlas texture filled as
they are first drawn, clips are scissor rectangles. Both renderers make the
same picture (`tests/render_gpu_test.nox` checks it to within one level a
channel). With an sRGB format blending happens on linear colours, which
thins text a little: `.bgra8unorm` instead of `.bgra8unorm_srgb` keeps the
processor's look (`examples/settings_gpu.nox` does that).

### Theme

```nox
theme := ui.Theme.dark();               // or .light()
theme.accent = ui.rgb(0xe5534b);
theme.button.radius = 2.0;
u := ui.Ui.new(allocator, theme);
// or for one button:
if p.button_styled("Delete", danger_style) { ... }
```

### Widgets

| Call | Returns |
|---|---|
| `label(f)`, `caption(f)`, `heading(f)`, `paragraph(f)` | |
| `button(f)`, `button_primary(f)`, `button_styled(f, style)` | true when clicked (or Enter or Space with the focus) |
| `checkbox(f, *mut bool)` | true when it changed |
| `slider(name, *mut f32, lo, hi)` | true when it changed (dragged, or arrows with the focus) |
| `text_field(name, *mut String)` | true when Enter is pressed in it |
| `text_field_font(name, *mut String, Font)` | the same, in a face of its own |
| `text_field_element(name, *mut String, Font)` | the same, and its element (for `color_text`) |
| `label_element(f, Font, Color)` | a label's element (for `color_text`) |
| `color_text(element, marks)` | colours an element's text: each `TextMark{ at, color }` from byte `at` on |
| `row`, `column`, `layers`, `box`, `panel` | |
| `scroll(name, box, body)` | |
| `spacer()`, `separator()`, `scope(key, body)` | |
| `tabs(name, names, *mut usize)` | true when another tab was picked |

### Tool widgets

What an editor or a file manager is made of (`ui/tools.nox`; the example
`examples/tools.nox` has them all):

```nox
u.menu_bar(proc() {
    u.menu("File", proc() {
        if u.menu_item("Save", "Ctrl+S"&) { save() }        // the program handles the keys
        u.menu("Open recent", proc() { ... });              // a submenu
        u.separator();
        if u.menu_item("Quit") { quit() }
    });
});
u.split("files"&, .row, 200.0, proc() {                    // panes side by side, the bar between them dragged
    _ = u.tree("src", proc() {                              // opens and closes with a click
        if u.tree_item("main.nox", picked == 0) { picked = 0 }
    });
}, proc() {
    got := u.table("symbols"&, .{ .width = .grow, .height = .grow }, columns&[..], rows, selected mut&, sort mut&, proc(r: usize, c: usize) {
        u.label(f"{cell_text(r, c)}");
    });
    if got.sorted { sort_rows() }                           // a click on a column's name
    u.context_menu(proc() { ... });                         // the right button over the pane
});
```

| Call | Returns |
|---|---|
| `split(name, .row or .column, size, first, second)` | |
| `list(name, box, count, *mut ?usize, row)` | a `Pick`: `changed` (a click, the arrows, Page Up/Down, Home, End), `activated` (Enter) |
| `table(name, box, columns, count, *mut ?usize, *mut Sort, cell)` | a `Pick`, and `sorted`: sort the rows again (the table shows them, the program sorts them) |
| `tree(f, body)`, `tree_item(f, selected)` | true when clicked |
| `menu_bar(body)`, `menu(f, body)`, `menu_item(f, shortcut)`, `context_menu(body)` | `menu_item`: true when clicked (the menus close) |

Lists and tables describe only the rows in view, between two spacers: a
list of a million rows costs what a screenful costs. The Ui keeps what is
the view's own (where a bar was dragged, a column's width, which nodes are
open, the scroll); what is the program's (the selection, the sort) is
passed by pointer.

Menus are floating boxes: `Box.float` takes a box out of its parent's flow
and draws it above the rest, against the parent's box (`fx`, `fy`: 1 is
just right of it or below it) or the window's corner, moved back inside
the window when it would stick out. Nothing under a floating box gets the
pointer. A left click outside the open menus closes them and does nothing
else; Escape closes the last one.

New widgets are written the same way, with `open`, `leaf`, `close`,
`press` (what the pointer did to an element), `focusable`, `recall` and
`remember` (what to keep between frames), and `deco` (a rectangle placed
against an element's final box: a knob, a cursor).

## Layout of the repository

- `ui.nox`: what programs import.
- `ui/types.nox`: `Color`, `Rect`, `Insets`, `Size`, `Box`, the draw list.
- `ui/clipboard.nox`: `Clipboard.window`, the system clipboard through a `media.Window`.
- `ui/core.nox`: `Ui`: a frame's elements, input, ids, widget memory, the layout, the draw list.
- `ui/widgets.nox`: the widgets (methods of `Ui`).
- `ui/tools.nox`: split panes, lists, tables, trees, menus, tabs.
- `ui/theme.nox`: `Theme`, `ButtonStyle`, the dark and light themes.
- `ui/font.nox`: `Fonts`: the built-in fonts (`fonts/Inter-*-ui.otf`, made by `tools/make_fonts.sh`) or others, through media.text.
- `ui/render_cpu.nox`: draws a draw list into `0xRRGGBB` pixels.
- `ui_gpu.nox`, `ui/render_gpu.nox`, `ui/render_gpu.wgsl`: draws a draw list with the GPU (gpu).
- `examples/demo.nox`: a settings panel and a list, used by the example and the tests.
- `examples/settings.nox`: the demo in a window, drawn on the processor.
- `examples/settings_gpu.nox`: the same, drawn by the GPU.
- `examples/tools_demo.nox`: a tool's UI (menus, a tree, a table, a log), used by its example and the tests.
- `examples/tools.nox`: that in a window.
- `examples/page.nox`, `examples/web/`: both demos under two tabs, in a page.

## Tests

From the repository's root, with the media library (`media`) next to it:

```sh
nox run tests/layout_test.nox     # sizes, places, wrapping, as numbers
nox run tests/input_test.nox      # clicks, typing, a drag, the wheel, Tab, replayed as events
nox run tests/tools_test.nox      # menus, the table, the tree, the bars, the log, replayed as events (and pictures)
nox run tests/render_test.nox     # the demo drawn into /tmp/ui-builtin.png and /tmp/ui-truetype.png (or the directory after --)
nox run tests/render_gpu_test.nox WGPU_FLAGS    # the GPU's pictures against the processor's (gpu next to it too)
```

In a page: `nox build --target wasm32-freestanding -O fast examples/page.nox -o examples/web/page.wasm`,
then serve `examples/web/` with the media library's `js/media.js` and the compiler's `lib/js/nox.js` beside it.

WGPU_FLAGS are wgpu-native's, as in gpu's README. Without a GPU, Mesa's
lavapipe (`VK_ICD_FILENAMES=.../lvp_icd.json`) runs them on the processor.

On Linux without a screen: `Xvfb :7 &`, `DISPLAY=:7 nox run examples/settings.nox`,
input with `xdotool`.

## Licence

MIT, as Nox. The built-in font is Inter (The Inter Project Authors),
under the SIL Open Font License 1.1: `fonts/OFL.txt`.
