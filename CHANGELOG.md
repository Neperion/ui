# Changelog

ui has no numbered versions yet: they start with Nox's first release.
Until then a program names a commit (`nox fetch --save ui URL`), any of
which may break code. What does is marked **breaking** here.

## Unreleased

- **Events keep their order**, however many come in a frame: two clicks
  between two frames are two clicks.
- **Widgets with the same name each get their own id** (breaking for a
  widget of your own that relied on two calls giving the same one).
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
- `ThemeError` has `describe` and `line`.
- The README starts with a whole program, which the tests build and run,
  and says how long frames take and what ui's limits are.
- The tests run on macOS, Windows and ARM Linux for each change too, use
  every example at random for thousands of frames, and read damaged theme
  files, words and dock layouts.
