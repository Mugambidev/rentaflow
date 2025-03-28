import { login, signup } from '../pages/auth.js';

export function renderAuthForm(container, mode) {
  container.innerHTML = `
    <h2 class="auth-title">${mode === 'login' ? 'Login' : 'Sign Up'}</h2>
    <form id="auth-form-submit">
      <div class="form-group">
        <label class="form-label" for="email">Email</label>
        <input class="form-control" type="email" id="email" placeholder="tenant@example.com" required>
      </div>
      <div class="form-group">
        <label class="form-label" for="password">Password</label>
        <input class="form-control" type="password" id="password" placeholder="••••••••" required>
      </div>
      ${mode === 'signup' ? `
        <div class="form-group">
          <label class="form-label" for="contractId">Contract ID</label>
          <input class="form-control" type="text" id="contractId" placeholder="e.g., C123" required>
        </div>
      ` : ''}
      <button type="submit" class="btn btn-primary">${mode === 'login' ? 'Login' : 'Sign Up'}</button>
    </form>
    <div class="auth-footer">
      ${mode === 'login' ? 'New tenant? Contact your landlord for a contract ID.' : 'Already have an account? <a href="#/auth" data-nav>Login</a>'}
    </div>
    <div id="auth-error" class="text-danger" style="display: none; margin-top: 1rem; text-align: center;"></div>
  `;

  const form = container.querySelector('#auth-form-submit');
  const errorDiv = container.querySelector('#auth-error');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = form.querySelector('#email').value.trim();
    const password = form.querySelector('#password').value.trim();
    errorDiv.style.display = 'none';

    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        // Only access contractId if in signup mode
        const contractIdInput = form.querySelector('#contractId');
        if (!contractIdInput) {
          throw new Error('Contract ID field not found. Please ensure you are in signup mode.');
        }
        const contractId = contractIdInput.value.trim();
        await signup(email, password, contractId);
      }
    } catch (error) {
      errorDiv.textContent = error.message;
      errorDiv.style.display = 'block';
    }
  });
}