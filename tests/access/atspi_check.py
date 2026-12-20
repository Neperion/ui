# Drives examples/access.nox through AT-SPI as a screen reader would (the
# way Orca, Accerciser and pyatspi scripts reach it), and checks each step
# by the demo's status line. Run by tests/access/atspi.sh, which starts an
# accessibility bus and the program first.
import sys, time
import gi; gi.require_version('Atspi', '2.0'); from gi.repository import Atspi, GLib
fails = 0
def ok(cond, what):
    global fails
    print(('ok   ' if cond else 'FAIL ') + what)
    if not cond: fails += 1
    return cond
events = []
def on_event(e):
    try: events.append((e.type, e.source.get_name() if e.source else '', e.detail1, e.any_data if isinstance(e.any_data, (str, int, float)) else None))
    except Exception as ex: events.append((e.type, '?', 0, None))
listener = Atspi.EventListener.new(on_event)
for kind in ['object:state-changed', 'object:property-change', 'focus:', 'object:children-changed', 'object:text-changed', 'object:text-caret-moved', 'window:activate', 'object:announcement']:
    listener.register(kind)
def pump(seconds=0.6):
    end = time.time() + seconds
    ctx = GLib.MainContext.default()
    while time.time() < end:
        while ctx.iteration(False): pass
        time.sleep(0.02)
def find_app(name, wait=10):
    end = time.time() + wait
    while time.time() < end:
        d = Atspi.get_desktop(0)
        for i in range(d.get_child_count()):
            a = d.get_child_at_index(i)
            try:
                if a and a.get_name() == name and a.get_child_count() > 0: return a
            except Exception: pass
        pump(0.3)
    return None
def walk(o):
    yield o
    for i in range(o.get_child_count()):
        c = o.get_child_at_index(i)
        if c: yield from walk(c)
# (libatspi names some roles its own way: "push button" is "button" in newer ones)
SAME = {'button': 'push button'}
def same_role(a, b): return SAME.get(a, a) == SAME.get(b, b)
def find_once(role, name, root, prefix):
    for o in walk(root or app):
        try:
            if same_role(o.get_role_name(), role) and (name is None or o.get_name() == name or (prefix and o.get_name().startswith(name))): return o
        except Exception: pass
    return None
def find(role, name=None, root=None, prefix=False, wait=3.0):
    # (what a frame changes reaches the reader a frame later: look again for a while)
    end = time.time() + wait
    while True:
        o = find_once(role, name, root, prefix)
        if o is not None or time.time() > end: return o
        pump(0.2)
def dump(o, depth=0):
    try:
        print('  ' * depth + f'{o.get_role_name()} {o.get_name()!r} ({o.get_child_count()} children)')
        for i in range(o.get_child_count()):
            c = o.get_child_at_index(i)
            if c: dump(c, depth + 1)
    except Exception as ex:
        print('  ' * depth + f'error: {ex}')
def status():
    s = find('label', 'saves ', prefix=True)
    return s.get_name() if s else ''
def has(o, state): return o.get_state_set().contains(state)
def act(o, name=None):
    a = o.get_action_iface()
    for k in range(a.get_n_actions()):
        if name is None or Atspi.Action.get_action_name(a, k) == name:
            return Atspi.Action.do_action(a, k)
    return False
def settle(): pump(0.5)

app = find_app('ui access')
if not ok(app is not None, 'the application is on the desktop'): sys.exit(1)
ok(app.get_role_name() == 'application', 'its role is application')
frame = app.get_child_at_index(0)
ok(frame.get_role_name() == 'frame' and frame.get_name() == 'ui access', 'its child is the frame "ui access"')
ok(app.get_toolkit_name() == 'ui', 'the toolkit says ui')
save = find('push button', 'Save')
if not ok(save is not None, 'a push button named Save'):
    dump(app)
    sys.exit(1)
