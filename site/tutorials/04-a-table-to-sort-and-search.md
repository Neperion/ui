<!-- A table to sort and search -->
A table shows rows that your program keeps somewhere. It never holds a copy
of them: it asks for the cells it is about to draw.

## Rows and columns

```nox step 20
Mountain := struct { name: *str, land: *str, height: u32, climbed: u32 };
MOUNTAINS: [.]Mountain = [
    .{ .name = "Everest"&, .land = "Asia"&, .height = 8849, .climbed = 1953 },
    .{ .name = "K2"&, .land = "Asia"&, .height = 8611, .climbed = 1954 },
    .{ .name = "Kangchenjunga"&, .land = "Asia"&, .height = 8586, .climbed = 1955 },
    .{ .name = "Aconcagua"&, .land = "America"&, .height = 6961, .climbed = 1897 },
    .{ .name = "Denali"&, .land = "America"&, .height = 6190, .climbed = 1913 },
    .{ .name = "Kilimanjaro"&, .land = "Africa"&, .height = 5895, .climbed = 1889 },
    .{ .name = "Vinson"&, .land = "Antarctica"&, .height = 4892, .climbed = 1966 },
    .{ .name = "Mont Blanc"&, .land = "Europe"&, .height = 4806, .climbed = 1786 },
    .{ .name = "Matterhorn"&, .land = "Europe"&, .height = 4478, .climbed = 1865 },
    .{ .name = "Aoraki"&, .land = "Oceania"&, .height = 3724, .climbed = 1894 },
];
COLUMNS: [.]ui.Column = [
    .{ .name = "Mountain"&, .width = 114.0 },
    .{ .name = "Continent"&, .width = 82.0 },
    .{ .name = "Metres"&, .width = 62.0 },
    .{ .name = "Year"&, .grow = true },
];
static row: ?usize = null;
static sort: ui.Sort = .{ };

cell := proc(u: *mut ui.Ui, m: *Mountain, column: usize) {
    if column == 0 { u.label(f"{m*.name*}") }
    if column == 1 { u.label(f"{m*.land*}") }
    if column == 2 { u.label(f"{m*.height}") }
    if column == 3 { u.label(f"{m*.climbed}") }
};

describe := proc(u: *mut ui.Ui) {
    u.heading("Mountains");
    all := ui.Box{ .width = .grow, .height = .grow };
    show := proc(r: usize, c: usize) { cell(u, MOUNTAINS[r]&, c) };
    _ = u.table("Mountains"&, all, COLUMNS&, MOUNTAINS.len,
        row mut&, sort mut&, show);
};
```

`u.table` takes the columns, how many rows there are, a place for the row
that is picked, a place for the column it is sorted by, and a procedure
that adds the content of one cell. Only the rows in view are asked for, so a
table of a hundred thousand rows costs no more than this one.

A cell can hold any widget. Here each is a label. The year is the one the
mountain was first climbed.

Click a row, then use the arrow keys. Drag the edge of a column's name to
make it wider.

## Sort it

A click on a column's name changes `sort` and draws the little arrow. The
order is up to the program.

```nox step 20
Mountain := struct { name: *str, land: *str, height: u32, climbed: u32 };
MOUNTAINS: [.]Mountain = [
    .{ .name = "Everest"&, .land = "Asia"&, .height = 8849, .climbed = 1953 },
    .{ .name = "K2"&, .land = "Asia"&, .height = 8611, .climbed = 1954 },
    .{ .name = "Kangchenjunga"&, .land = "Asia"&, .height = 8586, .climbed = 1955 },
    .{ .name = "Aconcagua"&, .land = "America"&, .height = 6961, .climbed = 1897 },
    .{ .name = "Denali"&, .land = "America"&, .height = 6190, .climbed = 1913 },
    .{ .name = "Kilimanjaro"&, .land = "Africa"&, .height = 5895, .climbed = 1889 },
    .{ .name = "Vinson"&, .land = "Antarctica"&, .height = 4892, .climbed = 1966 },
    .{ .name = "Mont Blanc"&, .land = "Europe"&, .height = 4806, .climbed = 1786 },
    .{ .name = "Matterhorn"&, .land = "Europe"&, .height = 4478, .climbed = 1865 },
    .{ .name = "Aoraki"&, .land = "Oceania"&, .height = 3724, .climbed = 1894 },
];
COLUMNS: [.]ui.Column = [
    .{ .name = "Mountain"&, .width = 114.0 },
    .{ .name = "Continent"&, .width = 82.0 },
    .{ .name = "Metres"&, .width = 62.0 },
    .{ .name = "Year"&, .grow = true },
];
static row: ?usize = null;
static sort: ui.Sort = .{ };

cell := proc(u: *mut ui.Ui, m: *Mountain, column: usize) {
    if column == 0 { u.label(f"{m*.name*}") }
    if column == 1 { u.label(f"{m*.land*}") }
    if column == 2 { u.label(f"{m*.height}") }
    if column == 3 { u.label(f"{m*.climbed}") }
};

// Whether mountain a comes before mountain b.
before := proc(a: usize, b: usize) -> bool {
    (x:, y:) = (MOUNTAINS[a], MOUNTAINS[b]);
    if sort.descending { (x, y) = (y, x) }
    if sort.column == 0 { return x.name.order(y.name) == .less }
    if sort.column == 1 { return x.land.order(y.land) == .less }
    if sort.column == 2 { return x.height < y.height }
    if sort.column == 3 { return x.climbed < y.climbed }
    return a < b;
};

describe := proc(u: *mut ui.Ui) {
    u.heading("Mountains");
    rows: [MOUNTAINS.len]usize = undefined;
    for r: in rows mut&, i: usize in 0.. { r* = i }
    std.sort.sort_by(rows mut&[..], before);
    all := ui.Box{ .width = .grow, .height = .grow };
    show := proc(r: usize, c: usize) { cell(u, MOUNTAINS[rows[r]]&, c) };
    _ = u.table("Mountains"&, all, COLUMNS&, rows.len,
        row mut&, sort mut&, show);
};
```

