import { apiRequest } from '../api.js';
import { renderMessageList } from '../components/messageList.js';

export function renderMessages() {
  const mainContent = document.getElementById('main-content');
  mainContent.innerHTML = `
    <div class="dashboard-header">
      <div class="dashboard-title">
        <h1>Messages</h1>
        <p>Stay updated with your landlord.</p>
      </div>
    </div>
    <div class="dashboard-grid">
      <div class="dashboard-col" id="message-list"></div>
    </div>
  `;
  const user = JSON.parse(localStorage.getItem('user'));
  apiRequest('get', '/messages', { userId: user.id }).then(response => {
    renderMessageList(document.getElementById('message-list'), response.data);
  }).catch(error => {
    console.error('Failed to load messages:', error.response?.data || error.message);
  });
}