ok(save.get_description() != '', 'its tooltip is its description: ' + repr(save.get_description()))
ok(has(save, Atspi.StateType.FOCUSABLE), 'it is focusable')
act(save); settle()
ok('saves 1' in status(), 'its action presses it: ' + status())
agree = find('check box', 'I agree')
ok(agree is not None, 'a check box')
act(agree); settle()
agree = find('check box', 'I agree')
ok('agree yes' in status() and has(agree, Atspi.StateType.CHECKED), 'toggle ticks it, and it says checked')
wifi = find('toggle button', 'Wi-Fi')
ok(wifi is not None, 'the switch is a toggle button')
act(wifi); settle()
wifi = find('toggle button', 'Wi-Fi')
ok('wifi on' in status() and has(wifi, Atspi.StateType.PRESSED), 'toggle flips it, and it says pressed')
vol = find('slider', 'Volume')
ok(vol is not None, 'a slider')
v = vol.get_value_iface()
ok(abs(v.get_maximum_value() - 1.0) < 1e-6, 'its range is 0 to 1')
Atspi.Value.set_current_value(v, 0.8); settle()
ok('volume 0.8' in status(), 'setting its value moves it: ' + status())
size = find('spin button', 'Size')
ok(size is not None, 'a spin button')
Atspi.Value.set_current_value(size.get_value_iface(), 20.0); settle()
ok('size 20.0' in status(), 'setting it sets the number')
name = find('entry', 'Name')
ok(name is not None, 'an entry')
ok(name.get_description() != '', 'its hint is its description')
ok(has(name, Atspi.StateType.EDITABLE) and has(name, Atspi.StateType.SINGLE_LINE), 'editable, single line')
Atspi.EditableText.set_text_contents(name.get_editable_text_iface(), 'Ada'); settle()
ok('name Ada' in status(), 'set_text_contents sets its text')
name = find('entry', 'Name')
t = name.get_text_iface()
ok(Atspi.Text.get_text(t, 0, -1) == 'Ada' and Atspi.Text.get_character_count(t) == 3, 'and Text reads it back')
w = Atspi.Text.get_string_at_offset(t, 1, Atspi.TextGranularity.WORD)
ok(w.content == 'Ada' and w.start_offset == 0 and w.end_offset == 3, 'the word at an offset')
events.clear()
Atspi.Component.grab_focus(name.get_component_iface()); settle()
name = find('entry', 'Name')
ok(has(name, Atspi.StateType.FOCUSED), 'grab_focus gives it the keyboard')
ok(any(e[0] == 'object:state-changed:focused' and e[1] == 'Name' and e[2] == 1 for e in events), 'and a focus event comes from it')
Atspi.EditableText.insert_text(name.get_editable_text_iface(), 3, ' L', 2); settle()
ok('name Ada L' in status(), 'insert_text adds to it: ' + status())
ok(any(e[0] == 'object:text-changed:insert' and e[1] == 'Name' for e in events), 'a text-changed:insert event says so')
fruit = find('combo box', 'Fruit')
ok(fruit is not None and has(fruit, Atspi.StateType.COLLAPSED), 'a combo box, collapsed')
act(fruit, 'expand'); settle()
fruit = find('combo box', 'Fruit')
ok(has(fruit, Atspi.StateType.EXPANDED), 'expand opens its list')
cherry = find('list item', 'Cherry')
ok(cherry is not None, 'its list has Cherry')
if cherry: act(cherry); settle()
ok('fruit 2' in status(), 'selecting an item picks it')
large = find('radio button', 'Large')
act(large); settle()
large = find('radio button', 'Large')
ok('radio 1' in status() and has(large, Atspi.StateType.CHECKED), 'a radio button is selected by its action')
tabs = find('page tab list', 'Pages')
Atspi.Selection.select_child(tabs.get_selection_iface(), 1); settle()
ok('tab 1' in status(), 'Selection picks a tab')
tabs = find('page tab list', 'Pages')
ok(Atspi.Selection.get_selected_child(tabs.get_selection_iface(), 0).get_name() == 'Network', 'and says which is selected')
files = find('list box', 'Files')
Atspi.Selection.select_child(files.get_selection_iface(), 2); settle()
ok('row 2' in status(), 'Selection picks a list row')
row = find('list item', 'report 3.txt')
ok(row is not None and has(row, Atspi.StateType.SELECTED), 'the row is selected')
filemenu = find('menu', 'File')
act(filemenu, 'expand'); settle()
openitem = find('menu item', 'Open')
ok(openitem is not None, 'expand opens the menu')
if openitem:
    a = openitem.get_action_iface()
    kb = Atspi.Action.get_key_binding(a, 0)
    ok('<Control>o' in kb, 'its shortcut is its key binding: ' + repr(kb))
    act(openitem); settle()
ok('opened 1' in status(), 'its action picks the item')
folders = find('tree item', 'Folders')
act(folders, 'expand'); settle()
folders = find('tree item', 'Folders')
ok(has(folders, Atspi.StateType.EXPANDED), 'expand opens a tree node')
save = find('push button', 'Save')
e = save.get_component_iface().get_extents(Atspi.CoordType.SCREEN)
hit = frame.get_component_iface().get_accessible_at_point(e.x + e.width // 2, e.y + e.height // 2, Atspi.CoordType.SCREEN)
ok(hit is not None and hit.get_name() == 'Save', 'the object at a point finds the button')
ok(find('heading', 'Screen reader check', wait=0) is not None, 'the heading is a heading')
ok(any(e[0].startswith('object:property-change:accessible-name') for e in events), 'names that change are told')
print('final status:', status())
print('all passed' if fails == 0 else f'{fails} failed')
sys.exit(1 if fails else 0)
