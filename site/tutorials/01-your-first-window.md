<!-- Your first window -->
This program splits a bill between friends. You can follow it here without
installing anything; [the last part](#in-a-window-of-your-own) puts it in a
window on your computer.

## A frame

```nox step 12
describe := proc(u: *mut ui.Ui) {
    u.heading("Split the bill");
    u.label("Three friends, one bill.");
};
```

`describe` says what the window shows. ui calls it for every frame it
draws, from the top, so there is no window to update later and no label to
keep: what `describe` says now is what you see.

Change a text in the code, and the program follows.

## Something to change

A widget that changes a value takes a pointer to it. The value is yours, in
a variable that outlives the frame, here a `static`.

```nox step 13
static bill: f64 = 64.0;

describe := proc(u: *mut ui.Ui) {
    u.heading("Split the bill");
    _ = u.number("Bill"&, bill mut&, .{ .lo = 0.0, .digits = 2 });
    u.label(f"The bill is {bill#.2f}.");
};
```

Drag the number sideways, or click it and type. The label needs no event to
hear about it: the next frame reads `bill` again.

`u.number` returns true in the frame where the number changed. This program
doesn't ask, so it drops the answer with `_ =`.

## Buttons

A button is true in the frame it is clicked, so what it does goes in an
`if`.

```nox step 17
static bill: f64 = 64.0;
static friends: u32 = 3;

describe := proc(u: *mut ui.Ui) {
    u.heading("Split the bill");
    _ = u.number("Bill"&, bill mut&, .{ .lo = 0.0, .digits = 2 });
    if u.button("One more friend") { friends += 1 }
    if u.button("One less") and friends > 1 { friends -= 1 }
    share := bill / f64.from(friends);
    u.label(f"{friends} friends, {share#.2f} each");
};
```

## Side by side

Widgets go below each other until a box says otherwise. `u.row` puts what
its body adds side by side. Its first argument is a `Box`: how wide it is,
the gap between its children, how they line up.

```nox step 20
static bill: f64 = 64.0;
static friends: u32 = 3;
static tip: f32 = 10.0;

LINE := ui.Box{ .width = .grow, .gap = 10.0, .align_y = .center };

describe := proc(u: *mut ui.Ui) {
    u.heading("Split the bill");
    u.row(LINE, proc() {
        u.label("Bill");
        u.spacer();
        _ = u.number("Bill"&, bill mut&, .{ .lo = 0.0, .digits = 2 });
    });
    u.row(LINE, proc() {
        u.label(f"{friends} friends");
        u.spacer();
        if u.button("-") and friends > 1 { friends -= 1 }
        if u.button("+") { friends += 1 }
    });
    u.label(f"Tip: {tip#.0f} %");
    _ = u.slider("Tip"&, tip mut&, 0.0, 25.0);
    total := bill * (1.0 + f64.from(tip) / 100.0);
    share := total / f64.from(friends);
    u.separator();
    u.heading(f"{share#.2f} each");
};
```

The row is as wide as the window (`.width = .grow`), and the spacer takes
the room that is left between the label and the buttons. Take a
`u.spacer()` out to see what it did.

The body of a row is a procedure written in place. It uses `u` and changes
`friends`, which belong to the code around it.

To try:

- A caption with the tip in money, under the slider: `u.caption(...)`.
- The name of the friend who pays, in a `u.text_field`. The
  [guide](../guide/text-editing.html) shows what it needs.

## In a window of your own

[Install Nox](https://neperion.github.io/noxlang/learn/install.html), make
a folder for the program, and name its two packages:
[media](https://neperion.github.io/media/) opens the window, and ui draws
in it.

```sh
mkdir split
cd split
nox fetch --save ui https://github.com/Neperion/ui/archive/{ui}.tar.gz
nox fetch --save media https://github.com/Neperion/media/archive/{media}.tar.gz
```

This writes `build.nox`, with a hash of each package. ui uses media too;
this is the commit it names, so that both talk about the same window. On
Linux, linking needs a few libraries:
`sudo apt install libwayland-dev libxcb1-dev libasound2-dev` on Debian and
Ubuntu.

Put the last program above in `app.nox`, under these lines, which the pages
leave out:

```nox
std := import("std.nox");
using std.prelude;
ui := import("ui");
export { describe }
```

And this in `main.nox`:

```nox file main.nox
```

Then run it:

```sh
nox run main.nox
```

`main.nox` stays the same for every tutorial: only `app.nox` changes. It
has a loop of its own because a program may have more to do in a frame than
its user interface; [A frame](../guide/a-frame.html) in the guide says what
each part is for. The first build compiles ui and media and takes a moment.
