# What ui uses of others

ui's own files are under the MIT license (LICENSE).

| What | Whose | License | Where |
|---|---|---|---|
| [Inter](https://github.com/rsms/inter), two weights, only the characters that ui shows | the Inter Project Authors | SIL Open Font License 1.1 (`fonts/OFL.txt`) | `fonts/`, and inside every program that uses ui |
| [Noto](https://fonts.google.com/noto) fonts, a few characters of each | Google, Adobe and the Noto Project Authors | SIL Open Font License 1.1 (`examples/fonts/OFL.txt`) | `examples/fonts/`, for the demo page only |
| [Figtree](https://github.com/erikdkennedy/figtree) | the Figtree Project Authors | SIL Open Font License 1.1 (`site/static/fonts/figtree-OFL.txt`) | `site/`, for the website only |

A program that you give to others has Inter in it, so its license comes
along: put `fonts/OFL.txt` beside the program, or its text where the
program shows its licenses. A program that draws on the GPU also comes
with wgpu-native:
[gpu's THIRD_PARTY.md](https://github.com/Neperion/gpu/blob/main/THIRD_PARTY.md)
says what that asks for.
