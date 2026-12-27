<!-- A settings page -->
Settings are the plainest page there is, and a good place to learn how
boxes share the room and how a theme changes every widget at once.

## Rows that line up

```nox step 16
Settings := struct {
    sound: bool = true,
    volume: f32 = 0.6,
    language: usize = 0,
};
static now: Settings = .{ };
LANGUAGES := ["English"&, "Deutsch"&, "Français"&, "日本語"&];

// A row: what is set on the left, the widget that sets it on the right.
setting := proc(u: *mut ui.Ui, name: *str, widget: proc()) {
    line := ui.Box{ .width = .grow, .gap = 12.0, .align_y = .center };
    side := ui.Box{ .width = .{ .percent = 0.5 } };
    u.row(line, proc() {
        u.label(f"{name*}");
        u.spacer();
        u.box(side, widget);
    });
};

describe := proc(u: *mut ui.Ui) {
    u.heading("Settings");
    setting(u, "Sound"&, proc() {
        _ = u.toggle("On", now.sound mut&);
    });
    setting(u, "Volume"&, proc() {
        _ = u.slider("Volume"&, now.volume mut&, 0.0, 1.0);
    });
    setting(u, "Language"&, proc() {
        _ = u.dropdown("Language"&, LANGUAGES&, now.language mut&);
    });
};
```

`setting` is a procedure of yours that takes a body, like `u.row` does. A
page made of the same few pieces is a page whose rows line up.

A box is as large as its content (`.fit`, what you get when you say
nothing), takes a share of the room that is left (`.grow`), or is a part of
its parent (`.percent`) or a fixed size (`.fixed`). Here every widget has
half of the row.

## What depends on what

```nox step 16
Settings := struct {
    sound: bool = true,
    volume: f32 = 0.6,
    language: usize = 0,
};
static now: Settings = .{ };
LANGUAGES := ["English"&, "Deutsch"&, "Français"&, "日本語"&];

// A row: what is set on the left, the widget that sets it on the right.
setting := proc(u: *mut ui.Ui, name: *str, widget: proc()) {
    line := ui.Box{ .width = .grow, .gap = 12.0, .align_y = .center };
    side := ui.Box{ .width = .{ .percent = 0.5 } };
    u.row(line, proc() {
        u.label(f"{name*}");
        u.spacer();
        u.box(side, widget);
    });
};

describe := proc(u: *mut ui.Ui) {
    u.heading("Settings");
    setting(u, "Sound"&, proc() {
        _ = u.toggle("On", now.sound mut&);
    });
    u.enabled(now.sound, proc() {
        setting(u, "Volume"&, proc() {
            _ = u.slider("Volume"&, now.volume mut&, 0.0, 1.0);
        });
    });
    setting(u, "Language"&, proc() {
        _ = u.dropdown("Language"&, LANGUAGES&, now.language mut&);
    });
};
```

Turn the sound off: the volume fades and takes no clicks. When a setting
should disappear instead, put it in an `if`.

## A look of its own

```nox step 22
Settings := struct {
    sound: bool = true,
    volume: f32 = 0.6,
    language: usize = 0,
    dark: bool = true,
    accent: usize = 0,
    corners: f32 = 6.0,
};
static now: Settings = .{ };
LANGUAGES := ["English"&, "Deutsch"&, "Français"&, "日本語"&];
ACCENTS := ["Coral"&, "Leaf"&, "Sky"&];
COLOURS: [.]u32 = [0xf26b4e, 0x3f9d5a, 0x2f8fdd];

theme := proc() -> ui.Theme {
    t := ui.Theme.dark() if now.dark else ui.Theme.light();
    t.accent = ui.rgb(COLOURS[now.accent]);
    t.primary.fill = t.accent;
    t.primary.border = t.accent;
    t.primary.hover = t.accent.mix(t.text, 0.15);
    t.primary.press = t.accent.mix(t.text, 0.3);
    t.radius = now.corners;
    t.button.radius = now.corners;
    t.primary.radius = now.corners;
    return t;
};

// A row: what is set on the left, the widget that sets it on the right.
setting := proc(u: *mut ui.Ui, name: *str, widget: proc()) {
    line := ui.Box{ .width = .grow, .gap = 12.0, .align_y = .center };
    side := ui.Box{ .width = .{ .percent = 0.5 } };
    u.row(line, proc() {
        u.label(f"{name*}");
        u.spacer();
        u.box(side, widget);
    });
};

describe := proc(u: *mut ui.Ui) {
    u*.theme = theme();
    u.heading("Settings");
    setting(u, "Sound"&, proc() {
        _ = u.toggle("On", now.sound mut&);
    });
    u.enabled(now.sound, proc() {
        setting(u, "Volume"&, proc() {
            _ = u.slider("Volume"&, now.volume mut&, 0.0, 1.0);
        });
    });
    setting(u, "Language"&, proc() {
        _ = u.dropdown("Language"&, LANGUAGES&, now.language mut&);
    });
    u.separator();
    setting(u, "Dark"&, proc() {
        _ = u.toggle("On", now.dark mut&);
    });
    setting(u, "Accent"&, proc() {
        _ = u.dropdown("Accent"&, ACCENTS&, now.accent mut&);
    });
    setting(u, "Corners"&, proc() {
        _ = u.slider("Corners"&, now.corners mut&, 0.0, 16.0);
    });
};
```

