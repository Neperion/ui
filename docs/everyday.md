# Everyday tasks with a user interface

What programs with buttons and lists do, each as a whole program to copy:
`nox run` it, once `nox fetch --save ui` has put ui into your `build.nox`
([Getting started](../README.md#getting-started)). The tests build and run
every one of them.

All have the same three parts. A struct holds the program's own data. Its
`show` describes the window from that data, and is called for each frame.
`main` hands both to `ui.run`, which opens the window, waits while nothing
happens, and ends when the window is closed.

The data is `static`, so that the same program works in a page too, where
`main` returns before the first frame.

[ui's README](../README.md) has every widget; pictures, sound, games and the
clipboard are in [media's tasks](https://github.com/Neperion/media/blob/main/docs/everyday.md),
files, dates and the web in the
[standard library's](https://github.com/Neperion/nox/blob/main/docs/learn/everyday.md).

## A form

Fields of every kind, a button that waits until the form is filled in, and
a word at the bottom when it is sent.

```nox
std := import("std.nox");
using std.prelude;
ui := import("ui");

SIZES := ["Small"&, "Medium"&, "Large"&];

Order := struct {
    name: String = .{ },
    email: String = .{ },
    size: usize = 1,
    count: f64 = 1.0,
    gift: bool = false,
    message: String = .{ },
};

Order.show := proc(this: *mut Self, u: *mut ui.Ui) {
    u.column(.{ .padding = ui.Insets.all(20.0), .gap = 12.0, .width = .grow, .height = .grow }, proc() {
        u.heading("Order a shirt");
        // names on the left, fields on the right, lined up
        u.box(.{ .direction = .grid, .columns = 2, .gap = 10.0, .align_y = .center, .width = .grow }, proc() {
            u.label("Name");
            _ = u.text_field("name"&, this*.name mut&);
            u.label("E-mail");
            _ = u.text_field_with("email"&, this*.email mut&, .{ .hint = "you@example.org"& });
            u.label("Size");
            _ = u.dropdown("size"&, SIZES&[..], this*.size mut&);
            u.label("How many");
            _ = u.number("count"&, this*.count mut&, .{ .lo = 1.0, .hi = 20.0 });
        });
        _ = u.checkbox("It is a gift", this*.gift mut&);
        if this*.gift {
            u.label("Message");
            _ = u.text_area("message"&, this*.message mut&, .{ .width = .grow, .height = .grow });
        } else {
            u.spacer();
        }
        ready := this*.name.text.len > 0 and this*.email.text.contains("@"&);
        u.enabled(ready, proc() {
            if u.button_primary("Order") { u.toast(f"Thank you, {this*.name.text}") }
        });
    });
};

main := proc() -> Result(ui.MediaError) {
    static order: Order = .{ };
    return ui.run(.{ .title = "Order"&, .size = [420, 480], .min_size = [320, 360] }, order mut&, Order.show);
};
```

## A long table to search and sort

A hundred thousand rows: only those in view are described, so it is as quick
as ten.

```nox
std := import("std.nox");
using std.prelude;
ui := import("ui");

Row := struct { id: u32, weight: f32 };

COLUMNS := [
    ui.Column{ .name = "Parcel"&, .width = 140.0 },
    ui.Column{ .name = "Weight"&, .width = 120.0 },
    ui.Column{ .name = "Goes to"&, .grow = true },
];
CITIES := ["Paris"&, "Lisbon"&, "Oslo"&, "Vienna"&, "Dublin"&];

Parcels := struct {
    rows: List(Row) = .{ },
    shown: List(u32) = .{ },            // the rows that the search lets through
    search: String = .{ },
    picked: ?usize = null,
    sort: ui.Sort = .{ },
};

Parcels.show := proc(this: *mut Self, u: *mut ui.Ui) {
    a := std.heap.allocator;
    if u*.frame == 1 {
        numbers := std.random.Xoshiro256.new(1);
        r := numbers mut&.random();
        for id: u32 in 1..100_001 {
            _ = this*.rows mut&.append(a, .{ .id = id, .weight = r.float(f32) * 30.0 });
        }
        this.look(a);
    }
    u.column(.{ .padding = ui.Insets.all(12.0), .gap = 8.0, .width = .grow, .height = .grow }, proc() {
        before := this*.search.text.len;
        _ = u.text_field_with("search"&, this*.search mut&, .{ .hint = "A city"& });
        if this*.search.text.len != before { this.look(a) }
        got := u.table("parcels"&, .{ .width = .grow, .height = .grow }, COLUMNS&[..], this*.shown.elems.len, this*.picked mut&, this*.sort mut&, proc(at: usize, column: usize) {
            row := this*.rows.elems[usize.from(this*.shown.elems[at]*)];
            switch column {
                0 do { u.label(f"{row*.id}") }
                1 do { u.label(f"{row*.weight#.1} kg") }
                else { u.label(city(row)*) }
            }
        });
        if got.sorted { this.order() }
        u.caption(f"{this*.shown.elems.len} parcels");
    });
};

city := proc(row: *Row) -> *str { return CITIES[usize.from(row*.id % 5)] };

// The rows whose city starts with what is typed.
Parcels.look := proc(this: *mut Self, a: Allocator) {
    this*.shown mut&.clear();
    this*.picked = null;
    for row: in this*.rows.elems, i: u32 in 0.. {
        if city(row).starts_with(this*.search.text) { _ = this*.shown mut&.append(a, i) }
    }
    this.order();
};

Parcels.order := proc(this: *mut Self) {
    column := this*.sort.column? orelse return;
    down := this*.sort.descending;
    std.sort.sort_by(this*.shown.elems, proc(x:, y:) -> {
        a := this*.rows.elems[usize.from(y if down else x)];
        b := this*.rows.elems[usize.from(x if down else y)];
        if column == 0 { return a*.id < b*.id }
        if column == 1 { return a*.weight < b*.weight }
        return city(a).order(city(b)) == .less;
    });
};

main := proc() -> Result(ui.MediaError) {
    static parcels: Parcels = .{ };
    return ui.run(.{ .title = "Parcels"&, .size = [560, 480] }, parcels mut&, Parcels.show);
};
```

## Notes: a menu, files, and "Save the changes?"

A menu with its shortcuts, the system's dialogs to open and save, and a
question before the window closes on work that isn't saved.

```nox
std := import("std.nox");
using std.prelude;
ui := import("ui");

Notes := struct {
    text: String = .{ },
    path: String = .{ },            // empty: not saved yet
    changed: bool = false,
    saving: bool = false,           // the dialog that is open is to save
    asking: bool = false,           // "Save the changes?" is open
};

Notes.show := proc(this: *mut Self, u: *mut ui.Ui) {
    a := std.heap.allocator;
    u.menu_bar(proc() {
        u.menu("File", proc() {
            if u.menu_item("Open...", "Ctrl+O"&) {
                this*.saving = false;
                _ = u.choose_file(.{ .title = "Open"& });
            }
            if u.menu_item("Save", "Ctrl+S"&) { this.save(u) }
            u.separator();
            if u.menu_item("Quit", "Ctrl+Q"&) { u*.closing = true }
        });
    });
    if u.text_area("notes"&, this*.text mut&, .{ .width = .grow, .height = .grow }) { this*.changed = true }

    // the frame in which a dialog closes
    if u.chosen_files()? => files: {
        path := (*str).parse(files.paths[0]*).ok orelse return;
        this*.path mut&.clear();
        _ = this*.path mut&.append(a, path);
        if this*.saving { this.save(u) } else { this.open(u) }
    }

    // closing: not before the question is answered
    if u*.closing and this*.changed {
        u*.closing = false;
        this*.asking = true;
    }
    if u.ask("close"&, this*.asking mut&, "Save the changes?", "They are lost otherwise.", ["Save"&, "Don't save"&, "Cancel"&]&)? => answer: {
        if answer == 0 { this.save(u) }
        if answer == 1 { this*.changed = false }
        if answer < 2 and !this*.changed { u*.closing = true }
    }
};

Notes.open := proc(this: *mut Self, u: *mut ui.Ui) {
    a := std.heap.allocator;
    if std.fs.read_file(std.Stream.blocking(), a, this*.path.text).ok => bytes: {
        defer a.free(bytes);
        this*.text mut&.clear();
        _ = this*.text mut&.print(a, f"{bytes#s}");     // (what isn't text shows as such)
        this*.changed = false;
    } else {
        u.toast("That file can't be read");
    }
};

Notes.save := proc(this: *mut Self, u: *mut ui.Ui) {
    if this*.path.text.len == 0 {
        this*.saving = true;
        _ = u.choose_file(.{ .title = "Save"&, .save = true, .name = "notes.txt"& });
        return;
    }
    if std.fs.write_file(std.Stream.blocking(), this*.path.text, this*.text.text).ok {
        this*.changed = false;
        u.toast("Saved");
    } else {
        u.toast("That file can't be written");
    }
};

main := proc() -> Result(ui.MediaError) {
    static notes: Notes = .{ };
    return ui.run(.{ .title = "Notes"&, .size = [560, 420] }, notes mut&, Notes.show);
};
```

## Work that takes long

A thread does it, the window keeps answering, and a bar shows how far it is.
The thread wakes the window when there is something new to show.

```nox
std := import("std.nox");
using std.prelude;
ui := import("ui");

STEPS := 200;

Work := struct {
    thread: ?std.thread.Thread = null,
    done: std.atomic.Value(u32) = .{ .raw = 0 },        // steps finished: written by the thread, read by the window
    stop: std.atomic.Value(bool) = .{ .raw = false },
};

Work.show := proc(this: *mut Self, u: *mut ui.Ui) {
    done := this*.done&.load(.acquire);
    u.column(.{ .padding = ui.Insets.all(20.0), .gap = 12.0, .width = .grow, .height = .grow }, proc() {
        u.progress(f32.from(done) / f32.from(STEPS));
        if this*.thread != null and done < STEPS {
            u.label(f"Step {done} of {STEPS}");
            if u.button("Stop") { this.finish() }
        } else {
            u.label(("Done"& if done == STEPS else "Ready"&)*);
            if u.button_primary("Start") {
                this.finish();
                this*.done mut&.store(0, .release);
                this*.thread = std.thread.Thread.spawn(std.heap.allocator, work, (this, u*.window?)).ok;
            }
        }
    });
    if u*.closing { this.finish() }
};

// Ends the thread, whatever it is at.
Work.finish := proc(this: *mut Self) {
    if this*.thread? mut& => thread: {
        this*.stop mut&.store(true, .release);
        thread*.join();
    }
    this*.thread = null;
    this*.stop mut&.store(false, .release);
};

work := proc(this: *mut Work, window: *ui.Window) {
    for step: u32 in 1..STEPS + 1 {
        if this*.stop&.load(.acquire) { return }
        _ = std.time.sleep(std.Stream.blocking(), 10_000_000);         // (the work)
        this*.done mut&.store(step, .release);
        window.wake();
    }
};

main := proc() -> Result(ui.MediaError) {
    static state: Work = .{ };
    return ui.run(.{ .title = "Work"&, .size = [360, 160] }, state mut&, Work.show);
};
```

## A drawing that moves

A clock and a curve, drawn on a canvas. `u.wake` asks for the next frame, so
the program sleeps in between.

```nox
std := import("std.nox");
using std.prelude;
ui := import("ui");

Clock := struct {
    zone: std.time.Zone,                    // where the computer is
    points: [200][2]f32 = undefined,
};

Clock.show := proc(this: *mut Self, u: *mut ui.Ui) {
    u.column(.{ .padding = ui.Insets.all(16.0), .gap = 12.0, .width = .grow, .height = .grow }, proc() {
        now := this*.zone&.date_time(std.time.nano_timestamp(std.Stream.blocking()));
        u.heading(f"{now.hour#02}:{now.minute#02}:{now.second#02}");
        c := u.canvas("curve"&, .{ .width = .grow, .height = .grow });
        for p: in this*.points mut&, i: in 0.. {
            x := f32.from(i) / 199.0;
            y := std.math.sin(x * 12.0 + f32.from(u*.now)) * 0.4 + 0.5;
            p* = [x * c.size[0], y * c.size[1]];
        }
        c.lines(this*.points&[..], 2.0, u*.theme.accent);
        if c.pointer? => at: { c.circle(at, 5.0, u*.theme.text) }
    });
    u.wake(u*.now + 0.05);          // twenty times a second
};

main := proc() -> Result(ui.MediaError) {
    static clock: Clock = undefined;
    here := std.time.Zone.local(std.Stream.blocking(), std.heap.allocator).ok orelse std.time.Zone.utc();
    clock = .{ .zone = here };
    return ui.run(.{ .title = "Clock"&, .size = [480, 260] }, clock mut&, Clock.show);
};
```

## Your own look, your own font, a picture

Without a `theme`, the window is light or dark as the desktop is. Any part
of a theme can change; a theme can come from a file too
([Theme](../README.md#theme)).

```nox
std := import("std.nox");
using std.prelude;
builtin := import("builtin");
ui := import("ui");

FONT := builtin.read_file("Go-Regular.ttf");

Look := struct { picture: ?ui.ImageId = null, tab: usize = 0 };

Look.show := proc(this: *mut Self, u: *mut ui.Ui) {
    if this*.picture == null {
        // a picture made here; `media.image.decode` reads one from a file, and `u.add_picture` takes it
        pixels: [64 * 64][4]u8 = undefined;
        for p: in pixels mut&, i: usize in 0.. { p* = [u8.truncate(i % 64 * 4), 90, u8.truncate(i / 64 * 4), 255] }
        this*.picture = u.add_image(64, 64, ([*]u8).from(pixels[&])[0..64 * 64 * 4]);
    }
    u.column(.{ .padding = ui.Insets.all(16.0), .gap = 12.0, .width = .grow, .height = .grow }, proc() {
        _ = u.tabs("pages"&, ["Picture"&, "Text"&]&, this*.tab mut&);
        if this*.tab == 0 {
            u.image(this*.picture?, .{ .width = .{ .fixed = 160.0 } }, 12.0);
            u.tooltip("Its corners are round");
        } else if u.markdown("## Written in *markdown*\n\n- with **lists**\n- and [links](https://neperion.github.io/ui/)"&)? => link: {
            _ = u.open_link(link);
        }
    });
};

main := proc() -> Result(ui.MediaError) {
    static look: Look = .{ };
    theme := ui.Theme.light();
    theme.accent = ui.rgb(0xc2410c);
    theme.button.radius = 2.0;
    fonts := ui.Fonts.load(std.heap.allocator, FONT&, FONT&, 16.0).ok orelse std.panic("the font is damaged");
    return ui.run(.{ .title = "Look"&, .size = [420, 300], .theme = theme, .fonts = fonts }, look mut&, Look.show);
};
```

## Test it, without a window

A `Driver` finds widgets by what they are and what they are called, as a
screen reader does, and uses them.

```nox
std := import("std.nox");
using std.prelude;
ui := import("ui");
testing := std.testing;

Counter := struct { clicks: i32 = 0, name: String = .{ } };

Counter.show := proc(this: *mut Self, u: *mut ui.Ui) {
    u.label(f"Clicked {this*.clicks} times");
    if u.button("Click me") { this*.clicks += 1 }
    _ = u.text_field("Name"&, this*.name mut&);
};

test_counter := proc() -> Result(Error) {
    a := testing.allocator;
    counter: Counter = .{ };
    defer counter.name mut&.drop(a);
    u := ui.Ui.new(a, ui.Theme.light());
    defer u mut&.drop();
    show := proc(at: usize, u: *mut ui.Ui) { (*mut Counter).from(at).show(u) };
    d := ui.Driver.new(u mut&, [300, 200], usize.from(counter mut&), show&);
    _ = d mut&.click(.button, "Click me"&);
    _ = d mut&.type_into(.text_input, "Name"&, "Ada"&);
    try testing.expect(counter.clicks == 1);
    try testing.expect(d&.has(.label, "Clicked 1 times"&));
    return testing.expect_equal_strings("Ada"&, counter.name.text);
};
```
