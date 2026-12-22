import { api } from '../api.js';
import { badge, empty, html, moment, notify, onClick, onSubmit, options, page } from '../ui.js';

const row = (message) => html`
  <div class="item">
    <div>
      <strong>${message.sent ? `To ${message.to}` : `From ${message.from}`}</strong>
      ${!message.sent && !message.read ? badge('unread') : ''}
      <p class="message-text">${message.content}</p>
      <p class="text-muted">${message.contract.title}, ${moment(message.date)}</p>
    </div>
    ${message.sent ? '' : html`
      <div class="actions">
        ${message.read ? '' : html`<button class="btn btn-outline" data-read="${message.id}">Mark as read</button>`}
        <button class="btn btn-outline" data-reply="${message.contract.id}">Reply</button>
      </div>`}
  </div>`;

export async function messages(reload) {
  const [list, contracts] = await Promise.all([api('GET', '/messages'), api('GET', '/contracts')]);
  const reachable = contracts.filter((contract) => contract.tenant);
  const element = page('Messages', 'Talk to the other person on your contract.', html`
    ${reachable.length ? html`
      <section class="card">
        <h2 class="card-title">New message</h2>
        <form>
          <label class="form-group">About <select class="form-control" name="contract">${options(reachable)}</select></label>
          <label class="form-group">Message <textarea class="form-control" name="content" rows="3" maxlength="2000" required></textarea></label>
          <button class="btn" type="submit">Send</button>
        </form>
      </section>` : ''}
    <section class="card">
      <h2 class="card-title">Latest messages</h2>
      ${list.length ? list.map(row) : empty('No messages yet.')}
    </section>`);

  const form = element.querySelector('form');
  if (form) {
    onSubmit(form, async (values) => {
      await api('POST', '/messages', values);
      notify('Message sent');
      await reload();
    });
  }
  onClick(element, 'reply', (contract) => {
    form.elements.contract.value = contract;
    form.elements.content.focus();
  });
  onClick(element, 'read', async (id) => {
    await api('POST', `/messages/${id}/read`);
    await reload();
  });
  return element;
}
