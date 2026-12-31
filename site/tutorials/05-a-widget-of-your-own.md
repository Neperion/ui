<!-- A widget of your own -->
ui has no widget for giving stars. This tutorial makes one, and it is as
good as those that come with ui: it follows the theme, moves softly, works
from the keyboard and says what it is to a screen reader.

A widget is a procedure that takes the `Ui`. There is nothing to register
and no class to extend.

## Draw it

```nox step 14
SIZE: f32 = 34.0;

// A star at x, y, its points r away from there.
star := proc(c: ui.Canvas, x: f32, y: f32, r: f32, fill: ui.Color) {
    points: [10][2]f32 = undefined;
    for p: in points mut&, i: usize in 0.. {
        turn := std.math.pi * f32.from(i) / 5.0;
        far := r if i % 2 == 0 else r * 0.45;
        p* = [x + far * std.math.sin(turn), y - far * std.math.cos(turn)];
    }
    c.shape(points&, fill);
};

stars := proc(u: *mut ui.Ui, name: *str, value: u32) {
    c := u.canvas(name, .{
        .width = .{ .fixed = SIZE * 5.0 },
        .height = .{ .fixed = SIZE },
    });
    // the text's colour, faded
    none := u*.theme.text.mix(u*.theme.panel, 0.8);
    for i: in 0..5 {
        full := i < value;
        fill := u*.theme.accent if full else none;
        x := (f32.from(i) + 0.5) * SIZE;
        star(c, x, SIZE / 2.0, SIZE * 0.45, fill);
    }
};

describe := proc(u: *mut ui.Ui) {
    u.heading("How was the film?");
    stars(u, "The film"&, 3);
};
```

`u.canvas` adds a box to draw in, of the size its `Box` says, and
coordinates start at its top left corner. A star is a shape with ten points,
every other one closer to the middle.

The colours come from the theme (`u*.theme`), so the stars fit in any
program. Change the look of this site with the button in its top bar: they
follow.

## Click it

```nox step 16
SIZE: f32 = 34.0;

// A star at x, y, its points r away from there.
star := proc(c: ui.Canvas, x: f32, y: f32, r: f32, fill: ui.Color) {
    points: [10][2]f32 = undefined;
    for p: in points mut&, i: usize in 0.. {
        turn := std.math.pi * f32.from(i) / 5.0;
        far := r if i % 2 == 0 else r * 0.45;
        p* = [x + far * std.math.sin(turn), y - far * std.math.cos(turn)];
    }
    c.shape(points&, fill);
};

stars := proc(u: *mut ui.Ui, name: *str, value: *mut u32) -> bool {
    c := u.canvas(name, .{
        .width = .{ .fixed = SIZE * 5.0 },
        .height = .{ .fixed = SIZE },
    });
    old := value*;
    shown := value*;
    if c.pointer? => at: {
        shown = 1 + std.math.min(u32.from(at[0] / SIZE), 4);
        if c.press.clicked { value* = shown }
    }
    // the text's colour, faded
    none := u*.theme.text.mix(u*.theme.panel, 0.8);
    for i: in 0..5 {
        full := i < shown;
        fill := u*.theme.accent if full else none;
        x := (f32.from(i) + 0.5) * SIZE;
        star(c, x, SIZE / 2.0, SIZE * 0.45, fill);
    }
    return value* != old;
};

static film: u32 = 3;
static music: u32 = 4;

describe := proc(u: *mut ui.Ui) {
    u.heading("How was the film?");
    if stars(u, "The film"&, film mut&) { u.toast("Thank you") }
    u.label("And its music?");
    _ = stars(u, "The music"&, music mut&);
};
```

The canvas says where the pointer is over it (`c.pointer`, null when it is
elsewhere) and whether it was clicked (`c.press`). The stars up to the
pointer light up before the click, which tells people what the click will
do.

Now the widget has the shape of ui's own: it takes a pointer to the value
and is true in the frame it changed.

## Let it move

