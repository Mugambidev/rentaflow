import { apiRequest } from '../api.js';
import { renderContractCard } from '../components/contractCard.js';
import { renderUpdateCard } from '../components/updateCard.js';

export function renderDashboard() {
  const mainContent = document.getElementById('main-content');
  const user = JSON.parse(localStorage.getItem('user'));
  mainContent.innerHTML = `
    <div class="dashboard-header">
      <div class="dashboard-title">
        <h1>Dashboard</h1>
        <p>Welcome back, ${user.email}</p>
      </div>
    </div>
    <div class="stat-cards" id="stats"></div>
    <div class="dashboard-grid">
      <div class="dashboard-col" id="contract-card"></div>
      <div class="dashboard-col" id="updates-card"></div>
    </div>
  `;

  apiRequest('get', '/dashboard', { userId: user.id }).then(response => {
    const data = response.data;
    document.getElementById('stats').innerHTML = `
      <div class="stat-card">
        <div class="stat-card-header">
          <div class="stat-card-icon"><i class="fas fa-money-bill"></i></div>
        </div>
        <div class="stat-card-value">KES ${data.rentDue}</div>
        <div class="stat-card-label">Rent Due</div>
      </div>
      <div class="stat-card">
        <div class="stat-card-header">
          <div class="stat-card-icon"><i class="fas fa-envelope"></i></div>
        </div>
        <div class="stat-card-value">${data.messages}</div>
        <div class="stat-card-label">Unread Messages</div>
      </div>
      <div class="stat-card">
        <div class="stat-card-header">
          <div class="stat-card-icon"><i class="fas fa-users"></i></div>
        </div>
        <div class="stat-card-value">${data.visitors}</div>
        <div class="stat-card-label">Visitors</div>
      </div>
    `;
    renderContractCard(document.getElementById('contract-card'), data.contract);
    renderUpdateCard(document.getElementById('updates-card'), [
      { title: 'Rent Reminder', content: 'Due in 3 days', urgent: true, date: '2025-03-28' },
    ]);
  }).catch(error => {
    console.error('Failed to load dashboard data:', error.response?.data || error.message);
  });
}