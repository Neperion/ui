# ui

User interfaces for Nox programs: boxes, text, buttons, checkboxes,
sliders, text fields, dropdowns, dialogs, lists that scroll, pictures,
icons and canvases to draw in. Drawn by the library itself, the
same on every system, in Nox down to the pixels: no Qt, GTK, Dear ImGui
or browser DOM underneath.

[neperion.github.io/ui](https://neperion.github.io/ui/) has every widget
running beside its code, which you can change in the page,
[tutorials](https://neperion.github.io/ui/tutorials/) that make small programs
step by step, and a [reference](https://neperion.github.io/ui/reference/) of
every name.

It is **immediate mode**: the program describes its whole UI every frame
from its own data, and a widget that answers says so where it is called.
There is nothing to create, connect or free, and the UI can't disagree
with the program's data. The layout is solved at the end of the frame (a
flexbox subset, as in Clay), so a row can be sized by what comes after it.
The look comes from a typed theme struct.

| Part | State |
|---|---|
| Layout: rows, columns, stacks; fit, grow, fixed, percent; min, max, padding, gap, alignment; wrapped text; scrolling | works |
| Widgets: label, caption, heading, paragraph, button, primary button, checkbox, slider, text field, text area, scroll area, spacer, separator, panel | works |
| Keyboard: Tab and Shift+Tab move the focus; Space and Enter press; text fields edit with arrows, Home, End, Backspace, Delete (Ctrl: by words), undo and redo | works |
| Text selection (Shift, Ctrl+A, mouse drag, Shift+click) and the clipboard (Ctrl+C, Ctrl+X, Ctrl+V), the system's through the media library | works |
| Text editing: carets that step over whole characters (an accented letter, an emoji, a flag), double and triple clicks (word, line), hints, passwords, read-only fields, a length limit; text areas that wrap, scroll and describe only the lines in view | works (double and triple clicks: once media reports them) |
| Input methods (Chinese, Japanese, Korean): the text being composed drawn at the caret, the choices placed beside it; the pointer's shape (an I-beam over text, arrows over the bars to drag), through `Ui.use_window` | works |
| Drawing on the processor (for `media.Window.present`, or a picture), also in a page through the media library's canvas (`examples/web/`) | works |
| Drawing on the GPU (gpu: Vulkan, Direct3D 12, Metal, OpenGL, a page's WebGPU), the same picture as the processor's | works (checked on Linux with Mesa's Vulkan and OpenGL on the processor, in Chrome's WebGPU) |
| Pictures (`Ui.add_image`, a `media.image` picture), scaled, tinted, rounded, part of one; 18 built-in icons drawn as lines at any size, icon buttons; a canvas to draw lines, shapes, circles, arcs, pictures and text in; soft shadows and gradients on any box | works |
| A texture of the program's in place of a picture on the GPU (a game's view in a panel: `Renderer.show`) | works |
| Lines broken where Unicode's rules allow it, in any script (Japanese has no spaces, `well-known` breaks after its hyphen, `10 000 €` nowhere it shouldn't); a word too wide for its box is cut between two characters; texts measured once, however many frames show them | works |
| Fonts: a built-in Inter at 14 px (no file needed), or any TrueType or OpenType font at any size, through media.text and a glyph atlas | works |
| More fonts and sizes beside the widgets' two (`Fonts.add`, `Font.face`), and picture fonts: glyphs drawn beforehand into a coverage picture, as games ship them, scaled to any size (`BitmapFont`, `Fonts.add_bitmap`) | works |
| High-DPI screens: layout in layout pixels, drawing at `scale` device pixels each, following the screen's (the media library's `.scale` events) | works |
| Tool widgets: panes split by a bar to drag, lists and tables that describe only the rows in view (sorting, column edges to drag, the keys), trees, menus in a bar, submenus, context menus, tabs | works |
| Floating boxes (out of the flow, above the rest: what menus are made of) | works |
| Everyday widgets: tooltips, dialogs and message boxes, dropdowns (typing jumps), radio buttons, toggle switches, number fields (drag or type), progress bars, spinners, links, sections that open and close, toasts; disabled widgets (`Ui.enabled`) | works |
| Layout beyond rows: grids (cells line up across rows), rows that wrap, boxes that keep their shape (`aspect`) | works |
| Scrolling both ways: the wheel (Shift or a sideways wheel: across), bars to drag and to click a page at a time, Page Up and Down, Home and End, sticky headers, the keyboard's widget kept in view, touch-style dragging with a fling (`Ui.touch_scroll`) | works |
| Motion: hover and press fades, pop-ups, dialogs and tips that fade in, trees and sections that unfold, `Ui.ease` for a program's own; all off with `Ui.motion = false` | works |
| A style per widget kind (fields, checkboxes, radio buttons, toggles, sliders, tabs, rows) and theme files read when the program runs (`Theme.read`, `Theme.write`) | works |
| Keyboard and gamepad reach: the arrows move the focus to the nearest widget that way; a gamepad's D-pad and stick do too (repeating while held), A presses, B goes back, the shoulder buttons (and Ctrl+Page Up/Down) switch tabs; trees open and close with the keys | works (gamepads: checked with made-up events) |
| Over a game, a map or a drawing of the program's own: each event goes to the one it is meant for, a key or a button is let go where it was pressed, and Tab, Space, the arrows and a gamepad stay the program's (`Ui.overlay`, `Ui.unhandled`) | works |
| Keys in menus: Alt alone or F10 opens the bar, the arrows walk the items and the menus, Enter (or A) picks; the shortcuts that menu items list do what the items do | works |
| Characters the font hasn't (Chinese, Japanese, Korean, emoji, Greek...) from fallback fonts: the system's, found the first time one is missing, or the program's own (`Fonts.add_fallback`); emoji and other colour glyphs drawn in colour by both renderers | works |
| Shaping (Arabic joining, marks on letters, emoji sequences, the Indic scripts' conjuncts and reordering) and lines that mix directions (Hebrew, Arabic), in measuring, drawing and text fields | works |
| Variable fonts: a face anywhere on its axes (`Fonts.vary`), or moved where it is (`Fonts.set_variations`, for a slider) | works |
| Rich text: stretches in fonts, sizes and colours of their own, underlined, struck through, highlighted, links that take clicks, wrapped together (`Ui.rich_open`, `Ui.span`, `Ui.rich_close`); faux italics for families without one (`Fonts.slanted`) | works |
| Markdown (`Ui.markdown`): headings, emphasis, code, code blocks, links (inline, references, `<autolinks>`, bare ones), lists inside lists, tasks, quotes, tables, rules | works |
| ui's own words (a text field's menu, `Ui.confirm`) from a table the program replaces, in code or from a file (`Words.read`) | works |
| Screen readers: every widget says its role, name, value and states, and takes what a reader asks (press, toggle, set a value or a text, pick, open, focus); UI Automation on Windows (Narrator, NVDA, JAWS), AT-SPI on Linux (Orca), NSAccessibility on macOS (VoiceOver), ARIA in a page | works (Windows: checked with UI Automation's client on a PC; Linux: a real AT-SPI registry and Orca's speech log; page: Chrome's accessibility tree); macOS: a window on an Apple silicon Mac asked as VoiceOver asks it, not yet listened to; x86-64 built only |
| The system's look settings: text size, high contrast, less motion (`Ui.use_look`, followed by itself after `use_window`) | works |
| Drag and drop between any two elements (a kind and a value carried; targets that light up or show where it goes; Escape gives up), files and text dropped from other programs on the box under the pointer, the system's file dialogs and links (`Ui.choose_file`, `Ui.open_link`) | works |
| Docking: panes as tabs in groups split by bars; tabs dragged onto other tabs, a group's edges or its middle, or anywhere else to float; the layout written to text and read back (`Dock`, `Ui.dock`) | works |
| Pop-ups in windows of their own: menus, dropdown lists, context menus and tooltips that may reach outside the window (`Ui.popup_windows`, `PopupWindows`) | works (checked on X11; Windows and Wayland through media's popup windows, not tried) |
| Tools for the program's makers: an inspector of the frame (its elements, their boxes, what the frame cost) with an item picker (`Ui.inspector`), a test driver that finds widgets by role and name and drives them (`Driver`), a widget gallery (`examples/gallery.nox`) | works |

Design choices: an immediate API with the layout solved late, a flexbox
subset, and a typed theme.

## Getting started

You need [Nox](https://github.com/Neperion/nox) (its README says how to
install it or build it from source) and a C compiler. On Linux, windows
need `libwayland-dev libxcb1-dev libasound2-dev`. In your program's folder:

```sh
nox fetch --save ui https://github.com/Neperion/ui/archive/COMMIT.tar.gz
```

COMMIT is the newest one of [ui's page](https://github.com/Neperion/ui/commits/main).
This downloads it, with [media](https://github.com/Neperion/media) that
opens its windows, and writes it into the program's `build.nox`. Then, in
`counter.nox`:

```nox
std := import("std.nox");
using std.prelude;
ui := import("ui");

// The program's own data
Counter := struct { clicks: i32 = 0 };

// What the window shows, from that data: called for each frame
Counter.show := proc(this: *mut Self, u: *mut ui.Ui) {
    u.panel(.{ .width = .grow, .height = .grow, .align_x = .center, .align_y = .center }, proc() {
        u.label(f"Clicked {this*.clicks} times");
        if u.button_primary("Click me") { this*.clicks += 1 }
    });
};

main := proc() -> Result(ui.MediaError) {
    static counter: Counter = .{ };
    return ui.run(.{ .title = "Counter"&, .size = [320, 160] }, counter mut&, Counter.show);
};
```

`nox run counter.nox` opens a window with a button that counts its clicks,
light or dark as the desktop is. The same program runs in a page.

[Everyday tasks](https://github.com/Neperion/ui/blob/main/docs/everyday.md) has a whole program for each thing
programs with a user interface do: a form, a long table to search and sort,
a menu with files to open and save, work that takes long. The
[tutorials](https://neperion.github.io/ui/tutorials/) go step by step, and
`examples/` has a program for each part of ui: `nox run
examples/gallery.nox`, in a clone of this repository, shows every widget
with the call that makes it.

## Use

```nox
ui := import("ui");
ui_gpu := import("ui/ui_gpu.nox");      // to draw on the GPU
```

A program that draws on the GPU names [gpu](https://github.com/Neperion/gpu)
in its `build.nox` too, at the commit in ui's `build.nox`. To work on ui
beside a program, point the program's entry at a folder:
`.ui = .{ .path = "../ui" }`.

### A window

`ui.run(options, state, show)` opens a window and calls `show(state, u)` for
each frame until it is closed. It draws when something happened, sixty times
a second at most while something moves, and sleeps otherwise.

- `RunOptions`: `title`, `size`, `min_size`, `resizable`, `theme` (null: light
  or dark as the desktop, and with it when it changes), `fonts`,
  `popup_windows` (menus that reach outside the window), `app_id`,
  `allocator`.
- `u.window` is the window: `u*.window?.set_title("notes.txt"&)`, the full
  screen, its icon, and `wake()`, which a thread calls when it has something
  new to show.
- `u.closing` is true in the frame where the person closes the window. Set it
  to false to keep it open (to ask about work that isn't saved), or to true
  to end the program.
- `u.wake(u*.now + 1.0)`, in every frame, asks for one at least each second
  even if nothing happens (a clock).
- In a page `run` returns at once, so `state` is a `static`, and `run` is the
  last thing `main` does.

### A loop of your own

A game draws all the time, and its user interface goes over its picture. It
has its own loop, and needs `media` in its `build.nox` too, at the commit
that ui uses itself, so that both talk about the same window:

```sh
nox fetch --save media https://github.com/Neperion/media/archive/525842538eb2749d208d341b3ffd9d6d0ee94da5.tar.gz
```

```nox
std := import("std.nox");
using std.prelude;
media := import("media");
ui := import("ui");

main := proc() -> Result(media.MediaError) {
    a := std.heap.allocator;
    win := try media.Window.open(.{ .title = "Game"&, .size = [480, 270], .scaled = true });
    defer win mut&.close();
    u := ui.Ui.new(a, ui.Theme.dark());
    defer u mut&.drop();
    u.theme.background = ui.CLEAR;                  // the game shows through
    u mut&.use_window(win mut&);                    // the clipboard, the pointer's shape
    pixels: List(u32) = .{ };
    defer pixels mut&.drop(a);
    speed: f32 = 0.3;
    way: f32 = 0.0;
    events: [64]media.Event = undefined;

    while true {
        got := win mut&.poll(events mut&[..]);
        for e: in got {
            if e* == .quit { return .ok }
        }
        size := win&.size();
        if pixels mut&.resize(a, usize.from(size[0]) * usize.from(size[1])) == .err { return .out_of_memory }

        // the game's picture
        way += speed * 10.0;
        for p: in pixels.elems, i: usize in 0.. {
            p* = 0x2a4d3a if (i % usize.from(size[0]) + usize.from(way)) / 40 % 2 == 0 else 0x31593f;
        }

        // the user interface over it
        u.scale = win&.scale();
        u mut&.begin(size, got);
        u mut&.panel(.{ .width = .{ .fixed = 200.0 } }, proc() {
            u mut&.label("Speed");
            _ = u mut&.slider("speed"&, speed mut&, 0.0, 1.0);
        });
        list := u mut&.end();
        ui.render(list, u.fonts mut&, pixels.elems, size[0], size[1]);
        win mut&.present(pixels.elems, size[0], size[1]);
        _ = std.time.sleep(std.Stream.blocking(), 8_000_000);
    }
};
```

A program that draws only when something happened asks `u.busy()` whether
the Ui wants another frame at once, and `u.due()` how long until it wants
one (a tooltip); `ui.run` does that.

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
- ui knows a widget from one frame to the next by its label (or name), and
  the second one with that label by being the second: two "Delete" buttons
  are two buttons, and a message that appears above a form takes the
  keyboard from no field.
- A label that changes needs a key, or a press that began under the old
  label is lost: `p.button(f"Send ({n})", "send"&)`. Every widget with a
  label takes one, last.
- Items that come and go while someone types in them need a scope each:
  `p.scope(item.id, proc() { ... })`. In debug builds ui says so when one
  goes under the typing (`p.on_mistake`), and draws a red edge around two
  elements that were given one id.
- `p.busy()` is false when nothing happened in the frame: a program that
  only redraws on input can wait for the next event.
- Hand `begin` all the events there are. Each does what it would have done
  alone: no click is lost and no key goes to the wrong field, however slow
  the frame before was. When two can't share a frame (a press and its
  release, a Tab and what is typed after it), the second waits for the next
  one, and `busy()` is true until all had their turn. So draw another frame
  when `busy()` says so before waiting for events.

### Layout

Every box lays its children in a `.column` (the default), a `.row`, a
`.stack` (on top of each other), or a `.grid` of `columns` columns, row
after row, where each column is as wide as its widest cell and each row as
tall as its tallest. A `.row` with `wrap = true` goes on to the next line
when it is full (tags, a toolbar that is too narrow).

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
of a wrapped paragraph). `aspect` (width over height) makes a box's height
follow its width: a picture, a video, a square.

A box with `scroll` (or `Ui.scroll`) scrolls up and down, with
`scroll_x` sideways, with both both ways; each shows a bar when its
content doesn't fit. A child with `sticky = true` stays at the top of the
box while its part is in view (a table's header). Tab to a widget out of
view scrolls the boxes around it to show it.

### Motion

Hovered and pressed widgets fade between their colours, pop-ups and
dialogs fade in, trees and sections unfold. `u.ease(key, target, seconds)`
moves a number of the program's own toward `target` over `seconds`, and
asks for frames while it moves; `u.appear(element)` fades a floating box
in; `u.unfold(key, open, box, body)` opens and closes `body` smoothly. With
`u.motion = false` (people who ask their system for less motion, tests),
everything is where it goes at once.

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

A character the font hasn't comes from a fallback font. The first time
one is missing, ui looks for the system's fallback fonts by name (media.text's
`system_fonts`: Microsoft YaHei, Yu Gothic, Malgun Gothic, Segoe UI Emoji on
Windows; PingFang, Apple Color Emoji on macOS; Noto CJK, Noto Color Emoji,
WenQuanYi, DejaVu on Linux...), and reads one the first time a character
may be in it: the one meant for the character's script first. Emoji come
in colour (CBDT, sbix and COLR glyphs, kept in a colour atlas). A page has
no system fonts, so it gives its own, as a program may anywhere:

```nox
_ = u*.fonts mut&.add_fallback(cjk_bytes, 0, .cjk);     // kept as long as the Ui; 0: the font in a .ttc
_ = u*.fonts mut&.add_fallback(emoji_bytes, 0, .emoji);
u*.fonts.fallbacks*.system = false;                     // only the program's
```

Joiners, direction marks and variation selectors a font hasn't are drawn
as nothing.

Text that needs its font's rules is shaped (media.text's `shape`): Arabic
letters joined, marks placed on their letters, emoji built of several
characters (families, flags, skin tones, keycaps) drawn as one, the
Indic scripts' syllables (Devanagari, Bengali, Tamil and the others:
conjuncts, and vowel signs drawn before the letter they follow). A line
that mixes directions is laid out by Unicode's bidirectional algorithm:
Hebrew and Arabic right to left, numbers and Latin words in them left to
right. Each run takes its glyphs from the font that has its characters,
and a shaped line is kept while it is drawn frame after frame. Measuring,
both renderers, wrapping and text fields go by it: in right-to-left text
a click puts the caret where it is drawn, and colours that change inside
a word (`Ui.color_text`) leave its letters joined. Other text is drawn a
character at a time, as before. Not yet: selections drawn in pieces
across a change of direction.

A variable font (one file from thin to black, narrow to wide) can give
several faces, each at its own place on the font's axes, or one face that
moves; its glyphs, advances, kerning and line height follow:

```nox
noto := try u*.fonts mut&.add(noto_vf_bytes, 20.0);
semibold := try u*.fonts mut&.vary(noto, [ui.Variation{ .axis = "wght"&, .value = 600.0 }]&);
u*.fonts mut&.set_variations(noto, [ui.Variation{ .axis = "wdth"&, .value = width }]&);   // drawn again only when it moved
axis := u*.fonts&.axis(noto, 0)?;       // .tag, .min, .default, .max
```

### Lines

A paragraph is broken into lines where Unicode's rules allow it
(`std.unicode.line_breaks`): at spaces, after a hyphen, between two
characters of Japanese or Chinese (but not before a closing bracket or a
full stop), and not inside a number or before the `!` of `Bonjour !`
written with a no-break space. The spaces a line is broken at take no
room.

A word stays whole while its box, or a neighbour that can give room, has
space for it. In a box too narrow for it, such as an address in a side
panel, it is cut between two characters, never through an accented letter
or an emoji. A box is therefore no narrower by itself than its text's
longest word, up to 20 times the font's size, and shrinks to 4 times when
the window leaves no more. `min_width` says otherwise.

A text is measured the first frame it is there; after that it costs a
lookup for each paragraph, so a page of text, or a long note in a text
area, costs about the same as a page of buttons.

### Rich text and markdown

A paragraph can be made of stretches, each in a look of its own (a font
of the Fonts, at any size, a colour, underlined, struck through, a colour
behind it, a link); they wrap together, the line as tall as its tallest
font, their baselines lined up:

```nox
u.rich_open(.{ .width = .grow }, true);          // true: wrapped at the box's width
u.span("Press ", .{ });
u.span("Save", .{ .font = .bold });
u.span(" or read ", .{ });
u.span("the guide", .{ .link = 1 });            // underlined, in Theme.link; the hand over it
if u.rich_close() == 1 { open_guide() }         // the link clicked this frame
```

`Fonts.sized(font, px)` is a font at another size, `Fonts.slanted(font)`
leans it (a faux italic, as browsers draw one, for a family without an
italic). Markdown is drawn with them:

```nox
if u.markdown(text)? => url: { _ = win mut&.open_link(url) }  // the link clicked, if one was
u.markdown(text, .{ .italic = my_italic, .code = my_mono }); // fonts of the program's own
```

It reads CommonMark's blocks (headings with # or underlined, paragraphs,
lists inside lists, quotes, code indented or fenced, rules) and inline
marks (emphasis by its rules for * and _, code, links inline, by
reference or <in brackets>, pictures as their words, \ escapes, the usual
entities, line breaks kept with two spaces), and GitHub's tables, task
lists, lines through (~~) and bare https:// links. HTML is shown as
written. A right-to-left line in several fonts puts its stretches left to
right (one font: as plain text, by the bidi algorithm).

### Words

ui shows few words of its own: a text field's menu (the right button:
undo, redo, cut, copy, paste, delete, select all) and `Ui.confirm`'s OK
and Cancel. They come from `Ui.words`, English unless the program gives
others, in code or from a file of `key = value` lines:

```nox
u*.words.cancel = "Annuler"&;
u*.words = ui.Words.read(french_bytes).ok orelse ...;  // kept as long as the words are used; `Words.write` writes all of them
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

### The window: clipboard, pointer, input methods

Without more, copies and pastes stay inside the Ui, the pointer keeps the
system's arrow and input methods do as the window likes. Give the Ui its
window and it uses the window's clipboard, sets the pointer's shape (an
I-beam over text, left and right arrows over a bar to drag), and turns
input methods on while a text widget has the keyboard, with their list of
choices by its caret (off otherwise):

```nox
u mut&.use_window(win mut&);    // the window must not move
```

`u.clipboard = ui.Clipboard.window(win mut&)` gives only the clipboard.
A program with a window of its own gives a `ui.Host` (the pointer's shape,
where text is typed, what an input method composes), or reads
`u.cursor` and `u.text_input` after `end` and passes what an input method
composes with `u.set_composition(text, caret)`.

A program without a `media.Window` can give its own `ui.Clipboard`
(`ctx`, plus `set` and `get` procedures, as `std.mem.Allocator` is made).
`u.copy(text)` and `u.paste()` are there for widgets of its own. Pasting
into a one-line field turns line breaks and tabs into spaces. In a page,
`paste` gives the text of the last paste on the canvas (the media library's
rule), which is there when Ctrl+V arrives.

### Over a game

A game, a map or a drawing under the Ui wants the clicks beside the panels
and the keys no field is typing. After `end`, `unhandled` gives the program
the events that weren't meant for the Ui, in their order:

```nox
u.overlay = true;                       // the Ui lies over a picture of the program's own
u mut&.use_window(win mut&);

// every frame
p.begin(win&.size(), events);
...
list := p.end();
for e: in p.unhandled() { game.handle(e) }
game.draw(view, w, h);
ui.render(list, p*.fonts mut&, view, w, h);     // over it (or a Renderer, its last argument null)
```

- **The pointer** is the Ui's over what it shows: a widget, a box with a
  fill, a border or a picture. What was pressed in one of the two is let go
  there, so a slider's drag may end over the game, and a drag of the game's
  over a button. A box a click should pass (a health bar) is `.through =
  true`: only the widgets in it take clicks. While the window captures the
  pointer (`Window.capture`) it is all the game's.
- **The keyboard** is the Ui's while a text widget has it, or a menu, a
  list or a dialog is open. A key held in the game when a field opens is
  let go in the game, and isn't typed. Shortcuts (`u.shortcut`, a menu
  item's) work, and don't come to the game.
- **With `overlay`** no background is drawn, and Tab, Space, Enter, the
  arrows and a gamepad are the game's until a dialog or a menu opens: a
  pause menu is a `u.dialog`, and a gamepad walks through it. Without
  `overlay` they move through the widgets, and the program gets the keys no
  widget used.
- **To open a field** with the keyboard in it, from the game's own key:
  `u.focus = u.peek_id("say"&);`. What is typed right after that key is for
  the field.
- `p.wants_pointer()` says whether the pointer is the Ui's, for what the game
  shows under it; `p.wants_keyboard()` whether the keyboard is.
  `u.cursor_outside` is the pointer's shape over the game.
- A widget of one's own that uses a key takes it with
  `u.take_key(.delete)`; with `u.input.key(.delete)`, which only looks, the
  program gets the key as well. One that types says so each frame
  (`u.types_here(id)`).

`examples/overlay.nox` is a small game made this way.

### Screen readers

`use_window` also puts the UI where the system's screen readers find it:
UI Automation on Windows (Narrator, NVDA, JAWS, and test tools that drive
a program by its controls), AT-SPI on Linux (Orca, Accerciser, dogtail),
NSAccessibility on macOS (VoiceOver, Voice Control, Accessibility
Inspector; roles as browsers give them, status notices read out as
announcements; a test asks a window on a Mac as VoiceOver does, but no
one has listened to it yet).
Each widget says what it is: a role, a name (a button's text, the label
before a field), a value, its states (checked, open, selected, disabled),
its place in a list, a tooltip as its description, a menu item's keys.
What a reader asks (press this, tick that, set the slider to 0.8, type
"Ada" in the field, pick the second tab, open the menu, focus the list)
comes at the next frame as a click or a key would, so the widgets' own
code needs nothing for it. The tree is only made while a reader listens.

Widgets of a program's own describe themselves the same way:

```nox
u.describe(i, .{ .role = .button, .name = "Play"&, .actions = .{ .click = true } });   // element i
if u.asked_for(id, .click) { ... }      // a reader pressed it (`Ui.press` already counts it)
u.name_window("Notes"&);                // the window's name, as readers say it
```

`Ui.access_on = true` makes the tree without a reader, and `Ui.access_tree`
is the last one (`Tree.find_named(.button, "Save"&)`): a test can find a
widget by its role and name and `Ui.request` what a reader would.
`NOX_UI_ACCESS=0` keeps the readers out.

In a page, the program calls `u.use_page_reader(win)` and the page gives it
ui's `js/ui-access.js` (`{ ...media.imports(), ...access.imports() }` with
`access = new UiAccess(media)`): the tree becomes elements with ARIA roles
inside the canvas (readers read a canvas's children; they aren't drawn),
and the canvas, which keeps the keys, names the one with the focus
(`aria-activedescendant`).

The system's settings follow too: its text size (`Fonts.set_text_scale`),
high contrast (`Theme.high_contrast()` in place of the program's theme)
and less motion (`Ui.motion = false`), as `Ui.use_look(look)` sets them,
from `media.Appearance`; `Ui.follow_look = false` keeps the program's.

### Drawing on the GPU

`ui_gpu.nox` draws a frame with gpu. It is apart from `ui.nox` because gpu
comes with wgpu-native on the desktop; a program drawing on the processor
doesn't need it.

```nox
ui_gpu := import("ui/ui_gpu.nox");
r := ui_gpu.Renderer.new(allocator, device, format);   // a surface's format, say
...each frame:
list := u mut&.end();
encoder := device.encoder();
r mut&.draw(list, u*.fonts mut&, encoder, view, width, height, u*.theme.background);
device.queue.submit([encoder.finish()]&);
```

A program with a window gives it to gpu already when it makes its instance,
`gpu.Instance.new(.{ .window = win&.handle() })`, as
`examples/settings_gpu.nox` does: OpenGL on Linux draws only in windows it
was told about there.

One pipeline draws every rectangle, glyph, piece of a line or shape and
picture as an instanced quad; rounded corners, borders, blurs, gradients
and lines are worked out per pixel exactly as the processor's renderer
does it. Glyphs come from an atlas texture filled as they are first drawn,
the points of lines from a storage buffer, each picture is a texture of its
own (sent again when its pixels change), clips are scissor rectangles.
Both renderers make the same picture (`tests/render_gpu_test.nox` checks
it to within two levels a channel, on the desktop and in a browser).

`r.show(id, view)` draws a texture view of the program's own wherever
picture `id` is (`Ui.add_blank_image(width, height)` makes one with the
size the layout uses): a game's view in a panel, drawn by the game before
the UI. `r.show(id, null)` puts the picture's pixels back. With an sRGB format blending happens on linear colours, which
thins text a little: `.bgra8unorm` instead of `.bgra8unorm_srgb` keeps the
processor's look (`examples/settings_gpu.nox` does that).

### Pictures, icons and drawing

```nox
id := u.add_image(width, height, rgba);         // RGBA bytes; or u.add_picture(media picture)
u.image(id);                                    // at its size
u.image(id, .{ .width = .{ .fixed = 64.0 } }, 8.0);  // 64 wide, its shape kept, corners rounded
u.icon(.folder);                                // 16 pixels, the text's colour
if u.icon_button("delete"&, .trash) { ... }
u.tooltip("Delete");
u.box(.{ .fill = ui.rgb(0x5b8def), .gradient = .{ .to = ui.rgb(0x8e5bef) },
         .shadow = .{ .color = ui.rgba(0x00000090), .y = 6.0, .blur = 18.0 } }, proc() { ... });

c := u.canvas("chart"&, .{ .width = .grow, .height = .{ .fixed = 120.0 } });
c.lines(points&[..], 2.0, theme.accent);        // coordinates from its top left corner
c.shape(outline&[..], fill, stroke, 1.0);       // filled, its edge drawn
c.circle(center, 8.0, fill);
c.arc(center, 30.0, from, to, 6.0, color);
c.image(id, rect);
c.text([4.0, 4.0], f"{value}", theme.text);
if c.pointer? => p: { ... }                     // where the pointer is over it; c.press: what it did
```

A picture's pixels stay in the Ui (premultiplied) until `remove_image`;
`set_image` gives it new ones (a video's frame), and a renderer that sent
them to the GPU sends them again. `c.size` is the canvas's size in the
frame before (its fixed size at first): what a drawing scaled to the box
uses. The 18 icons (`ui.Icon`: check, close, plus, minus, the four
chevrons, search, menu, folder, file, info, warning, trash, edit, play,
pause) are lines on a 16 by 16 grid, so they need no font or picture; the
checkbox, menus, trees, sorted columns, dropdowns, sections and dialogs
use them. `Theme.shadow` is the shadow under pop-ups, dialogs, tooltips
and toasts. Widgets of their own draw with `paint(element, cmd)`,
`paint_fit` and `paint_path`: commands placed against an element's final
box, under its children or over them.

### Theme

```nox
theme := ui.Theme.dark();               // or .light()
theme.accent = ui.rgb(0xe5534b);
theme.button.radius = 2.0;
theme.sliders.thickness = 6.0;
u := ui.Ui.new(allocator, theme);
// or for one button:
if p.button_styled("Delete", danger_style) { ... }
```

Each kind of widget has a style: `button` and `primary` (`ButtonStyle`),
`fields` (text fields, text areas, number fields, dropdowns), `marks`
(checkboxes, radio buttons, toggles), `sliders`, `tabs`, and `row_height`
(lists, tables, trees, menus). A style's colour left `null` comes from the
theme's named colours, so changing `accent` changes every widget that
shows it.

A theme file sets them as text, one `key = value` a line, so a program can
read its look when it runs:

```
// my theme
base = light                // dark or light: where the rest starts
accent = #c2410c
radius = 10
button.fill = #fffbf5
fields.padding = 8 4        // all; across and down; or left top right bottom
tabs.line = none            // none: back to the named colour
```

`ui.Theme.read(text)` gives the theme or a `ThemeError` with the line
(`unknown_key`, `bad_value`, `bad_line`, `bad_base`); `theme&.write(a,
out mut&)` writes every member, in a form `read` takes back.

### Widgets

| Call | Returns |
|---|---|
| `label(f)`, `caption(f)`, `heading(f)`, `paragraph(f)` | |
| `button(f, key)`, `button_primary(f, key)`, `button_styled(f, style, key)` | true when clicked (or Enter or Space with the focus); `key` can be left out |
| `checkbox(f, *mut bool, key)` | true when it changed |
| `slider(name, *mut f32, lo, hi)` | true when it changed (dragged, or arrows with the focus) |
| `text_field(name, *mut String)` | true when Enter is pressed in it |
| `text_field_font(name, *mut String, Font)` | the same, in a face of its own |
| `text_field_element(name, *mut String, Font)` | the same, and its element (for `color_text`) |
| `label_element(f, Font, Color)` | a label's element (for `color_text`) |
| `color_text(element, marks)` | colours an element's text: each `TextMark{ at, color }` from byte `at` on |
| `text_field_with(name, *mut String, Field)` | the same, with a `Field`: `hint`, `password`, `read_only`, `max_len`, `font` |
| `text_area(name, *mut String, box, Field)` | true when the text changed |
| `row`, `column`, `layers`, `box`, `panel` | |
| `scroll(name, box, body)` | |
| `spacer()`, `separator()`, `scope(id, body)` | |
| `tabs(name, names, *mut usize)` | true when another tab was picked |
| `dropdown(name, items, *mut usize)`, `radio(f, *mut usize, choice)`, `toggle(f, *mut bool)`, `number(name, *mut f64, Number)` | see Everyday widgets |

### Text editing

Text fields and text areas edit the same way. A click puts the caret
under the pointer, Shift and a click select to there, a double click
selects a word and a triple click the line (the whole field); a drag after
them selects by characters, words or lines. The arrows step over whole
characters, so an accented letter made of two code points, an emoji with
its modifiers or a flag takes one step, and Ctrl steps by words.
Ctrl+Z undoes and Ctrl+Y (or Ctrl+Shift+Z) redoes: a word typed and the
space after it, or a run of Backspaces, is one step. The history belongs
to the widget with the keyboard; it starts again when another takes it, or
when the program changes the text itself.

```nox
_ = u.text_field_with("password"&, pw mut&, .{ .password = true });       // dots, nothing to copy
_ = u.text_field_with("search"&, words mut&, .{ .hint = "Words to find"& });
if u.text_area("notes"&, notes mut&, .{ .height = .grow }) { dirty = true }
```

A text area wraps at its width and scrolls. Enter starts a new line
(Ctrl+Enter doesn't: it is the program's); Up and Down keep the caret's
place across, Home and End go to the ends of the line as drawn (with Ctrl:
of the text), Page Up and Page Down move by what is in view. Only the
lines in view are described, as a list's rows are. `examples/text.nox` has
them all.

### Everyday widgets

`ui/controls.nox`; `examples/controls.nox` has them all.

```nox
if u.dropdown("theme"&, ["Dark"&, "Light"&]&, theme mut&) { apply(theme) }
u.tooltip("Type a letter to jump to it");                   // on the widget just before
_ = u.radio("Small", size mut&, 0);                         // size == 0 when it is the one picked
_ = u.radio("Large", size mut&, 1);
_ = u.toggle("Notifications", notify mut&);
u.enabled(notify, proc() {                                  // faded, no clicks, no keyboard when false
    _ = u.toggle("Sounds", sounds mut&);
});
_ = u.number("font size"&, pt mut&, .{ .lo = 6.0, .hi = 72.0, .suffix = " pt"& });
if u.link("Copy the settings") { u.toast("Settings copied") }
_ = u.collapsing("Editor", proc() { ... }, true);           // open to begin with
u.progress(done);                                           // 0 to 1; below 0: length not known
u.spinner();
u.dialog("print"&, printing mut&, "Print", proc() { ... });  // while `printing` is true
if u.ask("quit"&, asking mut&, "Quit?", "The changes aren't saved.", ["Save"&, "Don't save"&, "Cancel"&]&)? => i: { ... }
```

| Call | Returns |
|---|---|
| `tooltip(f)` | (shown when the pointer rests half a second on the widget before it, disabled ones too; a click hides it) |
| `dropdown(name, items, *mut usize)` | true when the choice changed: a click in its list, Up and Down, typing the start of a name (the same letter again: the next one with it) |
| `radio(f, *mut usize, choice)` | true when it was picked |
| `toggle(f, *mut bool)` | true when it changed (its knob slides) |
| `number(name, *mut f64, Number)` | true when it changed: dragged sideways (Shift: finer), or clicked and typed (Enter or leaving takes it, Escape doesn't), or Up, Down, Page Up, Page Down. `Number`: `lo`, `hi`, `step`, `digits`, `suffix` |
| `progress(fraction)`, `spinner()` | |
| `link(f)` | true when clicked (a hand over it) |
| `collapsing(f, body, start_open)` | true when it opened or closed |
| `dialog(name, *mut bool, title, body)` | |
| `ask(name, *mut bool, title, message, buttons)` | the button clicked, the frame it is (Enter: the first, Escape: the last) |
| `toast(f)` | (shown four seconds in the bottom right corner; a click dismisses it) |
| `enabled(on, body)` | |

A dialog is a floating box over the whole window, a shade that takes the
pointer, with a panel in the middle. While it is open the keyboard stays
in it: it goes to its first widget when it opens, Tab goes round its
widgets only, Escape or the button in its title bar closes it (`open*`
turns false), and the keyboard goes back to where it was.

Some widgets move by themselves: a tooltip due, a toast going, a knob
sliding, a spinner. They ask for a frame with `Ui.wake(at)`, and `busy()`
turns true when the time comes, so a program that only draws when
`busy()` says so still sees them. The Ui's clock is `Ui.clock`
(`media.seconds`; tests give one of their own), read once a frame into
`Ui.now`.

### Keyboard and gamepad

Tab and Shift+Tab move the keyboard from widget to widget in the order
they are described; the arrows move it to the nearest widget that way. A
widget that uses arrows itself keeps them while it has the keyboard: a
text field Left and Right, a text area, list or table Up and Down, a
slider Left and Right, a number field Up and Down. Its own widgets do it
with `u.keep_arrows(across, down)`.

A gamepad needs nothing more than its events passed to `begin`: the D-pad
and the left stick are arrows (repeating while held), A presses what has
the keyboard (`u.pressed_key(enter)` in a widget of one's own), B is
Escape (closes menus, dialogs), and the shoulder buttons switch the first
`tabs` of the frame, as Ctrl+Page Up and Page Down do. With a gamepad the
arrows go past text fields, number fields change with Left and Right, and
a dropdown opens with A.

In menus, Alt alone or F10 opens the bar's first menu; Up, Down, Home and
End light an item, Enter, Space or A pick it, Right opens a submenu (or
the bar's next menu), Left closes it (or opens the one before), Escape
closes one menu. A shortcut a menu item lists (`"Ctrl+S"`, `"Ctrl+Shift+Z"`,
`"F5"`, `"Delete"`) does what the item does while the menu is closed,
except keys a text widget with the keyboard uses itself;
`u.shortcut("Ctrl+K")` tests one anywhere.

### Tool widgets

What an editor or a file manager is made of (`ui/tools.nox`; the example
`examples/tools.nox` has them all):

```nox
u.menu_bar(proc() {
    u.menu("File", proc() {
        if u.menu_item("Save", "Ctrl+S"&) { save() }        // Ctrl+S does it too, the menu closed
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
the window when it would stick out; `ax`, `ay` say which of its points
goes there (0.5, 0.5: its middle). Nothing under a floating box gets the
pointer, unless it lets it `through` (a tooltip). A left click outside the open menus closes them and does nothing
else; Escape closes the last one.

### Widgets of your own

A widget is a procedure that takes the Ui, as ui's own are. What it has to
know in the next frame (where a drag began, a text half typed) it keeps with
`u.state`, in a type of its own: the first time it is what you pass, and from
then on it is what the widget left in it.

```nox
// Where a knob was taken: what it was then, and the pointer's height.
Grip := struct { value: f32 = 0.0, y: f32 = 0.0 };

// A knob from 0 to 1, dragged up and down; true when it changed.
knob := proc(u: *mut ui.Ui, name: *str, value: *mut f32) -> bool {
    c := u.canvas(name, .{ .width = .{ .fixed = 48.0 }, .height = .{ .fixed = 48.0 } });
    grip := u.state(u.element(c.element)*.id, Grip{ });
    old := value*;
    mouse := u*.input.mouse;
    if c.press.hover and u*.input.pressed[0] { grip* = .{ .value = old, .y = mouse[1] } }
    if c.press.held { value* = std.math.clamp(grip*.value + (grip*.y - mouse[1]) / 150.0, 0.0, 1.0) }
    c.arc([24.0, 24.0], 20.0, 2.4, 2.4 + 4.7 * value*, 4.0, u*.theme.accent);
    return value* != old;
};
```

It is forgotten once no frame asks for it. `.keep = true` keeps it also while
a closed section hides the widget, and `.drop` frees what it owns when it
goes: `u.state(id, String{ }, .{ .keep = true, .drop = String.drop& })`. The
whole knob, with the keyboard and a screen reader, is in
`examples/knob_demo.nox`.

| Call | Does |
|---|---|
| `id_of(name)` | the widget's id, called once a frame for each |
| `open(id, box)` ... `close()`, `leaf(id, box)` | an element, with others in it or without; `element(i)` changes it |
| `press(i)` | what the pointer did to it: `hover`, `held`, `clicked` |
| `focusable(i, press)` | makes it take the keyboard; true while it has it |
| `take_key(key)`, `pressed_key(enter)`, `keep_arrows(across, down)` | the keys, while it has the keyboard |
| `state(id, start, options)` | what it keeps from frame to frame |
| `last_rect(id)` | its box in the frame before: this frame's isn't known yet |
| `scrolled(id)`, `scroll_input(id, line)` | how far a box that scrolls is scrolled; moves it by the wheel, its bars and the keys |
| `lit(id, hover, held)`, `ease(id, target, seconds)`, `wake(at)` | colours that change over a moment, any value that does, a frame asked for later |
| `deco(...)`, `paint(i, ...)`, `canvas(name, box)` | a rectangle placed against its final box (a cursor), shapes and pictures, a box to draw in |
| `describe(i, about)`, `asked_for(id, action)`, `asked_number(...)` | what a screen reader is told, and what it asks |

### Drag and drop, files, dialogs

Any element can be dragged and any element can take a drop; what goes
between them is a kind (a name the program picks) and a value (a number:
a row, an id). `Ui.widget()` is the element of the widget described
last (a list's row inside its `row` callback, a tree's node):

```nox
_ = u.list("songs"&, box, songs.len, picked mut&, proc(r: usize) {
    row := u.widget();
    if u.drag_source(row, "song"&, u64.from(r), f"{name(r)*}") { u.element(row)*.alpha = 0.4 }
    if u.drop_between(row, "song"&)? => d: {
        if d.dropped { picked = ui.move_item(order mut&[..], usize.from(d.value), d.slot(r)) }
    }
    u.label(f"{name(r)*}");
});
if u.drop_target(folder, "file"&)? => d: { if d.dropped { move_file(d.value, here) } }
if u.drop_target(zone, ui.FILES)? => d: { if d.dropped { open_all(u.dropped_files()) } }
```

A press on a source that moves four pixels starts a drag (one that
doesn't stays a click); its label (or an outline of it) follows the
pointer. Targets of its kind show a faint outline; the one under the
pointer lights up (`drop_target`) or shows a line before or after it
(`drop_between`, `across` for a row of tabs: `Drop.after`, `Drop.slot`).
Letting go over a target makes its `Drop.dropped` true for that frame;
anywhere else, or Escape, gives the drag up. Files and text that another
program drags over the window come as kind `ui.FILES`: `Ui.dropped_files()`
says what they are once dropped (`Ui.read_file(i, a)` reads one, as a
page must).

`u.choose_file(.{ .title = "Open"&, .multiple = true, .filters = ... })`
opens the system's dialog (a media `FileDialog`); `u.chosen_files()` is
the files the frame it closes. `u.open_link(url)` opens a link in the
system's browser. These go through the window `Ui.use_window` was given
(`Host.files`, `Host.choose_file`, `Host.open_link`).

### Work that takes long

A frame that waits for work is a window that hangs. Threads do the work
(`std.jobs`), and leave what they finished in a list behind a lock; each
frame takes it from there. `examples/batch.nox` does this for a folder of
JPEG pictures to make smaller, and its parts are made to be copied:

- `examples/batch_work.nox`, without a window, holds the jobs to so many at
  once and to a budget of memory, stops and goes on, and ends in order.
- `media.Window.wake`, called from a worker, ends the window's `wait`: the
  program sleeps while nothing happens, and shows progress as it comes.
- In each frame, take **every** finished job before starting any: a loop
  that ends when the next job doesn't fit leaves the finished ones behind
  it uncollected, with their memory reserved (`tests/batch_test.nox`).

### Docking

```nox
dock := ui.Dock.new(a);
files := dock mut&.add("Files"&);
editor := dock mut&.add("Editor"&, false);          // false: no close button
log := dock mut&.add("Log"&);
dock mut&.place(editor, files, .right, 0.75);        // right of Files, three quarters of the room
dock mut&.place(log, editor, .bottom, 0.3);
...each frame:
u.dock("main"&, dock mut&, .{ .width = .grow, .height = .grow }, proc(pane: u32) {
    if pane == files { ... }
});
if dock.changed { save(dock&.write(a)) }               // and at start: dock mut&.read(saved)
```

Each group of panes shows its tabs; bars between groups are dragged to
size them. A tab dragged onto another group's tabs joins them where the
line shows; onto a group's edge, it splits the group there (a quarter of
its size, at most 80 pixels); onto its middle, it joins its tabs; let go
anywhere else, the pane floats in a box of its own over the rest, moved
by its title, sized by its corner and docked again the same way. The
places a drop can go show faintly while a tab is over a group. `close`,
`show`, `float`, `place`, `group_of`, `floating` change and read the
layout from code; `write` and `read` keep it as a few lines of text.

### Pop-ups in windows of their own

With `u.popup_windows = true`, menus, dropdown lists, context menus and
tooltips are drawn in draw lists of their own (`u.windows`: where each
goes; `u.window_list(i)`), and may reach outside the window. On the
desktop, `ui.PopupWindows` opens a media popup or tooltip window for each,
draws it with the processor and passes its events back as the window's
(`examples/gallery.nox` does):

```nox
pops := ui.PopupWindows.new(a, win mut&);
u.popup_windows = true;
...each frame:
got := win mut&.poll(events mut&[..]);
all := pops mut&.poll(events mut&[..], got.len);    // theirs after the window's
u.begin(size, all);  ...  list := u.end();  (draw list, present)
pops mut&.show(u mut&);
```

### Tools for makers of programs

`u.inspector(open mut&)`, described after the rest of the frame, shows a
panel over it: what the frame before cost (elements, draw commands, the
time to describe it and to lay it out and draw it), its elements indented
under their parents (pointing at a row outlines that element; a click
shows its box, size rules, padding and what it takes), and Pick: the next
click picks the element under the pointer instead of doing what it does.

`ui.Driver` runs a Ui in a test, frame by frame, and finds widgets as a
screen reader does, by role and name in the accessibility tree:

```nox
describe := proc(ctx: usize, u: *mut ui.Ui) { (*mut App).from(ctx).describe(u) };
d := ui.Driver.new(u mut&, [800, 600], usize.from(app mut&), describe&);
_ = d mut&.click(.button, "Save"&);
_ = d mut&.type_into(.text_input, "Name"&, "Ada"&);
_ = d mut&.drag(.list_item, "Night train"&, .list_item, "Morning tide"&);
_ = d mut&.ask(.slider, "Volume"&, .set_value, 0.8);        // as a screen reader asks
d mut&.check(d mut&.value_is(.text_input, "Name"&, "Ada"&), "the name is typed"&);
return d.done();
```

`press_key`, `type_text`, `scroll`, `right_click`, `double_click`, `hover`,
`find`, `has`, `is_on`, `has_focus`, `value` do what they say; a widget
that isn't there (or is out of view) fails the check, and a failed check
prints the tree as text (`dump`: a line a node, its role, name, value and
states). `examples/gallery.nox` shows every widget with the call that
makes it, and the inspector (F12).

## Speed

A frame of 1920x1080 on one core of a 2.1 GHz Xeon, described and laid out,
and drawn on the processor too (`nox test -O fast tests/speed_test.nox
--bench`). Beside it the same frame described and laid out by
[Dear ImGui](https://github.com/ocornut/imgui) 1.90, the usual library of
this kind in C++ (`tools/against_imgui.cpp`):

| Frame | Described and laid out | By Dear ImGui | Drawn too |
|---|---|---|---|
| Every widget (the gallery) | 0.05 ms | | 7.5 ms |
| A thousand widgets, in a hundred rows | 0.18 ms | 0.10 ms | 3.9 ms |
| A list of a million rows | 0.017 ms | 0.012 ms | 2.2 ms |
| A hundred wrapped paragraphs, 20,000 characters | 0.021 ms | 0.18 ms | 6.4 ms |

ImGui leaves the drawing to the graphics card, as `ui_gpu` does. Its
built-in font has no kerning.

A program that waits for events while `Ui.busy` is false, as the one above,
takes no time while nothing happens. A text is measured once, and again only
when it or its width changes. A `Ui.text_area` lays out the lines in view only.

## Limits

| What | At most |
|---|---|
| Panes in one group of tabs of a `Dock` | 16 (the next one floats) |
| Menus inside menus that the keys walk | 8 |
| Toasts shown at once | 5 (the oldest goes) |
| Undo in a text field | 200 steps, 4 MB of text |

Lists, tables, trees and text areas take as many items as there is memory
for what is in view. A program that runs out of memory stops with "ui: out
of memory": the widgets have no way to say so.

## Layout of the repository

- `ui.nox`: what programs import.
- `ui/types.nox`: `Color`, `Rect`, `Insets`, `Size`, `Box`, the draw list.
- `ui/clipboard.nox`: `Ui.use_window`, `Clipboard.window`, `Host.window`: the clipboard, pointer and input methods of a `media.Window`.
- `ui/names.nox`: how many widgets of a frame have each name.
- `ui/state.nox`: what widgets keep from one frame to the next, each a type of its own.
- `ui/core.nox`: `Ui`: a frame's elements, input, ids, the layout, the draw list.
- `ui/widgets.nox`: the widgets (methods of `Ui`).
- `ui/edit.nox`: text fields and text areas, and the editing they share (keys, clicks, undo, input methods).
- `ui/tools.nox`: split panes, lists, tables, trees, menus, tabs.
- `ui/paint.nox`: pictures, icons, icon buttons, the canvas.
- `ui/icons.nox`: the built-in icons, drawn as lines.
- `ui/rich.nox`: rich text (`Ui.rich_open`, `Ui.span`, `Ui.rich_close`, `Ui.rich`).
- `ui/markdown.nox`: `Ui.markdown`.
- `ui/access.nox`: what screen readers are told (`Ui.describe`, `Tree`) and what they ask (`Ui.request`); `ui/access_win.nox` (UI Automation), `ui/access_atspi.nox` (AT-SPI, over the media library's D-Bus client), `ui/access_mac.nox` (NSAccessibility, through `std.objc`), `ui/access_web.nox` with `js/ui-access.js` (a page's ARIA), `ui/access_none.nox`.
- `ui/controls.nox`: tooltips, dialogs, message boxes, dropdowns, radio buttons, toggles, number fields, progress bars, spinners, links, sections.
- `ui/drag.nox`: drag and drop, files from other programs, file dialogs, links.
- `ui/dock.nox`: `Dock` and `Ui.dock`.
- `ui/run.nox`: `ui.run`: a window and its loop.
- `ui/windows.nox`: `PopupWindows`: pop-ups in media windows of their own.
- `ui/inspect.nox`: `Ui.inspector`.
- `ui/driver.nox`: `Driver`, the test driver.
- `ui/theme.nox`: `Theme`, the widget styles, the dark and light themes, theme files; `Words`.
- `ui/texts.nox`: the texts of the last frames, measured and broken into lines.
- `ui/share.nox`: which events are the Ui's and which the program's.
- `ui/font.nox`: `Fonts`: the built-in fonts (`fonts/Inter-*-ui.otf`, made by `tools/make_fonts.sh`) or others, through media.text.
- `ui/render_cpu.nox`: draws a draw list into `0xRRGGBB` pixels: boxes, text, pictures, lines and shapes.
- `ui_gpu.nox`, `ui/render_gpu.nox`, `ui/render_gpu.wgsl`: draws a draw list with the GPU (gpu).
- `examples/demo.nox`: a settings panel and a list, used by the example and the tests.
- `examples/settings.nox`: the demo in a window, drawn on the processor.
- `examples/settings_gpu.nox`: the same, drawn by the GPU.
- `examples/tools_demo.nox`: a tool's UI (menus, a tree, a table, a log), used by its example and the tests.
- `examples/tools.nox`: that in a window.
- `examples/text_demo.nox`, `examples/text.nox`: text fields and a text area, used by the tests, in a window.
- `examples/controls_demo.nox`, `examples/controls.nox`: the everyday widgets, in a window.
- `examples/drawing_demo.nox`, `examples/drawing.nox`: pictures, icons, a canvas, shadows and gradients, in a window.
- `examples/look_demo.nox`, `examples/look.nox`: a grid, a wrapping row, boxes that keep their shape, a table that scrolls both ways, themes and a theme file to edit, in a window.
- `examples/rich_demo.nox`, `examples/rich.nox`: markdown, a rich paragraph, ui's words in English or French, in a window.
- `examples/access_demo.nox`, `examples/access.nox`: a widget of each kind, and a line that says what was done to them, for trying a screen reader (in a window or a page).
- `examples/desk_demo.nox`, `examples/desk.nox`: docking panes, a playlist to reorder, files to drag onto folders, a box for files from other programs, the file dialogs, the layout saved, in a window.
- `examples/gallery_demo.nox`, `examples/gallery.nox`: every widget with the call that makes it, and the inspector, in a window (its pop-ups in windows of their own).
- `examples/knob_demo.nox`, `examples/knob.nox`: two widgets of a program's own, a knob and a line that adds tags, in a window.
- `examples/overlay.nox`: a small game under a panel, a line to write in and a pause menu, in a window.
- `examples/batch.nox`, with `examples/batch_work.nox`, `examples/batch_pictures.nox` and `examples/batch_demo.nox`: many pictures made smaller by threads, within a memory budget, while the window answers.
- `examples/pages.nox`: the nine demos under tabs; `examples/page.nox` draws them on the processor (in a page or a window), `examples/page_gpu.nox` with the GPU; `examples/web/` is the page, which takes the GPU when the browser has WebGPU (`?cpu`: the processor).
- `examples/fonts/`: the bits of Noto fonts the page carries for the demos' Chinese, Japanese, Korean, emoji, Arabic, Hebrew and Devanagari, and the variable Noto Sans the Text tab's sliders move (made by `tools/make_page_fonts.py`; OFL).
- `site/`: the website (`site/README.md`).
- `docs/everyday.md`: a whole program for each everyday task.
- `docs/design.md`: why ui is the way it is: the choices, the mistakes they avoid, and the tests that show it.

## Tests

From the repository's root, with a clone of [media](https://github.com/Neperion/media)
next to it, at the commit in `build.nox` (the tests read its test fonts):

```sh
nox run tests/layout_test.nox     # sizes, places, wrapping, as numbers
nox run tests/input_test.nox      # clicks, typing, a drag, the wheel, Tab, replayed as events
nox run tests/order_test.nox      # events that come together do what they do one at a time: named cases and random sessions
nox run tests/overlay_test.nox    # a game under the Ui gets what is meant for it: drags, keys held, a chat, a gamepad, a dialog
nox run tests/ids_test.nox        # names that are there twice, labels that change, items that come and go, the mistakes ui tells of
nox test -O safe tests/state_test.nox       # what widgets keep: the same one each frame, dropped once, kept while hidden; a knob and a line of tags
nox test -O safe tests/sessions_test.nox    # every example used at random, thousands of frames: no panic, no memory left behind
nox run tests/wrap_test.nox       # where lines end: words, hyphens, Japanese, words cut, random texts against measuring each piece
nox run tests/tools_test.nox      # menus, the table, the tree, the bars, the log, replayed as events (and pictures)
nox run tests/edit_test.nox       # text fields and areas: characters, words, clicks, undo, passwords, lines, input methods, the pointer
nox run tests/controls_test.nox   # tooltips, dialogs, dropdowns, numbers, toasts... with a made-up clock
nox run tests/reach_test.nox      # the arrows, a gamepad (made-up events), menus' keys and shortcuts
nox run tests/look_test.nox       # grids, wrapping, aspect, scrolling both ways, motion with a made-up clock, theme files
nox run tests/rich_test.nox       # rich text, markdown, links clicked, ui's words in a field's menu and a confirmation
nox test -O safe tests/markdown_fuzz.nox --fuzz=1m    # markdown of any bytes: looks for text that stops ui
nox test -O safe tests/files_fuzz.nox --fuzz=1m       # theme files, words and dock layouts of any bytes
nox run tests/access_test.nox     # what screen readers are told and what they ask, the system's text size, contrast and motion
nox run tests/desk_test.nox       # drag and drop, docking, the layout as text, files dropped, file dialogs, links (and a picture)
nox run tests/driver_test.nox     # the test driver on two examples
nox run tests/batch_test.nox      # the worker example: its limits, stopping and going on, real pictures, its window
nox run tests/gallery_test.nox    # the widget gallery and the inspector, through the driver (and pictures)
nox run tests/draw_test.nox       # pictures, lines, shapes, shadows, gradients, icons, pixel by pixel; the drawing demo as pictures
nox run tests/render_test.nox     # the demo drawn into ui-builtin.png and ui-truetype.png, in the directory after -- (or the system's for temporary files)
nox test tests/speed_test.nox     # how long a frame takes (with -O fast and --bench)
nox run tests/readme.nox          # the programs of this page and of docs/everyday.md, built and run
nox test tests/run_test.nox       # `ui.run`: it sleeps while nothing happens, 60 pictures a second while something moves
nox run tests/render_gpu_test.nox # the GPU's pictures against the processor's
```

In a page: `nox build --target wasm32-freestanding -O fast examples/page.nox -o examples/web/page.wasm` and
`nox build --target wasm32-freestanding -O fast examples/page_gpu.nox -o examples/web/page_gpu.wasm --js examples/web/page_gpu.js`,
then serve `examples/web/` with the media library's `js/media.js` and `js/media-sound.js`, gpu's `js/gpu.js`, ui's `js/ui-access.js` and the compiler's `lib/js/nox.js` beside it.

`tests/render_gpu_test.nox` runs in a browser too (WebGPU against the
processor, without the TrueType fonts): build it for `wasm32-freestanding`
with `--js` and run it in headless Chrome with `tests/page/render_gpu.mjs`
(Playwright).

Screen readers on Linux: `sh tests/access/atspi.sh` builds `examples/access.nox`, starts a display,
an accessibility bus and its registry, and drives the program through AT-SPI as Orca would
(`tests/access/atspi_check.py`; needs xvfb, dbus-x11, at-spi2-core and python3-gi with gir1.2-atspi-2.0).
In a page: build `examples/access.nox` for `wasm32-freestanding` and run `tests/page/access.mjs`
(Chrome's accessibility tree, through Playwright).

The website: `sh site/build.sh`, then `node tests/page/site.mjs _site`.

Without a graphics card, Mesa's lavapipe
(`VK_ICD_FILENAMES=/usr/share/vulkan/icd.d/lvp_icd.json`) runs the GPU's
on the processor.

On Linux without a screen: `Xvfb :7 &`, `DISPLAY=:7 nox run examples/settings.nox`,
input with `xdotool`.

## Licence

MIT, as Nox. The built-in font is Inter (The Inter Project Authors),
under the SIL Open Font License 1.1: `fonts/OFL.txt`.
