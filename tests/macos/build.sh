#!/bin/sh
# Builds ui programs for macOS (arm64 and x86-64) on Linux, to see that the
# macOS code (media's Cocoa backend, ui/access_mac.nox) compiles and links:
# nothing here runs them. macOS's C headers come from Zig's copy of them;
# the link leaves the system's symbols to be found when the program starts.
#   sh tests/macos/build.sh OUT_DIR examples/access.nox ...
set -e
out=$1; shift
mkdir -p "$out"
headers=$out/zig/lib/libc/include/any-macos-any
if [ ! -d "$headers" ]; then
    git clone -q --depth 1 --branch 0.14.1 --filter=blob:none --sparse https://github.com/ziglang/zig.git "$out/zig"
    git -C "$out/zig" sparse-checkout set lib/libc/include/any-macos-any
fi
lld=$(command -v ld64.lld || ls /usr/lib/llvm-*/bin/ld64.lld | tail -1)
resource=$(clang -print-resource-dir)
for arch in arm64 x86_64; do
    cc=$out/cc-$arch
    printf '#!/bin/sh\nexec clang -target %s-apple-macos13 -nostdinc -isystem %s/include -isystem %s -Wno-everything "$@"\n' \
        $arch "$resource" "$(cd "$headers" && pwd)" > "$cc"
    chmod +x "$cc"
done
for f in "$@"; do
    name=$(basename "$f" .nox)
    for arch in arm64 x86_64; do
        target=aarch64-macos
        [ $arch = x86_64 ] && target=x86_64-macos
        # (nox links with the C compiler, which can't here: the C it keeps is compiled and linked below)
        nox build --cc "$out/cc-$arch" --target $target --keep-c "$f" -o "$out/$name-$arch" > "$out/$name-$arch.log" 2>&1 || true
        if [ ! -f "$out/$name-$arch.c" ]; then cat "$out/$name-$arch.log"; exit 1; fi
        "$out/cc-$arch" -c -O1 "$out/$name-$arch.c" -o "$out/$name-$arch.o"
        "$lld" -arch $arch -platform_version macos 13.0 13.0 -undefined dynamic_lookup -e _main -o "$out/$name-$arch" "$out/$name-$arch.o"
        echo "$name ($arch): built"
    done
done
