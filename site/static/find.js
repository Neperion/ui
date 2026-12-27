// The reference's "Find a name": leaves the names that hold what is typed,
// under their pages' titles.
const field = document.getElementById('find');
const names = [...document.querySelectorAll('#names ~ ul.index a')].map(a => {
  // `.row` of the line that starts with `Ui.box`
  const of = a.classList.contains('of') ? a.closest('li').querySelector('a').textContent.replace(/\.\w+$/, '') : '';
  return { a, name: (of + a.textContent).toLowerCase() };
});
const table = [...document.querySelectorAll('#modules, #modules + .table')];
const none = document.createElement('p');
none.textContent = 'No name of ui holds that.';
none.hidden = true;
document.getElementById('names').after(none);
const find = () => {
  const text = field.value.trim().toLowerCase().replace(/^(u|ui)\./, '');
  for (const e of table) e.hidden = !!text;
  for (const { a, name } of names) a.hidden = !name.includes(text);
  for (const li of document.querySelectorAll('ul.index li')) li.hidden = !li.querySelector('a:not([hidden])');
  for (const ul of document.querySelectorAll('ul.index')) ul.hidden = ul.previousElementSibling.hidden = !ul.querySelector('li:not([hidden])');
  none.hidden = names.some(({ a }) => !a.hidden);
};
field.addEventListener('input', find);
// Enter goes to the first
field.addEventListener('keydown', e => { if (e.key === 'Enter') names.find(({ a }) => !a.hidden)?.a.click(); });
if (field.value) find();
