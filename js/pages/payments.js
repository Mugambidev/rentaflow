import { apiRequest } from '../api.js';
import { renderPaymentCard } from '../components/paymentCard.js';

export function renderPayments() {
  const mainContent = document.getElementById('main-content');
  mainContent.innerHTML = `
    <div class="dashboard-header">
      <div class="dashboard-title">
        <h1>Payments</h1>
        <p>Manage your rent and utilities.</p>
      </div>
    </div>
    <div class="dashboard-grid">
      <div class="dashboard-col" id="payment-card"></div>
    </div>
  `;
  renderPaymentCard(document.getElementById('payment-card'));
}

export async function processPayment(method, amount) {
  try {
    const user = JSON.parse(localStorage.getItem('user'));
    const response = await apiRequest('post', '/payments/process', {
      method,
      amount,
      userId: user.id,
    });
    const receipt = await generateReceipt(response.data.paymentId);
    return { payment: response.data, receipt };
  } catch (error) {
    throw new Error('Payment failed: ' + (error.response?.data?.msg || error.message));
  }
}

export async function generateReceipt(paymentId) {
  const response = await apiRequest('get', `/payments/receipt/${paymentId}`);
  return response.data.receiptUrl;
}