The mountains stay where they are. What gets sorted is a list of their
numbers, made again in every frame, and row `r` of the table shows mountain
`rows[r]`. Sorting ten numbers is nothing. With many thousands, keep the
list and sort it again when the table's answer says `.sorted`.

## Search it

```nox step 24
Mountain := struct { name: *str, land: *str, height: u32, climbed: u32 };
MOUNTAINS: [.]Mountain = [
    .{ .name = "Everest"&, .land = "Asia"&, .height = 8849, .climbed = 1953 },
    .{ .name = "K2"&, .land = "Asia"&, .height = 8611, .climbed = 1954 },
    .{ .name = "Kangchenjunga"&, .land = "Asia"&, .height = 8586, .climbed = 1955 },
    .{ .name = "Aconcagua"&, .land = "America"&, .height = 6961, .climbed = 1897 },
    .{ .name = "Denali"&, .land = "America"&, .height = 6190, .climbed = 1913 },
    .{ .name = "Kilimanjaro"&, .land = "Africa"&, .height = 5895, .climbed = 1889 },
    .{ .name = "Vinson"&, .land = "Antarctica"&, .height = 4892, .climbed = 1966 },
    .{ .name = "Mont Blanc"&, .land = "Europe"&, .height = 4806, .climbed = 1786 },
    .{ .name = "Matterhorn"&, .land = "Europe"&, .height = 4478, .climbed = 1865 },
    .{ .name = "Aoraki"&, .land = "Oceania"&, .height = 3724, .climbed = 1894 },
];
COLUMNS: [.]ui.Column = [
    .{ .name = "Mountain"&, .width = 114.0 },
    .{ .name = "Continent"&, .width = 82.0 },
    .{ .name = "Metres"&, .width = 62.0 },
    .{ .name = "Year"&, .grow = true },
];
static row: ?usize = null;
static sort: ui.Sort = .{ };
static search: String = .{ };

cell := proc(u: *mut ui.Ui, m: *Mountain, column: usize) {
    if column == 0 { u.label(f"{m*.name*}") }
    if column == 1 { u.label(f"{m*.land*}") }
    if column == 2 { u.label(f"{m*.height}") }
    if column == 3 { u.label(f"{m*.climbed}") }
};

// Whether mountain a comes before mountain b.
before := proc(a: usize, b: usize) -> bool {
    (x:, y:) = (MOUNTAINS[a], MOUNTAINS[b]);
    if sort.descending { (x, y) = (y, x) }
    if sort.column == 0 { return x.name.order(y.name) == .less }
    if sort.column == 1 { return x.land.order(y.land) == .less }
    if sort.column == 2 { return x.height < y.height }
    if sort.column == 3 { return x.climbed < y.climbed }
    return a < b;
};

// Whether the search finds it, by its name or its continent.
found := proc(m: *Mountain) -> bool {
    find := std.ascii.index_of_ignore_case;
    return find(m*.name, search.text) != null
        or find(m*.land, search.text) != null;
};

describe := proc(u: *mut ui.Ui) {
    u.heading("Mountains");
    hint := ui.Field{ .hint = "Search"& };
    _ = u.text_field_with("Search"&, search mut&, hint);
    rows: [MOUNTAINS.len]usize = undefined;
    count: usize = 0;
    for m: in MOUNTAINS&, i: usize in 0.. {
        if !found(m) { continue }
        rows[count] = i;
        count += 1;
    }
    std.sort.sort_by(rows mut&[0..count], before);
    all := ui.Box{ .width = .grow, .height = .grow };
    show := proc(r: usize, c: usize) { cell(u, MOUNTAINS[rows[r]]&, c) };
    _ = u.table("Mountains"&, all, COLUMNS&, count,
        row mut&, sort mut&, show);
    u.caption(f"{count} of {MOUNTAINS.len}");
};
```

