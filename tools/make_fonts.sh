#!/bin/sh
# Makes the built-in fonts (fonts/Inter-*-ui.otf): Inter's letters for Latin
# scripts, its kerning, and some punctuation, arrows and marks, from the
# whole fonts (https://github.com/rsms/inter, OFL), with fontTools'
# pyftsubset; cffsubr shares the outlines' common parts again (smaller).
#
#     pip install fonttools cffsubr
#     sh tools/make_fonts.sh /usr/share/fonts/opentype/inter
set -e
from=${1:-/usr/share/fonts/opentype/inter}
chars="U+0020-007E,U+00A0-017F,U+2010-2027,U+2030-203A,U+20AC,U+2122,U+2190-2193,U+2212,U+2713,U+2715,U+25B2-25BC"
for weight in Regular SemiBold; do
    pyftsubset "$from/Inter-$weight.otf" --unicodes="$chars" --layout-features=kern \
        --name-IDs='*' --output-file="/tmp/Inter-$weight-subset.otf"
    python3 -m cffsubr "/tmp/Inter-$weight-subset.otf" -o "fonts/Inter-$weight-ui.otf"
    rm "/tmp/Inter-$weight-subset.otf"
done
