import { api, session } from '../api.js';
import { html, onSubmit, page } from '../ui.js';

function authPage(title, subtitle, form, endpoint) {
  const element = page(title, subtitle, html`<div class="card auth-form">${form}</div>`);
  onSubmit(element.querySelector('form'), async (values) => {
    session.save(await api('POST', `/auth/${endpoint}`, values));
    window.location.hash = '#/';
  });
  return element;
}

export const login = () => authPage('Log in', 'Rent, messages and visitors in one place.', html`
  <form>
    <label class="form-group">Email <input class="form-control" type="email" name="email" autocomplete="username" required></label>
    <label class="form-group">Password <input class="form-control" type="password" name="password" autocomplete="current-password" required></label>
    <button class="btn" type="submit">Log in</button>
  </form>
  <p class="auth-footer">New here? <a href="#/register">Create an account</a></p>`, 'login');

export function register() {
  const element = authPage('Create an account', 'Landlords add contracts. Tenants join with an invite code.', html`
    <form>
      <label class="form-group">I am a
        <select class="form-control" name="role">
          <option value="renter">Tenant</option>
          <option value="owner">Landlord</option>
        </select>
      </label>
      <label class="form-group" id="invite">Invite code from your landlord
        <input class="form-control" name="inviteCode" autocomplete="off" required>
      </label>
      <label class="form-group">Name <input class="form-control" name="name" maxlength="100" autocomplete="name" required></label>
      <label class="form-group">Email <input class="form-control" type="email" name="email" autocomplete="username" required></label>
      <label class="form-group">Password (at least 8 characters)
        <input class="form-control" type="password" name="password" minlength="8" autocomplete="new-password" required>
      </label>
      <button class="btn" type="submit">Create account</button>
    </form>
    <p class="auth-footer">Already registered? <a href="#/login">Log in</a></p>`, 'register');

  const role = element.querySelector('[name=role]');
  const invite = element.querySelector('#invite');
  role.addEventListener('change', () => {
    invite.hidden = role.value === 'owner';
    invite.querySelector('input').disabled = invite.hidden;
  });
  return element;
}
