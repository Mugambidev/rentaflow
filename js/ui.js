const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escape = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ESCAPES[character]);

class Markup {
  constructor(value) { this.value = value; }
}

const render = (value) => {
  if (value instanceof Markup) return value.value;
  return Array.isArray(value) ? value.map(render).join('') : escape(value);
};

/** Template tag that escapes every value, so names and messages can't add code to the page. */
export const html = (strings, ...values) =>
  new Markup(strings.reduce((result, part, index) => result + render(values[index - 1]) + part));

/** Builds a page from markup made with html``. */
export function page(title, subtitle, content) {
  const element = document.createElement('div');
  element.className = 'container page';
  element.innerHTML = render(html`
    <div class="dashboard-header">
      <div class="dashboard-title"><h1>${title}</h1><p>${subtitle}</p></div>
    </div>
    ${content}`);
  return element;
}

export const badge = (status) => html`<span class="badge ${status}">${status}</span>`;
export const empty = (message) => html`<p class="text-muted">${message}</p>`;
export const options = (contracts) =>
  contracts.map((contract) => html`<option value="${contract.id}">${contract.title}</option>`);

export const money = (value) => `KES ${Number(value).toLocaleString('en-KE')}`;
// Calendar dates are shown as UTC so they never move to the day before
export const day = (value) =>
  new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
export const monthName = (value) =>
  new Date(`${value}-01`).toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });
export const moment = (value) => new Date(value).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });

const pad = (value) => String(value).padStart(2, '0');
export function now() {
  const date = new Date();
  const month = `${date.getFullYear()}-${pad(date.getMonth() + 1)}`;
  return { month, date: `${month}-${pad(date.getDate())}`, time: `${pad(date.getHours())}:${pad(date.getMinutes())}` };
}

let noticeTimer;
export function notify(message, isError = false) {
  const notice = document.getElementById('notice');
  notice.textContent = message;
  notice.className = isError ? 'notice error' : 'notice';
  notice.hidden = false;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => { notice.hidden = true; }, 6000);
}

/** Runs an action with its button disabled, so a double click can't send it twice. */
export async function run(button, action) {
  button.disabled = true;
  try {
    await action();
  } catch (error) {
    notify(error.message, true);
  } finally {
    button.disabled = false;
  }
}

export function onSubmit(form, action) {
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    run(form.querySelector('[type=submit]'), () => action(Object.fromEntries(new FormData(form))));
  });
}

/** Calls action(id) for clicks on elements such as <button data-remove="id">. */
export function onClick(element, name, action) {
  element.querySelectorAll(`[data-${name}]`).forEach((button) => {
    button.addEventListener('click', () => run(button, () => action(button.dataset[name])));
  });
}
