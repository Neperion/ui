# The website

[neperion.github.io/ui](https://neperion.github.io/ui/) is built from this
folder and the repository's README by the `Pages` workflow.

```sh
sh site/build.sh                       # into _site
python3 -m http.server -d _site        # then open http://localhost:8000
node tests/page/site.mjs _site         # tries every page in a browser (Playwright)
```

The build needs three repositories beside this one: `media` at the commit
`build.nox` names, `nox` with its compiler built, and
[noxlang](https://github.com/Neperion/noxlang), the Nox website, with a link
to `nox` in its folder `core`. The variables `MEDIA` and `NOX` give other
places for the first two.

- `content/`: the pages. The first line is the title. `<div data-demo="lamp">`
  puts `demos/lamp.nox` there, running beside its code. With `data-touch`, a
  finger's drag up or down goes to the program and doesn't scroll the page.
- `demos/`: the programs. Each starts and ends with the same lines, which the
  pages leave out. `stage.nox` is their window, `look.nox` and `paints.nox`
  their look (and the pages'), and `panel.nox` the panel on the home page.
  The generator writes `all.nox` and `build.nox`.
- `gen/site.nox`: the generator. The guide is the README, a page for each
  part of "Use".
- `static/`: the style sheet, `look.js` (colours, corners, spacing) and
  `demos.js` (runs the programs, and builds the ones a reader changes).

To add a demo, write `demos/NAME.nox` like the others and name it in a page.
