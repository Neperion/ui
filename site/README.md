# The website

[neperion.github.io/ui](https://neperion.github.io/ui/) is built from this
folder and the repository's README by the `Pages` workflow.

```sh
sh site/build.sh                       # into _site
python3 -m http.server -d _site        # then open http://localhost:8000
node tests/page/site.mjs _site         # tries every page in a browser (Playwright)
```

The build needs four repositories beside this one: `media` at the commit
`build.nox` names, `codec` at the one media's names, `nox` with its compiler
built, and [noxlang](https://github.com/Neperion/noxlang), the Nox website,
with a link to `nox` in its folder `core`. The variables `MEDIA`, `CODEC`
and `NOX` give other places for the first three.

- `content/`: the pages. The first line is the title. `<div data-demo="lamp">`
  puts `demos/lamp.nox` there, running beside its code. With `data-touch`, a
  finger's drag up or down goes to the program and doesn't scroll the page.
- `tutorials/`: a page each, in the order of their numbers. A fence
  "```nox step 18" holds the whole program of a step, which runs in the page
  18rem high, with the lines new since the step before marked. "```nox file
  NAME" shows a file of `tutorials/code/`: a window and a test that readers
  run on their computer. The build checks and runs them on the last step of
  the to-do list, and compares what the test prints with `test.txt`.
- `demos/`: the programs. Each starts and ends with the same lines, which the
  pages leave out. `stage.nox` is their window, `look.nox` and `paints.nox`
  their look (and the pages'), and `panel.nox` the panel on the home page.
  The generator writes `all.nox`, `build.nox` and
  the tutorials' steps (`NAME_1.nox`).
- `gen/site.nox`: the generator. The guide is the README, a page for each
  part of "Use". The reference is made from the comments in ui's source by
  the Nox website's `gen/library.nox`: `PARTS` says which file has which
  page, and `SHOWN` which demo runs under which name.
- `static/`: the style sheet, `look.js` (colours, corners, spacing),
  `find.js` (the reference's "Find a name") and `demos.js` (runs the programs, and builds the ones a reader changes).

To add a demo, write `demos/NAME.nox` like the others and name it in a page.

## The reference

A name that programs can use is on the site when the lines above it are a
comment. The build prints the ones that have none, and leaves them out. A
comment that ends with the line `Internal.` keeps a name out on purpose, and
`// Internal.` between the fields of a struct ends what is shown of it.
