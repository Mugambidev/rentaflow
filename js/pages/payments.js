import { api, session } from '../api.js';
import { badge, empty, html, moment, money, monthName, notify, now, onClick, onSubmit, options, page } from '../ui.js';

const METHODS = { mpesa: 'M-Pesa', bank: 'Bank transfer', cash: 'Cash' };

const row = (payment, isOwner) => html`
  <div class="item">
    <div>
      <strong>${money(payment.amount)}</strong> ${badge(payment.status)}
      <p>${payment.contract}, ${monthName(payment.month)}</p>
      <p class="text-muted">
        ${METHODS[payment.method]} ${payment.reference}, reported by ${payment.tenant} on ${moment(payment.createdAt)}
      </p>
    </div>
    ${isOwner && payment.status === 'pending' ? html`
      <div class="actions">
        <button class="btn" data-confirm="${payment.id}">Confirm</button>
        <button class="btn btn-outline" data-reject="${payment.id}">Not received</button>
      </div>` : ''}
  </div>`;

export async function payments(reload) {
  const isOwner = session.user.role === 'owner';
  const [list, contracts] = await Promise.all([api('GET', '/payments'), api('GET', '/contracts')]);
  const element = page('Payments', isOwner
    ? 'Check that the money arrived before you confirm a payment.'
    : 'Pay your landlord as usual, then report it here. RentaFlow does not move money.', html`
    ${!isOwner && contracts.length ? html`
      <section class="card">
        <h2 class="card-title">Report a payment</h2>
        <form class="form-grid">
          <label>Contract <select class="form-control" name="contract">${options(contracts)}</select></label>
          <label>Rent for <input class="form-control" type="month" name="month" value="${now().month}" placeholder="2026-01" required></label>
          <label>Amount (KES) <input class="form-control" type="number" name="amount" min="1" step="0.01" required></label>
          <label>Paid by
            <select class="form-control" name="method">
              ${Object.entries(METHODS).map(([value, label]) => html`<option value="${value}">${label}</option>`)}
            </select>
          </label>
          <label>Transaction code <input class="form-control" name="reference" maxlength="60" required></label>
          <button class="btn" type="submit">Report payment</button>
        </form>
      </section>` : ''}
    <section class="card">
      <h2 class="card-title">History</h2>
      ${list.length ? list.map((payment) => row(payment, isOwner)) : empty('No payments yet.')}
    </section>`);

  const form = element.querySelector('form');
  if (form) {
    form.elements.method.addEventListener('change', () => {
      form.elements.reference.required = form.elements.method.value !== 'cash';
    });
    onSubmit(form, async (values) => {
      await api('POST', '/payments', values);
      notify('Reported. Your landlord will confirm it.');
      await reload();
    });
  }
  for (const decision of ['confirm', 'reject']) {
    onClick(element, decision, async (id) => {
      await api('POST', `/payments/${id}/${decision}`);
      await reload();
    });
  }
  return element;
}
