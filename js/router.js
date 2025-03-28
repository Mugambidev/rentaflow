import { renderAuth } from './pages/auth.js';
import { renderDashboard } from './pages/dashboard.js';
import { renderPayments } from './pages/payments.js';
import { renderMessages } from './pages/messages.js';
import { renderVisitors } from './pages/visitors.js';

export const initRouter = () => {
  const handleRoute = () => {
    const hash = window.location.hash || '#/auth';
    const mainContent = document.getElementById('main-content');
    if (!mainContent) return;

    const user = JSON.parse(localStorage.getItem('user'));

    // Redirect to auth if not logged in
    if (!user && hash !== '#/auth' && hash !== '#/register') {
      window.location.hash = '#/auth';
      return;
    }

    // Route handling
    switch (hash) {
      case '#/auth':
        renderAuth(mainContent, 'login');
        break;
      case '#/register':
        renderAuth(mainContent, 'register');
        break;
      case '#/dashboard':
      case '#/':
        renderDashboard();
        break;
      case '#/payments':
        renderPayments();
        break;
      case '#/messages':
        renderMessages();
        break;
      case '#/visitors':
        renderVisitors();
        break;
      default:
        mainContent.innerHTML = '<h2>404 - Page Not Found</h2>';
    }
  };

  window.addEventListener('hashchange', handleRoute);
  handleRoute(); // Initial route
};