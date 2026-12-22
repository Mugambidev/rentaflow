import { session } from './api.js';
import { notify } from './ui.js';
import { login, register } from './pages/auth.js';
import { dashboard } from './pages/dashboard.js';
import { contracts } from './pages/contracts.js';
import { payments } from './pages/payments.js';
import { messages } from './pages/messages.js';
import { visitors } from './pages/visitors.js';

const publicPages = { '#/login': login, '#/register': register };
const privatePages = {
  '#/': dashboard,
  '#/contracts': contracts,
  '#/payments': payments,
  '#/messages': messages,
  '#/visitors': visitors,
};

let latest = 0;

/** Shows the page in the address bar. Pages call it again to reload after a change. */
async function show() {
  const { user } = session;
  const pages = user ? privatePages : publicPages;
  const hash = window.location.hash || '#/';
  if (!pages[hash]) {
    window.location.hash = user ? '#/' : '#/login';
    return;
  }

  document.getElementById('navbar').hidden = !user;
  document.getElementById('user-initial').textContent = user ? user.name[0].toUpperCase() : '';
  document.querySelectorAll('.nav-link').forEach((link) => {
    const isCurrent = link.getAttribute('href') === hash;
    link.classList.toggle('active', isCurrent);
    if (isCurrent) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });

  // A slow page must not replace the one opened after it
  const request = ++latest;
  try {
    const element = await pages[hash](show);
    if (request === latest) document.getElementById('main-content').replaceChildren(element);
  } catch (error) {
    if (request === latest) notify(error.message, true);
  }
}

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  document.querySelector('#theme-toggle i').className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
}

setTheme(localStorage.getItem('theme') || 'light');
document.getElementById('theme-toggle').addEventListener('click', () => {
  const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  localStorage.setItem('theme', theme);
  setTheme(theme);
});
document.getElementById('logout-btn').addEventListener('click', () => {
  session.clear();
  window.location.hash = '#/login';
});
window.addEventListener('hashchange', show);
show();
