import { toggleTheme } from '../theme.js';

export function renderThemeToggle(container) {
  container.innerHTML = `
    <button class="btn btn-icon" id="theme-toggle">
      <i class="fas fa-moon"></i>
    </button>
  `;
  const toggleBtn = container.querySelector('#theme-toggle');
  toggleBtn.addEventListener('click', () => {
    toggleTheme();
    toggleBtn.querySelector('i').classList.toggle('fa-moon');
    toggleBtn.querySelector('i').classList.toggle('fa-sun');
  });
}