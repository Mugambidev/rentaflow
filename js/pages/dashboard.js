import { api, session } from '../api.js';
import { badge, day, html, money, monthName, page } from '../ui.js';

const stat = (icon, value, label, link) => html`
  <a class="stat-card" href="${link}">
    <div class="stat-card-icon"><i class="fas ${icon}" aria-hidden="true"></i></div>
    <div class="stat-card-value">${value}</div>
    <div class="stat-card-label">${label}</div>
  </a>`;

export async function dashboard() {
  const { user } = session;
  const [data, contracts] = await Promise.all([api('GET', '/dashboard'), api('GET', '/contracts')]);
  const isOwner = user.role === 'owner';
  return page(`Hello, ${user.name}`, monthName(data.month), html`
    <div class="stat-cards">
      ${stat('fa-money-bill', money(data.rentOutstanding), isOwner ? 'Rent to collect this month' : 'Rent left this month', '#/payments')}
      ${stat('fa-clock', data.pendingPayments, isOwner ? 'Payments to confirm' : 'Payments awaiting confirmation', '#/payments')}
      ${stat('fa-envelope', data.unreadMessages, 'Unread messages', '#/messages')}
      ${stat('fa-users', data.visitorsToday, 'Visitors today', '#/visitors')}
    </div>
    <section class="card">
      <h2 class="card-title">${isOwner ? 'Your properties' : 'Your home'}</h2>
      ${contracts.length ? contracts.map((contract) => html`
        <div class="item">
          <div>
            <strong>${contract.title}</strong> ${badge(contract.status)}
            <p class="text-muted">${money(contract.price)} a month, until ${day(contract.endDate)}</p>
          </div>
          <span>${isOwner ? contract.tenant || 'No tenant yet' : `Landlord: ${contract.landlord}`}</span>
        </div>`) : html`<p class="text-muted">No contracts yet. <a href="#/contracts">Add your first one</a>.</p>`}
    </section>`);
}
