import { initRouter } from './router.js';
import { renderAuth } from './pages/auth.js';
import { renderDashboard } from './pages/dashboard.js';
import { renderPayments } from './pages/payments.js';
import { renderMessages } from './pages/messages.js';
import { renderVisitors } from './pages/visitors.js';
import './theme.js';
import './components/authForm.js';
import './components/contractCard.js';
import './components/messageList.js';
import './components/paymentCard.js';
import './components/themeToggle.js';
import './components/updateCard.js';
import './components/visitorLog.js';

document.addEventListener('DOMContentLoaded', () => {
  console.log('App.js: DOM loaded, initializing app...');
  try {
    initRouter();
    console.log('App.js: Router initialized');

    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        console.log('App.js: Logout button clicked');
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.hash = '#/auth';
      });
    }
  } catch (error) {
    console.error('App.js: Error initializing app:', error);
    const mainContent = document.getElementById('main-content');
    if (mainContent) {
      mainContent.innerHTML = '<p class="text-danger">Error loading the application. Please try again later.</p>';
    }
  }
});