A `Theme` is a value like any other: colours, corners, gaps, and a style
for each kind of widget. This program makes one from its settings in every
frame, starting from one of ui's own. Nothing has to be told that the
colour changed.

Two toggles are called "On", and ui must not mix them up. They stand in
different rows, and a widget's place counts as well as its name.

## Save, or take it back

```nox step 25
Settings := struct {
    sound: bool = true,
    volume: f32 = 0.6,
    language: usize = 0,
    dark: bool = true,
    accent: usize = 0,
    corners: f32 = 6.0,
};
static now: Settings = .{ };
static saved: Settings = .{ };
static asking: bool = false;
LANGUAGES := ["English"&, "Deutsch"&, "Français"&, "日本語"&];
ACCENTS := ["Coral"&, "Leaf"&, "Sky"&];
COLOURS: [.]u32 = [0xf26b4e, 0x3f9d5a, 0x2f8fdd];

theme := proc() -> ui.Theme {
    t := ui.Theme.dark() if now.dark else ui.Theme.light();
    t.accent = ui.rgb(COLOURS[now.accent]);
    t.primary.fill = t.accent;
    t.primary.border = t.accent;
    t.primary.hover = t.accent.mix(t.text, 0.15);
    t.primary.press = t.accent.mix(t.text, 0.3);
    t.radius = now.corners;
    t.button.radius = now.corners;
    t.primary.radius = now.corners;
    return t;
};

// A row: what is set on the left, the widget that sets it on the right.
setting := proc(u: *mut ui.Ui, name: *str, widget: proc()) {
    line := ui.Box{ .width = .grow, .gap = 12.0, .align_y = .center };
    side := ui.Box{ .width = .{ .percent = 0.5 } };
    u.row(line, proc() {
        u.label(f"{name*}");
        u.spacer();
        u.box(side, widget);
    });
};

describe := proc(u: *mut ui.Ui) {
    u*.theme = theme();
    u.heading("Settings");
    setting(u, "Sound"&, proc() {
        _ = u.toggle("On", now.sound mut&);
    });
    u.enabled(now.sound, proc() {
        setting(u, "Volume"&, proc() {
            _ = u.slider("Volume"&, now.volume mut&, 0.0, 1.0);
        });
    });
    setting(u, "Language"&, proc() {
        _ = u.dropdown("Language"&, LANGUAGES&, now.language mut&);
    });
    u.separator();
    setting(u, "Dark"&, proc() {
        _ = u.toggle("On", now.dark mut&);
    });
    setting(u, "Accent"&, proc() {
        _ = u.dropdown("Accent"&, ACCENTS&, now.accent mut&);
    });
    setting(u, "Corners"&, proc() {
        _ = u.slider("Corners"&, now.corners mut&, 0.0, 16.0);
    });
    u.row(.{ .width = .grow, .gap = 10.0 }, proc() {
        u.spacer();
        if u.button("Reset") { asking = true }
        u.enabled(now != saved, proc() {
            if u.button_primary("Save") {
                saved = now;
                u.toast("Settings saved");
            }
        });
    });
    text := "Every setting goes back to what it was at first.";
    if u.confirm("Reset"&, asking mut&, "Reset?", text) == true {
        now = .{ };
    }
};
```

"Save" wakes up when something differs from what was saved, and goes back
to sleep when you undo the change by hand: the condition is asked again in
every frame.

`u.confirm` shows its question while `asking` is true, and sets it back to
false when the question is answered. Its answer is true for OK, false for
Cancel, and `null` in all the frames before.

A real program would write `saved` to a file. A theme can live in a file
too: [Theme](../guide/theme.html) in the guide shows how it is read.

To try:

- An accent of your own, in `ACCENTS` and `COLOURS`.
- `t.spacing` and `t.marks.size` in `theme`.
