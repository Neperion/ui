# Security

ui reads what others wrote in a few places, and nothing of it should be
able to stop a program, or make it read or write memory it shouldn't:

- markdown (`Ui.markdown`), and any text a widget shows;
- theme files, words and dock layouts (`Theme.read`, `Words.read`,
  `Dock.read`);
- fonts given to `Fonts`, and pictures given to `Ui.add_image`, which
  [media](https://github.com/Neperion/media) reads;
- what other programs drop on the window or put on the clipboard.

If one does, please report it privately through GitHub's
[private vulnerability reporting](https://github.com/Neperion/ui/security/advisories/new)
rather than in a public issue. You'll get an answer within a week.

What a program does with a link that was clicked is up to the program:
`Ui.open_link` hands the system any address it is given, so look at the
ones that come from someone else's markdown first.

A password field hides its text on the screen and from screen readers, and
doesn't let it be copied. The text is still in the program's memory, and
isn't wiped.