```nox step 16
SIZE: f32 = 34.0;

// A star at x, y, its points r away from there.
star := proc(c: ui.Canvas, x: f32, y: f32, r: f32, fill: ui.Color) {
    points: [10][2]f32 = undefined;
    for p: in points mut&, i: usize in 0.. {
        turn := std.math.pi * f32.from(i) / 5.0;
        far := r if i % 2 == 0 else r * 0.45;
        p* = [x + far * std.math.sin(turn), y - far * std.math.cos(turn)];
    }
    c.shape(points&, fill);
};

stars := proc(u: *mut ui.Ui, name: *str, value: *mut u32) -> bool {
    c := u.canvas(name, .{
        .width = .{ .fixed = SIZE * 5.0 },
        .height = .{ .fixed = SIZE },
    });
    id := u.element(c.element)*.id;
    old := value*;
    shown := value*;
    if c.pointer? => at: {
        shown = 1 + std.math.min(u32.from(at[0] / SIZE), 4);
        if c.press.clicked { value* = shown }
    }
    // the text's colour, faded
    none := u*.theme.text.mix(u*.theme.panel, 0.8);
    for i: in 0..5 {
        key := id + 1 + i;
        lit := u.ease(key, 1.0 if i < shown else 0.0, 0.15);
        fill := none.mix(u*.theme.accent, lit);
        x := (f32.from(i) + 0.5) * SIZE;
        star(c, x, SIZE / 2.0, SIZE * (0.38 + 0.08 * lit), fill);
    }
    return value* != old;
};

static film: u32 = 3;
static music: u32 = 4;

describe := proc(u: *mut ui.Ui) {
    u.heading("How was the film?");
    if stars(u, "The film"&, film mut&) { u.toast("Thank you") }
    u.label("And its music?");
    _ = stars(u, "The music"&, music mut&);
};
```

`u.ease` gives a number that goes softly to its target, and asks for frames
until it is there. Each star has one, so each needs a key: the widget's id
plus the star's place.

Move the pointer along the stars. People who ask their system for less
motion get none of it: `u.ease` knows.

## Reach it with the keyboard

```nox step 16
SIZE: f32 = 34.0;

// A star at x, y, its points r away from there.
star := proc(c: ui.Canvas, x: f32, y: f32, r: f32, fill: ui.Color) {
    points: [10][2]f32 = undefined;
    for p: in points mut&, i: usize in 0.. {
        turn := std.math.pi * f32.from(i) / 5.0;
        far := r if i % 2 == 0 else r * 0.45;
        p* = [x + far * std.math.sin(turn), y - far * std.math.cos(turn)];
    }
    c.shape(points&, fill);
};

stars := proc(u: *mut ui.Ui, name: *str, value: *mut u32) -> bool {
    c := u.canvas(name, .{
        .width = .{ .fixed = SIZE * 5.0 },
        .height = .{ .fixed = SIZE },
    });
    id := u.element(c.element)*.id;
    old := value*;
    shown := value*;
    if c.pointer? => at: {
        shown = 1 + std.math.min(u32.from(at[0] / SIZE), 4);
        if c.press.clicked { value* = shown }
    }
    // the text's colour, faded
    none := u*.theme.text.mix(u*.theme.panel, 0.8);
    focused := u.focusable(c.element, c.press);
    if focused {
        u.keep_arrows(true, false);
        keys := u*.input&;
        if keys.key(.left) and value* > 0 { value* -= 1 }
        if keys.key(.right) and value* < 5 { value* += 1 }
        shown = value*;
        under := ui.Rect{ .y = SIZE - 2.0, .w = SIZE * 5.0, .h = 2.0 };
        c.rect(under, u*.theme.accent);
    }
    for i: in 0..5 {
        key := id + 1 + i;
        lit := u.ease(key, 1.0 if i < shown else 0.0, 0.15);
        fill := none.mix(u*.theme.accent, lit);
        x := (f32.from(i) + 0.5) * SIZE;
        star(c, x, SIZE / 2.0, SIZE * (0.38 + 0.08 * lit), fill);
    }
    return value* != old;
};

static film: u32 = 3;
static music: u32 = 4;

describe := proc(u: *mut ui.Ui) {
    u.heading("How was the film?");
    if stars(u, "The film"&, film mut&) { u.toast("Thank you") }
    u.label("And its music?");
    _ = stars(u, "The music"&, music mut&);
};
```

