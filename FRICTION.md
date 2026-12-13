# Friction met while writing nox-ui

Only what really got in the way.

1. **A closure can't go to a generic parameter.** `with Line: type { f :=
   proc(..., line: Line) }` called with a procedure literal that uses
   locals gives "not supported yet". A parameter typed `proc(usize, usize)`
   works, so the fix in the library was easy, but the error doesn't say
   why or what to write instead.
2. **No local `static`.** A procedure literal can't keep a `static` of its
   own ("not supported yet"); returning by value was fine here.
3. **`.all(8.0)` where the type is known.** A struct's own constructor
   can't be called with the leading-dot shorthand that works for variants
   and literals (`.padding = .all(8.0)` is "cannot call '.all'"), so it is
   `ui.Insets.all(8.0)`. Swift allows the short form; Zig has no
   equivalent either. Small, but it shows up in every layout call.
4. **A method can't share a field's name** (`Ui.stack` the method vs the
   `stack` field): renamed the method to `layers`. Fair rule, clear error.
5. **Mixed captures in a `switch` bind the wrong thing (a bug).** When one
   prong binds a pointer (`.truetype mut& => t:`), a prong binding by value
   (`.baked => b:`) silently gets the payload's address instead of the
   payload. With a pointer payload this read stack memory and panicked at
   random, depending on argv's length. Repro:
   notes/ui-repros/switch_mixed_capture.nox (sent to the ecosystem thread).
   Worked around: both prongs bound by value (the union has gone since:
   the built-in fonts are read by media.text like any other). Fixed in
   the compiler since (tests/lang/switch_mixed_capture.nox).
6. **No read-only pointer capture.** A prong can bind `mut&` (a writable
   pointer) or a copy, nothing between: a switch on a `*Self` (read-only)
   can't avoid copying a large payload, and can't use `mut&` ("need a
   mutable lvalue subject"). Here the large payload became a pointer.
7. **`a * b * (c)` parses as a call through a pointer** (known:
   notes/voxel-repros/mul_paren.nox). Met again in media.text's rasterizer.
8. **A closure parameter can't be called from another closure.** The table
   wanted to hand the list's row loop a procedure literal that calls the
   table's own `cell` parameter: "'proc' uses local variables of a
   procedure, so it can only be called there or in the procedures it is
   passed to". Neither closure escapes, so it would be safe; Rust (a
   borrowed `&dyn Fn` captured by another closure) and Swift (a
   non-escaping closure used inside another non-escaping one) allow it.
   Worked around by turning the row loop inside out (`rows_begin`,
   `row_begin`, `rows_end`, the loop in each widget), which reads fine
   but is more code.
