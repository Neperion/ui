<!-- Test it -->
A program that `describe` draws can be used without a window. `ui.Driver`
runs its frames, finds widgets by what they are and what they are called,
as a screen reader does, and clicks and types as a person would.

This test uses the [to-do list](a-to-do-list.html). Put it beside `app.nox`
as `test.nox`:

```nox file test.nox
```

and run it:

```sh
nox run test.nox
```

```text file test.txt
```

It needs no screen, so it runs as well on a server that checks every
change.

## How it finds things

A widget has a role (`.button`, `.check_box`, `.text_input`) and a name: a
button's text, a checkbox's label, the name you gave a text field. The test
doesn't know where anything is, so moving the field below the list doesn't
break it. Renaming a button does, and that is something a person would
notice too.

An `icon_button` shows no text. "Remove", the name it was given, is what the
test and a screen reader find it by.

`click` fails the test by itself when there is nothing to click, or when it
is scrolled out of view.

## When a check fails

The driver prints what it saw. Change `"1 left"` to `"0 left"` in the test
to see it:

```text
FAIL ticking one leaves one
     the tree:
window
  heading "To do"
  text_input "Next" = ""
  tab_list "Shown"
    tab "All" [selected]
    tab "To do"
    tab "Done"
  scroll_view
    check_box "Buy bread" [on, focus]
    button "Remove"
    check_box "Call home" [off]
    button "Remove"
  label "1 left"
```

Each line after `the tree` is a widget: its role, its name, its value, and its state in
brackets. `d&.print_tree()` prints the same at any time. Use it to see what
a test can find.

## Where to go from here

`Driver` can also drag, scroll, right-click and press shortcuts: they are
all in [the reference](../reference/tests.html).

You have seen most of ui by now. The [gallery](../gallery.html) has a small
program for each widget, and the [examples](../examples.html) are larger
ones to take apart.
