# Why ui is the way it is

What was chosen, which mistakes of other libraries it avoids, and the test
that shows it. A change to one of these belongs in this page too.

## Described anew every frame

The program describes its whole window from its own data each frame, and a
widget answers where it is called: `if u.button("Save") { save() }`.

- **The mistake elsewhere**: with widgets that are created and kept (Qt,
  GTK, a page's DOM), the program and the widgets each have a copy of the
  same facts, and keeping them the same is most of the code: signals,
  bindings, "refresh" calls, and the bugs of the one that was forgotten.
- **What it costs**: the description runs every frame. A list describes only
  the rows in view, and a program draws only when `Ui.busy` says so.

## The layout is solved at the end

Children are laid out when the frame ends, with a subset of flexbox.

- **The mistake elsewhere**: the first immediate libraries place each widget
  as it is called, so a row can't be centred, or be as tall as its tallest
  child, without knowing sizes that come later. Programs then measure by
  hand, or draw a frame twice.
- **Here**: `fit`, `grow`, wrapping and alignment work in any order. What the
  pointer is over is tested against the boxes of the last frame, which are
  the ones on the screen.
- **Shown by**: `tests/layout_test.nox`.

## Events keep their order

`begin` takes all the events there are, and each does what it would have
done alone.

- **The mistake elsewhere**: a frame looks at the state its events leave: where the
  pointer is, which button is down, which keys were typed. After a slow
  frame that state hides what happened: a click and then a move counts
  where the pointer went, two clicks count as one, and "a, b, Left, c"
  becomes "abc" and then Left. Dear ImGui had it until version 1.87
  (2022), which hands events out over several frames when needed. This library had
  it too, and kept only 64 characters a frame.
- **Here**: the events that would hide or overtake each other never share a
  frame. A press and its release take one each, and so does a key that may
  move the keyboard, press a button or run a command. After one that may
  have opened something, one frame goes by before the next key or click, so
  that Enter answers the dialog that a click just opened. The rest waits in the
  `Ui`, and `busy()` is true until it had its turn.
- **A slow program doesn't fall behind**: moves of the pointer, turns of the
  wheel, text typed into a field and a held key's repeats go together, a
  thousand in a frame.
- **Shown by**: `tests/order_test.nox`, which also plays random sessions
  (clicks, drags, typing, Tab, shortcuts, the wheel) twice, all events at
  once and one at a time, and compares what the window shows.

## A theme is a struct

`Theme` has a typed field for each colour and measure, and a style for each
kind of widget.

- **The mistake elsewhere**: style sheets and style stacks (`push` and
  `pop`) find a wrong name or a missing `pop` when the program runs, if at
  all.
- **Here**: a wrong name doesn't compile. A theme file, read when the
  program runs, says which line is wrong.
- **Shown by**: `tests/look_test.nox`.
