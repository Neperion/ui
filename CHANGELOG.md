# Changelog

ui has no numbered versions yet: they start with Nox's first release.
Until then a program names a commit (`nox fetch --save ui URL`), any of
which may break code. What does is marked **breaking** here.

## Unreleased

- **`ui.run` is a window and its loop in one call**: a program with a button
  takes 14 lines instead of 40, needs only ui in its `build.nox`, sleeps
  while nothing happens, and works in a page too. `u.window` is the window,
  `u.closing` says that the person closes it and lets the program refuse,
  `u.due()` how long until the Ui wants a frame.
- [Everyday tasks](docs/everyday.md): seven programs to copy, from a form to
  a table of a hundred thousand rows, built and run by the tests.
- A character is a `char`, Nox's new type for one, where it was a `u32`
  (**breaking**): what was typed (`Typed.char`, `Input.first_char`) and
  what `Fonts.glyph` and `BitmapFont.glyph` take. The character before,
  for kerning, is `null` at the start of a line, not 0. ui needs a Nox
  that has `char`, and media's version with it.
- **Events keep their order**, however many come in a frame: two clicks
  between two frames are two clicks.
- **Widgets with the same name each get their own id** (breaking for a
  widget of your own that relied on two calls giving the same one).
- **Pictures at their own size are copied**, not sampled: on the processor a
  picture of 1700 by 1350 pixels took 100 ms to draw and takes 5. An opaque box
  is filled a row at a time: a window of 2560 by 1440 took 4 to 6 ms and takes 0.7.
- **Texts are measured once**, not each frame: a hundred wrapped paragraphs
  took 112 ms a frame to lay out and take 0.01.
- Lines end where Unicode allows it (UAX #14): after a hyphen, between
  Japanese or Chinese characters, not before a comma.
- **Over a game or a drawing**, each event has one owner (`Ui.overlay`,
  `Ui.unhandled`), and a key let go goes where it went down. A widget of
  your own takes a key with `Ui.take_key`.
- **A widget of your own keeps what it needs in a type of its own**
  (`Ui.state`), and asks for its last box with `Ui.last_rect`.
  `Ui.scrolled` says how far a box is scrolled and moves it. `Ui.recall`
  and `Ui.remember` are gone (breaking for widgets that used them), and
  `Ui.scroll_input` returns the scroll state.
- Many widgets that draw something extra (sliders, icons, a selection) no
  longer slow each other down: a thousand sliders took 1.3 ms a frame to
  lay out and take 0.2.
- A section that is open to begin with (`Ui.collapsing`) and was closed stays
  closed while a closed section around it hides it.
- Two lists drawn by one `ui_gpu.Renderer` into the same frame each show
  their own boxes: both showed the second one's. ui needs a gpu with
  `encoder.upload` for it.
- A dock layout read from a file that isn't one is refused
  (`Dock.read`): some crashed when they were shown.
- Any number in a theme file draws something. Rows of height 0, padding
  of ten billion pixels or `nan` stopped the program, and so did such a
  size given to a box.
- Fonts that are damaged or made to harm are refused (from the newer
  media).
- A button in a floating pane can make the `Dock` anew.
- A line of a text area that was selected and then replaced, with the
  mouse button still down, no longer stops the program.
- Undo in a text field's menu undoes that field, and what the menu itself
  changed. It gave back the last text typed in another field.
- `Ui.table` takes any number of columns (it stopped at 32).
- On Windows a Ui that is dropped gives back all its memory: what screen
  readers read stayed, a few hundred bytes for each window.
- `ThemeError` has `describe` and `line`.
- The README starts with a whole program, which the tests build and run,
  and says how long frames take and what ui's limits are.
- The tests run on macOS, Windows and ARM Linux for each change too, use
  every example at random for thousands of frames, and read damaged theme
  files, words and dock layouts.
