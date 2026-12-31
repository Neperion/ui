# Contributing to ui

Thanks for looking. ui is one of the libraries of the
[Nox](https://github.com/Neperion/nox) project and follows the same rules:
[Nox's CONTRIBUTING.md](https://github.com/Neperion/nox/blob/main/CONTRIBUTING.md)
says how changes get in, and what we ask of those written with AI tools.
[What a Nox library promises](https://github.com/Neperion/nox/blob/main/docs/reference/libraries.md)
is the quality bar a change is held to.

## What helps most

1. **A widget that does what you didn't expect.** Say which example shows
   it (`nox run examples/gallery.nox` has every widget) or send a small
   program, the system, and what you did with the mouse and the keys.
2. **Screen readers, input methods and languages** that you use every day:
   what is read aloud wrongly, or where the caret goes wrong.
3. **A program that is harder to write than it should be.** Show the code
   that you'd like to write.

Before a large change, open an issue: [docs/design.md](docs/design.md) says
what was chosen and why.

## Testing

In ui's folder, with a clone of media beside it (at the commit in
`build.nox`: the tests use its fonts) and `nox` on the `PATH`:

```sh
nox run tests/input_test.nox           # and the others: the README's Tests lists them
nox test -O safe tests/sessions_test.nox
nox run ../nox/tools/library.nox -- --skip imports    # comments, format, warnings, files (a clone of Nox beside ui)
```

None of these needs a screen: they give a `Ui` made-up events and look at
what it draws. A change to a widget needs a case in one of them, and a fix
a test that fails without it.

GitHub runs the tests on Linux (x86-64 and ARM), macOS and Windows, and in
Chrome, for each pull request.
