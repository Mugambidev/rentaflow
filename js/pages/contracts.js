import { api, session } from '../api.js';
import { badge, day, empty, html, money, notify, onClick, onSubmit, page } from '../ui.js';

const card = (contract, isOwner) => html`
  <article class="card">
    <h2 class="card-title">${contract.title}</h2>
    ${badge(contract.status)}
    <dl class="contract-details">
      <div><dt>Monthly rent</dt><dd>${money(contract.price)}</dd></div>
      <div><dt>Starts</dt><dd>${day(contract.startDate)}</dd></div>
      <div><dt>Ends</dt><dd>${day(contract.endDate)}</dd></div>
      <div><dt>${isOwner ? 'Tenant' : 'Landlord'}</dt><dd>${isOwner ? contract.tenant || 'Not joined yet' : contract.landlord}</dd></div>
      ${contract.inviteCode ? html`<div><dt>Invite code for the tenant</dt><dd><code>${contract.inviteCode}</code></dd></div>` : ''}
    </dl>
    ${isOwner && contract.status !== 'terminated' ? html`
      <div class="actions">
        <button class="btn btn-outline" data-edit="${contract.id}">Edit</button>
        <button class="btn btn-outline" data-end="${contract.id}">End contract</button>
      </div>` : ''}
  </article>`;

export async function contracts(reload) {
  const isOwner = session.user.role === 'owner';
  const list = await api('GET', '/contracts');
  const element = page('Contracts', isOwner ? 'Your rental agreements.' : 'Your rental agreement.', html`
    ${isOwner ? html`
      <section class="card">
        <h2 class="card-title" id="form-title">Add a contract</h2>
        <form class="form-grid">
          <label>Property name <input class="form-control" name="title" maxlength="200" required></label>
          <label>Monthly rent (KES) <input class="form-control" type="number" name="price" min="1" step="0.01" required></label>
          <label>Start date <input class="form-control" type="date" name="startDate" required></label>
          <label>End date <input class="form-control" type="date" name="endDate" required></label>
          <button class="btn" type="submit">Save</button>
        </form>
      </section>` : ''}
    ${list.length ? list.map((contract) => card(contract, isOwner)) : empty('No contracts yet.')}`);
  if (!isOwner) return element;

  const form = element.querySelector('form');
  let editing = null;
  onSubmit(form, async (values) => {
    await (editing ? api('PUT', `/contracts/${editing}`, values) : api('POST', '/contracts', values));
    notify('Contract saved');
    await reload();
  });
  onClick(element, 'edit', (id) => {
    editing = id;
    const contract = list.find((item) => item.id === id);
    for (const name of ['title', 'price', 'startDate', 'endDate']) form.elements[name].value = contract[name];
    element.querySelector('#form-title').textContent = `Edit ${contract.title}`;
    form.elements.title.focus();
  });
  onClick(element, 'end', async (id) => {
    if (!window.confirm("End this contract? This can't be undone.")) return;
    await api('POST', `/contracts/${id}/end`);
    await reload();
  });
  return element;
}