A mountain that isn't found doesn't get into `rows`, and the table is told
the new count. The text is searched as it is typed, for free: the field
changed `search` earlier in the same frame.

Try "asia", then sort by height.

But pick a mountain first, and then type: the picked row stays the third
one, say, while another mountain moves into it.

## Keep what was picked

`row` is a place in the table. The program wants to remember a mountain.

```nox step 24
Mountain := struct { name: *str, land: *str, height: u32, climbed: u32 };
MOUNTAINS: [.]Mountain = [
    .{ .name = "Everest"&, .land = "Asia"&, .height = 8849, .climbed = 1953 },
    .{ .name = "K2"&, .land = "Asia"&, .height = 8611, .climbed = 1954 },
    .{ .name = "Kangchenjunga"&, .land = "Asia"&, .height = 8586, .climbed = 1955 },
    .{ .name = "Aconcagua"&, .land = "America"&, .height = 6961, .climbed = 1897 },
    .{ .name = "Denali"&, .land = "America"&, .height = 6190, .climbed = 1913 },
    .{ .name = "Kilimanjaro"&, .land = "Africa"&, .height = 5895, .climbed = 1889 },
    .{ .name = "Vinson"&, .land = "Antarctica"&, .height = 4892, .climbed = 1966 },
    .{ .name = "Mont Blanc"&, .land = "Europe"&, .height = 4806, .climbed = 1786 },
    .{ .name = "Matterhorn"&, .land = "Europe"&, .height = 4478, .climbed = 1865 },
    .{ .name = "Aoraki"&, .land = "Oceania"&, .height = 3724, .climbed = 1894 },
];
COLUMNS: [.]ui.Column = [
    .{ .name = "Mountain"&, .width = 114.0 },
    .{ .name = "Continent"&, .width = 82.0 },
    .{ .name = "Metres"&, .width = 62.0 },
    .{ .name = "Year"&, .grow = true },
];
static picked: ?usize = null;
static sort: ui.Sort = .{ };
static search: String = .{ };

cell := proc(u: *mut ui.Ui, m: *Mountain, column: usize) {
    if column == 0 { u.label(f"{m*.name*}") }
    if column == 1 { u.label(f"{m*.land*}") }
    if column == 2 { u.label(f"{m*.height}") }
    if column == 3 { u.label(f"{m*.climbed}") }
};

// Whether mountain a comes before mountain b.
before := proc(a: usize, b: usize) -> bool {
    (x:, y:) = (MOUNTAINS[a], MOUNTAINS[b]);
    if sort.descending { (x, y) = (y, x) }
    if sort.column == 0 { return x.name.order(y.name) == .less }
    if sort.column == 1 { return x.land.order(y.land) == .less }
    if sort.column == 2 { return x.height < y.height }
    if sort.column == 3 { return x.climbed < y.climbed }
    return a < b;
};

// Whether the search finds it, by its name or its continent.
found := proc(m: *Mountain) -> bool {
    find := std.ascii.index_of_ignore_case;
    return find(m*.name, search.text) != null
        or find(m*.land, search.text) != null;
};

describe := proc(u: *mut ui.Ui) {
    u.heading("Mountains");
    hint := ui.Field{ .hint = "Search"& };
    _ = u.text_field_with("Search"&, search mut&, hint);
    rows: [MOUNTAINS.len]usize = undefined;
    count: usize = 0;
    for m: in MOUNTAINS&, i: usize in 0.. {
        if !found(m) { continue }
        rows[count] = i;
        count += 1;
    }
    std.sort.sort_by(rows mut&[0..count], before);
    row: ?usize = null;
    for i: in rows&[0..count], r: usize in 0.. {
        if i* == picked { row = r }
    }
    all := ui.Box{ .width = .grow, .height = .grow };
    show := proc(r: usize, c: usize) { cell(u, MOUNTAINS[rows[r]]&, c) };
    got := u.table("Mountains"&, all, COLUMNS&, count,
        row mut&, sort mut&, show);
    if got.changed {
        picked = rows[row? orelse 0];
    }
    u.caption(f"{count} of {MOUNTAINS.len}");
};
```

Before the table, `row` is worked out from `picked`. After it, `picked` is
worked out from `row` when the table says that the choice changed. Now the
choice follows the mountain through any search and any order, and comes back
when the search that hid it is cleared.

## Do something with it

