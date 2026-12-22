import { api } from '../api.js';
import { day, empty, html, notify, now, onClick, onSubmit, options, page } from '../ui.js';

const row = (visitor) => html`
  <div class="item">
    <div>
      <strong>${visitor.name}</strong>
      <p>${day(visitor.date)} at ${visitor.time}</p>
      <p class="text-muted">${visitor.contract}${visitor.notes ? `: ${visitor.notes}` : ''}</p>
    </div>
    <button class="btn btn-outline" data-remove="${visitor.id}" aria-label="Remove ${visitor.name}">Remove</button>
  </div>`;

export async function visitors(reload) {
  const [list, contracts] = await Promise.all([api('GET', '/visitors'), api('GET', '/contracts')]);
  const { date, time } = now();
  const element = page('Visitors', 'Keep a record of who visits and when.', html`
    ${contracts.length ? html`
      <section class="card">
        <h2 class="card-title">Add a visitor</h2>
        <form class="form-grid">
          <label>Property <select class="form-control" name="contract">${options(contracts)}</select></label>
          <label>Name <input class="form-control" name="name" maxlength="100" required></label>
          <label>Date <input class="form-control" type="date" name="date" value="${date}" required></label>
          <label>Time <input class="form-control" type="time" name="time" value="${time}" required></label>
          <label>Notes (optional) <input class="form-control" name="notes" maxlength="500"></label>
          <button class="btn" type="submit">Add visitor</button>
        </form>
      </section>` : ''}
    <section class="card">
      <h2 class="card-title">Visitor log</h2>
      ${list.length ? list.map(row) : empty('No visitors yet.')}
    </section>`);

  const form = element.querySelector('form');
  if (form) {
    onSubmit(form, async (values) => {
      await api('POST', '/visitors', values);
      notify('Visitor added');
      await reload();
    });
  }
  onClick(element, 'remove', async (id) => {
    if (!window.confirm('Remove this visitor from the log?')) return;
    await api('DELETE', `/visitors/${id}`);
    await reload();
  });
  return element;
}
