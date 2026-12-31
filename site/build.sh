#!/bin/sh
# Builds the website into _site (or the directory given):
#
#   sh site/build.sh [OUT]
#
# from the repository's root, with these beside it (or where the variables
# say): the media library at the commit build.nox names (MEDIA), the codec
# library at the one media's build.nox names (CODEC), the Nox compiler's
# repository, built (NOX), and the Nox website's (`noxlang`), which finds
# the compiler's sources in its folder `core`.
set -eu
out=${1:-_site}
media=${MEDIA:-../media}
codec=${CODEC:-../codec}
nox=${NOX:-../nox}
bin=$nox/bin/nox
rm -rf "$out"
"$bin" run site/gen/site.nox -O safe -- --media "$media" --codec "$codec" --nox "$nox" --www ../noxlang --out "$out" \
    --commit "$(git rev-parse HEAD)"
# the files of the tutorials that run outside a page
tutorial=site/tutorials/code
"$bin" check $tutorial/main.nox
"$bin" run $tutorial/test.nox | diff $tutorial/test.txt -
page="--target wasm32-freestanding -O small"
"$bin" build site/demos/all.nox $page -o "$out/demos.wasm"
"$bin" build site/demos/panel.nox $page -o "$out/panel.wasm"
"$bin" build examples/page.nox $page -o "$out/examples.wasm"
"$bin" build ../noxlang/gen/play-highlight.nox $page -o "$out/play/highlight.wasm"
# the compiler itself, for the programs a reader changes
"$bin" build "$nox/compiler/nox.nox" --target wasm32-wasi -O small -o "$out/play/nox.wasm"
du -sh "$out"
