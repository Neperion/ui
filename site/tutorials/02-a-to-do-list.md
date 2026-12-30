<!-- A to-do list -->
A list that grows, with a widget or two on each line. This is where a user
interface has to know which line you clicked.

## Add a line

```nox step 18
a := std.heap.allocator;
Task := struct { text: String, done: bool = false };
static tasks: List(Task) = .{ };
static next: String = .{ };

describe := proc(u: *mut ui.Ui) {
    u.heading("To do");
    hint := ui.Field{ .hint = "Something to do, then Enter"& };
    entered := u.text_field_with("Next"&, next mut&, hint);
    if entered and next.text.len > 0 {
        _ = tasks mut&.append(a, .{ .text = next });
        next = .{ };
    }
    for t: in tasks.elems { u.label(f"{t*.text.text*}") }
};
```

The text field edits `next`, a `String` that belongs to the program. It
returns true when Enter was pressed in it. The task then takes the string,
and `next` starts again with an empty one.

The list on screen is a `for` loop. Nothing adds a label when a task
arrives: there is one more turn of the loop in the next frame. Type two or
three tasks to see it.

`tasks mut&.append` can run out of memory, and says so in its result. This
small program ignores it with `_ =`.

## Tick it off

```nox step 20
a := std.heap.allocator;
Task := struct { text: String, done: bool = false };
static tasks: List(Task) = .{ };
static next: String = .{ };

describe := proc(u: *mut ui.Ui) {
    u.heading("To do");
    hint := ui.Field{ .hint = "Something to do, then Enter"& };
    entered := u.text_field_with("Next"&, next mut&, hint);
    if entered and next.text.len > 0 {
        _ = tasks mut&.append(a, .{ .text = next });
        next = .{ };
    }
    left: usize = 0;
    for t: in tasks.elems {
        _ = u.checkbox(f"{t*.text.text*}", t*.done mut&);
        if !t*.done { left += 1 }
    }
    u.caption(f"{left} left");
};
```

The checkbox changes the task itself: `t` points at it in the list.

ui remembers a few things about each widget between frames, such as which
one is being pressed or has the keyboard. It knows a widget by its label,
and two with the same label by their order: two tasks called "Call home"
are the first and the second.

That is enough for a checkbox. When each line has a text field, and lines
come and go while someone types, the second field may be another line's a
moment later. Then give each task a number of its own and describe its
widgets in `u.scope(t*.id, proc() { ... })`: names count apart in each
scope, and what is typed stays with its task.

## Take it away

```nox step 20
a := std.heap.allocator;
Task := struct { text: String, done: bool = false };
static tasks: List(Task) = .{ };
static next: String = .{ };
LINE := ui.Box{ .width = .grow, .gap = 10.0, .align_y = .center };

describe := proc(u: *mut ui.Ui) {
    u.heading("To do");
    hint := ui.Field{ .hint = "Something to do, then Enter"& };
    entered := u.text_field_with("Next"&, next mut&, hint);
    if entered and next.text.len > 0 {
        _ = tasks mut&.append(a, .{ .text = next });
        next = .{ };
    }
    left: usize = 0;
    gone: ?usize = null;
    for t: in tasks.elems, i: usize in 0.. {
        u.row(LINE, proc() {
            _ = u.checkbox(f"{t*.text.text*}", t*.done mut&);
            u.spacer();
            if u.icon_button("Remove"&, .trash) { gone = i }
            u.tooltip("Remove");
        });
        if !t*.done { left += 1 }
    }
    if gone? => i: {
        task := tasks mut&.remove(i);
        task.text mut&.drop(a);
    }
    u.caption(f"{left} left");
};
```

Type a few tasks again: each step is a program of its own, and starts empty.

The button only notes which task goes. Removing it inside the loop would
move the tasks after it while the loop is still walking through them; after
the loop, nothing points into the list any more.

A tooltip belongs to the widget described just before it.

## All, to do, done

```nox step 24
a := std.heap.allocator;
Task := struct { text: String, done: bool = false };
static tasks: List(Task) = .{ };
static next: String = .{ };
SHOWN := ["All"&, "To do"&, "Done"&];
static shown: usize = 0;
LINE := ui.Box{ .width = .grow, .gap = 10.0, .align_y = .center };
REST := ui.Box{ .width = .grow, .height = .grow, .gap = 6.0 };

describe := proc(u: *mut ui.Ui) {
    u.heading("To do");
    hint := ui.Field{ .hint = "Something to do, then Enter"& };
    entered := u.text_field_with("Next"&, next mut&, hint);
    if entered and next.text.len > 0 {
        _ = tasks mut&.append(a, .{ .text = next });
        next = .{ };
    }
    _ = u.tabs("Shown"&, SHOWN&, shown mut&);
    left: usize = 0;
    gone: ?usize = null;
    u.scroll("Tasks"&, REST, proc() {
        for t: in tasks.elems, i: usize in 0.. {
            if !t*.done { left += 1 }
            if shown == 1 and t*.done { continue }
            if shown == 2 and !t*.done { continue }
            u.row(LINE, proc() {
                _ = u.checkbox(f"{t*.text.text*}", t*.done mut&);
                u.spacer();
                if u.icon_button("Remove"&, .trash) { gone = i }
                u.tooltip("Remove");
            });
        }
    });
    if gone? => i: {
        task := tasks mut&.remove(i);
        task.text mut&.drop(a);
    }
    u.caption(f"{left} left");
};
```

The tabs change `shown`, and the loop skips what it doesn't want. There is
no second list to keep up to date with the first.

`u.scroll` is a box that scrolls when its children don't fit. With
`.height = .grow` it takes the height the other widgets leave, so the count
stays at the bottom.

To try:

- A "Clear done" button beside the count. Which tasks go, and in what order
  can you remove them?
- `u.enabled(left > 0, proc() { ... })` around a button: it fades and takes
  no clicks while there is nothing left to do.
