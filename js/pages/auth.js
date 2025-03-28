import { renderAuthForm } from '../components/authForm.js';
import { apiRequest } from '../api.js';

export function checkAuth() {
  const token = localStorage.getItem('token');
  console.log('Auth.js: Checking auth, token:', token);
  const isValid = token && isTokenValid(token);
  console.log('Auth.js: Auth valid:', isValid);
  return isValid;
}

function isTokenValid(token) {
  return !!token;
}

export function logout() {
  console.log('Auth.js: Logging out...');
  localStorage.removeItem('token');
  localStorage.removeItem('user');
}

export function renderAuth(mainContent, mode = 'login') {
  console.log('Auth.js: Rendering auth page, mode:', mode);
  mainContent.innerHTML = `
    <div class="auth-container">
      <div class="auth-illustration">
        <div class="auth-content">
          <h1>Welcome to RentaFlow</h1>
          <p>Manage your rental experience with ease.</p>
        </div>
      </div>
      <div class="auth-form-container">
        <div class="auth-form" id="auth-form"></div>
      </div>
    </div>
  `;
  renderAuthForm(document.getElementById('auth-form'), mode);
}

export async function login(email, password) {
  try {
    console.log('Auth.js: Logging in with:', email);
    const response = await apiRequest('post', '/auth/login', { email, password });
    if (!response.data.token || !response.data.user) {
      throw new Error('Invalid login response');
    }
    localStorage.setItem('token', response.data.token);
    localStorage.setItem('user', JSON.stringify(response.data.user));
    console.log('Auth.js: Login successful, redirecting to /');
    window.location.hash = '#/dashboard';
  } catch (error) {
    console.error('Auth.js: Login error:', error);
    // Extract the error message from the response if available
    const errorMessage = error.response?.data?.msg || error.message || 'An unknown error occurred';
    throw new Error(`Login failed: ${errorMessage}`);
  }
}

export async function signup(email, password, contractId) {
  try {
    console.log('Auth.js: Signing up with:', email, contractId);
    const response = await apiRequest('post', '/auth/register', { email, password, contractId, role: 'renter' });
    if (!response.data.token || !response.data.user) {
      throw new Error('Invalid signup response');
    }
    localStorage.setItem('token', response.data.token);
    localStorage.setItem('user', JSON.stringify(response.data.user));
    console.log('Auth.js: Signup successful, redirecting to /');
    window.location.hash = '#/dashboard';
  } catch (error) {
    console.error('Auth.js: Signup error:', error);
    const errorMessage = error.response?.data?.msg || error.message || 'An unknown error occurred';
    throw new Error(`Signup failed: ${errorMessage}`);
  }
}