`u.focusable` puts the widget in the round that Tab makes, and is true
while it has the keyboard. Then Left and Right change the value, and
`u.keep_arrows` keeps ui from moving to another widget with the same keys.
A line under the stars shows where the keyboard is. From then on the stars
show the value and not what is under the pointer, or the arrows would seem
to do nothing while the pointer rests there.

Click in the program, press Tab, then the arrows.

## Say what it is

Someone who can't see the stars has a screen reader read the window out.
It finds buttons and fields by itself, but a canvas is just a picture to it.

```nox step 16
SIZE: f32 = 34.0;

// A star at x, y, its points r away from there.
star := proc(c: ui.Canvas, x: f32, y: f32, r: f32, fill: ui.Color) {
    points: [10][2]f32 = undefined;
    for p: in points mut&, i: usize in 0.. {
        turn := std.math.pi * f32.from(i) / 5.0;
        far := r if i % 2 == 0 else r * 0.45;
        p* = [x + far * std.math.sin(turn), y - far * std.math.cos(turn)];
    }
    c.shape(points&, fill);
};

stars := proc(u: *mut ui.Ui, name: *str, value: *mut u32) -> bool {
    c := u.canvas(name, .{
        .width = .{ .fixed = SIZE * 5.0 },
        .height = .{ .fixed = SIZE },
    });
    id := u.element(c.element)*.id;
    old := value*;
    shown := value*;
    if c.pointer? => at: {
        shown = 1 + std.math.min(u32.from(at[0] / SIZE), 4);
        if c.press.clicked { value* = shown }
    }
    // the text's colour, faded
    none := u*.theme.text.mix(u*.theme.panel, 0.8);
    focused := u.focusable(c.element, c.press);
    if focused {
        u.keep_arrows(true, false);
        keys := u*.input&;
        if keys.key(.left) and value* > 0 { value* -= 1 }
        if keys.key(.right) and value* < 5 { value* += 1 }
        shown = value*;
        under := ui.Rect{ .y = SIZE - 2.0, .w = SIZE * 5.0, .h = 2.0 };
        c.rect(under, u*.theme.accent);
    }
    for i: in 0..5 {
        key := id + 1 + i;
        lit := u.ease(key, 1.0 if i < shown else 0.0, 0.15);
        fill := none.mix(u*.theme.accent, lit);
        x := (f32.from(i) + 0.5) * SIZE;
        star(c, x, SIZE / 2.0, SIZE * (0.38 + 0.08 * lit), fill);
    }
    said := u.asked_number(id, f64.from(value*), 0.0, 5.0, 1.0);
    if said? => v: { value* = u32.from(v) }
    u.describe(c.element, .{
        .role = .slider, .name = name,
        .number = .{ .value = f64.from(value*), .min = 0.0, .max = 5.0, .step = 1.0 },
        .actions = .{ .set_value = true, .increment = true, .decrement = true },
    });
    return value* != old;
};

static film: u32 = 3;
static music: u32 = 4;

describe := proc(u: *mut ui.Ui) {
    u.heading("How was the film?");
    if stars(u, "The film"&, film mut&) { u.toast("Thank you") }
    u.label("And its music?");
    _ = stars(u, "The music"&, music mut&);
};
```

To a screen reader this is a slider from 0 to 5 called "The film".
`u.describe` says so, and says what can be asked of it. When the reader does
ask, `u.asked_number` has the answer: a value it set, or one step up or
down.

The same description lets a test find the widget by its name, as the
[next tutorial](test-it.html) does with buttons and checkboxes.

To try:

- A click on the first star, when it is the only one, takes it back to none.
- Half stars. `c.pointer` knows which half of a star it is over.
- Escape gives back the stars there were before the keyboard came. The widget
  has to remember them: `u.state(id, Before{ })` keeps a type of your own from
  one frame to the next.
