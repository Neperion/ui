#!/bin/sh
# ui on Linux's accessibility bus: builds examples/access.nox, starts a
# display (Xvfb), a session bus and the AT-SPI bus and registry, runs the
# program and drives it as a screen reader would (atspi_check.py).
#
#     sh tests/access/atspi.sh [out folder]
#
# Needs xvfb, dbus-x11, at-spi2-core, python3-gi and gir1.2-atspi-2.0.
set -e
out=${1:-/tmp/ui-out}
mkdir -p "$out"
nox build examples/access.nox -o "$out/access"
Xvfb :19 -screen 0 1280x900x24 >/dev/null 2>&1 &
xvfb=$!
export DISPLAY=:19
eval "$(dbus-launch --sh-syntax)"
/usr/libexec/at-spi-bus-launcher --launch-immediately >/dev/null 2>&1 &
launcher=$!
sleep 1
"$out/access" 100000 &
app=$!
status=0
${PYTHON:-python3} tests/access/atspi_check.py || status=$?
kill $app $launcher $xvfb "$DBUS_SESSION_BUS_PID" 2>/dev/null || true
exit $status
