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

## Each event has one owner

A game, a map or a drawing under the Ui gets the events that aren't the
Ui's, one by one (`Ui.unhandled`).

- **The mistakes elsewhere**: Dear ImGui answers with two flags a frame,
  `WantCaptureMouse` and `WantCaptureKeyboard`. A flag can't say that a key
  pressed in the game has to be let go in the game, so its FAQ tells each
  program to keep a list of the keys it gave away. Programs that don't have
  a player who walks on after the chat opened, or whose T, held a little
  long, is typed into it. egui answers for each event, but takes Tab always;
  in Unreal's UMG too, Tab moves into the first widget and the player stops.
  In Godot a control that fills the window swallows the clicks of the game
  behind it though it shows nothing, until its `mouse_filter` is changed.
- **Here**: the Ui keeps the list. A key, a button, a finger, a stick goes
  up where it went down. A box counts when it shows something, so a layout
  that fills the window takes no clicks from the game. Whether a widget used
  a key is known when the frame ends, so a program gets the keys no widget
  had a use for, instead of none while a button has the keyboard.
- **`overlay` is one switch**: a window full of widgets and a panel over a
  game want opposite things of Tab, Space, the arrows and a gamepad, and a
  library can't tell which it is in. Guessing (by whether there is a
  background) would leave a menu over a game's picture without a gamepad,
  and nothing would say why.
- **No waiting**: what is the game's comes in the frame it happened in, all
  of it. Only what follows a click or a key of the Ui's waits for the next
  frame, as in "Events keep their order".
- **Shown by**: `tests/overlay_test.nox`, a case for each of these mistakes;
  the random sessions of `tests/order_test.nox` compare which events the
  program got, too.

## Widgets are known by name

A widget's id, by which its state is kept from one frame to the next, is its
label or name, and its place among those with the same one.

- **The mistakes elsewhere**: Dear ImGui's FAQ calls two widgets with one
  label "the most common user mistake": they have one id, and the ways out
  are marks in the label (`"Save##2"`, `"Save###key"`) or `PushID`. Widgets
  numbered by position instead lose the keyboard, or hand it to a
  neighbour, when a message appears above a form. ui had both: a click on
  one of two equal buttons in a box pressed both, and the boxes around a
  widget were counted by position.
- **Here**: a second "Save" is the second "Save". Rows, columns and panels
  don't count, so what appears between them changes nothing. A key apart
  from the label is a parameter, `u.button(f"Send ({n})", "send"&)`, and
  items that come and go have `u.scope(item.id, ...)`.
- **What is left is told**: in debug builds, when one of several fields with
  a name goes while another is typed into, or when a program gives one id
  to two elements of its own.
- **What it costs**: about 50 ns a widget.
- **Shown by**: `tests/ids_test.nox`.

## A widget keeps a type of its own

What a widget has to know in the next frame (where a drag began, where the
caret is) the Ui keeps for it: `u.state(id, Grip{ })` is its `Grip`, the same
one every frame, found by its id and its type.

- **The mistakes elsewhere**: Dear ImGui's storage holds numbers and untyped
  pointers ("Types are NOT stored, so it is up to you to make sure your Key
  don't collide"), a pointer into it is good until the next value is added,
  and nothing goes before `Clear`. egui finds a value by id and type, but
  hands out a copy, to put back after each change, and what a program put
  there stays until the program ends or removes it. This library had one struct of
  120 bytes for everything any of its widgets kept, copied out and back, and
  a widget of a program's own had to make do with its fields.
- **Here**: each state has memory of its own, so its pointer is good until
  the frame ends whatever else is described, and the widget writes to it
  directly. It goes when a frame has passed without the widget, with `.drop`
  when it owns something. ui's own widgets use the same call: a caret, a
  split's bar, a tree's node are each a small type beside the widget.
- **What a widget keeps isn't what the program knows**: a value, a choice, a
  text are passed by pointer, so the program can save and set them.
- **What it costs**: a lookup, under 10 ns. A frame of 2,000 buttons,
  described and laid out: 0.60 ms with the one struct, 0.45 ms now.
- **Shown by**: `tests/state_test.nox`: random widgets of three types that
  come and go for 3,000 frames, against a list of what should be there; and
  `tests/sessions_test.nox`, where every example gives all its memory back.

## Texts are measured once

A paragraph is measured the first frame it is there and broken into lines
the first time it has a width. Every frame after that finds what was found,
by the paragraph's bytes and fonts.

- **The mistake elsewhere**: an immediate library is described anew every
  frame, and the simple ones measure anew too. Dear ImGui does, and leaves
  it to the program to skip what is out of view (`ImGuiListClipper`). egui
  has kept laid-out texts for long, but whole ones: until version 0.32
  (2025) a letter typed in a long text laid all of it out again. This
  library measured each word of a paragraph from the start of its line,
  several times a frame.
- **Here**: the unit is the paragraph, so typing in a long note measures the
  line typed on. A text area looks its paragraphs up and describes the lines
  in view. What the last frames didn't show is forgotten once it takes more
  room than what they did.
- **What it costs** (one core, `-O fast`): laying out 100 paragraphs of
  40 words: 112 ms a frame before, 0.012 ms now, and 0.5 ms the first time.
  A text area with a note of 20 KB: 38 ms before, 0.06 ms now; of 1 MB:
  0.55 ms, and 18 ms the first frame.
- **Shown by**: `tests/wrap_test.nox`: thousands of random texts, plain and
  rich, broken into the lines that measuring each piece by itself gives, and
  100,000 frames of new texts in 160 KB.

## Lines end where the script lets them

- **The mistake elsewhere**: breaking at spaces only. A Japanese paragraph
  is then one line, drawn past its box, and so is a long address. Breaking
  at any character once a line is full, the other shortcut, puts a full stop
  at the start of a line and cuts words that would have fitted.
- **Here**: Unicode's line breaking rules (UAX #14, in the standard library,
  tested with Unicode's own 19,000 cases). A word is cut only when nothing
  else in the window can give it room, between two whole characters.
- **The caret**: where a line is broken without a space, the end of one line
  and the start of the next are the same place in the text. The caret
  remembers which of the two it was put at: End and a click past the end
  stay on their line.
- **Shown by**: `tests/wrap_test.nox`, `tests/edit_test.nox`.

## A theme is a struct

`Theme` has a typed field for each colour and measure, and a style for each
kind of widget.

- **The mistake elsewhere**: style sheets and style stacks (`push` and
  `pop`) find a wrong name or a missing `pop` when the program runs, if at
  all.
- **Here**: a wrong name doesn't compile. A theme file, read when the
  program runs, says which line is wrong.
- **Shown by**: `tests/look_test.nox`.
