import { apiRequest } from '../api.js';
import { renderVisitorLog } from '../components/visitorLog.js';

export function renderVisitors() {
  const mainContent = document.getElementById('main-content');
  mainContent.innerHTML = `
    <div class="dashboard-header">
      <div class="dashboard-title">
        <h1>Visitors</h1>
        <p>Track your visitor log.</p>
      </div>
    </div>
    <div class="dashboard-grid">
      <div class="dashboard-col" id="visitor-log"></div>
    </div>
  `;
  const user = JSON.parse(localStorage.getItem('user'));
  apiRequest('get', '/visitors', { userId: user.id }).then(response => {
    renderVisitorLog(document.getElementById('visitor-log'), response.data);
  }).catch(error => {
    console.error('Failed to load visitors:', error.response?.data || error.message);
  });
}