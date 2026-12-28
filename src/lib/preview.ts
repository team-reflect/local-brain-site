import { people } from './people';
import { tasks, waiting } from './example';

/** Bind the static SVG panes to one in-memory set of fictional records. */
export function mountPreview(root: HTMLElement): void {
  const all = <T extends HTMLElement = HTMLElement>(selector: string): T[] =>
    Array.from(root.querySelectorAll<T>(selector));
  const one = <T extends HTMLElement = HTMLElement>(selector: string): T => {
    const match = root.querySelector<T>(selector);
    if (!match) throw new Error('Missing preview element ' + selector);
    return match;
  };

  const tabs = all<HTMLButtonElement>('[data-tab]');
  const compact = matchMedia('(max-width:840px)');
  const setDirection = (): void => {
    one('[role="tablist"]').setAttribute(
      'aria-orientation',
      compact.matches ? 'horizontal' : 'vertical',
    );
  };
  compact.addEventListener('change', setDirection);
  setDirection();

  const search = one<HTMLDialogElement>('#sample-search');
  const input = one<HTMLInputElement>('#sample-search input');
  const sources = one<HTMLDialogElement>('#records');

  function profile(id: string): void {
    const person = people.find((value) => value.id === id);
    if (!person) return;
    for (const panel of all('[data-profile]')) panel.hidden = panel.dataset.profile !== id;
    for (const button of all('[data-select-person]')) {
      button.setAttribute('aria-pressed', String(button.dataset.selectPerson === id));
    }
    for (const circle of root.querySelectorAll<SVGElement>('[data-ring]')) {
      circle.setAttribute('opacity', circle.dataset.ring === id ? '1' : '0');
    }
    one('[data-profile-heading]').textContent = person.name + ' · ' + person.org;
    one('[data-profile-line]').textContent = person.context[1];
    one('[role="status"]').textContent =
      person.name + ', ' + person.org + '. ' + person.context.join(' ');
    const note = one('[data-network-note]');
    note.dataset.source = id;
    note.setAttribute('aria-label', 'Read the note for ' + person.name);
  }

  function answer(index: string, focusNext = false): void {
    for (const panel of all('[data-answer]')) {
      panel.hidden = panel.dataset.answer !== index;
      if (!panel.hidden) {
        profile(
          panel.querySelector<HTMLElement>('[data-source]')?.dataset.source?.split(' ')[0] ??
            'maya',
        );
        if (focusNext)
          panel.querySelector<HTMLButtonElement>('[data-question]')?.focus({ preventScroll: true });
      }
    }
  }

  function showTab(name: string, person = 'maya'): void {
    const active = tabs.find((tab) => tab.dataset.tab === name);
    if (!active) return;
    for (const tab of tabs) {
      tab.setAttribute('aria-selected', String(tab === active));
      tab.tabIndex = tab === active ? 0 : -1;
      one('#' + tab.getAttribute('aria-controls')).hidden = tab !== active;
    }
    for (const label of all('[data-preview-title]'))
      label.textContent = name === 'Today' ? 'Good morning, Alex' : name;
    one('[data-companion="attention"]').hidden = name !== 'Today';
    one('[data-companion="profile"]').hidden = name === 'Today';
    if (name === 'Ask') answer('0');
    else profile(person);
    active.focus({ preventScroll: true });
  }

  one('[role="tablist"]').addEventListener('keydown', (event) => {
    const current = tabs.findIndex((tab) => tab.tabIndex === 0);
    const increment = compact.matches ? 'ArrowRight' : 'ArrowDown';
    const decrement = compact.matches ? 'ArrowLeft' : 'ArrowUp';
    const next = {
      [increment]: current + 1,
      [decrement]: current - 1,
      Home: 0,
      End: tabs.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    showTab(tabs[(next + tabs.length) % tabs.length].dataset.tab!);
  });
  for (const button of all('[data-tab],[data-go]')) {
    button.addEventListener('click', () => {
      search.close();
      showTab(button.dataset.tab ?? button.dataset.go!, button.dataset.person);
      if (button.dataset.result) one('[data-row="' + button.dataset.result + '"]').focus();
    });
  }
  for (const button of all('[data-select-person]')) {
    button.addEventListener('click', () => profile(button.dataset.selectPerson!));
  }
  for (const button of all('[data-question]')) {
    button.addEventListener('click', () => answer(button.dataset.question!, true));
  }

  const complete = new Set<number>();
  for (const checkbox of all('[data-task]')) {
    const index = Number(checkbox.dataset.task);
    checkbox.addEventListener('click', () => {
      if (complete.has(index)) complete.delete(index);
      else complete.add(index);
      const checked = complete.has(index);
      for (const item of all(`[data-task="${index}"]`)) {
        item.setAttribute('aria-checked', String(checked));
      }
      for (const part of root.querySelectorAll(
        `[data-check="${index}"],[data-strike="${index}"]`,
      )) {
        part.classList.toggle('done', checked);
      }
      const open = tasks.filter((_, i) => !complete.has(i));
      const remaining = [...open, ...waiting];
      for (const label of all('[data-count]')) {
        const key = label.dataset.count;
        const count =
          key === 'all'
            ? remaining.length
            : key === 'todo'
              ? open.length
              : remaining.filter((task) => task.project.name === key).length;
        label.textContent = String(count);
      }
      const id = tasks[index].person;
      one('[data-next="' + id + '"]').textContent = checked ? 'Completed' : 'Next up';
      profile(id);
    });
  }

  for (const control of all('[data-source]')) {
    control.addEventListener('click', () => {
      const target = control.dataset.source!;
      const records = target === 'brief' ? ['maya', 'jon', 'jules'] : target.split(' ');
      one('#record-title').textContent =
        target === 'brief' ? 'Daily brief sources' : records.length === 1 ? 'Source' : 'Sources';
      for (const row of all('[data-record]')) row.hidden = !records.includes(row.dataset.record!);
      sources.showModal();
      sources.scrollTop = 0;
    });
  }
  function filterResults(): void {
    const words = input.value.toLowerCase().trim().split(/\s+/);
    const results = all('[data-match]');
    for (const button of results) {
      button.hidden = !words.every((word) => button.dataset.match?.includes(word));
    }
    one('#sample-search .empty').hidden = results.some((result) => !result.hidden);
    one('.matches').scrollTop = 0;
  }
  function openSearch(value = ''): void {
    input.value = value;
    filterResults();
    if (!search.open) search.showModal();
    input.focus();
    input.select();
  }
  for (const button of all('[data-search]')) {
    button.addEventListener('click', () => openSearch(button.dataset.search));
  }
  root.addEventListener('keydown', (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k' && !sources.open) {
      event.preventDefault();
      openSearch();
    }
  });
  input.addEventListener('input', filterResults);
  search.addEventListener('keydown', (event) => {
    if (event.isComposing || (event.key !== 'ArrowUp' && event.key !== 'ArrowDown')) return;
    const options = [input, ...all<HTMLButtonElement>('[data-match]:not([hidden])')];
    const index = options.findIndex((option) => option === event.target);
    if (index === -1) return;
    event.preventDefault();
    const offset = event.key === 'ArrowDown' ? 1 : -1;
    options[(index + offset + options.length) % options.length].focus();
  });
  input.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' || event.isComposing) return;
    event.preventDefault();
    root.querySelector<HTMLButtonElement>('[data-match]:not([hidden])')?.click();
  });
  for (const dialog of [sources, search]) {
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) dialog.close();
    });
  }
  one('.window-body').inert = false;
}