```nox step 28
Mountain := struct { name: *str, land: *str, height: u32, climbed: u32 };
MOUNTAINS: [.]Mountain = [
    .{ .name = "Everest"&, .land = "Asia"&, .height = 8849, .climbed = 1953 },
    .{ .name = "K2"&, .land = "Asia"&, .height = 8611, .climbed = 1954 },
    .{ .name = "Kangchenjunga"&, .land = "Asia"&, .height = 8586, .climbed = 1955 },
    .{ .name = "Aconcagua"&, .land = "America"&, .height = 6961, .climbed = 1897 },
    .{ .name = "Denali"&, .land = "America"&, .height = 6190, .climbed = 1913 },
    .{ .name = "Kilimanjaro"&, .land = "Africa"&, .height = 5895, .climbed = 1889 },
    .{ .name = "Vinson"&, .land = "Antarctica"&, .height = 4892, .climbed = 1966 },
    .{ .name = "Mont Blanc"&, .land = "Europe"&, .height = 4806, .climbed = 1786 },
    .{ .name = "Matterhorn"&, .land = "Europe"&, .height = 4478, .climbed = 1865 },
    .{ .name = "Aoraki"&, .land = "Oceania"&, .height = 3724, .climbed = 1894 },
];
COLUMNS: [.]ui.Column = [
    .{ .name = "Mountain"&, .width = 114.0 },
    .{ .name = "Continent"&, .width = 82.0 },
    .{ .name = "Metres"&, .width = 62.0 },
    .{ .name = "Year"&, .grow = true },
];
static picked: ?usize = null;
static sort: ui.Sort = .{ };
static search: String = .{ };

cell := proc(u: *mut ui.Ui, m: *Mountain, column: usize) {
    if column == 0 { u.label(f"{m*.name*}") }
    if column == 1 { u.label(f"{m*.land*}") }
    if column == 2 { u.label(f"{m*.height}") }
    if column == 3 { u.label(f"{m*.climbed}") }
};

// Whether mountain a comes before mountain b.
before := proc(a: usize, b: usize) -> bool {
    (x:, y:) = (MOUNTAINS[a], MOUNTAINS[b]);
    if sort.descending { (x, y) = (y, x) }
    if sort.column == 0 { return x.name.order(y.name) == .less }
    if sort.column == 1 { return x.land.order(y.land) == .less }
    if sort.column == 2 { return x.height < y.height }
    if sort.column == 3 { return x.climbed < y.climbed }
    return a < b;
};

// Whether the search finds it, by its name or its continent.
found := proc(m: *Mountain) -> bool {
    find := std.ascii.index_of_ignore_case;
    return find(m*.name, search.text) != null
        or find(m*.land, search.text) != null;
};

describe := proc(u: *mut ui.Ui) {
    u.heading("Mountains");
    hint := ui.Field{ .hint = "Search"& };
    _ = u.text_field_with("Search"&, search mut&, hint);
    rows: [MOUNTAINS.len]usize = undefined;
    count: usize = 0;
    for m: in MOUNTAINS&, i: usize in 0.. {
        if !found(m) { continue }
        rows[count] = i;
        count += 1;
    }
    std.sort.sort_by(rows mut&[0..count], before);
    row: ?usize = null;
    for i: in rows&[0..count], r: usize in 0.. {
        if i* == picked { row = r }
    }
    all := ui.Box{ .width = .grow, .height = .grow };
    show := proc(r: usize, c: usize) { cell(u, MOUNTAINS[rows[r]]&, c) };
    got := u.table("Mountains"&, all, COLUMNS&, count,
        row mut&, sort mut&, show);
    if got.changed {
        picked = rows[row? orelse 0];
    }
    u.caption(f"{count} of {MOUNTAINS.len}");
    if picked? => i: {
        m := MOUNTAINS[i]&;
        copy := u.shortcut("Ctrl+C"&);
        u.context_menu(proc() {
            if u.menu_item("Copy the name", "Ctrl+C"&) { copy = true }
            if u.menu_item("Pick nothing") { picked = null }
        });
        u.panel(.{ .width = .grow }, proc() {
            u.heading(f"{m*.name*}");
            age := 2026 - m*.climbed;
            u.label(f"First climbed {age} years ago.");
        });
        if copy {
            u.copy(m*.name);
            u.toast(f"Copied {m*.name*}");
        }
    }
};
```

The panel is only there while a mountain is picked, and the table gives it
the room it needs: `.height = .grow` is worked out again in every frame.

The right button opens a menu with what can be done. The same thing has a
key, and `u.shortcut` is true in the frame where it is pressed. The text
"Ctrl+C" in the menu only shows it.

To try:

- A menu item that searches for the picked mountain's continent.
- A column for the height in feet. What does it have to change in `before`?
